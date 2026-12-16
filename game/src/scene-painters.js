// scene-painters.js — hand-drawn parametric illustration of the six rooms.
// paintScene(ctx, sceneId, changed): `changed` is the set of difference ids that
// are altered in this panel (empty for the left/original panel). Every object a
// difference touches is drawn from that flag, so the two panels can never drift.
const TAU = Math.PI * 2;
function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
function rect(c, x, y, w, h, col) { c.fillStyle = col; c.fillRect(x, y, w, h); }
function box(c, x, y, w, h, r, col) { rr(c, x, y, w, h, r); c.fillStyle = col; c.fill(); }
function circ(c, x, y, r, col) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = col; c.fill(); }
function ell(c, x, y, rx, ry, col, rot = 0) { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fillStyle = col; c.fill(); }
function line(c, x1, y1, x2, y2, col, w = 3) { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.stroke(); }
function tri(c, x1, y1, x2, y2, x3, y3, col) { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.lineTo(x3, y3); c.closePath(); c.fillStyle = col; c.fill(); }
function text(c, s, x, y, size, col, bold = true) { c.fillStyle = col; c.font = `${bold ? '700 ' : ''}${size}px Georgia, serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y); }
function shadow(c, x, y, rx) { ell(c, x, y, rx, rx * 0.22, 'rgba(60,35,15,0.18)'); }
function wallFloor(c, wall, floor, horizon = 318) {
  rect(c, 0, 0, 560, horizon, wall); rect(c, 0, horizon, 560, 420 - horizon, floor);
  c.fillStyle = 'rgba(255,255,255,0.16)';
  for (let x = 18; x < 560; x += 36) for (let y = 16; y < horizon - 8; y += 36) { c.beginPath(); c.arc(x + ((y / 36) % 2) * 18, y, 2.4, 0, TAU); c.fill(); }
  c.strokeStyle = 'rgba(90,55,25,0.25)'; c.lineWidth = 2;
  for (let x = -40; x < 600; x += 64) { c.beginPath(); c.moveTo(x, horizon); c.lineTo(x - 26, 420); c.stroke(); }
  rect(c, 0, horizon - 6, 560, 8, 'rgba(90,55,25,0.35)');
}
function windowPane(c, x, y, w, h, sky = '#bfe6f2') {
  box(c, x - 7, y - 7, w + 14, h + 14, 8, '#fff7ea'); rect(c, x, y, w, h, sky);
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  circ(c, x + w * 0.72, y + h * 0.3, 17, '#ffd94d'); ell(c, x + w * 0.3, y + h * 0.28, 24, 10, '#ffffff'); ell(c, x + w * 0.45, y + h * 0.22, 18, 9, '#ffffff');
  ell(c, x + w * 0.2, y + h * 0.95, w * 0.45, h * 0.24, '#8fce6e'); ell(c, x + w * 0.85, y + h * 0.98, w * 0.4, h * 0.22, '#74bd58');
  c.restore();
  line(c, x + w / 2, y, x + w / 2, y + h, '#fff7ea', 6); line(c, x, y + h / 2, x + w, y + h / 2, '#fff7ea', 6);
}
function cat(c, x, y, s = 1, col = '#8d99ae') {
  shadow(c, x, y + 22 * s, 34 * s);
  ell(c, x, y + 8 * s, 30 * s, 17 * s, col); circ(c, x - 24 * s, y - 6 * s, 14 * s, col);
  tri(c, x - 36 * s, y - 14 * s, x - 30 * s, y - 28 * s, x - 22 * s, y - 15 * s, col);
  tri(c, x - 18 * s, y - 16 * s, x - 12 * s, y - 28 * s, x - 6 * s, y - 14 * s, col);
  c.beginPath(); c.arc(x + 34 * s, y + 2 * s, 16 * s, -0.4, 1.9); c.strokeStyle = col; c.lineWidth = 7 * s; c.stroke();
  line(c, x - 30 * s, y - 6 * s, x - 24 * s, y - 6 * s, '#333', 2.4); line(c, x - 18 * s, y - 6 * s, x - 12 * s, y - 6 * s, '#333', 2.4);
  circ(c, x - 21 * s, y - 1 * s, 2.4 * s, '#e5989b');
  for (let i = 0; i < 3; i++) line(c, x + (2 + i * 9) * s, y - 6 * s, x + (2 + i * 9) * s, y + 6 * s, 'rgba(40,45,60,0.35)', 3 * s);
}
function plantPot(c, x, y, s, potCol, flowerCol = '#e4572e') {
  tri(c, x - 17 * s, y, x + 17 * s, y, x + 12 * s, y + 30 * s, potCol); tri(c, x - 17 * s, y, x - 12 * s, y + 30 * s, x + 12 * s, y + 30 * s, potCol);
  rect(c, x - 19 * s, y - 6 * s, 38 * s, 9 * s, potCol);
  for (const [dx, dy] of [[-14, -22], [0, -32], [14, -22], [-7, -14], [8, -15]]) { line(c, x, y - 4 * s, x + dx * s, y + dy * s, '#3e7d3a', 3 * s); circ(c, x + dx * s, y + dy * s, 7 * s, flowerCol); circ(c, x + dx * s, y + dy * s, 2.6 * s, '#ffd94d'); }
  ell(c, x - 12 * s, y - 12 * s, 9 * s, 4.5 * s, '#57a047', -0.6); ell(c, x + 12 * s, y - 12 * s, 9 * s, 4.5 * s, '#57a047', 0.6);
}
function clockFace(c, x, y, r, hour, minute) {
  circ(c, x, y, r + 4, '#7c4a21'); circ(c, x, y, r, '#fffaf0');
  for (let i = 0; i < 12; i++) { const a = i * TAU / 12; circ(c, x + Math.sin(a) * (r - 5), y - Math.cos(a) * (r - 5), 1.8, '#7c4a21'); }
  const ha = (hour % 12 + minute / 60) * TAU / 12, ma = minute * TAU / 60;
  line(c, x, y, x + Math.sin(ha) * r * 0.52, y - Math.cos(ha) * r * 0.52, '#333', 4);
  line(c, x, y, x + Math.sin(ma) * r * 0.78, y - Math.cos(ma) * r * 0.78, '#c0392b', 3);
  circ(c, x, y, 3.4, '#333');
}
function bookRow(c, x, y, n, seedCols) {
  let bx = x;
  for (let i = 0; i < n; i++) { const w = 13 + (i * 7) % 8, h = 34 + (i * 11) % 14; box(c, bx, y - h, w, h, 2, seedCols[i % seedCols.length]); rect(c, bx + 2, y - h + 6, w - 4, 3, 'rgba(255,255,255,0.65)'); bx += w + 3; }
  return bx;
}

/* ---------------- Room 1 · Kitchen ---------------- */
function paintKitchen(c, ch) {
  wallFloor(c, '#f6dfae', '#b07a45');
  windowPane(c, 44, 44, 128, 140);
  tri(c, 36, 36, 84, 36, 52, 150, '#e4572e'); tri(c, 180, 36, 132, 36, 164, 150, '#e4572e');
  for (let i = 0; i < 5; i++) { circ(c, 56 + i * 4, 60 + i * 20, 3, '#ffd9a0'); circ(c, 160 - i * 4, 60 + i * 20, 3, '#ffd9a0'); }
  plantPot(c, 108, 196, 0.8, '#c65d21');
  clockFace(c, 292, 66, 24, ch.has('clock') ? 9 : 4, ch.has('clock') ? 25 : 50);
  // shelf with jam jars
  rect(c, 386, 118, 150, 9, '#8a5a2b'); line(c, 402, 127, 402, 142, '#8a5a2b', 5); line(c, 520, 127, 520, 142, '#8a5a2b', 5);
  const jarCols = ['#b23a48', '#e07a2f', '#7fb069', '#5b5ea6'];
  const jars = ch.has('jars') ? 3 : 4;
  for (let i = 0; i < jars; i++) { const jx = 404 + i * 34; box(c, jx, 82, 26, 36, 5, jarCols[i]); rect(c, jx + 2, 74, 22, 9, '#d9d9d9'); box(c, jx + 5, 94, 16, 14, 2, '#fff7ea'); }
  rect(c, 386, 196, 150, 8, '#8a5a2b');
  for (let i = 0; i < 4; i++) { circ(c, 410 + i * 36, 178, 15, ['#f2f2f2', '#f6c453', '#90be6d', '#f28482'][i]); circ(c, 410 + i * 36, 178, 8, 'rgba(0,0,0,0.08)'); }
  // hanging pans
  line(c, 214, 128, 356, 128, '#8a5a2b', 5);
  for (const [px, pr, pc] of [[238, 17, '#6c757d'], [282, 21, '#495057'], [330, 15, '#b08968']]) { line(c, px, 128, px, 142, '#555', 3); circ(c, px, 142 + pr, pr, pc); circ(c, px, 142 + pr, pr * 0.62, 'rgba(255,255,255,0.25)'); }
  // stove + kettle
  shadow(c, 196, 322, 86); box(c, 118, 226, 156, 96, 8, '#e9ecef'); rect(c, 118, 226, 156, 16, '#495057');
  circ(c, 158, 234, 13, '#343a40'); circ(c, 234, 234, 13, '#343a40');
  box(c, 134, 258, 124, 52, 6, '#343a40'); box(c, 142, 266, 108, 30, 4, '#5a4632'); line(c, 134, 252, 258, 252, '#adb5bd', 5);
  for (let i = 0; i < 4; i++) circ(c, 140 + i * 34, 246, 5, '#c0392b');
  const kc = ch.has('kettle') ? '#1d7874' : '#d90429';
  ell(c, 196, 212, 30, 21, kc); rect(c, 184, 188, 24, 8, '#343a40'); circ(c, 196, 186, 5, '#343a40');
  tri(c, 222, 206, 244, 190, 226, 220, kc); c.beginPath(); c.arc(196, 200, 24, Math.PI * 1.08, Math.PI * 1.92); c.strokeStyle = '#343a40'; c.lineWidth = 5; c.stroke();
  ell(c, 140, 216, 20, 13, '#4361ee'); rect(c, 122, 202, 36, 6, '#343a40');
  // fridge
  shadow(c, 492, 404, 46); box(c, 448, 222, 88, 182, 10, '#a8dadc'); line(c, 448, 282, 536, 282, '#6d9ea3', 4);
  line(c, 458, 240, 458, 268, '#457b9d', 5); line(c, 458, 296, 458, 332, '#457b9d', 5);
  box(c, 486, 238, 38, 46, 2, '#fff7ea'); text(c, 'SUN', 505, 252, 12, '#c0392b'); text(c, 'sale', 505, 268, 11, '#555');
  for (const [mx, my, mc] of [[472, 306, '#e4572e'], [498, 322, '#f6c453'], [518, 302, '#7fb069'], [484, 348, '#5b5ea6']]) circ(c, mx, my, 6, mc);
  // table, vase, cups, bread
  shadow(c, 306, 392, 118); ell(c, 306, 322, 118, 26, '#8a5a2b'); ell(c, 306, 314, 118, 26, '#c98d54');
  rect(c, 226, 330, 12, 58, '#8a5a2b'); rect(c, 374, 330, 12, 58, '#8a5a2b');
  const fc = ch.has('flowers') ? '#7b5ea7' : '#f2842c';
  tri(c, 292, 314, 320, 314, 313, 282, '#1d7874'); tri(c, 292, 314, 299, 282, 313, 282, '#1d7874');
  for (const [dx, dy] of [[-20, -52], [0, -64], [20, -52], [-10, -40], [11, -41]]) { line(c, 306, 288, 306 + dx, 288 + dy + 14, '#3e7d3a', 3); circ(c, 306 + dx, 274 + dy + 14, 10, fc); circ(c, 306 + dx, 274 + dy + 14, 4, '#5b3a1e'); }
  ell(c, 238, 308, 26, 10, '#f2f2f2'); ell(c, 238, 300, 22, 12, '#e0a458'); line(c, 226, 296, 250, 292, '#b97a35', 3);
  for (const cx of [356, 392]) { box(c, cx, 298, 22, 16, 3, '#f2f2f2'); c.beginPath(); c.arc(cx + 25, 306, 7, -1.2, 1.2); c.strokeStyle = '#f2f2f2'; c.lineWidth = 4; c.stroke(); ell(c, cx + 11, 300, 9, 3, '#6f4e37'); }
  ell(c, 306, 402, 150, 15, '#b23a48'); ell(c, 306, 402, 112, 10, '#e5989b');
  if (!ch.has('cat')) cat(c, 412, 362, 1);
  else { ell(c, 412, 384, 40, 10, '#f6c453'); ell(c, 412, 384, 28, 7, '#e07a2f'); }
}

/* ---------------- Room 2 · Garden ---------------- */
function paintGarden(c, ch) {
  const g = c.createLinearGradient(0, 0, 0, 420); g.addColorStop(0, '#aee3f5'); g.addColorStop(0.55, '#dff3d8'); g.addColorStop(1, '#8fce6e');
  c.fillStyle = g; c.fillRect(0, 0, 560, 420);
  circ(c, 64, 56, 30, '#ffd94d'); circ(c, 64, 56, 40, 'rgba(255,217,77,0.3)');
  for (const [cx, cy] of [[180, 52], [330, 38], [470, 64]]) { ell(c, cx, cy, 38, 15, '#fff'); ell(c, cx + 26, cy - 8, 26, 13, '#fff'); }
  ell(c, 90, 300, 220, 90, '#7cbf5a'); ell(c, 500, 310, 230, 95, '#74bd58'); rect(c, 0, 330, 560, 90, '#69b04e');
  // fence
  for (let i = 0; i < 12; i++) { const fx = 8 + i * 47; box(c, fx, 252, 34, 96, 3, '#e8dcc8'); tri(c, fx, 252, fx + 34, 252, fx + 17, 236, '#e8dcc8'); }
  rect(c, 0, 282, 560, 9, '#d8c8a8'); rect(c, 0, 322, 560, 9, '#d8c8a8');
  if (!ch.has('fence')) { for (let i = 0; i < 4; i++) rect(c, 482, 262 + i * 22, 26, 11, i % 2 ? '#e4572e' : '#f6c453'); }
  // apple tree
  shadow(c, 330, 356, 92); tri(c, 316, 352, 344, 352, 336, 210, '#7c4a21'); tri(c, 330, 250, 272, 196, 292, 188, '#7c4a21'); tri(c, 332, 240, 392, 190, 404, 202, '#7c4a21');
  for (const [tx, ty, tr] of [[330, 128, 78], [262, 164, 52], [398, 160, 54], [330, 84, 52]]) circ(c, tx, ty, tr, '#4e9b47');
  for (const [tx, ty, tr] of [[300, 110, 46], [366, 120, 42], [330, 160, 48]]) circ(c, tx, ty, tr, '#5cab52');
  const apples = [[286, 104], [330, 82], [372, 108], [262, 152], [312, 146], [356, 158], [398, 146], [330, 196]];
  apples.forEach(([ax, ay], i) => { if (ch.has('apples') && i % 2 === 0) return; circ(c, ax, ay, 10, '#d90429'); circ(c, ax - 3, ay - 3, 3, '#ff8fa3'); line(c, ax, ay - 9, ax + 3, ay - 15, '#5b3a1e', 2.5); });
  // sunflowers
  const sunflower = (x, h) => { line(c, x, 360, x, 360 - h, '#3e7d3a', 6); ell(c, x - 16, 360 - h * 0.45, 18, 8, '#57a047', -0.6); ell(c, x + 16, 360 - h * 0.6, 18, 8, '#57a047', 0.6);
    for (let i = 0; i < 12; i++) { const a = i * TAU / 12; ell(c, x + Math.cos(a) * 26, 360 - h + Math.sin(a) * 26, 13, 7, '#f6c453', a); } circ(c, x, 360 - h, 19, '#6f4e37'); circ(c, x, 360 - h, 12, '#8a5a2b'); };
  if (!ch.has('sunflower')) sunflower(92, 210);
  sunflower(152, 168); sunflower(36, 140);
  // birdhouse
  line(c, 462, 348, 462, 140, '#8a5a2b', 8); box(c, 432, 104, 60, 58, 4, '#c98d54');
  tri(c, 424, 106, 500, 106, 462, 66, ch.has('birdhouse') ? '#7b5ea7' : '#2a9d8f');
  circ(c, 462, 128, 13, '#3b2a1a'); line(c, 448, 150, 476, 150, '#8a5a2b', 5);
  ell(c, 462, 144, 9, 7, '#f28482'); circ(c, 470, 136, 6, '#f28482'); tri(c, 476, 136, 484, 139, 476, 141, '#e07a2f');
  // flower beds + path
  tri(c, 238, 420, 322, 420, 300, 330, '#e8dcc8'); tri(c, 238, 420, 300, 330, 262, 330, '#e8dcc8');
  for (let i = 0; i < 26; i++) { const fx = 20 + (i * 53) % 520, fy = 356 + (i * 29) % 52; if (fx > 232 && fx < 328) continue;
    line(c, fx, fy + 12, fx, fy, '#3e7d3a', 2.5); circ(c, fx, fy - 3, 6, ['#e4572e', '#f6c453', '#ef476f', '#ffffff'][i % 4]); circ(c, fx, fy - 3, 2.2, '#ffd94d'); }
  for (let i = 0; i < 40; i++) line(c, 12 + (i * 67) % 540, 404, 8 + (i * 67) % 540, 392 - (i % 3) * 4, '#4e9b47', 2.5);
  // watering can (moved) + pots + butterfly (added)
  const wx = ch.has('watering') ? 250 : 168;
  shadow(c, wx, 366, 36); box(c, wx - 26, 318, 52, 40, 7, '#2a9d8f'); tri(c, wx - 26, 330, wx - 56, 306, wx - 22, 348, '#2a9d8f'); circ(c, wx - 56, 304, 8, '#1d7874');
  c.beginPath(); c.arc(wx + 8, 318, 20, Math.PI, TAU); c.strokeStyle = '#1d7874'; c.lineWidth = 6; c.stroke();
  plantPot(c, 516, 362, 1, '#c65d21', '#ef476f'); plantPot(c, 60, 374, 0.9, '#5b5ea6', '#f6c453');
  if (ch.has('butterfly')) { ell(c, 240, 188, 15, 10, '#7b5ea7', -0.7); ell(c, 264, 188, 15, 10, '#9d7bd8', 0.7); ell(c, 243, 206, 11, 8, '#5b3a8a', 0.6); ell(c, 261, 206, 11, 8, '#7b5ea7', -0.6); ell(c, 252, 198, 4, 13, '#333'); }
  else { ell(c, 252, 196, 5, 5, 'rgba(255,255,255,0.0)'); }
  // tomatoes row
  for (let i = 0; i < 3; i++) { const tx = 96 + i * 44; line(c, tx, 392, tx, 344, '#8a5a2b', 4); circ(c, tx, 356, 20, '#4e9b47'); circ(c, tx - 8, 362, 7, '#d90429'); circ(c, tx + 9, 350, 7, '#d90429'); }
}

/* ---------------- Room 3 · Piano room ---------------- */
function paintPiano(c, ch) {
  wallFloor(c, '#e8dff2', '#8a5a7a');
  windowPane(c, 30, 40, 110, 170, '#cfe8f7');
  // curtain with dots
  box(c, 22, 32, 34, 196, 8, '#7b5ea7'); box(c, 114, 32, 34, 196, 8, '#7b5ea7');
  if (!ch.has('curtain')) for (let i = 0; i < 6; i++) { circ(c, 39, 58 + i * 30, 5, '#ffd9ec'); circ(c, 131, 58 + i * 30, 5, '#ffd9ec'); }
  line(c, 16, 30, 154, 30, '#5b3a8a', 6);
  // wedding photo (missing)
  if (!ch.has('photo')) { box(c, 414, 58, 76, 76, 4, '#7c4a21'); rect(c, 422, 66, 60, 60, '#f7e8d0'); circ(c, 442, 92, 11, '#e8b08a'); circ(c, 466, 92, 11, '#c98d64'); tri(c, 430, 126, 454, 126, 442, 102, '#ffffff'); tri(c, 454, 126, 478, 126, 466, 102, '#343a40'); circ(c, 442, 80, 7, '#5b3a1e'); }
  else { box(c, 414, 58, 76, 76, 4, '#7c4a21'); rect(c, 422, 66, 60, 60, '#d9c8e8'); text(c, '1958', 452, 98, 16, '#7b5ea7'); }
  // framed art + sconce
  box(c, 240, 52, 92, 66, 4, '#7c4a21'); rect(c, 248, 60, 76, 50, '#bfe6f2'); tri(c, 248, 110, 288, 74, 310, 110, '#4e9b47'); tri(c, 282, 110, 310, 84, 324, 110, '#3e7d3a'); circ(c, 306, 74, 9, '#ffd94d');
  // grand piano
  shadow(c, 286, 388, 190);
  c.beginPath(); c.moveTo(120, 238); c.lineTo(430, 238); c.quadraticCurveTo(500, 238, 486, 196); c.quadraticCurveTo(420, 158, 300, 166); c.lineTo(120, 182); c.closePath(); c.fillStyle = '#23202b'; c.fill();
  c.beginPath(); c.moveTo(150, 182); c.lineTo(300, 120); c.lineTo(470, 150); c.quadraticCurveTo(430, 176, 300, 172); c.lineTo(150, 190); c.closePath(); c.fillStyle = '#35313f'; c.fill();
  line(c, 300, 172, 372, 116, '#23202b', 7);
  rect(c, 128, 238, 270, 20, '#17151d');
  for (let i = 0; i < 28; i++) rect(c, 134 + i * 9.4, 240, 7.6, 16, '#fffaf0');
  for (let i = 0; i < 20; i++) if (i % 7 !== 3) rect(c, 140 + i * 13, 240, 5, 10, '#17151d');
  for (const lx of [150, 300, 440]) { rect(c, lx, 258, 14, 104, '#23202b'); circ(c, lx + 7, 368, 9, '#c9a227'); }
  rect(c, 236, 258, 60, 10, '#23202b'); for (let i = 0; i < 3; i++) rect(c, 246 + i * 16, 268, 10, 6, '#c9a227');
  // sheet music
  box(c, 252, 168, 64, 46, 2, '#fffaf0'); for (let i = 0; i < 5; i++) line(c, 258, 178 + i * 7, 310, 178 + i * 7, '#999', 1.6);
  for (let i = 0; i < 8; i++) circ(c, 264 + i * 6, 180 + (i * 13) % 26, 2.6, '#333');
  // candles (count) on piano
  const candles = ch.has('candles') ? 2 : 3;
  for (let i = 0; i < candles; i++) { const cx = 96 + i * 24; rect(c, cx, 168, 11, 34, '#fff3d6'); ell(c, cx + 5, 160, 5, 9, '#ffb703'); circ(c, cx + 5, 160, 13, 'rgba(255,183,3,0.25)'); rect(c, cx - 4, 200, 19, 6, '#c9a227'); }
  rect(c, 84, 204, 84, 8, '#17151d');
  // metronome (moved)
  const mx = ch.has('metronome') ? 398 : 356;
  tri(c, mx - 18, 196, mx + 18, 196, mx, 146, '#7c4a21'); tri(c, mx - 11, 190, mx + 11, 190, mx, 156, '#a9713a');
  line(c, mx, 188, mx + 13, 158, '#e9ecef', 3); circ(c, mx + 10, 164, 4.5, '#c9a227');
  // lamp (lit/unlit)
  line(c, 168, 356, 168, 272, '#5b3a8a', 6); ell(c, 168, 362, 26, 8, '#5b3a8a');
  tri(c, 144, 272, 192, 272, 180, 234, ch.has('lamp') ? '#9a8fb0' : '#ffb703');
  if (!ch.has('lamp')) circ(c, 168, 258, 28, 'rgba(255,183,3,0.28)');
  // side table + teacup (color)
  shadow(c, 238, 392, 52); ell(c, 238, 346, 52, 13, '#7c4a21'); rect(c, 232, 352, 12, 40, '#7c4a21');
  box(c, 224, 322, 28, 20, 4, ch.has('teacup') ? '#d90429' : '#2a9d8f');
  c.beginPath(); c.arc(256, 332, 8, -1.2, 1.2); c.strokeStyle = ch.has('teacup') ? '#d90429' : '#2a9d8f'; c.lineWidth = 4; c.stroke();
  ell(c, 238, 324, 12, 4, '#6f4e37'); ell(c, 238, 346, 24, 5, '#e9ecef');
  bookRow(c, 184, 344, 2, ['#b23a48', '#4361ee']);
  // bookshelf (count)
  box(c, 462, 196, 84, 168, 4, '#7c4a21'); rect(c, 470, 204, 68, 152, '#5b3a1e');
  rect(c, 470, 256, 68, 7, '#7c4a21'); rect(c, 470, 308, 68, 7, '#7c4a21');
  bookRow(c, 474, 256, ch.has('books') ? 2 : 4, ['#b23a48', '#f6c453', '#2a9d8f', '#5b5ea6']);
  bookRow(c, 474, 308, 4, ['#7fb069', '#e4572e', '#4361ee', '#ef476f']);
  plantPot(c, 506, 330, 0.75, '#c65d21', '#ef476f');
  ell(c, 292, 402, 170, 15, '#7b5ea7'); ell(c, 292, 402, 126, 10, '#b8a6d9');
  cat(c, 404, 374, 0.85, '#e0a458');
}

/* ---------------- Room 4 · Attic ---------------- */
function paintAttic(c, ch) {
  rect(c, 0, 0, 560, 420, '#cbb59a');
  tri(c, 0, 0, 560, 0, 560, 120, '#a98a68'); tri(c, 0, 0, 0, 120, 560, 0, '#b99a76');
  for (let i = 0; i < 7; i++) line(c, 40 + i * 80, 0, 10 + i * 80, 150, 'rgba(90,60,30,0.4)', 7);
  rect(c, 0, 330, 560, 90, '#9a7350');
  c.strokeStyle = 'rgba(70,45,20,0.35)'; c.lineWidth = 2;
  for (let x = 0; x < 560; x += 56) { c.beginPath(); c.moveTo(x, 330); c.lineTo(x - 18, 420); c.stroke(); }
  // round window + moon (added)
  circ(c, 292, 92, 46, '#7c4a21'); circ(c, 292, 92, 38, '#2b3a67');
  for (let i = 0; i < 14; i++) circ(c, 262 + (i * 23) % 62, 64 + (i * 17) % 56, 1.8, '#fff');
  if (ch.has('window')) { circ(c, 306, 80, 15, '#f7ead1'); circ(c, 300, 76, 13, '#2b3a67'); }
  line(c, 292, 54, 292, 130, '#7c4a21', 5); line(c, 254, 92, 330, 92, '#7c4a21', 5);
  // sign (text)
  box(c, 348, 62, 96, 44, 4, '#e8dcc8'); rect(c, 348, 62, 96, 44, '#e8dcc8');
  text(c, ch.has('sign') ? 'KEEP OUT' : 'ATTIC', 396, 80, 17, '#7c4a21');
  text(c, ch.has('sign') ? '— no entry —' : 'mind the beam', 396, 97, 11, '#7c4a21', false);
  // kite (missing)
  if (!ch.has('kite')) { tri(c, 110, 52, 156, 110, 110, 168, '#e4572e'); tri(c, 110, 52, 64, 110, 110, 168, '#f6c453');
    line(c, 110, 52, 110, 168, '#7c4a21', 2.5); line(c, 64, 110, 156, 110, '#7c4a21', 2.5);
    c.beginPath(); c.moveTo(110, 168); c.quadraticCurveTo(140, 200, 118, 232); c.strokeStyle = '#555'; c.lineWidth = 2.5; c.stroke();
    for (let i = 0; i < 3; i++) tri(c, 122 + i * 4, 188 + i * 16, 138 + i * 2, 196 + i * 16, 120 + i * 4, 202 + i * 16, ['#2a9d8f', '#ef476f', '#4361ee'][i]); }
  else { line(c, 70, 70, 150, 150, 'rgba(90,60,30,0.25)', 3); }
  // hat stand + hat (color)
  line(c, 210, 356, 210, 200, '#7c4a21', 7); ell(c, 210, 362, 30, 8, '#7c4a21');
  line(c, 210, 224, 182, 206, '#7c4a21', 5); line(c, 210, 224, 238, 206, '#7c4a21', 5);
  ell(c, 210, 198, 34, 9, ch.has('hat') ? '#2a9d8f' : '#7b5ea7');
  c.beginPath(); c.arc(210, 198, 20, Math.PI, TAU); c.fillStyle = ch.has('hat') ? '#2a9d8f' : '#7b5ea7'; c.fill();
  rect(c, 190, 190, 40, 7, '#f6c453');
  ell(c, 238, 216, 20, 6, '#b23a48'); c.beginPath(); c.arc(238, 216, 12, Math.PI, TAU); c.fillStyle = '#b23a48'; c.fill();
  // globe (color)
  shadow(c, 462, 262, 44); line(c, 462, 256, 462, 222, '#7c4a21', 7); ell(c, 462, 262, 32, 8, '#7c4a21');
  circ(c, 462, 170, 44, ch.has('globe') ? '#7b5ea7' : '#3a86c8');
  ell(c, 444, 152, 20, 13, '#7fb069', -0.5); ell(c, 482, 182, 17, 12, '#e0c084', 0.4); ell(c, 452, 192, 13, 9, '#7fb069', 0.3); ell(c, 488, 146, 11, 8, '#7fb069', -0.4);
  c.beginPath(); c.arc(462, 170, 44, -0.5, 1.8); c.strokeStyle = '#c9a227'; c.lineWidth = 4; c.stroke();
  // boxes (count)
  shadow(c, 140, 392, 84);
  box(c, 66, 316, 96, 72, 3, '#c9a06c'); line(c, 66, 340, 162, 340, '#a97f4a', 4); text(c, 'MISC.', 114, 364, 15, '#7c4a21');
  box(c, 92, 262, 80, 56, 3, '#d9b47e'); line(c, 92, 282, 172, 282, '#a97f4a', 4); text(c, 'MISC. 2', 132, 300, 13, '#7c4a21');
  if (!ch.has('boxes')) { box(c, 172, 330, 62, 58, 3, '#b98d58'); text(c, 'DO NOT', 203, 352, 11, '#7c4a21'); text(c, 'OPEN', 203, 368, 11, '#7c4a21'); }
  // trunk (open)
  shadow(c, 300, 396, 92); box(c, 222, 330, 156, 62, 8, '#6f4e37');
  for (const bx of [248, 292, 336]) rect(c, bx, 330, 12, 62, '#4a3220');
  circ(c, 300, 356, 10, '#c9a227'); rect(c, 295, 350, 10, 14, '#8a6d1f');
  if (ch.has('trunk')) { c.save(); c.translate(224, 334); c.rotate(-0.42); box(c, 0, -30, 150, 32, 14, '#7c5a3e'); c.restore();
    box(c, 246, 316, 44, 22, 2, '#fff7ea'); box(c, 300, 310, 40, 24, 2, '#f7e8d0'); line(c, 246, 327, 290, 327, '#b23a48', 3); }
  else { c.beginPath(); c.arc(300, 334, 78, Math.PI, TAU); c.fillStyle = '#7c5a3e'; c.fill(); rect(c, 222, 326, 156, 10, '#4a3220'); }
  // rocking horse (moved)
  const hx = ch.has('rocking') ? 392 : 452;
  shadow(c, hx, 396, 58);
  c.beginPath(); c.arc(hx, 356, 52, 0.25, Math.PI - 0.25); c.strokeStyle = '#7c4a21'; c.lineWidth = 7; c.stroke();
  line(c, hx - 30, 386, hx - 22, 340, '#7c4a21', 6); line(c, hx + 30, 386, hx + 22, 340, '#7c4a21', 6);
  ell(c, hx, 326, 42, 20, '#e8dcc8'); tri(c, hx + 30, 320, hx + 58, 282, hx + 44, 336, '#e8dcc8');
  ell(c, hx + 56, 284, 17, 11, '#e8dcc8', 0.5); circ(c, hx + 60, 280, 3, '#333');
  tri(c, hx + 44, 272, hx + 52, 256, hx + 56, 274, '#e8dcc8');
  c.beginPath(); c.moveTo(hx + 46, 268); c.quadraticCurveTo(hx + 26, 300, hx + 34, 330); c.strokeStyle = '#b23a48'; c.lineWidth = 9; c.stroke();
  box(c, hx - 16, 306, 34, 16, 4, '#b23a48'); line(c, hx - 40, 322, hx - 62, 348, '#b23a48', 8);
  // misc: lamp, frames, string lights, suitcase
  for (let i = 0; i < 9; i++) { const lx = 30 + i * 62, ly = 158 + Math.sin(i * 1.2) * 12; circ(c, lx, ly, 6, ['#ffb703', '#ef476f', '#2a9d8f'][i % 3]); circ(c, lx, ly, 12, 'rgba(255,183,3,0.16)'); }
  box(c, 486, 286, 58, 44, 5, '#5b5ea6'); line(c, 486, 308, 544, 308, '#3d3f73', 4); rect(c, 504, 276, 22, 10, '#3d3f73');
  box(c, 30, 220, 54, 70, 3, '#7c4a21'); rect(c, 37, 227, 40, 56, '#f7e8d0'); circ(c, 57, 250, 12, '#e8b08a'); tri(c, 40, 283, 74, 283, 57, 262, '#2a9d8f');
}

/* ---------------- Room 5 · Porch at dusk ---------------- */
function paintPorch(c, ch) {
  const g = c.createLinearGradient(0, 0, 0, 420); g.addColorStop(0, '#2b3a67'); g.addColorStop(0.5, '#7b5ea7'); g.addColorStop(0.78, '#e8836b'); g.addColorStop(1, '#5b4a68');
  c.fillStyle = g; c.fillRect(0, 0, 560, 420);
  const stars = [[40, 40], [110, 70], [180, 34], [250, 56], [320, 30], [392, 62], [440, 36], [70, 120], [210, 96], [360, 104]];
  stars.forEach(([sx, sy], i) => { if (ch.has('stars') && i % 2 === 0) return; circ(c, sx, sy, 2.6, '#fff7d6'); line(c, sx - 6, sy, sx + 6, sy, 'rgba(255,247,214,0.6)', 1.6); line(c, sx, sy - 6, sx, sy + 6, 'rgba(255,247,214,0.6)', 1.6); });
  const mr = ch.has('moon') ? 34 : 21;
  circ(c, 492, 70, mr + 12, 'rgba(247,234,209,0.25)'); circ(c, 492, 70, mr, '#f7ead1'); circ(c, 492 - mr * 0.3, 62, mr * 0.16, '#e3d3ae'); circ(c, 492 + mr * 0.25, 80, mr * 0.12, '#e3d3ae');
  ell(c, 80, 330, 200, 70, '#3d3350'); ell(c, 520, 336, 190, 72, '#463a5c');
  // house wall + door (open)
  rect(c, 196, 130, 200, 230, '#8a6d8f'); rect(c, 186, 118, 220, 18, '#5b4a68');
  for (let y = 150; y < 356; y += 26) line(c, 196, y, 396, y, 'rgba(0,0,0,0.14)', 3);
  if (ch.has('door')) { rect(c, 254, 150, 76, 210, '#f2c879'); box(c, 322, 156, 52, 204, 3, '#2a9d8f'); circ(c, 334, 262, 5, '#c9a227');
    rect(c, 266, 176, 44, 60, '#ffe9bd'); ell(c, 292, 318, 20, 34, 'rgba(90,55,25,0.3)'); }
  else { box(c, 254, 150, 76, 210, 3, '#2a9d8f'); box(c, 266, 164, 52, 66, 3, '#ffd98a'); line(c, 292, 164, 292, 230, '#2a9d8f', 5); circ(c, 318, 262, 5, '#c9a227'); }
  // windows glowing
  for (const wx of [212, 342]) { box(c, wx, 168, 42, 56, 3, '#ffd98a'); line(c, wx + 21, 168, wx + 21, 224, '#5b4a68', 4); line(c, wx, 196, wx + 42, 196, '#5b4a68', 4); }
  // porch floor + posts + steps
  rect(c, 0, 356, 560, 64, '#6f5a7a');
  for (let x = 0; x < 560; x += 52) line(c, x, 356, x - 14, 420, 'rgba(0,0,0,0.2)', 3);
  rect(c, 22, 130, 14, 230, '#e8dcc8'); rect(c, 524, 130, 14, 230, '#e8dcc8'); rect(c, 0, 116, 560, 16, '#5b4a68');
  rect(c, 240, 384, 120, 14, '#85739c'); rect(c, 224, 398, 152, 14, '#9685ad');
  // lanterns (count)
  c.beginPath(); c.moveTo(20, 132); c.quadraticCurveTo(280, 176, 540, 132); c.strokeStyle = 'rgba(255,247,214,0.7)'; c.lineWidth = 2.5; c.stroke();
  const lanternCols = ['#ffb703', '#ef476f', '#2a9d8f', '#f2842c', '#ffd94d', '#ef476f'];
  for (let i = 0; i < 6; i++) { if (ch.has('lanterns') && i === 1) continue; const lx = 70 + i * 84, ly = 148 + Math.sin(i / 5 * Math.PI) * 22;
    line(c, lx, ly - 14, lx, ly, '#333', 2); ell(c, lx, ly + 12, 15, 17, lanternCols[i]); ell(c, lx, ly + 12, 15, 17, 'rgba(255,220,120,0.35)');
    for (const off of [-8, 0, 8]) { c.beginPath(); c.ellipse(lx + off, ly + 12, 4, 16, 0, 0, TAU); c.strokeStyle = 'rgba(0,0,0,0.18)'; c.lineWidth = 1.6; c.stroke(); } }
  // rocking chairs (one missing)
  const chair = (x, col) => { shadow(c, x, 362, 44); c.beginPath(); c.arc(x, 326, 46, 0.3, Math.PI - 0.3); c.strokeStyle = col; c.lineWidth = 6; c.stroke();
    for (let i = 0; i < 4; i++) line(c, x - 26 + i * 4, 352, x - 34 + i * 5, 262, col, 6);
    line(c, x - 36, 262, x - 8, 262, col, 7); rect(c, x - 34, 308, 66, 10, col); line(c, x + 26, 314, x + 30, 352, col, 6); line(c, x - 30, 296, x + 28, 296, col, 6); };
  chair(84, '#e8dcc8');
  if (!ch.has('chair')) chair(168, '#c9b8d9'); else { ell(c, 168, 360, 42, 9, 'rgba(0,0,0,0.18)'); plantPot(c, 168, 330, 0.9, '#c65d21', '#ffd94d'); }
  // radio table (dial text/position)
  shadow(c, 440, 362, 56); rect(c, 392, 292, 96, 12, '#7c4a21'); rect(c, 402, 304, 10, 54, '#7c4a21'); rect(c, 468, 304, 10, 54, '#7c4a21');
  box(c, 396, 244, 88, 50, 8, '#b08968'); circ(c, 418, 269, 15, '#5b3a1e'); circ(c, 418, 269, 9, '#8a5a2b');
  box(c, 442, 254, 34, 16, 3, '#fff7ea'); const needle = ch.has('radio') ? 470 : 450;
  line(c, needle, 254, needle, 270, '#c0392b', 3); text(c, 'FM', 459, 282, 11, '#5b3a1e');
  line(c, 476, 246, 512, 196, '#d9d9d9', 3); circ(c, 512, 196, 4, '#d9d9d9');
  for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(516, 222, 10 + i * 9, -0.9, 0.7); c.strokeStyle = 'rgba(255,217,138,0.75)'; c.lineWidth = 3; c.stroke(); }
  plantPot(c, 500, 330, 1, ch.has('plant') ? '#2a9d8f' : '#c65d21', '#ef476f');
  // bicycle (moved)
  const bx = ch.has('bike') ? 452 : 84;
  if (!ch.has('bike')) { /* drawn at left, overlapping steps edge */ }
  const bike = (x, y) => { circ(c, x - 34, y, 24, 'rgba(0,0,0,0)'); c.beginPath(); c.arc(x - 34, y, 24, 0, TAU); c.strokeStyle = '#d9d9d9'; c.lineWidth = 4; c.stroke();
    c.beginPath(); c.arc(x + 38, y, 24, 0, TAU); c.stroke();
    line(c, x - 34, y, x, y - 34, '#e4572e', 5); line(c, x, y - 34, x + 38, y, '#e4572e', 5); line(c, x - 34, y, x + 6, y - 6, '#e4572e', 5); line(c, x + 6, y - 6, x, y - 34, '#e4572e', 5);
    line(c, x - 8, y - 40, x + 8, y - 40, '#333', 6); line(c, x + 30, y - 44, x + 44, y - 38, '#d9d9d9', 4); circ(c, x + 6, y - 6, 7, '#c9a227'); };
  bike(bx, 388);
  if (ch.has('cat2')) cat(c, 330, 356, 0.9, '#8d99ae');
  // fireflies
  for (let i = 0; i < 12; i++) circ(c, 30 + (i * 47) % 510, 240 + (i * 31) % 120, 2.6, 'rgba(255,240,160,0.9)');
}

/* ---------------- Room 6 · Bedroom ---------------- */
function paintBedroom(c, ch) {
  wallFloor(c, '#f2e3d5', '#a9713a', 336);
  windowPane(c, 36, 44, 118, 150, '#ffe3c2');
  box(c, 26, 36, 30, 176, 8, '#b23a48'); box(c, 134, 36, 30, 176, 8, '#b23a48');
  if (!ch.has('curtain2')) for (let i = 0; i < 4; i++) { rect(c, 32 + i * 6, 44, 3, 160, '#ffd9a0'); rect(c, 140 + i * 6, 44, 3, 160, '#ffd9a0'); }
  line(c, 20, 34, 170, 34, '#7c4a21', 6);
  clockFace(c, 292, 70, 22, ch.has('clock2') ? 11 : 7, ch.has('clock2') ? 55 : 5);
  // bed + quilt (patch pattern)
  shadow(c, 210, 392, 168);
  box(c, 52, 196, 26, 168, 10, '#7c4a21'); box(c, 348, 252, 24, 112, 10, '#7c4a21');
  circ(c, 65, 192, 15, '#8a5a2b'); circ(c, 360, 248, 13, '#8a5a2b');
  box(c, 72, 262, 288, 96, 12, '#fff7ea');
  const patches = ['#b23a48', '#f6c453', '#2a9d8f', '#5b5ea6', '#ef476f', '#7fb069', '#e07a2f', '#90be6d'];
  for (let rI = 0; rI < 3; rI++) for (let cI = 0; cI < 6; cI++) {
    const px = 150 + cI * 35, py = 268 + rI * 30;
    if (ch.has('quilt') && rI === 1 && cI === 2) { rect(c, px, py, 33, 28, '#fff7ea'); continue; }
    rect(c, px, py, 33, 28, patches[(rI * 6 + cI) % patches.length]);
    circ(c, px + 16, py + 14, 4, 'rgba(255,255,255,0.5)');
  }
  box(c, 80, 240, 76, 40, 14, '#ffffff'); box(c, 88, 248, 60, 24, 10, '#f7e8d0');
  ell(c, 118, 262, 20, 12, '#e5989b'); circ(c, 106, 256, 3, '#333'); circ(c, 130, 256, 3, '#333');
  // slippers (moved)
  const sx = ch.has('slippers') ? 196 : 120;
  for (const off of [0, 34]) { ell(c, sx + off, 384, 20, 10, '#ef476f'); ell(c, sx + off - 8, 378, 11, 8, '#f78fb3'); circ(c, sx + off - 14, 374, 5, '#ffd9ec'); }
  // rug (color)
  ell(c, 292, 402, 150, 16, ch.has('rug') ? '#2a9d8f' : '#b23a48');
  ell(c, 292, 402, 108, 11, ch.has('rug') ? '#90d8d2' : '#e5989b');
  ell(c, 292, 402, 62, 7, ch.has('rug') ? '#2a9d8f' : '#b23a48');
  // dresser + mirror (photo missing) + vase (color) + letter (added)
  shadow(c, 452, 392, 84); box(c, 386, 252, 132, 132, 6, '#8a5a2b');
  for (let i = 0; i < 3; i++) { box(c, 396, 264 + i * 40, 112, 32, 4, '#a9713a'); circ(c, 452, 280 + i * 40, 5, '#c9a227'); }
  box(c, 402, 58, 100, 140, 46, '#7c4a21'); box(c, 410, 66, 84, 124, 40, '#cfe8f2');
  ell(c, 438, 118, 26, 44, 'rgba(255,255,255,0.45)', 0.4);
  if (!ch.has('mirror')) { box(c, 462, 84, 34, 44, 2, '#fff7ea'); circ(c, 479, 102, 9, '#c98d64'); tri(c, 466, 128, 492, 128, 479, 112, '#343a40'); }
  const vc = ch.has('vase') ? '#f6c453' : '#5b5ea6';
  tri(c, 342, 252, 370, 252, 363, 222, vc); tri(c, 342, 252, 349, 222, 363, 222, vc);
  for (const [dx, dy] of [[-14, -44], [0, -54], [14, -44]]) { line(c, 356, 226, 356 + dx, 226 + dy + 12, '#3e7d3a', 3); circ(c, 356 + dx, 216 + dy + 12, 9, '#ef476f'); circ(c, 356 + dx, 216 + dy + 12, 3.6, '#ffd94d'); }
  if (ch.has('letter')) { box(c, 420, 224, 58, 36, 3, '#fff7ea'); tri(c, 420, 224, 478, 224, 449, 246, '#f0dfc2'); circ(c, 449, 244, 7, '#b23a48'); text(c, 'for you', 449, 234, 10, '#7c4a21', false); }
  else { box(c, 424, 232, 44, 20, 3, '#e8dcc8'); line(c, 424, 242, 468, 242, '#c9b896', 3); }
  // bedside books (count) + lamp + plant (size)
  box(c, 470, 344, 62, 44, 4, '#7c4a21');
  const nb = ch.has('books2') ? 1 : 3;
  for (let i = 0; i < nb; i++) box(c, 482, 330 - i * 13, 42 - i * 5, 12, 2, ['#b23a48', '#2a9d8f', '#f6c453'][i]);
  line(c, 404, 252, 404, 206, '#5b3a8a', 5); tri(c, 382, 206, 426, 206, 416, 172, '#ffb703'); circ(c, 404, 192, 26, 'rgba(255,183,3,0.25)');
  const ps = ch.has('plant2') ? 0.55 : 1;
  box(c, 492, 40, 56, 92, 4, '#fff7ea'); rect(c, 498, 46, 44, 80, '#ffe3c2'); circ(c, 528, 66, 10, '#ffd94d');
  plantPot(c, 516, 118, ps, '#c65d21', '#ef476f');
  // wall photos + bunting
  for (const [fx, fy, fc2] of [[196, 84, '#2a9d8f'], [348, 92, '#ef476f']]) { box(c, fx, fy, 52, 62, 3, '#7c4a21'); rect(c, fx + 6, fy + 6, 40, 50, '#f7e8d0'); circ(c, fx + 26, fy + 28, 10, '#e8b08a'); tri(c, fx + 10, fy + 56, fx + 42, fy + 56, fx + 26, fy + 38, fc2); }
  c.beginPath(); c.moveTo(180, 36); c.quadraticCurveTo(300, 66, 420, 36); c.strokeStyle = '#b23a48'; c.lineWidth = 2.5; c.stroke();
  for (let i = 0; i < 8; i++) { const bx2 = 196 + i * 30, by2 = 44 + Math.sin(i / 7 * Math.PI) * 14; tri(c, bx2, by2, bx2 + 20, by2 + 2, bx2 + 10, by2 + 20, patches[i % patches.length]); }
  cat(c, 300, 330, 0.8, '#8d99ae');
}

const PAINTERS = { kitchen: paintKitchen, garden: paintGarden, piano: paintPiano, attic: paintAttic, porch: paintPorch, bedroom: paintBedroom };
export function paintScene(ctx, sceneId, changed) {
  ctx.save();
  ctx.beginPath(); ctx.rect(0, 0, 560, 420); ctx.clip();
  PAINTERS[sceneId](ctx, changed);
  // soft vignette unifies both panels
  const v = ctx.createRadialGradient(280, 200, 240, 280, 210, 430);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(40,20,10,0.14)');
  ctx.fillStyle = v; ctx.fillRect(0, 0, 560, 420);
  ctx.restore();
}
export const SCENE_PAINTER_NAMES = Object.keys(PAINTERS);
