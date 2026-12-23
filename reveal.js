/* Reveals: the incoming section's first screen, seen through a shape that follows the scroll (and reverses with it).
   <div class="reveal [flow]" data-shape="circle|split|wipe|slide" style="--prev:#000">
     <div class="rsticky"><div class="rstage">…title composition…</div><i class="edge"></i></div></div>
   circle — from the centre past all four corners · split — opens up and down from a hairline drawn across the screen
   wipe — a vertical line crosses the screen and leaves the new surface behind it · slide — the new surface slides in from the right */
import { $, $$, clamp, seg, ease, REDUCED } from './ab.js';
export function reveals() {
  const list = $$('.reveal').map((el) => ({ el, st: $('.rstage', el), edge: $('.edge', el), shape: el.dataset.shape, k: -1 }));
  return (vh) => list.forEach((R) => {
    const r = R.el.getBoundingClientRect(); if (r.bottom < 0 || r.top > vh) return;
    const raw = clamp(-r.top / vh, 0, 1), W = innerWidth;
    const k = REDUCED ? (raw > 0 ? 1 : 0) : raw;
    if (Math.abs(k - R.k) < 0.0004) return; R.k = k;
    const s = R.st.style, e = R.edge && R.edge.style;
    if (R.shape === 'circle') { const q = ease(k); s.clipPath = q >= 1 ? 'none' : `circle(${((Math.hypot(W, vh) / 2) * 1.02 * q).toFixed(1)}px at 50% 50%)`; return; }
    if (R.shape === 'split') {
      const line = ease(seg(k, 0, 0.35)), open = ease(seg(k, 0.3, 1));
      e.transform = `scaleX(${line.toFixed(4)})`; e.opacity = open >= 1 ? 0 : 1; e.top = '50%';
      s.clipPath = open >= 1 ? 'none' : `inset(${(50 - open * 50).toFixed(2)}% 0 ${(50 - open * 50).toFixed(2)}% 0)`; return;
    }
    if (R.shape === 'wipe') {
      const q = ease(k); s.clipPath = q >= 1 ? 'none' : `inset(0 ${((1 - q) * 100).toFixed(2)}% 0 0)`;
      e.transform = `translateX(${(q * W).toFixed(1)}px)`; e.opacity = q > 0 && q < 1 ? 1 : 0; return;
    }
    // slide
    const q = ease(k); s.transform = q >= 1 ? '' : `translate3d(${((1 - q) * 100).toFixed(2)}%,0,0)`;
    e.transform = `translateX(${((1 - q) * W).toFixed(1)}px)`; e.opacity = q > 0 && q < 1 ? 1 : 0;
  });
}
