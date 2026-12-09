/* me-hero-lab (Dec 9, round 4): three interactive hero concepts for comparison, only with ?hero=a, ?hero=b or ?hero=c.
   Without the parameter nothing here runs and the Deploy 19 landing stays as it is. The readable name and title sit in
   the top bar (index.html, .me-id) for all of them, so the artwork below is free to be experimental.
   A  Stretched serif: Mondwest, stretched tall, set in fine round halftone. The cursor is a lens that widens the letters
      around it; dragging pulls the whole name wider, and it springs back when you let go.
   B  Variable sculpture: Archivo's own width and weight axes, letter by letter. Letters near the cursor swell wide and
      heavy while the others give way so each line keeps its length; moving up and down stretches them tall. Springs.
   C  Organic distortion: the name as fine ink stipple (thousands of grains). The cursor stirs a soft flow field the
      grains follow; they smear and swirl, then heal back into the letters. Holding the button stirs deeper.
   For all three the music is secondary: the bass breathes, the highs shimmer, strong beats light a few grains violet.
   Touch keeps the ambient and music motion; reduced motion shows the still composition. */
(function () {
  var W = window, D = document, H = D.documentElement, S = W.__meSys;
  if (!S) return;
  var T = S.T, cl = T.cl, sm = T.sm, hash = T.hash, fbm = T.fbm;
  var KIND = (location.search.match(/[?&]hero=([abc])\b/) || [])[1];
  if (!KIND) return;
  H.classList.add('me-hc', 'me-hc-' + KIND);

  // the pointer: raw position and a smoothed velocity (px per ms), and whether the button is held
  var PO = { x: -1e4, y: -1e4, vx: 0, vy: 0, t: 0, down: false, dx: 0, dy: 0, act: 0 };
  W.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse') return; var t = S.now();
    if (PO.x > -1e3 && PO.t) { var dt = Math.max(8, t - PO.t), k = 0.35; PO.vx += ((e.clientX - PO.x) / dt - PO.vx) * k; PO.vy += ((e.clientY - PO.y) / dt - PO.vy) * k; }
    if (PO.down) { PO.dx += e.clientX - PO.x; PO.dy += e.clientY - PO.y; }
    PO.x = e.clientX; PO.y = e.clientY; PO.t = t; S.kick();
  }, { passive: true });
  W.addEventListener('pointerdown', function (e) { if (e.pointerType === 'mouse' && e.target.closest && e.target.closest('#top')) { PO.down = true; PO.dx = PO.dy = 0; } });
  W.addEventListener('pointerup', function () { PO.down = false; });
  D.addEventListener('pointerleave', function () { PO.x = PO.y = -1e4; PO.down = false; });

  S.heroLab = function (hb) {
    var host = hb.closest('.mainc') || D.body, top = D.getElementById('top') || hb;
    var cv = D.createElement('canvas'); cv.setAttribute('aria-hidden', 'true'); cv.className = 'me-lf me-hero-cv'; host.insertBefore(cv, host.firstChild);
    var x = cv.getContext('2d'); if (!x) return;
    var IN = W.__meIntro || null; W.__meIntroCanvas = true; H.classList.add('me-pz', 'me-pz-l');
    var stw = D.querySelector('[data-inkroot] .ab1') || D.querySelector('.ab1');
    var dpr = 1, Wd = 0, Ht = 0, small = false, press = IN ? 0 : 1, pressT0 = 0, C = null;
    var off = D.createElement('canvas'), oc = off.getContext('2d', { willReadFrequently: true });
    var lite = function () { return H.classList.contains('me-lite'); };

    // the closing: the dark rises from the bottom in round dots on the shared grid, as on the Deploy 19 landing
    var rise = function (e) {
      if (e <= 0) return; var P = T.pitch(), fill = P * 0.74, a = [];
      for (var r = 0; r * P < Ht; r++) { var Y = r * P + P / 2, k = sm(cl(e * 1.5 - (1 - Y / Ht) * 0.5)); if (k < 0.08) continue; for (var c = 0; c * P < Wd; c++) a.push(c * P + P / 2, Y, fill * k); }
      S.dots(x, a, T.ink); if (e > 0.985) { x.fillStyle = T.ink; x.fillRect(0, 0, Wd, Ht); }
    };
    // text into an alpha mask at screen size
    var paintMask = function (fn) { off.width = Wd; off.height = Ht; oc.setTransform(1, 0, 0, 1, 0, 0); oc.clearRect(0, 0, Wd, Ht); oc.fillStyle = '#fff'; fn(oc); var d = oc.getImageData(0, 0, Wd, Ht).data, A = new Uint8Array(Wd * Ht); for (var i = 0; i < A.length; i++) A[i] = d[i * 4 + 3]; return A; };
    var two = function (o, fontFn, sx, sy) {   // MELISA top left, ERGANI bottom right (the landing's composition), each line fitted
      var pad = small ? 16 : Math.max(16, Math.min(56, Wd * 0.04)), boxes = small ? [[pad, Ht * 0.16, Wd - pad * 2, Ht * 0.26, 0], [pad, Ht * 0.5, Wd - pad * 2, Ht * 0.26, 1]] : [[pad, Ht * 0.12, Wd * 0.6, Ht * 0.3, 0], [Wd * 0.38, Ht * 0.52, Wd * 0.62 - pad, Ht * 0.3, 1]];
      [['Melisa', 'MELISA'], ['Ergani', 'ERGANI']].forEach(function (wds, i) {
        var bx = boxes[i], word = fontFn.upper ? wds[1] : wds[0], fs = 100; fontFn(o, fs);
        var m = o.measureText(word), cap = (m.actualBoundingBoxAscent || fs * 0.72), w = m.width * sx;
        var k = Math.min(bx[3] / (cap * sy), bx[2] / w); fs *= k; fontFn(o, fs); m = o.measureText(word); cap = (m.actualBoundingBoxAscent || fs * 0.72); w = m.width * sx;
        o.save(); o.translate(bx[4] ? bx[0] + bx[2] - w : bx[0], bx[1] + cap * sy); o.scale(sx, sy); o.fillText(word, 0, 0); o.restore();
      });
    };

    /* ---------- A: stretched serif in halftone, a lens under the cursor, drag to stretch ---------- */
    var A = {
      build: function () {
        var f = function (o, fs) { o.font = '400 ' + fs + 'px Mondwest, serif'; }; f.upper = false;
        A.M = paintMask(function (o) { two(o, f, 1, 1.5); });
        A.P = small ? 5 : 7; A.st = 0; A.sv = 0; A.ax = Wd / 2;
      },
      sample: function (X, Y) { X = X | 0; Y = Y | 0; return X < 0 || Y < 0 || X >= Wd || Y >= Ht ? 0 : A.M[Y * Wd + X] / 255; },
      draw: function (t, dt, a, sh, prc) {
        var P = A.P, rMax = P * 0.47, ink = [], vio = [], act = PO.x > -1e3 ? 1 : 0, cx = PO.x, cy = PO.y;
        // drag: the whole name is pulled wider around where you grabbed it; a spring brings it back (slightly elastic)
        var want = PO.down ? Math.min(0.65, Math.abs(PO.dx) / Wd * 1.6) : 0; if (PO.down && Math.abs(PO.dx) < 4) A.ax = cx;
        A.sv = (A.sv + (want - A.st) * (1 - Math.exp(-dt / 60))) * Math.exp(-dt / 90); A.st += A.sv;
        var sx = 1 + A.st, sigx = Wd * 0.11, sigy = Ht * 0.16, lens = 0.62 + Math.min(0.4, Math.abs(PO.vx) * 0.25), breathe = 1 + a.bass * 0.035, mid = Ht * 0.5;
        for (var Y = P / 2; Y < Ht; Y += P) for (var X = P / 2; X < Wd; X += P) {
          var u = X, v = Y + sh;
          u = A.ax + (u - A.ax) / sx;                                                           // the drag stretch
          if (act && !S.RM) { var dx = X - cx, dy = Y - cy, g = Math.exp(-dx * dx / (2 * sigx * sigx) - dy * dy / (2 * sigy * sigy)); u -= dx * lens * g; v -= dy * 0.18 * g; }   // the lens
          v = mid + (v - mid) / breathe;
          var m = A.sample(u, v); if (m < 0.08) continue;
          var rad = rMax * Math.min(1, m * 1.3) * prc * (1 + (a.high > 0.05 ? (fbm(X * 0.05 + t * 0.003, Y * 0.05) - 0.5) * a.high * 0.4 : 0));
          if (rad < 0.4) continue;
          ((a.beat > 0.2 && hash(X, Y + Math.floor(t / 400)) < 0.04 * a.beat) ? vio : ink).push(X, Y, rad);
        }
        S.dots(x, ink, T.ink); S.dots(x, vio, T.violet);
        return A.st > 0.002 || Math.abs(A.sv) > 0.001;
      },
      film: function (X, Y) { return A.sample(X, Y) > 20 / 255 ? 0 : 0.4; }
    };

    /* ---------- B: Archivo's width and weight axes, letter by letter, as a flexible object (DOM letters) ---------- */
    var B = {
      build: function () {
        if (!B.el) {
          B.el = D.createElement('div'); B.el.className = 'hc-b'; B.el.setAttribute('aria-hidden', 'true');
          B.el.innerHTML = '<div class="hc-r hc-r1">' + 'MELISA'.split('').map(function (c) { return '<span>' + c + '</span>'; }).join('') + '</div><div class="hc-r hc-r2">' + 'ERGANI'.split('').map(function (c) { return '<span>' + c + '</span>'; }).join('') + '</div>';
          top.appendChild(B.el); B.rows = [].slice.call(B.el.querySelectorAll('.hc-r')).map(function (r) { return { el: r, L: [].slice.call(r.children).map(function (s) { return { el: s, s: 0, v: 0, y: 0, yv: 0, w0: 0, w1: 0, key: '' }; }) }; });
        }
        var pad = small ? 16 : Math.max(16, Math.min(56, Wd * 0.04)), fs = small ? Ht * 0.2 : Ht * 0.32;
        B.el.style.fontSize = fs + 'px'; B.pad = pad; B.fs = fs;
        B.rows.forEach(function (row, i) {
          row.target = small ? Wd - pad * 2 : (i ? Wd * 0.62 - pad : Wd * 0.6);
          row.el.style.width = row.target + 'px'; row.el.style.left = (small || !i ? pad : Wd * 0.38) + 'px'; row.el.style.top = (small ? (i ? Ht * 0.5 : Ht * 0.2) : (i ? Ht * 0.54 : Ht * 0.17)) + 'px';
          row.L.forEach(function (l) { l.el.style.fontVariationSettings = "'wdth' 62, 'wght' 600"; l.w0 = l.el.getBoundingClientRect().width; l.el.style.fontVariationSettings = "'wdth' 125, 'wght' 600"; l.w1 = l.el.getBoundingClientRect().width; l.key = ''; });
        });
        // the size that lets each line sit at about a third of its width range, so there is room to swell and give way
        var k = Math.min.apply(null, B.rows.map(function (row) { var sum = 0; row.L.forEach(function (l) { sum += l.w0 + (l.w1 - l.w0) * 0.32; }); return row.target / sum; }));
        if (Math.abs(k - 1) > 0.02) { fs *= k; B.el.style.fontSize = fs + 'px'; B.rows.forEach(function (row) { row.L.forEach(function (l) { l.w0 *= k; l.w1 *= k; }); }); }
      },
      draw: function (t, dt, a, sh, prc) {
        var act = PO.x > -1e3 && !S.RM ? 1 : 0, kS = 1 - Math.exp(-dt / 70), damp = Math.exp(-dt / 110), moving = false, sig = Wd * 0.13;
        B.el.style.opacity = prc.toFixed(3); B.el.style.transform = 'translateY(' + (-sh * 0).toFixed(1) + 'px)';
        B.rows.forEach(function (row) {
          var rb = row.el.getBoundingClientRect(), rowCy = rb.top + rb.height * 0.55, ry = act ? Math.exp(-Math.pow((PO.y - rowCy) / (Ht * 0.3), 2)) : 0;
          // each letter's pull toward wide and heavy, by distance to the cursor; an idle wave keeps the object breathing
          var g = row.L.map(function (l, i) { var cxL = rb.left + rb.width * (i + 0.5) / row.L.length, d = (PO.x - cxL) / sig; return act ? Math.exp(-d * d) * ry : 0; });
          var idle = row.L.map(function (l, i) { return (fbm(i * 0.7 + t * 0.00025, row === B.rows[0] ? 1 : 9) - 0.5) * 0.35 + a.bass * 0.12; });
          // solve for a base width so the line keeps its length while some letters swell
          var lo = -2, hi = 2, base = 0;
          for (var it = 0; it < 18; it++) { base = (lo + hi) / 2; var sum = 0; for (var i = 0; i < row.L.length; i++) { var s0 = cl(base + g[i] * 1.6 + idle[i]); sum += row.L[i].w0 + (row.L[i].w1 - row.L[i].w0) * s0; } if (sum > row.target) hi = base; else lo = base; }
          row.L.forEach(function (l, i) {
            var target = cl(base + g[i] * 1.6 + idle[i]);
            l.v = (l.v + (target - l.s) * kS) * damp; l.s += l.v;
            var yt = 1 + g[i] * 0.3 * (1 + Math.min(1, Math.abs(PO.vy) * 0.6)); l.yv = (l.yv + (yt - l.y) * kS) * damp; l.y += l.yv;
            var wd = 62 + 63 * cl(l.s), wg = 260 + 640 * cl(g[i] * 1.2 + l.s * 0.35 + a.bass * 0.08), key = wd.toFixed(1) + '|' + wg.toFixed(0) + '|' + l.y.toFixed(3);
            if (key !== l.key) { l.key = key; l.el.style.fontVariationSettings = "'wdth' " + wd.toFixed(1) + ", 'wght' " + wg.toFixed(0); l.el.style.transform = 'scaleY(' + Math.max(0.6, l.y).toFixed(3) + ')'; }
            if (Math.abs(l.v) > 0.0008 || Math.abs(l.yv) > 0.0008) moving = true;
          });
        });
        return moving;
      },
      film: function (X, Y) { if (!B.rows) return 1; for (var i = 0; i < B.rows.length; i++) { var r = B.rows[i].el.getBoundingClientRect(); if (X > r.left - 10 && X < r.right + 10 && Y > r.top - 10 && Y < r.bottom + 10) return 0.15; } return 0.4; }
    };

    /* ---------- C: the name as ink stipple, stirred by a soft flow field under the cursor ---------- */
    var Cc = {
      build: function () {
        var f = function (o, fs) { o.font = '800 ' + fs + 'px Archivo, sans-serif'; try { o.fontStretch = 'expanded'; } catch (e) { } }; f.upper = true;
        var M = paintMask(function (o) { two(o, f, 1, 1.45); });
        var step = small ? 3.6 : 3.8, n = 0, max = lite() || small ? 5500 : 11000, px = [], py = [];
        for (var yy = step / 2; yy < Ht; yy += step) for (var xx = step / 2; xx < Wd; xx += step) {
          var jx = xx + (hash(xx, yy) - 0.5) * step * 1.4, jy = yy + (hash(yy, xx + 3) - 0.5) * step * 1.4, X = jx | 0, Y = jy | 0;
          if (X < 0 || Y < 0 || X >= Wd || Y >= Ht) continue; var m = M[Y * Wd + X] / 255; if (m < 0.1) continue;
          var ero = m * (0.62 + 0.55 * fbm(jx * 0.012, jy * 0.012));   // ink that is uneven, like a print
          if (hash(jx + 7, jy) > ero) continue; px.push(jx); py.push(jy); n++;
        }
        if (n > max) { var keep = max / n, qx = [], qy = []; for (var i = 0; i < n; i++) if (hash(i, 5) < keep) { qx.push(px[i]); qy.push(py[i]); } px = qx; py = qy; n = px.length; }
        Cc.n = n; Cc.hx = new Float32Array(px); Cc.hy = new Float32Array(py); Cc.ox = new Float32Array(n); Cc.oy = new Float32Array(n); Cc.vx = new Float32Array(n); Cc.vy = new Float32Array(n); Cc.r = new Float32Array(n);
        for (var k = 0; k < n; k++) Cc.r[k] = 0.9 + Math.pow(hash(k, 11), 2) * 1.3;
        Cc.G = 28; Cc.gc = Math.ceil(Wd / Cc.G) + 2; Cc.gr = Math.ceil(Ht / Cc.G) + 2; Cc.fx = new Float32Array(Cc.gc * Cc.gr); Cc.fy = new Float32Array(Cc.gc * Cc.gr); Cc.lx = -1; Cc.ly = -1; Cc.mask = M;
      },
      draw: function (t, dt, a, sh, prc) {
        var G = Cc.G, gc = Cc.gc, gr = Cc.gr, fx = Cc.fx, fy = Cc.fy, k60 = dt / 16.7, moving = false;
        // the cursor pours its velocity into the flow field around it (deeper while the button is held)
        if (PO.x > -1e3 && !S.RM) {
          var R = PO.down ? 150 : 110, gain = (PO.down ? 1.8 : 1) * 38, c0 = Math.floor((PO.x - R) / G), c1 = Math.ceil((PO.x + R) / G), r0 = Math.floor((PO.y - R) / G), r1 = Math.ceil((PO.y + R) / G);
          for (var r = Math.max(0, r0); r <= Math.min(gr - 1, r1); r++) for (var c = Math.max(0, c0); c <= Math.min(gc - 1, c1); c++) {
            var dx = c * G - PO.x, dy = r * G - PO.y, d = Math.sqrt(dx * dx + dy * dy); if (d > R) continue; var u = 1 - d / R, w = Math.min(1, u * u * (3 - 2 * u) * 0.32 * k60);
            fx[r * gc + c] += (PO.vx * gain - fx[r * gc + c]) * w; fy[r * gc + c] += (PO.vy * gain - fy[r * gc + c]) * w;
          }
        }
        // the field spreads a little and fades
        var decay = Math.pow(0.94, k60);
        for (var r2 = 1; r2 < gr - 1; r2++) for (var c2 = 1; c2 < gc - 1; c2++) { var j = r2 * gc + c2; fx[j] = (fx[j] * 0.8 + (fx[j - 1] + fx[j + 1] + fx[j - gc] + fx[j + gc]) * 0.05) * decay; fy[j] = (fy[j] * 0.8 + (fy[j - 1] + fy[j + 1] + fy[j - gc] + fy[j + gc]) * 0.05) * decay; }
        var ink = [], vio = [], spring = 0.026 * k60, damp = Math.pow(0.88, k60), n = Cc.n, ph = a.phase, br = a.bass * 2.2;
        for (var i = 0; i < n; i++) {
          var X = Cc.hx[i] + Cc.ox[i], Y = Cc.hy[i] + Cc.oy[i], gx = X / G, gy = Y / G, ix = gx | 0, iy = gy | 0;
          var vxF = 0, vyF = 0; if (ix >= 0 && iy >= 0 && ix < gc - 1 && iy < gr - 1) { var tx = gx - ix, ty = gy - iy, j0 = iy * gc + ix; vxF = (fx[j0] * (1 - tx) + fx[j0 + 1] * tx) * (1 - ty) + (fx[j0 + gc] * (1 - tx) + fx[j0 + gc + 1] * tx) * ty; vyF = (fy[j0] * (1 - tx) + fy[j0 + 1] * tx) * (1 - ty) + (fy[j0 + gc] * (1 - tx) + fy[j0 + gc + 1] * tx) * ty; }
          Cc.vx[i] = (Cc.vx[i] + vxF * 0.11 * k60 - Cc.ox[i] * spring) * damp; Cc.vy[i] = (Cc.vy[i] + vyF * 0.11 * k60 - Cc.oy[i] * spring) * damp;
          Cc.ox[i] += Cc.vx[i] * k60; Cc.oy[i] += Cc.vy[i] * k60;
          if (!moving && (Math.abs(Cc.vx[i]) + Math.abs(Cc.vy[i]) > 0.02)) moving = true;
          var bX = 0, bY = 0; if (br > 0.02) { bX = (fbm(Cc.hx[i] * 0.01 + ph, Cc.hy[i] * 0.01) - 0.5) * br; bY = (fbm(Cc.hx[i] * 0.01, Cc.hy[i] * 0.01 + ph) - 0.5) * br; }
          var cx0 = Cc.hx[i] / Wd, pr = prc >= 1 ? 1 : sm(cl(prc * 1.6 - cx0 * 0.6)); if (pr <= 0) continue;
          var rr = Cc.r[i] * pr * (1 + a.high * 0.25 * (hash(i, Math.floor(t / 120)) - 0.5));
          ((a.beat > 0.2 && hash(i, Math.floor(t / 400)) < 0.035 * a.beat) ? vio : ink).push(X + bX, Y + bY - sh * 0, rr);
        }
        S.dots(x, ink, T.ink); S.dots(x, vio, T.violet);
        return moving;
      },
      film: function (X, Y) { var M = Cc.mask; if (!M) return 1; X |= 0; Y |= 0; return X >= 0 && Y >= 0 && X < Wd && Y < Ht && M[Y * Wd + X] > 20 ? 0 : 0.4; }
    };

    C = KIND === 'a' ? A : KIND === 'b' ? B : Cc;
    var build = function () {
      dpr = lite() ? 1 : Math.min(1.5, W.devicePixelRatio || 1); Wd = H.clientWidth || W.innerWidth; Ht = W.innerHeight; small = Wd < 640;
      if (!Wd || !Ht) return;
      cv.width = Math.round(Wd * dpr); cv.height = Math.round(Ht * dpr); cv.style.width = Wd + 'px'; cv.style.height = Ht + 'px';
      C.build(); if (IN) IN.ready = true;
    };
    var hide = function () { var g = stw ? stw.getBoundingClientRect().bottom < 0 : top.getBoundingClientRect().bottom < 0; cv.style.visibility = g ? 'hidden' : ''; if (B.el) B.el.style.visibility = g ? 'hidden' : ''; };
    W.addEventListener('scroll', hide, { passive: true });
    // the film stays off the letters and is lighter over the whole artwork
    S.mask(function (X, Y) { if (cv.style.visibility === 'hidden' || top.getBoundingClientRect().bottom < 0) return 1; return C.film(X, Y); });
    var draw = function (t, dt, a) {
      if (Wd !== (H.clientWidth || W.innerWidth) || Ht !== W.innerHeight) build();
      var hr = top.getBoundingClientRect(), hh = top.offsetHeight || Ht, p0 = cl(-hr.top / (hh * 0.85)), e = sm(p0);
      H.classList.toggle('me-pz-l', p0 < 0.6);
      if (stw && stw.getBoundingClientRect().bottom < 0) return false;
      if (IN) { if (IN.phase === 'leave') { if (!pressT0) pressT0 = S.now(); press = cl((S.now() - pressT0) / 1500); if (press >= 1) { IN.phase = 'done'; W.__meIntro = null; IN = null; } } else press = 0; }
      x.setTransform(dpr, 0, 0, dpr, 0, 0); x.fillStyle = T.paper; x.fillRect(0, 0, Wd, Ht);
      var mv = C.draw(t, dt, a, 0, press);
      rise(e);
      return true;
    };
    var go = function () { build(); hide(); S.add(draw, top); };
    var fl = [D.fonts.load('800 80px Archivo'), D.fonts.load('400 80px Mondwest')];
    try { Promise.all(fl).then(go, go); } catch (err) { go(); }
    var rt; W.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(build, 150); });
  };
})();
