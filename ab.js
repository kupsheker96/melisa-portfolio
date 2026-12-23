/* About / CV explorations — shared parts.
   Facts come only from the existing About / CV page (V2) and cv.json; nothing here is new information.
   Statements already on the homepage (how / why, "the last five years…") are left out. */

export const CV_PDF = null; // no PDF supplied yet — the Download CV action shows as "to come" until one is added

export const PROFILE = {
  name: 'Melisa Ergani',
  place: 'Çankaya / Ankara',
  lead: 'I bring psychology-informed user research into UI/UX and visual design, from interviews and surveys to interfaces, brand identities and printed materials.',
  method: 'Most of my work starts with interviews and surveys, and ends when the interface stops needing an explanation.',
  since: 'Freelancing since 2022',
};

// [no, title, org, dates, description, start, end, tags]
export const ROLES = [
  ['01', 'Freelance Designer', 'Freelance', '’22 – Now', 'UI/UX, branding and print for independent clients.', 2022.0, 2026.95],
  ['02', 'Visual Designer', 'ADL Kurumsal Hizmetler', '’25 December – ’26 November', 'Designing digital interfaces and contributing to UX research, alongside branding projects and printed and social media materials.', 2025.92, 2026.85,
    ['Visual Design', 'UI/UX Design', 'User Research', 'UX Research', 'Branding & Visual Identity', 'Digital Design', 'Print Design', 'Social Media Design', 'User-Centered Design']],
  ['03', 'Art Director', 'Jobs Studio', '’25 March – ’25 December', 'Social Media, Packaging Design, Printed Materials.', 2025.17, 2025.92],
  ['04', 'Graphic Designer', 'Grafikir', '’24 October – ’25 March', 'Social Media, Packaging Design, Printed Materials.', 2024.75, 2025.17],
  ['05', 'Graphic Designer', 'Hub Gym', '’23 October – ’24 June', 'Social Media, Packaging Design, Printed Materials.', 2023.75, 2024.42],
  ['06', 'Graphic Designer', 'Brandplan Agency', '’23 June – ’23 September', 'Social Media, Video Editing, Packaging Design, Printed Materials.', 2023.42, 2023.67],
  ['07', 'Freelance Industrial Designer', 'Utarit', '’22 December – ’23 March', '3D modeling, Prototyping, Product Design.', 2022.92, 2023.17],
  ['08', 'Internship', 'UTRLAB', '’21 June – ’21 August', 'User Experience Research', 2021.42, 2021.58],
  ['09', 'Internship', 'Tepe Home', '’21 August – ’21 September', 'Furniture Production Analysis', 2021.58, 2021.67],
].map(([no, title, org, dates, desc, a, b, tags]) => ({ no, title, org, dates, desc, a, b, tags: tags || null }));

export const EDU = [
  { school: 'TED University', dates: '’18 – ’22', lines: ['Industrial Design — Bachelor’s Degree (English)', 'Psychology — Secondary Field (English)'] },
  { school: 'Matfen High School', dates: '’18', lines: [] },
];
export const SKILLS = {
  design: ['User Research & Analysis', 'Information Architecture & Wireframing', '3D Modeling & Rendering', 'Visual Design & Branding', 'Sketching', 'Storyboards'],
  software: ['Rhinoceros', 'Keyshot', 'Illustrator', 'Photoshop', 'Indesign', 'Capcut', 'Figma', 'MS Office'],
  languages: [['Turkish', 'Native'], ['English', 'Advanced Fluent'], ['German', 'Beginner']],
};
export const CONTACT = [
  ['Mail', 'melisaergani@gmail.com', 'mailto:melisaergani@gmail.com'],
  ['LinkedIn', 'linkedin.com/in/melisa-ergani', 'https://linkedin.com/in/melisa-ergani'],
  ['Behance', 'behance.net/melisaergani', 'https://www.behance.net/melisaergani'],
];
export const YEARS = [2021, 2022, 2023, 2024, 2025, 2026];

/* ---------- small helpers ---------- */
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const seg = (x, a, b) => clamp((x - a) / (b - a), 0, 1);
export const lerp = (a, b, t) => a + (b - a) * t;
export const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const eOut = (t) => 1 - Math.pow(1 - t, 3);
export const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
export const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

export function dlAction(cls = '') {
  return CV_PDF
    ? `<a class="dl ${cls}" href="${CV_PDF}" download>Download CV <span class="mono">PDF ↓</span></a>`
    : `<span class="dl off ${cls}" title="Add the CV PDF and this becomes the download">Download CV <span class="mono">PDF · to come</span></span>`;
}

/* ---------- the lettering: Melisa's own SVGs, drawn on a canvas ---------- */
let LET = null;
export async function lettering() {
  if (LET) return LET;
  const L = await (await fetch('lettering.json')).json();
  Object.values(L).forEach((v) => { v.p = v.d.map((d) => new Path2D(d)); const [x0, y0, x1, y1] = v.bb; v.w = x1 - x0; v.h = y1 - y0; });
  return (LET = L);
}

/* A canvas that fills its parent at device resolution */
export function canvasIn(el) {
  const cv = document.createElement('canvas'); cv.setAttribute('aria-hidden', 'true');
  el.appendChild(cv); const g = cv.getContext('2d');
  const S = { cv, g, w: 0, h: 0, pr: 1 };
  S.size = () => {
    const r = el.getBoundingClientRect(); S.pr = Math.min(devicePixelRatio || 1, 2);
    S.w = r.width; S.h = r.height; cv.width = Math.round(r.width * S.pr); cv.height = Math.round(r.height * S.pr);
    cv.style.width = r.width + 'px'; cv.style.height = r.height + 'px';
  };
  S.size(); return S;
}

/* Fit a lettering into a box: returns the transform (scale, offset) in CSS px */
export function fit(G, box, align = 'center') {
  const s = Math.min(box.w / G.w, box.h / G.h);
  const x = box.x + (align === 'left' ? 0 : (box.w - G.w * s) / 2) - G.bb[0] * s;
  const y = box.y + (box.h - G.h * s) / 2 - G.bb[1] * s;
  return { s, x, y, x0: x + G.bb[0] * s, y0: y + G.bb[1] * s, w: G.w * s, h: G.h * s };
}

/* Draw a lettering with any of: slicing (bands shifted sideways), extrusion (layers stepping back), outline. */
export function drawLetters(S, G, T, o = {}) {
  const { g, pr } = S;
  const ink = o.ink || '#000', bg = o.bg || '#fff';
  const paint = (dx, dy, mode) => {
    g.save(); g.translate(T.x + dx, T.y + dy); g.scale(T.s, T.s);
    if (mode === 'fill') { g.fillStyle = ink; G.p.forEach((p) => g.fill(p)); }
    else if (mode === 'hollow') { g.fillStyle = bg; G.p.forEach((p) => g.fill(p)); g.lineWidth = (o.line || 1) / T.s; g.strokeStyle = ink; G.p.forEach((p) => g.stroke(p)); }
    else { g.lineWidth = (o.line || 1) / T.s; g.strokeStyle = ink; G.p.forEach((p) => g.stroke(p)); }
    g.restore();
  };
  g.save(); g.scale(pr, pr);
  const bands = o.bands || 1, bh = T.h / bands;
  for (let i = 0; i < bands; i++) {
    const off = o.offsets ? o.offsets[i] || 0 : 0, offY = o.offsetsY ? o.offsetsY[i] || 0 : 0;
    g.save();
    if (bands > 1) { g.beginPath(); g.rect(-1e4, T.y0 + i * bh + offY - 0.5, 3e4, bh + 1); g.clip(); }
    const dep = o.depth || 0, dir = o.dir || [0.6, -0.8];
    for (let k = dep; k >= 1; k--) paint(off + dir[0] * k * (o.step || 2), offY + dir[1] * k * (o.step || 2), o.extrudeMode || 'hollow');
    paint(off, offY, o.mode || 'fill');
    g.restore();
  }
  g.restore();
}

/* Construction lines: the lettering's own bounding lines, extended across the frame, drawn in with t (0..1) */
export function construction(S, T, t, o = {}) {
  const { g, pr, w, h } = S; if (t <= 0) return;
  g.save(); g.scale(pr, pr); g.strokeStyle = o.ink || '#000'; g.globalAlpha = o.alpha ?? 0.35; g.lineWidth = 1;
  const xs = [T.x0, T.x0 + T.w], ys = [T.y0, T.y0 + T.h * 0.5, T.y0 + T.h];
  ys.forEach((y, i) => { const k = ease(seg(t, i * 0.12, 0.6 + i * 0.12)); g.beginPath(); g.moveTo(0, y); g.lineTo(w * k, y); g.stroke(); });
  xs.forEach((x, i) => { const k = ease(seg(t, 0.2 + i * 0.1, 0.8 + i * 0.1)); g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h * k); g.stroke(); });
  if (o.diag) { const k = ease(seg(t, 0.4, 1)); g.beginPath(); g.moveTo(T.x0, T.y0 + T.h); g.lineTo(T.x0 + T.w * k, T.y0 + T.h - T.h * k); g.stroke(); }
  g.restore();
}

/* ---------- the experience list: every role opens to its description (and tags) ---------- */
export function roleList(el, opts = {}) {
  el.innerHTML = ROLES.map((r, i) => `
  <li class="role" data-i="${i}" style="--a:${(r.a - 2021) / 6};--b:${(r.b - 2021) / 6}">
    <button class="rh" aria-expanded="false" aria-controls="rd-${opts.id || 'x'}-${i}" id="rb-${opts.id || 'x'}-${i}">
      <span class="no mono">${r.no}</span><span class="tt">${esc(r.title)}</span><span class="org">${esc(r.org)}</span><span class="dt mono">${r.dates}</span><span class="pm" aria-hidden="true"></span>
    </button>
    <div class="rd" id="rd-${opts.id || 'x'}-${i}" role="region" aria-labelledby="rb-${opts.id || 'x'}-${i}"><div class="in">
      <p>${esc(r.desc)}</p>${r.tags ? `<ul class="tags">${r.tags.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}
    </div></div>
  </li>`).join('');
  const items = $$('.role', el);
  const set = (li, on) => { li.classList.toggle('open', on); $('.rh', li).setAttribute('aria-expanded', on); opts.onToggle && opts.onToggle(+li.dataset.i, on); };
  items.forEach((li) => $('.rh', li).addEventListener('click', () => { const on = !li.classList.contains('open'); if (opts.single) items.forEach((o) => o !== li && set(o, false)); set(li, on); }));
  return { items, open: (i, on = true) => set(items[i], on) };
}

/* ---------- gates: a full-screen cover between major sections, driven by the scroll ----------
   <div class="gate" data-shape="..."></div> sits over the last screen of a section (margin-top:-100vh);
   its sticky layer is drawn by the page's own shape function with p 0..1. */
export function gates(draw) {
  const list = $$('.gate').map((el) => { const st = document.createElement('div'); st.className = 'gst'; el.appendChild(st); const S = canvasIn(st); return { el, st, S, p: -1 }; });
  const resize = () => list.forEach((G) => { G.S.size(); G.p = -1; });
  addEventListener('resize', resize);
  return (vh) => list.forEach((G) => {
    const r = G.el.getBoundingClientRect(); if (r.bottom < 0 || r.top > vh) return;
    const p = REDUCED ? (r.top < vh / 2 ? 1 : 0) : clamp(-r.top / (r.height - vh), 0, 1);
    if (Math.abs(p - G.p) < 0.0005) return; G.p = p;
    const { g, cv } = G.S; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height);
    draw(G, p);
  });
}

