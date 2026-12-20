/* V3 project pages — navigation, sound and the restrained motion system.
   Motion: images open behind a directional mask, headings rise line by line, rules draw, all tied to the scroll.
   Body text never moves. Page changes pass through one black surface, as on the homepage. */
import { audio } from './pp-audio.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const seg = (x, a, b) => clamp((x - a) / (b - a), 0, 1);
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const eOut = (t) => 1 - Math.pow(1 - t, 3);
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
const P = window.PP || {};
const HOME = P.nav === 'home';   // the homepage's chrome: no top bar, one navigation pill at the bottom
let W = innerWidth, H = innerHeight;

/* ---------- chrome ---------- */
const secs = $$('[data-sec]');
document.body.insertAdjacentHTML('afterbegin', `
<div id="cur" aria-hidden="true"></div>${HOME ? '' : `
<header id="top"><a class="back mono" href="${P.back || 'index.html'}" data-pp>← Work</a>
  <span class="mid mono">${P.no ? `(${P.no}) ` : ''}${P.title || ''}</span>
  <span class="sec mono" aria-live="polite"></span><i class="bar"></i><i class="prog"></i></header>`}`);
document.body.insertAdjacentHTML('beforeend', `
${HOME ? `<nav id="dock" class="home" aria-label="Site">
  <a class="sq" href="#" data-top aria-label="Back to the top"><i></i></a>
  <button id="snd" aria-pressed="false" aria-label="Sound: On repeat while designing — Nils Frahm, Says (Monolink Edit)"><canvas width="112" height="28" aria-hidden="true"></canvas><span class="lbl">Click for sound</span></button>
  <a href="${P.back || 'index.html'}" data-pp>Work</a>
  ${secs.length ? '<button id="ix" aria-haspopup="dialog" aria-expanded="false">Index</button>' : ''}
  ${P.contact ? `<a class="ct" href="${P.contact}" data-jump>Contact</a>` : ''}
  ${P.prev ? `<a class="pv" href="${P.prev.href}" data-pp aria-label="Previous project: ${P.prev.title}">←</a>` : ''}
  ${P.next ? `<a class="nx" href="${P.next.href}" data-pp aria-label="Next project: ${P.next.title}"><span class="t">Next </span>→</a>` : ''}
</nav>` : `<nav id="dock" aria-label="Project">
  <button id="snd" aria-pressed="false" aria-label="Sound"><canvas width="112" height="28" aria-hidden="true"></canvas><span class="lbl">Click for sound</span></button>
  ${secs.length ? '<button id="ix" aria-haspopup="dialog" aria-expanded="false">Index</button>' : ''}
  ${P.prev ? `<a href="${P.prev.href}" data-pp aria-label="Previous project: ${P.prev.title}">←</a>` : ''}
  ${P.next ? `<a href="${P.next.href}" data-pp>Next →</a>` : ''}
</nav>`}
${secs.length ? `<div id="idx" role="dialog" aria-label="On this page" aria-hidden="true"><div class="sheet"><header><span class="mono">[ On this page ]</span><button class="mono" id="ixc">Close ✕</button></header><ol>${secs.map((s) => `<li><a href="#${s.id}"><span class="mono">${s.dataset.no || ''}</span><span>${s.dataset.sec}</span><span class="mono">↓</span></a></li>`).join('')}</ol></div></div>` : ''}`);

const top = $('#top'), dock = $('#dock'), secLbl = $('#top .sec'), prog = $('#top .prog');
if (HOME) {
  $$('#dock [data-top]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); scrollTo({ top: 0, behavior: REDUCED ? 'auto' : 'smooth' }); }));
  $$('#dock [data-jump]').forEach((a) => a.addEventListener('click', (e) => { const t = $(a.getAttribute('href')); if (!t) return; e.preventDefault(); t.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth' }); }));
}
const tones = $$('[data-tone]');

/* index sheet */
if (secs.length) {
  const idx = $('#idx'), ix = $('#ix');
  const open = (on) => { idx.classList.toggle('on', on); idx.setAttribute('aria-hidden', !on); ix.setAttribute('aria-expanded', on); if (on) $('#idx a').focus(); };
  ix.addEventListener('click', () => open(!idx.classList.contains('on')));
  $('#ixc').addEventListener('click', () => { open(false); ix.focus(); });
  idx.addEventListener('click', (e) => { if (e.target === idx) open(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && idx.classList.contains('on')) { open(false); ix.focus(); } });
  $$('#idx a').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); open(false); const t = $(a.getAttribute('href')); t && t.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth' }); }));
}

/* ---------- page transitions: the page arrives from under a black surface and leaves under one ---------- */
const cur = $('#cur');
requestAnimationFrame(() => requestAnimationFrame(() => cur.classList.add('out')));
addEventListener('pageshow', (e) => { if (e.persisted) { cur.className = 'out'; } });
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[data-pp]'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank') return;
  if (REDUCED) return;
  e.preventDefault(); const href = a.href;
  try { sessionStorage.setItem('pp-sound', audio.on ? '1' : '0'); } catch (er) {}
  cur.className = 'in'; void cur.offsetWidth; cur.classList.add('go');
  setTimeout(() => (location.href = href), 600);
});

/* ---------- sound: the homepage's control, same behaviour ---------- */
const snd = $('#snd'), sl = $('#snd .lbl'), sc = $('#snd canvas'), sg = sc.getContext('2d');
const lbl = () => { snd.setAttribute('aria-pressed', audio.on); sl.textContent = audio.on ? (audio.mode === 'file' ? 'Says — Nils Frahm' : 'Test rhythm') : audio.paused ? 'Paused' : 'Click for sound'; };
snd.addEventListener('click', async () => { try { if (audio.on) await audio.pause(); else if (audio.paused) await audio.resume(); else await audio.startSynth(); } catch (e) {} lbl(); });
function player() {
  const w = sc.width, h = sc.height, n = 8, cw = w / n, b = audio.bands(n);
  sg.clearRect(0, 0, w, h); const ink = dock.classList.contains('light') ? '#0b0b0b' : '#fff';
  sg.fillStyle = ink; sg.strokeStyle = ink; sg.lineWidth = 2; sg.font = '600 20px "Geist Mono", monospace'; sg.textAlign = 'center'; sg.textBaseline = 'middle';
  for (let i = 0; i < n; i++) {
    const v = audio.on ? b[i] : 0, x = i * cw + cw / 2, y = h / 2, s = cw * 0.72;
    if (!audio.on || v < 0.22) sg.fillText((i * 5) % 3 ? '1' : '0', x, y + 1);
    else if (v < 0.45) sg.strokeRect(x - s / 2 + 1, y - s / 2 + 1, s - 2, s - 2);
    else if (v < 0.68) sg.fillRect(x - s * 0.35, y - s * 0.35, s * 0.7, s * 0.7);
    else sg.fillRect(x - s / 2, y - s / 2, s, s);
  }
}

/* ---------- line masks for headings ---------- */
function maskWords(el) {
  const words = [];
  const wrap = (node) => { const w = document.createElement('span'); w.className = 'mw'; const i = document.createElement('span'); i.className = 'mi'; i.appendChild(node); w.appendChild(i); words.push(w); return w; };
  const walk = (n) => [...n.childNodes].forEach((c) => {
    if (c.nodeType === 3) { const f = document.createDocumentFragment(); c.textContent.split(/(\s+)/).forEach((t) => { if (!t) return; f.appendChild(/^\s+$/.test(t) ? document.createTextNode(' ') : wrap(document.createTextNode(t))); }); c.replaceWith(f); }
    else if (c.nodeType === 1) walk(c);
  });
  walk(el); return { el, words, lines: [] };
}
function group(M) { M.lines = []; let t0 = null; M.words.forEach((w) => { const t = w.getBoundingClientRect().top; if (t0 === null || Math.abs(t - t0) > 6) { M.lines.push([]); t0 = t; } M.lines[M.lines.length - 1].push(w); }); }
const masks = $$('.mk').map(maskWords);
const regroup = () => masks.forEach(group);

/* ---------- the scroll ---------- */
const rvs = $$('.rv'), rules = $$('[data-draw]'), pars = $$('[data-par]');
function frame() {
  const vh = H;
  // headings: lines rise into place as the heading enters
  masks.forEach((M) => {
    const r = M.el.getBoundingClientRect(); if (r.bottom < -50 || r.top > vh + 50) return;
    const t = REDUCED ? 1 : seg((vh - r.top) / vh, 0.04, 0.3), n = M.lines.length;
    M.lines.forEach((ws, i) => { const e = eOut(clamp(t * (n * 0.45 + 1) - i * 0.45, 0, 1)); const tr = e >= 1 ? '' : `translate(0,${((1 - e) * 140).toFixed(1)}%)`; ws.forEach((w) => { if (w.firstChild.style.transform !== tr) w.firstChild.style.transform = tr; }); });
  });
  // images: a mask opens in one direction; the picture inside settles from 1.06 to 1
  rvs.forEach((el) => {
    const r = el.getBoundingClientRect(); if (r.bottom < -50 || r.top > vh + 50) return;
    const e = REDUCED ? 1 : ease(seg((vh - r.top) / Math.min(vh, r.height + vh * 0.35), 0.02, 0.62));
    const d = el.dataset.dir || 'up', k = ((1 - e) * 100).toFixed(2);
    el.style.clipPath = e >= 1 ? '' : d === 'up' ? `inset(${k}% 0 0 0)` : d === 'down' ? `inset(0 0 ${k}% 0)` : d === 'left' ? `inset(0 0 0 ${k}%)` : `inset(0 ${k}% 0 0)`;
    const im = el.firstElementChild; if (im && !el.dataset.noscale) im.style.transform = e >= 1 ? '' : `scale(${(1 + (1 - e) * 0.06).toFixed(4)})`;
  });
  // rules draw from the left as they enter
  rules.forEach((el) => { const r = el.getBoundingClientRect(); if (r.top > vh + 20 || r.bottom < -20) return; el.style.transform = `scaleX(${(REDUCED ? 1 : ease(seg((vh - r.top) / vh, 0.02, 0.45))).toFixed(4)})`; });
  // a few images drift very slightly against the scroll
  pars.forEach((el) => { const r = el.getBoundingClientRect(); if (r.bottom < 0 || r.top > vh) return; const k = parseFloat(el.dataset.par) || 0.06; el.style.transform = REDUCED ? '' : `translate(0,${(((r.top + r.height / 2) - vh / 2) * -k).toFixed(1)}px)`; });
  // which section, the tone under the bars, reading progress
  let name = '', dkTop = false, dkDock = false;
  secs.forEach((s) => { const r = s.getBoundingClientRect(); if (r.top < vh * 0.4) name = `${s.dataset.no ? s.dataset.no + ' ' : ''}${s.dataset.sec}`; });
  $$('.dark').forEach((s) => { const r = s.getBoundingClientRect(); if (r.top <= 26 && r.bottom >= 26) dkTop = true; if (r.top <= vh - 36 && r.bottom >= vh - 36) dkDock = true; });
  if (HOME) {
    // as on the homepage: the pill takes the tone of the section under it (later sections lie on top)
    const ny = vh - 36; let tone = 'dark';
    for (const t of tones) { const r = t.getBoundingClientRect(); if (r.top <= ny && r.bottom >= ny) tone = t.dataset.tone; }
    dock.classList.toggle('light', tone === 'light');
  } else {
    if (secLbl.textContent !== name) secLbl.textContent = name;
    top.classList.toggle('dark', dkTop); top.classList.toggle('solid', scrollY > 40); dock.classList.toggle('light', dkDock);
    const sh = document.documentElement.scrollHeight - vh; prog.style.transform = `scaleX(${(sh > 0 ? scrollY / sh : 0).toFixed(4)})`;
  }
  if (window.PPframe) window.PPframe(vh);
  audio.tick(1 / 60); player();
  requestAnimationFrame(frame);
}
addEventListener('resize', () => { W = innerWidth; H = innerHeight; regroup(); });
document.fonts.ready.then(regroup); regroup();
lbl(); requestAnimationFrame(frame);
window.PPapi = { audio, seg, ease, clamp, eOut, REDUCED };
