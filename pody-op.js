/* Pody · the opening and its move into the case study (wide screens).
   The opening holds still for one screen of scrolling. Over that screen, by scroll position only (so it plays the
   same forwards and backwards):
     1. the type leaves through masks, each line rising out of its own slot;
     2. the black field contracts, all four edges together, into the rectangle of the case study's cover;
        in B the paper is uncovered from the left with the same easing;
     3. the phone travels and scales into the cover's phone (same shape, same clip, kept in sync).
   The case study lies underneath the whole time, already in its final place with its sidebar open and still,
   so the sidebar is uncovered as part of it and never moves. When the field matches the cover exactly, the opening
   is hidden and the page simply scrolls on. Narrow screens keep the ordinary opening and the shared top bar. */
import { clamp, seg, ease, REDUCED } from './pody-kit.js';

const hash = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

export function opening() {
  const hero = document.querySelector('.pdo');
  if (!hero) return null;
  const A = window.CSapi;
  const pin = hero.querySelector('.pin'), plane = hero.querySelector('.plane'), paper = hero.querySelector('.paper');
  const ph = hero.querySelector('.ph'), hv = ph.querySelector('video'), cv0 = hero.querySelector('.owv');
  const cover = document.querySelector('.pa-cover'), cph = cover && cover.querySelector('.ph'), cbox = cph && cph.firstElementChild, hbox = ph.firstElementChild;
  const outs = [...hero.querySelectorAll('.ox')];
  const info = document.getElementById('info'), edge = info && info.querySelector('.edge'), main = document.querySelector('main');
  const dock = document.getElementById('dock'), root = document.documentElement, isB = hero.classList.contains('pdoB');
  const ctx = cv0.getContext('2d');

  // the phone's resting place in the opening, measured without the scroll transform
  let P0 = null;
  const measure = () => { const t = ph.style.transform; ph.style.transform = ''; P0 = ph.getBoundingClientRect(); ph.style.transform = t; };
  addEventListener('resize', () => { P0 = null; });

  // restrained audio lines: hairlines on the black field, quiet far from the phone, louder around it
  const wave = (t, fade) => {
    const dpr = Math.min(2, devicePixelRatio || 1), W = plane.clientWidth, H = plane.clientHeight;
    if (cv0.width !== Math.round(W * dpr) || cv0.height !== Math.round(H * dpr)) { cv0.width = Math.round(W * dpr); cv0.height = Math.round(H * dpr); }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    if (fade <= 0.001) return;
    const r = (P0 || ph.getBoundingClientRect()), pr = pin.getBoundingClientRect();
    const cx = r.left - pr.left + r.width / 2, cy = r.top - pr.top + r.height / 2, half = r.width / 2 + 14;
    const narrow = innerWidth <= 1000, x0 = isB ? (narrow ? 0 : W / 2) : 0, y0 = isB && narrow ? H * 0.46 : 0;
    const band = isB ? (narrow ? (H - y0) * 0.36 : H * 0.34) : H * (narrow ? 0.3 : 0.36);
    const step = narrow ? 7 : 6, bands = A && A.audio.on ? A.audio.bands(64) : null;
    ctx.lineWidth = 1; ctx.lineCap = 'butt';
    for (let x = x0 + step / 2, i = 0; x < W; x += step, i++) {
      if (Math.abs(x - cx) < half) continue;                      // nothing behind the phone
      const d = Math.min(1, Math.abs(x - cx) / Math.max(cx - x0, W - cx)), bell = Math.pow(1 - d, 1.6);
      const talk = REDUCED ? 0.55 : 0.3 + 0.7 * Math.abs(Math.sin(t * 1.7 + i * 0.61) * Math.sin(t * 0.47 + i * 0.23 + hash(i) * 3));
      const v = bands ? 0.2 + 0.8 * bands[i % 64] : talk;
      const h = Math.max(4, band * (0.06 + 0.94 * bell * v) * (0.7 + 0.3 * hash(i + 9)));
      const a = (0.1 + 0.42 * bell) * fade;
      ctx.strokeStyle = d < 0.35 ? `rgba(55,126,252,${(a * 1.25).toFixed(3)})` : `rgba(255,255,255,${a.toFixed(3)})`;
      const yy = Math.max(cy, y0 + h / 2 + 8);
      ctx.beginPath(); ctx.moveTo(Math.round(x) + 0.5, yy - h / 2); ctx.lineTo(Math.round(x) + 0.5, yy + h / 2); ctx.stroke();
    }
  };

  let shown = true, styled = false;
  // one clip for both: it moves into the cover when the opening hands over, and back when it returns
  // (moved in one step, so it keeps playing and never shows a different frame)
  const home = (box) => { if (box && hv.parentNode !== box) box.appendChild(hv); };
  const clear = () => {
    if (!styled) return; styled = false;
    plane.style.clipPath = plane.style.transition = ''; ph.style.transform = ''; pin.style.visibility = ''; home(hbox); if (cover) cover.style.visibility = '';
    if (paper) paper.style.clipPath = '';
    outs.forEach((o) => { const c = o.firstElementChild; if (c) c.style.transform = c.style.transition = ''; });
  };

  return (vh) => {
    const t = performance.now() / 1000, wide = innerWidth > 1000 && cover && cph;
    const s = -hero.getBoundingClientRect().top;
    if (!wide) { clear(); wave(t, 1 - clamp(s / vh, 0, 1)); return; }
    const p = clamp(s / vh, 0, 1), pv = REDUCED ? (p < 0.5 ? 0 : 1) : p;

    // past the hold: the opening is gone, the shared code (cs5) keeps the case study exactly as it was left
    if (p >= 1) {
      if (shown) { shown = false; pin.style.visibility = 'hidden'; cover.style.visibility = ''; home(cbox); styled = true; }
      return;
    }
    if (!shown) { shown = true; pin.style.visibility = ''; home(hbox); }
    // the cover itself waits hidden until the field has become it (so no second black edge shows through in B)
    if (cover.style.visibility !== 'hidden') cover.style.visibility = 'hidden';
    styled = true;

    // the case study waits in its final place under the opening: sidebar open and still, column in place
    main.style.transform = `translate(0,${(-(vh - s)).toFixed(1)}px)`;
    if (info) { info.style.clipPath = 'none'; info.style.visibility = 'visible'; if (edge) edge.style.transform = 'scaleY(1)'; root.style.setProperty('--slf', `${info.offsetWidth}px`); }

    if (!P0) measure();
    // 1 · the type leaves, block by block, through masks closing from below
    // (each line rises out of its own slot; the slot stays put, so nothing slides over anything else)
    outs.forEach((o, i) => {
      const k = ease(seg(pv, 0.02 + i * 0.03, 0.22 + i * 0.03)), c = o.firstElementChild;
      if (c) { c.style.transform = k > 0 ? `translate(0,${(-k * (o.offsetHeight * 1.5 + 12)).toFixed(1)}px)` : ''; c.style.transition = k > 0 ? 'none' : ''; }
    });
    // 2 · the field contracts into the cover (the cover is already in its final place, so it is a fixed target)
    const e = ease(seg(pv, 0.16, 0.9)), C = cover.getBoundingClientRect(), Wp = pin.clientWidth, Hp = pin.clientHeight;
    const L0 = isB ? Wp / 2 : 0, L = L0 + e * (C.left - L0), T = e * C.top, R = e * (Wp - C.right), B = e * (Hp - C.bottom);
    if (pv > 0) { plane.style.transition = 'none'; plane.style.clipPath = `inset(${T.toFixed(2)}px ${R.toFixed(2)}px ${B.toFixed(2)}px ${L.toFixed(2)}px round ${(e * 5).toFixed(2)}px)`; }
    else { plane.style.clipPath = ''; }
    if (paper) paper.style.clipPath = e > 0 ? `inset(0 0 0 ${(e * 100).toFixed(3)}%)` : '';
    // 3 · the phone travels into the cover's phone
    const P1 = cph.getBoundingClientRect(), k = 1 + e * (P1.height / P0.height - 1);
    const dx = e * (P1.left - P0.left), dy = e * (P1.top - P0.top);
    ph.style.transform = e > 0 ? `translate(${dx.toFixed(2)}px,${dy.toFixed(2)}px) scale(${k.toFixed(5)})` : '';
    // the audio lines go quiet as the field starts to move (they fade; they never flatten into a line)
    wave(t, 1 - ease(seg(pv, 0.06, 0.4)));
    // the dock takes the tone of what is under it on screen now
    if (dock) {
      const d = dock.getBoundingClientRect(), x = d.left + d.width / 2, y = d.top + d.height / 2;
      dock.classList.toggle('light', !(x > L && x < Wp - R && y > T && y < Hp - B));
    }
  };
}
