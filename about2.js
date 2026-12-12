/* (Dec 9) On the shared system (me-sys.js): round dots on the common grid, the shared cursor reach with a gentler
   displacement and no violet trail, the paragraph kept clear (dots around it fade back while it reads), one loop.
   About 2 (Dec 3; cursor added the same day: the dots part around the pointer like the ABOUT / CV band below, on
   springs, and settle back when it leaves; a tap does the same on touch): "A first draft". The dots act out text 2.5: the dim grid gathers into a 5 (five years), pulls into a
   line that wanders across the screen (not a straight line), regroups into FIRST DRAFT, then lets go back into the grid
   while the full text reads, word by word, ending on a violet "first draft". The scene is already pinned under the
   last two cards as they are dealt off the deck, so the dots are what they reveal. Scroll-scrubbed and eased. */
(function () {
  var D = document, W = window;
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var cl = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; }, sm = function (t) { return t * t * (3 - 2 * t); };
  var hash = function (x, y) { var h = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return h - Math.floor(h); };
  var esc = function (s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;'); };
  var FIN = 'Looking back, the last five years aren’t a straight line. They went through more disciplines than I planned, and each one changed how I saw the others. I’ve learned a lot, mostly about how much is left. It feels less like a career so far and more like a <span class="k">first draft</span>.';
  function mix(A, B, u) { return 'rgb(' + Math.round(A[0] + (B[0] - A[0]) * u) + ',' + Math.round(A[1] + (B[1] - A[1]) * u) + ',' + Math.round(A[2] + (B[2] - A[2]) * u) + ')'; }
  function words(el, html) {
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
  function rects(x, a, col) { if (!a.length) return; x.fillStyle = col; x.beginPath(); for (var i = 0; i < a.length; i += 3) x.rect(a[i], a[i + 1], a[i + 2], a[i + 2]); x.fill(); }
  var setOn = function (el, v) { if (el) el.classList.toggle('on', !!v); };

  function init(sec) {
    var st = sec.querySelector('.ab2-st'), cv = st.querySelector('canvas'), x = cv.getContext('2d'), ui = st.querySelector('.ab2-ui');
    if (!x) return;
    var off = D.createElement('canvas'), oc = off.getContext('2d', { willReadFrequently: true });
    var Wd = 0, Ht = 0, small = false, dpr = 1, R = null;
    var font = function (fs) { oc.font = '800 ' + fs + 'px Archivo, sans-serif'; try { oc.fontStretch = 'extra-condensed'; } catch (e) { } };
    function cells(lines, box, P, lh) {
      off.width = Wd; off.height = Ht; oc.clearRect(0, 0, Wd, Ht); oc.fillStyle = '#fff'; oc.textBaseline = 'alphabetic';
      lh = lh || 1.02; var fs = box.h / (lines.length * 0.72 * lh - (lh - 1) * 0.72); font(fs);
      var wmax = Math.max.apply(null, lines.map(function (l) { return oc.measureText(l).width; })); if (wmax > box.w) { fs *= box.w / wmax; font(fs); }
      var cap = fs * 0.72, L = cap * lh, total = lines.length * L - (L - cap), top = box.y + (box.h - total) / 2;
      lines.forEach(function (l, i) { var w = oc.measureText(l).width; oc.fillText(l, box.x + (box.w - w) / 2, top + cap + i * L); });
      var d = oc.getImageData(0, 0, Wd, Ht).data, out = [], ox = (Wd / 2) % P;
      for (var py = P / 2; py < Ht; py += P) for (var px = ox; px < Wd; px += P) { var X = Math.round(px), Y = Math.round(py); if (d[(Y * Wd + X) * 4 + 3] > 128) out.push(px, py); }
      return out;
    }
    var S = W.__meSys, TK = S && S.T;
    function build() {
      ui.innerHTML = '<span class="hd">[ About ]</span><div class="fig"></div><div class="caps"><p class="cp"></p><p class="cp"></p><p class="cp"></p></div><p class="fin"></p>';
      var cps = [].slice.call(ui.querySelectorAll('.cp')); ['Five years.', 'Not a straight line.', 'A first draft.'].forEach(function (t, i) { words(cps[i], esc(t)); });
      var fin = ui.querySelector('.fin'), fw = words(fin, FIN);
      var P = TK ? TK.pitch() : (small ? 7 : 10), fr = ui.querySelector('.fig').getBoundingClientRect(), sr = st.getBoundingClientRect();
      var box = { x: fr.left - sr.left, y: fr.top - sr.top, w: fr.width, h: fr.height }; if (!small) { var bw = Math.min(box.w, 1100); box.x += (box.w - bw) / 2; box.w = bw; }
      var A = cells(['5'], box, P), Cc = cells(small ? ['FIRST', 'DRAFT'] : ['FIRST DRAFT'], small ? box : { x: box.x, y: box.y + box.h * 0.12, w: box.w, h: box.h * 0.76 }, P, 1.08);
      var N = Math.min(small ? 900 : 1700, Math.max(A.length, Cc.length) / 2 | 0);
      var pick = function (src) { var o = new Float32Array(N * 2), m = src.length / 2, idx = []; for (var k = 0; k < N; k++) idx.push(Math.floor(k * m / N)); idx.sort(function (a, b) { return src[a * 2] - src[b * 2] || src[a * 2 + 1] - src[b * 2 + 1]; }); idx.forEach(function (j, k) { o[k * 2] = src[j * 2]; o[k * 2 + 1] = src[j * 2 + 1]; }); return o; };
      var ox = (Wd / 2) % P, snap = function (v, o) { return Math.round((v - o) / P) * P + o; };
      var L = new Float32Array(N * 2), cy = box.y + box.h * 0.5;
      for (var k = 0; k < N; k++) { var t = k / N, lx = box.x - box.w * 0.02 + t * box.w * 1.04, ly = cy + Math.sin(t * Math.PI * 2.3 + 0.4) * box.h * 0.2 + Math.sin(t * Math.PI * 7.1) * box.h * 0.07 + (hash(k, 3) - 0.5) * P * 4; L[k * 2] = snap(lx, ox); L[k * 2 + 1] = snap(ly, P / 2); }
      var G = new Float32Array(N * 2);
      for (var k2 = 0; k2 < N; k2++) { G[k2 * 2] = snap(hash(k2, 11) * Wd, ox); G[k2 * 2 + 1] = snap(hash(k2, 17) * Ht, P / 2); }
      var dl = new Float32Array(N), ar = new Float32Array(N);
      for (var k3 = 0; k3 < N; k3++) { dl[k3] = hash(k3, 5) * 0.32; ar[k3] = (hash(k3, 9) - 0.5) * 2; }
      return { P: P, N: N, SH: [G, pick(A), L, pick(Cc), G], dl: dl, ar: ar, cps: cps, fin: fin, k: fin.querySelector('.k'), hd: ui.querySelector('.hd'),
        WS: fw.map(function (w, j) { return { el: w, t0: 0.77 + 0.07 * j / fw.length, f: -1 }; }) };
    }
    var INK = TK ? TK.rgb.ink : [18, 18, 20], PAPER = TK ? TK.rgb.paper : [240, 238, 233], VIO = TK ? TK.rgb.violet : [128, 80, 237], DIM = [104, 104, 112];
    function draw(q, t, a) {
      var P = R.P, N = R.N, SH = R.SH, K = [[0.02, 0.15], [0.26, 0.38], [0.48, 0.6], [0.7, 0.8]], s = 0;
      for (var j = 0; j < 4; j++) s += cl((q - K[j][0]) / (K[j][1] - K[j][0]));
      var stg = Math.min(3, Math.floor(s)), f = s - stg; if (s >= 4) { stg = 3; f = 1; }
      setOn(R.hd, q > 0.005);
      R.cps.forEach(function (c, i) { setOn(c, Math.abs(s - (i + 1)) < 0.32 && s < 3.5); });
      // (Dec 9, round 2) the paragraph comes in sooner and reaches full contrast quickly, then holds for reading
      var finOn = q > 0.765; setOn(R.fin, finOn);
      R.WS.forEach(function (w) { var u = sm(cl((q - w.t0) / 0.03)); u = Math.round(u * 30) / 30; if (u === w.f) return; w.f = u; w.el.style.color = u < 0.5 ? mix(DIM, VIO, u * 2) : mix(VIO, PAPER, (u - 0.5) * 2); });
      if (R.k) R.k.classList.toggle('off', q < 0.86);
      x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, Wd, Ht);
      var sb = st.getBoundingClientRect();
      // the paragraph stays clear: while it reads, dots over it fade back
      var fb = null; if (finOn) { var r0 = R.fin.getBoundingClientRect(), sb0 = st.getBoundingClientRect(); fb = [r0.left - sb0.left - P * 3, r0.top - sb0.top - P * 3, r0.right - sb0.left + P * 3, r0.bottom - sb0.top + P * 3]; }
      var cur = S.cur, act = cur.act, R0 = TK ? TK.reach() : 100, R2 = R0 * R0, mx = cur.sx - sb.left, my = cur.sy - sb.top;
      var A = SH[stg], B = SH[stg + 1], hi = [], lo = [], rBig = P * (TK ? TK.dotMax : 0.92) / 2 * (1 + a.bass * 0.06), rTiny = P * 0.11, rA = stg === 0 ? rTiny : rBig, rB = stg === 3 ? rTiny : rBig;
      for (var k = 0; k < N; k++) {
        var u = sm(cl((f - R.dl[k]) / 0.68)), ax = A[k * 2], ay = A[k * 2 + 1], dx = B[k * 2] - ax, dy = B[k * 2 + 1] - ay, bow = Math.sin(u * Math.PI) * R.ar[k] * 0.22;
        var px = ax + dx * u - dy * bow, py = ay + dy * u + dx * bow, rad = rA + (rB - rA) * u;
        // the shared cursor: a gentle parting within reach, nothing that lingers
        if (act > 0.01) { var ex = px - mx, ey = py - my, d2 = ex * ex + ey * ey; if (d2 < R2) { var d = Math.sqrt(d2) || 1, nn = 1 - d / R0, pu = nn * nn * P * 1.1 * act / d; px += ex * pu; py += ey * pu; } }
        if (fb && px > fb[0] && px < fb[2] && py > fb[1] && py < fb[3]) continue;
        (rad > P * 0.2 ? hi : lo).push(px, py, rad);
      }
      if (S.HT && S.htInk) {   // (Dec 12) the halftone material (see About 1)
        var kAt = act > 0.01 ? function (X, Y) { var ex = X - mx, ey = Y - my, d2 = ex * ex + ey * ey; if (d2 > R2 * 1.7) return 0; var u = 1 - Math.sqrt(d2 / (R2 * 1.7)); return u * u * (3 - 2 * u) * 0.9 * act; } : null;
        S.dots(x, lo, 'rgba(240,238,233,.38)');   // the scattered single dots stay single
        S.htInk(x, hi, TK ? TK.paper : '#F0EEE9', { w: Wd, h: Ht, key: 'a2h', pitch: P, k: 0.1 + a.bass * 0.3, kAt: kAt, ph: a.phase * 0.04 });
      } else { S.dots(x, lo, 'rgba(240,238,233,.38)'); S.dots(x, hi, TK ? TK.paper : '#F0EEE9'); }
    }
    var q = -1, covT = -1e4, covered = false, stillDrawn = false;
    // the first part of the scene sits under the cards being dealt off: it starts once they are gone
    function target() {
      var r = sec.getBoundingClientRect(), lead = (parseFloat(getComputedStyle(sec).getPropertyValue('--lead')) || 0) * W.innerHeight / 100;
      return cl((-r.top - lead) / Math.max(1, sec.offsetHeight - W.innerHeight - lead));
    }
    function layout() {
      dpr = Math.min(1.5, W.devicePixelRatio || 1); Wd = st.clientWidth; Ht = st.clientHeight; small = Wd < 760;
      if (!Wd || !Ht) return;
      cv.width = Math.round(Wd * dpr); cv.height = Math.round(Ht * dpr);
      R = build(); q = -1; if (S) S.kick();
    }
    if (!S) return;
    S.add(function (t, dt, a) {
      if (!R) return false;
      var tq = target(), d = tq - q; q = S.RM || q < 0 ? tq : (Math.abs(d) < 0.0005 ? tq : q + d * (1 - Math.exp(-dt / 110)));
      // (round 4) while the last cards still lie over the stage, nothing of it shows: skip the drawing (checked 5x a second)
      if (t - covT > 200) { covT = t; var sb = st.getBoundingClientRect(), hit = 0; [[0.5, 0.5], [0.15, 0.2], [0.85, 0.2], [0.15, 0.85], [0.85, 0.85]].forEach(function (pt) { var e = D.elementFromPoint(sb.left + sb.width * pt[0], Math.max(1, Math.min(W.innerHeight - 1, sb.top + sb.height * pt[1]))); if (e && st.contains(e) || e === st) hit++; }); covered = hit === 0 && sb.top < W.innerHeight && sb.bottom > 0; }
      if (covered && q === tq && !W.__meAb2Peek) return true;   // (Dec 12) unless the last card is being uncovered off it
      // before the scene starts (the cards are still being dealt off it) the scattered dots do not listen to the music:
      // one drawing is enough until the scroll or the cursor moves
      if (q === tq && q <= 0 && !S.cur.mv && stillDrawn) return true;
      stillDrawn = q === tq && q <= 0;
      draw(q, t, a);
      return q !== tq || a.on > 0.05 || !!S.cur.mv;   // (round 4) only while something moves
    }, st);
    S.own(function () { var b = st.getBoundingClientRect(); if (b.bottom <= 0 || b.top >= W.innerHeight) return null; return [b.left, Math.max(0, b.top), b.right, Math.min(W.innerHeight, b.bottom)]; });
    var rt, lw = W.innerWidth; W.addEventListener('resize', function () { if (W.innerWidth === lw && small) return; lw = W.innerWidth; clearTimeout(rt); rt = setTimeout(layout, 160); });
    var fl = D.fonts && D.fonts.load ? Promise.all([D.fonts.load('800 80px Archivo'), D.fonts.load('440 40px Archivo'), D.fonts.load('600 40px Archivo'), D.fonts.load('400 40px Mondwest')]) : Promise.resolve();
    fl.then(layout, layout);
  }
  var tries = 0;
  (function wait() {
    var sec = [].filter.call(D.querySelectorAll('.ab2'), function (s) { return !s.closest('x-dc') && !s._ab2; })[0];
    if (sec) { sec._ab2 = 1; init(sec); return; }
    if (tries++ < 200) setTimeout(wait, 50);
  })();
})();

/* (Dec 3) Home: the top bar is there on the landing (the name) and on the footer, and steps away in between */
(function () {
  var D = document, W = window, H = D.documentElement;
  var pick = function (s) { return [].filter.call(D.querySelectorAll(s), function (e) { return !e.closest('x-dc'); })[0]; };
  var hero = null, mc = null, raf = 0;
  var tick = function () {
    raf = 0; hero = hero || pick('#top'); mc = mc || pick('.mainc'); if (!hero || !mc) return;
    var vh = W.innerHeight, onHero = hero.getBoundingClientRect().bottom > vh * 0.35, onFoot = mc.getBoundingClientRect().bottom < vh * 0.3;
    H.classList.toggle('me-barhide', !(onHero || onFoot));
  };
  var kick = function () { if (!raf) raf = requestAnimationFrame(tick); };
  W.addEventListener('scroll', kick, { passive: true }); W.addEventListener('resize', kick);
  var n = 0; (function wait() { tick(); if ((!hero || !mc) && n++ < 200) setTimeout(wait, 50); })();
})();
