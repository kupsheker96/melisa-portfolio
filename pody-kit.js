/* Pody case study · exploration kit.
   One phone that shows Melisa's own Figma frames (600 px wide) and behaves like her prototype:
   tap areas measured from the frames, Figma-style hotspot hints, the two waveforms redrawn live on top of the
   frames, a scripted "tour" for filming, and a scroll-driven pose for the pinned sequences.
   Everything animates from one clock (performance.now + rAF), so a page can also drive it from scroll. */

export const C = { lime: '#c9f001', blue: '#377efc', orange: '#ff5c39', purple: '#9661ef', bg: '#0f0f0f', play: '#3b82f6' };
const VW = 600, VH = 1300;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const seg = (x, a, b) => clamp((x - a) / (b - a), 0, 1);
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
export { clamp, seg, ease, REDUCED };

/* ---------- the screens: Melisa's frames, with the tap areas of her prototype ---------- */
export const SCREENS = {
  // the create flow · refined (December 2026, after the hackathon): img/pody/r/*, rendered from tools/refined/screens.html
  home:   { img: 'r/home', h: 2071, hot: [{ r: [262, 1958, 338, 2035], to: 'cat', n: 'Create' }] },
  cat:    { img: 'r/cat', h: 2220, hot: [{ r: [31, 472, 569, 546], to: 'time', n: 'Add your own topic' }, { r: [31, 624, 569, 1612], to: 'time', n: 'Politics' }, { r: [31, 2081, 569, 2167], to: 'time', n: 'Next step' }, { r: [535, 91, 569, 125], to: 'home', back: 1, n: 'Close' }] },
  time:   { img: 'r/time', h: 1300, hot: [{ r: [31, 1162, 569, 1248], to: 'level', n: 'Next step' }, { r: [535, 91, 569, 125], to: 'home', back: 1, n: 'Close' }] },
  level:  { img: 'r/level', h: 1300, hot: [{ r: [31, 1162, 569, 1248], to: 'format', n: 'Next step' }, { r: [535, 91, 569, 125], to: 'home', back: 1, n: 'Close' }] },
  format: { img: 'r/format', h: 1300, hot: [{ r: [31, 1162, 569, 1248], to: 'tutor', n: 'Next step' }, { r: [535, 91, 569, 125], to: 'home', back: 1, n: 'Close' }] },
  tutor:  { img: 'r/tutor', h: 1300, hot: [{ r: [31, 1162, 569, 1248], to: 'gen', n: 'Start with Storyteller' }, { r: [535, 91, 569, 125], to: 'home', back: 1, n: 'Close' }] },
  gen:    { img: 'r/gen', h: 1300, ov: 'gen', auto: { ms: 4600, to: 'player', fade: 1 } },
  player: { img: 'r/player', h: 1300, ov: 'player', auto: { ms: 9000, to: 'wrap', fade: 1 }, hot: [{ r: [249, 1112, 366, 1229], act: 'toggle', n: 'Pause' }] },
  wrap:   { img: 'wrap', h: 1360, hot: [{ r: [35, 35, 100, 100], to: 'home', back: 1, n: 'Close' }] },
  debate: { img: 'debate', h: 1360, hot: [{ r: [37, 1179, 563, 1264], to: 'home', n: 'Start Debate' }, { r: [15, 15, 85, 85], to: 'wrap', back: 1, n: 'Back' }] },
  // onboarding
  onb1:   { img: 'onb-1', h: 1331, hot: [{ r: [34, 1039, 556, 1134], to: 'onb2', n: 'Next' }] },
  onb2:   { img: 'onb-2', h: 1331, hot: [{ r: [34, 1039, 556, 1134], to: 'onb3', n: 'Next' }] },
  onb3:   { img: 'onb-3', h: 1331, hot: [{ r: [39, 1039, 561, 1134], to: 'login', n: 'Get Started' }] },
  login:  { img: 'login', h: 1331, hot: [{ r: [57, 1039, 556, 1118], to: 'qabout', n: 'Sign in with Apple' }, { r: [57, 1138, 556, 1217], to: 'qabout', n: 'Sign in with Google' }] },
  qabout: { img: 'q-about', h: 1364, hot: [{ r: [45, 1164, 555, 1247], to: 'qtopics', n: 'Continue' }] },
  qid:    { img: 'q-identify', h: 1319, hot: [{ r: [45, 1164, 555, 1247], to: 'qtopics', n: 'Continue' }, { r: [15, 10, 100, 90], to: 'qabout', back: 1, n: 'Back' }] },
  qtopics:{ img: 'r/qtopics', h: 1572, hot: [{ r: [31, 1433, 569, 1520], to: 'qfr', n: 'Continue' }, { r: [31, 89, 65, 123], to: 'qabout', back: 1, n: 'Back' }] },
  qfr:    { img: 'q-frustration', h: 1320, hot: [{ r: [45, 1164, 555, 1247], to: 'qvoice', n: 'Continue' }, { r: [15, 10, 100, 90], to: 'qtopics', back: 1, n: 'Back' }] },
  qvoice: { img: 'r/qvoice', h: 1300, hot: [{ r: [31, 1162, 569, 1248], to: 'qwhen', n: 'Continue' }, { r: [31, 89, 65, 123], to: 'qfr', back: 1, n: 'Back' }] },
  qwhen:  { img: 'q-when', h: 1319, hot: [{ r: [45, 1164, 555, 1247], to: 'qload', n: 'Finish setup' }, { r: [15, 10, 100, 90], to: 'qvoice', back: 1, n: 'Back' }] },
  qload:  { img: 'r/qload', h: 1300, ov: 'pz', auto: { ms: 4400, to: 'home', fade: 1 } }
};
export const FLOW_CREATE = ['home', 'cat', 'time', 'level', 'format', 'tutor', 'gen', 'player', 'wrap'];
export const FLOW_ONB = ['onb1', 'onb2', 'onb3', 'login', 'qabout', 'qtopics', 'qfr', 'qvoice', 'qwhen', 'qload'];   // the gender question is gone
const src = (k) => `img/pody/${SCREENS[k].img}.jpg`;

/* ---------- what moves on the refined screens: generating bars, the player, the personalising drawing ---------- */
const OV = {"gen": {"genbars": [62, 585, 538, 815]}, "player": {"wave": [37, 388, 563, 618], "times": [37, 631, 563, 658], "line": [37, 760, 563, 991]}, "qload": {"pz": [43, 148, 557, 662], "pzlist": [43, 723, 557, 1000]}};
const PUR = '#9561ee', LIME = '#c8f000', BG = '#0f0f0f';
if (document.fonts) { document.fonts.load('500 32px "Space Grotesk"'); document.fonts.load('400 18px "Space Mono"'); }
const pill = (g, x, y, w, h) => { const r = Math.min(w / 2, h / 2); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); g.fill(); };
const mmss = (s) => { s = Math.max(0, Math.round(s)); return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };
const hsh = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const clr = (g, r) => { g.clearRect(r[0] - 2, r[1] - 2, r[2] - r[0] + 4, r[3] - r[1] + 4); };
// generating: thirteen purple bars, brightest in the middle
function drawGen(g, p, t) {
  const r = OV.gen.genbars, cx = (r[0] + r[2]) / 2, cy = (r[1] + r[3]) / 2, H = r[3] - r[1]; clr(g, r);
  for (let i = 0; i < 13; i++) {
    const d = Math.abs(i - 6) / 6, k = REDUCED ? 0.7 : 0.45 + 0.55 * Math.abs(Math.sin(t * 2.1 + i * 0.75 + Math.sin(t * 0.9 + i)));
    const h = Math.max(16, H * (0.25 + 0.75 * (1 - d * 0.75)) * k), w = 14, x = cx + (i - 6) * 34 - w / 2;
    g.globalAlpha = 0.35 + 0.65 * (1 - d); g.fillStyle = PUR; pill(g, x, cy - h / 2, w, h);
  }
  g.globalAlpha = 1;
}
// the player: the episode's waveform (played part purple), the times, and one transcript sentence at a time
const WH = Array.from({ length: 64 }, (_, i) => 0.22 + 0.78 * Math.abs(Math.sin(i * 0.37) * Math.sin(i * 0.11 + 1.3)) * (0.75 + 0.25 * Math.sin(i * 1.7)));
const LINES = ['…the fundamental shift occurred when we stopped trying to program logic and started training models to recognize patterns.',
  '“This emergence of deep learning wasn’t just a technical upgrade; it was a philosophical departure from the classic AI of the 80s.”',
  'Looking at the architecture of the first multi-layer perceptrons, we can see the seeds of today’s Transformers being sown in silence…',
  'History shows us that breakthroughs often come from the most unexpected intersections of mathematics and biology…'];
const wrapText = (g, txt, w) => { const out = []; let line = ''; for (const word of txt.split(' ')) { const tst = line ? line + ' ' + word : word; if (g.measureText(tst).width > w && line) { out.push(line); line = word; } else line = tst; } out.push(line); return out; };
function drawPlayer(g, p, t, on) {
  const W = OV.player.wave, T = OV.player.times, L = OV.player.line; clr(g, W); clr(g, T); clr(g, L);
  const n = 64, pw = (W[2] - W[0]) / n, Hh = W[3] - W[1], f = 0.35 + p * 0.5;   // the demo plays a stretch of the episode
  for (let i = 0; i < n; i++) { const c = (i + 0.5) / n, near = Math.abs(c - f) * n, br = on && !REDUCED && near < 5 ? 1 + 0.1 * Math.sin(t * 6 + i) * (1 - near / 5) : 1;
    const h = Math.max(9, WH[i] * (Hh - 14) * br), bw = Math.max(3, pw - 4.5); g.fillStyle = c <= f ? PUR : '#3a3550'; pill(g, W[0] + i * pw + (pw - bw) / 2, W[1] + (Hh - h) / 2, bw, h); }
  g.fillStyle = '#f2f0ec'; g.fillRect(W[0] + f * (W[2] - W[0]) - 1, W[1] + 8, 2, Hh - 16);
  const el = f * 720; g.fillStyle = '#a3a39a'; g.font = '400 18px "Space Mono", monospace'; g.textBaseline = 'top';
  g.textAlign = 'left'; g.fillText(mmss(el), T[0], T[1]); g.textAlign = 'right'; g.fillText(`−${mmss(720 - el)}`, T[2], T[1]); g.textAlign = 'left';
  const span = 1 / LINES.length, i = Math.min(LINES.length - 1, Math.floor(p / span)), u = (p - i * span) / span, tr = REDUCED ? 0 : clamp((u - 0.86) / 0.14, 0, 1);
  g.font = '500 32px "Space Grotesk", sans-serif'; g.save(); g.beginPath(); g.rect(L[0], L[1], L[2] - L[0], L[3] - L[1]); g.clip();
  const put = (k, dy, a) => { g.globalAlpha = a; wrapText(g, LINES[k], L[2] - L[0]).forEach((ln, j) => g.fillText(ln, L[0], L[1] + dy + j * 43)); };
  put(i, -tr * 54, 1 - tr); if (tr > 0 && i < LINES.length - 1) put(i + 1, (1 - tr) * 54, tr);
  g.restore(); g.globalAlpha = 1;
}
// personalising: the construction drawing draws itself, the list ticks in order, the bar follows the list
const STEPS = ['Saving your topics', 'Setting your default narrator', 'Noting when you listen', 'Building your first feed'];
function drawPz(g, p) {
  const R = OV.qload.pz, Lr = OV.qload.pzlist; clr(g, [R[0] - 40, R[1] - 40, R[2] + 40, R[3] + 40]); clr(g, Lr);
  const S = R[2] - R[0], o = S * 0.08, u5 = S / 5, x0 = R[0], y0 = R[1];
  const seg5 = (k) => clamp((p - k * 0.1) / 0.16, 0, 1);
  const line = (ax, ay, bx, by, col, k) => { const e = seg5(k); if (!e) return; g.strokeStyle = col; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x0 + ax, y0 + ay); g.lineTo(x0 + ax + (bx - ax) * e, y0 + ay + (by - ay) * e); g.stroke(); };
  const L1 = '#a7c400', P1 = '#5b44a8', G1 = '#7a7a7a';
  [[0, 0, S, 0], [S, 0, S, S], [S, S, 0, S], [0, S, 0, 0]].forEach((l) => line(...l, L1, 0));
  for (let k = 1; k < 5; k++) { line(k * u5, 0, k * u5, S, P1, 1); line(0, k * u5, S, k * u5, P1, 1); }
  line(0, 0, S, S, L1, 2); line(S, 0, 0, S, L1, 2);
  [[S / 2, 0, S, S / 2], [S, S / 2, S / 2, S], [S / 2, S, 0, S / 2], [0, S / 2, S / 2, 0]].forEach((l) => line(...l, L1, 3));
  [[S / 2, -o, S + o, S / 2], [S + o, S / 2, S / 2, S + o], [S / 2, S + o, -o, S / 2], [-o, S / 2, S / 2, -o]].forEach((l) => line(...l, P1, 4));
  [[u5, u5, 4 * u5, u5], [4 * u5, u5, 4 * u5, 4 * u5], [4 * u5, 4 * u5, u5, 4 * u5], [u5, 4 * u5, u5, u5]].forEach((l) => line(...l, G1, 4));
  const dot = (x, y, r, c, k) => { const e = clamp((p - k) / 0.08, 0, 1); if (!e) return; g.fillStyle = c; g.beginPath(); g.arc(x0 + x, y0 + y, r * (0.6 + 0.4 * e), 0, 7); g.globalAlpha = e; g.fill(); g.globalAlpha = 1; };
  [[u5, u5], [4 * u5, u5], [u5, 4 * u5], [4 * u5, 4 * u5], [2 * u5, 2 * u5], [3 * u5, 3 * u5]].forEach(([x, y]) => dot(x, y, 5, '#7b61d6', 0.3));
  [[S / 2, u5], [u5, S / 2], [4 * u5, S / 2], [S / 2, 4 * u5]].forEach(([x, y]) => dot(x, y, 8, LIME, 0.38)); dot(S / 2, S / 2, 14, LIME, 0.46);
  g.textBaseline = 'middle'; g.font = '500 25px "Space Grotesk", sans-serif';
  const done = STEPS.map((_, i) => clamp((p - (0.2 + i * 0.17)) / 0.06, 0, 1));
  STEPS.forEach((s, i) => { const y = Lr[1] + 18 + i * 52, d = done[i], now = !d && p > 0.1 + i * 0.17;
    g.lineWidth = 2.3; g.strokeStyle = d ? LIME : now ? LIME : '#4a4a4a'; g.fillStyle = LIME; g.beginPath(); g.arc(Lr[0] + 17, y, 15, 0, 7);
    if (d) { g.globalAlpha = d; g.fill(); g.globalAlpha = 1; g.strokeStyle = BG; g.lineWidth = 3; g.beginPath(); g.moveTo(Lr[0] + 10, y); g.lineTo(Lr[0] + 15, y + 5); g.lineTo(Lr[0] + 24, y - 5); g.stroke(); } else g.stroke();
    g.fillStyle = d ? '#c9c7c1' : now ? '#f2f0ec' : '#5f5e5a'; g.fillText(s, Lr[0] + 50, y + 1); });
  const by = Lr[1] + 18 + 4 * 52 + 10, bw = Lr[2] - Lr[0], k = done.reduce((a, b) => a + b, 0) / STEPS.length;
  g.fillStyle = '#262626'; g.fillRect(Lr[0], by, bw, 3); g.fillStyle = LIME; g.fillRect(Lr[0], by, bw * k, 3);
}
/* ---------- the phone ---------- */
export class Phone {
  constructor(host, o = {}) {
    this.o = Object.assign({ start: 'home', interactive: true, hints: true, autoplay: true, label: 'Pody prototype' }, o);
    this.host = host; host.classList.add('pdy-ph');
    host.innerHTML = `<div class="pdy-vp" role="group" aria-roledescription="prototype" aria-label="${this.o.label}"><div class="pdy-s a"></div><div class="pdy-s b"></div><div class="pdy-hint" aria-hidden="true"></div><i class="pdy-dot" aria-hidden="true"></i></div><p class="sr" aria-live="polite"></p>`;
    this.vp = host.querySelector('.pdy-vp'); this.L = [...host.querySelectorAll('.pdy-s')]; this.hintEl = host.querySelector('.pdy-hint');
    this.dotEl = host.querySelector('.pdy-dot'); this.live = host.querySelector('.sr');
    this.cache = {}; this.cur = null; this.tw = null; this.gen = 0; this.play = 0; this.pz = 0; this.playing = true; this.tAuto = 0; this.driven = false;
    this.listeners = new Set();
    const ro = new ResizeObserver(() => this.fit()); ro.observe(host); this.fit();
    this.mount(this.L[0], this.o.start); this.cur = this.o.start; this.L[1].style.visibility = 'hidden';
    if (this.o.interactive) this.bind();
    Phone.all.add(this);
    this.visible = false;
    new IntersectionObserver(([e]) => { this.visible = e.isIntersecting; }, { rootMargin: '10% 0px' }).observe(host);
  }
  fit() { const w = this.host.clientWidth || 300; this.s = w / VW; this.vp.style.transform = `scale(${this.s})`; this.host.style.height = `${Math.round(VH * this.s)}px`; }
  // each screen is built once and kept, so switching never waits for an image to load again
  page(k) {
    if (this.cache[k]) return this.cache[k];
    const S = SCREENS[k], d = document.createElement('div'); d.className = 'pdy-pg'; d.style.height = `${S.h}px`;
    d.innerHTML = `<img src="${src(k)}" alt="" draggable="false">${S.ov ? `<canvas width="${VW}" height="${S.h}"></canvas>` : ''}${(S.hot || []).map((h, i) => `<button type="button" class="pdy-hot" data-i="${i}" tabindex="${this.o.interactive ? 0 : -1}" aria-label="${h.n}" style="left:${h.r[0]}px;top:${h.r[1]}px;width:${h.r[2] - h.r[0]}px;height:${h.r[3] - h.r[1]}px"></button>`).join('')}`;
    return (this.cache[k] = d);
  }
  preload(keys) { keys.forEach((k) => { const im = this.page(k).querySelector('img'); if (im.decode) im.decode().catch(() => {}); }); }
  mount(layer, k) {
    const S = SCREENS[k], pg = this.page(k), other = this.L.find((l) => l !== layer);
    if (other && other.firstChild === pg) other.replaceChildren();   // a screen lives in one layer at a time
    layer.dataset.k = k; layer.replaceChildren(pg); layer.scrollTop = 0;
    layer.cv = pg.querySelector('canvas'); layer.g = layer.cv && layer.cv.getContext('2d');
    if (k === 'gen') this.gen = 0; if (k === 'qload') this.pz = 0; if (k === 'player') { this.play = 0; this.playing = true; }
    this.tAuto = 0;
  }
  on(fn) { this.listeners.add(fn); return () => this.listeners.delete(fn); }
  emit(k) { this.listeners.forEach((f) => f(k)); }
  bind() {
    this.vp.addEventListener('click', (e) => {
      if (this.driven || this.tw) return;
      const b = e.target.closest('.pdy-hot');
      if (b) { this.act(SCREENS[this.cur].hot[+b.dataset.i]); return; }
      if (this.o.hints) this.hint();
    });
  }
  hint() {   // like Figma: clicking where nothing happens flashes the clickable areas
    const lay = this.L.find((l) => l.dataset.k === this.cur);
    this.hintEl.innerHTML = (SCREENS[this.cur].hot || []).map((h) => `<i style="left:${h.r[0]}px;top:${h.r[1] - lay.scrollTop}px;width:${h.r[2] - h.r[0]}px;height:${h.r[3] - h.r[1]}px"></i>`).join('');
    this.hintEl.classList.remove('on'); void this.hintEl.offsetWidth; this.hintEl.classList.add('on');
  }
  act(h) {
    if (!h) return;
    if (h.act === 'toggle') { this.playing = !this.playing; return; }
    if (h.to) this.go(h.to, { back: h.back });
  }
  go(k, { back = false, fade = false, dur } = {}) {
    if (k === this.cur || this.tw) return;
    const A = this.L.find((l) => l.dataset.k === this.cur) || this.L[0], B = this.L.find((l) => l !== A);
    this.mount(B, k); B.style.visibility = 'visible';
    const d = REDUCED ? 1 : dur || (fade ? 520 : 460);
    this.tw = { A, B, t0: performance.now(), d, back, fade };
    this.cur = k; this.live.textContent = SCREENS[k].img.replace(/-/g, ' '); this.emit(k);
  }
  // the pose: one or two screens, how far between them, how far each is scrolled
  pose(A, B, t, back, fade) {
    const e = ease(t);
    if (!B || t >= 1) { (B || A).style.transform = ''; (B || A).style.opacity = ''; (B || A).style.zIndex = 1; if (B) { A.style.visibility = 'hidden'; } return; }
    if (fade) { A.style.transform = ''; A.style.opacity = 1; B.style.transform = ''; B.style.opacity = e; B.style.zIndex = 2; A.style.zIndex = 1; return; }
    const dir = back ? -1 : 1;
    A.style.zIndex = back ? 2 : 1; B.style.zIndex = back ? 1 : 2; A.style.opacity = ''; B.style.opacity = '';
    if (!back) { A.style.transform = `translate(${(-e * 30).toFixed(2)}%,0)`; B.style.transform = `translate(${((1 - e) * 100).toFixed(2)}%,0)`; }
    else { A.style.transform = `translate(${(e * 100).toFixed(2)}%,0)`; B.style.transform = `translate(${(-(1 - e) * 30).toFixed(2)}%,0)`; }
    A.style.filter = !back ? `brightness(${1 - e * 0.35})` : ''; B.style.filter = back ? `brightness(${0.65 + e * 0.35})` : '';
  }
  tick(now, dt) {
    if (this.tw) {
      const { A, B, t0, d, back, fade } = this.tw, t = clamp((now - t0) / d, 0, 1);
      this.pose(A, B, t, back, fade);
      if (t >= 1) { A.style.visibility = 'hidden'; A.style.filter = ''; B.style.filter = ''; A.dataset.k = ''; this.tw = null; }
    }
    if (this.dotT) {   // the touch of a tour: in, then out (on the shared clock, so filming is exact)
      const k = (now - this.dotT) / 700, o = k < 0.25 ? k / 0.25 : Math.max(0, 1 - (k - 0.25) / 0.75), sc = k < 0.25 ? 0.6 + 1.6 * k : 1 + 0.15 * (k - 0.25) / 0.75;
      this.dotEl.style.opacity = o.toFixed(3); this.dotEl.style.transform = `scale(${sc.toFixed(3)})`; if (k >= 1) { this.dotT = 0; this.dotEl.style.opacity = 0; }
    }
    if (!this.visible && !this.driven) return;
    const lay = this.L.find((l) => l.dataset.k === this.cur), S = SCREENS[this.cur];
    if (!this.driven && !this.tw) {
      if (this.cur === 'gen') this.gen = Math.min(1, this.gen + dt / (S.auto.ms / 1000));
      if (this.cur === 'qload') this.pz = REDUCED ? 1 : Math.min(1, this.pz + dt / (S.auto.ms / 1000 * 0.85));
      if (this.cur === 'player' && this.playing) this.play = Math.min(1, this.play + dt / (S.auto.ms / 1000));
      if (S.auto && this.o.autoplay) { if (this.cur !== 'player' || this.playing) this.tAuto += dt * 1000; if (this.tAuto >= S.auto.ms) this.go(S.auto.to, { fade: S.auto.fade }); }
    }
    // the overlays of the visible screens
    for (const l of this.L) if (l.g && l.style.visibility !== 'hidden') { const k = l.dataset.k; if (k === 'gen') drawGen(l.g, this.gen, now / 1000); else if (k === 'player') drawPlayer(l.g, this.play, now / 1000, this.playing); else if (k === 'qload') drawPz(l.g, this.pz); }
  }
  /* driven from scroll: show screen a (scrolled sa px) turning into b (scrolled sb) by t; gen / play progress */
  drive({ a, b = null, t = 0, sa = 0, sb = 0, gen, play, pz, back = false, fade = false }) {
    this.driven = true; this.tw = null;
    let A = this.L.find((l) => l.dataset.k === a), B = b ? this.L.find((l) => l.dataset.k === b) : null;
    if (!A) { A = this.L.find((l) => l !== B) ; this.mount(A, a); }
    if (b && !B) { B = this.L.find((l) => l !== A); this.mount(B, b); }
    for (const l of this.L) l.style.visibility = l === A || l === B ? 'visible' : 'hidden';
    A.scrollTop = sa; if (B) B.scrollTop = sb;
    if (gen !== undefined) this.gen = gen; if (play !== undefined) this.play = play; if (pz !== undefined) this.pz = pz;
    if (B) { this.pose(A, B, t, back, fade); A.style.filter = !back && !fade ? `brightness(${1 - ease(t) * 0.35})` : ''; } else { A.style.transform = ''; A.style.opacity = ''; A.style.filter = ''; }
    const k = t > 0.5 && b ? b : a; if (k !== this.cur) { this.cur = k; this.emit(k); }
  }
  release() { this.driven = false; }
  reset(k = this.o.start) { this.tw = null; this.driven = false; const [A, B] = this.L; this.mount(A, k); A.style.cssText = ''; B.style.visibility = 'hidden'; B.dataset.k = ''; this.cur = k; this.emit(k); }
  scrollTo(px, ms = 700) {   // scroll inside the current screen (tours)
    const l = this.L.find((x) => x.dataset.k === this.cur), from = l.scrollTop, t0 = performance.now();
    return new Promise((res) => { const f = () => { const t = clamp((performance.now() - t0) / ms, 0, 1); l.scrollTop = from + (px - from) * ease(t); t < 1 ? requestAnimationFrame(f) : res(); }; f(); });
  }
  async tap(i) {   // tours: a touch, then the hot area does what it does in the prototype
    const h = SCREENS[this.cur].hot[i], l = this.L.find((x) => x.dataset.k === this.cur);
    const x = (h.r[0] + h.r[2]) / 2, y = (h.r[1] + h.r[3]) / 2 - l.scrollTop;
    this.dotEl.style.left = `${x}px`; this.dotEl.style.top = `${y}px`; this.dotT = performance.now();
    await wait(260); this.act(h); await wait(520);
  }
}
Phone.all = new Set();
export const wait = (ms) => new Promise((r) => { const t0 = performance.now(); const f = () => (performance.now() - t0 >= ms ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); });
let lastT = performance.now();
(function loop(now) { const dt = Math.min(0.05, (now - lastT) / 1000); lastT = now; Phone.all.forEach((p) => p.tick(now, dt)); requestAnimationFrame(loop); })(lastT);

/* ---------- tours: the same prototype, played by itself (used for filming the stand-in clips) ---------- */
export async function tourCreate(P, { loop = false } = {}) {
  do {
    P.reset('home'); await wait(1100); await P.scrollTo(SCREENS.home.h - VH, 1200); await wait(300); await P.tap(0);   // Create (the + in the tab bar)
    await wait(500); await P.scrollTo(420, 900); await wait(350); await P.scrollTo(920, 1100); await wait(400);
    await P.tap(2);                                                         // Next Step
    await wait(700); await P.tap(0); await wait(700); await P.tap(0); await wait(700); await P.tap(0); await wait(900); await P.tap(0);
    await wait(4600 + 600);                                                 // generating → player
    await wait(5200);
  } while (loop);
}
export async function tourOnb(P, { loop = false } = {}) {
  do {
    P.reset('onb1'); await wait(1000);
    for (let i = 0; i < 3; i++) { await P.tap(0); await wait(450); }
    await P.tap(0); await wait(450);                                         // Apple
    await P.tap(0); await wait(350); await P.tap(0); await wait(350);
    await P.scrollTo(443, 700); await wait(250); await P.tap(0); await wait(350);
    await P.tap(0); await wait(350); await P.tap(0); await wait(350); await P.tap(0);
    await wait(3600);
  } while (loop);
}
export async function tourListen(P, { loop = false } = {}) {
  do { P.reset('player'); await wait(8800); await P.tap(0); await wait(900); P.reset('wrap'); await wait(1700); await P.tap(0); await wait(2200); } while (loop);
}

/* ---------- Pody's waveform, as artwork: rounded bars, from a signal ---------- */
export class Wave {
  constructor(cv, o = {}) {
    this.cv = cv; this.g = cv.getContext('2d');
    this.o = Object.assign({ n: 48, gap: 0.42, color: C.blue, color2: null, min: 0.06, align: 'mid', src: null }, o);
    this.vals = new Float32Array(this.o.n); this.vis = false;
    new IntersectionObserver(([e]) => (this.vis = e.isIntersecting)).observe(cv);
    const ro = new ResizeObserver(() => this.size()); ro.observe(cv); this.size();
  }
  size() { const d = Math.min(2, devicePixelRatio || 1); this.cv.width = Math.round(this.cv.clientWidth * d); this.cv.height = Math.round(this.cv.clientHeight * d); this.d = d; }
  draw(fn, t) {
    if (!this.vis) return;
    const { g, cv } = this, n = this.o.n, W = cv.width, Hh = cv.height, pw = W / n, bw = pw * (1 - this.o.gap);
    g.clearRect(0, 0, W, Hh);
    for (let i = 0; i < n; i++) {
      const v = clamp(fn(i / (n - 1), i, t), this.o.min, 1); this.vals[i] += (v - this.vals[i]) * 0.35;
      if (this.o.min === 0 && this.vals[i] < 0.015) continue;   // a wave allowed to be silent draws nothing, not a dotted line
      const h = Math.max(bw, this.vals[i] * Hh), x = i * pw + (pw - bw) / 2, y = this.o.align === 'bottom' ? Hh - h : (Hh - h) / 2;
      g.fillStyle = typeof this.o.color === 'function' ? this.o.color(i / (n - 1), i, t, this.vals[i]) : this.o.color; pill(g, x, y, bw, h);
    }
  }
}

/* ---------- product videos: lazy, muted, only playing while seen; never over the site's music ---------- */
export function videos(audioOn) {
  const vs = [...document.querySelectorAll('video[data-src]')];
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    const v = e.target;
    if (e.isIntersecting) {
      if (!v.src) { v.src = innerWidth < 700 && v.dataset.srcM ? v.dataset.srcM : v.dataset.src; }
      if (!REDUCED || v.dataset.user) v.play().catch(() => {});
    } else v.pause();
  }), { rootMargin: '15% 0px', threshold: 0.01 });
  vs.forEach((v) => { v.muted = true; v.playsInline = true; v.setAttribute('playsinline', ''); io.observe(v); });
  // a sound button exists only on clips that carry the app's own audio (data-audio). Turning it on pauses the site's
  // music; starting the music again silences every clip.
  document.querySelectorAll('[data-vsnd]').forEach((b) => {
    const v = document.getElementById(b.dataset.vsnd); if (!v) return;
    b.addEventListener('click', () => {
      const on = v.muted;
      document.querySelectorAll('video').forEach((x) => (x.muted = true)); document.querySelectorAll('[data-vsnd]').forEach((x) => x.setAttribute('aria-pressed', 'false'));
      if (on) { if (audioOn()) document.getElementById('snd')?.click(); v.muted = false; b.setAttribute('aria-pressed', 'true'); v.play().catch(() => {}); }
    });
  });
  document.getElementById('snd')?.addEventListener('click', () => setTimeout(() => { if (audioOn()) { document.querySelectorAll('video').forEach((x) => (x.muted = true)); document.querySelectorAll('[data-vsnd]').forEach((x) => x.setAttribute('aria-pressed', 'false')); } }, 0));
  // reduced motion: clips wait on their poster with a play button
  if (REDUCED) vs.forEach((v) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'pdy-vplay'; b.textContent = 'Play clip'; v.after(b); b.addEventListener('click', () => { v.dataset.user = 1; if (!v.src) v.src = v.dataset.src; v.play(); b.remove(); }); });
}
