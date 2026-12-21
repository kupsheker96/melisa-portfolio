/* The four hero studies, shared by the hero lab and the refined About / CV page.
   Each draws one of Melisa's lettering SVGs on a canvas; the music moves only the artwork. */
import { clamp, seg, lerp, ease, eOut, damp, REDUCED, fit, drawLetters, construction } from './ab.js';

const wide = (w, h) => (w < 760 ? { x: 16, y: h * 0.3, w: w - 32, h: h * 0.3 } : { x: w * 0.06, y: h * 0.18, w: w * 0.88, h: h * 0.5 });

export const HEROES = [
  { id: 'H1', name: 'Slice', key: '02', dark: true, box: wide,
    /* vertical strips; the pointer lifts the strips near it; each strip has its own band of the music */
    draw({ S, G, T, t, dt, ptr, audio, st }) {
      const { g, pr } = S, n = S.w < 760 ? 14 : 24, sw = T.w / n, b = audio.bands(n);
      st.sm = (st.sm || new Array(24).fill(0)).map((v, i) => damp(v, b[i] || 0, 10, dt));
      const en = REDUCED ? 1 : seg(t, 0, 1.6);
      for (let i = 0; i < n; i++) {
        const x0 = T.x0 + i * sw, cx = x0 + sw / 2;
        const near = ptr.in ? Math.exp(-Math.pow((ptr.lx - cx) / (S.w * 0.08), 2)) : 0;
        const dy = -near * T.h * 0.22 + (i % 2 ? 1 : -1) * st.sm[i] * T.h * 0.35 + (1 - eOut(seg(en, i * 0.02, 0.5 + i * 0.02))) * (i % 2 ? 1 : -1) * S.h;
        g.save(); g.scale(pr, pr); g.beginPath(); g.rect(x0, -1e4, sw + 0.6, 3e4); g.clip(); g.scale(1 / pr, 1 / pr);
        drawLetters(S, G, T, { offsetsY: [dy], ink: '#fff' }); g.restore();
        g.save(); g.scale(pr, pr); g.strokeStyle = '#fff'; g.globalAlpha = 0.14; g.beginPath(); g.moveTo(x0, 0); g.lineTo(x0, S.h); g.stroke(); g.restore();
      }
    } },
  { id: 'H2', name: 'Perspective', key: '03', dark: false, box: wide, persp: true,
    /* a plane you turn with the pointer, over a floor grid; drafting echoes open with the mids */
    draw({ S, G, T, t, ptr, audio }) {
      const { g, pr } = S; const echo = lerp(3, 26, audio.mid);
      g.save(); g.scale(pr, pr); g.strokeStyle = '#000'; g.globalAlpha = 0.12; const vy = S.h * 0.08, vx = S.w / 2;
      for (let i = -12; i <= 12; i++) { g.beginPath(); g.moveTo(vx, vy); g.lineTo(vx + i * S.w * 0.12, S.h); g.stroke(); }
      for (let k = 1; k < 14; k++) { const y = vy + (S.h - vy) * Math.pow(k / 14, 2); g.beginPath(); g.moveTo(0, y); g.lineTo(S.w, y); g.stroke(); }
      g.restore();
      [-2, -1, 1, 2].forEach((k) => drawLetters(S, G, T, { offsetsY: [k * echo], mode: 'stroke', ink: '#000', line: 0.6 }));
      drawLetters(S, G, T, { ink: '#000' });
      const rx = lerp(52, 18, REDUCED ? 1 : ease(seg(t, 0, 2))) + ptr.y * 14, rz = ptr.x * 12;
      S.cv.style.transform = REDUCED ? '' : `rotateX(${rx.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg) rotateY(${(ptr.x * 10).toFixed(2)}deg)`;
    } },
  { id: 'H3', name: 'Dimension', key: '05', dark: true,
    box: (w, h) => (w < 760 ? { x: 24, y: h * 0.28, w: w - 48, h: h * 0.3 } : { x: w * 0.14, y: h * 0.2, w: w * 0.72, h: h * 0.5 }),
    /* extruded in thin outlines. The cursor is a light: every letter's depth falls away from it,
       the letter nearest the cursor lifts towards it and deepens; the kick pushes all of them back for a moment */
    draw({ S, G, T, t, dt, ptr, audio, st }) {
      const { g, pr } = S;
      st.low = damp(st.low || 0, audio.low, 8, dt); if (audio.has && audio.has('kick')) st.kick = 1; st.kick = damp(st.kick || 0, 0, 5, dt);
      const grow = REDUCED ? 1 : ease(seg(t, 0.1, 1.6));
      st.near = st.near || G.p.map(() => 0);
      const lx = ptr.in ? ptr.lx : S.w * 0.5, ly = ptr.in ? ptr.ly : -S.h * 0.4;
      const order = G.p.map((_, i) => i);
      const info = order.map((i) => {
        const b = G.pb[i], cx = T.x + ((b[0] + b[2]) / 2) * T.s, cy = T.y + ((b[1] + b[3]) / 2) * T.s;
        const d = Math.hypot(lx - cx, ly - cy) / Math.hypot(S.w, S.h);
        st.near[i] = damp(st.near[i], ptr.in ? Math.exp(-Math.pow(d / 0.18, 2)) : 0, 7, dt);
        const ang = Math.atan2(cy - ly, cx - lx);       // depth points away from the cursor
        return { i, cx, cy, ang, n: st.near[i] };
      });
      const step = Math.max(1.4, T.s * 10);
      // one depth per letter; layers are drawn back to front across all letters so no letter's side covers another's face
      const L2 = info.map(({ i, ang, n }) => ({ i, depth: Math.round(grow * (22 + n * 18) + st.kick * 14 + st.low * 10), dx: Math.cos(ang) * 0.9 * step, dy: Math.sin(ang) * 0.9 * step, ox: -Math.cos(ang) * n * 10, oy: -Math.sin(ang) * n * 10 }));
      const maxD = Math.max(...L2.map((l) => l.depth));
      const paint = (l, k, front) => {
        g.save(); g.translate(T.x + l.ox + l.dx * k, T.y + l.oy + l.dy * k); g.scale(T.s, T.s);
        if (front) { g.fillStyle = '#fff'; g.fill(G.p[l.i]); }
        else { g.fillStyle = '#000'; g.fill(G.p[l.i]); g.lineWidth = 0.8 / T.s; g.strokeStyle = '#fff'; g.stroke(G.p[l.i]); }
        g.restore();
      };
      g.save(); g.scale(pr, pr);
      for (let k = maxD; k >= 1; k--) L2.forEach((l) => k <= l.depth && paint(l, k, false));
      L2.forEach((l) => paint(l, 0, true));
      g.restore();
      // the cursor's own guide: a hairline cross, so the light source reads as a point in the drawing
      if (ptr.in) { g.save(); g.scale(pr, pr); g.strokeStyle = '#fff'; g.globalAlpha = 0.25; g.beginPath(); g.moveTo(lx - 14, ly); g.lineTo(lx + 14, ly); g.moveTo(lx, ly - 14); g.lineTo(lx, ly + 14); g.stroke(); g.restore(); }
    } },
  { id: 'H4', name: 'Construction', key: '04', dark: false, box: wide,
    /* drawn as an outline inside its own guide lines; the fill rises from the baseline with the music */
    draw({ S, G, T, t, dt, audio, st }) {
      const { g, pr } = S; st.lvl = damp(st.lvl || 0, (audio.low + audio.mid) * 0.6, 4, dt);
      const dr = REDUCED ? 1 : seg(t, 0, 2.4);
      construction(S, T, dr, { ink: '#000', alpha: 0.3, diag: true });
      g.save(); g.setLineDash([2400, 2400]); g.lineDashOffset = 2400 * (1 - ease(dr)); drawLetters(S, G, T, { mode: 'stroke', ink: '#000', line: 1 }); g.restore();
      const f = clamp(ease(seg(t, 2, 3.2)) * 0.18 + st.lvl, 0, 1), y = T.y0 + T.h * (1 - f);
      g.save(); g.scale(pr, pr); g.beginPath(); g.rect(-1e4, y, 3e4, 1e4); g.clip(); g.scale(1 / pr, 1 / pr); drawLetters(S, G, T, { ink: '#000' }); g.restore();
      g.save(); g.scale(pr, pr); g.fillStyle = '#000'; g.fillRect(0, y, S.w, 1); g.restore();
    } },
];

/* pointer, kept in the canvas's own coordinates */
export function pointerFor(el) {
  const ptr = { x: 0, y: 0, tx: 0, ty: 0, lx: 0, ly: 0, in: false };
  addEventListener('pointermove', (e) => {
    const r = el.getBoundingClientRect();
    ptr.lx = e.clientX - r.left; ptr.ly = e.clientY - r.top; ptr.in = ptr.ly > 0 && ptr.ly < r.height && e.pointerType !== 'touch';
    ptr.tx = (ptr.lx / r.width) * 2 - 1; ptr.ty = (ptr.ly / r.height) * 2 - 1;
  });
  addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch') { const r = el.getBoundingClientRect(); ptr.lx = e.clientX - r.left; ptr.ly = e.clientY - r.top; ptr.in = true; ptr.tx = (ptr.lx / r.width) * 2 - 1; ptr.ty = (ptr.ly / r.height) * 2 - 1; } });
  addEventListener('pointerup', (e) => { if (e.pointerType === 'touch') ptr.in = false; });
  ptr.step = (dt) => { ptr.x = damp(ptr.x, ptr.tx, 4, dt); ptr.y = damp(ptr.y, ptr.ty, 4, dt); };
  return ptr;
}
export { fit };

/* Runs one hero study in a page, with a switch between the given ids. Returns frame(now, dt). */
export function heroRunner({ L, section, cv, canvasIn, ids, initial, label, onChange }) {
  const S = canvasIn(cv), ptr = pointerFor(cv);
  let H, T, t0 = performance.now(), mem = {};
  const set = (id) => {
    H = HEROES.find((h) => h.id === id && ids.includes(h.id)) || HEROES.find((h) => h.id === ids[0]);
    S.cv.style.transform = ''; T = fit(L[H.key], H.box(S.w, S.h)); t0 = performance.now(); mem = {};
    section.classList.toggle('dark', H.dark); section.dataset.tone = H.dark ? 'dark' : 'light';
    if (label) label.textContent = `${H.id} · ${H.name} · lettering ${H.key}`;
    onChange && onChange(H.id);
  };
  addEventListener('resize', () => { S.size(); T = fit(L[H.key], H.box(S.w, S.h)); });
  set(initial);
  return {
    set,
    frame(now, dt, audio) {
      ptr.step(dt); if (section.getBoundingClientRect().bottom < 0) return;
      const { g, cv: c } = S; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height);
      H.draw({ S, G: L[H.key], T, t: (now - t0) / 1000, dt, ptr, audio, st: mem });
    },
  };
}
