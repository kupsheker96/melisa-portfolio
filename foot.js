/* The homepage footer on a project page: the same artwork (lettering 05, immense, sinking off the bottom edge),
   the same entrance (binary characters fill the footer as it rises, then one diagonal wave builds the letters
   and wipes each contact line in), the same cursor lens and trail, and the same link states.
   The grid draws inside the footer's own canvas, and only while the footer is on screen. */
import { THREE, input, bindInput, tickInput, damp, clamp, lerp } from './core.js';
import { Grid, makeAtlas } from './grid.js';
import { FooterSource } from './sources.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const seg01 = (x, a, b) => clamp((x - a) / (b - a), 0, 1);
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;

export function initFoot(audio) {
  const foot = $('#foot'), fst = $('#fst'), cv = $('#fgl');
  if (!foot || !fst || !cv) return;

  // clock and back to top, as on the homepage
  const clock = $('#clock');
  const tick = () => { try { clock.textContent = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Istanbul' }).format(new Date()); } catch (e) {} };
  if (clock) { tick(); setInterval(tick, 20000); }
  $('#totop')?.addEventListener('click', () => scrollTo({ top: 0, behavior: REDUCED ? 'auto' : 'smooth' }));

  // F: 0 when the footer's top meets the bottom of the screen, 1 when it covers the screen
  let W = innerWidth, H = innerHeight;
  const footF = () => (H - foot.getBoundingClientRect().top) / H;
  const footAppear = (F) => (REDUCED ? 1 : seg01(F, 0.12, 1.0));
  const footWave = (F) => (REDUCED ? 2 : lerp(-0.1, 1.45, seg01(F, 0.92, 1.85)));
  const els = $$('#foot .fl > *, #foot .meta > *, #foot .lbl');
  function updateDOM(F) {
    if (F <= 0) return;
    const top = H * (1 - F), wv = footWave(F), done = wv >= 1.45;
    els.forEach((el) => {
      const b = el.getBoundingClientRect();
      const xn = b.left / W * 0.82 + (b.top - top) / H * 0.18, xe = b.right / W * 0.82 + (b.top - top) / H * 0.18;
      const w = done ? 1 : clamp((wv - xn) / Math.max(0.02, xe - xn), 0, 1);
      el.style.clipPath = w >= 1 ? '' : `inset(0 ${((1 - w) * 100).toFixed(2)}% 0 0)`;
    });
  }
  // contact lines stay hidden until the wave reaches them
  if (!REDUCED) els.forEach((el) => (el.style.clipPath = 'inset(0 100% 0 0)'));

  // each link puts the artwork into one state with one precise displacement
  const FX = [{ s: 0, d: 1, a: 1 }, { s: 1, d: 2, a: 1 }, { s: 2, d: 3, a: 0 }, { s: 3, d: 0, a: 0 }];
  let fx = null, fxMix = 0, lastFx = FX[0];
  $$('#foot [data-fx]').forEach((a) => {
    const on = () => (fx = FX[+a.dataset.fx]), off = () => (fx = null);
    a.addEventListener('pointerenter', on); a.addEventListener('focus', on); a.addEventListener('pointerleave', off); a.addEventListener('blur', off);
  });

  let started = false, grid = null, renderer = null, art = null, tex = null, D = null, mobile = W < 760, kick = 0, kickN = 0, last = 0;
  async function start() {
    if (started) return; started = true;
    D = await (await fetch('foot-data.json')).json();
    const coarse = matchMedia('(max-width: 760px)').matches || matchMedia('(pointer: coarse)').matches;
    renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: false, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(devicePixelRatio, coarse ? 1 : 1.25));
    bindInput(window);
    try { await document.fonts.load('500 52px "Geist Mono"'); } catch (e) {}
    grid = new Grid(renderer, await makeAtlas());
    art = new FooterSource();
    resize(); addEventListener('resize', resize);
    last = performance.now(); requestAnimationFrame(frame);
  }
  function resize() {
    W = innerWidth; H = innerHeight; mobile = W < 760;
    if (!renderer) return;
    const r = fst.getBoundingClientRect(), pr = renderer.getPixelRatio();
    renderer.setSize(r.width, r.height, false); grid.resize();
    tex = art.draw(D, Math.round(r.width * pr), Math.round(r.height * pr), mobile, 'A');
  }
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    tickInput(dt);
    const F = footF(); updateDOM(F);
    const r = fst.getBoundingClientRect();
    if (r.top < H && r.bottom > 0) {
      if (audio && audio.has && audio.has('kick')) { kick = 1; kickN++; }
      kick = damp(kick, 0, 9, dt);
      const u = grid.u, pr = grid.pr;
      u.uTime.value = now / 1000; u.uLow.value = audio ? audio.low : 0; u.uMid.value = audio ? audio.mid : 0; u.uHigh.value = audio ? audio.high : 0;
      u.uKick.value = kick; u.uKickN.value = kickN; u.uReduced.value = REDUCED ? 1 : 0; u.uSoft.value = 1;
      u.uCell.value = (mobile ? 9 : 12) * pr;
      u.uStage.value = -1; u.uDim.value = 0; u.uBoost.value = 0; u.uLead.value = 0; u.uForce.value = -1; u.uDispMode.value = 0; u.uLensOn.value = 1;
      fxMix = clamp(fxMix + (fx ? dt : -dt) / 0.24, 0, 1);
      if (fx || fxMix > 0) { const f = fx || lastFx; lastFx = f; u.uForce.value = f.s; u.uForceMix.value = fxMix; u.uDispMode.value = fxMix > 0.5 ? f.d : 0; u.uDispAmt.value = f.a; }
      const wv = footWave(F); u.uScanOn.value = wv < 1.45 ? 1 : 0; u.uScan.value = footAppear(F); u.uWave.value = wv;
      // the cursor, measured inside the footer
      const I = { inside: input.inside && input.py >= r.top && input.py <= r.bottom, px: input.px - r.left, py: input.py - r.top, down: input.down };
      grid.pointer(I, dt); grid.stepTrail();
      grid.draw(tex, { left: 0, bottom: H, width: r.width, height: r.height });
    }
    requestAnimationFrame(frame);
  }
  // the renderer starts when the footer is a couple of screens away
  const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); start(); } }, { rootMargin: '0px 0px 200% 0px' });
  io.observe(foot);
}
