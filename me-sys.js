/* me-sys (Dec 9): one visual system for Home and About / CV. Loaded only by index.html and about.html, so the project
   pages never see it.
   - TOKENS: the moodboard palette, the round-dot geometry, grid, grain, easing and cursor reach, shared by every
     dot section (hero, About 1, About 2, the ABOUT / CV band, the footer).
   - AUDIO: one listener on the site's music (motion.js music() exposes raw bands); here they are smoothed with separate
     attack / release, turned into bass, mid, high, energy and a beat pulse, and fall back to a quiet ambient state
     when the music is off, paused, or the browser holds it back.
   - LOOP: one requestAnimationFrame for every renderer; a renderer only runs while its element is on screen (and the tab
     is visible), and keeps its own time so it resumes where it left off.
   - AMBIENT: one fixed texture over the page: fine analog grain (highs), a broad, very faint halftone field that
     drifts with the bass, density with the mids, and a restrained violet pulse on strong beats. It adapts its ink to
     the surface under it (paper, ink or violet). It never takes the pointer and goes still with reduced motion or on
     slow computers. */
(function () {
  var W = window, D = document, H = D.documentElement;
  if (W.__meSys) return;
  var RM = W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var EMB = (function () { try { return W.self !== W.top && !W.parent.__meShell; } catch (e) { return true; } })();
  var now = function () { return W.performance ? performance.now() : Date.now(); };
  var cl = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };
  var hash = function (x, y) { var h = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return h - Math.floor(h); };
  var vn = function (x, y) { var xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    var a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
  var fbm = function (x, y) { return vn(x, y) * 0.65 + vn(x * 2.03 + 17.1, y * 2.03 + 9.2) * 0.35; };

  /* ---------- tokens ---------- */
  var T = {
    paper: '#F0EEE9', ink: '#121214', violet: '#8050ED', soft: '#BBA6F5', neutral: '#858589',
    rgb: { paper: [240, 238, 233], ink: [18, 18, 20], violet: [128, 80, 237], soft: [187, 166, 245], neutral: [133, 133, 137] },
    pitch: function () { return W.innerWidth < 760 ? 7 : 10; },   // one grid for every dot section
    dotMax: 0.92,                    // a full dot fills 92% of its cell (round, so cells never touch)
    dotMin: 0.12,                    // the quiet grid dot
    reach: function () { return Math.max(70, Math.min(120, W.innerWidth * 0.075)); },   // cursor radius
    ease: function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; },   // one easing everywhere
    sm: function (t) { return t * t * (3 - 2 * t); },
    cl: cl, hash: hash, fbm: fbm, vn: vn
  };

  /* ---------- audio: smoothed bands, energy, beat ---------- */
  var A = { bass: 0, mid: 0, high: 0, energy: 0, beat: 0, on: 0, phase: 0 };
  var raw = function () { try { return W.__meLevels ? W.__meLevels() : (W.parent !== W && W.parent.__meLevels ? W.parent.__meLevels() : null); } catch (e) { return null; } };
  var slowB = 0, lastBeat = -1e4;
  var follow = function (cur, target, dt, atk, rel) { var tau = target > cur ? atk : rel; return cur + (target - cur) * (1 - Math.exp(-dt / tau)); };
  function listen(t, dt) {
    var L = raw() || { b: 0, m: 0, h: 0, on: 0 }, on = L.on || 0;
    A.on = follow(A.on, on, dt, 300, 900);
    A.bass = follow(A.bass, (L.b || 0) * on, dt, 70, 420);      // broad: quick to rise, slow to settle
    A.mid = follow(A.mid, (L.m || 0) * on, dt, 90, 380);
    A.high = follow(A.high, (L.h || 0) * on, dt, 40, 200);      // fine grain: lively
    A.energy = A.bass * 0.5 + A.mid * 0.3 + A.high * 0.2;
    slowB = follow(slowB, A.bass, dt, 900, 900);
    if (on > 0.5 && A.bass > 0.5 && A.bass > slowB * 1.28 && t - lastBeat > 300) { lastBeat = t; A.beat = 1; }
    A.beat *= Math.exp(-dt / 220);
    // a phase that always moves (ambient), faster with the bass: the field drifts instead of jumping
    A.phase += dt * 0.001 * (0.12 + A.bass * 0.9);
  }

  /* ---------- one loop ---------- */
  var R = [], raf = 0, lastT = 0;
  var vis = function (r) { if (!r.el) return true; var b = r.el.getBoundingClientRect(); return b.bottom > -40 && b.top < W.innerHeight + 40 && b.width > 0; };
  function frame(t) {
    raf = 0; if (D.hidden) return;
    var dt = lastT ? Math.min(64, t - lastT) : 16; lastT = t;
    listen(t, dt);
    var any = false;
    for (var i = 0; i < R.length; i++) {
      var r = R[i]; if (!vis(r)) { r.off = true; continue; }
      r.off = false; r.t += dt;                                  // each renderer keeps its own clock: resumes, never restarts
      if (r.fn(r.t, dt, A) !== false || r.always) any = true;
    }
    if (any && !RM) raf = requestAnimationFrame(frame);
  }
  function kick() { if (!raf) raf = requestAnimationFrame(frame); }
  function add(fn, el, opt) { var r = { fn: fn, el: el || null, t: 0, off: false, always: !!(opt && opt.always) }; R.push(r); kick(); return { kick: kick, remove: function () { R.splice(R.indexOf(r), 1); } }; }
  W.addEventListener('scroll', kick, { passive: true });
  W.addEventListener('resize', kick);
  D.addEventListener('visibilitychange', function () { lastT = 0; kick(); });

  /* ---------- drawing: round dots, batched ---------- */
  function dots(x, a, col) {   // a = [x, y, r, x, y, r, ...]
    if (!a.length) return; x.fillStyle = col; x.beginPath();
    for (var i = 0; i < a.length; i += 3) { var r = a[i + 2]; if (r < 0.35) continue; x.moveTo(a[i] + r, a[i + 1]); x.arc(a[i], a[i + 1], r, 0, 6.2832); }
    x.fill();
  }
  // type read back as coverage per grid cell (0..1), for typographic halftone
  var off = D.createElement('canvas'), oc = off.getContext('2d', { willReadFrequently: true });
  function typeMask(w, h, P, paint) {
    off.width = Math.max(1, Math.ceil(w)); off.height = Math.max(1, Math.ceil(h)); oc.setTransform(1, 0, 0, 1, 0, 0); oc.clearRect(0, 0, off.width, off.height);
    oc.fillStyle = '#fff'; oc.textBaseline = 'alphabetic';
    paint(oc, function (fs) { oc.font = '800 ' + fs + 'px Archivo, sans-serif'; try { oc.fontStretch = 'extra-condensed'; } catch (e) { } });
    var cols = Math.ceil(w / P) + 1, rows = Math.ceil(h / P) + 1, M = new Float32Array(cols * rows), d = oc.getImageData(0, 0, off.width, off.height).data, ow = off.width;
    for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) {
      var s = 0;   // 4 samples per cell: soft edges, so the dots taper at the letter outlines
      for (var k = 0; k < 4; k++) { var px = Math.floor(c * P + (k & 1 ? 0.75 : 0.25) * P - P / 2), py = Math.floor(r * P + (k & 2 ? 0.75 : 0.25) * P - P / 2); if (px >= 0 && py >= 0 && px < ow && py < off.height) s += d[(py * ow + px) * 4 + 3]; }
      M[r * cols + c] = s / (4 * 255);
    }
    return { M: M, cols: cols, rows: rows };
  }

  /* ---------- cursor, shared ---------- */
  var cur = { x: -1e4, y: -1e4, sx: -1e4, sy: -1e4, act: 0 };
  W.addEventListener('pointermove', function (e) { if (e.pointerType !== 'mouse') return; cur.x = e.clientX; cur.y = e.clientY; if (cur.sx < -1e3) { cur.sx = cur.x; cur.sy = cur.y; } kick(); }, { passive: true });
  D.addEventListener('pointerleave', function () { cur.x = cur.y = -1e4; });
  W.addEventListener('blur', function () { cur.x = cur.y = -1e4; });
  add(function (t, dt) {   // eases the shared cursor once per frame for everyone
    var k = 1 - Math.exp(-dt / 70);
    if (cur.x < -1e3) { cur.act += (0 - cur.act) * (1 - Math.exp(-dt / 220)); if (cur.act < 0.01) { cur.sx = cur.sy = -1e4; cur.act = 0; } return cur.act > 0; }
    cur.sx += (cur.x - cur.sx) * k; cur.sy += (cur.y - cur.sy) * k; cur.act += (1 - cur.act) * (1 - Math.exp(-dt / 180));
    return Math.abs(cur.x - cur.sx) + Math.abs(cur.y - cur.sy) > 0.3 || cur.act < 0.99;
  });

  /* ---------- the surface under the viewport: paper, ink or violet ---------- */
  var tone = 'ink', toneT = 0;
  function surface() {
    var el = D.elementFromPoint(W.innerWidth / 2, W.innerHeight / 2), c = null;
    for (var e = el; e && e !== D.documentElement; e = e.parentElement) {
      if (e.classList && (e.classList.contains('me-amb'))) continue;
      var bg = getComputedStyle(e).backgroundColor, m = /rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?/.exec(bg);
      if (m && (m[4] === undefined || +m[4] > 0.5)) { c = [+m[1], +m[2], +m[3]]; break; }
    }
    if (!c) return 'ink';
    var lum = (0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]) / 255, vio = c[2] > c[1] + 60 && c[0] > c[1];
    return vio ? 'violet' : lum > 0.6 ? 'paper' : 'ink';
  }

  /* ---------- ambient texture ---------- */
  function ambient() {
    if (EMB) return;
    var cv = D.createElement('canvas'); cv.className = 'me-amb'; cv.setAttribute('aria-hidden', 'true'); D.body.appendChild(cv);
    var x = cv.getContext('2d'); if (!x) return;
    var w = 0, h = 0, dpr = 1, G = [], still = RM, lastDraw = -1e4;
    // three grain tiles, so the grain changes character without being regenerated
    for (var g = 0; g < 3; g++) {
      var c = D.createElement('canvas'); c.width = c.height = 192; var gx = c.getContext('2d'), im = gx.createImageData(192, 192);
      for (var i = 0; i < im.data.length; i += 4) { var v = Math.random(), lt = v > 0.5; im.data[i] = im.data[i + 1] = im.data[i + 2] = lt ? 255 : 0; im.data[i + 3] = Math.pow(Math.abs(v - 0.5) * 2, 4 - g) * (lt ? 90 : 150); }
      gx.putImageData(im, 0, 0); G.push(c);
    }
    var pats = null;
    var size = function () { dpr = Math.min(1.5, W.devicePixelRatio || 1); w = W.innerWidth; h = W.innerHeight; cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); pats = G.map(function (c) { return x.createPattern(c, 'repeat'); }); };
    size(); W.addEventListener('resize', size);
    var INK = { paper: 'rgba(18,18,20,', ink: 'rgba(240,238,233,', violet: 'rgba(18,18,20,' };
    var api = add(function (t, dt, a) {
      if (still && t - lastDraw < 1e9 && lastDraw > 0) return false;
      if (!still && t - lastDraw < 33) return true;          // ~30 fps is plenty for texture
      lastDraw = t;
      if (t - toneT > 300) { toneT = t; tone = surface(); }
      x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, w, h);
      // broad halftone: very faint large dots whose size drifts with a slow noise moved by the bass
      var P = 16, ph = a.phase, col = INK[tone], den = 0.6 + a.mid * 0.5, arr = [];
      for (var yy = P / 2; yy < h; yy += P) for (var xx = P / 2; xx < w; xx += P) {
        var n = fbm(xx * 0.0042 + ph * 0.6, yy * 0.0042 - ph * 0.35) - 0.45 + a.bass * 0.18;
        if (n <= 0) continue; var r = Math.min(P * 0.42, n * P * 0.9 * den); arr.push(xx, yy, r);
      }
      dots(x, arr, col + (tone === 'ink' ? 0.035 : 0.045).toFixed(3) + ')');
      // restrained violet pulse on strong beats: a few of the same dots, briefly violet, near where the field is densest
      if (a.beat > 0.05) { var vv = []; for (var k = 0; k < arr.length; k += 3) if (hash(arr[k], arr[k + 1] + Math.floor(t / 600)) < 0.06) vv.push(arr[k], arr[k + 1], arr[k + 2] * 1.1); dots(x, vv, 'rgba(128,80,237,' + (0.22 * a.beat).toFixed(3) + ')'); }
      // fine grain: jumps every frame, a touch denser with the highs
      var gi = a.high > 0.55 ? 2 : a.high > 0.25 ? 1 : 0;
      x.save(); x.globalAlpha = (tone === 'ink' ? 0.3 : 0.32) * (0.7 + a.high * 0.6);
      x.translate(-(Math.random() * 192) | 0, -(Math.random() * 192) | 0); x.fillStyle = pats[gi]; x.fillRect(0, 0, w + 192, h + 192); x.restore();
      // the texture never sits on project imagery: their rectangles are cut out of it
      for (var q = 0; q < PROT.length; q++) { var b = PROT[q].getBoundingClientRect(); if (b.bottom > 0 && b.top < h && b.right > 0 && b.left < w && b.width) x.clearRect(b.left, b.top, b.width, b.height); }
      return !still;
    });
    // slower computers: if the page can't hold 30 fps once settled, the texture stands still
    var lite = function () { still = true; H.classList.add('me-lite'); lastDraw = 0; api.kick(); };
    if ((navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2) || (navigator.deviceMemory && navigator.deviceMemory <= 2)) lite();
    else setTimeout(function () { if (D.hidden) return; var n = 0, t1 = now(); (function p() { n++; if (now() - t1 < 2000) requestAnimationFrame(p); else if (n / 2 < 30) lite(); })(); }, 9000);
  }

  var PROT = [];
  W.__meSys = { protect: function (els) { PROT = PROT.concat([].slice.call(els)); }, T: T, A: A, add: add, kick: kick, dots: dots, typeMask: typeMask, cur: cur, RM: RM, now: now, tone: function () { return tone; } };
  H.classList.add('me-sys');
  var start = function () { if (D.body) ambient(); else D.addEventListener('DOMContentLoaded', ambient); };
  start();
})();
