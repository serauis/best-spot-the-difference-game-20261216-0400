// sound-synth.js — every sound is synthesized with WebAudio: no audio files.
// A warm music-box arpeggio under the hunt, a chime per find that climbs with
// the streak, a soft thud for a wrong tap, and a little waltz when a room is done.
export class SoundSynth {
  constructor() { this.ctx = null; this.muted = false; this.musicTimer = null; this.step = 0; }
  ensureContext() {
    if (!this.ctx) { try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { this.ctx = null; } }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  }
  tone(freq, at, dur, type = 'sine', gain = 0.16) {
    const ctx = this.ensureContext(); if (!ctx || this.muted) return;
    const osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = type; osc.frequency.value = freq;
    g.gain.setValueAtTime(0, ctx.currentTime + at);
    g.gain.linearRampToValueAtTime(gain, ctx.currentTime + at + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + at + dur);
    osc.connect(g).connect(ctx.destination); osc.start(ctx.currentTime + at); osc.stop(ctx.currentTime + at + dur + 0.05);
  }
  playFind(streak) { const scale = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.7, 1318.5]; const n = scale[Math.min(streak, scale.length - 1)]; this.tone(n, 0, 0.5, 'sine', 0.2); this.tone(n * 2, 0.02, 0.35, 'triangle', 0.07); this.tone(n * 1.5, 0.09, 0.4, 'sine', 0.1); }
  playWrong() { this.tone(140, 0, 0.22, 'triangle', 0.18); this.tone(98, 0.03, 0.28, 'sine', 0.16); }
  playHint() { this.tone(1567.98, 0, 0.4, 'sine', 0.08); this.tone(2093, 0.12, 0.5, 'sine', 0.06); }
  playTick() { this.tone(1174.7, 0, 0.07, 'square', 0.03); }
  playRoomComplete() { [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5].forEach((f, i) => this.tone(f, i * 0.14, 0.6, 'triangle', 0.14)); }
  playFinale() { [392, 523.25, 659.25, 783.99, 659.25, 880, 1046.5].forEach((f, i) => this.tone(f, i * 0.22, 0.9, 'sine', 0.15)); }
  startMusicBox() {
    this.stopMusicBox();
    const melody = [659.25, 783.99, 880, 783.99, 659.25, 587.33, 523.25, 587.33, 659.25, 783.99, 1046.5, 880, 783.99, 659.25, 587.33, 523.25];
    this.musicTimer = setInterval(() => { if (!this.muted && this.ctx) this.tone(melody[this.step++ % melody.length], 0, 0.9, 'sine', 0.026); }, 470);
  }
  stopMusicBox() { if (this.musicTimer) clearInterval(this.musicTimer); this.musicTimer = null; }
  toggleMute() { this.muted = !this.muted; return this.muted; }
}
