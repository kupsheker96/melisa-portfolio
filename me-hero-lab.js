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
  var KIND = (location.search.match(/[?&]hero=([abc1-4])\b/) || [])[1];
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
  W.addEventListener('pointerdown', function (e) {
    if (e.pointerType !== 'mouse' || e.button !== 0 || !e.target.closest || !e.target.closest('#top') || e.target.closest('a,button,h1,.me-id')) return;
    PO.down = true; PO.dx = PO.dy = 0; PO.sx = e.clientX; PO.sy = e.clientY; PO.x = e.clientX; PO.y = e.clientY; H.classList.add('me-hc-drag');
    if (/^[1-4]$/.test(KIND)) e.preventDefault();   // the new concepts are grabbed and pulled: no text selection while doing so
    S.kick();
  });
  W.addEventListener('pointerup', function () { if (PO.down) { PO.down = false; PO.up = S.now(); H.classList.remove('me-hc-drag'); S.kick(); } });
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


    /* ================= round 5: four new compositions (?hero=1 / 2 / 3 / 4) =================
       All four share Concept C's material (fine, uneven ink stipple) and are made to be grabbed: press and drag on the
       artwork, let go, and it recovers on springs. The name and title stay in the top bar; the artwork is free. */

    // stipple from an alpha mask (w x h): uneven, print-like density; dens(x, y) can shade it further
    var stip = function (M, w, h, step, max, dens, rmin, rvar) {
      var px = [], py = [];
      for (var yy = step / 2; yy < h; yy += step) for (var xx = step / 2; xx < w; xx += step) {
        var jx = xx + (hash(xx, yy) - 0.5) * step * 1.4, jy = yy + (hash(yy, xx + 3) - 0.5) * step * 1.4, X = jx | 0, Y = jy | 0;
        if (X < 0 || Y < 0 || X >= w || Y >= h) continue; var m = M[Y * w + X] / 255; if (m < 0.1) continue;
        var ero = m * (0.62 + 0.55 * fbm(jx * 0.012, jy * 0.012)) * (dens ? dens(jx, jy) : 1);
        if (hash(jx + 7, jy) > ero) continue; px.push(jx); py.push(jy);
      }
      var n = px.length; if (n > max) { var keep = max / n, qx = [], qy = []; for (var i = 0; i < n; i++) if (hash(i, 5) < keep) { qx.push(px[i]); qy.push(py[i]); } px = qx; py = qy; n = px.length; }
      var r = new Float32Array(n); for (var k = 0; k < n; k++) r[k] = rmin + Math.pow(hash(k, 11), 2) * rvar;
      return { n: n, x: new Float32Array(px), y: new Float32Array(py), r: r };
    };
    var maskOf = function (w, h, fn) { var c = D.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); var o = c.getContext('2d', { willReadFrequently: true }); o.fillStyle = '#fff'; o.strokeStyle = '#fff'; fn(o); var d = o.getImageData(0, 0, c.width, c.height).data, A = new Uint8Array(c.width * c.height); for (var i = 0; i < A.length; i++) A[i] = d[i * 4 + 3]; return { M: A, w: c.width, h: c.height }; };
    var cap = function () { return lite() || small ? 0.5 : 1; };
    var beatV = function (a, i, t) { return a.beat > 0.2 && hash(i, Math.floor(t / 400)) < 0.03 * a.beat; };
    var spr = function (dt, tau) { return 1 - Math.exp(-dt / tau); };

    /* ---------- 1 · MONOGRAM: a drawn M and E sharing one stem, a soft body you can pull ----------
       Custom letterforms (no font): the M's right stem is the E's spine. The stipple rides on an elastic lattice; press
       anywhere on it and drag: the region you grabbed stretches toward the cursor with a soft falloff, the rest follows
       less, and on release it wobbles back. Hovering draws it gently toward the pointer. */
    var H1 = {
      build: function () {
        var bh = small ? Math.min(Ht * 0.42, Wd * 0.62) : Math.min(Ht * 0.66, Wd * 0.4), bw = bh * 1.22, t = bh * 0.17;
        H1.bx = (Wd - bw) / 2; H1.by = small ? Ht * 0.3 : Ht * 0.22; H1.bw = bw; H1.bh = bh; H1.S = Math.max(bw, bh);
        var mk = maskOf(bw, bh, function (o) {
          o.lineWidth = t; o.lineJoin = 'miter'; o.miterLimit = 2.2; o.lineCap = 'butt';
          var x0 = t / 2, x1 = bw * 0.56, xm = (x0 + x1) / 2;
          o.beginPath(); o.moveTo(x0, bh); o.lineTo(x0, t * 0.55); o.lineTo(xm, bh * 0.64); o.lineTo(x1, t * 0.55); o.lineTo(x1, bh); o.stroke();
          o.lineWidth = t * 0.92; o.beginPath(); o.moveTo(x1, t * 0.46); o.lineTo(bw, t * 0.46); o.moveTo(x1, bh * 0.52); o.lineTo(bw * 0.9, bh * 0.52); o.moveTo(x1, bh - t * 0.46); o.lineTo(bw, bh - t * 0.46); o.stroke();
        });
        var P = stip(mk.M, mk.w, mk.h, small ? 3.4 : 3.9, 12000 * cap(), null, 0.85, 1.25); H1.P = P;
        var NX = 14, NY = 12, n = NX * NY; H1.NX = NX; H1.NY = NY; H1.ox = new Float32Array(n); H1.oy = new Float32Array(n); H1.vx = new Float32Array(n); H1.vy = new Float32Array(n);
        H1.ix = new Uint16Array(P.n); H1.fx = new Float32Array(P.n); H1.fy = new Float32Array(P.n);
        for (var i = 0; i < P.n; i++) { var gx = P.x[i] / bw * (NX - 1), gy = P.y[i] / bh * (NY - 1), cx = Math.min(NX - 2, gx | 0), cy = Math.min(NY - 2, gy | 0); H1.ix[i] = cy * NX + cx; H1.fx[i] = gx - cx; H1.fy[i] = gy - cy; }
        H1.g = null;
      },
      draw: function (t, dt, a, sh, prc) {
        var NX = H1.NX, NY = H1.NY, bw = H1.bw, bh = H1.bh, bx = H1.bx, by = H1.by, S0 = H1.S, mov = false;
        if (PO.down && !H1.g) H1.g = { x: PO.sx - bx, y: PO.sy - by };   // where it was grabbed, in the monogram's own space
        if (!PO.down) H1.g = null;
        var Dx = 0, Dy = 0;
        if (H1.g) { var dx = PO.x - PO.sx, dy = PO.y - PO.sy, d = Math.sqrt(dx * dx + dy * dy) || 1, L = S0 * 0.7, k = L * (1 - Math.exp(-d / L)) / d; Dx = dx * k; Dy = dy * k; }   // rubber: the further you pull, the harder it gets
        var kk = spr(dt, H1.g ? 45 : 110), damp = Math.exp(-dt / (H1.g ? 120 : 300)), sig = S0 * 0.3, hov = PO.x > -1e3 && !S.RM && !H1.g;
        for (var r = 0; r < NY; r++) for (var c = 0; c < NX; c++) {
          var j = r * NX + c, rx = c / (NX - 1) * bw, ry = r / (NY - 1) * bh, tx = 0, ty = 0;
          if (H1.g) { var gx = rx - H1.g.x, gy = ry - H1.g.y, w = Math.exp(-(gx * gx + gy * gy) / (2 * sig * sig)); tx = Dx * w; ty = Dy * w; }
          else if (hov) { var hx = PO.x - (bx + rx), hy = PO.y - (by + ry), hw = Math.exp(-(hx * hx + hy * hy) / (2 * (S0 * 0.22) * (S0 * 0.22))); tx = hx * 0.1 * hw; ty = hy * 0.1 * hw; }
          tx += (rx - bw / 2) * a.bass * 0.025; ty += (ry - bh / 2) * a.bass * 0.025;
          H1.vx[j] = (H1.vx[j] + (tx - H1.ox[j]) * kk) * damp; H1.vy[j] = (H1.vy[j] + (ty - H1.oy[j]) * kk) * damp; H1.ox[j] += H1.vx[j]; H1.oy[j] += H1.vy[j];
          if (Math.abs(H1.vx[j]) + Math.abs(H1.vy[j]) > 0.02) mov = true;
        }
        var P = H1.P, ink = [], vio = [], ox = H1.ox, oy = H1.oy;
        for (var i = 0; i < P.n; i++) {
          var q = H1.ix[i], fx = H1.fx[i], fy = H1.fy[i], u = (ox[q] * (1 - fx) + ox[q + 1] * fx) * (1 - fy) + (ox[q + NX] * (1 - fx) + ox[q + NX + 1] * fx) * fy, v = (oy[q] * (1 - fx) + oy[q + 1] * fx) * (1 - fy) + (oy[q + NX] * (1 - fx) + oy[q + NX + 1] * fx) * fy;
          var pr = prc >= 1 ? 1 : sm(cl(prc * 1.6 - P.x[i] / bw * 0.6)); if (pr <= 0) continue;
          (beatV(a, i, t) ? vio : ink).push(bx + P.x[i] + u, by + P.y[i] + v, P.r[i] * pr);
        }
        S.dots(x, ink, T.ink); S.dots(x, vio, T.violet);
        return mov || !!H1.g;
      },
      film: function () { return 0.3; }
    };

    /* ---------- 2 · CROPPED SLABS: ERGANI far bigger than the screen, engraved in stipple ----------
       Archivo at its most condensed and heaviest, taller than the viewport, so the letters read as cropped black slabs
       hatched with diagonal stipple, like an engraving. Drag sideways to pull the word through the screen; fling it and
       it coasts, and it springs back at the ends. The columns under the cursor widen like a lens, and a fast drag
       stretches the whole field. */
    var H2 = {
      build: function () {
        var Hc = Ht * (small ? 1.05 : 1.42), f = function (o, fs) { o.font = '900 ' + fs + 'px Archivo, sans-serif'; try { o.fontStretch = 'extra-condensed'; } catch (e) { } };
        var probe = D.createElement('canvas').getContext('2d'); f(probe, 100); var m = probe.measureText('ERGANI'), capR = (m.actualBoundingBoxAscent || 72) / 100, fs = Hc / capR; f(probe, fs);
        var tw = probe.measureText('ERGANI').width;
        var mk = maskOf(tw + 8, Hc + 4, function (o) { f(o, fs); o.fillText('ERGANI', 4, Hc + 2); });
        var hatch = function (x0, y0) { var hl = 0.5 + 0.5 * Math.sin((x0 * 0.55 + y0) * 0.3); return 0.55 + 0.75 * hl * hl; };   // diagonal engraving lines in the stipple
        H2.P = stip(mk.M, mk.w, mk.h, small ? 4 : 4.4, 46000 * cap(), hatch, 1.05, 1.5); H2.w = mk.w; H2.h = mk.h;
        H2.pan = H2.pan || Math.max(0, mk.w * 0.06); H2.pv = 0; H2.dragPan = null; H2.st = 0;
      },
      draw: function (t, dt, a, sh, prc) {
        var mov = false, max = Math.max(0, H2.w - Wd), k60 = dt / 16.7;
        if (PO.down) { if (H2.dragPan === null) { H2.dragPan = H2.pan; H2.dx0 = PO.x; H2.lx = PO.x; } var np = H2.dragPan - (PO.x - H2.dx0); if (np < 0) np = -Math.sqrt(-np) * 9; if (np > max) np = max + Math.sqrt(np - max) * 9; H2.pv = (np - H2.pan) / Math.max(1, dt) * 16.7; H2.pan = np; mov = true; }
        else {
          H2.dragPan = null;
          H2.pan += H2.pv * k60; H2.pv *= Math.pow(0.94, k60);
          if (H2.pan < 0) { H2.pv += -H2.pan * 0.08 * k60; H2.pv *= Math.pow(0.8, k60); }
          if (H2.pan > max) { H2.pv -= (H2.pan - max) * 0.08 * k60; H2.pv *= Math.pow(0.8, k60); }
          if (Math.abs(H2.pv) > 0.05 || H2.pan < -0.5 || H2.pan > max + 0.5) mov = true;
        }
        var st = Math.min(0.45, Math.abs(H2.pv) * 0.012); H2.st += (st - H2.st) * spr(dt, 90);   // speed stretches it
        var P = H2.P, ink = [], vio = [], cx = PO.x > -1e3 ? PO.x : -1e5, cy = PO.y, sig = Wd * 0.09, y0 = (Ht - H2.h) / 2, br = 1 + a.bass * 0.02, ac = Wd / 2;
        for (var i = 0; i < P.n; i++) {
          var X = P.x[i] - H2.pan; if (X < -60 || X > Wd + 60) continue;
          X = ac + (X - ac) * (1 + H2.st);
          var dx = X - cx, g = Math.exp(-dx * dx / (2 * sig * sig)); X += dx * 0.55 * g;                       // the lens: columns widen under the cursor
          var Y = y0 + P.y[i]; Y = Ht / 2 + (Y - Ht / 2) * br; Y += (Y - cy) * 0.1 * g;
          if (X < -4 || X > Wd + 4 || Y < -4 || Y > Ht + 4) continue;
          var pr = prc >= 1 ? 1 : sm(cl(prc * 1.6 - X / Wd * 0.6)); if (pr <= 0) continue;
          (beatV(a, i, t) ? vio : ink).push(X, Y, P.r[i] * pr);
        }
        S.dots(x, ink, T.ink); S.dots(x, vio, T.violet);
        return mov || H2.st > 0.002;
      },
      film: function () { return 0.25; }
    };

    /* ---------- 3 · SCULPTURE: the name on a twisting ribbon, turning in space ----------
       MELISA ✳ ERGANI ✳ runs once around a closed band seen from slightly above; the band twists as it goes round, so
       letters turn edge-on and open again, front in full stipple, back fainter and mirrored. Drag sideways to spin it
       (it coasts and slows), drag up or down to tip it and wind the twist tighter; it eases back when you let go. It
       leans toward the cursor as you pass. */
    var H3 = {
      build: function () {
        var hs = small ? 54 : 150, f = function (o, fs) { o.font = '800 ' + fs + 'px Archivo, sans-serif'; try { o.fontStretch = 'expanded'; } catch (e) { } };
        var txt = 'MELISA ✳ ERGANI ✳ ', probe = D.createElement('canvas').getContext('2d'); f(probe, 100); var capR = (probe.measureText('M').actualBoundingBoxAscent || 72) / 100, fs = hs / capR; f(probe, fs);
        var L = probe.measureText(txt).width; H3.L = L; H3.hs = hs;
        var mk = maskOf(L, hs + 4, function (o) { f(o, fs); o.fillText(txt, 0, hs + 1); });
        H3.P = stip(mk.M, mk.w, mk.h, small ? 3.2 : 3.7, 18000 * cap(), null, 0.8, 1.15);
        H3.rot = H3.rot || 0; H3.rv = 0.0035; H3.el = 0.34; H3.ev = 0; H3.tw = 0.9; H3.tv = 0; H3.d0 = null;
        H3.R = small ? Wd * 0.34 : Math.min(Wd * 0.42, Ht * 0.8); H3.cy = Ht * 0.5;
      },
      draw: function (t, dt, a, sh, prc) {
        var k60 = dt / 16.7, mov = true;
        if (PO.down) {
          if (!H3.d0) H3.d0 = { x: PO.x, y: PO.y, el: H3.el, tw: H3.tw };
          H3.rv += (PO.vx * 0.0011 - H3.rv) * spr(dt, 60);
          var ey = (PO.y - H3.d0.y) / Ht; H3.el = H3.d0.el + ey * 1.3; H3.tw = H3.d0.tw + Math.abs(ey) * 3.2;
        } else {
          H3.d0 = null;
          var restV = 0.0035 + a.energy * 0.006; H3.rv += (restV - H3.rv) * spr(dt, 900);
          H3.ev = (H3.ev + (0.34 - H3.el) * spr(dt, 120)) * Math.exp(-dt / 320); H3.el += H3.ev;    // elastic return of tilt
          H3.tv = (H3.tv + (0.9 - H3.tw) * spr(dt, 140)) * Math.exp(-dt / 340); H3.tw += H3.tv;     // and of twist
        }
        H3.rot += H3.rv * k60;
        var P = H3.P, L = H3.L, hs = H3.hs, R = H3.R, cxs = Wd / 2, cys = H3.cy, ce = Math.cos(H3.el), se = Math.sin(H3.el), f = R * 3.2;
        var front = [], back = [], vio = [], ph = a.phase, bend = PO.x > -1e3 && !PO.down && !S.RM, tw = H3.tw + a.bass * 0.25;
        for (var i = 0; i < P.n; i++) {
          var u = P.x[i] / L, v = (P.y[i] - hs / 2) * (1 + a.bass * 0.04);
          var fi = u * 6.2832 + H3.rot, sf = Math.sin(fi), cf = Math.cos(fi), th = tw * Math.sin(fi * 1.5 + ph * 0.4);
          var ct = Math.cos(th), stt = Math.sin(th);
          var X = R * sf + v * stt * sf, Z = R * 0.62 * cf + v * stt * cf * 0.62, Y = v * ct;    // band point, twisted about its tangent
          var y2 = Y * ce + Z * se, z2 = -Y * se + Z * ce, s = f / (f - z2), sx = cxs + X * s, sy = cys + y2 * s;
          if (bend) { var dx = sx - PO.x, g = Math.exp(-dx * dx / (2 * (Wd * 0.12) * (Wd * 0.12))); sy += (PO.y - sy) * 0.12 * g; }
          var depth = (z2 / R + 1) / 2, rr = P.r[i] * s * (0.55 + 0.45 * Math.abs(ct)) * (prc >= 1 ? 1 : sm(cl(prc * 1.4 - u * 0.4)));
          if (rr < 0.35) continue;
          if (beatV(a, i, t) && depth > 0.5) vio.push(sx, sy, rr); else (depth > 0.5 ? front : back).push(sx, sy, rr);
        }
        S.dots(x, back, 'rgba(18,18,20,.38)'); S.dots(x, front, T.ink); S.dots(x, vio, T.violet);
        return mov;
      },
      film: function () { return 0.3; }
    };

    /* ---------- 4 · TAFFY: one word, enormous, edge to edge, that you pull like wet ink ----------
       'melisa' in Mondwest, wider than the screen and cropped, in the stipple of Concept C. Moving the cursor stirs it
       (C's flow field); pressing grabs the grains under the pointer with a soft falloff and drags them out into strands
       as far as you pull; on release they snap back, overshoot a little and settle, the field still swirling. */
    var H4 = {
      build: function () {
        var f = function (o, fs) { o.font = '400 ' + fs + 'px Mondwest, serif'; };
        var probe = D.createElement('canvas').getContext('2d'); f(probe, 100); var w100 = probe.measureText('melisa').width, fs = (small ? 1.75 : 1.32) * Wd / w100 * 100; f(probe, fs);
        var m = probe.measureText('melisa'), asc = m.actualBoundingBoxAscent || fs * 0.75, base = Ht * (small ? 0.62 : 0.74) + Math.min(0, asc * 0) , x0 = -(m.width - Wd) / 2 - Wd * (small ? 0.18 : 0.05);
        var mk = maskOf(Wd, Ht, function (o) { f(o, fs); o.fillText('melisa', x0, base); });
        var P = stip(mk.M, mk.w, mk.h, small ? 3.4 : 3.8, 15000 * cap(), null, 0.9, 1.3); H4.P = P;
        H4.ox = new Float32Array(P.n); H4.oy = new Float32Array(P.n); H4.vx = new Float32Array(P.n); H4.vy = new Float32Array(P.n); H4.w = new Float32Array(P.n); H4.g = false;
        H4.G = 28; H4.gc = Math.ceil(Wd / H4.G) + 2; H4.gr = Math.ceil(Ht / H4.G) + 2; H4.fx = new Float32Array(H4.gc * H4.gr); H4.fy = new Float32Array(H4.gc * H4.gr);
      },
      draw: function (t, dt, a, sh, prc) {
        var P = H4.P, n = P.n, G = H4.G, gc = H4.gc, gr = H4.gr, fx = H4.fx, fy = H4.fy, k60 = dt / 16.7, mov = false;
        // grabbing: the grains near the press point are held with a soft falloff (their weight is fixed for the whole pull)
        if (PO.down && !H4.g) { H4.g = true; var R0 = small ? 110 : 170; for (var i = 0; i < n; i++) { var dx = P.x[i] + H4.ox[i] - PO.sx, dy = P.y[i] + H4.oy[i] - PO.sy; H4.w[i] = Math.exp(-(dx * dx + dy * dy) / (2 * R0 * R0 * 0.36)); } }
        if (!PO.down && H4.g) { H4.g = false; var kx = PO.vx * 24, ky = PO.vy * 24; for (var r0 = 0; r0 < gr; r0++) for (var c0 = 0; c0 < gc; c0++) { var dx2 = c0 * G - PO.x, dy2 = r0 * G - PO.y, w0 = Math.exp(-(dx2 * dx2 + dy2 * dy2) / (2 * 180 * 180)); fx[r0 * gc + c0] += kx * w0; fy[r0 * gc + c0] += ky * w0; } }   // the release swirls
        if (PO.x > -1e3 && !S.RM && !PO.down) {   // hovering stirs it, as in Concept C
          var R = 110, gain = 38, c1 = Math.floor((PO.x - R) / G), c2 = Math.ceil((PO.x + R) / G), r1 = Math.floor((PO.y - R) / G), r2 = Math.ceil((PO.y + R) / G);
          for (var r = Math.max(0, r1); r <= Math.min(gr - 1, r2); r++) for (var c = Math.max(0, c1); c <= Math.min(gc - 1, c2); c++) { var ddx = c * G - PO.x, ddy = r * G - PO.y, d = Math.sqrt(ddx * ddx + ddy * ddy); if (d > R) continue; var uu = 1 - d / R, ww = Math.min(1, uu * uu * (3 - 2 * uu) * 0.32 * k60); fx[r * gc + c] += (PO.vx * gain - fx[r * gc + c]) * ww; fy[r * gc + c] += (PO.vy * gain - fy[r * gc + c]) * ww; }
        }
        var decay = Math.pow(0.94, k60);
        for (var r3 = 1; r3 < gr - 1; r3++) for (var c3 = 1; c3 < gc - 1; c3++) { var j = r3 * gc + c3; fx[j] = (fx[j] * 0.8 + (fx[j - 1] + fx[j + 1] + fx[j - gc] + fx[j + gc]) * 0.05) * decay; fy[j] = (fy[j] * 0.8 + (fy[j - 1] + fy[j + 1] + fy[j - gc] + fy[j + gc]) * 0.05) * decay; }
        var Dx = 0, Dy = 0; if (H4.g) { var ddx2 = PO.x - PO.sx, ddy2 = PO.y - PO.sy, dd = Math.sqrt(ddx2 * ddx2 + ddy2 * ddy2) || 1, Lm = Wd * 0.45, kq = Lm * (1 - Math.exp(-dd / Lm)) / dd; Dx = ddx2 * kq; Dy = ddy2 * kq; }
        var ink = [], vio = [], sp = 0.024 * k60, damp = Math.pow(0.88, k60), hold = spr(dt, 40), br = a.bass * 2.2, ph = a.phase;
        for (var q = 0; q < n; q++) {
          var X = P.x[q] + H4.ox[q], Y = P.y[q] + H4.oy[q];
          if (H4.g && H4.w[q] > 0.02) {   // held: pulled toward its share of the drag, the strand stretching between
            var tx = Dx * Math.pow(H4.w[q], 0.7), ty = Dy * Math.pow(H4.w[q], 0.7); H4.vx[q] = (tx - H4.ox[q]) * hold * H4.w[q] + H4.vx[q] * (1 - H4.w[q]); H4.vy[q] = (ty - H4.oy[q]) * hold * H4.w[q] + H4.vy[q] * (1 - H4.w[q]);
          } else {
            var gx = X / G, gy = Y / G, ix = gx | 0, iy = gy | 0, vxF = 0, vyF = 0;
            if (ix >= 0 && iy >= 0 && ix < gc - 1 && iy < gr - 1) { var tx2 = gx - ix, ty2 = gy - iy, j0 = iy * gc + ix; vxF = (fx[j0] * (1 - tx2) + fx[j0 + 1] * tx2) * (1 - ty2) + (fx[j0 + gc] * (1 - tx2) + fx[j0 + gc + 1] * tx2) * ty2; vyF = (fy[j0] * (1 - tx2) + fy[j0 + 1] * tx2) * (1 - ty2) + (fy[j0 + gc] * (1 - tx2) + fy[j0 + gc + 1] * tx2) * ty2; }
            H4.vx[q] = (H4.vx[q] + vxF * 0.11 * k60 - H4.ox[q] * sp) * damp; H4.vy[q] = (H4.vy[q] + vyF * 0.11 * k60 - H4.oy[q] * sp) * damp;
          }
          H4.ox[q] += H4.vx[q] * k60; H4.oy[q] += H4.vy[q] * k60;
          if (!mov && Math.abs(H4.vx[q]) + Math.abs(H4.vy[q]) > 0.02) mov = true;
          var bX = 0, bY = 0; if (br > 0.02) { bX = (fbm(P.x[q] * 0.01 + ph, P.y[q] * 0.01) - 0.5) * br; bY = (fbm(P.x[q] * 0.01, P.y[q] * 0.01 + ph) - 0.5) * br; }
          var pr = prc >= 1 ? 1 : sm(cl(prc * 1.6 - P.x[q] / Wd * 0.6)); if (pr <= 0) continue;
          (beatV(a, q, t) ? vio : ink).push(X + bX, Y + bY, P.r[q] * pr * (1 + a.high * 0.25 * (hash(q, Math.floor(t / 120)) - 0.5)));
        }
        S.dots(x, ink, T.ink); S.dots(x, vio, T.violet);
        return mov || H4.g;
      },
      film: function () { return 0.3; }
    };

    C = { a: A, b: B, c: Cc, '1': H1, '2': H2, '3': H3, '4': H4 }[KIND];
    var build = function () {
      dpr = lite() ? 1 : Math.min(1.5, W.devicePixelRatio || 1); Wd = H.clientWidth || W.innerWidth; Ht = W.innerHeight; small = Wd < 640;
      if (!Wd || !Ht) return;
      cv.width = Math.round(Wd * dpr); cv.height = Math.round(Ht * dpr); cv.style.width = Wd + 'px'; cv.style.height = Ht + 'px';
      C.build(); if (IN) IN.ready = true;
    };
    var hide = function () { var g = stw ? stw.getBoundingClientRect().bottom < 0 : top.getBoundingClientRect().bottom < 0; cv.style.visibility = g ? 'hidden' : ''; if (B.el) B.el.style.visibility = g ? 'hidden' : ''; };
    W.addEventListener('scroll', hide, { passive: true });
    // the film stays off the letters and is lighter over the whole artwork
    S.mask(function (X, Y) { if (cv.style.visibility === 'hidden' || (S.rect ? S.rect(top) : top.getBoundingClientRect()).bottom < 0) return 1; return C.film(X, Y); });
    var draw = function (t, dt, a) {
      if (Wd !== (H.clientWidth || W.innerWidth) || Ht !== W.innerHeight) build();
      var hr = top.getBoundingClientRect(), hh = top.offsetHeight || Ht, p0 = cl(-hr.top / (hh * 0.85)), e = sm(p0);
      H.classList.toggle('me-pz-l', p0 < 0.6);
      if (stw && stw.getBoundingClientRect().bottom < 0) return false;
      if (IN) { if (IN.phase === 'leave') { if (!pressT0) pressT0 = S.now(); press = cl((S.now() - pressT0) / 1500); if (press >= 1) { IN.phase = 'done'; W.__meIntro = null; IN = null; } } else press = 0; }
      x.setTransform(dpr, 0, 0, dpr, 0, 0); x.fillStyle = T.paper; x.fillRect(0, 0, Wd, Ht);
      var mv = C.draw(t, dt, a, 0, press);
      // (round 5) a quiet band under the top bar, so the name, title and menu always read clearly over the artwork
      var band = small ? 132 : 74, gb = x.createLinearGradient(0, 0, 0, band); gb.addColorStop(0, 'rgba(240,238,233,1)'); gb.addColorStop(0.62, 'rgba(240,238,233,.92)'); gb.addColorStop(1, 'rgba(240,238,233,0)');
      x.fillStyle = gb; x.fillRect(0, 0, Wd, band);
      rise(e);
      return true;
    };
    var go = function () { build(); hide(); S.add(draw, top); };
    var fl = [D.fonts.load('800 80px Archivo'), D.fonts.load('400 80px Mondwest')];
    try { Promise.all(fl).then(go, go); } catch (err) { go(); }
    var rt; W.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(build, 150); });
  };
})();
