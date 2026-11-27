// Gobble Run — synthesized sound: WebAudio oscillators and noise, no audio files.
// Every sound is a tiny function; nothing loads over the network. Safe to
// construct in Node (no AudioContext there) — play() becomes a no-op.
export class Sfx {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  ensure() {
    if (this.ctx) return;
    try {
      const AC = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
      if (AC) this.ctx = new AC();
    } catch {
      this.ctx = null;
    }
  }

  tone(freq, dur, type, vol, slideTo) {
    if (!this.ctx || this.muted) return;
    try {
      const t0 = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, t0);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
      gain.gain.setValueAtTime(vol || 0.12, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
      osc.connect(gain).connect(this.ctx.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.02);
    } catch {
      // audio is decoration; never break the game
    }
  }

  noise(dur, vol, lowpass) {
    if (!this.ctx || this.muted) return;
    try {
      const t0 = this.ctx.currentTime;
      const len = Math.floor(this.ctx.sampleRate * dur);
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(vol || 0.1, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
      let node = src;
      if (lowpass) {
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = lowpass;
        src.connect(filter);
        node = filter;
      }
      node.connect(gain).connect(this.ctx.destination);
      src.start(t0);
    } catch {
      // audio is decoration; never break the game
    }
  }

  play(kind) {
    this.ensure();
    if (!this.ctx) return;
    switch (kind) {
      case 'jump':
        this.tone(320, 0.16, 'sine', 0.12, 620);
        break;
      case 'slide':
        this.noise(0.18, 0.08, 900);
        break;
      case 'corn':
        this.tone(880, 0.09, 'sine', 0.12);
        setTimeout(() => this.tone(1318, 0.12, 'sine', 0.1), 70);
        break;
      case 'nearmiss':
        this.tone(1200, 0.07, 'square', 0.05, 1600);
        break;
      case 'hit':
        this.noise(0.22, 0.18, 500);
        this.tone(180, 0.25, 'sawtooth', 0.14, 70);
        break;
      case 'hide':
        this.noise(0.3, 0.1, 1200);
        break;
      case 'burst':
        this.tone(500, 0.12, 'sine', 0.12, 900);
        break;
      case 'stage':
        this.tone(523, 0.12, 'triangle', 0.12);
        setTimeout(() => this.tone(784, 0.16, 'triangle', 0.12), 110);
        break;
      case 'caught':
        this.tone(392, 0.25, 'sawtooth', 0.12, 196);
        setTimeout(() => this.tone(196, 0.4, 'sawtooth', 0.12, 98), 220);
        break;
      case 'escaped':
        [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => this.tone(f, 0.18, 'triangle', 0.12), i * 120));
        break;
      case 'click':
        this.tone(700, 0.06, 'sine', 0.1);
        break;
      case 'start':
        this.tone(440, 0.1, 'triangle', 0.12);
        setTimeout(() => this.tone(660, 0.14, 'triangle', 0.12), 90);
        break;
      default:
        break;
    }
  }
}
