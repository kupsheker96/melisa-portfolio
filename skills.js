/* Skills — three approaches, each in an Architectural ('a') and an Immersive ('b') version.
   Grouping: every skill and program from the CV, gathered by the kind of work it serves (a proposal, easy to regroup).
   mountSkills(el, 'S1' | 'S2' | 'S3', 'a' | 'b') returns frame(vh). */
import { $, $$, clamp, seg, ease, REDUCED, esc } from './ab.js';

export const GROUPS = [
  { name: 'Research & structure', skills: ['User Research & Analysis', 'Information Architecture & Wireframing', 'Storyboards'], tools: ['Figma', 'MS Office'] },
  { name: 'Visual & brand', skills: ['Visual Design & Branding', 'Sketching'], tools: ['Illustrator', 'Photoshop', 'Indesign', 'Capcut'] },
  { name: 'Product & 3D', skills: ['3D Modeling & Rendering'], tools: ['Rhinoceros', 'Keyshot'] },
];
export const LANGS = [['Turkish', 'Native'], ['English', 'Advanced Fluent'], ['German', 'Beginner']];
export const SKILL_OPTIONS = [['S1', 'Editorial index'], ['S2', 'Modular grid'], ['S3', 'Typographic sequence'], ['S4', 'Index + sequence']];

const li = (a) => a.map((s) => `<li>${esc(s)}</li>`).join('');
const into = (el, vh, a, b) => { const r = el.getBoundingClientRect(); return REDUCED ? 1 : ease(seg((vh - r.top) / vh, a, b)); };

export function mountSkills(el, v, mode) {
  el.className = `skills sk-${v} sk-${mode}`;
  if (v === 'S1') {
    /* S1 · editorial index: one row per kind of work — what it is, the skills, the software — then languages */
    el.innerHTML = `<div class="ix-h mono" aria-hidden="true"><span>No.</span><span>Kind of work</span><span>Skills</span><span>Software</span></div>
      <ol class="ix">${GROUPS.map((g, i) => `<li class="ix-r"><span class="n mono">0${i + 1}</span><h3>${g.name}</h3><ul class="s">${li(g.skills)}</ul><ul class="t mono">${li(g.tools)}</ul></li>`).join('')}
      <li class="ix-r lang"><span class="n mono">04</span><h3>Languages</h3><ul class="s">${LANGS.map(([l, v]) => `<li>${l} <span class="mono">${v}</span></li>`).join('')}</ul><span></span></li></ol>`;
    const rows = $$('.ix-r', el);
    return (vh) => rows.forEach((r) => r.style.setProperty('--o', into(r, vh, 0.02, 0.32).toFixed(4)));
  }
  if (v === 'S2') {
    /* S2 · modular grid: each kind of work is one band of modules — a solid head module, a module per skill, a smaller one per program */
    el.innerHTML = `<div class="mg">${GROUPS.map((g, i) => `<section class="mb" aria-label="${g.name}">
        <div class="m head"><span class="mono">0${i + 1}</span><h3>${g.name}</h3></div>
        <div class="row rs" style="--c:${g.skills.length}">${g.skills.map((s) => `<div class="m sk"><span class="mono">Skill</span><b>${esc(s)}</b></div>`).join('')}</div>
        <div class="row rt" style="--c:${g.tools.length}">${g.tools.map((s) => `<div class="m tl"><span class="mono">Software</span><b>${esc(s)}</b></div>`).join('')}</div>
      </section>`).join('')}
      <section class="mb lang" aria-label="Languages"><div class="m head"><span class="mono">04</span><h3>Languages</h3></div>
        <div class="row rs" style="--c:3">${LANGS.map(([l, v]) => `<div class="m sk"><span class="mono">${v}</span><b>${l}</b></div>`).join('')}</div></section></div>`;
    const ms = $$('.m', el);
    return (vh) => ms.forEach((m, i) => m.style.setProperty('--o', into(m, vh, 0.02 + (i % 4) * 0.025, 0.24 + (i % 4) * 0.025).toFixed(4)));
  }
  if (v === 'S4') {
    /* S4 · B1's hierarchy with B3's motion, at B1's length: the centred index blocks stay in the page's normal flow;
       as each block enters, its name opens through a straight mask, its skills rise line by line, then its software opens from the centre */
    el.innerHTML = `<ol class="ix">${GROUPS.map((g, i) => `<li class="ix-r"><span class="n mono">0${i + 1}</span><h3><span>${g.name}</span></h3><ul class="s">${g.skills.map((x) => `<li><span>${esc(x)}</span></li>`).join('')}</ul><ul class="t mono">${li(g.tools)}</ul></li>`).join('')}
      <li class="ix-r lang"><span class="n mono">04</span><h3><span>Languages</span></h3><ul class="s">${LANGS.map(([l, v]) => `<li><span>${l} <span class="mono">${v}</span></span></li>`).join('')}</ul></li></ol>`;
    const rows = $$('.ix-r', el).map((r) => ({ r, h: $('h3 > span', r), ls: $$('.s > li > span', r), t: $('.t', r) }));
    return (vh) => rows.forEach(({ r, h, ls, t }) => {
      const b = r.getBoundingClientRect(); if (b.bottom < -50 || b.top > vh + 50) return;
      const k = REDUCED ? 1 : clamp((vh - b.top) / (vh * 0.75), 0, 1);
      h.style.setProperty('--o', ease(seg(k, 0, 0.35)).toFixed(4));
      ls.forEach((l, j) => l.style.setProperty('--o', ease(seg(k, 0.18 + j * 0.1, 0.42 + j * 0.1)).toFixed(4)));
      if (t) t.style.setProperty('--o', ease(seg(k, 0.5, 0.8)).toFixed(4));
    });
  }
  /* S3 · typographic sequence: held by the scroll, one kind of work fills the screen at a time;
     its skills arrive line by line behind straight masks, its software beneath; then the next takes its place */
  const all = [...GROUPS.map((g, i) => ({ n: `0${i + 1}`, name: g.name, lines: g.skills, sub: g.tools })), { n: '04', name: 'Languages', lines: LANGS.map(([l, v]) => `${l} <span class="mono">${v}</span>`), sub: [], raw: true }];
  el.innerHTML = `<div class="sq" style="--n:${all.length}"><div class="sq-stage">${all.map((g, i) => `<section class="sg" data-i="${i}" aria-label="${g.name}">
      <div class="gh"><span class="mono">${g.n} / 04</span><h3>${g.name}</h3></div>
      <ul class="gl">${g.lines.map((l) => `<li><span>${g.raw ? l : esc(l)}</span></li>`).join('')}</ul>
      ${g.sub.length ? `<ul class="gs mono">${li(g.sub)}</ul>` : ''}</section>`).join('')}</div></div>`;
  const sq = $('.sq', el), sgs = $$('.sg', el);
  return (vh) => {
    if (REDUCED) { sgs.forEach((s) => s.classList.add('on')); return; }
    const r = sq.getBoundingClientRect(); if (r.bottom < 0 || r.top > vh) return;
    const t = clamp(-r.top / (r.height - vh), 0, 0.9999), f = t * all.length, cur = Math.floor(f), k = f - cur;
    sgs.forEach((s, i) => {
      const on = i === cur; s.classList.toggle('on', on);
      // in: the title's mask opens, then each line; out: the whole group is masked away upwards
      const inK = on ? (i === 0 ? ease(seg(k, 0, 0.3)) : ease(seg(k, 0, 0.12))) : i < cur ? 1 : 0, outK = on ? ease(seg(k, 0.9, 1)) * (i < all.length - 1 ? 1 : 0) : i < cur ? 1 : 0;
      s.style.setProperty('--in', inK.toFixed(4)); s.style.setProperty('--out', outK.toFixed(4));
      $$('.gl li', s).forEach((l, j) => l.style.setProperty('--o', on ? ease(seg(k, 0.08 + j * 0.09, 0.28 + j * 0.09)).toFixed(4) : i < cur ? 1 : 0));
      const gs = $('.gs', s); if (gs) gs.style.setProperty('--o', on ? ease(seg(k, 0.35, 0.55)).toFixed(4) : i < cur ? 1 : 0);
    });
  };
}
