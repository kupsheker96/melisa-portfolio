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
  var HOME = W.__mePage === 'home';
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
  var slowB = 0, lastBeat = -1e4, beatN = 0;
  var DEV = null;   // a development-only override of the levels (me-dev.js, preview builds only)
  var follow = function (cur, target, dt, atk, rel) { var tau = target > cur ? atk : rel; return cur + (target - cur) * (1 - Math.exp(-dt / tau)); };
  function listen(t, dt) {
    if (RM) { A.on = A.bass = A.mid = A.high = A.energy = A.beat = 0; return; }   // reduced motion: the calm state, still
    var L = (DEV && DEV(t)) || raw() || { b: 0, m: 0, h: 0, on: 0 }, on = L.on || 0;
    A.on = follow(A.on, on, dt, 300, 900);
    A.bass = follow(A.bass, (L.b || 0) * on, dt, 70, 420);      // broad: quick to rise, slow to settle
    A.mid = follow(A.mid, (L.m || 0) * on, dt, 90, 380);
    A.high = follow(A.high, (L.h || 0) * on, dt, 40, 200);      // fine grain: lively
    A.energy = A.bass * 0.5 + A.mid * 0.3 + A.high * 0.2;
    slowB = follow(slowB, A.bass, dt, 900, 900);
    if (on > 0.5 && A.bass > 0.5 && A.bass > slowB * 1.28 && t - lastBeat > 300) { lastBeat = t; A.beat = 1; beatN++; }
    A.beat *= Math.exp(-dt / 220);
    // a phase that always moves (ambient), faster with the bass: the field drifts instead of jumping
    A.phase += dt * 0.001 * (0.12 + A.bass * 0.9);
  }

  /* ---------- one loop ---------- */
  var R = [], raf = 0, lastT = 0, fid = 0;
  var vis = function (r) { if (!r.el) return true; var b = r.el.getBoundingClientRect(); return b.bottom > -40 && b.top < W.innerHeight + 40 && b.width > 0; };
  function frame(t) {
    raf = 0; if (D.hidden) return;
    var dt = lastT ? Math.min(64, t - lastT) : 16; lastT = t;
    listen(t, dt); fid++;
    var any = false;
    for (var i = 0; i < R.length; i++) {
      var r = R[i]; if (!vis(r)) { r.off = true; continue; }
      r.off = false; r.t += dt;                                  // each renderer keeps its own clock: resumes, never restarts
      r.last = r.fn(r.t, dt, A); if (r.last !== false || r.always) any = true;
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


  /* ---------- the living surface: one audio-reactive halftone field for the whole page ----------
     Computed once per frame on the shared viewport grid (same pitch and alignment as every dot section), so whoever
     draws it (the ambient layer, the landing, About 1, About 2, the roles screen) draws the same dots at the same moment.
     Broad organic density from slow noise; the bass moves and swells it, the mids change dot size and how much of the
     surface is covered, the highs add a fine flicker to individual dots, strong beats light a few dense dots violet.
     The noise drifts with the scroll, so the surface travels with the page and never restarts per section. */
  var F = { P: 0, cols: 0, rows: 0, w: 0, h: 0, rad: null, vio: null, f: null, id: -1 }, LAT = 4, lat = null, latC = 0, latR = 0, LV = null, LB = null, LS = null, thrS = -9;
  function field() {
    if (F.id === fid && F.rad) return F;
    F.id = fid;
    var w = W.innerWidth, h = W.innerHeight, P = T.pitch();
    if (P !== F.P || w !== F.w || h !== F.h || !F.rad) {
      F.P = P; F.w = w; F.h = h; F.cols = Math.ceil(w / P) + 1; F.rows = Math.ceil(h / P) + 1;
      F.rad = new Float32Array(F.cols * F.rows); F.vio = new Uint8Array(F.cols * F.rows); F.f = new Float32Array(F.cols * F.rows);
      // (round 3) organic stippling: every cell gets a fixed, stable irregularity (no frame-to-frame jitter): an offset
      // from its grid point, a size of its own, one of three inks and a dither threshold that decides how dense the
      // texture has to be before it appears. Letters keep the regular grid; only the background is stippled.
      var nC = F.cols * F.rows; F.jx = new Float32Array(nC); F.jy = new Float32Array(nC); F.sz = new Float32Array(nC); F.al = new Uint8Array(nC); F.dt = new Float32Array(nC);
      for (var rq = 0; rq < F.rows; rq++) for (var cq = 0; cq < F.cols; cq++) {
        var iq = rq * F.cols + cq, wx = vn(cq * 0.13 + 7.7, rq * 0.13) - 0.5, wy = vn(cq * 0.13, rq * 0.13 + 3.3) - 0.5;   // a soft warp shared by neighbours
        F.jx[iq] = ((hash(cq + 0.31, rq + 0.77) - 0.5) * 0.62 + wx * 0.5) * P; F.jy[iq] = ((hash(cq + 0.59, rq + 0.13) - 0.5) * 0.62 + wy * 0.5) * P;
        F.sz[iq] = 0.55 + Math.pow(hash(cq + 0.17, rq + 0.41), 1.8) * 0.6; F.al[iq] = Math.floor(hash(cq + 0.83, rq + 0.29) * 3); F.dt[iq] = hash(cq + 0.47, rq + 0.91);
      }
      latC = Math.ceil(F.cols / LAT) + 2; latR = Math.ceil(F.rows / LAT) + 2; lat = new Float32Array(latC * latR);
    }
    var a = A, ph = a.phase, sy = 0, k = 0.003, n = latC * latR;   // (round 4) fixed to the screen, not the page: a film over the site
    if (!LV || LV.length !== n) { LV = new Float32Array(n); LB = new Float32Array(n); LS = new Float32Array(n); }
    for (var lr = 0; lr < latR; lr++) for (var lc = 0; lc < latC; lc++) {
      var nx = lc * LAT * P * k, ny = (lr * LAT * P + sy) * k, j = lr * latC + lc;
      LV[j] = fbm(nx + ph * 0.35, ny - ph * 0.22) * 0.7 + vn(nx * 2.7 - ph * 0.5 + 9.1, ny * 2.7 + 1.7) * 0.3;
      LB[j] = vn(nx * 0.45 - ph * 0.16 + 5.3, ny * 0.45 + ph * 0.05 + 3.1);
    }
    // every screen gets the same share of texture, whatever part of the noise it shows: the threshold follows the
    // quantile for the target coverage (more with energy), eased so scrolling never makes it jump. The bass then swells
    // the broad regions on top of it, so loud passages really do cover more of the surface.
    LS.set(LV); LS.sort();
    var cov = 0.16 + a.energy * 0.3, q = LS[Math.min(n - 1, Math.floor((1 - cov) * n))];
    thrS = thrS < -1 ? q : thrS + (q - thrS) * 0.12;
    for (var j2 = 0; j2 < n; j2++) lat[j2] = T.sm(cl((LV[j2] + a.bass * (LB[j2] - 0.35) * 0.3 - thrS) / 0.16));
    var rMax = P * T.dotMax / 2 * (0.45 + a.mid * 0.52), tt = now() / 1000, hi = a.high, bt = a.beat, cap = P * 0.3;
    for (var r = 0; r < F.rows; r++) {
      var gy = r / LAT, y0 = Math.floor(gy), fy = gy - y0;
      for (var c = 0; c < F.cols; c++) {
        var gx = c / LAT, x0 = Math.floor(gx), fx = gx - x0, i0 = y0 * latC + x0;
        var f = (lat[i0] * (1 - fx) + lat[i0 + 1] * fx) * (1 - fy) + (lat[i0 + latC] * (1 - fx) + lat[i0 + latC + 1] * fx) * fy, i = r * F.cols + c;
        // stippled: where the texture is thin only some dots appear (each at its own threshold), at varied sizes
        var rd = F.dt[i] < f * 1.1 ? rMax * (0.3 + 0.42 * f) * F.sz[i] : 0;   // (round 4) finer: about two thirds of Deploy 19's dot and less coverage
        if (hi > 0.02 && rd > 0) rd *= 1 + (vn(c * 0.7 + tt * 3.1, r * 0.7 - tt * 2.3) - 0.5) * hi * 0.8;   // the highs: a fine, smooth shimmer (no random jumps)
        F.f[i] = f; F.rad[i] = rd > cap ? cap : rd;
        F.vio[i] = bt > 0.08 && f > 0.45 && hash(c * 1.7 + beatN, r * 0.9) < bt * 0.05 ? 1 : 0;
      }
    }
    return F;
  }
  // dots of the field per surface: ink on paper, paper on ink, ink on violet; accents violet (soft violet on violet)
  var FCOL = { paper: 'rgba(18,18,20,.16)', ink: 'rgba(240,238,233,.14)', violet: 'rgba(18,18,20,.2)', soft: 'rgba(18,18,20,.16)' };
  // three inks per surface around the base strength (the stipple's opacity varies dot to dot)
  var FC3 = {}; (function () { var base = { paper: [18, 18, 20, .16], ink: [240, 238, 233, .14], violet: [18, 18, 20, .2], soft: [18, 18, 20, .16] }, m = [0.62, 1, 1.38];
    for (var k in base) { var b = base[k]; FC3[k] = m.map(function (x) { return 'rgba(' + b[0] + ',' + b[1] + ',' + b[2] + ',' + (b[3] * x).toFixed(3) + ')'; }); } })();
  var FVIO = { paper: 'rgba(128,80,237,.75)', ink: 'rgba(128,80,237,.85)', violet: 'rgba(187,166,245,.8)', soft: 'rgba(128,80,237,.7)' };

  // sections that draw the field themselves (on their own canvas, under their own content) own their part of the screen
  var OWN = [];
  // readable content the field steps back from (feathered), and pictures it never touches
  var AVS = [], AVQ = '.me-id,nav[aria-label="Main"],.me-mu,.cc-hd,.cc-tx,.me-arw,.me-yrs-t,.pf-band,.br-mq,.foot .fstate > div:first-child,.fgrid,.wmark,.foot > div:last-child,.ab1-ui .pg p,.ab1-ui .hd,.ab1-ui .ct,.ab2-ui .hd,.ab2-ui .cp,.ab2-ui .fin,[data-avoid]', avT = -1e4, BX = [], bxId = -1;
  // the boxes are the text itself (each element holding words), so the field shows between lines, rows and columns
  var hasText = function (e) { for (var n = e.firstChild; n; n = n.nextSibling) if (n.nodeType === 3 && /\S/.test(n.nodeValue)) return true; return false; };
  var WHOLE = /^(P|H1|H2|H3|BUTTON|SVG)$/;
  function collect() {
    var out = [];
    [].forEach.call(D.querySelectorAll(AVQ), function (c) {
      if (c.closest('x-dc')) return;
      if (WHOLE.test(c.tagName.toUpperCase()) || /\b(pf-band|wmark|me-arw|me-mu|cpy)\b/.test(c.className) || c.hasAttribute('data-avoid')) { out.push(c); return; }
      [].forEach.call(c.querySelectorAll('*'), function (e) {
        if (e.closest('.pf-band,.wmark') || (e.parentElement.closest('nav a'))) return;
        if (WHOLE.test(e.tagName.toUpperCase()) || /\bcpy\b/.test(e.className) || (e.tagName === 'A' && e.closest('nav'))) { if (!e.parentElement.closest('p,h1,h2,h3,button')) out.push(e); return; }
        if (hasText(e) && !e.parentElement.closest('p,h1,h2,h3,button')) out.push(e);
      });
      if (hasText(c)) out.push(c);
    });
    return out;
  }
  function boxes() {
    if (bxId === fid) return BX; bxId = fid;
    var t = now(); if (t - avT > 1500) { avT = t; AVS = collect(); }
    BX = []; var vh = W.innerHeight, vw = W.innerWidth, P = T.pitch();
    for (var i = 0; i < AVS.length; i++) {
      var e = AVS[i], b = e.getBoundingClientRect(); if (!b.width || !b.height || b.bottom < -60 || b.top > vh + 60 || b.right < -60 || b.left > vw + 60) continue;
      if (e.checkVisibility ? !e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true, opacityProperty: true, visibilityProperty: true }) : false) continue;
      if (e.closest('.pg:not(.on),.fin:not(.on),.cp:not(.on)')) continue;   // About 1 / About 2 text that is not showing yet
      // text covered by something else (the footer waiting under the page, a card under the next card) leaves no hole
      if (!(t - (e.__avT || -1e4) < 220)) {
        e.__avT = t; var cx = Math.min(vw - 2, Math.max(1, (b.left + b.right) / 2)), cy = Math.min(vh - 2, Math.max(1, (b.top + b.bottom) / 2)), tp = D.elementFromPoint(cx, cy);
        e.__avOk = !tp || tp === e || e.contains(tp) || tp.contains(e);
      }
      if (!e.__avOk) continue;
      var big = /\b(pf-band|wmark)\b/.test(e.className), fe = big ? P * 4 : Math.min(P * 3.2, Math.max(P * 2, b.height * 0.5));
      BX.push(b.left, b.top, b.right, b.bottom, fe, 0);
    }
    // (round 4) where a section draws its own dotted type on canvas, the film only thins out (it never competes with it)
    var SO = D.querySelectorAll('.ab1-ui .fig,.ab2-ui .fig,[data-film-soft]');
    for (var so = 0; so < SO.length; so++) { var sb = SO[so].getBoundingClientRect(); if (sb.width && sb.bottom > 0 && sb.top < vh) BX.push(sb.left, sb.top, sb.right, sb.bottom, P * 6, 2);
    }
    for (var q = 0; q < PROT.length; q++) { var r = protRect(PROT[q]); if (r && r[3] > 0 && r[1] < vh) BX.push(r[0], r[1], r[2], r[3], 0, 1); }
    // index the boxes by grid row, so each dot only looks at the few boxes near its row
    var nr = Math.ceil(vh / P) + 2; RB = []; for (var z = 0; z < nr; z++) RB.push([]);
    for (var k = 0; k < BX.length; k += 6) { var pad = BX[k + 5] === 1 ? P : BX[k + 4] * 1.5 + P, r0 = Math.max(0, Math.floor((BX[k + 1] - pad) / P)), r1 = Math.min(nr - 1, Math.floor((BX[k + 3] + pad) / P)); for (var rr = r0; rr <= r1; rr++) RB[rr].push(k); }
    return BX;
  }
  var RB = [];
  /* (Dec 12, fix) the part of a protected picture that is really on screen: none if it (or its card) is hidden, cut to
     its own and its card's clip masks, and cut where a later card of the deck already covers it. The texture and the dot
     layers used to cut holes for whole pictures that were hidden or covered, leaving flat dark rectangles. */
  var PR = { id: -1, m: null };
  function insetOf(el) { var c = el.style && el.style.clipPath; if (!c || c.indexOf('inset(') !== 0) return null; var v = c.slice(6, -1).trim().split(/\s+/).map(function (x) { return parseFloat(x) || 0; }); while (v.length < 4) v.push(v.length === 1 ? v[0] : v.length === 2 ? v[0] : v[1]); return v; }
  function protRect(el) {
    if (PR.id !== fid) { PR.id = fid; PR.m = new Map(); }
    if (PR.m.has(el)) return PR.m.get(el);
    var out = null, r = el.getBoundingClientRect();
    if (r.width && r.height && !(el.checkVisibility && !el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true, opacityProperty: true, visibilityProperty: true }))) {
      var L = r.left, T0 = r.top, R0 = r.right, B0 = r.bottom;
      [el, el.closest('.cc-in')].forEach(function (e) { if (!e) return; var v = insetOf(e); if (!v) return; var b = e === el ? r : e.getBoundingClientRect(); T0 = Math.max(T0, b.top + b.height * v[0] / 100); B0 = Math.min(B0, b.bottom - b.height * v[2] / 100); });
      var card = el.closest('.cc-card');
      for (var nx = card && card.nextElementSibling; nx; nx = nx.nextElementSibling) {
        if (!nx.classList || !nx.classList.contains('cc-card')) continue; var ni = nx.querySelector('.cc-in'); if (!ni || parseFloat(ni.style.opacity || '1') < 0.05) continue;
        var nb = ni.getBoundingClientRect(); if (nb.top < B0 && nb.bottom > T0) B0 = Math.min(B0, nb.top);
      }
      if (B0 - T0 > 1 && R0 - L > 1) out = [L, T0, R0, B0];
    }
    PR.m.set(el, out); return out;
  }
  // (round 4) canvas typography (the landing's letters) can hand the film a mask: 0 where the film must stay off
  var MASKS = [];
  // 0..1: how much of a field dot may show at x, y (viewport)
  function att(x, y, rad) {
    for (var mi = 0; mi < MASKS.length; mi++) { var mv = MASKS[mi](x, y); if (mv <= 0.05) return 0; if (mv < 1) { var kk = att0(x, y, rad); return kk * mv; } }
    return att0(x, y, rad);
  }
  function att0(x, y, rad) {
    var B = boxes(), k = 1, row = RB[Math.max(0, Math.min(RB.length - 1, Math.floor(y / T.pitch())))] || [];
    for (var ri = 0; ri < row.length; ri++) { var i = row[ri];
      var dx = Math.max(B[i] - x, 0, x - B[i + 2]), dy = Math.max(B[i + 1] - y, 0, y - B[i + 3]);
      if (B[i + 5] === 2) { var ds = Math.sqrt(dx * dx + dy * dy), us = 1 - Math.min(1, ds / B[i + 4]), soft = 1 - 0.7 * us * us * (3 - 2 * us); if (soft < k) k = soft; continue; }
      if (B[i + 5]) { if (dx * dx + dy * dy < (rad + 1.5) * (rad + 1.5)) return 0; continue; }
      if (dx > B[i + 4] * 1.5 || dy > B[i + 4] * 1.5) continue;
      if (dx === 0 && dy === 0) return 0;
      var d = Math.sqrt(dx * dx + dy * dy) - vn(x * 0.024, y * 0.024) * B[i + 4] * 1.2;   // an uneven, organic edge, never a ruled box
      if (d >= B[i + 4]) continue; if (d <= 0) return 0;
      var u = d / B[i + 4], s = u * u * (3 - 2 * u); if (s < k) k = s; if (k <= 0) return 0;
    }
    return k;
  }
  // the surface parts around the cursor, everywhere, with the shared reach (returns the dot's shrink factor; moves p)
  var PT = [0, 0];
  function part(X, Y) {
    PT[0] = X; PT[1] = Y; if (cur.act < 0.01) return 1;
    var dx = X - cur.sx, dy = Y - cur.sy, R0 = T.reach(), d2 = dx * dx + dy * dy; if (d2 >= R0 * R0) return 1;
    var d = Math.sqrt(d2) || 1, n = 1 - d / R0, pu = n * n * T.pitch() * 1.6 * cur.act / d; PT[0] = X + dx * pu; PT[1] = Y + dy * pu; return 1 - n * 0.3 * cur.act;
  }
  /* draws the field for the part of the viewport covered by a canvas whose top-left is at (ox, oy) on screen.
     skip(x, y) lets the section keep its own content clear (in viewport coordinates). */
  function fieldDots(x, ox, oy, w, h, tone, skip, scale) {
    var Fd = field(), P = Fd.P, c0 = Math.max(0, Math.floor(ox / P)), c1 = Math.min(Fd.cols - 1, Math.ceil((ox + w) / P)), r0 = Math.max(0, Math.floor(oy / P)), r1 = Math.min(Fd.rows - 1, Math.ceil((oy + h) / P));
    var ink = [[], [], []], vio = [], sc = scale || 1;
    for (var r = r0; r <= r1; r++) for (var c = c0; c <= c1; c++) {
      var i = r * Fd.cols + c, rd = Fd.rad[i] * sc; if (rd < 0.5) continue;
      var X = c * P + P / 2 + Fd.jx[i], Y = r * P + P / 2 + Fd.jy[i];
      if (X < ox || X >= ox + w || Y < oy || Y >= oy + h) continue;   // dots belong to whoever owns the spot they land on
      if (skip && skip(X, Y)) continue;
      var k = att(X, Y, rd); if (k <= 0.05) continue; rd *= k * part(X, Y); if (rd < 0.5) continue;
      (Fd.vio[i] ? vio : ink[Fd.al[i]]).push(PT[0] - ox, PT[1] - oy, rd);
    }
    var cs = FC3[tone] || FC3.ink; dots(x, ink[0], cs[0]); dots(x, ink[1], cs[1]); dots(x, ink[2], cs[2]); dots(x, vio, FVIO[tone] || FVIO.ink);
  }


  /* ---------- (Dec 12) the halftone material: one material, from separate dots to connected ink ----------
     A fine screen of points (a hex lattice gently warped by smooth noise, so no rows, columns or diagonals show) turns
     a continuous tone into dots whose area follows the tone, with a little stable variation in size (ink, not LEDs).
     A connectivity k (0..1, per point if wanted) lets dense dots grow and join: their radii swell past the spacing and
     small necks form between full neighbours, so connected forms emerge from the tone and dissolve back into dots as k
     falls. At rest k is low (separate dots, delicate edges); interactions raise it locally. ?ht=0 shows the old dots. */
  var HTON = W.__mePage === 'home' && !/[?&]ht=0\b/.test(location.search), SCR = {};   // the homepage only: About/CV keeps its approved texture
  function htScreen(key, w, h, P) {
    var s0 = SCR[key]; if (s0 && s0.w === w && s0.h === h && s0.P === P) return s0;
    var dy = P * 0.866, cols = Math.ceil(w / P) + 2, rows = Math.ceil(h / dy) + 2, n = cols * rows, X = new Float32Array(n), Y = new Float32Array(n), Hs = new Float32Array(n);
    for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) {
      var i = r * cols + c, bx = (c - 0.5 + (r & 1) * 0.5) * P, by = (r - 0.5) * dy;
      X[i] = bx + (vn(bx * 0.035 + 3.1, by * 0.035) - 0.5) * P * 0.84; Y[i] = by + (vn(bx * 0.035, by * 0.035 + 7.7) - 0.5) * P * 0.84; Hs[i] = hash(c + 0.37, r + 0.71);
    }
    s0 = SCR[key] = { w: w, h: h, P: P, dy: dy, cols: cols, rows: rows, n: n, x: X, y: Y, h1: Hs, T: new Float32Array(n), K: new Float32Array(n), nz: null }; return s0;
  }
  /* the material's dots are rasterised in script (an antialiased disc per point, joined as a union so necks never darken
     where they overlap) into a pixel buffer, then placed with one drawImage; tens of thousands of tiny path arcs cost
     far more to fill than this, above all on machines that draw canvases without the graphics card. */
  var RZ = {}, LUTS = {};
  function lutFor(col) {
    var L = LUTS[col]; if (L) return L;
    oc.fillStyle = '#000'; oc.fillStyle = col; var cs = String(oc.fillStyle), m = cs.match(/rgba?\(([^)]+)\)/), v;   // any CSS colour, normalised by the canvas
    if (m) v = m[1].split(',').map(parseFloat); else { var hx = parseInt(cs.slice(1), 16); v = [(hx >> 16) & 255, (hx >> 8) & 255, hx & 255, 1]; }
    var al = v.length > 3 ? v[3] : 1; L = new Uint32Array(256);
    for (var i = 0; i < 256; i++) L[i] = ((Math.round(i * al) << 24) | (v[2] << 16) | (v[1] << 8) | v[0]) >>> 0;
    return (LUTS[col] = L);
  }
  function rasterDots(x, lists, col, BRg) {
    var cw = x.canvas.width, ch = x.canvas.height; if (!cw || !ch) return;
    var m = x.getTransform(), sc = m.a, ox = m.e, oy = m.f, bx0 = 1e9, by0 = 1e9, bx1 = -1e9, by1 = -1e9, li, arr, i;
    for (li = 0; li < lists.length; li++) { arr = lists[li]; for (i = 0; i < arr.length; i += 3) { var X = arr[i] * sc + ox, Y = arr[i + 1] * sc + oy, R = arr[i + 2] * sc + 1;
      if (X - R < bx0) bx0 = X - R; if (X + R > bx1) bx1 = X + R; if (Y - R < by0) by0 = Y - R; if (Y + R > by1) by1 = Y + R; } }
    bx0 = Math.max(0, Math.floor(bx0)); by0 = Math.max(0, Math.floor(by0)); bx1 = Math.min(cw, Math.ceil(bx1)); by1 = Math.min(ch, Math.ceil(by1));
    var bw = bx1 - bx0, bh = by1 - by0; if (bw <= 0 || bh <= 0) return;
    var key = cw + 'x' + ch, z = RZ[key];
    if (!z) { var cv = D.createElement('canvas'); cv.width = cw; cv.height = ch; var cx = cv.getContext('2d'), img = cx.createImageData(cw, ch); z = RZ[key] = { cv: cv, cx: cx, img: img, u: new Uint32Array(img.data.buffer), a: new Uint8Array(cw * ch) }; }
    var A = z.a, U = z.u, L = lutFor(col), y, xx;
    for (y = by0; y < by1; y++) A.fill(0, y * cw + bx0, y * cw + bx1);
    for (li = 0; li < lists.length; li++) { arr = lists[li]; for (i = 0; i < arr.length; i += 3) {
      var r = arr[i + 2] * sc; if (r < 0.3) continue; var cx0 = arr[i] * sc + ox - 0.5, cy0 = arr[i + 1] * sc + oy - 0.5, re = r + 0.5;
      var ya = Math.max(by0, Math.ceil(cy0 - re)), yb = Math.min(by1 - 1, Math.floor(cy0 + re)), xa = Math.max(bx0, Math.ceil(cx0 - re)), xb = Math.min(bx1 - 1, Math.floor(cx0 + re)), r2i = (r - 0.5) > 0 ? (r - 0.5) * (r - 0.5) : 0, re2 = re * re, i2re = 127.5 / re;
      for (y = ya; y <= yb; y++) { var dy = y - cy0, dy2 = dy * dy, row = y * cw;
        for (xx = xa; xx <= xb; xx++) { var dx = xx - cx0, d2 = dx * dx + dy2; if (d2 >= re2) continue;
          var v = d2 <= r2i ? 255 : ((re2 - d2) * i2re) | 0, q = row + xx; if (v > A[q]) A[q] = v; } }
    } }
    // bridges: where two neighbouring dots are both full and the material is excited, they flow together through a
    // waisted neck that fattens with the excitement, like ink spreading between screen dots, then thins away again
    if (BRg && BRg.length) for (i = 0; i < BRg.length; i += 7) {
      var ax = BRg[i] * sc + ox - 0.5, ay = BRg[i + 1] * sc + oy - 0.5, ra = BRg[i + 2] * sc, ex = BRg[i + 3] * sc + ox - 0.5, ey = BRg[i + 4] * sc + oy - 0.5, rb = BRg[i + 5] * sc, g = BRg[i + 6];
      var vx = ex - ax, vy = ey - ay, ll = vx * vx + vy * vy; if (ll < 0.01) continue; var pin = 1 - g * 0.62;   // pinch at the waist: thin at first, almost straight when fully joined
      var mr = Math.max(ra, rb) + 0.5, ya2 = Math.max(by0, Math.ceil(Math.min(ay, ey) - mr)), yb2 = Math.min(by1 - 1, Math.floor(Math.max(ay, ey) + mr)), xa2 = Math.max(bx0, Math.ceil(Math.min(ax, ex) - mr)), xb2 = Math.min(bx1 - 1, Math.floor(Math.max(ax, ex) + mr));
      for (y = ya2; y <= yb2; y++) { var row2 = y * cw;
        for (xx = xa2; xx <= xb2; xx++) { var px = xx - ax, py = y - ay, tt = (px * vx + py * vy) / ll; if (tt <= 0.05 || tt >= 0.95) continue;
          var qx = px - vx * tt, qy = py - vy * tt, dd = Math.sqrt(qx * qx + qy * qy), wv = (ra * (1 - tt) + rb * tt) * (1 - pin * 4 * tt * (1 - tt)), cv2 = wv + 0.5 - dd; if (cv2 <= 0) continue;
          var v2 = cv2 >= 1 ? 255 : (cv2 * 255) | 0, q2 = row2 + xx; if (v2 > A[q2]) A[q2] = v2; } }
    }
    for (y = by0; y < by1; y++) { var o = y * cw; for (xx = bx0; xx < bx1; xx++) U[o + xx] = L[A[o + xx]]; }
    z.cx.putImageData(z.img, 0, 0, bx0, by0, bw, bh);
    x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(z.cv, bx0, by0, bw, bh, bx0, by0, bw, bh); x.restore();
  }
  // paint the points of rows r0..r1 / cols c0..c1 whose tone (s.T) is set; s.K holds connectivity (or kc for all)
  var HTA = [], HTN = [], HTB = [];
  function htPaint(x, s, c0, c1, r0, r1, color, kc, rmul, ox, oy) {
    var P = s.P, cols = s.cols, T = s.T, K = s.K, A = HTA, N = HTN, BR = HTB, half = P * 0.5 * (rmul || 1), thr = P * 0.36; A.length = 0; N.length = 0; BR.length = 0; ox = ox || 0; oy = oy || 0;
    for (var r = r0; r <= r1; r++) for (var c = c0; c <= c1; c++) {
      var i = r * cols + c, t = T[i]; if (t <= 0.012) continue;
      var k = kc < 0 ? K[i] : kc, rad = half * Math.sqrt(t) * (0.9 + 0.2 * s.h1[i]) * (1 + k * t * 0.14);
      if (rad < 0.22) continue; A.push(s.x[i] - ox, s.y[i] - oy, rad);
      if (k > 0.22 && rad > thr) {   // necks toward the three forward neighbours that are full too (only where the material is excited)
        for (var q = 0; q < 3; q++) { var j = q === 0 ? i + 1 : q === 1 ? ((r & 1) ? i + cols + 1 : i + cols) : ((r & 1) ? i + cols : i + cols - 1); if (j < 0 || j >= s.n) continue; var tj = T[j], kj = kc < 0 ? K[j] : kc; if (tj <= 0.2 || (kc < 0 ? K[j] : kc) <= 0.22) continue; var rj = half * Math.sqrt(tj) * (0.9 + 0.2 * s.h1[j]) * (1 + kj * tj * 0.14); if (rj <= thr) continue;
          var kk = Math.min(k, kj), gr = Math.min(1, (Math.min(rad, rj) - thr) / (P * 0.14)) * Math.min(1, (kk - 0.22) * 2.2);
          if (gr > 0.04) BR.push(s.x[i] - ox, s.y[i] - oy, rad, s.x[j] - ox, s.y[j] - oy, rj, gr); }
      }
    }
    if (HTQ) { for (var qa = 0; qa < A.length; qa++) HTQ.A.push(A[qa]); for (var qb = 0; qb < BR.length; qb++) HTQ.B.push(BR[qb]); return; }
    rasterDots(x, [A], color, BR);
  }
  var HTQ = null;
  function htBatch(x, color, fn) { HTQ = { A: [], B: [] }; try { fn(); } finally { var q = HTQ; HTQ = null; if (q.A.length) rasterDots(x, [q.A], color, q.B); } }
  /* type as halftone: a list of round particles (x, y, r), as the About scenes and the band already compute them, is
     spread into a smooth coverage field and printed through the material. The motion is untouched; only the look. */
  var DG = {};
  // the cursor's excitement for htInk: k rises within reach of the pointer (canvas coordinates), with a soft falloff
  function htNear(mx, my, R, amt) {
    if (!(amt > 0.01) || mx < -1e3) return null; var R2 = R * R;
    return function (X, Y) { var dx = X - mx, dy = Y - my, d2 = dx * dx + dy * dy; if (d2 >= R2) return 0; var u = 1 - Math.sqrt(d2) / R; return u * u * (3 - 2 * u) * amt; };
  }
  function htInk(x, arr, color, o) {
    if (!arr.length) return;
    var w = o.w, h = o.h, P = o.P || (W.innerWidth < 760 ? 3.6 : 4.4), cs = o.cell || 3.6, gw = Math.ceil(w / cs) + 3, gh = Math.ceil(h / cs) + 3, key = o.key || 'ink';
    var g = DG[key]; if (!g || g.gw !== gw || g.gh !== gh) g = DG[key] = { gw: gw, gh: gh, d: new Float32Array(gw * gh) };
    var d = g.d; d.fill(0);
    var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, area = cs * cs, sp = o.pitch || 10, full = Math.PI * Math.pow(sp * 0.46, 2) / (sp * sp);
    for (var i = 0; i < arr.length; i += 3) {
      var px = arr[i], py = arr[i + 1], rr = arr[i + 2]; if (rr <= 0) continue;
      if (px < x0) x0 = px; if (px > x1) x1 = px; if (py < y0) y0 = py; if (py > y1) y1 = py;
      var cov = Math.PI * rr * rr / (sp * sp) / full, gx = px / cs + 1, gy = py / cs + 1, ix = gx | 0, iy = gy | 0;
      // a soft 4x4 footprint (about one particle pitch), so the tone is continuous between particles
      for (var yy = -1; yy <= 2; yy++) { var wy = 1 - Math.abs(gy - (iy + yy)) / 2; if (wy <= 0) continue; var rowi = (iy + yy) * gw; if (iy + yy < 0 || iy + yy >= gh) continue;
        for (var xx = -1; xx <= 2; xx++) { var wx = 1 - Math.abs(gx - (ix + xx)) / 2; if (wx <= 0 || ix + xx < 0 || ix + xx >= gw) continue; d[rowi + ix + xx] += cov * wx * wy * 0.25 * (sp * sp) / area; } }
    }
    // spread each particle over about one pitch, so a filled letter reads as one continuous tone rather than a mottle
    var R = Math.max(1, Math.round(sp / cs * 0.7 * (o.blur || 1))), gx0 = Math.max(0, Math.floor(x0 / cs) - R - 2), gx1 = Math.min(gw - 1, Math.ceil(x1 / cs) + R + 3), gy0 = Math.max(0, Math.floor(y0 / cs) - R - 2), gy1 = Math.min(gh - 1, Math.ceil(y1 / cs) + R + 3), nb = 2 * R + 1, acc, cx, ry, q;
    var tmp = g.t && g.t.length >= Math.max(gw, gh) ? g.t : (g.t = new Float32Array(Math.max(gw, gh)));
    // a running-sum box blur, so a wide softening (o.blur, the intro's soft tonal field) costs no more than a narrow one
    for (ry = gy0; ry <= gy1; ry++) { var ro = ry * gw; for (cx = gx0; cx <= gx1; cx++) tmp[cx] = d[ro + cx];
      acc = 0; for (q = gx0; q <= Math.min(gx1, gx0 + R); q++) acc += tmp[q];
      for (cx = gx0; cx <= gx1; cx++) { d[ro + cx] = acc / nb; if (cx + R + 1 <= gx1) acc += tmp[cx + R + 1]; if (cx - R >= gx0) acc -= tmp[cx - R]; } }
    for (cx = gx0; cx <= gx1; cx++) { for (ry = gy0; ry <= gy1; ry++) tmp[ry] = d[ry * gw + cx];
      acc = 0; for (q = gy0; q <= Math.min(gy1, gy0 + R); q++) acc += tmp[q];
      for (ry = gy0; ry <= gy1; ry++) { d[ry * gw + cx] = acc / nb; if (ry + R + 1 <= gy1) acc += tmp[ry + R + 1]; if (ry - R >= gy0) acc -= tmp[ry - R]; } }
    var s = htScreen(key, w, h, P), pad = sp * 1.5 + R * cs, c0 = Math.max(0, Math.floor((x0 - pad) / P)), c1 = Math.min(s.cols - 1, Math.ceil((x1 + pad) / P) + 1), r0 = Math.max(0, Math.floor((y0 - pad) / s.dy)), r1 = Math.min(s.rows - 1, Math.ceil((y1 + pad) / s.dy) + 1);
    if (!s.nz) { s.nz = new Float32Array(s.n); for (var zi = 0; zi < s.n; zi++) s.nz[zi] = fbm(s.x[zi] * 0.009, s.y[zi] * 0.011); }
    var NZs = s.nz, hot = false, T = s.T, K = s.K, gain = o.gain || 2.5, ns = o.noise === undefined ? 0.12 : o.noise, kb = o.k || 0, kAt = o.kAt, ph = o.ph || 0;
    for (var r = r0; r <= r1; r++) for (var c = c0; c <= c1; c++) {
      var j = r * s.cols + c, X = s.x[j], Y = s.y[j], fx = X / cs + 1, fy = Y / cs + 1, ix2 = fx | 0, iy2 = fy | 0;
      if (ix2 < 0 || iy2 < 0 || ix2 >= gw - 1 || iy2 >= gh - 1) { T[j] = 0; continue; }
      var tx = fx - ix2, ty = fy - iy2, q0 = iy2 * gw + ix2, v = (d[q0] * (1 - tx) + d[q0 + 1] * tx) * (1 - ty) + (d[q0 + gw] * (1 - tx) + d[q0 + gw + 1] * tx) * ty;
      if (v <= 0.01) { T[j] = 0; continue; }
      var t = 1 - Math.exp(-v * gain); t *= 1 - ns + ns * 2 * NZs[j];   // organic tonal variation, stable in space (printed once per screen)
      T[j] = t > 1 ? 1 : t; K[j] = kb + (kAt ? kAt(X, Y) : 0); if (K[j] > 1) K[j] = 1;
      if (K[j] > 0.2) { var kE = cl((K[j] - 0.2) / 0.6); kE = kE * kE * (3 - 2 * kE); T[j] *= 1 - kE * 0.9; hot = true; }   // excited: the fine dots give way to the coarse ones
    }
    htPaint(x, s, c0, c1, r0, r1, color, -1, o.rmul || 1);
    if (!hot) return;
    // the expressive state: where the material is excited, the fine dots gather into a coarser screen whose dots grow
    // and flow together through gooey necks; as the excitement fades they part and shrink back into the fine print
    var s2 = htScreen(key + '~', w, h, P * 2.6), T2 = s2.T, K2 = s2.K, d0 = Math.max(0, Math.floor((x0 - pad) / s2.P)), d1 = Math.min(s2.cols - 1, Math.ceil((x1 + pad) / s2.P) + 1), e0 = Math.max(0, Math.floor((y0 - pad) / s2.dy)), e1 = Math.min(s2.rows - 1, Math.ceil((y1 + pad) / s2.dy) + 1);
    for (r = e0; r <= e1; r++) for (c = d0; c <= d1; c++) {
      j = r * s2.cols + c; X = s2.x[j]; Y = s2.y[j]; var kk2 = kb + (kAt ? kAt(X, Y) : 0); T2[j] = 0; K2[j] = 0; if (kk2 <= 0.2) continue;
      fx = X / cs + 1; fy = Y / cs + 1; ix2 = fx | 0; iy2 = fy | 0; if (ix2 < 0 || iy2 < 0 || ix2 >= gw - 1 || iy2 >= gh - 1) continue;
      tx = fx - ix2; ty = fy - iy2; q0 = iy2 * gw + ix2; v = (d[q0] * (1 - tx) + d[q0 + 1] * tx) * (1 - ty) + (d[q0 + gw] * (1 - tx) + d[q0 + gw + 1] * tx) * ty; if (v <= 0.01) continue;
      var e = cl((kk2 - 0.2) / 0.6); e = e * e * (3 - 2 * e); t = (1 - Math.exp(-v * gain)) * (0.85 + 0.3 * s2.h1[j]);
      T2[j] = Math.min(1, t * t) * e; K2[j] = Math.min(1, kk2);
    }
    htPaint(x, s2, d0, d1, e0, e1, color, -1, 0.84);
  }

  /* ---------- cursor, shared ---------- */
  var cur = { x: -1e4, y: -1e4, sx: -1e4, sy: -1e4, act: 0 };
  W.addEventListener('pointermove', function (e) { if (e.pointerType !== 'mouse') return; cur.x = e.clientX; cur.y = e.clientY; if (cur.sx < -1e3) { cur.sx = cur.x; cur.sy = cur.y; } kick(); }, { passive: true });
  D.addEventListener('pointerleave', function () { cur.x = cur.y = -1e4; });
  W.addEventListener('blur', function () { cur.x = cur.y = -1e4; });
  add(function (t, dt) {   // eases the shared cursor once per frame for everyone
    var k = 1 - Math.exp(-dt / 70);
    if (cur.x < -1e3) { cur.act += (0 - cur.act) * (1 - Math.exp(-dt / 220)); if (cur.act < 0.01) { cur.sx = cur.sy = -1e4; cur.act = 0; } cur.mv = cur.act > 0; return cur.mv; }
    cur.sx += (cur.x - cur.sx) * k; cur.sy += (cur.y - cur.sy) * k; cur.act += (1 - cur.act) * (1 - Math.exp(-dt / 180));
    cur.mv = Math.abs(cur.x - cur.sx) + Math.abs(cur.y - cur.sy) > 0.3 || cur.act < 0.99;   // (round 4) moving now, so renderers can rest while it is still
    return cur.mv;
  });

  /* ---------- the surface under each part of the viewport: paper, ink or violet ---------- */
  function toneAt(px, py) {
    var el = D.elementFromPoint(px, py), c = null;
    if (el && W.__meRolesFull && el.closest && el.closest('.me-yrs-s')) return 'violet';   // the roles screen is drawn violet on its canvas
    for (var e = el; e && e !== D.documentElement; e = e.parentElement) {
      if (e.classList && e.classList.contains('me-amb')) continue;
      var bg = getComputedStyle(e).backgroundColor, m = /rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?/.exec(bg);
      if (m && (m[4] === undefined || +m[4] > 0.5)) { c = [+m[1], +m[2], +m[3]]; break; }
    }
    if (!c) return 'ink';
    var lum = (0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]) / 255, vio = c[2] > c[1] + 60 && c[0] > c[1];
    return vio ? (lum > 0.6 ? 'soft' : 'violet') : lum > 0.6 ? 'paper' : 'ink';
  }
  var NB = 14, TONES = [], tone = 'ink', toneT = -1e4;
  function tones() { var h = W.innerHeight, w = W.innerWidth; for (var b = 0; b < NB; b++) TONES[b] = toneAt(w * 0.5, (b + 0.5) * h / NB); tone = TONES[NB >> 1]; }

  /* ---------- the ambient layer: the field everywhere no section draws it itself, and a light paper grain ---------- */
  function ambient() {
    if (EMB || HOME) return;   // (round 4) Home: grain, accents and stipple are one canvas, the film (filmLayer)
    var cv = D.createElement('canvas'); cv.className = 'me-amb'; cv.setAttribute('aria-hidden', 'true'); D.body.appendChild(cv);
    var x = cv.getContext('2d'); if (!x) return;
    var w = 0, h = 0, dpr = 1, G = [], still = RM, lastDraw = -1e4, lastY = -1;
    // three grain tiles, so the grain changes character without being regenerated
    for (var g = 0; g < 3; g++) {
      var c = D.createElement('canvas'); c.width = c.height = 192; var gx = c.getContext('2d'), im = gx.createImageData(192, 192);
      for (var i = 0; i < im.data.length; i += 4) { var v = Math.random(), lt = v > 0.5; im.data[i] = im.data[i + 1] = im.data[i + 2] = lt ? 255 : 0; im.data[i + 3] = Math.pow(Math.abs(v - 0.5) * 2, 4 - g) * (lt ? 90 : 150); }
      gx.putImageData(im, 0, 0); G.push(c);
    }
    var pats = null;
    var size = function () { dpr = Math.min(1.5, W.devicePixelRatio || 1); w = W.innerWidth; h = W.innerHeight; cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); pats = G.map(function (c) { return x.createPattern(c, 'repeat'); }); lastY = -1; };
    size(); W.addEventListener('resize', size);
    var api = add(function (t, dt, a) {
      var y = W.scrollY;
      if (still && y === lastY && lastDraw > 0) return false;     // still (reduced motion, slow computer): redrawn only when the page moves
      if (!still && t - lastDraw < 33) return true;                 // ~30 fps is plenty for texture
      lastDraw = t; lastY = y;
      if (t - toneT > 300 || still) { toneT = t; if (HOME) tones(); else tone = toneAt(w / 2, h / 2); }
      x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, w, h);
      if (!HOME) return legacy(t, a);   // About / CV keeps the approved texture of Deploy 17 unchanged
      // (round 4) Home: this layer only carries the paper grain and the violet beat accents; the stipple itself is the
      // film (filmLayer below), which needs no knowledge of the surface underneath
      if (a.beat > 0.08) {
        var Fd = field(), P = Fd.P, L = { paper: [], ink: [], violet: [], soft: [] };
        for (var i = 0; i < Fd.rad.length; i++) { if (!Fd.vio[i] || Fd.rad[i] < 0.5) continue; var c = i % Fd.cols, r = (i / Fd.cols) | 0, X = c * P + P / 2 + Fd.jx[i], Y = r * P + P / 2 + Fd.jy[i];
          var k = att(X, Y, Fd.rad[i]); if (k <= 0.05) continue; L[TONES[Math.min(NB - 1, Math.max(0, Math.floor(Y / h * NB)))] || 'ink'].push(X, Y, Fd.rad[i] * k * 1.15); }
        for (var tk in L) dots(x, L[tk], FVIO[tk]);
      }
      var gi = a.high > 0.55 ? 2 : a.high > 0.25 ? 1 : 0;
      x.save(); x.globalAlpha = 0.11 + a.high * 0.09;
      x.translate(-(Math.random() * 192) | 0, -(Math.random() * 192) | 0); x.fillStyle = pats[gi]; x.fillRect(0, 0, w + 192, h + 192); x.restore();
      for (var p = 0; p < PROT.length; p++) { var b = protRect(PROT[p]); if (b && b[3] > 0 && b[1] < h && b[2] > 0 && b[0] < w) x.clearRect(b[0], b[1], b[2] - b[0], b[3] - b[1]); }
      return !still;
    });
    // Deploy 17's texture, kept for About / CV: a faint broad halftone and the analog grain
    var legacy = function (t, a) {
      var P = 16, ph = a.phase, col = { paper: 'rgba(18,18,20,', ink: 'rgba(240,238,233,', violet: 'rgba(18,18,20,', soft: 'rgba(18,18,20,' }[tone] || 'rgba(240,238,233,', den = 0.6 + a.mid * 0.5, arr = [];
      for (var yy = P / 2; yy < h; yy += P) for (var xx = P / 2; xx < w; xx += P) { var n = fbm(xx * 0.0042 + ph * 0.6, yy * 0.0042 - ph * 0.35) - 0.45 + a.bass * 0.18; if (n <= 0) continue; arr.push(xx, yy, Math.min(P * 0.42, n * P * 0.9 * den)); }
      dots(x, arr, col + (tone === 'ink' ? 0.035 : 0.045).toFixed(3) + ')');
      if (a.beat > 0.05) { var vv = []; for (var k = 0; k < arr.length; k += 3) if (hash(arr[k], arr[k + 1] + Math.floor(t / 600)) < 0.06) vv.push(arr[k], arr[k + 1], arr[k + 2] * 1.1); dots(x, vv, 'rgba(128,80,237,' + (0.22 * a.beat).toFixed(3) + ')'); }
      var gi = a.high > 0.55 ? 2 : a.high > 0.25 ? 1 : 0;
      x.save(); x.globalAlpha = (tone === 'ink' ? 0.3 : 0.32) * (0.7 + a.high * 0.6);
      x.translate(-(Math.random() * 192) | 0, -(Math.random() * 192) | 0); x.fillStyle = pats[gi]; x.fillRect(0, 0, w + 192, h + 192); x.restore();
      for (var q = 0; q < PROT.length; q++) { var b = protRect(PROT[q]); if (b && b[3] > 0 && b[1] < h && b[2] > 0 && b[0] < w) x.clearRect(b[0], b[1], b[2] - b[0], b[3] - b[1]); }
      return !still;
    };
    W.addEventListener('scroll', function () { if (still) api.kick(); }, { passive: true });
    // slower computers: if the page can't hold 30 fps once settled, the texture stands still
    // (round 4) on Home a slow computer no longer freezes the texture (that is what made it look static on the cards):
    // it lowers the frame rate and resolution instead; About / CV keeps Deploy 17's behaviour
    var lite = function () { H.classList.add('me-lite'); LITE = true; if (!HOME) { still = true; lastDraw = 0; lastY = -1; } api.kick(); };
    if ((navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2) || (navigator.deviceMemory && navigator.deviceMemory <= 2)) lite();
    else setTimeout(function () { if (D.hidden) return; var n = 0, t1 = now(); (function p() { n++; if (now() - t1 < 2000) requestAnimationFrame(p); else if (n / 2 < 30) lite(); })(); }, 9000);
  }

  var PROT = [], LITE = false;

  /* ---------- (round 4) the film: one fixed, transparent canvas over the whole homepage ----------
     Like a printed film laid over the screen: the stipple is fixed to the viewport and keeps its own time while the
     site scrolls underneath, so nothing resets or jumps between sections. It is drawn in the palette's neutral grey,
     which reads on paper, ink and violet alike, so it needs no knowledge of the surface under it. It never takes the
     pointer. The cursor's traces live in it too. */
  var TR = { n: 0, max: 900, x: null, y: null, vx: null, vy: null, life: null, span: null, r: null, lx: -1, ly: -1, lt: 0 };
  function filmLayer() {
    if (EMB || !HOME) return;
    var cv = D.createElement('canvas'); cv.className = 'me-film'; cv.setAttribute('aria-hidden', 'true'); D.body.appendChild(cv);
    var x = cv.getContext('2d'); if (!x) return;
    var w = 0, h = 0, dpr = 1, last = -1e4, lastY = -1;
    var GR = [], pats = null, toneT = -1e4;
    for (var g = 0; g < 3; g++) {   // the paper grain (as before), three tiles
      var gc = D.createElement('canvas'); gc.width = gc.height = 192; var gx = gc.getContext('2d'), im = gx.createImageData(192, 192);
      for (var gi = 0; gi < im.data.length; gi += 4) { var gv = Math.random(), lt = gv > 0.5; im.data[gi] = im.data[gi + 1] = im.data[gi + 2] = lt ? 255 : 0; im.data[gi + 3] = Math.pow(Math.abs(gv - 0.5) * 2, 4 - g) * (lt ? 90 : 150); }
      gx.putImageData(im, 0, 0); GR.push(gc);
    }
    var size = function () { dpr = LITE ? 1 : Math.min(1.5, W.devicePixelRatio || 1); w = W.innerWidth; h = W.innerHeight; cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); lastY = -1; pats = GR.map(function (c) { return x.createPattern(c, 'repeat'); }); };
    size(); W.addEventListener('resize', size);
    // the palette's neutral grey sits between paper and ink, so the same dot reads darker on paper, lighter on ink and as a
    // soft grey speck on violet: no blending and no sampling of what is underneath (a blend mode cost too much per frame)
    var G3 = ['rgba(133,133,137,.26)', 'rgba(133,133,137,.38)', 'rgba(133,133,137,.5)'];   // three strengths of the stipple
    var GT = ['rgba(133,133,137,.34)', 'rgba(133,133,137,.52)', 'rgba(133,133,137,.7)'];    // the cursor's trace, a little stronger
    TR.x = new Float32Array(TR.max); TR.y = new Float32Array(TR.max); TR.vx = new Float32Array(TR.max); TR.vy = new Float32Array(TR.max); TR.life = new Float32Array(TR.max); TR.span = new Float32Array(TR.max); TR.r = new Float32Array(TR.max);
    /* (Dec 14, V2 cleanup) the film's strength follows the section on screen: full over the two approved sections
       (About 1's Industrial Design + Psychology sequence and the footer), none over About 2 (a clean background for its
       figure and text), and a light trace everywhere else, so surfaces and type read sharp. Where it is light it is
       also drawn less often. */
    var FX = { a1: null, a2: null, tail: null, mc: null, m: -1 }, pk = function (q) { return [].filter.call(D.querySelectorAll(q), function (e) { return !e.closest('x-dc'); })[0] || null; };
    var weight = function () {
      var vh = W.innerHeight; FX.a1 = FX.a1 || pk('.ab1'); FX.a2 = FX.a2 || pk('.ab2'); FX.tail = FX.tail || pk('.cc-tail'); FX.mc = FX.mc || pk('.mainc');
      var vis = function (e) { if (!e) return 0; var r = e.getBoundingClientRect(); return cl((Math.min(vh, r.bottom) - Math.max(0, r.top)) / vh); };
      var a1 = vis(FX.a1), fo = FX.mc ? cl((vh - FX.mc.getBoundingClientRect().bottom) / (vh * 0.6)) : 0, a2 = 0;
      if (FX.a2 && FX.tail) { var tb = FX.tail.getBoundingClientRect().bottom, ab = FX.a2.getBoundingClientRect().bottom; a2 = cl((vh * 0.9 - tb) / (vh * 0.5)) * cl(ab / (vh * 0.5)); }
      var ss = function (v) { v = cl(v); return v * v * (3 - 2 * v); }, m = 0.3 * (1 - a2); return m + (1 - m) * Math.max(ss(a1 * 1.6), ss(fo));
    };
    var api = add(function (t, dt, a) {
      var mw = HOME ? weight() : 1; if (Math.abs(mw - FX.m) > 0.01) { FX.m = mw; cv.style.opacity = mw.toFixed(2); }
      var live = TR.n > 0, gap = RM ? 0 : LITE ? 50 : live ? 0 : mw < 0.6 ? 66 : 33;   // 30 fps for the texture (15 where it is light), every frame while a trace is moving
      if (RM) { if (W.scrollY === lastY && last > 0) return false; lastY = W.scrollY; }
      else if (t - last < gap) return true;
      var fdt = Math.min(64, t - last); last = t;
      x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, w, h);
      var Fd = HTON ? { rows: 0, cols: 0, rad: [], vio: [], P: T.pitch() } : field(), P = Fd.P, L = [[], [], []];
      if (HTON) htBackground(x, w, h, a, dpr);
      for (var r = 0; r < Fd.rows; r++) for (var c = 0; c < Fd.cols; c++) {
        var i = r * Fd.cols + c, rd = Fd.rad[i]; if (rd < 0.4 || Fd.vio[i]) continue;
        var X = c * P + P / 2 + Fd.jx[i], Y = r * P + P / 2 + Fd.jy[i];
        var k = att(X, Y, rd); if (k <= 0.05) continue; rd *= k * part(X, Y); if (rd < 0.4) continue;
        L[Fd.al[i]].push(PT[0], PT[1], rd);
      }
      dots(x, L[0], G3[0]); dots(x, L[1], G3[1]); dots(x, L[2], G3[2]);
      if (TR.n) trace(x, fdt / 1000, a, GT);
      // the violet accents on strong beats (they need to know the surface: violet on paper and ink, soft violet on violet)
      if (a.beat > 0.08 && !HTON) {
        if (t - toneT > 300) { toneT = t; tones(); }
        var VA = { paper: [], ink: [], violet: [], soft: [] };
        for (var vi = 0; vi < Fd.rad.length; vi++) { if (!Fd.vio[vi] || Fd.rad[vi] < 0.5) continue; var vc = vi % Fd.cols, vr = (vi / Fd.cols) | 0, VX = vc * P + P / 2 + Fd.jx[vi], VY = vr * P + P / 2 + Fd.jy[vi];
          var vk = att(VX, VY, Fd.rad[vi]); if (vk <= 0.05) continue; VA[TONES[Math.min(NB - 1, Math.max(0, Math.floor(VY / h * NB)))] || 'ink'].push(VX, VY, Fd.rad[vi] * vk * 1.15); }
        for (var tk in VA) dots(x, VA[tk], FVIO[tk]);
      }
      // the paper grain, as in Deploy 19; never over pictures
      var gq = a.high > 0.55 ? 2 : a.high > 0.25 ? 1 : 0;
      x.save(); x.globalAlpha = 0.11 + a.high * 0.09; x.translate(-(Math.random() * 192) | 0, -(Math.random() * 192) | 0); x.fillStyle = pats[gq]; x.fillRect(0, 0, w + 192, h + 192); x.restore();
      for (var pp = 0; pp < PROT.length; pp++) { var pb = protRect(PROT[pp]); if (pb && pb[3] > 0 && pb[1] < h && pb[2] > 0 && pb[0] < w) x.clearRect(pb[0], pb[1], pb[2] - pb[0], pb[3] - pb[1]); }
      return !RM;
    });
    TR.kick = api.kick;
    var goLite = function () { H.classList.add('me-lite'); LITE = true; size(); api.kick(); };
    if ((navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2) || (navigator.deviceMemory && navigator.deviceMemory <= 2)) goLite();
    else setTimeout(function () { if (D.hidden) return; var n = 0, t1 = now(); (function p() { n++; if (now() - t1 < 2000) requestAnimationFrame(p); else if (n / 2 < 30) goLite(); })(); }, 9000);
  }

  /* (Dec 12) the background as a fine analog print: a slowly flowing tonal field (fixed to the screen) printed through
     the halftone material in the palette's neutral grey, mostly empty paper. The music moves the field rather than the
     dots: energy speeds the flow and widens the warp (the shapes travel and fold), the mids and bass lift the tone a
     little; coverage hardly grows, so loud passages flow instead of darkening. Near the cursor the dots grow and join. */
  var BL = null, BLc = 0, BLr = 0, BG = 18;
  /* Drawn in three horizontal bands into a buffer, one band per film frame, so a full print costs a third per frame; the
     avoid zones (text, pictures) are applied to the whole buffer every frame through a small soft mask, and the cursor's
     neighbourhood is printed fresh every frame, so neither lags behind the scroll or the pointer. */
  var HB = null, HBx = null, HBb = 0, HBn = 3, AM = null, AMx = null, AMi = null, AMv = null, AMk = null;
  function bgTone(s, i, thrK) {   // tone of one screen point from the flowing lattice (no cursor, no avoid zones)
    var X2 = s.x[i], Y2 = s.y[i], gx = X2 / BG, gy = Y2 / BG, ix = gx < 0 ? 0 : gx | 0, iy = gy < 0 ? 0 : gy | 0, tx = gx - ix, ty = gy - iy, q = iy * BLc + ix;
    if (ix >= BLc - 1 || iy >= BLr - 1) return 0;
    return (BL[q] * (1 - tx) + BL[q + 1] * tx) * (1 - ty) + (BL[q + BLc] * (1 - tx) + BL[q + BLc + 1] * tx) * ty;
  }
  function htBackground(x, w, h, a, dpr) {
    var P = w < 760 ? 3.2 : 3.6, s = htScreen('bg', w, h, P), lc = Math.ceil(w / BG) + 2, lr = Math.ceil(h / BG) + 2, full = false;
    if (!BL || BLc !== lc || BLr !== lr) { BL = new Float32Array(lc * lr); BLc = lc; BLr = lr; full = true; }
    var bw = Math.round(w * dpr), bh = Math.round(h * dpr);
    if (!HB) { HB = D.createElement('canvas'); HBx = HB.getContext('2d'); }
    if (HB.width !== bw || HB.height !== bh) { HB.width = bw; HB.height = bh; full = true; }
    if (full || HBb === 0) {   // the flowing field, once per full pass
      var fl = a.phase, wa = 90 + 230 * a.energy, thr = 0.64 - a.energy * 0.035, amp = 0.32 + a.mid * 0.18 + a.bass * 0.08;
      for (var r = 0; r < lr; r++) for (var c = 0; c < lc; c++) {
        var X = c * BG, Y = r * BG, wx = (vn(X * 0.0015 + fl * 0.07, Y * 0.0015) - 0.5) * wa, wy = (vn(X * 0.0015, Y * 0.0015 + 4 + fl * 0.06) - 0.5) * wa;
        var b = fbm((X + wx) * 0.0026 + fl * 0.16, (Y + wy) * 0.0032 - fl * 0.05), u = cl((b - thr) / 0.2);
        BL[r * lc + c] = u * u * (3 - 2 * u) * amp;
      }
    }
    var T = s.T, K = s.K, bt = a.beat, COL = 'rgba(133,133,137,.44)';
    for (var bi = full ? 0 : HBb; bi < (full ? HBn : HBb + 1); bi++) {
      var y0 = Math.floor(bi * h / HBn), y1 = bi === HBn - 1 ? h + 6 : Math.floor((bi + 1) * h / HBn), r0 = Math.max(0, Math.floor(y0 / s.dy) - 1), r1 = Math.min(s.rows - 1, Math.ceil(y1 / s.dy) + 2), vio = [];
      for (var rr = r0; rr <= r1; rr++) for (var cc = 0; cc < s.cols; cc++) {
        var i = rr * s.cols + cc, t = bgTone(s, i); K[i] = 0;
        T[i] = t > 0.012 ? Math.min(1, t) : 0;
        if (bt > 0.12 && t > 0.3 && s.h1[i] < bt * 0.012) vio.push(s.x[i], s.y[i], P * 0.45);
      }
      HBx.save(); HBx.setTransform(dpr, 0, 0, dpr, 0, 0); HBx.beginPath(); HBx.rect(0, y0 === 0 ? -6 : y0, w, y1 - y0 + (y0 === 0 ? 6 : 0)); HBx.clip();
      HBx.clearRect(0, y0 - 6, w, y1 - y0 + 12); htPaint(HBx, s, 0, s.cols - 1, r0, r1, COL, -1, 1); if (vio.length) dots(HBx, vio, 'rgba(128,80,237,.8)');
      HBx.restore();
    }
    HBb = (HBb + 1) % HBn;
    x.drawImage(HB, 0, 0, w, h);
    // the avoid zones, every frame: a coarse soft mask (one value per 18 px) taken out of the print
    if (!AM || AM.width !== lc || AM.height !== lr) { AM = D.createElement('canvas'); AM.width = lc; AM.height = lr; AMx = AM.getContext('2d'); AMi = AMx.createImageData(lc, lr); }
    var ad = AMi.data, any = false, MV = AMv && AMv.length === lc * lr ? AMv : (AMv = new Float32Array(lc * lr)), MAk = AMk && AMk.length === lc * lr ? AMk : (AMk = new Float32Array(lc * lr));
    for (var r2 = 0; r2 < lr; r2++) for (var c2 = 0; c2 < lc; c2++) MV[r2 * lc + c2] = 1 - att(c2 * BG, r2 * BG, P * 0.5);
    for (r2 = 0; r2 < lr; r2++) for (c2 = 0; c2 < lc; c2++) {   // softened over the neighbouring cells, so a zone fades out unevenly, never along a ruled line
      var sm9 = 0, wt = 0;
      for (var dr = -2; dr <= 2; dr++) for (var dc = -2; dc <= 2; dc++) { var rr2 = r2 + dr, cc2 = c2 + dc; if (rr2 < 0 || cc2 < 0 || rr2 >= lr || cc2 >= lc) continue; var ww = (3 - Math.abs(dr)) * (3 - Math.abs(dc)); sm9 += MV[rr2 * lc + cc2] * ww; wt += ww; }
      var bl = sm9 / wt, wav = vn(c2 * 0.33 + 5.1, r2 * 0.33), m9 = Math.max(MV[r2 * lc + c2] * (0.55 + 0.45 * wav), cl((bl * (0.6 + 0.9 * wav) - 0.08) * 1.6)), o = (r2 * lc + c2) * 4, al = Math.round(Math.min(1, m9) * 255);
      ad[o] = ad[o + 1] = ad[o + 2] = 0; ad[o + 3] = al; MAk[r2 * lc + c2] = al / 255; if (al) any = true;
    }
    if (any) { AMx.putImageData(AMi, 0, 0); x.save(); x.globalCompositeOperation = 'destination-out'; x.imageSmoothingEnabled = true; x.drawImage(AM, 0, 0, lc, lr, 0, 0, lc * BG, lr * BG); x.restore(); }
    // the cursor's neighbourhood, printed fresh: nearby dots grow and join, then the print returns to rest
    if (cur.act > 0.01 && !RM && cur.sx > -1e3) {
      var R0 = T0reach() * 1.25, R2 = R0 * R0, cx0 = Math.max(0, Math.floor((cur.sx - R0) / P) - 1), cx1 = Math.min(s.cols - 1, Math.ceil((cur.sx + R0) / P) + 2), ry0 = Math.max(0, Math.floor((cur.sy - R0) / s.dy) - 1), ry1 = Math.min(s.rows - 1, Math.ceil((cur.sy + R0) / s.dy) + 2);
      if (cx0 <= cx1 && ry0 <= ry1) {
        for (var r3 = ry0; r3 <= ry1; r3++) for (var c3 = cx0; c3 <= cx1; c3++) {
          var j = r3 * s.cols + c3, X3 = s.x[j], Y3 = s.y[j], t3 = bgTone(s, j), k3 = 0, dx = X3 - cur.sx, dy = Y3 - cur.sy, d2 = dx * dx + dy * dy;
          if (d2 < R2) { var u2 = 1 - Math.sqrt(d2) / R0, f = u2 * u2 * (3 - 2 * u2) * cur.act; t3 = t3 + (0.35 + t3) * f * 0.8; k3 = f * 0.9; }
          if (t3 <= 0.012) { T[j] = 0; continue; }
          var mgx = X3 / BG - 0.5, mgy = Y3 / BG - 0.5, mix0 = Math.max(0, Math.min(lc - 2, mgx | 0)), miy = Math.max(0, Math.min(lr - 2, mgy | 0)), mfx = cl(mgx - mix0), mfy = cl(mgy - miy), mq = miy * lc + mix0;
          var ka = 1 - ((AMk[mq] * (1 - mfx) + AMk[mq + 1] * mfx) * (1 - mfy) + (AMk[mq + lc] * (1 - mfx) + AMk[mq + lc + 1] * mfx) * mfy);   // the same soft mask as the rest of the print, so the patch never shows its edge
          T[j] = ka <= 0.05 ? 0 : Math.min(1, t3 * ka); K[j] = k3;
        }
        x.save(); x.beginPath(); x.arc(cur.sx, cur.sy, R0, 0, Math.PI * 2); x.clip(); x.clearRect(cur.sx - R0, cur.sy - R0, R0 * 2, R0 * 2);
        htPaint(x, s, cx0, cx1, ry0, ry1, COL, -1, 1); x.restore();
        for (r3 = ry0; r3 <= ry1; r3++) for (c3 = cx0; c3 <= cx1; c3++) K[r3 * s.cols + c3] = 0;
      }
    }
  }
  function T0reach() { return T.reach(); }

  /* the cursor's trace: fine stipple left where the pointer passes, more diffuse the faster it moves; each grain drifts
     outward a little, slows, and fades over one to two seconds. A fixed pool of 900 grains, oldest replaced first. */
  function trace(x, dts, a, GT) {
    var n = TR.n, B = [[], [], []], drag = Math.exp(-dts * 2.6), j = 0;
    for (var i = 0; i < n; i++) {
      TR.life[i] -= dts; if (TR.life[i] <= 0) continue;
      TR.vx[i] *= drag; TR.vy[i] *= drag; TR.x[i] += TR.vx[i] * dts; TR.y[i] += TR.vy[i] * dts;
      if (j !== i) { TR.x[j] = TR.x[i]; TR.y[j] = TR.y[i]; TR.vx[j] = TR.vx[i]; TR.vy[j] = TR.vy[i]; TR.life[j] = TR.life[i]; TR.span[j] = TR.span[i]; TR.r[j] = TR.r[i]; }
      var u = TR.life[j] / TR.span[j], rr = TR.r[j] * (0.55 + 0.45 * u) * (1 + a.high * 0.25), k = att(TR.x[j], TR.y[j], rr);
      if (k > 0.05) B[u > 0.66 ? 2 : u > 0.33 ? 1 : 0].push(TR.x[j], TR.y[j], rr * k);
      j++;
    }
    TR.n = j;
    dots(x, B[0], GT[0]); dots(x, B[1], GT[1]); dots(x, B[2], GT[2]);
  }
  var FOOTZ = null;
  function spawnTrace(e) {
    return;   // (Dec 12) the dotted cursor trail is retired; the cursor now acts on the material itself
    if (RM || !TR.x || e.pointerType !== 'mouse') return;
    var X = e.clientX, Y = e.clientY, t = now();
    if (TR.lx < 0 || t - TR.lt > 120) { TR.lx = X; TR.ly = Y; TR.lt = t; return; }
    var dx = X - TR.lx, dy = Y - TR.ly, d = Math.sqrt(dx * dx + dy * dy), dtm = Math.max(8, t - TR.lt), sp = d / dtm;   // px per ms
    TR.lx = X; TR.ly = Y; TR.lt = t; if (d < 1.5) return;
    // the footer's own interaction takes precedence in its area
    FOOTZ = FOOTZ || D.querySelector('footer .wmark'); if (FOOTZ) { var fb = FOOTZ.getBoundingClientRect(); if (Y > fb.top - 40 && Y < fb.bottom + 20) return; }
    var cnt = Math.min(14, Math.ceil(d / 4)), spread = 1.5 + Math.min(9, sp * 5), life = 0.9 + Math.min(0.9, sp * 0.5);
    for (var q = 0; q < cnt; q++) {
      var i = TR.n < TR.max ? TR.n++ : Math.floor(Math.random() * TR.max), f = Math.random(), ang = Math.random() * 6.2832, rad = Math.sqrt(Math.random()) * spread;
      TR.x[i] = X - dx * f + Math.cos(ang) * rad; TR.y[i] = Y - dy * f + Math.sin(ang) * rad;
      TR.vx[i] = Math.cos(ang) * (6 + Math.random() * 14) + dx / dtm * 18; TR.vy[i] = Math.sin(ang) * (6 + Math.random() * 14) + dy / dtm * 18;
      TR.span[i] = TR.life[i] = life * (0.6 + Math.random() * 0.6); TR.r[i] = 0.5 + Math.random() * 0.9;
    }
    if (TR.kick) TR.kick();
  }
  W.addEventListener('pointermove', spawnTrace, { passive: true });

  W.__meSys = { protect: function (els) { PROT = PROT.concat([].slice.call(els)); }, T: T, A: A, add: add, kick: kick, dots: dots, typeMask: typeMask, cur: cur, RM: RM, now: now,
    tone: function () { return tone; }, field: field, fieldDots: fieldDots, att: att, part: part, PT: PT, own: function (fn) { OWN.push(fn); }, mask: function (fn) { MASKS.push(fn); }, rect: function (el) { if (!el) return null; if (el.__rf !== fid) { el.__rf = fid; el.__rc = el.getBoundingClientRect(); } return el.__rc; }, HT: HTON, htInk: htInk, htNear: htNear, htBatch: htBatch, htScreen: htScreen, htPaint: htPaint, FCOL: FCOL, FC3: FC3, FVIO: FVIO,
    dev: function (fn) { DEV = fn; kick(); }, _active: function () { return R.map(function (r) { return (r.el ? (r.el.className || r.el.id) : 'none') + ':' + (r.off ? 'off' : r.last); }); }, _boxes: function () { return { B: boxes().slice(), els: AVS.map(function (e) { return e.className || e.tagName; }) }; } };
  H.classList.add('me-sys');
  var start = function () { var go = function () { ambient(); filmLayer(); }; if (D.body) go(); else D.addEventListener('DOMContentLoaded', go); };
  start();
  // development only: ?audio=dev on a preview or local build loads a level control for testing (never on the live site)
  if (/[?&]audio=dev/.test(location.search) && !/^melisaergani\.netlify\.app$/.test(location.hostname)) { var ds = D.createElement('script'); ds.src = 'me-dev.js'; (D.head || D.documentElement).appendChild(ds); }
})();
