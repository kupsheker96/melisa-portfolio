import { THREE, input, bindInput, tickInput, audio, damp, clamp } from './core.js';
import { Grid, makeAtlas } from './grid.js';
import { HeroSource, FooterSource } from './sources.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
const SITE = '';

/* ---------------- content (unchanged) ---------------- */
const GROUPS = [
  { id: 'uiux', n: '(01)', name: 'UI/UX', d: 'Apps designed end to end, from research and flows to the final interface.', count: '05 projects', items: [
    { n: '01', t: 'PTT GençKart', d: 'UX Research · UI/UX', c: 'ADL', href: 'genckart.html', img: ['img/genckart.jpg'] },
    { n: '02', t: 'Pody', d: 'UI/UX', c: '48h hackathon · Upside App Studio', href: 'pody.html', img: ['img/pody.jpg'] },
    { n: '03', t: 'Toyago', d: 'UX Research · UI/UX', c: 'TED University, 3rd year', href: 'toyago.html', img: ['img/toyago.jpg'] },
    { n: '04', t: 'Skylore', d: 'UI/UX', c: 'Upside App Studio', href: 'skylore.html', img: ['img/skylore.jpg'] },
    { n: '05', t: 'Hub Gym', d: 'UX Research · UI/UX', c: 'Hub Gym', href: 'hubgym.html', img: ['img/hubgym.jpg'] }] },
  { id: 'product', n: '(02)', name: 'Product', d: 'Products shaped from concept to working prototype.', count: '01 project', items: [
    { n: '06', t: 'Mawu', d: 'Product design', c: 'Graduation project · UTRLAB', href: 'mawu.html', img: ['img/mawu.jpg'] }] },
  { id: 'branding', n: '(03)', name: 'Branding', d: 'Logos and identities, from the first sketch to the storefront.', count: '03 projects', items: [
    { n: '07', t: 'Arabica Kitchen', d: 'Logo design', c: 'Grafikir', href: 'logodesign.html', img: ['img/arabica.jpg'] },
    { n: '08', t: 'İste Tasarlat', d: 'Branding', c: 'Freelance', href: 'iste.html', img: ['img/iste.jpg'] },
    { n: '09', t: 'Hub Genetics', d: 'Branding · Logo · Packaging', c: 'For Hub Gym', href: 'hubgenetics.html', img: ['img/hubgenetics.jpg'] }] },
  { id: 'social', n: '(04)', name: 'Social Media', d: 'Posts, carousels and videos for 13 brands, grouped by brand.', count: '13 brands', items: [
    { n: '→', t: 'View all brands', d: 'Social Media', c: 'Badem · Poemia · Parklio · Marex and more', href: 'social.html', img: ['img/sm-badem-02.jpg', 'img/sm-poemia-01.jpg', 'img/sm-parklio-01.jpg', 'img/sm-marex-01.jpg'] }] },
];

/* ---------------- options (kept in this browser only) ---------------- */
const opt = { fa: '1', fw: 'A', fx: 'L', nv: 'P', wi: 'A', ab: 'A', ft: 'A' };
if (!'ABCD'.includes(opt.wi)) opt.wi = 'A'; if (!'123'.includes(opt.fa)) opt.fa = '1'; if (!'ABC'.includes(opt.fw)) opt.fw = 'A'; if (!'LM'.includes(opt.fx)) opt.fx = 'L';
const saveOpt = () => {};
function optUI() { $$('#proto .seg').forEach((s) => $$('button', s).forEach((b) => b.setAttribute('aria-pressed', b.dataset.v === opt[s.dataset.opt]))); }

/* ---------------- loader ---------------- */
const bar = $('#bar');
bar.innerHTML = Array.from({ length: 28 }, (_, i) => `<i>${(i * 7) % 3 ? 1 : 0}</i>`).join('');
const lcells = $$('#bar i'); let loadP = 0; const t0 = performance.now();
const loader = (p) => { loadP = Math.max(loadP, p); lcells.forEach((c, i) => { const u = i / lcells.length; c.className = loadP > u + 0.5 ? 'm' : loadP > u * 0.5 + 0.25 ? 'b' : ''; }); };
loader(0.1);

/* ---------------- Work: the Round 6 project lists, unchanged ---------------- */
$('#groups').innerHTML = GROUPS.map((g) => `
  <section class="grp" id="g-${g.id}" aria-labelledby="h-${g.id}">
    <div class="grp-h"><span class="n">${g.n}</span><h3 id="h-${g.id}" data-decode>${g.name}</h3><p>${esc(g.d)}<span>${g.count}</span></p></div>
    ${g.items.map((p) => `<a class="pj" href="${SITE}${p.href}" data-img="${p.img.join(',')}">
      <span class="n">${p.n}</span><span class="t">${esc(p.t)}</span><span class="d">${esc(p.d)}</span><span class="c">${esc(p.c)}</span><span class="go" aria-hidden="true">↗</span>
      <img class="th" src="${p.img[0]}" alt="" loading="lazy">
      <span class="mq" aria-hidden="true"><span>${Array(8).fill(`${esc(p.t)} ↗ &nbsp;${esc(p.d)} · ${esc(p.c)}&nbsp;&nbsp;&nbsp;`).join('')}</span></span>
    </a>`).join('')}
  </section>`).join('');
const decodeIO = new IntersectionObserver((es) => es.forEach((e) => {
  const el = e.target; if (!e.isIntersecting || el.dataset.done) return; el.dataset.done = 1;
  if (REDUCED) return;
  const fin = el.textContent; let k = 0;
  const id = setInterval(() => { k += 0.6; el.textContent = [...fin].map((c, i) => (i < k || c === ' ' ? c : (i + Math.floor(k * 3)) % 2 ? '1' : '0')).join(''); if (k >= fin.length) { clearInterval(id); el.textContent = fin; } }, 34);
}), { threshold: 0.6 });
$$('[data-decode]').forEach((el) => decodeIO.observe(el));
const pv = document.createElement('div'); pv.className = 'pv'; pv.setAttribute('aria-hidden', 'true');
document.body.appendChild(pv);
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
function showPreview(a) {
  if (!finePointer) return;
  const imgs = a.dataset.img.split(',');
  const cellsHTML = `<div class="cells">${Array.from({ length: 48 }, (_, i) => `<i style="--d:${Math.floor(((i * 37) % 48) * 3.5)}"></i>`).join('')}</div>`;
  pv.innerHTML = imgs.length > 1 ? `<div class="im"><div class="quad">${imgs.map((x) => `<img src="${x}" alt="">`).join('')}</div>${cellsHTML}</div>` : `<div class="im"><img src="${imgs[0]}" alt="">${cellsHTML}</div>`;
  pv.classList.add('on'); pv.classList.remove('go');
  requestAnimationFrame(() => requestAnimationFrame(() => pv.classList.add('go')));
}
$$('.pj').forEach((a) => {
  a.addEventListener('pointerenter', () => showPreview(a));
  a.addEventListener('focus', () => { showPreview(a); const r = a.getBoundingClientRect(); place(r.right - 40, r.top + r.height / 2); });
  a.addEventListener('pointerleave', () => pv.classList.remove('on'));
  a.addEventListener('blur', () => pv.classList.remove('on'));
});
function place(x, y) {
  const w = pv.offsetWidth || 380, h = pv.offsetHeight || 460;
  let X = x + 28; if (X + w > innerWidth - 12) X = x - w - 28;
  let Y = y - h / 2; Y = clamp(Y, 12, innerHeight - h - 70);
  pv.style.transform = `translate(${Math.round(X / 8) * 8}px, ${Math.round(Y / 8) * 8}px)`;
}

/* ---------------- Narrative: three ways to hand over from the philosophy to the work ---------------- */
// The disciplines count down to the first list: (04) Social Media … (01) UI/UX, then the UI/UX projects.
const LIST4 = ['Social Media', 'Branding', 'Product', 'UI/UX'];
const NUM4 = ['04', '03', '02', '01'];
const NARR = {
  P: { fx: 'Here’s what that looks like in practice.', words: LIST4, nums: NUM4 },
  Q: { fx: 'So far, it has taken shape in {slot}.', words: LIST4, nums: NUM4 },
  V: { fx: 'Here is what I have been doing for the last 5 years as a {slot} designer.', words: ['Social Media', 'Graphic', 'Industrial', 'Brand', 'Visual', 'Product', 'UI/UX'], nums: null,
       sr: 'Here is what I have been doing for the last 5 years as a UI/UX, product, visual, brand, industrial, graphic and social media designer.' },
};
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const eOut = (t) => 1 - Math.pow(1 - t, 3);
const seg01 = (x, a, b) => clamp((x - a) / (b - a), 0, 1);
const lerp = (a, b, t) => a + (b - a) * t;

/* ---------------- line masks: every word in its own mask, so whole lines rise into place ---------------- */
function maskWords(el) {
  const words = [];
  const wrap = (node) => { const w = document.createElement('span'); w.className = 'mw'; const i = document.createElement('span'); i.className = 'mi'; i.appendChild(node); w.appendChild(i); words.push(w); return w; };
  const walk = (n) => [...n.childNodes].forEach((c) => {
    if (c.nodeType === 3) {
      const frag = document.createDocumentFragment();
      c.textContent.split(/(\s+)/).forEach((t) => { if (!t) return; frag.appendChild(/^\s+$/.test(t) ? document.createTextNode(' ') : wrap(document.createTextNode(t))); });
      c.replaceWith(frag);
    } else if (c.nodeType === 1) { if (c.classList.contains('slot')) { const ph = document.createTextNode(''); c.replaceWith(ph); ph.replaceWith(wrap(c)); } else walk(c); }
  });
  walk(el);
  const M = { el, words, lines: [] }; groupLines(M); return M;
}
function groupLines(M) { M.lines = []; let top = null; M.words.forEach((w) => { const t = w.getBoundingClientRect().top; if (top === null || Math.abs(t - top) > 6) { M.lines.push([]); top = t; } M.lines[M.lines.length - 1].push(w); }); }
// t: 0 → every line below its mask, 1 → every line in place; lines follow each other closely
function showLines(M, t) {
  const n = M.lines.length;
  M.lines.forEach((ws, i) => { const e = eOut(clamp(t * (n * 0.5 + 1) - i * 0.5, 0, 1)); const tr = e >= 1 ? '' : `translate(0,${((1 - e) * 140).toFixed(1)}%)`; ws.forEach((w) => { if (w.firstChild.style.transform !== tr) w.firstChild.style.transform = tr; }); });
}

/* ---------------- Design philosophy: lines rise as the section arrives; readable before it settles ---------------- */
const stQ = maskWords($('#st .q')), stS = maskWords($('#st .sub'));
const stKP = $$('#st .q .k').map((el) => ({ el, words: $$('.mw', el) }));
function updateST(z) {
  // z: 0 when the section's top meets the bottom of the screen, 1 when it fills the screen
  showLines(stQ, seg01(z, 0.5, 1.02)); showLines(stS, seg01(z, 0.78, 1.1));
  // once readable, the three key phrases invert one after another: a white band sweeps behind them and the type turns black
  const u = seg01(z, 1.12, 1.62);
  stKP.forEach((ph, i) => { const h = clamp(u * stKP.length - i, 0, 1); ph.el.style.backgroundSize = `${(h * 100).toFixed(1)}% 100%`; });
  $('#st .cnt').textContent = z < 1.12 ? '01 / 02' : '02 / 02';
}

/* ---------------- Discipline introduction: four compositions ---------------- */
let wiS = null;
const fxHTML = (t) => esc(t).replace('{slot}', '<span class="slot" style="display:inline-block;width:1.5em;height:.07em;background:currentColor;vertical-align:.18em"></span>');
const wordHTML = (t, num) => `<span class="w">${esc(t)}${num ? `<span class="num">(${num})</span>` : ''}</span>`;
function buildWI() {
  const v = opt.wi, N = NARR[opt.nv] || NARR.P, n = N.words.length;
  $('#wi-sr').textContent = N.sr || (N.fx.replace(' {slot}', '').replace('{slot}', '') + ' UI/UX, product, branding and social media.');
  const st = $('#wi-stage'); st.className = 'stage wi' + v; st.style.cssText = '';
  const head = '<span class="lab">(Work)</span><span class="cnt"></span>';
  const fx = `<p class="fx">${fxHTML(N.fx)}</p>`;
  if (v === 'A') st.innerHTML = head + fx + `<div class="strip">${N.words.map((w, i) => wordHTML(w, N.nums && N.nums[i])).join('')}</div>`;
  else if (v === 'B') st.innerHTML = head + fx + '<span class="num"></span><span class="w"></span>';
  else if (v === 'C') {
    const layer = (cls) => `<div class="ly ${cls}">${fx}<span class="num"></span><span class="w"></span></div>`;
    st.innerHTML = layer('base') + [0, 1, 2].map((j) => `<div class="band" data-j="${j}">${layer('ov')}</div>`).join('') + head;
  } else st.innerHTML = head + `<div class="ostrip">${N.words.map((w) => `<span class="w ol">${esc(w)}</span>`).join('')}</div>` + fx + '<span class="num"></span><span class="w sol"></span><i class="wl" style="position:absolute;top:0;bottom:0;width:1px;background:#0b0b0b;display:none"></i>';
  // C ends on white so it leads into the white project list: one more inversion if needed
  const seq = [...N.words]; const nums = N.nums ? [...N.nums] : N.words.map((_, i) => String(i + 1).padStart(2, '0') + ' / ' + String(n).padStart(2, '0'));
  if (v === 'C' && n % 2 === 0) { seq.push(seq[n - 1]); nums.push(nums[n - 1]); }
  const L = n <= 4 ? 0.46 : 0.3, E = 0, m = seq.length;
  const total = E + m * L + 0.1;
  // the stage arrives complete over the held philosophy; at the end it holds for one screen while the project list rises over it
  $('#wi').style.setProperty('--wih', ((total + 2) * 100).toFixed(0) + 'vh');
  $('#wi').dataset.tone = v === 'C' ? 'dark' : 'light';
  wiS = { v, N, seq, nums, n: m, nw: n, L, E, total, st, fxw: $$('.fx', st).map((f) => maskWords(f)) };
  measureWI();
}
const VAR = [{ wdth: 151, wght: 1000 }, { wdth: 25, wght: 900 }, { wdth: 100, wght: 220 }, { wdth: 62, wght: 640 }];
const PINCH = { wdth: 25, wght: 100 };
const vfs = (c) => `'wdth' ${c.wdth.toFixed(1)}, 'wght' ${c.wght.toFixed(0)}`;
function measureWI() {
  const S = wiS; if (!S) return; const Wd = innerWidth, Hd = innerHeight, mob = Wd < 760, m = mob ? 16 : 24;
  S.m = m; S.mob = mob;
  const fxs = $$('.fx', S.st);
  if (S.v === 'A') {
    // each word wider than the screen and cut by the bottom edge; one shared baseline
    const ws = $$('.strip .w', S.st), over = mob ? 4.4 : 1.45, capH = Hd * (mob ? 0.56 : 0.64);
    S.fs = ws.map((w) => { w.style.fontSize = '100px'; const w100 = w.getBoundingClientRect().width; return Math.min((100 * Wd * over) / w100, capH / 0.72); });
    ws.forEach((w, i) => (w.style.fontSize = S.fs[i].toFixed(1) + 'px'));
    S.box = ws.map((w) => ({ l: w.offsetLeft, w: w.getBoundingClientRect().width }));
    S.ink = ws.map((w, i) => inkLeft(S.seq[i], `600 ${S.fs[i]}px "Host Grotesk"`));
    const strip = $('.strip', S.st); const base = Hd + Math.max(...S.fs) * 0.015;
    // a zero-size marker sits on the shared baseline, so the strip can be placed by its baseline
    let mk = $('.bl', strip); if (!mk) { mk = document.createElement('i'); mk.className = 'bl'; mk.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline'; strip.appendChild(mk); }
    S.stripY = base - mk.offsetTop; S.fxTop = Hd * (mob ? 0.13 : 0.14);
    fxs.forEach((f) => { f.style.top = S.fxTop + 'px'; f.style.maxWidth = (mob ? Wd - 2 * m : Wd * 0.62) + 'px'; });
  } else if (S.v === 'B') {
    const w = $('.w', S.st); const fxH = fxs[0].offsetHeight; const fxTop = Hd * (mob ? 0.13 : 0.12);
    fxs[0].style.top = fxTop + 'px'; fxs[0].style.maxWidth = (mob ? Wd - 2 * m : Wd * 0.62) + 'px';
    const bottom = Hd - (mob ? 104 : 112), avail = bottom - (fxTop + fxs[0].offsetHeight + Hd * 0.05);
    S.base = bottom;
    S.cfg = S.seq.map((_, k) => VAR[(S.n - 1 - k) % VAR.length]);
    S.fsz = S.seq.map((t, k) => { w.textContent = t; w.style.fontSize = '100px'; w.style.fontVariationSettings = vfs(S.cfg[k]); const w100 = w.getBoundingClientRect().width; return Math.min((100 * (Wd - 2 * m) * (mob ? 2.6 : 1)) / w100, avail / 0.72); });
  } else if (S.v === 'C') {
    const ws = $$('.w', S.st); const fxTop = Hd * (mob ? 0.13 : 0.14);
    fxs.forEach((f) => { f.style.top = fxTop + 'px'; f.style.maxWidth = (mob ? Wd - 2 * m : Wd * 0.62) + 'px'; });
    S.fsz = S.seq.map((t) => { ws[0].textContent = t; ws[0].style.fontSize = '100px'; return Math.min((100 * (Wd - 2 * m) * (mob ? 2.6 : 1)) / ws[0].getBoundingClientRect().width, (Hd * (mob ? 0.5 : 0.52)) / 0.72); });
    S.base = Hd * (mob ? 0.84 : 0.83);
    $$('.band', S.st).forEach((b) => { const j = +b.dataset.j; b.style.top = (j * Hd / 3).toFixed(1) + 'px'; b.style.height = (Hd / 3 + 1).toFixed(1) + 'px'; b.firstElementChild.style.top = (-j * Hd / 3).toFixed(1) + 'px'; });
  } else {
    const os = $$('.ostrip .w', S.st), sol = $('.w.sol', S.st), F = Hd * (mob ? 0.42 : 0.7);
    os.forEach((w) => (w.style.fontSize = F.toFixed(1) + 'px'));
    S.ow = $('.ostrip', S.st).scrollWidth; S.oy = Hd * (mob ? 0.08 : 0.02);
    fxs[0].style.maxWidth = (mob ? Wd - 2 * m : Wd * 0.5) + 'px';
    S.fxTop = Hd - (mob ? 104 : 112) - fxs[0].offsetHeight; fxs[0].style.top = S.fxTop + 'px';
    S.fsz = S.seq.map((t) => { sol.textContent = t; sol.style.fontSize = '100px'; return Math.min((100 * (Wd - 2 * m) * (mob ? 2.4 : 0.9)) / sol.getBoundingClientRect().width, (Hd * (mob ? 0.38 : 0.44)) / 0.72); });
    S.base = S.fxTop - Hd * 0.04;
    S.dink = S.seq.map((t, i) => inkLeft(t, `600 ${S.fsz[i]}px "Host Grotesk"`));
  }
  S.fxw && S.fxw.forEach((M) => groupLines(M));
  S.cur = -2;
}
// the step being shown and how far into it we are
function wiStep(S, x) { const k = clamp(Math.floor((x - S.E) / S.L), -1, S.n - 1); return { k, f: k < 0 ? 0 : clamp((x - S.E - k * S.L) / S.L, 0, 1) }; }
// a word wider than the screen drifts across during its step, so every letter passes through the frame
function driftX(S, w, f, right, ink = 0) { const Wd = innerWidth, m = S.m; if (w <= Wd - 2 * m) return right ? Wd - m - w : m - ink; return lerp(m - ink, Wd - m - w, ease(seg01(f, 0.08, 0.8))); }
function setWord(el, t, F, cfg) { if (el.textContent !== t) el.textContent = t; el.style.fontSize = F.toFixed(1) + 'px'; if (cfg) el.style.fontVariationSettings = vfs(cfg); }
function updateWI(xx, z) {
  const S = wiS; if (!S) return; const Wd = innerWidth, Hd = innerHeight, m = S.m, x = clamp(xx, 0, S.total);
  S.fxw.forEach((M) => showLines(M, 1));
  const { k, f } = wiStep(S, x), cnt = $('.cnt', S.st);
  cnt.textContent = `0${Math.min(Math.max(0, k), S.nw - 1) + 1} / 0${S.nw}`;
  if (S.v === 'A') {
    // the strip moves to each word, then drifts across it so its cropped ends pass through the frame
    const pose = (i, end) => { const b = S.box[i]; return end ? Math.min(m - b.l - S.ink[i], Wd - m - (b.l + b.w)) : m - b.l - S.ink[i]; };
    let X;
    if (k < 0) X = lerp(Wd * 0.42 - S.box[0].l, pose(0, 0), ease(seg01(x, 0, S.E)));
    else { const prev = pose(k, 0), drift = pose(k, 1), next = k < S.n - 1 ? pose(k + 1, 0) : drift;
      X = f < 0.62 ? lerp(prev, drift, ease(seg01(f, 0, 0.62))) : k < S.n - 1 ? lerp(drift, next, ease(seg01(f, 0.62, 1))) : drift; }
    $('.strip', S.st).style.transform = `translate(${X.toFixed(1)}px,${S.stripY.toFixed(1)}px)`;
  } else if (S.v === 'B') {
    // width, height and weight move through a pinch between disciplines; the word changes at the pinch
    const w = $('.w', S.st), num = $('.num', S.st);
    let i = Math.max(0, k), cfg = S.cfg[i], F = S.fsz[i];
    if (k < 0) { const t = ease(seg01(x, 0.12, S.E)); cfg = { wdth: lerp(PINCH.wdth, S.cfg[0].wdth, t), wght: lerp(PINCH.wght, S.cfg[0].wght, t) }; F = lerp(S.fsz[0] * 0.5, S.fsz[0], t); }
    else if (k < S.n - 1 && f > 0.66) {
      const t = (f - 0.66) / 0.34, a = S.cfg[k], b = S.cfg[k + 1];
      if (t < 0.5) { const u = ease(t * 2); cfg = { wdth: lerp(a.wdth, PINCH.wdth, u), wght: lerp(a.wght, PINCH.wght, u) }; }
      else { i = k + 1; const u = ease((t - 0.5) * 2); cfg = { wdth: lerp(PINCH.wdth, b.wdth, u), wght: lerp(PINCH.wght, b.wght, u) }; }
      F = lerp(S.fsz[k], S.fsz[k + 1], ease(t));
    }
    setWord(w, S.seq[i], F, cfg);
    const ww = w.getBoundingClientRect().width, h = w.offsetHeight, right = i % 2 === 1;
    const X = driftX(S, ww, k < 0 ? 0 : (i === k ? f : 0), right);
    w.style.transform = `translate(${X.toFixed(1)}px,${(S.base - h * 0.86).toFixed(1)}px)`;
    num.textContent = S.N.nums ? `(${S.nums[i]})` : ''; num.style.transform = `translate(${(right ? Wd - m - 40 : m).toFixed(1)}px,${(S.base + 14).toFixed(1)}px)`;
  } else if (S.v === 'C') {
    // three bands sweep in alternating directions, uncovering the next discipline in inverted colours
    const col = (s) => ((s + 1) % 2 === 0 ? 'bl' : 'wh');
    const s = clamp(Math.floor((x - S.E + S.L * 0.5) / S.L), -1, S.n - 1);
    const t = s < S.n - 1 ? seg01(x, S.E + (s + 1) * S.L - S.L * 0.5, S.E + (s + 1) * S.L) : 0;
    const sf = s < 0 ? 0 : seg01(x, S.E + s * S.L, S.E + (s + 1) * S.L - S.L * 0.5);
    const paint = (ly, st) => {
      ly.className = 'ly ' + col(st) + (ly.classList.contains('base') ? ' base' : ' ov');
      const w = $('.w', ly), num = $('.num', ly);
      if (st < 0) { w.textContent = ''; num.textContent = ''; return; }
      setWord(w, S.seq[st], S.fsz[st]);
      const h = w.offsetHeight, X = driftX(S, w.getBoundingClientRect().width, st === s ? sf : 0, false, inkLeft(S.seq[st], `600 ${S.fsz[st]}px "Host Grotesk"`)); w.style.transform = `translate(${X.toFixed(1)}px,${(S.base - h * 0.86).toFixed(1)}px)`;
      num.textContent = S.N.nums ? `(${S.nums[st]})` : ''; num.style.transform = `translate(${m}px,${(S.base - h * 0.86 - 22).toFixed(1)}px)`;
    };
    paint($('.ly.base', S.st), s);
    let low = 0;
    $$('.band', S.st).forEach((b) => {
      const j = +b.dataset.j, c = ease(seg01(t, j * 0.14, 0.72 + j * 0.14)), ltr = j % 2 === 0;
      b.style.display = c > 0 ? 'block' : 'none';
      if (c > 0) { paint(b.firstElementChild, s + 1); b.style.clipPath = ltr ? `inset(0 ${((1 - c) * Wd).toFixed(1)}px 0 0)` : `inset(0 0 0 ${((1 - c) * Wd).toFixed(1)}px)`; }
      if (j === 2) low = c;
    });
    $('#wi').dataset.tone = col(low > 0.5 ? s + 1 : s) === 'bl' ? 'dark' : 'light';
    S.st.style.color = col(s) === 'bl' ? '#fff' : '#0b0b0b';
  } else {
    // outlined strip drifts left behind; the solid word drifts right and is swapped behind a hairline wipe
    const os = $('.ostrip', S.st), sol = $('.w.sol', S.st), num = $('.num', S.st), wl = $('.wl', S.st);
    const ox = lerp(Wd * 0.35, -(S.ow - Wd * 0.75), seg01(x, 0, S.total));
    os.style.transform = `translate(${ox.toFixed(1)}px,${S.oy.toFixed(1)}px)`;
    const i = Math.max(0, k);
    setWord(sol, S.seq[i], S.fsz[i]);
    const h = sol.offsetHeight, sw = sol.getBoundingClientRect().width;
    const over = sw > Wd - 2 * m, drift = over ? 0 : (k < 0 ? 0 : f) * Wd * 0.05, X = over ? driftX(S, sw, k < 0 ? 0 : f, false, S.dink[i]) : m - S.dink[i] + drift;
    sol.style.transform = `translate(${X.toFixed(1)}px,${(S.base - h * 0.86).toFixed(1)}px)`;
    num.textContent = S.N.nums ? `(${S.nums[i]})` : ''; num.style.transform = `translate(${(m + drift).toFixed(1)}px,${(S.base - h * 0.86 - 22).toFixed(1)}px)`;
    // in: revealed left to right; out: cleared left to right
    let cIn = k < 0 ? seg01(x, 0.14, S.E) : k > 0 ? seg01(f, 0, 0.16) : 1, cOut = k < S.n - 1 && k >= 0 ? seg01(f, 0.84, 1) : 0;
    if (k === 0) cIn = Math.max(cIn, 1);
    const L0 = X + sw * cOut, R0 = X + sw * cIn;
    sol.style.clipPath = `inset(-20% ${(Math.max(0, X + sw - R0)).toFixed(1)}px -20% ${(Math.max(0, L0 - X)).toFixed(1)}px)`;
    const edge = cIn < 1 ? R0 : cOut > 0 ? L0 : -1;
    wl.style.display = edge > 0 ? 'block' : 'none'; wl.style.left = edge.toFixed(1) + 'px';
  }
}

/* ---------------- First About: three texts × three typographic compositions ---------------- */
const FA_TEXT = {
  A: [{ pre: 'Industrial design taught me to ask', key: 'how.' }, { pre: 'Psychology taught me to ask', key: 'why.' }],
  B: [{ pre: 'I study', key: 'form.' }, { pre: 'I study', key: 'behaviour.' }, { pre: 'I design', key: 'where they meet.' }],
  C: [{ key: 'Two', post: 'disciplines.' }, { key: 'Two', post: 'perspectives.' }, { key: 'One', post: 'design process.' }],
};
// each statement is fully readable for FAL - FAT of a screen, then changes into the next over FAT, with one easing
const FAL = 1.35, FAT = 0.6;
let faS = null;
const inkCtx = document.createElement('canvas').getContext('2d');
function inkLeft(text, font) { inkCtx.font = font; const m = inkCtx.measureText(text); return -(m.actualBoundingBoxLeft || 0); }
function faLines(text, maxW, probe) {
  const out = []; let cur = '';
  text.split(' ').forEach((w) => { const t = cur ? cur + ' ' + w : w; probe.textContent = t; if (probe.getBoundingClientRect().width > maxW && cur) { out.push(cur); cur = w; } else cur = t; });
  if (cur) out.push(cur); return out;
}
const hsh = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
function buildFA() {
  const v = opt.fa, T = FA_TEXT[opt.fw] || FA_TEXT.A, n = T.length;
  $('#fa-sr').textContent = T.map((s) => [s.pre, s.key, s.post].filter(Boolean).join(' ')).join(' ');
  const st = $('#fa-stage'); st.className = 'stage fa' + v;
  const total = (n - 1) * FAL + 0.6;
  // +1 screen: the last composition holds while the black philosophy page slides up over it
  $('#fa').style.setProperty('--fah', ((total + 2) * 100).toFixed(0) + 'vh');
  faS = { v, T, n, total, st };
  measureFA();
}
function faReel(x, n) { let R = 0; for (let k = 0; k < n - 1; k++) { const e = (k + 1) * FAL - 0.15; R += ease(seg01(x, e - FAT, e)); } return R; }
function measureFA() {
  const S = faS; if (!S) return; const Wd = innerWidth, Hd = innerHeight, mob = Wd < 760, m = mob ? 16 : 24, v = S.v;
  const nav = mob ? 108 : 116;
  const layers = v === '1' ? ['wh'] : v === '2' ? S.T.map((_, k) => (k % 2 ? 'bk' : 'wh')) : ['bk', 'wh'];
  S.st.innerHTML = layers.map((c) => `<div class="ly ${c}"></div>`).join('') + '<span class="cnt"></span>';
  const lys = $$('.ly', S.st);
  const probe = document.createElement('span'); probe.className = 'sm'; probe.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap'; S.st.appendChild(probe);
  const kprobe = document.createElement('span'); kprobe.className = 'key'; kprobe.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap;font-size:100px'; S.st.appendChild(kprobe);
  probe.textContent = 'Hg'; const smH = (parseFloat(getComputedStyle(probe).fontSize) || 40) * 1.08;
  const maxW = Wd - 2 * m - (mob ? 0 : Wd * 0.12);
  S.lys = lys; S.Hd = Hd; S.Wd = Wd; S.m = m; S.nav = nav; S.smH = smH; S.maxW = maxW;
  S.st8 = S.T.map((s) => {
    kprobe.textContent = s.key; const w100 = kprobe.getBoundingClientRect().width;
    // letter positions at 100px, so each letter can keep (or ease to) its own place during the change
    kprobe.innerHTML = [...s.key].map((c) => `<span>${c === ' ' ? '&nbsp;' : esc(c)}</span>`).join('');
    const lx = $$('span', kprobe).map((e) => e.offsetLeft / 100);
    const lines = faLines(s.pre || s.post, maxW, probe).length;
    const fit = v === '2' ? 1.1 : 1, cap = v === '3' ? 0.56 : mob ? 0.42 : 0.54;
    const room = Hd - nav - Hd * 0.15 - lines * smH - Hd * 0.04;
    const mid3 = Hd * (mob ? 0.52 : 0.5), room3 = s.pre ? (mid3 - (Hd * 0.15 + lines * smH + Hd * 0.03)) / 0.42 : 1e9;
    const F = Math.min((100 * (Wd - 2 * m) * fit) / w100, (Hd * cap) / 0.72, v === '3' ? room3 : room / 0.86);
    const lw = lx.map((x0, i) => (i + 1 < lx.length ? lx[i + 1] : w100 / 100) - x0);
    return { F, kw: (w100 * F) / 100, ink: inkLeft(s.key, `700 ${F}px "Host Grotesk"`), lines, lx, lw, mid: Hd * (mob ? 0.52 : 0.5) };
  });
  probe.remove(); kprobe.remove();
  const maxLines = Math.max(...S.st8.map((g) => g.lines));
  if (v === '2') {
    S.rows = S.T.map(() => []);
    S.T.forEach((s, k) => {
      const g = S.st8[k], right = k % 2 === 1, ly = lys[k];
      const sm = document.createElement('div'); sm.className = 'row s'; sm.style.cssText = `white-space:normal;width:${maxW}px;${right ? `left:auto;right:${m}px;text-align:right` : `left:${m}px`};` + (s.pre ? `top:${Hd * 0.15}px` : `bottom:${nav + 8}px`);
      sm.innerHTML = `<span class="sm">${esc(s.pre || s.post)}</span>`;
      const ke = document.createElement('div'); ke.className = 'row k'; ke.style.fontSize = g.F.toFixed(1) + 'px';
      ke.style.left = (right ? Wd - m - g.kw : m - g.ink).toFixed(1) + 'px'; ke.style.top = (s.pre ? Hd - nav - g.F * 0.86 : Hd * 0.14).toFixed(1) + 'px';
      ke.innerHTML = `<span class="key">${esc(s.key)}</span>`;
      ly.append(sm, ke); S.rows[k].push({ els: [sm] }, { els: [ke] });
    });
    return;
  }
  // 1 and 3: one composition that stays in place. The sentences change behind one fixed mask (out upwards, in from below);
  // the oversized word changes letter by letter (letters) or behind its own fixed mask (mask).
  const pre = !!S.T[0].pre;
  const smTop = pre ? Hd * 0.15 : Hd - nav - 8 - maxLines * smH;
  const maxF = Math.max(...S.st8.map((g) => g.F));
  S.layers = lys.map((ly) => {
    const sm = document.createElement('div'); sm.className = 'fmask'; sm.style.cssText = `position:absolute;left:${m}px;top:${smTop.toFixed(1)}px;width:${maxW}px;height:${(maxLines * smH + smH * 0.25).toFixed(1)}px;overflow:hidden`;
    const sents = S.T.map((s) => { const d = document.createElement('div'); d.className = 'sm'; d.style.cssText = 'position:absolute;left:0;top:0;width:100%;white-space:normal;line-height:1.04'; d.textContent = s.pre || s.post; sm.appendChild(d); return d; });
    ly.appendChild(sm);
    // word, mask mode: one fixed window, each statement's word slides through it
    const kw = document.createElement('div'); kw.className = 'fmask'; kw.style.cssText = 'position:absolute;left:0;right:0;overflow:hidden';
    const words = S.T.map((s, k) => { const g = S.st8[k]; const d = document.createElement('div'); d.className = 'key'; d.style.cssText = `position:absolute;white-space:nowrap;font-size:${g.F.toFixed(1)}px;left:${(m - g.ink).toFixed(1)}px;line-height:.8`; d.textContent = s.key; kw.appendChild(d); return d; });
    ly.appendChild(kw);
    // word, letters mode: one span per letter at a fixed baseline
    const kl = document.createElement('div'); kl.className = 'key'; kl.style.cssText = 'position:absolute;left:0;top:0;line-height:.8;white-space:nowrap';
    const nL = Math.max(...S.T.map((s) => s.key.length));
    const letters = Array.from({ length: nL }, () => { const sp = document.createElement('span'); sp.style.cssText = 'position:absolute;left:0;top:0'; kl.appendChild(sp); return sp; });
    ly.appendChild(kl);
    return { sents, kw, words, kl, letters };
  });
  S.maxF = maxF; S.pre = pre; S.last = '';
}
// the window the oversized word sits in, for a statement k (its baseline does not move)
function faKeyTop(S, k, F) { const v = S.v, g = S.st8[k]; return v === '3' ? g.mid - F * 0.42 : S.pre ? S.Hd - S.nav - F * 0.86 : S.Hd * 0.14; }
function updateFA(x) {
  // x: screens of scroll since the section filled the screen (negative while it rises over the hero)
  const S = faS; if (!S) return; const Wd = S.Wd, Hd = S.Hd, n = S.n, v = S.v, m = S.m;
  const R = faReel(x, n), k0 = Math.min(n - 1, Math.floor(R)), t = k0 >= n - 1 ? 0 : R - k0, k1 = Math.min(n - 1, k0 + 1);
  $('.cnt', S.st).textContent = `0${Math.min(n, Math.round(R) + 1)} / 0${n}`;
  let tone = 'dark';
  if (v === '2') {
    S.lys.forEach((ly, j) => {
      const c = j === 0 ? 1 : ease(seg01(x, j * FAL - FAT, j * FAL)), fromRight = j % 2 === 0;
      const X = (1 - c) * Wd;
      ly.style.clipPath = j === 0 ? '' : fromRight ? `inset(0 0 0 ${X.toFixed(1)}px)` : `inset(0 ${X.toFixed(1)}px 0 0)`;
      ly.style.visibility = c > 0 ? 'visible' : 'hidden';
      S.rows[j].forEach((r) => r.els.forEach((e) => (e.style.transform = `translate(${((fromRight ? 1 : -1) * (1 - c) * Wd * 0.22).toFixed(1)}px,0)`)));
      if (c > 0.5) tone = j % 2 ? 'dark' : 'light';
    });
    $('#fa').dataset.tone = tone; return;
  }
  const ga = S.st8[k0], gb = S.st8[k1];
  // sentences: the outgoing one leaves upwards and the incoming one rises from below, inside one fixed window
  const ts = ease(seg01(t, 0.0, 0.7)), hWin = (Math.max(ga.lines, gb.lines) + 0.3) * S.smH;
  const mode = opt.fx === 'M' ? 'M' : 'L';
  const tk = ease(seg01(t, 0.18, 1.0));                 // the word follows the sentence slightly later
  const F = lerp(ga.F, gb.F, tk), ink = lerp(ga.ink, gb.ink, tk), mid = lerp(ga.mid, gb.mid, tk);
  S.layers.forEach((L) => {
    L.sents.forEach((d, j) => { const y = j === k0 ? -ts * hWin : j === k1 && t > 0 ? (1 - ts) * hWin : j === k0 ? 0 : hWin * 2; d.style.transform = `translate(0,${y.toFixed(1)}px)`; });
    if (mode === 'M') {
      // the word window covers both words' boxes; each word moves through it on the same baseline line
      L.kl.style.display = 'none'; L.kw.style.display = 'block';
      const ta = faKeyTop(S, k0, ga.F), tb = faKeyTop(S, k1, gb.F), top = Math.min(ta, tb), bot = Math.max(ta + ga.F * 1.08, tb + gb.F * 1.08);
      L.kw.style.top = top.toFixed(1) + 'px'; L.kw.style.height = (bot - top).toFixed(1) + 'px';
      L.words.forEach((d, j) => {
        const g = S.st8[j], base = faKeyTop(S, j, g.F) - top, hh = bot - top;
        const y = j === k0 ? base - tk * hh : j === k1 && t > 0 ? base + (1 - tk) * hh : base + hh * 2;
        d.style.top = '0px'; d.style.transform = `translate(0,${y.toFixed(1)}px)`;
      });
    } else {
      // letters: each letter changes on its own, left to right, briefly passing through one or two other letters
      // of the same two words; letters keep their baseline and ease to their new positions
      L.kw.style.display = 'none'; L.kl.style.display = 'block';
      const A = S.T[k0].key, B = S.T[k1].key, N = Math.max(A.length, B.length), pool = (A + B).replace(/[^a-z]/gi, '') || 'x';
      L.kl.style.fontSize = F.toFixed(1) + 'px'; L.kl.style.left = (m - ink).toFixed(1) + 'px'; L.kl.style.top = faKeyTop(S, k0, F).toFixed(1) + 'px';
      // each letter owns a slot whose width eases from the old letter's width to the new one's,
      // so the letters never overlap and the word keeps its baseline and spacing as it changes
      let xc = 0;
      L.letters.forEach((sp, i) => {
        if (i >= N) { sp.textContent = ''; return; }
        const t0 = (i / Math.max(1, N - 1)) * 0.5, u = t <= 0 ? 0 : seg01(t, t0, t0 + 0.45);
        const ca = A[i] || '', cb = B[i] || '';
        let ch = u < 0.4 ? ca : u > 0.6 ? cb : (ca === cb ? ca : pool[Math.floor(hsh(i * 3.7 + Math.floor(u * 5)) * pool.length)]);
        if (ch === ' ') ch = '\u00a0';
        if (sp.textContent !== ch) sp.textContent = ch;
        sp.style.transform = `translate(${xc.toFixed(4)}em,0)`;
        xc += lerp(ga.lw[i] || 0, gb.lw[i] || 0, ease(u));
      });
    }
  });
  if (v === '1') tone = 'light';
  else {
    S.lys[1].style.clipPath = `inset(${mid.toFixed(1)}px 0 0 0)`;
    tone = mid < Hd - 36 ? 'light' : 'dark';
  }
  $('#fa').dataset.tone = tone;
}

/* ---------------- Second About: black floors drop from the top over the end of the work, then the line moves ---------------- */
const ABP = ['Five years.', 'Not a straight line.', 'A first draft.'];
const FLOORS = 6;
let abS = null;
function buildAB() {
  const st = $('#ab-stage'), v = opt.ab;
  st.innerHTML = Array.from({ length: FLOORS }, (_, i) => `<div class="fl" data-i="${i}"></div>`).join('') +
    '<div class="txt"><span class="lab">(Looking back)</span><span class="cnt">01 / 03</span>' +
    (v === 'A' ? `<div class="ln one" aria-hidden="true">${ABP.map((t) => `<span class="ph">${esc(t)}</span>`).join(' ')}</div>` : ABP.map((t, i) => `<div class="ln l${i}" aria-hidden="true">${esc(t)}</div>`).join('')) +
    '<div class="tick"><i></i></div></div>';
  $('.txt', st).appendChild($('#ab-para').content.cloneNode(true));
  abS = { v, st, para: maskWords($('.ab2 p', st)), link: $('.ab2 a', st) };
  measureAB();
}
function measureAB() {
  const S = abS; if (!S) return; const Wd = innerWidth, Hd = innerHeight, mob = Wd < 760, m = mob ? 16 : 24;
  S.Wd = Wd; S.Hd = Hd; S.m = m;
  $$('.fl', S.st).forEach((f, i) => { f.style.top = ((i * Hd) / FLOORS).toFixed(1) + 'px'; f.style.height = (Hd / FLOORS + 1).toFixed(1) + 'px'; });
  const ab2 = $('.ab2', S.st); ab2.style.bottom = (mob ? 104 : 112) + 'px';
  groupLines(S.para);
  const paraTop = Hd - (mob ? 104 : 112) - ab2.offsetHeight;
  const top0 = Hd * (mob ? 0.13 : 0.15), room = paraTop - 48 - top0;
  const lines = $$('.ln', S.st);
  if (S.v === 'A') {
    const el = lines[0]; el.style.fontSize = '100px';
    const phs = $$('.ph', el), wmax = Math.max(...phs.map((p) => p.getBoundingClientRect().width));
    const F = Math.min((100 * (Wd - 2 * m) * 0.98) / wmax, room / 0.95, Hd * 0.34);
    el.style.fontSize = F.toFixed(2) + 'px';
    S.ph = phs.map((p) => ({ l: p.offsetLeft, w: p.getBoundingClientRect().width })); S.h = el.offsetHeight; S.y = top0;
    S.tickY = top0 + S.h + 28;
  } else {
    const share = mob ? [0.62, 0.92, 0.8] : [0.46, 0.7, 0.58];
    S.L = lines.map((el, i) => { el.style.fontSize = '100px'; const F = (100 * Wd * share[i]) / el.getBoundingClientRect().width; el.style.fontSize = F.toFixed(2) + 'px'; return { el, w: el.getBoundingClientRect().width, h: el.offsetHeight }; });
    let tot = S.L.reduce((a, l) => a + l.h, 0); const k = Math.min(1, room / (tot * 1.06));
    if (k < 1) S.L.forEach((l) => { const F = parseFloat(l.el.style.fontSize) * k; l.el.style.fontSize = F.toFixed(2) + 'px'; l.w = l.el.getBoundingClientRect().width; l.h = l.el.offsetHeight; });
    let y = top0; const fx = [m, Wd - m - S.L[1].w, Math.min(Wd * 0.16, Wd - m - S.L[2].w)];
    S.L.forEach((l, i) => { l.y = y; y += l.h * 1.03; l.x = fx[i]; });
    // each line starts partly in the frame, on the side it comes from
    S.L[0].from = Wd * 0.55; S.L[1].from = -S.L[1].w * 0.55; S.L[2].from = Wd * 0.8;
    S.L.forEach((l, i) => { l.s = [0.42, 0.5, 0.62][i]; l.e = [0.92, 1.08, 1.24][i]; });
    S.tickY = y + 20;
  }
  $('.tick', S.st).style.top = S.tickY.toFixed(1) + 'px';
}
function updateAB(x) {
  // x: screens of scroll since the stage pinned (it pins while the last screen of the work is still in view)
  const S = abS; if (!S) return; const Wd = S.Wd, Hd = S.Hd, m = S.m;
  // the floors drop one after another from the top; the type is shown only where the black is continuous
  let cover = 0, full = true;
  $$('.fl', S.st).forEach((f, i) => {
    const c = ease(seg01(x, 0.08 + i * 0.05, 0.36 + i * 0.05));
    f.style.transform = `scaleY(${c.toFixed(4)})`; f.style.visibility = c > 0 ? 'visible' : 'hidden';
    if (full) { cover = ((i + c) * Hd) / FLOORS; if (c < 1) full = false; }
  });
  $('.txt', S.st).style.clipPath = `inset(0 0 ${Math.max(0, Hd - cover).toFixed(1)}px 0)`;
  $('#about2').dataset.tone = cover > Hd - 60 ? 'dark' : 'light';
  $('.tick i', S.st).style.transform = `scaleX(${seg01(x, 0.4, 1.6).toFixed(4)})`;
  let k = 0;
  if (S.v === 'A') {
    // first phrase in place as the floors arrive; it moves to the second, then the third settles on the left margin
    const xs = S.ph.map((q) => Wd / 2 - (q.l + q.w / 2)), x0 = m - S.ph[0].l, x2 = m - S.ph[2].l;
    const K = [[0, x0], [0.58, x0], [0.84, xs[1]], [1.0, xs[1]], [1.26, x2]];
    let X = x2; if (x <= 0) X = x0; else for (let i = 0; i < K.length - 1; i++) if (x >= K[i][0] && x <= K[i + 1][0]) { X = lerp(K[i][1], K[i + 1][1], ease((x - K[i][0]) / (K[i + 1][0] - K[i][0]))); break; }
    k = x < 0.7 ? 0 : x < 1.12 ? 1 : 2;
    $('.ln', S.st).style.transform = `translate(${X.toFixed(1)}px,${S.y.toFixed(1)}px)`;
  } else {
    let done = 0;
    S.L.forEach((l) => { const t = ease(seg01(x, l.s, l.e)); if (t >= 1) done++; l.el.style.transform = `translate(${lerp(l.from, l.x, t).toFixed(1)}px,${l.y.toFixed(1)}px)`; });
    k = Math.max(0, done - 1);
  }
  $('.cnt', S.st).textContent = `0${k + 1} / 03`;
  // the paragraph and the link join the composition line by line
  showLines(S.para, seg01(x, 1.18, 1.5));
  const lk = eOut(seg01(x, 1.38, 1.52)); S.link.style.transform = `translate(0,${((1 - lk) * 24).toFixed(1)}px)`; S.link.style.clipPath = `inset(0 0 ${((1 - lk) * 100).toFixed(1)}% 0)`;
}

/* ---------------- shared ---------------- */
function bindJumps(root = document) {
  $$('[data-jump]', root).forEach((a) => a.addEventListener('click', (e) => {
    const t = document.getElementById(a.dataset.jump); if (!t) return;
    e.preventDefault(); if (t.id === 'hero') scrollTo({ top: 0, behavior: REDUCED ? 'auto' : 'smooth' }); else t.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth' });
  }));
}
bindJumps($('#nav'));
$('#totop').addEventListener('click', () => scrollTo({ top: 0, behavior: REDUCED ? 'auto' : 'smooth' }));
const clock = $('#clock');
const tickClock = () => { try { clock.textContent = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Istanbul' }).format(new Date()); } catch (e) {} };
tickClock(); setInterval(tickClock, 20000);

/* ---------------- renderer ---------------- */
const canvas = $('#gl');
const mobileDevice = matchMedia('(max-width: 760px)').matches || matchMedia('(pointer: coarse)').matches;
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, mobileDevice ? 1 : 1.25));
bindInput(window);
const D = await (await fetch('data.json')).json(); loader(0.45);
try { await Promise.all([document.fonts.load('700 80px "Host Grotesk"'), document.fonts.load('900 80px "Big Shoulders"')]); } catch (e) {}
const atlas = await makeAtlas(); loader(0.7);
const grid = new Grid(renderer, atlas);
const hero = new HeroSource(D, renderer);
const footArt = new FooterSource();
let footTex = null, W = innerWidth, H = innerHeight, mobile = W < 760;

function drawFoot() {
  const pr = renderer.getPixelRatio(); const fr = $('#fst').getBoundingClientRect();
  footTex = footArt.draw(D, Math.round(fr.width * pr), Math.round(fr.height * pr), mobile, opt.ft);
}
function applyOpts() {
  buildWI(); buildAB(); buildFA();
  $('#foot').className = 'f-' + opt.ft; footFE = null; drawFoot(); optUI(); saveOpt();
}
function resize() {
  W = innerWidth; H = innerHeight; mobile = W < 760;
  renderer.setSize(W, H, false); grid.resize();
  hero.resize(W, H, renderer.getPixelRatio()); drawFoot(); measureFA(); measureWI(); measureAB(); groupLines(stQ); groupLines(stS);
}
addEventListener('resize', resize);
applyOpts(); resize();

/* ---------------- sound ---------------- */
const nav = $('#nav'), snd = $('#snd'), sndLbl = $('.lbl', snd), sndCv = $('canvas', snd), sg = sndCv.getContext('2d');
function sndLabel() {
  snd.setAttribute('aria-pressed', audio.on);
  sndLbl.textContent = audio.on ? (audio.mode === 'file' ? 'Says — Nils Frahm' : 'Test rhythm') : audio.mode === 'file' ? 'Paused — Says' : 'Click for sound';
}
snd.addEventListener('click', async () => {
  try { if (audio.on) await audio.pause(); else if (audio.paused) await audio.resume(); else if (audio.mode === 'off') await audio.startSynth(); } catch (e) {}
  sndLabel();
});
function drawPlayer() {
  const w = sndCv.width, h = sndCv.height, n = 8, cw = w / n;
  sg.clearRect(0, 0, w, h);
  const ink = nav.classList.contains('light') ? '#0b0b0b' : '#fff';
  sg.fillStyle = ink; sg.strokeStyle = ink; sg.lineWidth = 2;
  const b = audio.bands(n);
  sg.font = '600 20px "Geist Mono", monospace'; sg.textAlign = 'center'; sg.textBaseline = 'middle';
  for (let i = 0; i < n; i++) {
    const v = audio.on ? b[i] : 0, x = i * cw + cw / 2, y = h / 2, s = cw * 0.72;
    if (!audio.on || v < 0.22) sg.fillText((i * 5) % 3 ? '1' : '0', x, y + 1);
    else if (v < 0.45) sg.strokeRect(x - s / 2 + 1, y - s / 2 + 1, s - 2, s - 2);
    else if (v < 0.68) sg.fillRect(x - s * 0.35, y - s * 0.35, s * 0.7, s * 0.7);
    else sg.fillRect(x - s / 2, y - s / 2, s, s);
  }
}

/* footer: each link puts the artwork into one state with one precise displacement */
const FX = [{ s: 0, d: 1, a: 1 }, { s: 1, d: 2, a: 1 }, { s: 2, d: 3, a: 0 }, { s: 3, d: 0, a: 0 }];
let fx = null, fxMix = 0, lastFx = FX[0];
$$('#foot [data-fx]').forEach((a) => {
  const on = () => (fx = FX[+a.dataset.fx]), off = () => (fx = null);
  a.addEventListener('pointerenter', on); a.addEventListener('focus', on); a.addEventListener('pointerleave', off); a.addEventListener('blur', off);
});

/* typing: optional, hero only, never over fields or shortcuts, silent while sound is off */
const SCALE = [0, 3, 5, 7, 10, 12, 15, 17, 19, 22];
addEventListener('keydown', (e) => {
  if (e.defaultPrevented || e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
  const tg = e.target; if (tg && (tg.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName))) return;
  if (!/^[a-zA-Z]$/.test(e.key) || $('#fa').getBoundingClientRect().top < H * 0.5) return;
  hero.spawn(e.key.toUpperCase());
  if (audio.on) audio.note(SCALE[(e.key.toLowerCase().charCodeAt(0) - 97) % SCALE.length] - 5, 0.8);
});

/* ---------------- footer entrance ----------------
   F: 0 when the footer's top meets the bottom of the screen, 1 when it covers the screen, 1.7 at the end of the page.
   0 → 1: the black footer rises over the held Second About. 0.5 → 1.6: a scanline travels down; the artwork
   builds above it from fine binary characters, and each contact line is wiped in left to right as the line passes it. */
const footF = () => (H - secs.footSec.getBoundingClientRect().top) / H;
// appear: binary characters fill the footer while it rises; wave: the diagonal build crosses once it covers the screen
const footAppear = (F) => (REDUCED ? 1 : seg01(F, 0.12, 1.0));
const footWave = (F) => (REDUCED ? 2 : lerp(-0.1, 1.45, seg01(F, 0.92, 1.85)));
const footEls = () => $$('#foot .fl > *, #foot .meta > *, #foot .lbl');
var footFE = null;
function updateFootDOM(F) {
  // the Second About is hidden below the footer's rising edge, so the footer's artwork (drawn behind) shows through
  const top = H * (1 - F);
  $('#ab-stage').style.clipPath = F > 0 ? `inset(0 0 ${clamp(H - top, 0, H).toFixed(1)}px 0)` : '';
  if (F <= 0) return;
  footFE = footFE || footEls();
  // each contact line is wiped in from the left as the front of the wave passes it
  const wv = footWave(F), done = wv >= 1.45;
  footFE.forEach((el) => {
    const b = el.getBoundingClientRect(); const xn = b.left / W * 0.82 + (b.top - top) / H * 0.18, xe = b.right / W * 0.82 + (b.top - top) / H * 0.18;
    const w = done ? 1 : clamp((wv - xn) / Math.max(0.02, xe - xn), 0, 1);
    el.style.clipPath = w >= 1 ? '' : `inset(0 ${((1 - w) * 100).toFixed(2)}% 0 0)`;
  });
}

/* ---------------- frame ---------------- */
const secs = { hero: $('#hero'), fa: $('#fa'), foot: $('#fst'), footSec: $('#foot'), work: $('#work'), wi: $('#wi'), ab: $('#ab-run'), st: $('#st') };
const tones = $$('[data-tone]');
let last = performance.now(), kick = 0, kickN = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now; const t = now / 1000;
  tickInput(dt); audio.tick(dt);
  if (audio.has('kick')) { kick = 1; kickN++; }
  kick = damp(kick, 0, 9, dt);
  const I = input, u = grid.u, pr = grid.pr;
  u.uTime.value = t; u.uLow.value = audio.low; u.uMid.value = audio.mid; u.uHigh.value = audio.high;
  u.uKick.value = kick; u.uKickN.value = kickN; u.uReduced.value = REDUCED ? 1 : 0; u.uSoft.value = 1;
  u.uCell.value = (mobile ? 9 : 12) * pr;

  // First About (DOM only): x counts screens from the moment it fills the screen, negative while it arrives
  const fr0 = secs.fa.getBoundingClientRect();
  if (fr0.top < H && fr0.bottom > 0) updateFA(-fr0.top / H);

  // nav tone follows the section under it
  const ny = H - 36; let tone = 'dark';
  for (const s of tones) { const r = s.getBoundingClientRect(); if (r.top <= ny && r.bottom >= ny) tone = s.dataset.tone; }
  nav.classList.toggle('light', tone === 'light');
  drawPlayer();

  // the grid draws only the hero or the footer, whichever is on screen
  const hr = secs.hero.getBoundingClientRect(), fr = secs.foot.getBoundingClientRect();
  let src = null, rect = null;
  u.uScanOn.value = 0; u.uStage.value = -1; u.uDim.value = 0; u.uBoost.value = 0; u.uLead.value = 0; u.uForce.value = -1; u.uDispMode.value = 0; u.uLensOn.value = 1;
  const faTop = secs.fa.getBoundingClientRect().top;
  secs.hero.style.visibility = faTop > 0 ? 'visible' : 'hidden';
  if (faTop > 0) {
    // the hero stays in place (sticky) while the First About rises over it as one surface
    const p = clamp(1 - faTop / H, 0, 1);
    hero.update(dt, I, (I.inside || I.idle < 2) && p < 0.4);
    src = hero.render(); rect = hr;
    u.uBoost.value = p * 1.4;
  } else if (fr.top < H && fr.bottom > 0) {
    src = footTex; rect = fr;
    fxMix = clamp(fxMix + (fx ? dt : -dt) / 0.24, 0, 1);
    if (fx || fxMix > 0) { const f = fx || lastFx; lastFx = f; u.uForce.value = f.s; u.uForceMix.value = fxMix; u.uDispMode.value = fxMix > 0.5 ? f.d : 0; u.uDispAmt.value = f.a; }
    const F = footF(), wv = footWave(F); u.uScanOn.value = wv < 1.45 ? 1 : 0; u.uScan.value = footAppear(F); u.uWave.value = wv;
  }
  if (src) { grid.pointer(I, dt); grid.stepTrail(); grid.draw(src, rect); }

  // philosophy, work introduction and second about: all pinned and driven by scroll
  const sr = secs.st.getBoundingClientRect();
  if (sr.top < H && sr.bottom > 0) updateST((H - sr.top) / H);
  const wr = secs.wi.getBoundingClientRect();
  if (wr.top < H && wr.bottom > 0) updateWI(-wr.top / H, (H - wr.top) / H);
  const ar = secs.ab.getBoundingClientRect();
  if (ar.top < H && ar.bottom > 0) updateAB(-ar.top / H);
  updateFootDOM(footF());
  if (I.inside && pv.classList.contains('on')) place(I.px, I.py);
  requestAnimationFrame(frame);
}

const minT = REDUCED ? 0 : 900;
loader(1);
setTimeout(() => $('#loader').classList.add('done'), Math.max(0, minT - (performance.now() - t0)));
requestAnimationFrame(frame);
window.__r14 = { audio, input, grid, hero, opt, applyOpts };
