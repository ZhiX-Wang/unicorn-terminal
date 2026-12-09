// Pure Web Audio API tactile sound synthesizer
// Supports mechanical teletype, wafer burst, detent slide clicks, Adventist plasma surge & Resistance EMP strike!
class RedCoastAudio {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.lastTick = 0;
    this._bindUnlock();
  }

  _bindUnlock() {
    if (typeof window === "undefined") return;
    const unlock = () => {
      this.ensureContext();
      if (this.ctx && this.ctx.state === "running") {
        window.removeEventListener("pointerdown", unlock, true);
        window.removeEventListener("keydown", unlock, true);
        window.removeEventListener("touchstart", unlock, true);
      }
    };
    window.addEventListener("pointerdown", unlock, true);
    window.addEventListener("keydown", unlock, true);
    window.addEventListener("touchstart", unlock, true);
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
  }

  toggle() {
    this.enabled = true;
    this.ensureContext();
    return true;
  }

  playKeystroke(isHeavy = false) {
    if (!this.enabled) return;
    this.ensureContext();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    osc.type = "triangle";
    const base = isHeavy ? 340 : 620 + Math.random() * 190;
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(95, now + 0.032);

    filter.type = "bandpass";
    filter.frequency.setValueAtTime(1250, now);
    filter.Q.setValueAtTime(1.2, now);

    gain.gain.setValueAtTime(isHeavy ? 0.08 : 0.055, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.036);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 0.038);
  }

  playHoverTick() {
    if (!this.enabled) return;
    const t = performance.now();
    if (t - this.lastTick < 70) return;
    this.lastTick = t;

    this.ensureContext();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(980, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.018);

    gain.gain.setValueAtTime(0.016, now);
    gain.gain.exponentialRampToValueAtTime(0.0005, now + 0.02);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.022);
  }

  // Mechanical magnetic detent snap when swiping/clicking single-thread directive
  playDetentSnap() {
    if (!this.enabled) return;
    this.ensureContext();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.045);

    gain.gain.setValueAtTime(0.07, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.05);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.055);
  }

  playUnfoldBoom() {
    if (!this.enabled) return;
    this.ensureContext();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(88, now);
    osc.frequency.exponentialRampToValueAtTime(30, now + 0.42);

    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.46);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.48);
  }

  // Visceral ideological collision sound: Adventist high-voltage surge vs Resistance EMP power-cut!
  playFactionClash(side = "advent") {
    if (!this.enabled) return;
    this.ensureContext();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;

    if (side === "advent") {
      // Rising high-voltage plasma lock chord + sub punch
      const sub = this.ctx.createOscillator();
      const subG = this.ctx.createGain();
      sub.type = "sine";
      sub.frequency.setValueAtTime(110, now);
      sub.frequency.exponentialRampToValueAtTime(42, now + 0.24);
      subG.gain.setValueAtTime(0.18, now);
      subG.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
      sub.connect(subG);
      subG.connect(this.ctx.destination);
      sub.start(now);
      sub.stop(now + 0.28);

      const surge = this.ctx.createOscillator();
      const surgeG = this.ctx.createGain();
      surge.type = "sawtooth";
      surge.frequency.setValueAtTime(220, now);
      surge.frequency.exponentialRampToValueAtTime(760, now + 0.22);
      const flt = this.ctx.createBiquadFilter();
      flt.type = "bandpass";
      flt.frequency.setValueAtTime(920, now);
      flt.Q.setValueAtTime(2.5, now);
      surgeG.gain.setValueAtTime(0.06, now);
      surgeG.gain.exponentialRampToValueAtTime(0.0008, now + 0.25);
      surge.connect(flt);
      flt.connect(surgeG);
      surgeG.connect(this.ctx.destination);
      surge.start(now);
      surge.stop(now + 0.26);
    } else {
      // Resistance EMP strike: sharp downward power-cut pitch dive + static crackle!
      const emp = this.ctx.createOscillator();
      const empG = this.ctx.createGain();
      emp.type = "sawtooth";
      emp.frequency.setValueAtTime(680, now);
      emp.frequency.exponentialRampToValueAtTime(36, now + 0.32);
      const flt = this.ctx.createBiquadFilter();
      flt.type = "lowpass";
      flt.frequency.setValueAtTime(1600, now);
      flt.frequency.exponentialRampToValueAtTime(180, now + 0.32);
      empG.gain.setValueAtTime(0.11, now);
      empG.gain.exponentialRampToValueAtTime(0.0008, now + 0.34);
      emp.connect(flt);
      flt.connect(empG);
      empG.connect(this.ctx.destination);
      emp.start(now);
      emp.stop(now + 0.36);

      // Short crisp static burst (noise buffer)
      const bufSize = Math.floor(this.ctx.sampleRate * 0.14);
      const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / bufSize);
      const noise = this.ctx.createBufferSource();
      noise.buffer = buf;
      const nFlt = this.ctx.createBiquadFilter();
      nFlt.type = "highpass";
      nFlt.frequency.setValueAtTime(1800, now);
      const nGain = this.ctx.createGain();
      nGain.gain.setValueAtTime(0.08, now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      noise.connect(nFlt);
      nFlt.connect(nGain);
      nGain.connect(this.ctx.destination);
      noise.start(now);
    }
  }

  playPing(freq = 540, duration = 0.14) {
    if (!this.enabled) return;
    this.ensureContext();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.28, now + duration);

    gain.gain.setValueAtTime(0.038, now);
    gain.gain.exponentialRampToValueAtTime(0.0006, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }
}

export const soundFX = new RedCoastAudio();
