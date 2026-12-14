/* me-intro-lab (Dec 12): three loading + navigation concepts, Home only, ?intro=a | b | c. Without the parameter the
   current intro and bar run exactly as before. The intro does not draw a canvas of its own: it drives the landing's own
   renderer through W.__meIntro (lab, rev = how far the name has resolved, soft = how blurred the tonal field still is,
   fld = the sound field's presence, k = the material's excitement, order = how the name resolves), so whichever hero is
   approved can read the same few numbers; a hero that does not read them still gets the usual 'leave' print-in.
   A  Editorial progress: a thin line, a large count, the identity typed in; the line becomes the bar's hairline.
   B  Halftone emergence: the name materialises dot by dot as the page loads, flows together for a moment, settles.
   C  Typographic choreography: the identity, the index and the music are set as one composition, then each part
      travels to its place in the bar while the name prints in behind.
   Progress follows real readiness (fonts, the landing's renderer, the page load), never waits on music, can be skipped
   with a click, scroll or key, and gives up waiting after a few seconds. Seen once in a session, it plays a short
   version; arriving from another page of the site, none. &replay forces the full one. */
(function () {
  // (Dec 14, V2 cleanup) the approved A is the default; ?intro=b|c shows the other concepts, ?intro=0 the previous intro
  var m = /[?&]intro=([abc0])\b/.exec(location.search); if (m && m[1] === '0') return;
  var K = m ? m[1] : 'a', W = window, D = document, H = D.documentElement;
  W.__meIntroLab = K; H.classList.add('mil', 'mil-' + K);
  var RM = W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var st = function (k, v) { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (e) { return null; } };
  var incoming = !!st('me-pt'), seen = st('mil-seen') === '1', replay = /[?&]replay\b/.test(location.search);
  var mode = RM || incoming ? 'none' : seen && !replay ? 'short' : 'full';
  st('mil-seen', '1');
  var now = function () { return (W.performance && performance.now) ? performance.now() : Date.now(); };
  var cl = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; }, sm = function (t) { t = cl(t); return t * t * (3 - 2 * t); };
  var IN = null;
  if (mode !== 'none') {
    H.classList.add('mil-pre');
    IN = W.__meIntro = { lab: K, p: 0, phase: 'load', ready: false, rev: 0, soft: K === 'b' ? 0.35 : 1, fld: 0, k: 0, order: K === 'b' ? 'noise' : K === 'a' ? 'all' : 'sweep' };
    try { if ('scrollRestoration' in history) history.scrollRestoration = 'manual'; } catch (e) { }
  }
  var ready = function (f) { if (D.readyState !== 'loading') f(); else D.addEventListener('DOMContentLoaded', f); };
  var waitFor = function (sel, f, n) { var e = D.querySelector(sel); if (e) return f(e); if ((n = (n || 0) + 1) < 200) setTimeout(function () { waitFor(sel, f, n); }, 30); else f(null); };

  /* ---------- the bar (persists after the intro) ---------- */
  var bar = { links: [], rule: null };
  var setupBar = function (intro) {
    var nav = D.querySelector('nav[aria-label="Main"]'); if (!nav) return;
    var g = function () { var vw = W.innerWidth, pad = Math.max(16, Math.min(56, vw * 0.04)); H.style.setProperty('--mp', pad + 'px'); H.style.setProperty('--mr', (pad + (vw - 2 * pad) * 0.16 + Math.max(14, Math.min(24, vw * 0.016))) + 'px'); };
    g(); W.addEventListener('resize', g);
    bar.links = [].slice.call(nav.querySelectorAll('.mainnav a'));
    bar.links.forEach(function (a, i) {
      if (a.querySelector('.mil-ix')) return;
      var bl = D.createElement('span'); bl.className = 'mil-blot'; bl.setAttribute('aria-hidden', 'true');
      var ix = D.createElement('span'); ix.className = 'mil-ix'; ix.setAttribute('aria-hidden', 'true'); ix.textContent = '0' + (i + 1);
      a.insertBefore(ix, a.firstChild); a.insertBefore(bl, a.firstChild);
    });
    if (K === 'a') { bar.rule = D.createElement('div'); bar.rule.className = 'mil-rule'; bar.rule.setAttribute('aria-hidden', 'true'); nav.appendChild(bar.rule); }
    // the active page: Home on the landing, Work while the discipline cards are on screen (About / CV is its own page)
    var work = D.getElementById('work'), home = bar.links[0], wl = bar.links[1], spy = function () {
      var r = work ? work.getBoundingClientRect() : null, vh = W.innerHeight, inW = r && r.top < vh * 0.5 && r.bottom > vh * 0.5;
      if (home) home.classList.toggle('mil-cur', !inW); if (wl) wl.classList.toggle('mil-cur', !!inW);
      // over the violet footer and roles panel the violet marker would vanish: it takes the bar's own ink there
      var bg = (H.style.getPropertyValue('--navb') || '').trim(), mm = bg.match(/\d+/g), rgb = mm && mm.length >= 3 && bg.indexOf('rgb') === 0 ? mm.slice(0, 3).map(Number) : /^#([0-9a-f]{6})$/i.test(bg) ? [parseInt(bg.slice(1, 3), 16), parseInt(bg.slice(3, 5), 16), parseInt(bg.slice(5, 7), 16)] : null;
      H.classList.toggle('mil-onv', !!rgb && Math.max.apply(null, rgb) - Math.min.apply(null, rgb) > 60);
      // on the footer, its own row (Contact, Back to top) and its own big name take the top: the bar keeps only the music
      var mc = D.querySelector('.mainc'); H.classList.toggle('mil-onfoot', !!mc && mc.getBoundingClientRect().bottom <= vh * 0.5);
    };
    setInterval(function () { if (!D.hidden) spy(); }, 400);
    W.addEventListener('scroll', spy, { passive: true }); spy();
    var parts = [D.querySelector('.me-id'), D.querySelector('.me-mu'), bar.rule].concat(bar.links).filter(Boolean);
    if (!intro) parts.forEach(function (p) { p.classList.remove('mil-in'); });
    return parts;
  };
  var show = function (els, step, delay) { els.forEach(function (e, i) { if (!e) return; e.classList.add('mil-in'); setTimeout(function () { e.classList.add('mil-shown'); }, (delay || 0) + i * (step || 70)); }); };

  if (mode === 'none') { ready(function () { waitFor('nav[aria-label="Main"] .mainnav a .nt', function () { setupBar(false); }); }); return; }

  /* ---------- the intro ---------- */
  var FULL = mode === 'full', MIN = FULL ? 1100 : 380, TR = FULL ? 850 : 600, CAP = 4200, t0 = now();
  // A (approved, Dec 12): one choreography on one clock. Progress runs on a planned sine curve held back only by real
  // readiness; at 100 the identity is left to be read; then the count sinks away as the row rises, while the name
  // resolves from its soft tonal field into the fine print across both moments. Returning visitors get the same in brief.
  var A_ = { start: FULL ? 320 : 120, pd: FULL ? 2150 : 700, hold: FULL ? 650 : 200, rise: FULL ? 1300 : 850, res: FULL ? 1750 : 950, tv: 0, last: 0, tL: 0 };
  var sine = function (x) { x = cl(x); return 0.5 - 0.5 * Math.cos(Math.PI * x); };
  var EASE = 'cubic-bezier(.65,0,.25,1)', EASE_OUT = 'cubic-bezier(.22,.61,.36,1)';
  var fonts = 0, loaded = 0, skip = false, done = false, ov = null, P = {}, raf = 0;
  try { D.fonts.ready.then(function () { fonts = 1; }); } catch (e) { fonts = 1; }
  setTimeout(function () { fonts = 1; }, 2500);
  if (D.readyState === 'complete') loaded = 1; else W.addEventListener('load', function () { loaded = 1; });
  var skipIt = function (e) { if (done) return; if (e && e.type === 'keydown' && ['Tab', 'Shift'].indexOf(e.key) >= 0) return; skip = true; };
  ['pointerdown', 'wheel', 'keydown', 'touchstart'].forEach(function (ev) { W.addEventListener(ev, skipIt, { passive: true }); });
  setTimeout(function () { if (!done) finish(true); }, 7000);   // whatever happens, the page opens

  var el = function (cls, html, parent) { var e = D.createElement('div'); e.className = cls; if (html != null) e.innerHTML = html; (parent || ov).appendChild(e); return e; };
  var chars = function (e, txt) { e.textContent = ''; for (var i = 0; i < txt.length; i++) { var s = D.createElement('span'); s.className = 'mil-ch'; s.textContent = txt[i] === ' ' ? ' ' : txt[i]; e.appendChild(s); } return [].slice.call(e.children); };
  var revealChars = function (cs, p, a, b) { var n = cs.length; cs.forEach(function (c, i) { c.classList.toggle('on', p >= a + (b - a) * (i / Math.max(1, n - 1))); }); };
  var digits = function (e) { e.innerHTML = '<span class="d"><i>0</i></span><span class="d"><i>0</i></span><span class="d"><i>0</i></span>'; return [].slice.call(e.querySelectorAll('i')); };
  var setDigits = function (ds, v) { var s = ('00' + v).slice(-3); for (var i = 0; i < 3; i++) if (ds[i].textContent !== s[i]) ds[i].textContent = s[i]; };

  var build = function () {
    ov = D.createElement('div'); ov.className = 'mil-ov mil-ov-' + K; ov.setAttribute('aria-hidden', 'true'); D.body.appendChild(ov);
    // a soft opening: the screen starts as plain paper and the composition surfaces out of it (no dark frame first)
    ov.style.background = '#F0EEE9'; ov.style.transition = 'background-color ' + (FULL ? 1300 : 500) + 'ms cubic-bezier(.22,.61,.36,1)';
    requestAnimationFrame(function () { requestAnimationFrame(function () { ov.style.backgroundColor = 'rgba(240,238,233,0)'; }); });
    var sr = D.createElement('div'); sr.className = 'mil-sr'; sr.setAttribute('role', 'status'); sr.textContent = 'Loading Melisa Ergani, portfolio'; D.body.appendChild(sr); P.sr = sr;
    var vw = W.innerWidth, vh = W.innerHeight, pad = Math.max(16, Math.min(56, vw * 0.04)), small = vw < 640;
    var nameTxt = (D.querySelector('.me-id-n') || {}).textContent || 'Melisa Ergani', titleTxt = (D.querySelector('.me-id-t') || {}).textContent || 'UI/UX & Visual Designer';
    if (K === 'a') {
      // like the reference's opening row: the bar itself is laid out on the progress line in the middle of the screen,
      // each part appearing as the line reaches it; at 100 the whole row rises into place and the line becomes the hairline
      P.dy = Math.round(vh * (small ? 0.46 : 0.52)) - 20;
      P.row = el('mil-row'); P.row.style.cssText = 'position:absolute;left:0;top:0;right:0;height:0;transform:translateY(' + P.dy + 'px);will-change:transform';
      var ruleY = bar.rule ? bar.rule.getBoundingClientRect().top : 52;
      P.line = el('mil-line', null, P.row); P.line.style.cssText = 'left:' + pad + 'px;width:' + (vw - pad * 2) + 'px;top:' + ruleY + 'px;transform:scaleX(0)';
      P.items = [];
      var copyOf = function (src, txt) {
        if (!src) return; var r = src.getBoundingClientRect(), cs = getComputedStyle(src), c = el('mil-w', null, P.row);
        c.style.cssText = 'left:' + r.left + 'px;top:' + r.top + 'px;font:' + cs.fontWeight + ' ' + cs.fontSize + '/' + cs.lineHeight + ' ' + cs.fontFamily + ';font-stretch:' + cs.fontStretch + ';letter-spacing:' + cs.letterSpacing + ';color:' + (src.classList.contains('me-id-t') ? 'rgba(18,18,20,.66)' : '#121214') + ';opacity:0;transform:translateY(10px);transition:opacity .9s cubic-bezier(.22,.61,.36,1),transform 1s cubic-bezier(.22,.61,.36,1);font-synthesis:none';
        c.innerHTML = txt; c.__x = r.left; P.items.push(c);
      };
      copyOf(D.querySelector('.me-id-n'), nameTxt); copyOf(D.querySelector('.me-id-t'), titleTxt);
      var mb = D.querySelector('.me-mu .me-mb'); if (mb) copyOf(mb, '<span style="display:inline-flex;gap:2px;align-items:flex-end;height:9px;margin-right:9px;vertical-align:baseline">' + '<i style="width:1px;height:3px;background:currentColor"></i><i style="width:1px;height:7px;background:currentColor"></i><i style="width:1px;height:5px;background:currentColor"></i><i style="width:1px;height:8px;background:currentColor"></i><i style="width:1px;height:4px;background:currentColor"></i>'.replace(/<i /g, '<i ') + '</span>' + (small ? '' : ((D.querySelector('.me-mu .me-t3') || {}).textContent || '')));
      bar.links.forEach(function (a) { var nt = a.querySelector('.nt'); copyOf(a, '<span style="font:400 9px/1 JetBrains Mono,monospace;opacity:.55;margin-right:6px">' + ((a.querySelector('.mil-ix') || {}).textContent || '') + '</span>' + (nt ? nt.textContent : '')); });
      P.pct = el('mil-pct'); P.pct.style.cssText = 'right:' + (pad - 2) + 'px;bottom:' + Math.round(vh * 0.05) + 'px;font-size:' + Math.round(Math.min(220, Math.max(84, vw * 0.12))) + 'px;opacity:0;transform:translateY(12%);transition:opacity 1s cubic-bezier(.22,.61,.36,1),transform 1.1s cubic-bezier(.22,.61,.36,1)'; P.ds = digits(P.pct);
      requestAnimationFrame(function () { requestAnimationFrame(function () { P.pct.style.opacity = '1'; P.pct.style.transform = 'none'; }); });
      P.pctS = D.createElement('span'); P.pctS.textContent = '%'; P.pctS.style.cssText = 'font-size:.62em;vertical-align:top;margin-left:.04em'; P.pct.appendChild(P.pctS);
    } else if (K === 'b') {
      P.n = el('mil-n'); P.n.style.cssText = 'left:' + pad + 'px;bottom:' + (small ? 64 : 58) + 'px;top:auto;font-size:' + (small ? 22 : 30) + 'px;font-stretch:90%;filter:blur(8px);opacity:0;transition:filter .9s ease,opacity .9s ease'; P.n.textContent = nameTxt;
      P.t = el('mil-t'); P.t.style.cssText = 'left:' + pad + 'px;bottom:' + (small ? 42 : 36) + 'px;top:auto;font-size:12px;filter:blur(6px);opacity:0;transition:filter .9s ease .15s,opacity .9s ease .15s'; P.t.textContent = titleTxt;
      P.pct = el('mil-pct'); P.pct.style.cssText = 'right:' + pad + 'px;bottom:' + (small ? 40 : 34) + 'px;font-size:' + (small ? 40 : 56) + 'px;opacity:.9'; P.ds = digits(P.pct);
      P.lab = el('mil-lab', 'printing'); P.lab.style.cssText = 'right:' + pad + 'px;bottom:' + (small ? 86 : 96) + 'px';
    } else {
      var rx = small ? 8 : Math.round(pad + (vw - pad * 2) * 0.16), top = Math.round(vh * (small ? 0.2 : 0.24));
      P.line = el('mil-line'); P.line.style.cssText = 'left:' + rx + 'px;top:0;width:1px;height:' + vh + 'px;transform-origin:50% 0;transform:scaleY(0)';
      P.pct = el('mil-lab'); P.pct.style.cssText = 'left:' + (rx + 10) + 'px;top:0;font-variant-numeric:tabular-nums;color:#121214';
      var cx = small ? pad : rx + Math.max(18, vw * 0.02);
      P.n = el('mil-n'); P.n.style.cssText = 'left:' + cx + 'px;top:' + top + 'px;font-size:' + Math.round(Math.min(104, Math.max(40, vw * 0.066))) + 'px;letter-spacing:-.025em'; P.nc = chars(P.n, nameTxt);
      P.t = el('mil-t'); P.t.style.cssText = 'left:' + (cx + 4) + 'px;top:' + (top + Math.min(104, Math.max(40, vw * 0.066)) * 1.12) + 'px;font-size:13px'; P.tc = chars(P.t, titleTxt);
      P.ws = bar.links.map(function (a, i) {
        var nt = a.querySelector('.nt'), w = el('mil-w'); w.style.cssText = 'font:400 ' + (small ? 30 : 40) + 'px/1 Mondwest,serif;font-synthesis:none;' + (small ? 'left:' + pad + 'px;top:' + (vh * 0.56 + i * 44) : 'left:' + Math.round(vw * 0.62) + 'px;top:' + (top + 6 + i * 52)) + 'px;opacity:0;transform:translateY(14px);transition:opacity .6s ease,transform .7s cubic-bezier(.2,.7,.2,1)';
        w.textContent = nt ? nt.textContent : ''; return w;
      });
      var t3 = D.querySelector('.me-mu .me-t3');
      P.mu = el('mil-mu'); P.mu.style.cssText = 'left:' + cx + 'px;bottom:' + Math.round(vh * 0.08) + 'px;top:auto;font-size:11px;opacity:0;transition:opacity .6s ease';
      P.mu.textContent = t3 ? t3.textContent : '';
    }
  };

  /* the parts travel to the bar: a copy flies from where it stands to its real counterpart, then they swap */
  var fly = function (copy, target, dur, delay) {
    if (!copy || !target || !copy.animate) return null;
    var a = copy.getBoundingClientRect(), b = target.getBoundingClientRect(); if (!a.height || !b.height) return null;
    var fa = parseFloat(getComputedStyle(copy).fontSize) || 1, fb = parseFloat(getComputedStyle(target).fontSize) || fa, s = fb / fa;
    var dx = b.left - a.left, dy = b.top - a.top + (b.height - a.height * s) / 2;
    return copy.animate([{ transform: 'translate(0,0) scale(1)' }, { transform: 'translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px) scale(' + s.toFixed(4) + ')' }], { duration: dur, delay: delay || 0, easing: 'cubic-bezier(.7,0,.16,1)', fill: 'forwards' });
  };
  var swapIn = function (els) { els.forEach(function (e) { if (!e) return; e.style.transition = 'none'; e.classList.remove('mil-in'); e.classList.add('mil-shown'); e.style.opacity = '1'; }); };

  var tick = function () {
    raf = 0; if (done || !IN) return;
    var t = now() - t0, hero = IN.ready || t > 1500 ? 1 : 0, ld = loaded || t > 2200 ? 1 : 0;
    var r = t > CAP ? 1 : 0.15 + 0.5 * fonts + 0.35 * hero, lin = skip ? 1 : sm(cl(t / MIN)) * 0.5 + cl(t / MIN) * 0.5;
    var target = Math.min(r, lin); if (K !== 'a' && target > IN.p) IN.p = Math.min(target, IN.p + Math.max((target - IN.p) * (skip ? 0.35 : 0.2), 0.012));   // eases in, but never crawls at the end
    var p = IN.p, v = Math.floor(p * 100);
    if (K === 'a') {
      var dtA = A_.last ? Math.min(64, t - A_.last) : 16; A_.last = t; A_.tv += dtA * (skip ? 4 : 1);
      var plan = sine((A_.tv - A_.start) / A_.pd), tgt = Math.min(plan, t > CAP ? 1 : r);
      IN.p += (tgt - IN.p) * (1 - Math.exp(-dtA / 110)); if (tgt >= 1 && IN.p > 0.9985) IN.p = 1;
      p = IN.p; v = Math.floor(p * 100);
      P.line.style.transform = 'scaleX(' + p.toFixed(4) + ')'; setDigits(P.ds, v);
      var lx = Math.max(16, Math.min(56, W.innerWidth * 0.04)) + p * (W.innerWidth - 2 * Math.max(16, Math.min(56, W.innerWidth * 0.04)));
      P.items.forEach(function (c) { if (lx > c.__x + 8) { c.style.opacity = '1'; c.style.transform = 'none'; } });
      var fi = sm(t / 1100); IN.rev = (0.18 + 0.5 * sine(p)) * fi; IN.soft = 1; IN.fld = sine(p * 1.15) * fi;   // the whole name, softly, emerging
      if (p >= 1) {
        if (!A_.tL) { A_.tL = t; heroResolve(); if (P.sr) P.sr.textContent = 'Loaded'; }
        if (t - A_.tL >= A_.hold) return finish(false);   // a moment to read the name and title before they travel
      }
      raf = requestAnimationFrame(tick); return;
    } else if (K === 'b') {
      setDigits(P.ds, v); if (p > 0.08) { P.n.style.filter = 'blur(0)'; P.n.style.opacity = '1'; } if (p > 0.2) { P.t.style.filter = 'blur(0)'; P.t.style.opacity = '1'; }
      IN.rev = sm(p) * 0.98; IN.fld = sm(p * 1.1); IN.soft = 0.35 * (1 - p); IN.k = 0.9 * sm((p - 0.62) / 0.3);   // the dots flow together as it nears the end
    } else {
      P.line.style.transform = 'scaleY(' + p.toFixed(4) + ')'; P.pct.style.transform = 'translateY(' + Math.max(0, p * W.innerHeight - 18).toFixed(1) + 'px)'; P.pct.textContent = ('00' + v).slice(-3);
      revealChars(P.nc, p, 0.02, 0.4); revealChars(P.tc, p, 0.24, 0.52);
      P.ws.forEach(function (w, i) { if (p > 0.42 + i * 0.1) { w.style.opacity = '1'; w.style.transform = 'none'; } }); if (p > 0.66) P.mu.style.opacity = '1';
      IN.rev = 0; IN.soft = 1; IN.fld = 0.4 * sm(p);
    }
    if (p >= 1) return finish(false);
    raf = requestAnimationFrame(tick);
  };

  var heroResolve = function () {
    if (!IN) return; var T0 = now(), from = { rev: IN.rev, fld: IN.fld };
    (function f() {
      if (!IN || IN.phase === 'done') return; var e = sine((now() - T0) / A_.res);
      IN.rev = from.rev + (1 - from.rev) * e; IN.soft = 1 - e; IN.fld = from.fld + (1 - from.fld) * e;
      if (e < 1) requestAnimationFrame(f);
    })();
  };
  var finish = function (forced) {
    if (done) return; done = true; cancelAnimationFrame(raf);
    var parts = setupBar(true) || [], id = D.querySelector('.me-id'), idn = D.querySelector('.me-id-n'), idt = D.querySelector('.me-id-t'), mu = D.querySelector('.me-mu');
    var nav = D.querySelector('nav[aria-label="Main"]'), T0 = now(), from = { rev: IN ? IN.rev : 1, soft: IN ? IN.soft : 0, fld: IN ? IN.fld : 1, k: IN ? IN.k : 0 };
    if (IN) IN.phase = 'leave';
    if (P.sr) P.sr.textContent = 'Loaded';
    // the landing resolves while the parts travel
    if (K !== 'a' || forced) (function settle() {
      if (!IN) return; var u = cl((now() - T0) / (TR * (K === 'c' ? 1 : 0.8))), e = sm(u);
      IN.rev = from.rev + (1 - from.rev) * e; IN.soft = from.soft * (1 - e); IN.fld = from.fld + (1 - from.fld) * e; IN.k = from.k * (1 - sm(u * 1.3));
      if (K === 'c') IN.order = 'sweep';
      if (u < 1) requestAnimationFrame(settle);
    })();
    var end = function () {
      H.classList.remove('mil-on', 'mil-pre');
      if (IN) { IN.rev = 1; IN.soft = 0; IN.fld = 1; IN.k = 0; IN.phase = 'done'; }
      W.__meIntroLab = K;
      setTimeout(function () { if (ov) ov.remove(); if (P.sr) P.sr.remove(); }, 450);
      ['pointerdown', 'wheel', 'keydown', 'touchstart'].forEach(function (ev) { W.removeEventListener(ev, skipIt, { passive: true }); });
    };
    if (forced || !ov) { swapIn(parts); end(); return; }
    H.classList.add('mil-on'); H.classList.remove('mil-pre');   // the bar is laid out (hidden) so the parts can find their places
    parts.forEach(function (p) { p.classList.add('mil-in'); });
    var swap = function () {   // the real bar takes over where the copies landed
      nav.style.transition = 'none'; nav.style.opacity = '1'; nav.style.pointerEvents = '';
      if (id) { id.style.transition = 'none'; id.style.setProperty('opacity', '1', 'important'); }
      H.classList.remove('mil-on');
      requestAnimationFrame(function () { nav.style.transition = ''; nav.style.opacity = ''; if (id) { id.style.transition = ''; id.style.removeProperty('opacity'); } });
    };
    var D1 = TR * 0.85;
    if (K === 'a') {
      P.pct.style.transition = 'transform ' + (A_.rise * 0.8) + 'ms ' + EASE + ',opacity ' + (A_.rise * 0.6) + 'ms ' + EASE_OUT;
      P.pct.style.transform = 'translateY(28%)'; P.pct.style.opacity = '0';   // the count sinks away as the bar rises
      P.items.forEach(function (c) { c.style.opacity = '1'; c.style.transform = 'none'; });
      D1 = A_.rise;
      if (P.row.animate) P.row.animate([{ transform: 'translateY(' + P.dy + 'px)' }, { transform: 'translateY(0)' }], { duration: D1, delay: 120, easing: EASE, fill: 'forwards' });
      setTimeout(function () {
        swap(); P.row.style.opacity = '0';
        swapIn([id, mu, bar.rule].concat(bar.links)); end();
      }, 120 + D1 + 30);
    } else if (K === 'b') {
      P.pct.style.transition = 'opacity .4s ease,filter .4s ease'; P.pct.style.opacity = '0'; P.pct.style.filter = 'blur(6px)'; P.lab.style.transition = 'opacity .3s ease'; P.lab.style.opacity = '0';
      fly(P.n, idn, D1, 80); fly(P.t, idt, D1, 130);
      setTimeout(function () {
        swap(); P.n.style.opacity = '0'; P.t.style.opacity = '0'; swapIn([id]);
        bar.links.forEach(function (a, i) { a.classList.add('mil-in'); a.style.filter = 'blur(5px)'; setTimeout(function () { a.style.transition = 'filter .6s ease,opacity .6s ease,transform .7s cubic-bezier(.2,.7,.2,1)'; a.style.filter = 'blur(0)'; a.classList.add('mil-shown'); setTimeout(function () { a.style.filter = ''; a.style.transition = ''; }, 800); }, 60 + i * 110); });
        show([mu], 0, 380); end();
      }, 80 + D1 + 80);
    } else {
      if (P.line.animate) P.line.animate([{ transform: 'scaleY(1)', transformOrigin: '50% 100%' }, { transform: 'scaleY(0)', transformOrigin: '50% 100%' }], { duration: D1 * 0.8, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'forwards' });
      P.pct.style.transition = 'opacity .3s ease'; P.pct.style.opacity = '0';
      fly(P.n, idn, D1, 60); fly(P.t, idt, D1, 110);
      P.ws.forEach(function (w, i) { w.style.transition = 'none'; fly(w, bar.links[i] && bar.links[i].querySelector('.nt'), D1, 140 + i * 60); });
      fly(P.mu, mu && (mu.querySelector('.me-lbl') || mu), D1, 300);
      setTimeout(function () {
        swap(); [P.n, P.t, P.mu].concat(P.ws).forEach(function (e) { if (e) e.style.opacity = '0'; });
        swapIn([id, mu].concat(bar.links)); end();
      }, 300 + D1 + 60);
    }
  };

  ready(function () {
    scrollTo(0, 0);
    waitFor('nav[aria-label="Main"] .mainnav a .nt', function () {
      var go = function () { setupBar(true); build(); t0 = now() - Math.min(now() - t0, 200); raf = requestAnimationFrame(tick); };
      var n = 0; (function mw() { if (D.querySelector('.me-mu .me-mb') || n++ > 30) go(); else setTimeout(mw, 30); })();
    });
  });
})();
