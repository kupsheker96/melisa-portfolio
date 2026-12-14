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
  H.classList.add('me-home');

  S.hero = function (hb) {
    // (round 4) hero concepts for comparison: ?hero=a / b / c (me-hero-lab.js); without it, the Deploy 19 landing
    if (S.heroLab && /[?&]hero=[abc1-4]\b/.test(location.search)) return S.heroLab(hb);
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
      if (IN && IN.lab) {   // (Dec 12) the intro lab drives the landing: how far the name has resolved, how soft it still is
        if (IN.phase === 'done') { W.__meIntro = null; IN = null; press = 1; } else press = IN.rev || 0;
      } else if (IN) {
        if (IN.phase === 'leave') { if (!pressT0) pressT0 = S.now(); press = cl((S.now() - pressT0) / 1500); if (press >= 1) { IN.phase = 'done'; W.__meIntro = null; IN = null; } }
        else press = 0;
      }
      var quiet = a.on < 0.05 && S.cur.act < 0.01 && !IN && press >= 1;
      if (quiet && t - lastDraw < 33) return true;   // without music the field drifts at a calm 30 fps
      lastDraw = t;
      x.setTransform(dpr, 0, 0, dpr, 0, 0); x.fillStyle = T.paper; x.fillRect(0, 0, Wd, Ht);
      var ph = a.phase, sh = Math.round(-hr.top * 0.4 / P), mx = S.cur.sx, my = S.cur.sy, act = S.cur.act, R0 = T.reach(), R2 = R0 * R0;
      var ink = [], fld = [], vio = [], amb = [[], [], []], avio = [], rMax = P * T.dotMax / 2, fill = P * 0.74, Fd = S.field(), Fc = Fd.cols, Fn = Fd.rad.length;
      var waveY = function (xx) { return Ht * 0.64 + Math.sin(xx * 0.0036 + ph * 1.3) * Ht * (0.06 + a.bass * 0.07) + Math.sin(xx * 0.011 - ph * 0.8) * Ht * 0.02; };
      var bandW = Ht * (0.075 + a.mid * 0.05);
      for (var c = 0; c < cols; c++) {
        var X = c * P + P / 2, wy = waveY(X), cx0 = (c - 0.5) / cols;
        var prc = IN || press < 1 ? sm(cl(press * 1.6 - cx0 * 0.6)) : 1;   // the print-in sweeps left to right
        if (IN && IN.lab && IN.order !== 'sweep') prc = -1;   // resolved per cell below (an organic, noise-led order)
        for (var r = 0; r < rows; r++) {
          var Y = r * P + P / 2, rr = r + sh, m = cov(M, c, rr), halo = cov(B, c, rr);
          var dx = X - mx, dy = Y - my, d2 = act > 0.01 ? dx * dx + dy * dy : 1e12, near = d2 < R2 ? 1 - Math.sqrt(d2) / R0 : 0;
          var px = X, py = Y;
          if (m > 0.04) {   // typographic halftone: full, readable dots, tapering at the edges
            var pc = prc >= 0 ? prc : (IN.order === 'all' ? sm(cl(press)) : sm(cl(press * 1.55 - T.fbm(c * 0.07 + 3.3, rr * 0.07) * 0.55)));
            var rad = rMax * Math.min(1, m * 1.25) * pc * (1 + near * 0.12);
            if (a.beat > 0.2 && (rr & 1)) px += (hash(c, rr) - 0.5) * P * 0.5 * a.beat;   // a brief, controlled shiver on strong beats
            if (e > 0) rad = Math.max(rad, fill * sm(cl(e * 1.5 - (1 - Y / Ht) * 0.5)));
            ink.push(px, py, rad); continue;
          }
          // the sound field
          var grad = cl((Y / Ht - 0.55) / 0.45) * 0.42, band = Math.exp(-Math.pow((Y - wy) / bandW, 2)) * (0.5 + a.energy * 0.35);
          var f = Math.max(grad, band) * (0.65 + 0.7 * fbm(X * 0.006 + ph * 0.5, Y * 0.006 - ph * 0.3));
          if (IN && IN.lab) f *= IN.fld == null ? 1 : IN.fld;   // the intro can let the field emerge too
          f *= 1 - Math.min(1, halo * 1.6);                         // steps back around the letters
          f += (fbm(X * 0.05 + ph * 3, Y * 0.05) - 0.5) * a.high * 0.12;   // the highs: fine shimmer
          if (near > 0) { var push = near * near * P * 1.6 / (Math.sqrt(d2) || 1); px += dx * push; py += dy * push; f *= 1 - near * 0.3; }
          py += Math.sin(X * 0.012 + ph * 2.2) * P * 0.5 * a.bass * band;  // the bass lifts the band
          var fr = f * rMax * 1.05;
          if (e > 0) fr = Math.max(fr, fill * sm(cl(e * 1.5 - (1 - Y / Ht) * 0.5)));   // the dark rises from the bottom
          if (fr < P * 0.08) {   // (Dec 9, round 2) no uniform grid: the page's living field, stepping back from the letters
            continue;   // (round 4) the page's texture is the film above everything now
          }
          // (round 3) the sound field is background too: stippled with the page's stable offsets and sizes, easing back to
          // the regular grid only where the dark closes in from the bottom (so the screen still closes cleanly)
          var sf = 1 - (e > 0 ? sm(cl(fr / fill)) : 0), fj = r * Fc + c;
          if (fj < Fn && sf > 0) { px += Fd.jx[fj] * 0.8 * sf; py += Fd.jy[fj] * 0.8 * sf; fr *= 1 + (Math.sqrt(Fd.sz[fj]) - 1) * sf; }
          ((a.beat > 0.15 && band > 0.3 && hash(c, r + Math.floor(t / 500)) < 0.1 * a.beat) ? vio : S.HT ? fld : ink).push(px, py, fr);
        }
      }
      if (S.HT && S.htInk) {   // (Dec 12) printed through the halftone material: no more grid of identical circles
        var LB = IN && IN.lab ? IN : null, bl = LB ? 1 + (LB.soft || 0) * 6 : 1, kI = LB ? (LB.k || 0) : 0;   // the intro: a soft tonal field resolving into the fine print
        var kH = S.htNear(mx, my, R0 * 1.5, LB ? 0 : act * 0.95), rmH = 1 + 0.4 * sm(cl(e * 1.4)), oH = { w: Wd, h: Ht, key: 'hero', pitch: P, k: 0.08 + a.bass * 0.3 + kI, kAt: kH, ph: ph * 0.04, rmul: rmH, blur: bl, gain: LB && LB.soft ? 2.2 + LB.soft * 0.8 : 0 };
        S.htBatch(x, T.ink, function () {
          if (!LB) { oH.blur = 0.5; oH.noise = 0.06; oH.gain = 3.4; }   // (Dec 14, V2 cleanup) crisper letters once the intro has resolved: tighter tone, cleaner edges
          S.htInk(x, ink, T.ink, oH);
          var oF = { w: Wd, h: Ht, key: 'herof', pitch: P, k: oH.k, kAt: kH, rmul: rmH, gain: e > 0 ? 1 + 1.5 * sm(cl(e * 1.4)) : (LB ? 1 : 0.6), noise: 0.3, blur: bl };   // (V2 cleanup: a lighter sound field, more paper)
          S.htInk(x, fld, T.ink, oF);   // the sound field: a lighter, airier print
        });
        oH.key = 'herov'; S.htInk(x, vio, T.violet, oH);
      } else { S.dots(x, ink, T.ink); S.dots(x, vio, T.violet); }
      if (e > 0.985) { x.fillStyle = T.ink; x.fillRect(0, 0, Wd, Ht); }
      return true;
    };
    // the canvas sits above the footer's opening: hidden once the next section has gone by, whatever the loop is doing
    var hide = function () { var g = stw ? stw.getBoundingClientRect().bottom < 0 : top.getBoundingClientRect().bottom < 0; cv.style.visibility = g ? 'hidden' : ''; };
    W.addEventListener('scroll', hide, { passive: true });
    var ab1st = D.querySelector('[data-inkroot] .ab1-st') || D.querySelector('.ab1-st');
    // (round 4) the film stays off the letters and their halo (the landing's own field already frames them)
    S.mask(function (X, Y) {
      if (!M || cv.style.visibility === 'hidden') return 1; var tb = S.rect ? S.rect(top) : top.getBoundingClientRect(); if (tb.bottom < 0) return 1;
      var c = Math.floor(X / P), r = Math.floor(Y / P) + Math.round(-tb.top * 0.4 / P), hb2 = cov(B, c, r);
      return 1 - Math.min(1, hb2 * 2.2);
    });
    // the landing draws the page's field itself, from the top of the screen down to where About 1's stage begins
    S.own(function () { if (cv.style.visibility === 'hidden' || top.getBoundingClientRect().bottom < -40) return null; var b = ab1st ? ab1st.getBoundingClientRect().top : Ht; return [0, 0, W.innerWidth, Math.max(0, Math.min(W.innerHeight, b))]; });
    var go = function () { build(); hide(); S.add(draw, top, { always: false }); };
    try { D.fonts.load('800 80px Archivo').then(go, go); } catch (err) { go(); }
    var rt; W.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(build, 150); });
  };


  /* (Dec 9, round 2) the footer's name on the landing's own type renderer: the same shared grid and pitch, the same
     typographic halftone rule (full dots inside the letters, tapering where the outline crosses a cell), the same
     cursor press and the same brief shiver on strong beats, at half strength: a quieter echo of the landing. The
     living field around it comes from the page's ambient layer, which steps back from the name the way the landing's
     field steps back from MELISA / ERGANI. The name prints in from left to right when the footer arrives; the contact
     links still reshape it (EMAIL, LINKEDIN, BEHANCE, BACK TO TOP), dot by dot in the same sweep. */
  S.footName = function (wm, items, ft) {
    var cv = D.createElement('canvas'); cv.className = 'pf-cv me-fn'; cv.setAttribute('aria-hidden', 'true'); wm.appendChild(cv);
    var x = cv.getContext('2d'); if (!x) return;
    var dpr = 1, Wd = 0, Ht = 0, pt = 0, P = 10, cache = {}, cur = null, old = null, sw = 1, sw0 = 0, prin = S.RM ? 1 : 0, prT0 = 0, active = null, idle = { w: 'MELISA ERGANI' };
    var words = [].slice.call(wm.querySelectorAll('.wmw')), MC = null, OX = null, OY = null, VX = null, VY = null, moving = false;
    cv.style.pointerEvents = 'none';   // the links above and around it keep their own hit areas
    var mask = function (sp) {
      var key = sp.w + (sp.arrow || ''); if (cache[key]) return cache[key];
      var tm = S.typeMask(Wd, Ht, P, function (o, font) {
        if (sp.w === 'MELISA ERGANI' && words.length === 2) {   // where the DOM sets the two words (one line on wide screens, two on phones)
          words.forEach(function (wd) {
            var bx = wd.offsetLeft, by = wd.offsetTop - pt, bw = wd.offsetWidth, bh = Math.min(wd.offsetHeight, Ht - by), txt = wd.textContent.trim();
            var fs = bh / 0.72; font(fs); var w = o.measureText(txt).width; if (w > bw * 1.02) { fs *= bw / w; font(fs); w = o.measureText(txt).width; }
            o.fillText(txt, bx + (bw - w) / 2, by + fs * 0.72);
          });
          return;
        }
        var fs = Ht / 0.72; font(fs); var aw = sp.arrow ? fs * 0.5 : 0, gap = sp.arrow ? fs * 0.18 : 0, w = o.measureText(sp.w).width, room = Wd * 0.98;
        if (w + gap + aw > room) { fs *= room / (w + gap + aw); font(fs); w = o.measureText(sp.w).width; aw = sp.arrow ? fs * 0.5 : 0; gap = sp.arrow ? fs * 0.18 : 0; }
        var cap = fs * 0.72, base = (Ht + cap) / 2; o.fillText(sp.w, 0, base);
        if (sp.arrow) {   // an up arrow, drawn like the band's
          var ax = w + gap, ay = base - cap, lw = fs * 0.1, mx = ax + aw / 2; o.strokeStyle = '#fff'; o.lineWidth = lw; o.lineCap = 'square'; o.beginPath();
          o.moveTo(mx, ay + cap - lw); o.lineTo(mx, ay + lw); o.moveTo(ax + lw, ay + aw * 0.5); o.lineTo(mx, ay + lw); o.lineTo(ax + aw - lw, ay + aw * 0.5); o.stroke();
        }
      });
      tm.M.cols = tm.cols; tm.M.rows = tm.rows; cache[key] = tm.M; return tm.M;
    };
    var build = function () {
      dpr = Math.min(1.5, W.devicePixelRatio || 1); pt = parseFloat(getComputedStyle(wm).paddingTop) || 0; Wd = wm.clientWidth; Ht = wm.clientHeight - pt;
      if (!Wd || Ht < 8) return false;
      cv.style.top = pt + 'px'; cv.width = Math.round(Wd * dpr); cv.height = Math.round(Ht * dpr); cv.style.width = Wd + 'px'; cv.style.height = Ht + 'px';
      P = T.pitch(); cache = {}; cur = mask(active || idle); old = null; sw = 1;
      var nC = cur.cols * cur.rows; OX = new Float32Array(nC); OY = new Float32Array(nC); VX = new Float32Array(nC); VY = new Float32Array(nC); return true;
    };
    var shape = function (sp) { if (!cur) return; old = cur; cur = mask(sp); sw0 = S.now(); sw = S.RM ? 1 : 0; S.kick(); };
    var cov = function (M, c, r) { return !M || c < 0 || r < 0 || c >= M.cols || r >= M.rows ? 0 : M[r * M.cols + c]; };
    var draw = function (t, dt, a) {
      if (!cur) return false;
      var b = cv.getBoundingClientRect(), vh = W.innerHeight, mc = MC || (MC = D.querySelector('.mainc')), shown = mc ? mc.getBoundingClientRect().bottom : 0;
      if (shown > b.bottom) return false;                      // still covered by the page (the footer waits underneath it)
      if (!prin && shown < b.top + b.height * 0.6) prT0 = prT0 || S.now();
      if (prT0 && prin < 1) prin = cl((S.now() - prT0) / 1300);
      if (sw < 1) sw = cl((S.now() - sw0) / 520);
      x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, Wd, Ht);
      /* (round 3) the cursor: every dot within a wide, soft radius (a smooth falloff, no hard edge) is pushed gently away
         from the pointer and grows a little; each dot sits on its own spring (slightly under-damped), so it follows the
         pointer smoothly and settles back into the letter with a small elastic give when the pointer moves on. The
         push is capped at just over a dot, so the letters stay whole and readable. The beat's shiver adds on top. */
      var cols = cur.cols, rows = cur.rows, rMax = P * T.dotMax / 2 * (1 + a.bass * 0.04), ink = [], R0 = T.reach() * 1.6, R2 = R0 * R0, act = S.cur.act, mx = S.cur.sx - b.left, my = S.cur.sy - b.top, kS = 1 - Math.exp(-dt / 55), damp = Math.exp(-dt / 70), mv = false;
      for (var c = 0; c < cols; c++) {
        var cx0 = c / cols, prc = prin >= 1 ? 1 : sm(cl(prin * 1.6 - cx0 * 0.6)), swc = sw >= 1 ? 1 : sm(cl(sw * 1.6 - cx0 * 0.6));
        for (var r = 0; r < rows; r++) {
          var m = cov(cur, c, r); if (swc < 1) m = cov(old, c, r) * (1 - swc) + m * swc;
          var j = r * cols + c;
          if (m <= 0.04) { OX[j] = OY[j] = VX[j] = VY[j] = 0; continue; }
          var X = c * P + P / 2, Y = r * P + P / 2, fall = 0, tx = 0, ty = 0;
          if (act > 0.01) { var dx = X - mx, dy = Y - my, d2 = dx * dx + dy * dy; if (d2 < R2) { var d = Math.sqrt(d2) || 1, u = 1 - d / R0; fall = u * u * (3 - 2 * u) * act; var push = fall * P * 1.15; tx = dx / d * push; ty = dy / d * push; } }
          if (!S.RM) {
            VX[j] = (VX[j] + (tx - OX[j]) * kS) * damp; VY[j] = (VY[j] + (ty - OY[j]) * kS) * damp; OX[j] += VX[j]; OY[j] += VY[j];
            if (!mv && (Math.abs(VX[j]) + Math.abs(VY[j]) > 0.02 || Math.abs(OX[j] - tx) + Math.abs(OY[j] - ty) > 0.05)) mv = true;
          }
          var rad = rMax * Math.min(1, m * 1.25) * prc * (1 + fall * 0.12); if (rad < 0.4) continue;
          var sx = 0; if (a.beat > 0.2 && (r & 1)) sx = (hash(c, r) - 0.5) * P * 0.25 * a.beat;   // half the landing's shiver
          ink.push(X + OX[j] + sx, Y + OY[j], rad);
        }
      }
      if (S.HT && S.htInk) S.htInk(x, ink, T.ink, { w: Wd, h: Ht, key: 'foot', pitch: P, k: 0.08 + a.bass * 0.25, kAt: S.htNear(mx, my, R0, act * 0.95), ph: a.phase * 0.04 });   // (Dec 12) the material
      else S.dots(x, ink, T.ink);
      moving = mv;
      return prin < 1 || sw < 1 || a.on > 0.05 || act > 0.01 || mv;
    };
    var leaveT = 0;
    items.forEach(function (it) {
      var sp = { w: it.getAttribute('data-w'), arrow: it.getAttribute('data-arrow') === 'up' };
      var on = function () { clearTimeout(leaveT); if (active === sp) return; active = sp; shape(sp); };
      var off = function () { leaveT = setTimeout(function () { active = null; shape(idle); }, 180); };
      it.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') on(); });
      it.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') off(); });
      it.addEventListener('focus', on); it.addEventListener('blur', off);
    });
    var go = function () { build(); S.add(draw, wm); };
    try { Promise.all([D.fonts.load('800 80px Archivo')]).then(go, go); } catch (e) { go(); }
    var rt; W.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { build(); S.kick(); }, 150); });
  };


  /* (Dec 9, round 2) CONCEPT, behind ?cards=feature until approved: an editorial featured preview. In each discipline
     one preview is always featured (the first project to begin with): it opens wide while the others narrow into a
     strip, so selecting a project name uncovers more of its picture sideways (a mask, the image itself untouched),
     the picture settles from a slight zoom, and its number and name appear on it. The chosen name steps in behind a
     round dot and its arrow turns to point at the picture. The last chosen stays featured (no flicker between rows),
     and nothing is dimmed. */
  var cfInit = function () {
    if (!/[?&]cards=feature/.test(location.search)) return true;
    var cards = [].slice.call(D.querySelectorAll('.cc-card')).filter(function (c) { return !c.closest('x-dc'); }); if (!cards.length) return false;
    H.classList.add('me-cf');
    cards.forEach(function (card) {
      var as = [].slice.call(card.querySelectorAll('.cc-ls a')), ts = [].slice.call(card.querySelectorAll('.cc-vis .cc-t:not(.sl)'));
      if (as.length < 2 || as.length !== ts.length) return;
      card.classList.add('cf');
      ts.forEach(function (t, i) { var b = as[i].querySelector('b'), cap = D.createElement('span'); cap.className = 'cf-cap'; cap.setAttribute('aria-hidden', 'true'); cap.textContent = (as[i].querySelector('span').textContent || '').trim() + '  ' + (b ? (b.getAttribute('aria-label') || b.textContent) : ''); t.appendChild(cap); });
      var n = ts.length, big = n >= 5 ? 44 : n >= 3 ? 50 : 60, rest = (86 - big) / (n - 1), cur = -1;
      var set = function (i) {
        if (i === cur) return; var dir = cur < 0 ? 0 : i > cur ? 1 : -1; cur = i;
        ts.forEach(function (t, k) { t.style.setProperty('--tw', (k === i ? big : rest).toFixed(2) + '%'); t.classList.toggle('ft', k === i); if (k === i) { t.style.setProperty('--cd', dir); t.classList.remove('cfz'); void t.offsetWidth; t.classList.add('cfz'); } });
        as.forEach(function (a, k) { a.classList.toggle('cf-on', k === i); });
      };
      as.forEach(function (a, i) { a.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') set(i); }); a.addEventListener('focus', function () { set(i); }); });
      ts.forEach(function (t, i) { t.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') set(i); }); });
      set(0);
    });
    return true;
  };
  var cfT = 0; (function wait() { if (!cfInit() && cfT++ < 200) setTimeout(wait, 50); })();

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
    /* (round 4, same look, far cheaper) the drift used to restart a 1.4 s CSS transition on every image on every scroll
       frame. Once an image has revealed, its transition is switched off and the drift is eased here instead (an
       exponential follow with a similar feel), only for images on screen, writing only when the value really changes. */
    var ims = ts.map(function (t) { return t.querySelector('img'); }).filter(Boolean), PY = ims.map(function () { return 0; }), PS = ims.map(function () { return ''; });
    ims.forEach(function (im) { var tl = im.parentNode; tl.addEventListener('transitionend', function (e) { if (e.target === im) tl.classList.add('rvd'); }); });
    S.add(function (t, dt) {
      var vh = W.innerHeight, k0 = 1 - Math.exp(-dt / 320), busy = false;
      for (var i = 0; i < ims.length; i++) { var tl = ims[i].parentNode, b = tl.getBoundingClientRect(); if (b.bottom < 0 || b.top > vh) continue;
        var tgt = ((b.top + b.height / 2) / vh - 0.5) * -4;
        if (!tl.classList.contains('rvd')) { PY[i] = tgt; } else { PY[i] += (tgt - PY[i]) * k0; if (Math.abs(tgt - PY[i]) > 0.01) busy = true; }
        var v = PY[i].toFixed(2); if (v !== PS[i]) { PS[i] = v; ims[i].style.setProperty('--py', v + '%'); } }
      return busy;
    }, D.querySelector('.cc'));
    W.addEventListener('scroll', S.kick, { passive: true });
    return true;
  };
  var tries = 0; (function wait() { if (!cardsInit() && tries++ < 200) setTimeout(wait, 50); })();
})();
