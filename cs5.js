/* Case studies, V5 (GençKart test): the opening takes the whole screen; as the case study begins, the project
   sidebar unfolds from the left edge and the reading column slides into place beside it. Full-width sections and
   the footer fold it away again. One navigation system: the homepage pill. Reuses the locked sound module and
   homepage footer read-only. */
import { audio } from './pp-audio.js';
import { initFoot } from './foot.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const seg = (x, a, b) => clamp((x - a) / (b - a), 0, 1);
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const eOut = (t) => 1 - Math.pow(1 - t, 3);
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
const C = window.CS || {};
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
let H = innerHeight;
const narrow = () => innerWidth <= 1000;

/* ---------- chrome ---------- */
const chs = $$('[data-ch]');
// only filled metadata is shown
const meta = (C.meta || []).filter(([, v]) => v && String(v).trim()).map(([k, v]) => `<dt>${esc(k)}</dt><dd>${v}</dd>`).join('');
document.body.insertAdjacentHTML('afterbegin', `<div id="cur" aria-hidden="true"></div>
<aside id="info" aria-label="Project information">
  <button class="hdr" type="button" aria-expanded="false" aria-controls="info-body"><span class="cur"><b>${esc(C.title || '')}</b> <span class="g" id="info-cur"></span></span><span class="tog">Info +</span></button>
  <div class="barline" aria-hidden="true"><i></i></div>
  <div class="body" id="info-body"><div><div class="inner">
    <div class="hd"><span class="pno">(${esc(C.no || '')}) ${esc(C.disc || '')}</span><span class="pt">${esc(C.title || '')}</span><p class="pd">${C.desc || ''}</p></div>
    <dl>${meta}</dl>
    <nav class="chs" aria-label="Chapters"><span class="sec-t">Chapters</span><ol>${chs.map((s) => `<li><a href="#${s.id}"><span class="mono">${esc(s.dataset.no)}</span><span>${esc(s.dataset.ch)}</span></a></li>`).join('')}</ol>
      <div class="prog" aria-hidden="true"><span class="bar"><i></i></span><span class="pc">0%</span></div></nav>
  </div></div></div>
  <i class="edge" aria-hidden="true"></i>
</aside>`);
document.body.insertAdjacentHTML('beforeend', `<nav id="dock" aria-label="Site">
  <a class="sq" href="#" data-top aria-label="Back to the top"><i></i></a>
  <button id="snd" aria-pressed="false" aria-label="Sound: On repeat while designing — Nils Frahm, Says (Monolink Edit)"><canvas width="112" height="28" aria-hidden="true"></canvas><span class="lbl">Click for sound</span></button>
  <a href="${C.back || 'index.html'}" data-pp>Work</a>
  <a class="ct" href="#foot" data-jump>Contact</a>
  ${C.prev ? `<a class="pv" href="${C.prev.href}" data-pp aria-label="Previous project: ${esc(C.prev.title)}">←</a>` : ''}
  ${C.next ? `<a class="nx" href="${C.next.href}" data-pp aria-label="Next project: ${esc(C.next.title)}"><span class="t">Next </span>→</a>` : ''}
</nav>`);

const info = $('#info'), hdr = $('#info .hdr'), curLbl = $('#info-cur'), dock = $('#dock'), edge = $('#info .edge');
const links = $$('#info ol a'), barI = $('#info .bar i'), lineI = $('#info .barline i'), pc = $('#info .pc');
const openInfo = (on) => { info.classList.toggle('open', on); hdr.setAttribute('aria-expanded', on); $('.tog', hdr).textContent = on ? 'Close −' : 'Info +'; };
hdr.addEventListener('click', () => openInfo(!info.classList.contains('open')));
addEventListener('keydown', (e) => { if (e.key === 'Escape' && info.classList.contains('open')) { openInfo(false); hdr.focus(); } });
document.addEventListener('click', (e) => { if (narrow() && info.classList.contains('open') && !info.contains(e.target)) openInfo(false); });
links.forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); const t = $(a.getAttribute('href')); if (narrow()) openInfo(false); t && t.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth' }); }));
$$('#dock [data-top]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); scrollTo({ top: 0, behavior: REDUCED ? 'auto' : 'smooth' }); }));
$$('#dock [data-jump]').forEach((a) => a.addEventListener('click', (e) => { const t = $(a.getAttribute('href')); if (!t) return; e.preventDefault(); t.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth' }); }));

/* ---------- page transitions ---------- */
const cur = $('#cur');
requestAnimationFrame(() => requestAnimationFrame(() => cur.classList.add('out')));
addEventListener('pageshow', (e) => { if (e.persisted) cur.className = 'out'; });
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[data-pp]'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank' || REDUCED) return;
  e.preventDefault(); const href = a.href;
  try { sessionStorage.setItem('pp-sound', audio.on ? '1' : '0'); } catch (er) {}
  cur.className = 'in'; void cur.offsetWidth; cur.classList.add('go');
  setTimeout(() => (location.href = href), 600);
});

/* ---------- sound: the homepage's control ---------- */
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

/* ---------- heading masks ---------- */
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
const masks = $$('main .mk').map(maskWords);
const regroup = () => masks.forEach(group);


/* ---------- the opening: letters, fitting, entrance, parallax ---------- */
$$('.hx [data-split]').forEach((el) => {
  const o = +(el.dataset.o || 0), t = el.textContent; el.setAttribute('aria-label', t);
  el.innerHTML = [...t].map((c, i) => `<span class="ch" aria-hidden="true"><i style="--i:${i + o}">${c === ' ' ? '&nbsp;' : c}</i></span>`).join('');
});
const fitAll = () => $$('.hx [data-fit]').forEach((h1) => {
  h1.style.setProperty('--fit', '100px'); const w = h1.scrollWidth, m = narrow() ? 16 : 24;
  const lim = +(h1.dataset.fit || 1), cap = innerHeight * +(h1.dataset.maxh || 0.5) / 0.8;
  h1.style.setProperty('--fit', `${Math.floor(Math.min(cap, 100 * (innerWidth - 2 * m) * lim / w * 0.99))}px`);
});
fitAll(); document.fonts.ready.then(fitAll); addEventListener('resize', fitAll);
const heroEl = $('.hx');
if (heroEl) setTimeout(() => heroEl.classList.add('in'), REDUCED ? 0 : 650);
const hps = $$('.hx [data-hp]');

/* ---------- small shared behaviours ---------- */
$$('.mor button').forEach((b) => b.addEventListener('click', () => {
  const g = b.closest('.mor').previousElementSibling, on = g.classList.toggle('all');
  b.textContent = on ? 'Show fewer −' : b.dataset.label;
}));
$$('.mor button').forEach((b) => (b.dataset.label = b.textContent));
$$('details[data-for]').forEach((d) => d.addEventListener('toggle', () => { const t = document.getElementById(d.dataset.for); t && t.classList.toggle('open', d.open); }));
// steps inside one fixed frame
const seqs = $$('.seq').map((s) => ({ steps: $$('.step', s), frames: $$('.frame .stack>*', s), k: -1 }));
// sideways runs
const runs = $$('.run').map((r) => ({ r, strip: $('.strip', r) }));
function shared(vh) {
  if (heroEl && hps.length) { const p = clamp(-heroEl.getBoundingClientRect().top / vh, 0, 1); hps.forEach((el) => { const v = +el.dataset.hp; el.style.translate = p ? `0 ${(-v * p * vh).toFixed(1)}px` : ''; }); }
  seqs.forEach((q) => { let k = 0; q.steps.forEach((s, i) => { if (s.getBoundingClientRect().top < vh * 0.55) k = i; }); if (k !== q.k) { q.k = k; q.steps.forEach((s, i) => s.classList.toggle('on', i === k)); q.frames.forEach((f, i) => f.classList.toggle('on', i <= k && (i === k || f.dataset.keep !== undefined) || i === k)); } });
  runs.forEach(({ r, strip }) => { const b = r.getBoundingClientRect(); if (b.bottom < 0 || b.top > vh) return; const p = clamp(-b.top / (b.height - vh), 0, 1); const max = Math.max(0, strip.scrollWidth - r.clientWidth); strip.style.transform = `translate(${(-p * max).toFixed(1)}px,0)`; });
}

/* ---------- the scroll ---------- */
const rvs = $$('main .rv'), rules = $$('[data-draw]'), tones = $$('[data-tone]'), foot = $('#foot'), mainEl = $('main'), fulls = $$('[data-full]');
let lastCh = -1, fFull = 1, last = performance.now(), W = 0;
const measure = () => { H = innerHeight; W = narrow() ? 0 : parseFloat(getComputedStyle(info).width) || 0; };
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  const vh = H;
  masks.forEach((M) => {
    const r = M.el.getBoundingClientRect(); if (r.bottom < -50 || r.top > vh + 50) return;
    const t = REDUCED ? 1 : seg((vh - r.top) / vh, 0.04, 0.3), n = M.lines.length;
    M.lines.forEach((ws, i) => { const e = eOut(clamp(t * (n * 0.45 + 1) - i * 0.45, 0, 1)); const tr = e >= 1 ? '' : `translate(0,${((1 - e) * 140).toFixed(1)}%)`; ws.forEach((w) => { if (w.firstChild.style.transform !== tr) w.firstChild.style.transform = tr; }); });
  });
  rvs.forEach((el) => {
    const r = el.getBoundingClientRect(); if (r.bottom < -50 || r.top > vh + 50) return;
    const e = REDUCED ? 1 : ease(seg((vh - r.top) / Math.min(vh, r.height + vh * 0.35), 0.02, 0.62));
    const d = el.dataset.dir || 'up', k = ((1 - e) * 100).toFixed(2);
    el.style.clipPath = e >= 1 ? '' : d === 'up' ? `inset(${k}% 0 0 0)` : d === 'down' ? `inset(0 0 ${k}% 0)` : d === 'left' ? `inset(0 0 0 ${k}%)` : `inset(0 ${k}% 0 0)`;
    const im = el.firstElementChild; if (im && !el.dataset.noscale) im.style.transform = e >= 1 ? '' : `scale(${(1 + (1 - e) * 0.05).toFixed(4)})`;
  });
  rules.forEach((el) => { const r = el.getBoundingClientRect(); if (r.top > vh + 20 || r.bottom < -20) return; el.style.transform = `scaleX(${(REDUCED ? 1 : ease(seg((vh - r.top) / vh, 0.02, 0.45))).toFixed(4)})`; });

  // 1 · the opening: how far the case study has taken over from the full-screen hero
  const hero = $('.hx:not([hidden])'), hr = hero ? hero.getBoundingClientRect() : { top: -1e4, height: 1 };
  const u = seg(-hr.top / vh, 0.5, 1.0), ue = REDUCED ? (u > 0.5 ? 1 : 0) : ease(u);
  // 2 · full-width sections and the footer fold the sidebar away (time-eased, no overshoot)
  let full = false; fulls.forEach((s) => { const r = s.getBoundingClientRect(); if (r.top < vh * 0.85 && r.bottom > vh * 0.5) full = true; });
  if (foot && foot.getBoundingClientRect().top < vh * 0.8) full = true;
  fFull += ((full ? 0 : 1) - fFull) * (REDUCED ? 1 : Math.min(1, dt * 5.5));
  if (Math.abs(fFull - Math.round(fFull)) < 0.002) fFull = Math.round(fFull);
  const f = ue * fFull;   // how open the sidebar is
  if (!narrow()) {
    // the sidebar unfolds from the left edge like a page being turned flat; its right edge draws down
    const k = ((1 - f) * 100).toFixed(3);
    info.style.clipPath = f >= 1 ? 'none' : `inset(0 ${k}% 0 0)`;
    info.style.visibility = f <= 0.001 ? 'hidden' : 'visible';
    edge.style.transform = `scaleY(${ease(seg(ue, 0.35, 1)).toFixed(4)})`;
    // the reading column slides from the page margin into its place beside the sidebar (transform only: no reflow)
    const x = -(1 - ue) * W; const tr = x ? `translate(${x.toFixed(1)}px,0)` : '';
    if (mainEl.style.transform !== tr) mainEl.style.transform = tr;
    document.documentElement.style.setProperty('--slf', `${(f * W).toFixed(1)}px`);
  } else {
    info.style.clipPath = 'none'; info.style.visibility = 'visible'; if (mainEl.style.transform) mainEl.style.transform = '';
    document.documentElement.style.setProperty('--slf', '0px');
    info.classList.toggle('show', u > 0.6 && !full);
    if (!info.classList.contains('show') && info.classList.contains('open')) openInfo(false);
  }

  // current chapter and reading progress (the case study itself)
  let ci = -1; chs.forEach((s, i) => { if (s.getBoundingClientRect().top < vh * 0.42) ci = i; });
  if (ci !== lastCh) {
    lastCh = ci; links.forEach((a, i) => { a.classList.toggle('on', i === ci); if (i === ci) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current'); });
    curLbl.textContent = ci >= 0 ? `— ${chs[ci].dataset.no} ${chs[ci].dataset.ch}` : '';
  }
  const mr = mainEl.getBoundingClientRect(), span = Math.max(1, mr.height - vh), p = clamp(-mr.top / span, 0, 1);
  const s = `scaleX(${p.toFixed(4)})`; if (barI.style.transform !== s) { barI.style.transform = s; lineI.style.transform = s; pc.textContent = `${Math.round(p * 100)}%`; }
  // the pill takes the tone of what is under it
  const ny = vh - 36; let tone = 'dark'; for (const t of tones) { const r = t.getBoundingClientRect(); if (r.top <= ny && r.bottom >= ny) tone = t.dataset.tone; }
  dock.classList.toggle('light', tone === 'light');
  shared(vh);
  if (window.CSframe) window.CSframe(vh, dt);
  if (window.PPframe) window.PPframe(vh);
  audio.tick(dt); player();
  requestAnimationFrame(frame);
}
addEventListener('resize', () => { measure(); regroup(); });
document.fonts.ready.then(() => { measure(); regroup(); }); measure(); regroup();
lbl(); requestAnimationFrame(frame);
initFoot(audio);
window.CSapi = window.PPapi = { audio, seg, ease, clamp, eOut, REDUCED, regroup };
