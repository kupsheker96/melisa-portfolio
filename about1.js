/* (Dec 9) Now on the shared system (me-sys.js): round dots on the common grid, one material rearranging itself:
   the scattered grid gathers into INDUSTRIAL DESIGN, the same dots travel (curved paths, each leaving a little after
   its neighbour) into + PSYCHOLOGY, then into = ? in violet. The bass makes the dots breathe; the cursor parts them
   with the shared reach. It runs on me-sys's single loop. The text below describes the earlier version.
   About 1 (Dec 3): "Both, differently". A lenticular print made of the Index's square dots: the dots rise into
   HOW THINGS WORK, every column turns like a slat (centre first, a violet wave front) into WHY PEOPLE INTERACT, and
   once more into both phrases together. Then a cream sheet swells up out of dots and the statement reads on its
   own page in black, word by word (pale grey, violet, black), each part highlighting as it finishes. The violet
   roles screen then rises over it. Scroll-scrubbed and eased; the loop only runs while the scene moves. */
(function () {
  var D = document, W = window;
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches, FINE = matchMedia('(pointer: fine)').matches;
  var cl = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; }, sm = function (t) { return t * t * (3 - 2 * t); }, eo = function (t) { return 1 - Math.pow(1 - t, 3); };
  var hash = function (x, y) { var h = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return h - Math.floor(h); };
  var esc = function (s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;'); };
  var MAIN = 'I’m interested in how things work, why people interact with them, and what happens when you look at both differently.';
  var SUB = 'I explore through research, experiment through design, and keep questioning until the pieces make sense together.';

  function splitWords(el, html) {
    el.innerHTML = html; var wis = [];
    (function walk(node) {
      [].slice.call(node.childNodes).forEach(function (nd) {
        if (nd.nodeType !== 3) { walk(nd); return; }
        var f = D.createDocumentFragment();
        nd.textContent.split(/(\s+)/).forEach(function (w) {
          if (!w) return; if (/^\s+$/.test(w)) { f.appendChild(D.createTextNode(' ')); return; }
          var m = D.createElement('span'); m.className = 'abm'; var i = D.createElement('span'); i.className = 'abw'; i.textContent = w;
          m.appendChild(i); f.appendChild(m); wis.push(i);
        });
        node.replaceChild(f, nd);
      });
    })(el);
    var line = -1, top = null;
    wis.forEach(function (w) { var t = w.parentNode.offsetTop; if (top === null || Math.abs(t - top) > 4) { line++; top = t; } w.style.setProperty('--i', line); });
    return wis;
  }
  function rects4(x, a, col) { if (!a.length) return; x.fillStyle = col; x.beginPath(); for (var i = 0; i < a.length; i += 4) x.rect(a[i], a[i + 1], a[i + 2], a[i + 3]); x.fill(); }
  var setOn = function (el, v) { if (el) el.classList.toggle('on', !!v); };

  function init(sec) {
    var st = sec.querySelector('.ab1-st'), cv = st.querySelector('canvas'), x = cv.getContext('2d'), ui = st.querySelector('.ab1-ui');
    if (!x) return;
    var off = D.createElement('canvas'), oc = off.getContext('2d', { willReadFrequently: true });
    var Wd = 0, Ht = 0, small = false, dpr = 1, R = null;
    var font = function (fs) { oc.font = '800 ' + fs + 'px Archivo, sans-serif'; try { oc.fontStretch = 'extra-condensed'; } catch (e) { } };
    function textMask(lines, box, P, cols, rows, only) {
      off.width = Wd; off.height = Ht; oc.clearRect(0, 0, Wd, Ht); oc.fillStyle = '#fff'; oc.textBaseline = 'alphabetic';
      var lh = box.lh || 1.02, fs = box.h / (lines.length * 0.72 * lh - (lh - 1) * 0.72); font(fs);
      var wmax = Math.max.apply(null, lines.map(function (l) { return oc.measureText(l).width; })); if (wmax > box.w) { fs *= box.w / wmax; font(fs); }
      var cap = fs * 0.72, L = cap * lh, total = lines.length * L - (L - cap), top = box.y + (box.h - total) / 2;
      lines.forEach(function (l, i) { if (only && only.indexOf(i) < 0) return; var w = oc.measureText(l).width; oc.fillText(l, box.x + (box.w - w) / 2, top + cap + i * L); });
      var d = oc.getImageData(0, 0, Wd, Ht).data, M = new Float32Array(cols * rows);
      for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) { var px = Math.round(P / 2 + c * P), py = Math.round(P / 2 + r * P); if (px < Wd && py < Ht) M[r * cols + c] = d[(py * Wd + px) * 4 + 3] / 255; }
      return M;
    }
    var S = W.__meSys, TK = S && S.T;
    var mix = function (A, B, u) { return 'rgb(' + Math.round(A[0] + (B[0] - A[0]) * u) + ',' + Math.round(A[1] + (B[1] - A[1]) * u) + ',' + Math.round(A[2] + (B[2] - A[2]) * u) + ')'; };
    function cells(M, cols, rows, P, ox) { var o = []; for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) { var v = M[r * cols + c]; if (v > 0.3) o.push(c * P + P / 2, r * P + P / 2, v); } return o; }
    function build() {
      var P = TK ? TK.pitch() : (small ? 7 : 10), cols = Math.ceil(Wd / P) + 1, rows = Math.ceil(Ht / P) + 1;
      var html = esc(MAIN).replace('how things work,', '<span class="nw"><span class="k k1">how things work</span>,</span>').replace('why people interact with them,', '<span class="nw"><span class="k k2">why people interact with them</span>,</span>').replace('look at both differently.', '<span class="nw"><span class="k k3">look at both differently</span>.</span>');
      ui.innerHTML = '<span class="hd rise">[ About ]</span><span class="ct rise">01 / 03</span><div class="fig"></div><div class="pg"><span class="hd2">[ About ]</span><p class="main"></p><p class="sub"></p></div>';
      var main = ui.querySelector('.main'), sub = ui.querySelector('.sub');
      var mw = splitWords(main, html), sw = splitWords(sub, esc(SUB));
      var WS = [], seg = 0, segs = [[], [], [], sw]; mw.forEach(function (w) { segs[seg].push(w); if (/,$/.test(w.textContent) && seg < 2) seg++; });
      var WIN = [[0.6, 0.71], [0.71, 0.8], [0.8, 0.89], [0.88, 0.96]];
      segs.forEach(function (g, si) { g.forEach(function (w, j) { var a = WIN[si][0], b = WIN[si][1], n = Math.max(1, g.length); WS.push({ el: w, t0: a + (b - a) * 0.72 * j / n, d: (b - a) * 0.34, f: -1, v: !!w.closest('.k3') }); }); });
      var fr = ui.querySelector('.fig').getBoundingClientRect(), sr = st.getBoundingClientRect();
      var box = { x: fr.left - sr.left, y: fr.top - sr.top, w: fr.width, h: fr.height };
      if (!small) { var bw = Math.min(box.w, 1320); box.x += (box.w - bw) / 2; box.w = bw; }
      var mk = function (lines, only, lh) { box.lh = lh; return textMask(lines, box, P, cols, rows, only); };
      // her two fields, then the question the statement answers
      var T3 = [['INDUSTRIAL', 'DESIGN'], ['+ PSYCHOLOGY'], ['= ?']], spl = function (l) { return small && l.length === 1 && l[0].indexOf(' ') > 0 && l[0].length > 9 ? l[0].split(' ') : l; };
      var SH = T3.map(function (l) { return cells(mk(spl(l)), cols, rows, P); });
      var N = Math.min(small ? 1100 : 2200, Math.max.apply(null, SH.map(function (a) { return a.length / 3; })) | 0);
      // every shape as the same N dots, ordered left to right so the material slides across rather than scrambling
      var pick = function (src) { var o = new Float32Array(N * 3), m = src.length / 3, idx = []; for (var k = 0; k < N; k++) idx.push(Math.floor(k * m / N)); idx.sort(function (a, b) { return src[a * 3] - src[b * 3] || src[a * 3 + 1] - src[b * 3 + 1]; }); idx.forEach(function (j, k) { o[k * 3] = src[j * 3]; o[k * 3 + 1] = src[j * 3 + 1]; o[k * 3 + 2] = src[j * 3 + 2]; }); return o; };
      var G = new Float32Array(N * 3); for (var k = 0; k < N; k++) { G[k * 3] = (Math.floor(hash(k, 11) * cols) + 0.5) * P; G[k * 3 + 1] = (Math.floor(hash(k, 17) * rows) + 0.5) * P; G[k * 3 + 2] = 0; }
      var dl = new Float32Array(N), ar = new Float32Array(N); for (var k2 = 0; k2 < N; k2++) { dl[k2] = hash(k2, 5) * 0.3; ar[k2] = (hash(k2, 9) - 0.5) * 2; }
      return { P: P, cols: cols, rows: rows, N: N, SH: [G, pick(SH[0]), pick(SH[1]), pick(SH[2])], dl: dl, ar: ar, WS: WS, PW: small ? 10 : 14,
        pg: ui.querySelector('.pg'), main: main, sub: sub, hd: ui.querySelector('.hd'), ct: ui.querySelector('.ct'),
        k: [1, 2, 3].map(function (n) { return [].slice.call(main.querySelectorAll('.k' + n)); }), ph: -1 };
    }
    // the scene's scroll, remapped: dots 0 to .42, the paper sheet .42 to .52, reading .52 to .8, then a hold for the violet
    function remap(u) { return u < 0.42 ? u / 0.42 * 0.5 : u < 0.52 ? 0.5 + (u - 0.42) : u < 0.8 ? 0.6 + (u - 0.52) / 0.28 * 0.36 : 0.96 + cl((u - 0.8) / 0.04) * 0.04; }
    var PAPER = TK ? TK.rgb.paper : [240, 238, 233], INK = TK ? TK.rgb.ink : [18, 18, 20], VIO = TK ? TK.rgb.violet : [128, 80, 237], PALE = [206, 204, 198];
    var uRaw = 0;
    function draw(qq, t, a) {
      var P = R.P, N = R.N, SH = R.SH, q = cl(qq / 0.5) * 0.8;
      var g = cl((qq - 0.5) / 0.1), full = g >= 1;
      setOn(R.hd, qq > 0.005 && !full); setOn(R.ct, qq > 0.005 && !full); setOn(R.pg, qq > 0.585); setOn(R.main, qq > 0.585); setOn(R.sub, qq > 0.86);
      // (Dec 9, round 2) the statement leaves (lifts and fades) before the violet roles screen begins to rise, so the
      // violet never passes over words that are still meant to be read
      var ex = cl((uRaw - 0.845) / 0.03), exK = ex.toFixed(3);
      if (exK !== R.exK) { R.exK = exK; R.pg.style.opacity = (1 - ex).toFixed(3); R.pg.style.transform = ex > 0 ? 'translateY(' + (-ex * 28).toFixed(1) + 'px)' : ''; }
      R.WS.forEach(function (w) {
        var f = sm(cl((qq - w.t0) / w.d)); f = Math.round(f * 40) / 40; if (f === w.f) return; w.f = f;
        w.el.style.setProperty('color', w.v ? mix(PALE, VIO, f) : f < 0.5 ? mix(PALE, VIO, f * 2) : mix(VIO, INK, (f - 0.5) * 2), 'important'); return;
        w.el.style.color = w.v ? mix(PALE, VIO, f) : f < 0.5 ? mix(PALE, VIO, f * 2) : mix(VIO, INK, (f - 0.5) * 2);   // pale, through violet, to ink (the last phrase stays violet)
      });
      var stg0 = q < 0.4 ? 0 : q < 0.66 ? 1 : 2;
      if (stg0 !== R.ph) { R.ph = stg0; R.ct.textContent = '0' + (stg0 + 1) + ' / 03'; }
      var hk = qq < 0.715 ? -1 : qq < 0.805 ? 0 : qq < 0.895 ? 1 : 2;
      R.k.forEach(function (els, i) { els.forEach(function (e) { e.classList.toggle('hl', i === hk); e.classList.toggle('v', i === 2); }); });
      x.setTransform(dpr, 0, 0, dpr, 0, 0);
      var sb = st.getBoundingClientRect();
      // (Dec 9, round 2) the background is the page's living field (no uniform grid); on the paper page it turns ink
      if (full) { x.fillStyle = TK ? TK.paper : '#F0EEE9'; x.fillRect(0, 0, Wd, Ht); return; }
      x.fillStyle = TK ? TK.ink : '#121214'; x.fillRect(0, 0, Wd, Ht);   // its own dark ground (it no longer relies on the landing's canvas behind it)
      // one material: grid → INDUSTRIAL DESIGN → + PSYCHOLOGY → = ?
      var K = [[0.0, 0.17], [0.27, 0.15], [0.53, 0.15]], s = 0;
      for (var j = 0; j < 3; j++) s += cl((q - K[j][0]) / K[j][1]);
      var st0 = Math.min(2, Math.floor(s)), f = s - st0; if (s >= 3) { st0 = 2; f = 1; }
      var A = SH[st0], B = SH[st0 + 1], ink = [], vio = [], rMax = P * (TK ? TK.dotMax : 0.92) / 2 * (1 + a.bass * 0.08);
      var cur = S.cur, act = cur.act, R0 = TK ? TK.reach() : 100, R2 = R0 * R0, mx = cur.sx - sb.left, my = cur.sy - sb.top;
      for (var k = 0; k < N; k++) {
        var u = sm(cl((f - R.dl[k]) / 0.7)), ax = A[k * 3], ay = A[k * 3 + 1], dx = B[k * 3] - ax, dy = B[k * 3 + 1] - ay, bow = Math.sin(u * Math.PI) * R.ar[k] * 0.2;
        var px = ax + dx * u - dy * bow, py = ay + dy * u + dx * bow, cov = A[k * 3 + 2] + (B[k * 3 + 2] - A[k * 3 + 2]) * u;
        var rad = rMax * Math.min(1, cov * 1.2); if (rad < 0.4) continue;
        if (act > 0.01) { var ex = px - mx, ey = py - my, d2 = ex * ex + ey * ey; if (d2 < R2) { var d = Math.sqrt(d2) || 1, nn = 1 - d / R0, pu = nn * nn * P * 1.6 * act / d; px += ex * pu; py += ey * pu; } }
        ((st0 === 2 && u > 0.5) || (st0 === 2 && f >= 1) ? vio : ink).push(px, py, rad);
      }
      if (S.HT && S.htInk) {   // (Dec 12) printed through the halftone material: separate fine dots at rest, joining near the cursor and a little with the bass
        var kAt = act > 0.01 ? function (X, Y) { var ex = X - mx, ey = Y - my, d2 = ex * ex + ey * ey; if (d2 > R2 * 1.7) return 0; var u = 1 - Math.sqrt(d2 / (R2 * 1.7)); return u * u * (3 - 2 * u) * 0.95 * act; } : null;
        S.htInk(x, ink, TK ? TK.paper : '#F0EEE9', { w: Wd, h: Ht, key: 'a1', pitch: P, k: 0.1 + a.bass * 0.3, kAt: kAt, ph: a.phase * 0.04 });
        S.htInk(x, vio, TK ? TK.violet : '#8050ED', { w: Wd, h: Ht, key: 'a1v', pitch: P, k: 0.1 + a.bass * 0.3, kAt: kAt, ph: a.phase * 0.04 });
      } else { S.dots(x, ink, TK ? TK.paper : '#F0EEE9'); S.dots(x, vio, TK ? TK.violet : '#8050ED'); }
      // the paper sheet: a halftone swell of paper dots on the shared grid, rising from the bottom along an organic front
      // (noise, not per-cell randomness: no checkerboard), each dot growing smoothly until they close into paper
      if (g > 0) {
        var cr = [], gc = Math.ceil(Wd / P) + 1, gr2 = Math.ceil(Ht / P) + 1, ph = a.phase;
        for (var r2 = 0; r2 < gr2; r2++) for (var c2 = 0; c2 < gc; c2++) {
          var yn = 1 - (r2 * P + P / 2) / Ht, nz = TK.fbm(c2 * 0.06 + ph * 0.2, r2 * 0.06) - 0.5, tt = cl((g * 1.7 - yn * 1.15 - nz * 0.45) / 0.34);
          if (tt <= 0) continue;
          cr.push(c2 * P + P / 2, r2 * P + P / 2, P * 0.75 * sm(tt));
        }
        if (S.HT && S.htInk) S.htInk(x, cr, TK ? TK.paper : '#F0EEE9', { w: Wd, h: Ht, key: 'a1s', pitch: P, k: 0.12, ph: a.phase * 0.04, rmul: 1.3 });   // (Dec 12) the sheet closes as a print
        else S.dots(x, cr, TK ? TK.paper : '#F0EEE9');
      }
    }
    var q = 0, qT = 0, lastW = 0, abT = -1e4;
    function target() { var r = sec.getBoundingClientRect(); return cl(-r.top / Math.max(1, sec.offsetHeight - W.innerHeight)); }
    function layout() {
      dpr = Math.min(1.5, W.devicePixelRatio || 1); Wd = st.clientWidth; Ht = st.clientHeight; small = Wd < 760;
      if (!Wd || !Ht) return;
      cv.width = Math.round(Wd * dpr); cv.height = Math.round(Ht * dpr);
      R = build(); q = remap(target()); if (S) S.kick();
    }
    if (!S) return;
    // on the single loop: eased toward the scroll, redrawn while it moves, the music plays or the cursor is near
    S.add(function (t, dt, a) {
      if (!R) return false;
      if (W.__meRolesFull) return false;   // fully under the violet roles screen: nothing of it shows
      if (W.__meRolesOn) { if (t - abT < 33) return true; abT = t; }   // half covered by the rising violet: its paper and texture at ~30 fps, like the ambient layer
      uRaw = target(); var tq = remap(uRaw), d = tq - q; q = S.RM ? tq : (Math.abs(d) < 0.0005 ? tq : q + d * (1 - Math.exp(-dt / 110)));
      draw(q, t, a);
      return q !== tq || a.on > 0.05 || !!S.cur.mv;   // (round 4) the texture is the film now: redraw only while something moves
    }, st);
    // About 1's stage draws the field itself while it is on screen
    S.own(function () { var b = st.getBoundingClientRect(); if (b.bottom <= 0 || b.top >= W.innerHeight) return null; return [b.left, Math.max(0, b.top), b.right, Math.min(W.innerHeight, b.bottom)]; });
    var rt, lw = W.innerWidth; W.addEventListener('resize', function () { if (W.innerWidth === lw && small) return; lw = W.innerWidth; clearTimeout(rt); rt = setTimeout(layout, 160); });
    var fl = D.fonts && D.fonts.load ? Promise.all([D.fonts.load('800 80px Archivo'), D.fonts.load('440 40px Archivo'), D.fonts.load('400 40px Mondwest')]) : Promise.resolve();
    fl.then(layout, layout);
  }
  var tries = 0;
  (function wait() {
    var sec = [].filter.call(D.querySelectorAll('.ab1'), function (s) { return !s.closest('x-dc') && !s._ab1; })[0];
    if (sec) { sec._ab1 = 1; init(sec); return; }
    if (tries++ < 200) setTimeout(wait, 50);
  })();
})();
