// campaign-state.js — progress through the six rooms: unlocked rooms, stars
// earned (speed + few mistakes + hints left), and a guarded localStorage save.
const SAVE_KEY = 'grandmas-house-last-summer-v1';
export class CampaignState {
  constructor(roomCount) {
    this.roomCount = roomCount;
    this.unlocked = 1;
    this.stars = new Array(roomCount).fill(0);
    this.loadSave();
  }
  loadSave() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return;
      const data = JSON.parse(raw);
      if (Number.isInteger(data.unlocked)) this.unlocked = Math.min(this.roomCount, Math.max(1, data.unlocked));
      if (Array.isArray(data.stars)) this.stars = this.stars.map((_, i) => Math.min(3, Math.max(0, data.stars[i] | 0)));
    } catch { /* private mode: play without saving */ }
  }
  saveProgress() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify({ unlocked: this.unlocked, stars: this.stars })); } catch { /* ignore */ }
  }
  isUnlocked(index) { return index < this.unlocked; }
  totalStars() { return this.stars.reduce((a, b) => a + b, 0); }
  recordRoomResult(index, { secondsLeft, mistakes, hintsLeft }) {
    let stars = 1;
    if (secondsLeft >= 20 && mistakes <= 4) stars = 2;
    if (secondsLeft >= 55 && mistakes <= 2 && hintsLeft >= 1) stars = 3;
    this.stars[index] = Math.max(this.stars[index], stars);
    this.unlocked = Math.max(this.unlocked, Math.min(this.roomCount, index + 2));
    this.saveProgress();
    return stars;
  }
  resetCampaign() { this.unlocked = 1; this.stars.fill(0); this.saveProgress(); }
}
export function starString(n) { return '★★★'.slice(0, n) + '☆☆☆'.slice(0, 3 - n); }
