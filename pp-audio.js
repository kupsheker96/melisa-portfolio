/* Project pages: the homepage's sound engine without the 3D code. Plays the track the visitor loads, or a built-in
   test rhythm; never makes a sound until the visitor asks for it. */
const damp = (c, t, l, dt) => c + (t - c) * (1 - Math.exp(-l * dt));
class Audio {
  constructor() {
    this.ctx = null; this.mode = 'off'; this.low = 0; this.mid = 0; this.high = 0; this.level = 0;
    this.events = []; this.queue = []; this.listeners = []; this.step = 0; this.bar = 0; this.kicks = 0;
    this.sinceKick = 9; this.sinceBar = 9; this.sinceSnare = 9; this._en = { low: 0, mid: 0, high: 0 }; this._last = { low: 0, mid: 0 };
    this.reduced = matchMedia('(prefers-reduced-motion: reduce)').matches; this.noteLevel = 0;
  }
  get on() { return this.mode !== 'off' && !this.paused; }
  async pause() { if (this.ctx) await this.ctx.suspend(); this.paused = true; }
  async resume() { if (this.ctx) await this.ctx.resume(); this.paused = false; }
  _ensure() {
    if (this.ctx) return;
    const C = window.AudioContext || window.webkitAudioContext;
    this.ctx = new C();
    this.master = this.ctx.createGain(); this.master.gain.value = 0.55;
    this.an = this.ctx.createAnalyser(); this.an.fftSize = 2048; this.an.smoothingTimeConstant = 0.6;
    this.master.connect(this.an); this.an.connect(this.ctx.destination);
    this.bins = new Uint8Array(this.an.frequencyBinCount);
    const n = this.ctx.sampleRate * 1.0; const b = this.ctx.createBuffer(1, n, this.ctx.sampleRate); const d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; this.noise = b;
  }
  stop() {
    this.mode = 'off';
    clearInterval(this.timer); this.timer = null; this.queue = [];
    if (this.src) { try { this.src.stop(); } catch (e) {} this.src = null; }
    if (this.padNodes) { this.padNodes.forEach((n) => { try { n.stop(); } catch (e) {} }); this.padNodes = null; }
  }
  async startSynth() {
    this._ensure(); this.stop(); this.paused = false; await this.ctx.resume();
    this.mode = 'synth'; this.bpm = 108; this.step = 0; this.bar = 0;
    this.next = this.ctx.currentTime + 0.08;
    const sp = 60 / this.bpm / 4;
    this.timer = setInterval(() => {
      while (this.next < this.ctx.currentTime + 0.14) { this._schedule(this.step, this.next); this.next += sp; this.step = (this.step + 1) % 16; }
    }, 25);
  }
  async startFile(file) {
    this._ensure(); this.stop(); this.paused = false; await this.ctx.resume();
    const buf = await this.ctx.decodeAudioData(await file.arrayBuffer());
    const s = this.ctx.createBufferSource(); s.buffer = buf; s.loop = true; s.connect(this.master); s.start();
    this.src = s; this.mode = 'file'; this.kicks = 0;
  }
  _env(g, t, a, peak, d) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); }
  _schedule(step, t) {
    const c = this.ctx, m = this.master;
    const chords = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]];
    const ch = chords[this.bar % 4];
    const f = (n) => 440 * Math.pow(2, (n - 69) / 12);
    if (step === 0) {
      this.queue.push({ t, type: 'bar' });
      // pad
      ch.forEach((n, i) => {
        [0, 1].forEach((det) => {
          const o = c.createOscillator(); o.type = 'triangle'; o.frequency.value = f(n) * (det ? 1.004 : 0.996);
          const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1400;
          const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.045, t + 0.4); g.gain.linearRampToValueAtTime(0.0001, t + 2.3);
          o.connect(lp); lp.connect(g); g.connect(m); o.start(t); o.stop(t + 2.4);
        });
      });
    }
    if (step === 0 || step === 8 || step === 10) {
      const o = c.createOscillator(); o.type = 'sine';
      o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.13);
      const g = c.createGain(); this._env(g, t, 0.004, step === 10 ? 0.55 : 0.95, 0.38);
      o.connect(g); g.connect(m); o.start(t); o.stop(t + 0.45);
      // sub
      const b = c.createOscillator(); b.type = 'sine'; b.frequency.value = f(ch[0] - 24);
      const bg = c.createGain(); this._env(bg, t, 0.01, 0.28, 0.5); b.connect(bg); bg.connect(m); b.start(t); b.stop(t + 0.6);
      this.queue.push({ t, type: 'kick', strong: step !== 10 });
    }
    if (step === 4 || step === 12) {
      const s = c.createBufferSource(); s.buffer = this.noise;
      const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1900; bp.Q.value = 0.8;
      const g = c.createGain(); this._env(g, t, 0.002, 0.42, 0.17);
      s.connect(bp); bp.connect(g); g.connect(m); s.start(t); s.stop(t + 0.25);
      this.queue.push({ t, type: 'snare' });
    }
    if (step % 2 === 0 || step === 7 || step === 15) {
      const s = c.createBufferSource(); s.buffer = this.noise;
      const hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 7600;
      const g = c.createGain(); this._env(g, t, 0.001, step % 4 === 2 ? 0.16 : 0.07, step === 14 ? 0.18 : 0.04);
      s.connect(hp); hp.connect(g); g.connect(m); s.start(t); s.stop(t + 0.25);
      this.queue.push({ t, type: 'hat', step });
    }
    if (step === 15) this.bar++;
    if (step === 14 && this.bar % 2 === 1) {
      // a small melodic figure on every second bar
      [0, 1].forEach((k) => {
        const o = c.createOscillator(); o.type = 'sine'; o.frequency.value = f(ch[2] + 12 + (k ? 2 : 0));
        const g = c.createGain(); this._env(g, t + k * 0.14, 0.005, 0.06, 0.5); o.connect(g); g.connect(m); o.start(t + k * 0.14); o.stop(t + k * 0.14 + 0.6);
      });
    }
  }
  _band(a, b) {
    const ny = this.ctx.sampleRate / 2, n = this.bins.length;
    const i0 = Math.floor((a / ny) * n), i1 = Math.max(i0 + 1, Math.floor((b / ny) * n));
    let s = 0; for (let i = i0; i < i1; i++) s += this.bins[i]; return s / (i1 - i0) / 255;
  }
  tick(dt) {
    this.events.length = 0; this.noteLevel = damp(this.noteLevel, 0, 3, dt);
    this.sinceKick += dt; this.sinceBar += dt; this.sinceSnare += dt;
    if (!this.on || !this.ctx) { this.low = damp(this.low, 0, 4, dt); this.mid = damp(this.mid, 0, 4, dt); this.high = damp(this.high, 0, 4, dt); return; }
    this.an.getByteFrequencyData(this.bins);
    const lo = this._band(30, 160), mi = this._band(250, 2400), hi = this._band(5000, 12000);
    this.low = damp(this.low, Math.min(1, lo * 1.25), 14, dt);
    this.mid = damp(this.mid, Math.min(1, mi * 1.8), 14, dt);
    this.high = damp(this.high, Math.min(1, hi * 3.2), 14, dt);
    if (this.mode === 'synth') {
      const now = this.ctx.currentTime;
      while (this.queue.length && this.queue[0].t <= now) this._fire(this.queue.shift());
    } else {
      // onset detection on a dropped track
      const e = this._en; e.low = e.low * 0.92 + lo * 0.08; e.mid = e.mid * 0.9 + mi * 0.1;
      if (lo > e.low * 1.32 && lo > 0.32 && this.sinceKick > 0.3) { this._fire({ type: 'kick', strong: true }); this.kicks++; if (this.kicks % 4 === 1) this._fire({ type: 'bar' }); }
      if (mi > e.mid * 1.35 && mi > 0.18 && this.sinceSnare > 0.22) this._fire({ type: 'snare' });
      if (hi > 0.12 && Math.random() < 0.25) this._fire({ type: 'hat' });
    }
  }
  _fire(ev) {
    if (this.reduced) return;
    if (ev.type === 'kick') this.sinceKick = 0;
    if (ev.type === 'bar') this.sinceBar = 0;
    if (ev.type === 'snare') this.sinceSnare = 0;
    this.events.push(ev);
  }
  has(type) { return this.events.some((e) => e.type === type); }
  bands(n) {
    const out = new Array(n).fill(0);
    if (!this.on || !this.bins) return out;
    const N = this.bins.length;
    for (let k = 0; k < n; k++) {
      const a = Math.floor(Math.pow(N * 0.6, k / n)), b = Math.max(a + 1, Math.floor(Math.pow(N * 0.6, (k + 1) / n)));
      let s = 0; for (let i = a; i < b; i++) s += this.bins[i]; out[k] = s / (b - a) / 255;
    }
    return out;
  }
  async note(semi = 0, vel = 1) {
    this._ensure(); if (this.ctx.state !== 'running') await this.ctx.resume();
    const c = this.ctx, t = c.currentTime;
    const f = 220 * Math.pow(2, semi / 12);
    [1, 2.01, 3.98].forEach((h, i) => {
      const o = c.createOscillator(); o.type = i ? 'sine' : 'triangle'; o.frequency.value = f * h;
      const g = c.createGain(); this._env(g, t, 0.004, (i ? 0.05 : 0.16) * vel, i ? 0.4 : 1.1);
      o.connect(g); g.connect(this.master); o.start(t); o.stop(t + 1.3);
    });
    const s = c.createBufferSource(); s.buffer = this.noise; const hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 5000;
    const g = c.createGain(); this._env(g, t, 0.001, 0.05 * vel, 0.05); s.connect(hp); hp.connect(g); g.connect(this.master); s.start(t); s.stop(t + 0.1);
    this.noteLevel = 1;
  }
}
export const audio = new Audio();
