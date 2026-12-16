// keyboard-reticle.js — full keyboard play: arrows/WASD glide a reticle over
// the left panel (mirrored on the right), Enter/Space marks, H hints, P pauses,
// M mutes, L toggles the magnifier. The reticle only appears once used.
import { PANEL_W, PANEL_H } from './difference-catalog.js';
export class KeyboardReticle {
  constructor() { this.x = PANEL_W / 2; this.y = PANEL_H / 2; this.visible = false; this.keys = new Set(); }
  handleKeyDown(event, actions) {
    const key = event.key.toLowerCase();
    const moves = { arrowleft: 1, arrowright: 1, arrowup: 1, arrowdown: 1, a: 1, d: 1, w: 1, s: 1 };
    if (moves[key]) { this.visible = true; this.keys.add(key); event.preventDefault(); return true; }
    if (key === 'enter' || key === ' ') { this.visible = true; actions.markAt(this.x, this.y); event.preventDefault(); return true; }
    if (key === 'h') { actions.hint(); return true; }
    if (key === 'p' || key === 'escape') { actions.pause(); return true; }
    if (key === 'm') { actions.mute(); return true; }
    if (key === 'l') { actions.magnifier(); return true; }
    return false;
  }
  handleKeyUp(event) { this.keys.delete(event.key.toLowerCase()); }
  advanceReticle(dtSeconds) {
    if (!this.keys.size) return;
    const speed = 360 * dtSeconds; // crosses a panel in about a second and a half
    if (this.keys.has('arrowleft') || this.keys.has('a')) this.x -= speed;
    if (this.keys.has('arrowright') || this.keys.has('d')) this.x += speed;
    if (this.keys.has('arrowup') || this.keys.has('w')) this.y -= speed;
    if (this.keys.has('arrowdown') || this.keys.has('s')) this.y += speed;
    this.x = Math.min(PANEL_W - 6, Math.max(6, this.x));
    this.y = Math.min(PANEL_H - 6, Math.max(6, this.y));
  }
  drawReticle(ctx, panelX, panelY, nowMs) {
    if (!this.visible) return;
    const x = panelX + this.x, y = panelY + this.y;
    const r = 20 + Math.sin(nowMs / 220) * 2.5;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 5; ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.strokeStyle = '#d90429'; ctx.lineWidth = 2.6; ctx.setLineDash([7, 6]); ctx.lineDashOffset = nowMs / 50; ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#d90429'; ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2); ctx.fill();
    for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
      ctx.beginPath(); ctx.moveTo(x + dx * (r + 3), y + dy * (r + 3)); ctx.lineTo(x + dx * (r + 11), y + dy * (r + 11));
      ctx.strokeStyle = '#d90429'; ctx.lineWidth = 3; ctx.stroke();
    }
  }
}
