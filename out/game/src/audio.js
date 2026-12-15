// Synthesised sound effects with the WebAudio API — no audio files. A find
// rings a rising pentatonic chime that climbs with the streak, a miss buzzes,
// a hint shimmers, and finishing a scene plays a little fanfare.

const PENTA = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];

/** Tiny synth voice bank: everything is oscillators through one master gain. */
export class SoundBank {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
  }

  /** Create the context on first use (browsers require a user gesture). */
  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.5;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    return true;
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.master) this.master.gain.value = muted ? 0 : 0.5;
  }

  /** One oscillator note with a soft envelope. */
  tone(freq, at, dur, type, volume) {
    if (!this.ensure() || this.muted) return;
    const t0 = this.ctx.currentTime + at;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(volume, t0 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  /** A satisfying find: two notes, pitch climbing with the streak. */
  playFind(streak) {
    const idx = Math.min(PENTA.length - 2, Math.max(0, streak - 1));
    this.tone(PENTA[idx], 0, 0.22, 'sine', 0.32);
    this.tone(PENTA[idx + 1], 0.07, 0.3, 'triangle', 0.22);
    this.tone(PENTA[idx] * 2, 0.07, 0.18, 'sine', 0.08);
  }

  /** A gentle buzz for a wrong tap — firm, never harsh. */
  playWrong() {
    this.tone(196, 0, 0.22, 'square', 0.1);
    this.tone(147, 0.08, 0.24, 'square', 0.09);
  }

  /** Already-found tap: a dull double knock. */
  playAlready() {
    this.tone(330, 0, 0.09, 'triangle', 0.14);
    this.tone(330, 0.11, 0.09, 'triangle', 0.12);
  }

  /** Hint shimmer: a quick upward glissando. */
  playHint() {
    for (let i = 0; i < 5; i += 1) this.tone(PENTA[i] * 1.5, i * 0.06, 0.16, 'sine', 0.12);
  }

  /** UI click. */
  playClick() {
    this.tone(660, 0, 0.08, 'triangle', 0.16);
  }

  /** Last-seconds tick. */
  playTick() {
    this.tone(988, 0, 0.07, 'sine', 0.16);
  }

  /** Scene-clear fanfare arpeggio. */
  playFanfare() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
    notes.forEach((f, i) => this.tone(f, i * 0.11, 0.34, 'triangle', 0.22));
    this.tone(1318.51, notes.length * 0.11, 0.5, 'sine', 0.18);
  }

  /** Timeout sigh. */
  playTimeout() {
    this.tone(392, 0, 0.3, 'triangle', 0.18);
    this.tone(311, 0.22, 0.34, 'triangle', 0.16);
    this.tone(233, 0.44, 0.5, 'triangle', 0.14);
  }
}
