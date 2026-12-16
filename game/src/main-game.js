// main-game.js — wires the rooms, engine, hint, reticle and synth together:
// renders both panels, draws markers/particles/magnifier, handles mouse and
// keyboard taps, the campaign overlays, and the story line each find unlocks.
import { SCENES, FINALE_LINES, PANEL_W, PANEL_H } from './difference-catalog.js';
import { paintScene } from './scene-painters.js';
import { DifferenceEngine, formatClock, WRONG_TAP_PENALTY_SECONDS } from './difference-engine.js';
import { HintSpotlight } from './hint-spotlight.js';
import { KeyboardReticle } from './keyboard-reticle.js';
import { SoundSynth } from './sound-synth.js';
import { CampaignState, starString } from './campaign-state.js';

const LEFT_X = 8, RIGHT_X = 584, PANEL_Y = 10;
const canvas = document.getElementById('board');
const ctx = canvas.getContext('2d');
const el = (id) => document.getElementById(id);
const campaign = new CampaignState(SCENES.length);
const synth = new SoundSynth();
const hint = new HintSpotlight();
const reticle = new KeyboardReticle();

let roomIndex = 0;
let engine = new DifferenceEngine(SCENES[0]);
let panelArt = [null, null];       // offscreen renders of left / right picture
let particles = [];
let markerBornAt = new Map();      // diff id -> timestamp, for the pop-in ring
let shakeUntil = 0, shakePanel = 0;
let wrongFlash = null;             // {x, y, panel, until}
let mouse = { x: -99, y: -99, inside: false };
let lensOn = false;
let lastFrame = performance.now();
let overlayMode = 'none';

function renderPanelArt() {
  panelArt = [document.createElement('canvas'), document.createElement('canvas')];
  for (const c of panelArt) { c.width = PANEL_W; c.height = PANEL_H; }
  paintScene(panelArt[0].getContext('2d'), SCENES[roomIndex].id, new Set());
  paintScene(panelArt[1].getContext('2d'), SCENES[roomIndex].id, engine.changedSetForRightPanel());
}
function startRoom(index, { keepOverlay = false } = {}) {
  roomIndex = index;
  engine = new DifferenceEngine(SCENES[index]);
  particles = []; markerBornAt = new Map(); hint.clearHint(); wrongFlash = null;
  renderPanelArt();
  el('room-title').textContent = SCENES[index].title;
  el('memory').textContent = SCENES[index].intro;
  if (!keepOverlay) hideOverlay();
  refreshHud();
}
function refreshHud() {
  el('found-num').textContent = `${engine.foundCount}/${engine.totalCount}`;
  el('left-num').textContent = String(engine.remainingCount);
  el('timer').textContent = formatClock(engine.secondsLeft);
  const frac = engine.secondsLeft / SCENES[roomIndex].time;
  el('timer-bar').style.width = `${Math.max(0, frac * 100)}%`;
  el('timer-bar').className = engine.secondsLeft <= 30 ? 'low' : '';
  el('timer').style.color = engine.secondsLeft <= 30 && engine.state === 'playing' ? '#ff8fa3' : '';
  el('streak').textContent = engine.streak >= 2 ? `🔥 streak ×${engine.streak}` : (engine.mistakes ? `mistakes ${engine.mistakes}` : '');
  el('btn-hint').textContent = `💡 Hint (${engine.hintsLeft})`;
  el('btn-hint').disabled = engine.hintsLeft <= 0 || engine.state !== 'playing';
  el('btn-pause').textContent = engine.state === 'paused' ? '▶ Resume' : '⏸ Pause';
  el('btn-lens').textContent = lensOn ? '🔍 Lens ON' : '🔍 Magnifier';
  el('room-stars').textContent = `${starString(campaign.stars[roomIndex])}  ·  ${campaign.totalStars()}/${SCENES.length * 3} stars`;
}
function burstParticles(panelX, x, y) {
  const cols = ['#ffd94d', '#ef476f', '#2a9d8f', '#ffffff', '#f2842c'];
  for (let i = 0; i < 26; i++) {
    const a = Math.random() * Math.PI * 2, sp = 40 + Math.random() * 150;
    particles.push({ x: panelX + x, y: PANEL_Y + y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60, life: 1, col: cols[i % cols.length], r: 2.5 + Math.random() * 3.5 });
  }
}
function handleTap(panel, x, y) {
  synth.ensureContext();
  const result = engine.registerTap(x, y);
  if (result.type === 'found') {
    markerBornAt.set(result.difference.id, performance.now());
    burstParticles(LEFT_X, result.difference.x, result.difference.y);
    burstParticles(RIGHT_X, result.difference.x, result.difference.y);
    synth.playFind(result.streak);
    el('memory').textContent = `✦ ${result.difference.label}. ${result.difference.memory}`;
    if (result.won) onRoomWon();
  } else if (result.type === 'wrong') {
    shakeUntil = performance.now() + 340; shakePanel = panel;
    wrongFlash = { x, y, panel, until: performance.now() + 650 };
    synth.playWrong();
    el('memory').textContent = `Not there — the house keeps its secret. −${WRONG_TAP_PENALTY_SECONDS} seconds.`;
    if (result.lost) onRoomLost();
  } else if (result.type === 'already') {
    el('memory').textContent = `Already remembered: ${result.difference.label.toLowerCase()}.`;
  }
  refreshHud();
  return result;
}
function onRoomWon() {
  const stars = campaign.recordRoomResult(roomIndex, { secondsLeft: engine.secondsLeft, mistakes: engine.mistakes, hintsLeft: engine.hintsLeft });
  const last = roomIndex === SCENES.length - 1;
  if (last) { synth.playFinale(); showFinale(stars); }
  else { synth.playRoomComplete(); showOverlay('won', stars); }
  refreshHud();
}
function onRoomLost() { synth.playWrong(); showOverlay('lost', 0); }
function showOverlay(mode, stars) {
  overlayMode = mode;
  const scene = SCENES[roomIndex];
  const card = el('overlay-card');
  if (mode === 'won') {
    card.innerHTML = `<h2>${scene.title.split('·')[1].trim()} — remembered!</h2>
      <div class="big-stars">${starString(stars)}</div>
      <p>All ${engine.totalCount} differences found with ${formatClock(engine.secondsLeft)} to spare
      · ${engine.mistakes} wrong taps · best streak ×${engine.bestStreak}.</p>
      <button class="primary" id="ov-next">Next room →</button> <button id="ov-replay">Replay room</button> <button id="ov-rooms">All rooms</button>`;
    el('ov-next').onclick = () => { synth.ensureContext(); startRoom(roomIndex + 1); };
    el('ov-replay').onclick = () => startRoom(roomIndex);
    el('ov-rooms').onclick = showRoomPicker;
  } else if (mode === 'lost') {
    card.innerHTML = `<h2>The light faded…</h2>
      <p>${engine.remainingCount} ${engine.remainingCount === 1 ? 'memory is' : 'memories are'} still hiding in ${scene.title.split('·')[1].trim()}.
      Grandma would say: look where the sun lands first.</p>
      <button class="primary" id="ov-retry">Try the room again</button> <button id="ov-rooms">All rooms</button>`;
    el('ov-retry').onclick = () => startRoom(roomIndex);
    el('ov-rooms').onclick = showRoomPicker;
  }
  el('overlay').className = 'show';
}
function showFinale(stars) {
  overlayMode = 'finale';
  el('overlay-card').innerHTML = `<h2>✉ The letter</h2><div class="big-stars">${starString(stars)}</div>
    <p>${FINALE_LINES.join('<br>')}</p>
    <p><b>${campaign.totalStars()} of ${SCENES.length * 3} stars</b> — the house remembers you back.</p>
    <button class="primary" id="ov-again">Walk the house again</button> <button id="ov-rooms">All rooms</button>`;
  el('ov-again').onclick = () => startRoom(0);
  el('ov-rooms').onclick = showRoomPicker;
  el('overlay').className = 'show';
}
function showRoomPicker() {
  overlayMode = 'rooms';
  const names = ['Kitchen', 'Garden', 'Piano Room', 'Attic', 'Porch at Dusk', 'Bedroom'];
  el('overlay-card').innerHTML = `<h2>🏠 Grandma’s House</h2>
    <p>Six rooms, ${SCENES.reduce((a, s) => a + s.differences.length, 0)} differences, one last summer.
    Each find unlocks a memory; finish the bedroom to read her letter.</p>
    <div id="room-grid">${SCENES.map((s, i) => `<button data-room="${i}" class="${campaign.isUnlocked(i) ? '' : 'locked'}" ${campaign.isUnlocked(i) ? '' : 'disabled'}>
      ${campaign.isUnlocked(i) ? '' : '🔒 '}${i + 1}. ${names[i]}<br>${s.differences.length} differences · ${starString(campaign.stars[i])}</button>`).join('')}</div>
    <button class="primary" id="ov-play">▶ Play ${names[Math.min(roomIndex, SCENES.length - 1)]}</button>`;
  el('overlay-card').querySelectorAll('[data-room]').forEach((b) => { b.onclick = () => { synth.ensureContext(); startRoom(Number(b.dataset.room)); }; });
  el('ov-play').onclick = () => { synth.ensureContext(); hideOverlay(); if (engine.state === 'paused') engine.togglePause(); refreshHud(); };
  el('overlay').className = 'show';
}
function hideOverlay() { overlayMode = 'none'; el('overlay').className = ''; }
function useHint() {
  synth.ensureContext();
  const target = engine.useHint();
  if (target) { hint.showHint(target, performance.now()); synth.playHint(); el('memory').textContent = '💡 Somewhere in the warm light, a memory is hiding…'; }
  refreshHud();
}
function togglePause() {
  if (overlayMode !== 'none' && engine.state !== 'paused') return;
  engine.togglePause();
  el('memory').textContent = engine.state === 'paused' ? '⏸ Paused. The house waits — it is good at that.' : SCENES[roomIndex].intro;
  refreshHud();
}
function drawMarker(panelX, diff, now) {
  const born = markerBornAt.get(diff.id) || 0;
  const pop = Math.min(1, (now - born) / 320);
  const scale = 1 + Math.sin(pop * Math.PI) * 0.35;
  const r = Math.max(27, diff.r * 0.92) * scale;
  const x = panelX + diff.x, y = PANEL_Y + diff.y;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 9; ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.strokeStyle = '#d90429'; ctx.lineWidth = 5; ctx.stroke();
  const bx = x + r * 0.72, by = y - r * 0.72;
  ctx.beginPath(); ctx.arc(bx, by, 13, 0, Math.PI * 2); ctx.fillStyle = '#2a9d8f'; ctx.fill();
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(bx - 6, by); ctx.lineTo(bx - 1.5, by + 5); ctx.lineTo(bx + 7, by - 5);
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 3.4; ctx.lineCap = 'round'; ctx.stroke();
}
function drawBoard(now) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const shaking = now < shakeUntil;
  [LEFT_X, RIGHT_X].forEach((px, panel) => {
    const dx = shaking && shakePanel === panel ? Math.sin(now / 28) * 5 : 0;
    ctx.save();
    ctx.beginPath(); ctx.roundRect(px + dx, PANEL_Y, PANEL_W, PANEL_H, 12); ctx.clip();
    ctx.drawImage(panelArt[panel], px + dx, PANEL_Y);
    if (engine.state === 'paused') { ctx.fillStyle = 'rgba(36,22,48,0.55)'; ctx.fillRect(px + dx, PANEL_Y, PANEL_W, PANEL_H); }
    ctx.restore();
    ctx.beginPath(); ctx.roundRect(px + dx, PANEL_Y, PANEL_W, PANEL_H, 12);
    ctx.strokeStyle = panel === 0 ? '#ffd94d' : '#ef476f'; ctx.lineWidth = 4; ctx.stroke();
    ctx.font = '900 15px Verdana, sans-serif'; ctx.textAlign = 'left';
    const tag = panel === 0 ? 'THEN' : 'NOW';
    ctx.fillStyle = panel === 0 ? '#ffd94d' : '#ef476f';
    ctx.beginPath(); ctx.roundRect(px + dx + 10, PANEL_Y + 10, 66, 26, 13); ctx.fill();
    ctx.fillStyle = '#40284f'; ctx.fillText(tag, px + dx + 22, PANEL_Y + 28);
    hint.drawSpotlight(ctx, px + dx, PANEL_Y, now);
    for (const diff of SCENES[roomIndex].differences) if (engine.found.has(diff.id)) drawMarker(px + dx, diff, now);
    reticle.drawReticle(ctx, px + dx, PANEL_Y, now);
    if (wrongFlash && wrongFlash.panel === panel && now < wrongFlash.until) {
      const { x, y } = wrongFlash, fx = px + x, fy = PANEL_Y + y;
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 8; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(fx - 13, fy - 13); ctx.lineTo(fx + 13, fy + 13); ctx.moveTo(fx + 13, fy - 13); ctx.lineTo(fx - 13, fy + 13); ctx.stroke();
      ctx.strokeStyle = '#d90429'; ctx.lineWidth = 4.5;
      ctx.beginPath(); ctx.moveTo(fx - 13, fy - 13); ctx.lineTo(fx + 13, fy + 13); ctx.moveTo(fx + 13, fy - 13); ctx.lineTo(fx - 13, fy + 13); ctx.stroke();
      ctx.font = '900 19px Verdana, sans-serif'; ctx.fillStyle = '#d90429'; ctx.textAlign = 'center';
      ctx.fillText(`−${WRONG_TAP_PENALTY_SECONDS}s`, fx, fy - 26);
    }
  });
  if (engine.state === 'paused') {
    ctx.font = '900 44px Verdana, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff7ea';
    ctx.fillText('⏸ PAUSED', canvas.width / 2, canvas.height / 2);
  }
  // particles
  particles = particles.filter((p) => p.life > 0);
  for (const p of particles) {
    ctx.globalAlpha = Math.max(0, p.life);
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fillStyle = p.col; ctx.fill();
  }
  ctx.globalAlpha = 1;
  // magnifier lens over the hovered panel
  if (lensOn && mouse.inside && engine.state === 'playing') {
    const panel = mouse.x < RIGHT_X - 4 ? 0 : 1;
    const px = panel === 0 ? LEFT_X : RIGHT_X;
    const lx = Math.min(px + PANEL_W - 6, Math.max(px + 6, mouse.x));
    const ly = Math.min(PANEL_Y + PANEL_H - 6, Math.max(PANEL_Y + 6, mouse.y));
    const R = 92, zoom = 2.1;
    ctx.save();
    ctx.beginPath(); ctx.arc(lx, ly, R, 0, Math.PI * 2); ctx.clip();
    ctx.drawImage(panelArt[panel], lx - px - R / zoom, ly - PANEL_Y - R / zoom, (2 * R) / zoom, (2 * R) / zoom, lx - R, ly - R, 2 * R, 2 * R);
    for (const diff of SCENES[roomIndex].differences) {
      if (!engine.found.has(diff.id)) continue;
      ctx.beginPath(); ctx.arc(lx + (diff.x - (lx - px)) * zoom, ly + (diff.y - (ly - PANEL_Y)) * zoom, Math.max(27, diff.r * 0.92) * zoom, 0, Math.PI * 2);
      ctx.strokeStyle = '#d90429'; ctx.lineWidth = 5; ctx.stroke();
    }
    ctx.restore();
    ctx.beginPath(); ctx.arc(lx, ly, R, 0, Math.PI * 2); ctx.strokeStyle = '#fff7ea'; ctx.lineWidth = 7; ctx.stroke();
    ctx.beginPath(); ctx.arc(lx, ly, R, 0, Math.PI * 2); ctx.strokeStyle = '#40284f'; ctx.lineWidth = 3; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(lx + R * 0.72, ly + R * 0.72); ctx.lineTo(lx + R * 0.72 + 34, ly + R * 0.72 + 34);
    ctx.strokeStyle = '#40284f'; ctx.lineWidth = 13; ctx.lineCap = 'round'; ctx.stroke();
  }
}
function frame(now) {
  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  reticle.advanceReticle(dt);
  for (const p of particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt; p.life -= dt * 1.15; }
  if (overlayMode === 'none' && !params.has('shot')) {
    const { ticked, lost } = engine.advanceClock(dt);
    if (ticked) synth.playTick();
    if (lost) onRoomLost();
    if (engine.state === 'playing') refreshHud();
  }
  drawBoard(now);
  requestAnimationFrame(frame);
}
function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return { x: (event.clientX - rect.left) * canvas.width / rect.width, y: (event.clientY - rect.top) * canvas.height / rect.height };
}
canvas.addEventListener('pointermove', (e) => { const p = canvasPoint(e); mouse = { ...p, inside: true }; });
canvas.addEventListener('pointerleave', () => { mouse.inside = false; });
canvas.addEventListener('pointerdown', (e) => {
  const p = canvasPoint(e);
  synth.ensureContext(); synth.startMusicBox();
  if (overlayMode !== 'none') return;
  const panel = p.x >= RIGHT_X ? 1 : 0;
  const px = panel === 0 ? LEFT_X : RIGHT_X;
  const x = p.x - px, y = p.y - PANEL_Y;
  if (x >= 0 && x <= PANEL_W && y >= 0 && y <= PANEL_H) handleTap(panel, x, y);
});
window.addEventListener('keydown', (e) => {
  synth.ensureContext();
  reticle.handleKeyDown(e, {
    markAt: (x, y) => { if (overlayMode === 'none') handleTap(0, x, y); },
    hint: useHint, pause: togglePause,
    mute: () => { el('btn-mute').textContent = synth.toggleMute() ? '🔇 Muted' : '🔊 Sound'; },
    magnifier: () => { lensOn = !lensOn; refreshHud(); },
  });
});
window.addEventListener('keyup', (e) => reticle.handleKeyUp(e));
el('btn-hint').onclick = useHint;
el('btn-lens').onclick = () => { lensOn = !lensOn; refreshHud(); };
el('btn-pause').onclick = togglePause;
el('btn-rooms').onclick = showRoomPicker;
el('btn-mute').onclick = () => { synth.ensureContext(); el('btn-mute').textContent = synth.toggleMute() ? '🔇 Muted' : '🔊 Sound'; };

// ---- screenshot staging + self-test (real game state, real renders) ----
const params = new URLSearchParams(location.search);
function stageShot(name) {
  const shots = {
    cover: { room: 2, found: 3, seconds: 96, memory: '✦ The wedding photo is gone. 1958. She is laughing at something outside the frame.' },
    kitchen: { room: 0, found: 2, seconds: 118, memory: '✦ Miso the cat has vanished. Miso always slept by the stove, exactly where the sun landed.' },
    porch: { room: 4, found: 5, seconds: 74, memory: '✦ Grandpa’s chair is gone. His chair faced the gate, so he could wave at everyone.' },
    bedroom: { room: 5, found: 8, seconds: 132, memory: '✦ A letter appeared on the dresser. “For the one who notices things,” the envelope says.' },
    garden: { room: 1, found: 3, seconds: 104, memory: '✦ A sunflower is missing. The tall sunflower was planted for your first day of school.' },
    attic: { room: 3, found: 4, seconds: 121, memory: '✦ The kite is gone. The kite that took the roof tiles with it, Easter 1994.' },
  };
  const s = shots[name] || shots.cover;
  campaign.unlocked = SCENES.length;
  startRoom(s.room);
  engine.stageFound(s.found);
  engine.secondsLeft = s.seconds;
  for (const diff of SCENES[s.room].differences.slice(0, s.found)) markerBornAt.set(diff.id, performance.now() - 1000);
  el('memory').textContent = s.memory;
  refreshHud();
  drawBoard(performance.now());
}
function runSelfTest() {
  const lines = [];
  const check = (name, ok) => lines.push(`${ok ? 'PASS' : 'FAIL'} ${name}`);
  startRoom(0);
  const first = SCENES[0].differences[0];
  const before = engine.secondsLeft;
  const foundResult = handleTap(1, first.x, first.y);
  check('click correct difference registers', foundResult.type === 'found' && engine.foundCount === 1);
  const wrongResult = handleTap(0, 280, 130);
  check('wrong click penalised 8s', wrongResult.type === 'wrong' && engine.secondsLeft <= before - WRONG_TAP_PENALTY_SECONDS + 0.001 && engine.mistakes === 1);
  const hintsBefore = engine.hintsLeft;
  useHint();
  check('hint consumes and spotlights', engine.hintsLeft === hintsBefore - 1 && hint.isActive(performance.now()));
  // keyboard: reticle onto second difference, Enter marks it
  const second = SCENES[0].differences[1];
  reticle.x = second.x; reticle.y = second.y;
  window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
  check('keyboard Enter marks difference', engine.found.has(second.id));
  // finish the room by tapping the rest
  for (const diff of SCENES[0].differences.slice(2)) handleTap(0, diff.x, diff.y);
  check('level completes and wins', engine.state === 'won' && engine.remainingCount === 0);
  check('campaign unlocked room 2 + stars', campaign.isUnlocked(1) && campaign.stars[0] >= 1);
  startRoom(3);
  check('attic has 8 differences', engine.totalCount === 8);
  togglePause(); check('pause works', engine.state === 'paused');
  togglePause(); check('resume works', engine.state === 'playing');
  const allOk = lines.every((l) => l.startsWith('PASS'));
  el('selftest').textContent = lines.join('\n') + `\nSELFTEST ${allOk ? 'ALL PASS' : 'FAILURES'}`;
  document.title = `SELFTEST ${allOk ? 'ALL PASS' : 'FAILURES'}`;
  stageShot(params.get('shot') || 'cover');
}
startRoom(0);
if (params.has('shot')) stageShot(params.get('shot'));
else if (!params.has('selftest')) showRoomPicker();
if (params.has('selftest')) runSelfTest();
requestAnimationFrame(frame);
