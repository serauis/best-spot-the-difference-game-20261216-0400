// difference-engine.js — the hunt itself: which differences are found, the
// countdown, streaks, wrong-tap penalties, and win/lose. No drawing here.
// Eight seconds: enough to make random clicking lose, gentle enough to forgive a near miss.
export const WRONG_TAP_PENALTY_SECONDS = 8;
export class DifferenceEngine {
  constructor(scene) { this.reset(scene); }
  reset(scene) {
    this.scene = scene;
    this.found = new Set();
    this.secondsLeft = scene.time;
    this.hintsLeft = scene.hints;
    this.mistakes = 0;
    this.streak = 0;
    this.bestStreak = 0;
    this.state = 'playing'; // playing | paused | won | lost
    this.lastTickSecond = Math.ceil(scene.time);
  }
  get totalCount() { return this.scene.differences.length; }
  get foundCount() { return this.found.size; }
  get remainingCount() { return this.totalCount - this.found.size; }
  changedSetForRightPanel() { return new Set(this.scene.differences.map((d) => d.id)); }
  // A tap in panel coordinates (either panel). Returns a result object the UI narrates.
  registerTap(x, y) {
    if (this.state !== 'playing') return { type: 'ignored' };
    let best = null, bestDist = Infinity;
    for (const diff of this.scene.differences) {
      if (this.found.has(diff.id)) continue;
      const dist = Math.hypot(x - diff.x, y - diff.y);
      if (dist <= diff.r && dist < bestDist) { best = diff; bestDist = dist; }
    }
    if (best) {
      this.found.add(best.id);
      this.streak += 1;
      this.bestStreak = Math.max(this.bestStreak, this.streak);
      if (this.remainingCount === 0) this.state = 'won';
      return { type: 'found', difference: best, streak: this.streak, won: this.state === 'won' };
    }
    // Tapping an already-found difference is free; anywhere else costs time.
    for (const diff of this.scene.differences) {
      if (this.found.has(diff.id) && Math.hypot(x - diff.x, y - diff.y) <= diff.r) return { type: 'already', difference: diff };
    }
    this.mistakes += 1;
    this.streak = 0;
    this.secondsLeft = Math.max(0, this.secondsLeft - WRONG_TAP_PENALTY_SECONDS);
    if (this.secondsLeft <= 0) this.state = 'lost';
    return { type: 'wrong', penalty: WRONG_TAP_PENALTY_SECONDS, lost: this.state === 'lost' };
  }
  useHint() {
    if (this.state !== 'playing' || this.hintsLeft <= 0) return null;
    const unfound = this.scene.differences.filter((d) => !this.found.has(d.id));
    if (!unfound.length) return null;
    this.hintsLeft -= 1;
    return unfound[Math.floor(Math.random() * unfound.length)];
  }
  advanceClock(dtSeconds) {
    if (this.state !== 'playing') return { ticked: false };
    this.secondsLeft = Math.max(0, this.secondsLeft - dtSeconds);
    const whole = Math.ceil(this.secondsLeft);
    const ticked = whole !== this.lastTickSecond && whole <= 10 && whole > 0;
    this.lastTickSecond = whole;
    if (this.secondsLeft <= 0) this.state = 'lost';
    return { ticked, lost: this.state === 'lost' };
  }
  togglePause() {
    if (this.state === 'playing') this.state = 'paused';
    else if (this.state === 'paused') this.state = 'playing';
    return this.state;
  }
  // Screenshot staging / tests: mark the first n differences found without penalties.
  stageFound(count) {
    this.found = new Set(this.scene.differences.slice(0, count).map((d) => d.id));
    this.streak = count;
    if (this.remainingCount === 0) this.state = 'won';
  }
}
export function formatClock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
