/* Mawu case study only (loaded by mawu.html alone).
   Phase 1: the sensory ball library. Pick a ball and the stage shows it; without this script all six
   balls stay listed with their names and the stage shows the first one. */
(function () {
  'use strict';
  var D = document;
  function stageFor(btn) { var lib = btn.closest('.mw-lib'); return lib && lib.querySelector('.mw-stage'); }
  function pick(btn) {
    var st = stageFor(btn); if (!st) return;
    var img = st.querySelector('img'), nm = st.querySelector('[data-mw-name]'), ix = st.querySelector('[data-mw-ix]');
    var e = btn.getAttribute('data-mw-ball');
    btn.closest('.mw-picker').querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
    if (img && img.getAttribute('data-e') !== e) {
      img.style.opacity = '0';
      var next = new Image(); next.src = 'img/play/' + e + '.webp';
      var swap = function () { img.src = next.src; img.alt = e + ' sensory ball'; img.setAttribute('data-e', e); img.style.opacity = '1'; };
      if (next.decode) next.decode().then(swap, swap); else next.onload = swap;
    }
    if (nm) nm.textContent = e;
    if (ix) ix.textContent = btn.getAttribute('data-mw-n') + ' / 06';
  }
  D.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('[data-mw-ball]'); if (!b || b.closest('x-dc')) return;
    pick(b);
  });
  D.addEventListener('keydown', function (ev) {
    var b = ev.target.closest && ev.target.closest('[data-mw-ball]'); if (!b || b.closest('x-dc')) return;
    var k = ev.key, all = Array.prototype.slice.call(b.closest('.mw-picker').querySelectorAll('[data-mw-ball]')), i = all.indexOf(b);
    if (k !== 'ArrowDown' && k !== 'ArrowUp' && k !== 'ArrowRight' && k !== 'ArrowLeft') return;
    ev.preventDefault();
    var n = all[(i + (k === 'ArrowDown' || k === 'ArrowRight' ? 1 : all.length - 1)) % all.length];
    n.focus(); pick(n);
  });
})();

/* Phase 2: motion and storytelling.
   Only runs when the reader has not asked for reduced motion. It adds html.mw-motion; every moving
   state in mawu.css hangs off that class, so without this script the page is static and complete.
   - Linework (the two waves) draws with the scroll and undraws when you scroll back.
   - The small line drawings wipe in left to right with the scroll, also reversible.
   - The eight usage steps sit on one line that draws through them as you read.
   - Headings get a mask reveal; text, lists and figures a short fade. Once each, no letter animation. */
(function () {
  'use strict';
  var D = document, W = window, H = D.documentElement;
  if (W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!('IntersectionObserver' in W)) return;
  var tries = 0;
  function root() { var r = D.querySelectorAll('[data-inkroot]'); for (var i = 0; i < r.length; i++) if (!r[i].closest('x-dc')) return r[i]; return null; }
  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function boot() {
    var R = root();
    if (!R || !R.querySelector('#m-use')) { if (++tries < 120) setTimeout(boot, 50); return; }
    H.classList.add('mw-motion');

    /* reveals */
    var RV = [
      ['mask', '.mw-sec .mw-h2, .mw-sec .mw-st, .mw-sec .mw-q2, .mw-parts h3'],
      ['fig', '.mw-sec figure.mw-fig, .mw-sketch, .mw-stage'],
      ['fade', '.mw-sec .mw-p, .mw-sec .mw-lead, .mw-ctx-2 > *, .mw-lists > div, .mw-methods > li, .mw-ins > li, .mw-more, .mw-should > li, .mw-pillars > li, .mw-picker, .mw-layer, .mw-parts ol, .mw-out > li, .mw-close']
    ];
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.01 });
    RV.forEach(function (g) {
      R.querySelectorAll(g[1]).forEach(function (el, i) {
        if (el.hasAttribute('data-mw-rv')) return;
        if (el.getBoundingClientRect().top < W.innerHeight * 0.92) return; // already on screen at load: leave it still
        el.setAttribute('data-mw-rv', g[0]);
        var sib = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
        if (g[0] !== 'mask' && sib > 0) el.style.transitionDelay = Math.min(sib, 5) * 70 + 'ms';
        io.observe(el);
      });
    });

    /* scroll-linked linework */
    var draws = Array.prototype.slice.call(R.querySelectorAll('.mw-draw'));
    draws.forEach(function (s) { var p = s.querySelector('path'); if (p) p.setAttribute('pathLength', '1'); });
    var wipes = Array.prototype.slice.call(R.querySelectorAll('.mw-wipe'));
    var seq = R.querySelector('.mw-seq'), steps = seq ? Array.prototype.slice.call(seq.querySelectorAll('.mw-steps > li')) : [];
    var fg = seq && seq.querySelector('.mw-route-fg'), bg = seq && seq.querySelector('.mw-route-bg'), stepAt = [];

    function prog(el, a, b) { // 0 when the element's top is at a*vh, 1 when it reaches b*vh
      var r = el.getBoundingClientRect(), vh = W.innerHeight, c = r.top + r.height / 2;
      return clamp((vh * a - c) / (vh * (a - b)));
    }
    function route() { // one line through the top edge of every step, curving down between rows
      if (!seq || !fg) return;
      var o = seq.getBoundingClientRect(), d = '', len = 0, prev = null; stepAt = [];
      steps.forEach(function (li) {
        var r = li.getBoundingClientRect(), x0 = r.left - o.left, x1 = r.right - o.left, y = r.top - o.top;
        if (!prev) d += 'M' + x0 + ' ' + y;
        else if (Math.abs(prev[1] - y) < 2) { d += ' L' + x0 + ' ' + y; len += x0 - prev[0]; }
        else { var my = (prev[1] + y) / 2; d += ' C' + (prev[0] + 40) + ' ' + my + ' ' + (x0 - 40) + ' ' + my + ' ' + x0 + ' ' + y; len += Math.hypot(prev[0] - x0, y - prev[1]) * 1.1; }
        stepAt.push(len);
        d += ' L' + x1 + ' ' + y; len += x1 - x0; prev = [x1, y];
      });
      fg.setAttribute('d', d); bg.setAttribute('d', d);
      var L = fg.getTotalLength ? fg.getTotalLength() : len;
      stepAt = stepAt.map(function (v) { return v / (len || 1); });
      fg.style.strokeDasharray = L; fg.dataset.len = L;
    }
    var ticking = false;
    function frame() {
      ticking = false;
      draws.forEach(function (s) { s.style.setProperty('--mw-off', (1 - prog(s, 0.95, 0.45)).toFixed(4)); });
      wipes.forEach(function (w) { w.style.setProperty('--mw-p', prog(w, 0.98, 0.6).toFixed(4)); });
      if (fg && fg.dataset.len) {
        var p = prog(seq, 0.9, 0.3), L = +fg.dataset.len;
        fg.style.strokeDashoffset = (L * (1 - p)).toFixed(1);
        steps.forEach(function (li, i) { li.classList.toggle('is-on', p >= stepAt[i] - 0.001 && p > 0.001); });
      }
    }
    function req() { if (!ticking) { ticking = true; W.requestAnimationFrame(frame); } }
    var rt;
    function relayout() { clearTimeout(rt); rt = setTimeout(function () { route(); req(); }, 120); }
    route(); frame();
    W.addEventListener('scroll', req, { passive: true });
    W.addEventListener('resize', relayout);
    if (D.fonts && D.fonts.ready) D.fonts.ready.then(relayout);
    W.addEventListener('load', relayout);
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot); else boot();
})();

/* Phase 3: load the 3D anatomy viewer only when it is about to be seen, and only where a model file is set. */
(function () {
  'use strict';
  var D = document, W = window, tries = 0;
  function boot() {
    var figs = Array.prototype.filter.call(D.querySelectorAll('.mw-3d[data-mw-glb]'), function (f) { return !f.closest('x-dc'); });
    if (!figs.length) { if (++tries < 120 && !D.querySelector('[data-inkroot] #m-anatomy')) setTimeout(boot, 50); return; }
    if (!('IntersectionObserver' in W)) return;
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return; io.unobserve(e.target);
        import('./mawu-3d.js').then(function (m) { m.mount(e.target); }, function () { /* the drawing stays */ });
      });
    }, { rootMargin: '600px 0px' });
    figs.forEach(function (f) { io.observe(f); });
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot); else boot();
})();
