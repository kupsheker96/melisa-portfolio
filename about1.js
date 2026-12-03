/* About 1 (Dec 3): "Both, differently". A lenticular print made of the Index's square dots: the dots rise into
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
    function build() {
      var P = small ? 6 : 9, cols = Math.ceil(Wd / P) + 1, rows = Math.ceil(Ht / P) + 1;
      var html = esc(MAIN).replace('how things work,', '<span class="nw"><span class="k k1">how things work</span>,</span>').replace('why people interact with them,', '<span class="nw"><span class="k k2">why people interact with them</span>,</span>').replace('look at both differently.', '<span class="nw"><span class="k k3">look at both differently</span>.</span>');
      ui.innerHTML = '<span class="hd rise">[ About ]</span><span class="ct rise">01 / 03</span><div class="fig"></div><div class="pg"><span class="hd2">[ About ]</span><p class="main"></p><p class="sub"></p></div>';
      var main = ui.querySelector('.main'), sub = ui.querySelector('.sub');
      var mw = splitWords(main, html), sw = splitWords(sub, esc(SUB));
      var WS = [], seg = 0, segs = [[], [], [], sw]; mw.forEach(function (w) { segs[seg].push(w); if (/,$/.test(w.textContent) && seg < 2) seg++; });
      var WIN = [[0.6, 0.71], [0.71, 0.8], [0.8, 0.89], [0.88, 0.96]];
      segs.forEach(function (g, si) { g.forEach(function (w, j) { var a = WIN[si][0], b = WIN[si][1], n = Math.max(1, g.length); WS.push({ el: w, t0: a + (b - a) * 0.72 * j / n, d: (b - a) * 0.34, f: -1 }); }); });
      var fr = ui.querySelector('.fig').getBoundingClientRect(), sr = st.getBoundingClientRect();
      var box = { x: fr.left - sr.left, y: fr.top - sr.top, w: fr.width, h: fr.height };
      if (!small) { var bw = Math.min(box.w, 1320); box.x += (box.w - bw) / 2; box.w = bw; }
      var mk = function (lines, only, lh) { box.lh = lh; return textMask(lines, box, P, cols, rows, only); };
      // (Dec 3) the three screens' words: options to choose from (?a1=1..5 picks one; the last screen is always violet)
      var SETS = {
        1: [['INDUSTRIAL', 'DESIGN'], ['+ PSYCHOLOGY'], ['= ?']],
        2: [['WHY DID', 'YOU SCROLL?'], ['WHAT MADE', 'YOU STAY?'], ['THAT’S WHAT', 'I DESIGN.']],
        3: [['OBJECTS'], ['MINDS'], ['BOTH']],
        4: [['HOW?'], ['WHY?'], ['WHAT IF?']],
        5: [['THINGS'], ['PEOPLE'], ['DIFFERENTLY']] };
      var si = 1; try { si = +(new URLSearchParams(W.location.search).get('a1')) || 1; } catch (e) { } if (!SETS[si]) si = 1;
      var T3 = SETS[si], spl = function (l) { return small && l.length === 1 && l[0].indexOf(' ') > 0 && l[0].length > 9 ? l[0].split(' ') : l; };
      var A = mk(spl(T3[0])), B = mk(spl(T3[1]));
      var ab = mk(spl(T3[2])), abc = new Uint8Array(ab.length);
      for (var i = 0; i < ab.length; i++) abc[i] = ab[i] > 0.08 ? 1 : 0;
      return { P: P, cols: cols, rows: rows, MK: [{ v: new Float32Array(ab.length) }, { v: A }, { v: B }, { v: ab, c: abc }], WS: WS, PW: small ? 10 : 14,
        pg: ui.querySelector('.pg'), main: main, sub: sub, hd: ui.querySelector('.hd'), ct: ui.querySelector('.ct'),
        k: [1, 2, 3].map(function (n) { return [].slice.call(main.querySelectorAll('.k' + n)); }), mx: -1e4, pt: -1e4, ph: -1 };
    }
    // the scene's scroll, remapped: dots 0 to .42, the cream sheet .42 to .52, reading .52 to .8, then a hold for the violet
    function remap(u) { return u < 0.42 ? u / 0.42 * 0.5 : u < 0.52 ? 0.5 + (u - 0.42) : u < 0.8 ? 0.6 + (u - 0.52) / 0.28 * 0.36 : 0.96 + cl((u - 0.8) / 0.04) * 0.04; }
    function draw(qq, t) {
      var P = R.P, cols = R.cols, rows = R.rows, MK = R.MK, PI = Math.PI, q = cl(qq / 0.5) * 0.8;
      var g = cl((qq - 0.5) / 0.1), full = g >= 1;
      setOn(R.hd, qq > 0.005 && !full); setOn(R.ct, qq > 0.005 && !full); setOn(R.pg, qq > 0.585); setOn(R.main, qq > 0.585); setOn(R.sub, qq > 0.86);
      var ink0 = [207, 206, 201], vi = [142, 107, 255], ink1 = [18, 19, 22];
      R.WS.forEach(function (w) {
        var f = sm(cl((qq - w.t0) / w.d)); f = Math.round(f * 40) / 40; if (f === w.f) return; w.f = f;
        var u = f < 0.5 ? f * 2 : (f - 0.5) * 2, A = f < 0.5 ? ink0 : vi, B = f < 0.5 ? vi : ink1;
        w.el.style.color = 'rgb(' + Math.round(A[0] + (B[0] - A[0]) * u) + ',' + Math.round(A[1] + (B[1] - A[1]) * u) + ',' + Math.round(A[2] + (B[2] - A[2]) * u) + ')';
      });
      var ph = q < 0.4 ? 0 : q < 0.66 ? 1 : 2;
      if (ph !== R.ph) { R.ph = ph; R.ct.textContent = '0' + (ph + 1) + ' / 03'; }
      var hk = qq < 0.715 ? -1 : qq < 0.805 ? 0 : qq < 0.895 ? 1 : 2;
      R.k.forEach(function (els, i) { els.forEach(function (e) { e.classList.toggle('hl', i === hk); e.classList.toggle('v', i === 2); }); });
      x.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (full) { x.fillStyle = '#f4f3ef'; x.fillRect(0, 0, Wd, Ht); return false; }
      var lens = 0, LR = small ? 70 : 120; if (R.mx > -1e3) lens = FINE ? 1 : cl(1 - (t - R.pt) / 1400);
      var T = [[0.0, 0.17], [0.27, 0.15], [0.53, 0.15]], SPR = 0.09;
      x.clearRect(0, 0, Wd, Ht);
      var dim = [], ink = [], vio = [], ds = Math.max(1.1, P * 0.14), half = Wd / 2;
      for (var c = 0; c < cols; c++) {
        var px = c * P + P / 2, xx = Math.abs(px - half) / half, s = 0;
        for (var j = 0; j < 3; j++) s += sm(cl((q - T[j][0] - xx * SPR) / T[j][1]));
        if (lens > 0) { var dd = Math.abs(px - R.mx) / LR; if (dd < 1) { var m = sm(1 - dd) * lens; s = s > 2.5 ? s - m : Math.min(3, s + m); } }
        var k = Math.min(2, Math.floor(s)), f = s - k; if (s >= 2.9995) { k = 3; f = 0; }
        var M, sc, dy = 0, hot = false;
        if (k === 3 || f === 0) { M = MK[k]; sc = 1; }
        else if (k === 0) { M = MK[1]; sc = eo(f); dy = (1 - eo(f)) * P * 14; }
        else { var a = f * PI; if (f < 0.5) { M = MK[k]; sc = Math.cos(a); } else { M = MK[k + 1]; sc = -Math.cos(a); } dy = -Math.sin(a) * P * 1.1; hot = sc < 0.45; }
        for (var r = 0; r < rows; r++) {
          var i = r * cols + c, v = M.v[i], py = r * P + P / 2;
          if (v < 0.08 || sc < 0.03) { dim.push(px - ds / 2, py - ds / 2, ds, ds); continue; }
          var sz = P * 0.9 * Math.min(1, v), w = Math.max(1, sz * sc), oy = k === 0 ? dy * (0.35 + hash(c, r) * 0.9) : dy;
          (hot || (M.c && M.c[i]) ? vio : ink).push(px - w / 2, py - sz / 2 + oy, w, sz);
        }
      }
      rects4(x, dim, 'rgba(244,243,239,.2)'); rects4(x, ink, '#f4f3ef'); rects4(x, vio, '#8e6bff');
      if (g > 0) {
        var PW = R.PW, cr = [], vf = [], gc = Math.ceil(Wd / PW) + 1, gr = Math.ceil(Ht / PW) + 1;
        for (var r2 = 0; r2 < gr; r2++) for (var c2 = 0; c2 < gc; c2++) {
          var yn = 1 - (r2 * PW + PW / 2) / Ht, tt = cl((g * 1.55 - yn * 1.1 - hash(c2, r2) * 0.3) / 0.22);
          if (tt <= 0) continue; var z = PW * 1.08 * eo(tt), cx = c2 * PW + PW / 2, cy = r2 * PW + PW / 2;
          (tt < 0.5 ? vf : cr).push(cx - z / 2, cy - z / 2, z, z);
        }
        rects4(x, vf, '#8e6bff'); rects4(x, cr, '#f4f3ef');
      }
      return !FINE && lens > 0;
    }
    var q = 0, raf = 0;
    function target() { var r = sec.getBoundingClientRect(); return cl(-r.top / Math.max(1, sec.offsetHeight - W.innerHeight)); }
    function near() { var r = sec.getBoundingClientRect(); return r.bottom > -50 && r.top < W.innerHeight + 50; }
    function frame(t) {
      raf = 0; if (!R || !near()) return;
      var tq = remap(target()), d = tq - q; q = RM ? tq : (Math.abs(d) < 0.0005 ? tq : q + d * 0.14);
      var busy = draw(q, t);
      if (busy || q !== tq) raf = requestAnimationFrame(frame);
    }
    function kick() { if (!raf) raf = requestAnimationFrame(frame); }
    function layout() {
      dpr = Math.min(1.5, W.devicePixelRatio || 1); Wd = st.clientWidth; Ht = st.clientHeight; small = Wd < 760;
      if (!Wd || !Ht) return;
      cv.width = Math.round(Wd * dpr); cv.height = Math.round(Ht * dpr);
      R = build(); q = remap(target()); kick();
    }
    var hov = function (e) { if (!R) return; var b = st.getBoundingClientRect(); R.mx = e.clientX - b.left; R.pt = performance.now(); kick(); };
    st.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse') hov(e); }, { passive: true });
    st.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') hov(e); }, { passive: true });
    st.addEventListener('pointerleave', function () { if (R) { R.mx = -1e4; kick(); } });
    W.addEventListener('scroll', kick, { passive: true });
    var rt, lw = W.innerWidth; W.addEventListener('resize', function () { if (W.innerWidth === lw && small) return; lw = W.innerWidth; clearTimeout(rt); rt = setTimeout(layout, 160); });
    var fl = D.fonts && D.fonts.load ? Promise.all([D.fonts.load('800 80px Archivo'), D.fonts.load('440 40px Archivo')]) : Promise.resolve();
    fl.then(layout, layout);
  }
  var tries = 0;
  (function wait() {
    var sec = [].filter.call(D.querySelectorAll('.ab1'), function (s) { return !s.closest('x-dc') && !s._ab1; })[0];
    if (sec) { sec._ab1 = 1; init(sec); return; }
    if (tries++ < 200) setTimeout(wait, 50);
  })();
})();
