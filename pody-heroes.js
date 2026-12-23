/* Pody · the three openings. H1: a waveform on the hero's rule that follows the clip (click it to scrub).
   H3: Pody's own waveform as a stage behind the clip; if the site's music is on, it listens to that instead. */
import { Wave, C, clamp, REDUCED } from './pody-kit.js';
const hash = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export function heroes() {
  const A = window.CSapi, mob = innerWidth < 700;
  const h1 = document.querySelector('.pdh1'), h3 = document.querySelector('.pdh3');
  let w1, w3, v1, v3; const tc = document.getElementById('h1tc'); const mm = (s) => `00:${String(Math.floor(s)).padStart(2, '0')}`;
  if (h1) {
    const cv = h1.querySelector('.hwv'); v1 = document.getElementById('h1v');
    const n = mob ? 44 : 110, env = Array.from({ length: n }, (_, i) => 0.25 + 0.75 * Math.pow(hash(i), 0.8) * (0.6 + 0.4 * Math.sin(i * 0.21)));
    let prog = 0;
    w1 = { W: new Wave(cv, { n, gap: 0.5, align: 'bottom', min: 0.1, color: (x) => (x <= prog ? '#fff' : '#3d3d3d') }), env, set: (p) => (prog = p) };
    cv.addEventListener('click', (e) => { const r = cv.getBoundingClientRect(); if (v1.duration) v1.currentTime = clamp((e.clientX - r.left) / r.width, 0, 1) * v1.duration; });
  }
  if (h3) {
    // the screen stays centred unless the caption would run under it; then it moves just clear of it
    const clear = () => {
      const scr = h3.querySelector('.scr'), cap = h3.querySelector('.cap'); h3.style.setProperty('--sx', '0px');
      const s = scr.getBoundingClientRect(), c = cap.getBoundingClientRect(), R = h3.getBoundingClientRect();
      const vert = Math.min(s.bottom, c.bottom) > Math.max(s.top, c.top), need = c.right + 24 - s.left;
      const sx = vert && need > 0 ? Math.min(need, R.right - 16 - s.right) : 0;
      h3.style.setProperty('--sx', `${Math.max(0, sx).toFixed(1)}px`); h3.dataset.c = ((s.left + s.width / 2 + Math.max(0, sx) - R.left) / R.width).toFixed(4);
    };
    const later = () => requestAnimationFrame(() => requestAnimationFrame(clear));
    later(); document.fonts.ready.then(later); addEventListener('resize', later);
    const cv = h3.querySelector('.h3wv'); v3 = document.getElementById('h3v');
    const n = mob ? 30 : 84;
    w3 = { W: new Wave(cv, { n, gap: 0.46, min: 0.02, color: (x, i, t, v) => { const c = +(h3.dataset.c || 0.5), d = Math.min(1, Math.abs(x - c) / Math.max(c, 1 - c)); const a = (0.35 + 0.65 * (1 - d)) * (0.55 + 0.45 * v); return d < 0.5 ? `rgba(55,126,252,${a.toFixed(3)})` : `rgba(150,97,239,${(a * 0.9).toFixed(3)})`; } }), n };
  }
  const f = (now) => {
    const t = now / 1000;
    if (w1) { if (v1.duration) tc.textContent = mob ? mm(v1.currentTime) : `${mm(v1.currentTime)} / ${mm(v1.duration)}`; w1.set(v1.duration ? v1.currentTime / v1.duration : 0); w1.W.draw((x, i) => w1.env[i] * (v1.paused || REDUCED ? 1 : 0.8 + 0.2 * Math.sin(t * 4 + i * 0.9)), t); }
    if (w3) {
      const r = h3.getBoundingClientRect(), fall = clamp(-r.top / innerHeight, 0, 1), bands = A && A.audio.on ? A.audio.bands(w3.n) : null;
      w3.W.draw((x, i) => {
        const c = +(h3.dataset.c || 0.5), d = Math.min(1, Math.abs(x - c) / Math.max(c, 1 - c)), bell = Math.pow(1 - d, 1.4);
        const talk = REDUCED ? 0.6 : 0.35 + 0.65 * Math.abs(Math.sin(t * 2.2 + i * 0.83) * Math.sin(t * 0.63 + i * 0.27 + Math.sin(t * 0.4)));
        const v = bands ? 0.25 + 0.75 * bands[i] : talk;
        return (0.08 + 0.92 * bell * v) * (1 - fall * 0.85);
      }, t);
    }
    requestAnimationFrame(f);
  };
  requestAnimationFrame(f);
}
