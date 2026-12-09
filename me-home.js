/* me-home (Dec 9): Home's sections on the shared system (me-sys.js). Loaded only by index.html.
   Stage 2, the landing: MELISA / ERGANI set in round halftone (dense, readable dots that taper at the letter edges) on
   paper. Around it, an organic sound field of the same dots: a soft density gradient rising from the bottom and a band
   that travels across the screen like a slow wave. The bass bends and lifts the wave, the mids thicken it, the highs
   add a fine shimmer, strong beats light a few of its dots violet and nudge the letters by a fraction of a dot for a
   moment. The field steps back around the letters so it frames the name instead of competing with it. The cursor
   parts the field and presses the letters slightly. On the intro the name prints in, column by column; scrolling on,
   ink dots rise from the bottom and close the screen into the dark of the next section. */
(function () {
  var W = window, D = document, H = D.documentElement, S = W.__meSys;
  if (!S) return;
  var T = S.T, cl = T.cl, sm = T.sm, hash = T.hash, fbm = T.fbm;

  S.hero = function (hb) {
    var host = hb.closest('.mainc') || D.body, top = D.getElementById('top') || hb;
    var cv = D.createElement('canvas'); cv.setAttribute('aria-hidden', 'true'); cv.className = 'me-lf me-hero-cv'; host.insertBefore(cv, host.firstChild);
    var x = cv.getContext('2d'); if (!x) return;
    var IN = W.__meIntro || null; W.__meIntroCanvas = true; H.classList.add('me-pz', 'me-pz-l');
    var dpr = 1, Wd = 0, Ht = 0, hh = 0, P = 10, cols = 0, rows = 0, M = null, B = null, small = false, press = IN ? 0 : 1, pressT0 = 0, lastQ = -1;
    var stw = D.querySelector('[data-inkroot] .ab1') || D.querySelector('[data-inkroot] .stw');
    var build = function () {
      dpr = Math.min(1.5, W.devicePixelRatio || 1); Wd = H.clientWidth || W.innerWidth; Ht = W.innerHeight; hh = top.offsetHeight || Ht; small = Wd < 640;
      if (!Wd || !Ht) return;
      cv.width = Math.round(Wd * dpr); cv.height = Math.round(Ht * dpr); cv.style.width = Wd + 'px'; cv.style.height = Ht + 'px';
      P = T.pitch(); cols = Math.ceil(Wd / P) + 1; rows = Math.ceil(Ht / P) + 1;
      var pad = small ? 16 : Math.max(16, Math.min(56, Wd * 0.04));
      var tm = S.typeMask(Wd, hh, P, function (o, font) {
        var put = function (word, bx, by, bw, bh, right) { var fs = bh / 0.72; font(fs); var w = o.measureText(word).width; if (w > bw) { fs *= bw / w; font(fs); w = o.measureText(word).width; } var cap = fs * 0.72; o.fillText(word, right ? bx + bw - w : bx, right ? by + bh : by + cap); };
        if (small) { put('MELISA', pad, hh * 0.11, Wd - pad * 2, hh * 0.27); put('ERGANI', pad, hh * 0.45, Wd - pad * 2, hh * 0.27, true); }
        else { put('MELISA', pad, hh * 0.1, Wd * 0.56, hh * 0.3); put('ERGANI', Wd * 0.42, hh * 0.5, Wd * 0.58 - pad, hh * 0.3, true); }
      });
      M = tm.M;
      // the halo around the letters, where the field steps back
      B = M.slice(); var tmp = new Float32Array(B.length), tc = tm.cols, tr = tm.rows;
      for (var k = 0; k < 4; k++) {
        for (var r = 0; r < tr; r++) for (var c = 0; c < tc; c++) { var s = 0, n = 0; for (var e = -1; e <= 1; e++) if (c + e >= 0 && c + e < tc) { s += B[r * tc + c + e]; n++; } tmp[r * tc + c] = s / n; }
        for (r = 0; r < tr; r++) for (c = 0; c < tc; c++) { var s2 = 0, n2 = 0; for (var e2 = -1; e2 <= 1; e2++) if (r + e2 >= 0 && r + e2 < tr) { s2 += tmp[(r + e2) * tc + c]; n2++; } B[r * tc + c] = s2 / n2; }
      }
      M.cols = tc; M.rows = tr; lastQ = -1;
      if (IN) IN.ready = true;
    };
    var cov = function (A, c, r) { return c < 0 || r < 0 || c >= M.cols || r >= M.rows ? 0 : A[r * M.cols + c]; };
    var lastDraw = -1e4;
    var draw = function (t, dt, a) {
      if (!M) return true;
      if (Wd !== (H.clientWidth || W.innerWidth) || Ht !== W.innerHeight) build();
      var hr = top.getBoundingClientRect(), p0 = cl(-hr.top / (hh * 0.85)), e = sm(p0);
      var gone = stw ? stw.getBoundingClientRect().bottom < 0 : p0 >= 1;
      cv.style.visibility = gone ? 'hidden' : '';
      H.classList.toggle('me-pz-l', p0 < 0.6);
      if (gone) return false;
      // the intro: the name prints in, column by column, once the site opens
      if (IN) {
        if (IN.phase === 'leave') { if (!pressT0) pressT0 = S.now(); press = cl((S.now() - pressT0) / 1500); if (press >= 1) { IN.phase = 'done'; W.__meIntro = null; IN = null; } }
        else press = 0;
      }
      var quiet = a.on < 0.05 && S.cur.act < 0.01 && !IN && press >= 1;
      if (quiet && t - lastDraw < 33) return true;   // without music the field drifts at a calm 30 fps
      lastDraw = t;
      x.setTransform(dpr, 0, 0, dpr, 0, 0); x.fillStyle = T.paper; x.fillRect(0, 0, Wd, Ht);
      var ph = a.phase, sh = Math.round(-hr.top * 0.4 / P), mx = S.cur.sx, my = S.cur.sy, act = S.cur.act, R0 = T.reach(), R2 = R0 * R0;
      var ink = [], vio = [], grid = [], rMax = P * T.dotMax / 2, fill = P * 0.74;
      var waveY = function (xx) { return Ht * 0.64 + Math.sin(xx * 0.0036 + ph * 1.3) * Ht * (0.06 + a.bass * 0.07) + Math.sin(xx * 0.011 - ph * 0.8) * Ht * 0.02; };
      var bandW = Ht * (0.075 + a.mid * 0.05);
      for (var c = 0; c < cols; c++) {
        var X = c * P + P / 2, wy = waveY(X), cx0 = (c - 0.5) / cols;
        var prc = IN || press < 1 ? sm(cl(press * 1.6 - cx0 * 0.6)) : 1;   // the print-in sweeps left to right
        for (var r = 0; r < rows; r++) {
          var Y = r * P + P / 2, rr = r + sh, m = cov(M, c, rr), halo = cov(B, c, rr);
          var dx = X - mx, dy = Y - my, d2 = act > 0.01 ? dx * dx + dy * dy : 1e12, near = d2 < R2 ? 1 - Math.sqrt(d2) / R0 : 0;
          var px = X, py = Y;
          if (m > 0.04) {   // typographic halftone: full, readable dots, tapering at the edges
            var rad = rMax * Math.min(1, m * 1.25) * prc * (1 + near * 0.12);
            if (a.beat > 0.2 && (rr & 1)) px += (hash(c, rr) - 0.5) * P * 0.5 * a.beat;   // a brief, controlled shiver on strong beats
            if (e > 0) rad = Math.max(rad, fill * sm(cl(e * 1.5 - (1 - Y / Ht) * 0.5)));
            ink.push(px, py, rad); continue;
          }
          // the sound field
          var grad = cl((Y / Ht - 0.55) / 0.45) * 0.42, band = Math.exp(-Math.pow((Y - wy) / bandW, 2)) * (0.5 + a.energy * 0.35);
          var f = Math.max(grad, band) * (0.65 + 0.7 * fbm(X * 0.006 + ph * 0.5, Y * 0.006 - ph * 0.3));
          f *= 1 - Math.min(1, halo * 1.6);                         // steps back around the letters
          f += (fbm(X * 0.05 + ph * 3, Y * 0.05) - 0.5) * a.high * 0.12;   // the highs: fine shimmer
          if (near > 0) { var push = near * near * P * 1.6 / (Math.sqrt(d2) || 1); px += dx * push; py += dy * push; f *= 1 - near * 0.3; }
          py += Math.sin(X * 0.012 + ph * 2.2) * P * 0.5 * a.bass * band;  // the bass lifts the band
          var fr = f * rMax * 1.05;
          if (e > 0) fr = Math.max(fr, fill * sm(cl(e * 1.5 - (1 - Y / Ht) * 0.5)));   // the dark rises from the bottom
          if (fr < P * 0.08) { grid.push(px, py, P * T.dotMin * 0.5); continue; }
          ((a.beat > 0.15 && band > 0.3 && hash(c, r + Math.floor(t / 500)) < 0.1 * a.beat) ? vio : ink).push(px, py, fr);
        }
      }
      S.dots(x, grid, 'rgba(18,18,20,.22)'); S.dots(x, ink, T.ink); S.dots(x, vio, T.violet);
      if (e > 0.985) { x.fillStyle = T.ink; x.fillRect(0, 0, Wd, Ht); }
      return true;
    };
    // the canvas sits above the footer's opening: hidden once the next section has gone by, whatever the loop is doing
    var hide = function () { var g = stw ? stw.getBoundingClientRect().bottom < 0 : top.getBoundingClientRect().bottom < 0; cv.style.visibility = g ? 'hidden' : ''; };
    W.addEventListener('scroll', hide, { passive: true });
    var go = function () { build(); hide(); S.add(draw, top, { always: false }); };
    try { D.fonts.load('800 80px Archivo').then(go, go); } catch (err) { go(); }
    var rt; W.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(build, 150); });
  };

  /* Stage 3, the cards' images: no more pixel dissolve. Each preview opens with an editorial mask (it is uncovered from
     the bottom edge up, its image settling from a slight zoom), in reading order, once its card is on screen; while
     the page scrolls, every image drifts a few percent inside its frame. The pictures themselves are never filtered,
     and the ambient texture is cut out over them. */
  var cardsInit = function () {
    var ts = [].slice.call(D.querySelectorAll('.cc-vis .cc-t')).filter(function (t) { return !t.closest('x-dc'); });
    if (!ts.length) return false;
    S.protect(ts);
    H.classList.add('me-rv');
    if (S.RM || !('IntersectionObserver' in W)) { ts.forEach(function (t) { t.classList.add('rv'); }); return true; }
    // watch each card's image row (a tile's own closed mask would hide it from the observer)
    var rowsV = [].slice.call(D.querySelectorAll('.cc-vis')).filter(function (v) { return !v.closest('x-dc'); });
    var io = new IntersectionObserver(function (es) { es.forEach(function (en) {
      if (!en.isIntersecting) return; io.unobserve(en.target);
      [].slice.call(en.target.querySelectorAll('.cc-t')).forEach(function (t, i) { t.style.setProperty('--rvd', (0.1 + i * 0.09).toFixed(2) + 's'); t.classList.add('rv'); });
    }); }, { threshold: 0.15 });
    rowsV.forEach(function (v) { io.observe(v); });
    var ims = ts.map(function (t) { return t.querySelector('img'); }).filter(Boolean), lastY = -1;
    S.add(function () {
      var y = W.scrollY; if (y === lastY) return false; lastY = y; var vh = W.innerHeight;
      for (var i = 0; i < ims.length; i++) { var b = ims[i].parentNode.getBoundingClientRect(); if (b.bottom < 0 || b.top > vh) continue;
        var k = ((b.top + b.height / 2) / vh - 0.5); ims[i].style.setProperty('--py', (k * -4).toFixed(2) + '%'); }
      return false;
    }, D.querySelector('.cc'));
    return true;
  };
  var tries = 0; (function wait() { if (!cardsInit() && tries++ < 200) setTimeout(wait, 50); })();
})();
