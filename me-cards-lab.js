/* me-cards-lab (Dec 12): four motion-only prototypes for the approved discipline cards, ?cards=a | b | c | d (and e,
   a combination). The cards' layout, content, sizes and positions are untouched; only how they move changes. Without
   the parameter the approved deck motion runs as before.
   A  Editorial: flat, eased arrivals; heading, line, rows and images enter in a short sequence; images open from below.
   B  Halftone edge: the arriving card's leading edge is printed in the halftone material, so one surface turns into
      the next; the dots never sit over the arriving card's own pictures or text.
   C  Layered: heading, list, images and card ground settle at slightly different rates; nothing moves out of place.
   D  Elastic type: the big category heading arrives stretched and springs back into its exact shape.
   E  A + B + D, restrained.
   The Social card is still dealt off over About 2 at the end, as approved. */
(function () {
  var W = window, D = document, H = D.documentElement;
  // (Dec 14, V2 cleanup) the approved E is the default; ?cards=a..d shows the other prototypes, ?cards=0 the previous deck
  var KIND = (location.search.match(/[?&]cards=([a-e0])\b/) || [])[1] || 'e';
  if (KIND === '0') return;
  H.classList.add('mcl', 'mcl-' + KIND); W.__meCardsKind = KIND;
  /* (Dec 12, fix) one source of truth: every state of the cards is derived from the scroll. The site's own one-time
     entrances (the headings' letter-by-letter scramble, the text ink-in, the images' timed mask reveal and their eased
     drift) used to run on their own clocks on top of it and fought it whenever the scroll reversed; inside the cards they
     are switched off here (the hover effects stay). */
  var css = D.createElement('style');
  css.textContent = 'html.mcl .cc-vis .cc-t,html.mcl .cc-vis .cc-t img{transition:none !important}html.mcl.me-rv .cc-vis .cc-t{clip-path:none}html.mcl.me-rv .cc-vis .cc-t img{transform:none}html.mcl .cc-h.me-hid{visibility:visible !important}html.mcl .cc-h .cc-l{visibility:visible !important}html.mcl #work .cc-card *{filter:none !important}';   // (the ink-in fades text through filter; an important rule also outranks its animation)
  (D.head || H).appendChild(css);
  var skipInk = function () { var w = D.getElementById('work'); if (w) { w.setAttribute('data-ink-skip', ''); return true; } return false; };
  if (!skipInk() && W.MutationObserver) { var mo = new MutationObserver(function () { if (skipInk()) mo.disconnect(); }); mo.observe(H, { childList: true, subtree: true }); }
  var RM = W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var cl = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; }, sm = function (t) { return t * t * (3 - 2 * t); };
  var out3 = function (t) { return 1 - Math.pow(1 - t, 3); }, out5 = function (t) { return 1 - Math.pow(1 - t, 5); };
  var EDIT = KIND === 'a' || KIND === 'e', EDGE = KIND === 'b' || KIND === 'e', LAYER = KIND === 'c', ELAST = KIND === 'd' || KIND === 'e';

  W.__meCardsLab = function (o) {
    if (RM) return false;   // reduced motion: the approved, still deck
    var cards = o.cards, ins = o.ins, dims = o.dims, tail = o.tail, sec = o.sec, wm = o.wm, n = cards.length;
    if (EDIT || LAYER || KIND === 'e') H.classList.remove('me-rv');   // the scroll-tied reveals replace the one-time ones
    [].slice.call(sec.querySelectorAll('.cc-card *')).forEach(function (e) { if (e.style && /opacity\(0\)/.test(e.style.filter || '')) e.style.filter = ''; });   // any ink-in already armed
    var parts = ins.map(function (el) {
      return { h: el.querySelector('.cc-h'), num: el.querySelector('.cc-n'), d: el.querySelector('.cc-d'), cnt: el.querySelector('.cc-hd > span:not(.cc-n)'),
        rows: [].slice.call(el.querySelectorAll('.cc-ls li')), tiles: [].slice.call(el.querySelectorAll('.cc-vis .cc-t')), tx: el.querySelector('.cc-tx'), vis: el.querySelector('.cc-vis'),
        sp: { y: 1, vy: 0, x: 1, vx: 0 }, cv: null, key: '' };
    });
    parts.forEach(function (p) { if (p.h) p.h.style.transformOrigin = '0 100%'; p.tiles.forEach(function (t) { t.style.willChange = 'transform, clip-path'; }); });

    // B / E: a canvas above each card's leading edge, printed through the shared halftone material
    var S = W.__meSys, BAND = function () { return Math.round(W.innerHeight * (KIND === 'e' ? 0.09 : 0.11)); }, NZ = [];
    if (EDGE && S && S.htScreen) cards.forEach(function (c, i) {
      if (i === 0 && false) return;
      var cv = D.createElement('canvas'); cv.className = 'cl-edge'; cv.setAttribute('aria-hidden', 'true');
      cv.style.cssText = 'position:absolute;left:0;right:0;width:100%;pointer-events:none;z-index:2;opacity:0';
      c.insertBefore(cv, c.firstChild); parts[i].cv = cv; parts[i].cx = cv.getContext('2d');
    });
    var edge = function (p, i, E, t, a) {
      var cv = p.cv; if (!cv) return; var ctop = CT[i], vis = E > 0.001 && ctop > 0.5;   // alive until the card has really settled at the top
      // never faded as a whole (a faded band reads as a tinted strip with a ruled edge): near the end of the arrival the
      // printed front recedes into the card instead, its dots shrinking away from the top down
      put(cv, 'opacity', vis ? '1' : '0'); if (!vis) return; var rec = Math.round(sm(cl(1 - ctop / 90)) * 40) / 40;
      var bh = BAND(), w = CW[i], dpr = 1;
      if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(bh * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(bh * dpr); cv.style.height = bh + 'px'; cv.style.top = (-bh + 8) + 'px'; }   // overlaps the card's top by a few pixels
      put(cv, 'transformOrigin', '50% ' + (bh - 8 + INH[i] / 2).toFixed(1) + 'px'); put(cv, 'transform', ins[i].style.transform || '');   // in step with the card (same scale and lift)
      var key = w + '|' + bh + '|' + rec; if (cv.__key === key) return; cv.__key = key;   // the printed front is a fixed shape: drawn once, redrawn only as it recedes
      band(p.cx, 'edge' + i, w, bh, BG[i], 0.37 * i, i, 0, rec);
    };
    // the printed front: dense where the arriving surface is (the band's bottom), scattering into separate dots above it
    var band = function (x, key, w, bh, col, ph, i, amt, rec) {
      var s = S.htScreen(key, w, bh, W.innerWidth < 760 ? 3.4 : 4.2), T = s.T, K = s.K, dpr = 1;
      var nc = Math.ceil(w / 6) + 2; for (var q = 0; q < nc; q++) NZ[q] = S.T.fbm(q * 0.036 + ph * 0.3, ph * 0.1 + i * 7);   // the front's unevenness, one value per 6 px column
      for (var j = 0; j < s.n; j++) {
        var X = s.x[j], Y = s.y[j]; if (Y < -3 || Y > bh + 3) { T[j] = 0; continue; }
        var qx = X / 6, q0 = qx < 0 ? 0 : qx | 0, f = qx - q0, nz = NZ[q0] * (1 - f) + (NZ[q0 + 1] || NZ[q0]) * f, u = Y / bh + (nz - 0.5) * 0.55 + (s.h1[j] - 0.5) * 0.12 - 0.15;   // an uneven front, with ink scatter
        var tt = cl((u - (rec || 0) * 1.35) * 1.25 + (Y > bh - 10 ? 1 : 0)); if (amt) { var bb = 4 * tt * (1 - tt); T[j] = bb * bb * amt; K[j] = 0; } else { T[j] = tt * tt; K[j] = cl((u - 0.55) * 2.4); }   // (amt: a veil, thinning on both sides)                                      // separate dots far out, joining toward the card
      }
      x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, w, bh);
      S.htPaint(x, s, 0, s.cols - 1, 0, s.rows - 1, col, -1, amt ? 1.22 : 1.5);   // (full tone closes into the solid card: no tinted strip, no seam)
    };
    /* E: the last card's own exit. About 2 arrives the way every card has arrived: its surface rises from below with the
       same printed front, the Social card recedes a little as the cards before it did, its heading gives a restrained
       stretch, and About 2 (already in place underneath, its animation running) is uncovered rather than the card being
       flung away. A pure function of the scroll, so it reads the same forwards, backwards and at any speed. */
    var XE = null, xcol = null, last = n - 1;
    if (KIND === 'e' && S && S.htScreen) {
      XE = D.createElement('canvas'); XE.className = 'cl-edge cl-xedge'; XE.setAttribute('aria-hidden', 'true');
      XE.style.cssText = 'position:absolute;left:0;right:0;width:100%;pointer-events:none;z-index:3;opacity:0;top:0';
      cards[last].appendChild(XE); XE.cx = XE.getContext('2d');
    }
    var aboutCol = function () {
      if (xcol) return xcol; var a2 = D.querySelector('.ab2') || D.querySelector('#me-about');
      var c = a2 ? getComputedStyle(a2).backgroundColor : ''; if (!c || /rgba\(0, 0, 0, 0\)|transparent/.test(c)) { var mb = D.querySelector('#me-about'); c = mb ? getComputedStyle(mb).backgroundColor : ''; }
      if (!c || /rgba\(0, 0, 0, 0\)|transparent/.test(c)) c = '#121214'; return (xcol = c);
    };
    var lastExit = function (u, t, a, ct, tyL) {   // u: 0 (in place) .. 1 (About 2 fully arrived)
      var el = ins[last], cr = { top: ct }, er = { top: ct + (tyL || 0), height: INH[last] };
      // the card's content fades out into About 2 above the printed veil, rather than being cut by a ruled line
      if (u > 0.0005) { var cutY = er.height * (1 - u), fz = Math.min(140, er.height * 0.18), mk = 'linear-gradient(to bottom,#000 0px,#000 ' + Math.max(0, cutY - fz).toFixed(1) + 'px,rgba(0,0,0,0) ' + cutY.toFixed(1) + 'px)';
        put(el, 'webkitMaskImage', mk); put(el, 'maskImage', mk); put(el, 'clipPath', 'inset(0 0 ' + (u * 100).toFixed(3) + '% 0)'); }
      else { put(el, 'webkitMaskImage', ''); put(el, 'maskImage', ''); put(el, 'clipPath', ''); }
      if (!XE) return; var vis = u > 0.002 && u < 0.998; put(XE, 'opacity', vis ? Math.min(1, (1 - u) * 10, u * 30).toFixed(2) : '0'); if (!vis) return;
      var bh = Math.round(BAND() * 1.6), w = CW[last], edgeY = er.top + er.height * (1 - u) - cr.top;
      if (XE.width !== w || XE.height !== bh) { XE.width = w; XE.height = bh; XE.style.height = bh + 'px'; }
      put(XE, 'transform', 'translate3d(0,' + (edgeY - bh * 0.62).toFixed(1) + 'px,0)');
      if (XE.__key === w + '|' + bh) return; XE.__key = w + '|' + bh;   // a fixed veil, only moved
      // About 2 is the same ink as the Social card, so its front is printed the way About 2 itself is: its fine paper dots,
      // a sparse veil of them sweeping up across the card and taking the content with it
      var col = aboutCol(), nrm = function (c) { var z = XE.cx; z.fillStyle = '#000'; z.fillStyle = c; return String(z.fillStyle); }, same = nrm(col) === nrm(BG[last]);
      band(XE.cx, 'xedge', w, bh, same ? 'rgba(240,238,233,.5)' : col, 0.5, 9, same ? 0.38 : 0);
    };

    var lastY = W.scrollY, vel = 0, raf = 0, lastT = 0, ab2 = null, ldf = null, sine = function (x) { return 0.5 - 0.5 * Math.cos(Math.PI * cl(x)); };
    // (Dec 14, performance) every layout read happens once, at the top of the frame, before any style is written; sizes are
    // cached until a resize; styles are only written when they change; the printed edges are drawn once per shape
    var CT = [], INH = [], CW = [], BG = [], sizeOk = false, sizes = function () { for (var q = 0; q < n; q++) { INH[q] = ins[q].offsetHeight; CW[q] = cards[q].clientWidth; BG[q] = ins[q].style.backgroundColor || getComputedStyle(ins[q]).backgroundColor; } sizeOk = true; };
    W.addEventListener('resize', function () { sizeOk = false; });
    var put = function (e, k, v) { var c = e.__mcl || (e.__mcl = {}); if (c[k] !== v) { c[k] = v; e.style[k] = v; } };
    var move = function (t) {
      var vh = W.innerHeight, dt = Math.min(50, t - (lastT || t)); lastT = t;
      if (!sizeOk) sizes();
      for (var qi = 0; qi < n; qi++) CT[qi] = cards[qi].getBoundingClientRect().top;
      var sr = sec.getBoundingClientRect(), over = sr.top < vh * .6 && sr.bottom > vh * .4;
      var y = W.scrollY; vel += ((y - lastY) / Math.max(1, dt) - vel) * 0.25; lastY = y;
      var tr = tail.getBoundingClientRect(), tl = cl((vh - tr.top) / (tail.offsetHeight || 1)), deal = sm(cl((tl - .05) / .85)), moving = false, a = S ? S.A : null;
      /* the last card's exit runs on one continuous value: the tail's progress, carried on into About 2's own progress
         (which begins exactly where the tail ends), so the card leaves while the first figure of About 2 is forming
         instead of before it, and the same value runs it backwards */
      var xu = 0;
      if (KIND === 'e') {
        var a2 = ab2 || (ab2 = D.querySelector('.ab2')), q2 = 0;
        if (a2) { if (ldf == null) ldf = parseFloat(getComputedStyle(a2).getPropertyValue('--lead')) || 0; var r2 = a2.getBoundingClientRect(), ld = ldf * vh / 100, span2 = Math.max(1, a2.offsetHeight - vh - ld); q2 = Math.max(0, (-r2.top - ld) / span2) * span2 / (tail.offsetHeight || 1); }
        var sx = (tl >= 1 ? 1 + q2 : tl);
        xu = sine(cl((sx - 0.42) / 1.1));
        W.__meAb2Peek = xu > 0;
      }
      wm.forEach(function (el) { put(el, 'opacity', over ? '0' : ''); });
      for (var i = 0; i < n; i++) {
        var el = ins[i], p = parts[i], ct = CT[i], nx = cards[i + 1];
        var span = vh - 56, E = sm(cl(1 - (ct - 56) / span)), k = nx ? sm(cl(1 - (CT[i + 1] - 56) / span)) : 0, side = i % 2 ? 1 : -1;   // 1 exactly when the card is in place
        var tx = 0, ty = 0, rot = 0, sc = 1, rad = 0, sh = 0, dim = 0, op = '';
        if (EDIT || EDGE || LAYER) {   // flat arrivals (no tilt): A eases scale and corners, B and C slide in flat
          if (KIND === 'e') {   // (Dec 12) no zoom: the cards keep their full size; one surface blends into the next through the printed edge
            if (E >= 1 && k > 0) dim = .45 * k;
          } else if (E < 1) { var Ee = out3(E); if (EDIT) { sc = .94 + .06 * Ee; rad = 18 * (1 - Ee); sh = (1 - Ee) * .8; } if (LAYER) sc = .985 + .015 * E; }
          else if (k > 0) { sc = 1 - (EDIT ? .05 : .03) * k; ty = -vh * .02 * k; rad = (EDIT ? 18 : 0) * k; dim = .55 * k; }
        } else {                       // D keeps the approved deck motion around the elastic heading
          if (E < 1) { sc = .88 + .12 * E; rot = side * 3.2 * (1 - E); rad = 26 * (1 - E); sh = 1 - E; }
          else if (k > 0) { sc = 1 - .1 * k; ty = -vh * .025 * k; rad = 26 * k; dim = .6 * k; }
        }
        if (KIND === 'e' && i === last && xu >= 0.999) op = '0';
        if (tl > 0) {
          if (i < n - 1) op = '0';
          else if (KIND === 'e') { ty = Math.max(0, -ct); dim = 0; }   // held in place, full size, while About 2 is printed over it   // (held in place once the deck's own space ends)
          else { var d = deal; if (KIND === 'd') { tx -= W.innerWidth * .08 * d; rot -= 9 * d; } else rot -= 3 * d; ty += -vh * 1.18 * d; rad = Math.max(rad, 22 * Math.min(1, d * 4)); sh = Math.max(sh, Math.min(1, d * 3)); }
        }
        put(el, 'transform', (tx || ty || rot || sc !== 1) ? 'translate3d(' + tx.toFixed(1) + 'px,' + ty.toFixed(1) + 'px,0) rotate(' + rot.toFixed(2) + 'deg) scale(' + sc.toFixed(4) + ')' : '');
        put(el, 'borderRadius', rad > .2 ? rad.toFixed(1) + 'px' : '');
        put(el, 'boxShadow', sh > .01 ? '0 ' + (30 * sh).toFixed(0) + 'px ' + (90 * sh).toFixed(0) + 'px rgba(0,0,0,' + (.45 * sh).toFixed(3) + ')' : '');
        put(el, 'opacity', op); put(dims[i], 'opacity', dim.toFixed(2));
        if (i === last && KIND === 'e') lastExit(xu, t, a, ct, ty);
        var near = (ct < vh * 1.05 && ct > -vh * 1.5) || (KIND === 'e' && i === last && xu > 0);
        if (!near) continue;

        // ---- inner motion ----
        if (EDIT) {   // a short sequence: number and heading, then the line and rows, the images opening from below
          var e1 = out5(cl((E - .3) / .5)), e2 = out3(cl((E - .45) / .45));
          if (p.h) { p.h.style.opacity = e1.toFixed(3); if (!ELAST) p.h.style.transform = e1 < 1 ? 'translate3d(0,' + (48 * (1 - e1)).toFixed(1) + 'px,0)' : ''; }
          if (p.num) { p.num.style.opacity = e1.toFixed(3); p.num.style.transform = e1 < 1 ? 'translate3d(0,' + (30 * (1 - e1)).toFixed(1) + 'px,0)' : ''; }
          if (p.d) p.d.style.opacity = e2.toFixed(3); if (p.cnt) p.cnt.style.opacity = e2.toFixed(3);
          p.rows.forEach(function (r, j) { var e = out3(cl((E - .5 - j * .045) / .35)); r.style.opacity = e.toFixed(3); r.style.transform = e < 1 ? 'translate3d(0,' + (16 * (1 - e)).toFixed(1) + 'px,0)' : ''; });
          var stg = Math.min(.05, .22 / Math.max(1, p.tiles.length - 1)); p.tiles.forEach(function (tile, j) { var e = out5(cl((E - .3 - j * stg) / .4)), img = tile.querySelector('img'); tile.style.clipPath = e < 1 ? 'inset(' + ((1 - e) * 100).toFixed(2) + '% 0 0 0)' : ''; tile.style.opacity = e < .04 ? (e / .04).toFixed(3) : ''; if (img) img.style.transform = e < 1 && KIND !== 'e' ? 'scale(' + (1 + .07 * (1 - e)).toFixed(4) + ')' : ''; /* (E: no zoom on the pictures either) */ });
          if (i === last && KIND === 'e' && xu > 0) { var fx = (1 - .3 * sm(xu)).toFixed(3); if (p.tx) p.tx.style.opacity = fx; if (p.vis) p.vis.style.opacity = fx; }
          else if (k > 0 && E >= 1) { var f = (1 - .25 * k).toFixed(3); if (p.tx) p.tx.style.opacity = f; if (p.vis) p.vis.style.opacity = f; } else { if (p.tx) p.tx.style.opacity = ''; if (p.vis) p.vis.style.opacity = ''; }
        }
        if (LAYER) {  // the same layout, settling at different rates: heading first, then the list, the images last
          var u = 1 - E, hy = 64 * Math.pow(u, 1.4) - 34 * k, ly = 30 * u - 16 * k, iy = 120 * Math.pow(u, 0.9) - 8 * k;
          if (p.h) p.h.style.transform = Math.abs(hy) > .1 ? 'translate3d(0,' + hy.toFixed(1) + 'px,0)' : '';
          if (p.num) p.num.style.transform = Math.abs(hy) > .1 ? 'translate3d(0,' + (hy * .7).toFixed(1) + 'px,0)' : '';
          if (p.tx) p.tx.style.transform = Math.abs(ly) > .1 ? 'translate3d(0,' + ly.toFixed(1) + 'px,0)' : '';
          if (p.vis) { p.vis.style.transform = Math.abs(iy) > .1 ? 'translate3d(0,' + iy.toFixed(1) + 'px,0) scale(' + (1 - .03 * u).toFixed(4) + ')' : ''; p.vis.style.transformOrigin = '100% 100%'; }
          p.tiles.forEach(function (tile, j) { var ty2 = (j % 2 ? 1 : -1) * 10 * u; tile.style.transform = Math.abs(ty2) > .1 ? 'translate3d(0,' + ty2.toFixed(1) + 'px,0)' : ''; });
        }
        if (ELAST && p.h) {   // the heading arrives stretched and settles with one small give, as a function of the scroll alone
          var amt = KIND === 'e' ? 0.6 : 1, fa = cl((E - 0.45) / 0.55), el2 = E >= 1 ? 0 : (1 - fa) * (1 - fa) * Math.cos(fa * Math.PI * 1.6);   // 1 at the start of the arrival, a slight undershoot, exactly 0 in place
          var ty3 = 1 + 0.42 * el2 * amt - 0.22 * k * amt, tx3 = 1 - 0.12 * el2 * amt + 0.06 * k * amt;
          if (i === last && KIND === 'e' && tl > 0) { var xd = Math.sin(Math.PI * cl(xu)); ty3 -= 0.22 * xd * amt; tx3 += 0.06 * xd * amt; }   // the same restrained give as a covered card
          var off = EDIT ? 48 * (1 - out5(cl((E - .3) / .5))) : 0;
          var key = tx3.toFixed(4) + ty3.toFixed(4) + off.toFixed(1);
          if (key !== p.key) { p.key = key; p.h.style.transform = (Math.abs(tx3 - 1) + Math.abs(ty3 - 1) > 0.0005 || off > .1) ? 'translate3d(0,' + off.toFixed(1) + 'px,0) scale(' + tx3.toFixed(4) + ',' + ty3.toFixed(4) + ')' : ''; }
        }
        if (EDGE) edge(p, i, E, t, a);
      }
      if (Math.abs(vel) > 0.02 && !ELAST) moving = true;
      return moving || (EDGE && parts.some(function (p) { return p.cv && +p.cv.style.opacity > 0; })) || (XE && +XE.style.opacity > 0);
    };
    var tick = function (t) { raf = 0; if (move(t)) raf = requestAnimationFrame(tick); };
    var kick = function () { if (!raf) raf = requestAnimationFrame(tick); };
    W.addEventListener('scroll', kick, { passive: true }); W.addEventListener('resize', kick);
    kick();
    return true;
  };
})();
