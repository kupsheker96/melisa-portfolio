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
  var AVS = [], AVQ = '.mw .mw-x,.me-id,nav[aria-label="Main"],.me-mu,.cc-hd,.cc-tx,.me-arw,.me-yrs-t,.pf-band,.br-mq,.foot .fstate > div:first-child,.fgrid,.wmark,.foot > div:last-child,.ab1-ui .pg p,.ab1-ui .hd,.ab1-ui .ct,.ab2-ui .hd,.ab2-ui .cp,.ab2-ui .fin,[data-avoid]', avT = -1e4, BX = [], bxId = -1;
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
    for (var q = 0; q < PROT.length; q++) { var r = PROT[q].getBoundingClientRect(); if (r.width && r.bottom > 0 && r.top < vh) BX.push(r.left, r.top, r.right, r.bottom, 0, 1); }
    // index the boxes by grid row, so each dot only looks at the few boxes near its row
    var nr = Math.ceil(vh / P) + 2; RB = []; for (var z = 0; z < nr; z++) RB.push([]);
    for (var k = 0; k < BX.length; k += 6) { var pad = BX[k + 5] === 1 ? P : BX[k + 4] * 1.5 + P, r0 = Math.max(0, Math.floor((BX[k + 1] - pad) / P)), r1 = Math.min(nr - 1, Math.floor((BX[k + 3] + pad) / P)); for (var rr = r0; rr <= r1; rr++) RB[rr].push(k); }
    return BX;
  }
  var RB = [];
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
      for (var p = 0; p < PROT.length; p++) { var b = PROT[p].getBoundingClientRect(); if (b.bottom > 0 && b.top < h && b.right > 0 && b.left < w && b.width) x.clearRect(b.left, b.top, b.width, b.height); }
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
      for (var q = 0; q < PROT.length; q++) { var b = PROT[q].getBoundingClientRect(); if (b.bottom > 0 && b.top < h && b.right > 0 && b.left < w && b.width) x.clearRect(b.left, b.top, b.width, b.height); }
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
    var api = add(function (t, dt, a) {
      var live = TR.n > 0, gap = RM ? 0 : LITE ? 50 : live ? 0 : 33;   // 30 fps for the texture, every frame while a trace is moving
      if (RM) { if (W.scrollY === lastY && last > 0) return false; lastY = W.scrollY; }
      else if (t - last < gap) return true;
      var fdt = Math.min(64, t - last); last = t;
      x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, w, h);
      var Fd = field(), P = Fd.P, L = [[], [], []];
      for (var r = 0; r < Fd.rows; r++) for (var c = 0; c < Fd.cols; c++) {
        var i = r * Fd.cols + c, rd = Fd.rad[i]; if (rd < 0.4 || Fd.vio[i]) continue;
        var X = c * P + P / 2 + Fd.jx[i], Y = r * P + P / 2 + Fd.jy[i];
        var k = att(X, Y, rd); if (k <= 0.05) continue; rd *= k * part(X, Y); if (rd < 0.4) continue;
        L[Fd.al[i]].push(PT[0], PT[1], rd);
      }
      dots(x, L[0], G3[0]); dots(x, L[1], G3[1]); dots(x, L[2], G3[2]);
      if (TR.n) trace(x, fdt / 1000, a, GT);
      // the violet accents on strong beats (they need to know the surface: violet on paper and ink, soft violet on violet)
      if (a.beat > 0.08) {
        if (t - toneT > 300) { toneT = t; tones(); }
        var VA = { paper: [], ink: [], violet: [], soft: [] };
        for (var vi = 0; vi < Fd.rad.length; vi++) { if (!Fd.vio[vi] || Fd.rad[vi] < 0.5) continue; var vc = vi % Fd.cols, vr = (vi / Fd.cols) | 0, VX = vc * P + P / 2 + Fd.jx[vi], VY = vr * P + P / 2 + Fd.jy[vi];
          var vk = att(VX, VY, Fd.rad[vi]); if (vk <= 0.05) continue; VA[TONES[Math.min(NB - 1, Math.max(0, Math.floor(VY / h * NB)))] || 'ink'].push(VX, VY, Fd.rad[vi] * vk * 1.15); }
        for (var tk in VA) dots(x, VA[tk], FVIO[tk]);
      }
      // the paper grain, as in Deploy 19; never over pictures
      var gq = a.high > 0.55 ? 2 : a.high > 0.25 ? 1 : 0;
      x.save(); x.globalAlpha = 0.11 + a.high * 0.09; x.translate(-(Math.random() * 192) | 0, -(Math.random() * 192) | 0); x.fillStyle = pats[gq]; x.fillRect(0, 0, w + 192, h + 192); x.restore();
      for (var pp = 0; pp < PROT.length; pp++) { var pb = PROT[pp].getBoundingClientRect(); if (pb.bottom > 0 && pb.top < h && pb.right > 0 && pb.left < w && pb.width) x.clearRect(pb.left, pb.top, pb.width, pb.height); }
      return !RM;
    });
    TR.kick = api.kick;
    var goLite = function () { H.classList.add('me-lite'); LITE = true; size(); api.kick(); };
    if ((navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2) || (navigator.deviceMemory && navigator.deviceMemory <= 2)) goLite();
    else setTimeout(function () { if (D.hidden) return; var n = 0, t1 = now(); (function p() { n++; if (now() - t1 < 2000) requestAnimationFrame(p); else if (n / 2 < 30) goLite(); })(); }, 9000);
  }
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
    tone: function () { return tone; }, field: field, fieldDots: fieldDots, att: att, part: part, PT: PT, own: function (fn) { OWN.push(fn); }, mask: function (fn) { MASKS.push(fn); }, FCOL: FCOL, FC3: FC3, FVIO: FVIO,
    dev: function (fn) { DEV = fn; kick(); }, _active: function () { return R.map(function (r) { return (r.el ? (r.el.className || r.el.id) : 'none') + ':' + (r.off ? 'off' : r.last); }); }, _boxes: function () { return { B: boxes().slice(), els: AVS.map(function (e) { return e.className || e.tagName; }) }; } };
  H.classList.add('me-sys');
  var start = function () { var go = function () { ambient(); filmLayer(); }; if (D.body) go(); else D.addEventListener('DOMContentLoaded', go); };
  start();
  // development only: ?audio=dev on a preview or local build loads a level control for testing (never on the live site)
  if (/[?&]audio=dev/.test(location.search) && !/^melisaergani\.netlify\.app$/.test(location.hostname)) { var ds = D.createElement('script'); ds.src = 'me-dev.js'; (D.head || D.documentElement).appendChild(ds); }
})();
