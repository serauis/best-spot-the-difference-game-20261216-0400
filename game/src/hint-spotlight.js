// hint-spotlight.js — the hint: a warm spotlight that breathes around one
// unfound difference on both panels for a few seconds, then fades. It points
// at a neighbourhood, never draws the answer ring for you.
export class HintSpotlight {
  constructor() { this.target = null; this.startedAt = 0; this.durationMs = 3400; }
  showHint(difference, nowMs) { this.target = difference; this.startedAt = nowMs; }
  clearHint() { this.target = null; }
  isActive(nowMs) { return !!this.target && nowMs - this.startedAt < this.durationMs; }
  drawSpotlight(ctx, panelX, panelY, nowMs) {
    if (!this.isActive(nowMs)) return;
    const t = (nowMs - this.startedAt) / this.durationMs;
    const fade = t < 0.15 ? t / 0.15 : t > 0.75 ? (1 - t) / 0.25 : 1;
    const pulse = 1 + Math.sin(nowMs / 160) * 0.12;
    const x = panelX + this.target.x, y = panelY + this.target.y;
    const radius = (this.target.r + 34) * pulse;
    const glow = ctx.createRadialGradient(x, y, 4, x, y, radius);
    glow.addColorStop(0, `rgba(255,214,90,${0.5 * fade})`);
    glow.addColorStop(0.65, `rgba(255,183,3,${0.22 * fade})`);
    glow.addColorStop(1, 'rgba(255,183,3,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(x, y, radius, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x, y, radius * 0.78, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(255,214,90,${0.85 * fade})`;
    ctx.lineWidth = 3; ctx.setLineDash([9, 7]); ctx.lineDashOffset = -nowMs / 40; ctx.stroke(); ctx.setLineDash([]);
  }
}
