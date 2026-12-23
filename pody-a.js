/* Pody · Direction A, editorial — six chapters. */
import { Phone, Wave, FLOW_CREATE, videos, clamp, seg, ease, REDUCED } from './pody-kit.js';
import { heroes } from './pody-heroes.js';
import { drawNarrators, listen } from './pody-nar.js';
import { opening } from './pody-op.js';
import { drawListen } from './pody-listen.js';
const A = window.CSapi, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const hash = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
videos(() => A.audio.on); heroes();

/* 02 · reading against listening: a block of text lines, and one episode on a minute ruler */
const rlTxt = $('.pa-rl .txt'), rlAu = $('.pa-rl .au'), rlCv = $('canvas', rlAu);
rlTxt.innerHTML = Array.from({ length: 6 }, (_, c) => `<div>${Array.from({ length: 9 }, (_, r) => `<i style="--w:${(r === 8 ? 30 + 40 * hash(c * 9 + r) : 72 + 28 * hash(c * 9 + r)).toFixed(0)}%;--d:${(c * 9 + r) / 54}"></i>`).join('')}</div>`).join('');
$('.ru', rlAu).innerHTML = Array.from({ length: 31 }, (_, i) => `<i class="${i % 6 === 0 ? 'l' : ''}" style="left:${(i / 30) * 100}%">${i % 6 === 0 ? `<span>${i / 6} min</span>` : ''}</i>`).join('');
const LMODE = 'c';   // segmented: the binary of the V3 dock, and distinct from the ruler's ticks
/* 03 · 48 hours on a measured line: hourly ticks, six-hour marks, the pivot marker travels to hour 20 */
const hr = $('.pa-hr');
$('.tk', hr).innerHTML = Array.from({ length: 49 }, (_, i) => `<i class="${i % 6 === 0 ? 'l' : ''}" style="left:${(i / 48) * 100}%"></i>`).join('');
$('.nm', hr).innerHTML = Array.from({ length: 9 }, (_, i) => `<span style="left:${(i / 8) * 100}%">${i * 6}</span>`).join('');
/* 04 · narrators: all equal until one is chosen; hover, focus or tap opens it */
const RH = {
  academic: (i, t) => 0.45 + 0.1 * Math.sin(t * 2 + i * 0.5),                                   // even and measured
  storyteller: (i, t) => 0.18 + 0.75 * (0.5 + 0.5 * Math.sin(i * 0.33 - t * 1.5)),               // rises and falls
  skeptic: (i, t) => 0.15 + 0.8 * hash(i * 7 + Math.floor(t * 4)),                               // stop and start
  sarcastic: (i, t) => (Math.sin(t * 4.4 + i * 1.3) > 0.55 ? 0.9 : 0.14)                         // short, sharp bursts
};
drawNarrators('1');
$$('#paNar .nc').forEach((el, i) => { const tx = $('.tx', el); $('.d', tx).id = `nd${i}`; $('blockquote', tx).id = `nq${i}`; el.setAttribute('aria-describedby', `nd${i} nq${i}`); });
const cards = $$('#paNar .nc').map((el) => ({ el, r: RH[el.dataset.n], amt: 0 }));
let pinned = null;
const open = (el) => cards.forEach((c) => { const on = c.el === el; c.el.classList.toggle('on', on); c.el.setAttribute('aria-expanded', on); });
const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
cards.forEach(({ el }) => {
  if (fine) { el.addEventListener('pointerenter', () => open(el)); }
  el.addEventListener('focus', () => open(el));
  el.addEventListener('click', () => { pinned = pinned === el && !fine ? null : el; open(pinned); });
  el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pinned = el; open(el); } if (e.key === 'Escape') { pinned = null; open(null); el.blur(); } });
});
if (fine) $('#paNar').addEventListener('pointerleave', () => open(pinned));

/* 05 · one journey, from onboarding to listening; the phone keeps its size */
const P = new Phone($('#paPhone'), { start: 'qtopics', interactive: false, autoplay: false, label: 'The Pody journey, from onboarding to listening' });
const pin = $('.pa-pin'), steps = $$('.pa-pin .steps li'), why = $$('.pa-pin .why .cs>div');
// every frame of the journey is fetched and decoded before the chapter arrives
const JOURNEY = ['qtopics', 'qvoice', 'qload', 'home', 'cat', 'time', 'level', 'format', 'tutor', 'gen', 'player'];
new IntersectionObserver((es, o) => { if (es.some((e) => e.isIntersecting)) { P.preload(JOURNEY); o.disconnect(); } }, { rootMargin: '250% 0px' }).observe(pin);
const T = [
  [0.0, 0.0581, (u) => ({ a: 'qtopics', sa: ease(seg(u, 0.15, 1)) * 272 })],
  [0.0581, 0.0814, (u) => ({ a: 'qtopics', sa: 272, b: 'qvoice', t: u })],
  [0.0814, 0.1105, () => ({ a: 'qvoice' })],
  [0.1105, 0.1279, (u) => ({ a: 'qvoice', b: 'qload', t: u, fade: true })],
  [0.1279, 0.1512, () => ({ a: 'qload' })],
  [0.1512, 0.1744, (u) => ({ a: 'qload', b: 'home', t: u, fade: true })],
  [0.1744, 0.2907, (u) => ({ a: 'home', sa: ease(seg(u, 0.15, 1)) * 771 })],
  [0.2907, 0.314, (u) => ({ a: 'home', sa: 771, b: 'cat', t: u })],
  [0.314, 0.4302, (u) => ({ a: 'cat', sa: ease(seg(u, 0.12, 1)) * 920 })],
  [0.4302, 0.4535, (u) => ({ a: 'cat', sa: 920, b: 'time', t: u })],
  [0.4535, 0.5, () => ({ a: 'time' })],
  [0.5, 0.5233, (u) => ({ a: 'time', b: 'level', t: u })],
  [0.5233, 0.5581, () => ({ a: 'level' })],
  [0.5581, 0.5814, (u) => ({ a: 'level', b: 'format', t: u })],
  [0.5814, 0.6279, () => ({ a: 'format' })],
  [0.6279, 0.6512, (u) => ({ a: 'format', b: 'tutor', t: u })],
  [0.6512, 0.6977, () => ({ a: 'tutor' })],
  [0.6977, 0.7209, (u) => ({ a: 'tutor', b: 'gen', t: u, fade: true, gen: 0 })],
  [0.7209, 0.8488, (u) => ({ a: 'gen', gen: u })],
  [0.8488, 0.8721, (u) => ({ a: 'gen', b: 'player', t: u, fade: true, gen: 1, play: 0 })],
  [0.8721, 1.0001, (u) => ({ a: 'player', play: u })]
];
// the personalising screen gets its own stretch of scroll (+0.06 of the pin, which grew to match), so it can't be missed
const QA = 0.1279, QB = 0.1512, QX = 0.06;
const stretch = (x) => (x <= QA ? x : x <= QB ? QA + ((x - QA) * (QB - QA + QX)) / (QB - QA) : x + QX) / (1 + QX);
T.forEach((r) => { r[0] = stretch(r[0]); r[1] = r[1] > 1 ? r[1] : stretch(r[1]); });
const AT = [0.14, 0.26, 0.38, 0.49, 0.61, 0.74].map((x) => stretch(x / 0.86)).concat(2);   // seven steps, ending on Listening
// …and it plays on its own clock from the moment it appears, so it finishes even if the visitor stops scrolling;
// leaving the screen resets the clock, so coming back replays it
const PZ_MS = 3800; let pzT0 = 0;
let lastK = -1;
function journey(vh) {
  const r = pin.getBoundingClientRect(); if (r.top > vh || r.bottom < 0) { P.release(); pzT0 = 0; return; }
  const p = clamp(-r.top / Math.max(1, r.height - vh), 0, 1);
  const s = T.find(([a, b]) => p >= a && p < b) || T[T.length - 1], pose = s[2](seg(p, s[0], s[1]));
  if (pose.a === 'qload' || pose.b === 'qload') { if (!pzT0) pzT0 = performance.now(); pose.pz = REDUCED ? 1 : Math.min(1, (performance.now() - pzT0) / PZ_MS); }
  else pzT0 = 0;
  P.drive(pose);
  const k = AT.findIndex((x) => p < x);
  if (k !== lastK) { lastK = k; steps.forEach((li, i) => li.classList.toggle('on', i === k)); why.forEach((d, i) => d.classList.toggle('on', i === k)); }
}

// the opening and its move into the case study (pody-op.js); the previous opening keeps the shared behaviour
const op = opening();
window.CSframe = (vh, dt = 0.016) => {
  if (op) op(vh);
  const t = performance.now() / 1000;
  { const r = rlAu.getBoundingClientRect(); if (r.top < vh && r.bottom > 0) {
      const k = REDUCED ? 1 : seg((vh - r.top) / vh, 0.08, 0.55); rlAu.style.setProperty('--k', k.toFixed(3)); drawListen(rlCv, k, LMODE);
      rlTxt.style.setProperty('--k', (REDUCED ? 1 : seg((vh - rlTxt.getBoundingClientRect().top) / vh, 0.08, 0.6)).toFixed(3)); } }
  { const r = hr.getBoundingClientRect(); if (r.top < vh && r.bottom > 0) {
      // 0 → 20 h as the marker travels, the drop line, then 20 → 48 h; all by scroll, so it plays back in reverse too
      const p = REDUCED ? 1 : seg((vh - r.top) / vh, 0.12, 0.8), a = ease(seg(p, 0, 0.45)), d = ease(seg(p, 0.45, 0.6)), b = ease(seg(p, 0.6, 1));
      hr.style.setProperty('--a', (a * 20 / 48).toFixed(4)); hr.style.setProperty('--d', d.toFixed(3)); hr.style.setProperty('--b', (b * 28 / 48).toFixed(4));
      hr.classList.toggle('s1', a > 0.98); hr.classList.toggle('s2', b > 0.98); hr.classList.toggle('s0', p > 0.02); } }
  journey(vh);
  // the open narrator's artwork listens: to the site's music when it plays, otherwise to that narrator's own rhythm
  const bands = A.audio.on ? A.audio.bands(48) : null;
  cards.forEach((c) => {
    const target = c.el.classList.contains('on') && !REDUCED ? 1 : 0; c.amt += (target - c.amt) * Math.min(1, dt * 4);
    if (c.amt < 0.002 && !target) { if (c.amt) { c.amt = 0; listen(c.el, () => 0, 0, 1); } return; }
    listen(c.el, (i) => (bands ? bands[i % 48] : c.r(i, t)), ease(c.amt), dt);
  });
};
