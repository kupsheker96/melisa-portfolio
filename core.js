import * as THREE from './three.module.min.js';
export { THREE };

/* ---------- palette ---------- */
export function palette(ink) {
  const k = ink !== 'w';
  return {
    k,
    bg: k ? 0x000000 : 0xffffff,
    fg: k ? 0xffffff : 0x0b0b0b,
    side: k ? 0x8c8c8c : 0xd2d2d2,
    sideDark: k ? 0x2b2b2b : 0x9a9a9a,
    line: k ? 0x9a9a9a : 0x3a3a3a,
    faint: k ? 0x3a3a3a : 0xc8c8c8,
  };
}

/* ---------- geometry from exported polygons ---------- */
export function toShapes(polys, sx = 1, ox = 0, oy = 0) {
  const out = [];
  for (const poly of polys) {
    const ring = (r) => { const v = []; for (let i = 0; i < r.length; i += 2) v.push(new THREE.Vector2(r[i] * sx + ox, r[i + 1] * sx + oy)); return v; };
    const s = new THREE.Shape(ring(poly[0]));
    for (let h = 1; h < poly.length; h++) s.holes.push(new THREE.Path(ring(poly[h])));
    out.push(s);
  }
  return out;
}
export function extrudeGeo(polys, depth, sx = 1, ox = 0, oy = 0) {
  const g = new THREE.ExtrudeGeometry(toShapes(polys, sx, ox, oy), { depth, bevelEnabled: false, curveSegments: 2 });
  g.translate(0, 0, -depth);
  return g;
}
export function flatGeo(polys, sx = 1, ox = 0, oy = 0) {
  return new THREE.ShapeGeometry(toShapes(polys, sx, ox, oy), 2);
}
export function allPolys(glyphs) { const a = []; for (const g of glyphs) a.push(...g.p); return a; }
export function bboxOf(glyphs) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const g of glyphs) { x0 = Math.min(x0, g.b[0]); y0 = Math.min(y0, g.b[1]); x1 = Math.max(x1, g.b[2]); y1 = Math.max(y1, g.b[3]); }
  return { x0, y0, x1, y1, w: x1 - x0, h: y1 - y0, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 };
}
export function polysBBox(polys) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const p of polys) { const r = p[0]; for (let i = 0; i < r.length; i += 2) { x0 = Math.min(x0, r[i]); x1 = Math.max(x1, r[i]); y0 = Math.min(y0, r[i + 1]); y1 = Math.max(y1, r[i + 1]); } }
  return { x0, y0, x1, y1, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, w: x1 - x0, h: y1 - y0 };
}

/* Solid object: caps in ink, sides shaded, optional edges */
export function solid(geo, P, opt = {}) {
  const cap = opt.capMat || new THREE.MeshBasicMaterial({ color: opt.cap ?? P.fg });
  const side = opt.sideMat || new THREE.MeshLambertMaterial({ color: opt.side ?? P.side });
  const m = new THREE.Mesh(geo, [cap, side]);
  if (opt.edges !== false) {
    const e = new THREE.LineSegments(new THREE.EdgesGeometry(geo, opt.edgeAngle ?? 25), new THREE.LineBasicMaterial({ color: opt.line ?? P.line, transparent: true, opacity: opt.edgeOpacity ?? 0.7 }));
    m.add(e);
    m.userData.edges = e;
  }
  if (opt.shadow) { m.castShadow = true; m.receiveShadow = !!opt.receive; }
  return m;
}

export function lights(scene, P, opt = {}) {
  const amb = new THREE.AmbientLight(0xffffff, opt.amb ?? (P.k ? 0.55 : 0.9));
  const dir = new THREE.DirectionalLight(0xffffff, opt.dir ?? (P.k ? 1.6 : 0.9));
  dir.position.set(...(opt.pos || [-3, 5, 4]));
  scene.add(amb, dir);
  return { amb, dir };
}

export function disposeScene(scene) {
  scene.traverse((o) => {
    if (o.geometry) o.geometry.dispose();
    if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => { m.map && m.map.dispose(); m.dispose(); });
  });
}

/* ---------- motion helpers (no overshoot, ever) ---------- */
export const damp = (c, t, l, dt) => c + (t - c) * (1 - Math.exp(-l * dt));
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const smooth = (e0, e1, x) => { const t = clamp((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); };
export const lerp = (a, b, t) => a + (b - a) * t;
export function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

/* ---------- input ---------- */
export const input = {
  x: 0, y: 0, tx: 0, ty: 0, px: 0, py: 0, inside: false, moved: 0, down: false, dragX: 0, dragY: 0, wheel: 0, idle: 99,
};
export function bindInput(el) {
  const upd = (e) => {
    const r = el === window ? { left: 0, top: 0, width: innerWidth, height: innerHeight } : el.getBoundingClientRect();
    input.tx = ((e.clientX - r.left) / r.width) * 2 - 1;
    input.ty = -(((e.clientY - r.top) / r.height) * 2 - 1);
    input.px = e.clientX - r.left; input.py = e.clientY - r.top;
    input.inside = true; input.idle = 0; input.moved++;
  };
  el.addEventListener('pointermove', (e) => { if (input.down) { input.dragX += e.movementX; input.dragY += e.movementY; } upd(e); });
  el.addEventListener('pointerdown', (e) => { input.down = true; upd(e); });
  window.addEventListener('pointerup', () => { input.down = false; });
  (el === window ? document.documentElement : el).addEventListener('pointerleave', () => { input.inside = false; });
}
export function tickInput(dt) {
  input.idle += dt;
  const l = 7;
  input.x = damp(input.x, input.tx, l, dt);
  input.y = damp(input.y, input.ty, l, dt);
}

/* ---------- audio: test rhythm or a dropped track ---------- */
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

/* Render with portrait compensation: on narrow screens widen the view so the whole object stays in frame */
export function fitRender(renderer, scene, cam) {
  const s = new THREE.Vector2(); renderer.getSize(s);
  const a = s.x / s.y;
  if (a >= 1) { renderer.render(scene, cam); return; }
  if (cam.isPerspectiveCamera) {
    const f = cam.fov;
    cam.fov = (2 * Math.atan(Math.tan((f * Math.PI) / 360) / Math.max(a, 0.35) * 0.82) * 180) / Math.PI;
    cam.fov = Math.min(cam.fov, 120); cam.updateProjectionMatrix();
    renderer.render(scene, cam);
    cam.fov = f; cam.updateProjectionMatrix();
  } else {
    const z = cam.zoom; cam.zoom = z * a * 1.15; cam.updateProjectionMatrix();
    renderer.render(scene, cam);
    cam.zoom = z; cam.updateProjectionMatrix();
  }
}
