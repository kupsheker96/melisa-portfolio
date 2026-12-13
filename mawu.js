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
    figs.forEach(function (f) { if (f.getAttribute('data-mw-load') !== 'click') io.observe(f); });
  }
  // heavy model: loads only when asked for. The button shows on larger screens with a mouse or trackpad
  // (set in mawu.css); the click is caught at the document so it still works if the page re-renders.
  D.addEventListener('click', function (ev) {
    var go = ev.target.closest && ev.target.closest('.mw-3d-go'); if (!go || go.closest('x-dc') || go.disabled) return;
    var f = go.closest('.mw-3d'); if (!f || !W.WebGLRenderingContext) return;
    go.disabled = true;
    var lab = go.querySelector('span'), sm = go.querySelector('small'), old = lab.textContent;
    lab.textContent = 'Loading the model'; if (sm) sm.textContent = '0%';
    var fail = function () { go.disabled = false; lab.textContent = old; if (sm) sm.textContent = 'It did not load. Try again.'; };
    import('./mawu-3d.js').then(function (m) {
      m.mount(f, {
        progress: function (p) { if (sm) sm.textContent = Math.round(p * 100) + '%'; },
        done: function () { var pos = f.querySelector('.mw-3d-poster'); if (pos) pos.remove(); },
        fail: fail
      });
    }, fail);
  });
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot); else boot();
})();

/* Phase 3: the exploded line drawings.
   - Parts list and drawing are linked: point at a part (or focus it) and its layer lights up; point at a
     number on the drawing and the part lights up in the list. Events are caught at the document, so this
     keeps working if the page re-renders.
   - With motion allowed, the lines draw in as a drawing comes into view, then the layers spread apart
     with the scroll and the numbers appear. Scrolling back reverses it. Without motion it stays fully drawn. */
(function () {
  'use strict';
  var D = document, W = window;
  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function ease(t) { return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function live(el) { return el && !el.closest('x-dc'); }
  function svgs() { return Array.prototype.filter.call(D.querySelectorAll('svg.mw-xp'), live); }
  function partsFor(svg) { var f = svg.closest('figure'), nx = f && f.nextElementSibling; return nx && nx.matches('.mw-parts') ? nx : null; }
  function svgFor(parts) { var f = parts.previousElementSibling; return f ? f.querySelector('svg.mw-xp') : null; }
  function num(li) { var s = li.querySelector('span'); return s ? parseInt(s.textContent, 10) : 0; }
  function hot(svg, n) {
    if (!svg) return;
    svg.classList.toggle('has-hot', !!n);
    svg.querySelectorAll('.mw-xp-m').forEach(function (m) { m.classList.toggle('is-hot', +m.getAttribute('data-n') === n); });
    svg.querySelectorAll('.mw-xp-l').forEach(function (l) { l.classList.toggle('is-hot', !!n && !!l.querySelector('.mw-xp-m[data-n="' + n + '"]')); });
    var p = partsFor(svg); if (p) p.querySelectorAll('li').forEach(function (li) { li.classList.toggle('is-hot', num(li) === n); });
  }
  function from(ev) {
    var t = ev.target; if (!t.closest || !live(t)) return null;
    var li = t.closest('.mw-parts li'); if (li) { var s = svgFor(li.closest('.mw-parts')); return s ? [s, num(li)] : null; }
    var m = t.closest('.mw-xp-m'); if (m) return [m.closest('svg.mw-xp'), +m.getAttribute('data-n')];
    return null;
  }
  ['pointerover', 'focusin'].forEach(function (k) { D.addEventListener(k, function (ev) { var h = from(ev); if (h) hot(h[0], h[1]); }); });
  ['pointerout', 'focusout'].forEach(function (k) { D.addEventListener(k, function (ev) { var h = from(ev); if (h) hot(h[0], 0); }); });

  var tries = 0;
  function prep() { // make the linked list items reachable by keyboard
    svgs().forEach(function (s) { var p = partsFor(s); if (p) p.querySelectorAll('li').forEach(function (li) { if (!li.classList.contains('is-live')) { li.classList.add('is-live'); li.tabIndex = 0; } }); });
  }
  function boot() {
    if (!svgs().length) { if (++tries < 160) setTimeout(boot, 50); return; }
    prep(); setTimeout(prep, 1500);
    if (W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var ticking = false;
    function frame() {
      ticking = false;
      var vh = W.innerHeight;
      svgs().forEach(function (svg) {
        var r = svg.getBoundingClientRect(); if (r.bottom < -200 || r.top > vh + 200) return;
        // 0 when the drawing's top enters the bottom of the screen, 1 when its middle reaches 40% from the top
        var p = clamp((vh - r.top) / (vh * 0.6 + r.height / 2));
        var draw = clamp(p / 0.4), spread = ease(clamp((p - 0.35) / 0.55)), n = clamp((p - 0.85) / 0.15);
        svg.style.setProperty('--mw-xd', (1 - draw).toFixed(4));
        svg.style.setProperty('--mw-xm', n.toFixed(3));
        var ax = (svg.getAttribute('data-xp-axis') || '0 1').split(' ').map(Number); // direction the parts close up in
        svg.querySelectorAll('.mw-xp-l').forEach(function (l) {
          var d = (+l.getAttribute('data-xp-off') || 0) * (1 - spread) * 0.8; // starts close to assembled
          if (d) l.setAttribute('transform', 'translate(' + (ax[0] * d).toFixed(1) + ' ' + (ax[1] * d).toFixed(1) + ')'); else l.removeAttribute('transform');
        });
      });
    }
    function req() { if (!ticking) { ticking = true; W.requestAnimationFrame(frame); } }
    frame();
    W.addEventListener('scroll', req, { passive: true });
    W.addEventListener('resize', req);
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot); else boot();
})();
