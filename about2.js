/* About 2 (Dec 3; cursor added the same day: the dots part around the pointer like the ABOUT / CV band below, on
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
    var mx = -1e4, my = -1e4, mt = 0, RR = 100;
    function grid(P, col, s) {   // the dim grid parts around the cursor, like the band below
      x.fillStyle = col; x.beginPath(); var o = (Wd / 2) % P, act = mx > -1e3;
      for (var py = P / 2; py < Ht; py += P) for (var px = o; px < Wd; px += P) {
        var gx = px, gy = py;
        if (act) { var dx = px - mx, dy = py - my; if (dx < RR && dx > -RR && dy < RR && dy > -RR) { var d = Math.sqrt(dx * dx + dy * dy); if (d < RR) { var f = 1 - d / RR; f *= f * P * 1.3 / (d || 1); gx += dx * f; gy += dy * f; } } }
        x.rect(gx - s / 2, gy - s / 2, s, s);
      }
      x.fill();
      if (act) {   // the grid under the cursor turns violet too
        x.fillStyle = 'rgba(142,107,255,.75)'; x.beginPath();
        for (var py2 = P / 2; py2 < Ht; py2 += P) { if (py2 < my - RR * 1.3 || py2 > my + RR * 1.3) continue; for (var px2 = o; px2 < Wd; px2 += P) {
          var ex = px2 - mx, ey = py2 - my, de = Math.sqrt(ex * ex + ey * ey); if (de > RR * 1.3) continue;
          var ff = 1 - de / RR; ff = ff > 0 ? ff * ff * P * 1.3 / (de || 1) : 0, s2 = s * (1.4 + 1.6 * Math.max(0, 1 - de / (RR * 1.3)));
          x.rect(px2 + ex * ff - s2 / 2, py2 + ey * ff - s2 / 2, s2, s2); } }
        x.fill();
      }
    }
    // the particles: pushed away from the cursor, pulled back to where the shape wants them
    function physics() {
      var N = R.N, moving = false, R2 = RR * R2f;
      for (var k = 0; k < N; k++) {
        var ax = -R.ox[k] * 0.055, ay = -R.oy[k] * 0.055;
        if (mx > -1e3) { var dx = R.px[k] + R.ox[k] - mx, dy = R.py[k] + R.oy[k] - my, d2 = dx * dx + dy * dy; if (d2 < R2) { var d = Math.sqrt(d2) || 1, f = (1 - d / RR) * 3.2; ax += dx / d * f; ay += dy / d * f; } }
        R.vx[k] = (R.vx[k] + ax) * 0.8; R.vy[k] = (R.vy[k] + ay) * 0.8; R.ox[k] += R.vx[k]; R.oy[k] += R.vy[k];
        var hx = R.px[k] + R.ox[k] - mx, hy = R.py[k] + R.oy[k] - my, near = mx > -1e3 ? 1 - Math.sqrt(hx * hx + hy * hy) / (RR * 1.5) : 0;
        R.ht[k] = Math.max(R.ht[k] * 0.94, near > 0 ? near * 1.6 : 0); if (R.ht[k] < 0.01) R.ht[k] = 0; else moving = true;   // violet follows the cursor and fades behind it
        if (!moving && (R.vx[k] > 0.05 || R.vx[k] < -0.05 || R.vy[k] > 0.05 || R.vy[k] < -0.05)) moving = true;
      }
      return moving;
    }
    var R2f = 100;
    function build() {
      ui.innerHTML = '<span class="hd">[ About ]</span><div class="fig"></div><div class="caps"><p class="cp"></p><p class="cp"></p><p class="cp"></p></div><p class="fin"></p>';
      var cps = [].slice.call(ui.querySelectorAll('.cp')); ['Five years.', 'Not a straight line.', 'A first draft.'].forEach(function (t, i) { words(cps[i], esc(t)); });
      var fin = ui.querySelector('.fin'), fw = words(fin, FIN);
      var P = small ? 7 : 10, fr = ui.querySelector('.fig').getBoundingClientRect(), sr = st.getBoundingClientRect();
      var box = { x: fr.left - sr.left, y: fr.top - sr.top, w: fr.width, h: fr.height }; if (!small) { var bw = Math.min(box.w, 1100); box.x += (box.w - bw) / 2; box.w = bw; }
      var A = cells(['5'], box, P), Cc = cells(small ? ['FIRST', 'DRAFT'] : ['FIRST DRAFT'], small ? box : { x: box.x, y: box.y + box.h * 0.12, w: box.w, h: box.h * 0.76 }, P, 1.08);
      var N = Math.min(small ? 900 : 1700, Math.max(A.length, Cc.length) / 2 | 0);
      var pick = function (src) { var o = new Float32Array(N * 2), m = src.length / 2, idx = []; for (var k = 0; k < N; k++) idx.push(Math.floor(k * m / N)); idx.sort(function (a, b) { return src[a * 2] - src[b * 2] || src[a * 2 + 1] - src[b * 2 + 1]; }); idx.forEach(function (j, k) { o[k * 2] = src[j * 2]; o[k * 2 + 1] = src[j * 2 + 1]; }); return o; };
      var ox = (Wd / 2) % P, snap = function (v, o) { return Math.round((v - o) / P) * P + o; };
      var L = new Float32Array(N * 2), cy = box.y + box.h * 0.5;
      for (var k = 0; k < N; k++) { var t = k / N, lx = box.x - box.w * 0.02 + t * box.w * 1.04, ly = cy + Math.sin(t * Math.PI * 2.3 + 0.4) * box.h * 0.2 + Math.sin(t * Math.PI * 7.1) * box.h * 0.07 + (hash(k, 3) - 0.5) * P * 4; L[k * 2] = snap(lx, ox); L[k * 2 + 1] = snap(ly, P / 2); }
      var G = new Float32Array(N * 2);
      for (var k2 = 0; k2 < N; k2++) { G[k2 * 2] = snap(hash(k2, 11) * Wd, ox); G[k2 * 2 + 1] = snap(hash(k2, 17) * Ht, P / 2); }
      var dl = new Float32Array(N), ar = new Float32Array(N), vi = new Uint8Array(N);
      for (var k3 = 0; k3 < N; k3++) { dl[k3] = hash(k3, 5) * 0.32; ar[k3] = (hash(k3, 9) - 0.5) * 2; vi[k3] = hash(k3, 21) < 0.05 ? 1 : 0; }
      return { ht: new Float32Array(N), px: new Float32Array(N), py: new Float32Array(N), ox: new Float32Array(N), oy: new Float32Array(N), vx: new Float32Array(N), vy: new Float32Array(N), P: P, N: N, SH: [G, pick(A), L, pick(Cc), G], dl: dl, ar: ar, vi: vi, cps: cps, fin: fin, k: fin.querySelector('.k'), hd: ui.querySelector('.hd'),
        WS: fw.map(function (w, j) { return { el: w, t0: 0.8 + 0.15 * j / fw.length, f: -1 }; }) };
    }
    function draw(q) {
      var P = R.P, N = R.N, SH = R.SH, K = [[0.02, 0.15], [0.26, 0.38], [0.48, 0.6], [0.7, 0.8]], s = 0;
      for (var j = 0; j < 4; j++) s += cl((q - K[j][0]) / (K[j][1] - K[j][0]));
      var stg = Math.min(3, Math.floor(s)), f = s - stg; if (s >= 4) { stg = 3; f = 1; }
      setOn(R.hd, q > 0.005);
      R.cps.forEach(function (c, i) { setOn(c, Math.abs(s - (i + 1)) < 0.32 && s < 3.6); });
      setOn(R.fin, q > 0.79);
      R.WS.forEach(function (w) { var u = sm(cl((q - w.t0) / 0.05)); u = Math.round(u * 30) / 30; if (u === w.f) return; w.f = u; w.el.style.color = u < 0.5 ? mix([77, 80, 88], [142, 107, 255], u * 2) : mix([142, 107, 255], [244, 243, 239], (u - 0.5) * 2); });
      if (R.k) R.k.classList.toggle('off', q < 0.95);
      x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, Wd, Ht);
      grid(P, 'rgba(244,243,239,.1)', Math.max(1, P * 0.12));
      var A = SH[stg], B = SH[stg + 1], hi = [], lo = [], vv = [], vl = [], big = P * 0.84, tiny = P * 0.22, sA = stg === 0 ? tiny : big, sB = stg === 3 ? tiny : big;
      for (var k = 0; k < N; k++) {
        var u = sm(cl((f - R.dl[k]) / 0.68)), ax = A[k * 2], ay = A[k * 2 + 1], dx = B[k * 2] - ax, dy = B[k * 2 + 1] - ay, bow = Math.sin(u * Math.PI) * R.ar[k] * 0.22;
        var px = ax + dx * u - dy * bow, py = ay + dy * u + dx * bow, z = sA + (sB - sA) * u;
        R.px[k] = px; R.py[k] = py; px += R.ox[k]; py += R.oy[k];
        (R.ht[k] > 0.4 && z > P * 0.4 ? vv : R.ht[k] > 0.4 ? vl : z > P * 0.4 ? hi : lo).push(px - z / 2, py - z / 2, z);
      }
      rects(x, lo, 'rgba(244,243,239,.4)'); rects(x, vl, 'rgba(142,107,255,.85)'); rects(x, hi, '#f4f3ef'); rects(x, vv, '#8e6bff');
    }
    var q = -1, raf = 0;
    // the first part of the scene sits under the cards being dealt off: it starts once they are gone
    function target() {
      var r = sec.getBoundingClientRect(), lead = (parseFloat(getComputedStyle(sec).getPropertyValue('--lead')) || 0) * W.innerHeight / 100;
      return cl((-r.top - lead) / Math.max(1, sec.offsetHeight - W.innerHeight - lead));
    }
    function near() { var r = sec.getBoundingClientRect(); return r.bottom > -50 && r.top < W.innerHeight + 50; }
    function frame() {
      raf = 0; if (!R || !near()) return;
      var tq = target(), d = tq - q; q = RM || q < 0 ? tq : (Math.abs(d) < 0.0005 ? tq : q + d * 0.14);
      var mv = physics(); draw(q);
      if (q !== tq || mv || (mx > -1e3 && performance.now() - mt < 1600)) raf = requestAnimationFrame(frame);
    }
    function kick() { if (!raf) raf = requestAnimationFrame(frame); }
    function layout() {
      dpr = Math.min(1.5, W.devicePixelRatio || 1); Wd = st.clientWidth; Ht = st.clientHeight; small = Wd < 760;
      if (!Wd || !Ht) return;
      cv.width = Math.round(Wd * dpr); cv.height = Math.round(Ht * dpr);
      R = build(); RR = Math.max(60, Math.min(110, Wd * 0.07)); R2f = RR; q = -1; kick();
    }
    W.addEventListener('scroll', kick, { passive: true });
    var aim = function (e) { var b = st.getBoundingClientRect(); mx = e.clientX - b.left; my = e.clientY - b.top; mt = performance.now(); kick(); };
    st.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse') aim(e); }, { passive: true });
    st.addEventListener('pointerdown', aim, { passive: true });
    st.addEventListener('pointerleave', function () { mx = my = -1e4; kick(); });
    st.addEventListener('pointerup', function (e) { if (e.pointerType !== 'mouse') setTimeout(function () { mx = my = -1e4; kick(); }, 500); });
    var rt, lw = W.innerWidth; W.addEventListener('resize', function () { if (W.innerWidth === lw && small) return; lw = W.innerWidth; clearTimeout(rt); rt = setTimeout(layout, 160); });
    var fl = D.fonts && D.fonts.load ? Promise.all([D.fonts.load('800 80px Archivo'), D.fonts.load('440 40px Archivo'), D.fonts.load('600 40px Archivo')]) : Promise.resolve();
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
