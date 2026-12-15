/* me-about (Dec 9): About / CV only. The email's copy button, and the horizontal experience timeline made easier to
   find and to use: a counter (01 / 09) and a short hint while it is pinned, and the keyboard can move through it
   (focus the timeline, then ← → or Home / End move one role at a time; the page scrolls, so everything stays in sync). */
(function () {
  var W = window, D = document;
  var pick = function (s) { return [].filter.call(D.querySelectorAll(s), function (e) { return !e.closest('x-dc'); })[0]; };
  function init() {
    var tl = pick('.ab-tl'), cp = pick('.ab-copy'); if (!tl && !cp) return false;
    if (cp && !cp._on) {
      cp._on = 1;
      cp.addEventListener('click', function () {
        var done = function () { cp.textContent = 'Copied'; cp.classList.add('ok'); setTimeout(function () { cp.textContent = 'Copy'; cp.classList.remove('ok'); }, 1800); };
        try { navigator.clipboard.writeText(cp.getAttribute('data-copy')).then(done, done); } catch (e) { done(); }
      });
    }
    if (tl && !tl._on) {
      tl._on = 1;
      var tr = tl.querySelector('.mhs-track'), items = tr ? [].slice.call(tr.children) : [], n = items.length; if (!n) return true;
      var hud = D.createElement('div'); hud.className = 'ab-hud'; hud.setAttribute('aria-hidden', 'true');
      hud.innerHTML = '<span class="ab-n">01 / ' + (n < 10 ? '0' : '') + n + '</span><span class="ab-hint">Scroll to move through the roles · ← → with the keyboard</span><span class="ab-bar"><i></i></span>';
      (tl.querySelector('.mhs-pin') || tl).appendChild(hud);
      var nEl = hud.querySelector('.ab-n'), bar = hud.querySelector('.ab-bar i');
      tr.setAttribute('tabindex', '0'); tr.setAttribute('role', 'region'); tr.setAttribute('aria-label', 'Experience, ' + n + ' roles. Use the left and right arrow keys to move between roles.');
      var pinned = function () { return D.documentElement.classList.contains('mhs-on'); };
      var cur = function () { var r = tl.getBoundingClientRect(), max = Math.max(1, tl.offsetHeight - (tl.querySelector('.mhs-pin') || tl).clientHeight); return Math.max(0, Math.min(1, -r.top / max)); };
      var upd = function () {
        if (!pinned()) { hud.style.display = 'none'; return; } hud.style.display = '';
        var p = cur(), i = Math.min(n - 1, Math.round(p * (n - 1)));
        nEl.textContent = (i < 9 ? '0' : '') + (i + 1) + ' / ' + (n < 10 ? '0' : '') + n; bar.style.transform = 'scaleX(' + p.toFixed(3) + ')';
        hud.classList.toggle('late', p > 0.04);
      };
      W.addEventListener('scroll', upd, { passive: true }); W.addEventListener('resize', upd); upd();
      tr.addEventListener('keydown', function (e) {
        if (!pinned()) return;
        var k = e.key, i = Math.round(cur() * (n - 1)), to = k === 'ArrowRight' ? i + 1 : k === 'ArrowLeft' ? i - 1 : k === 'Home' ? 0 : k === 'End' ? n - 1 : null; if (to === null) return;
        e.preventDefault(); to = Math.max(0, Math.min(n - 1, to));
        var top = tl.getBoundingClientRect().top + W.scrollY, max = tl.offsetHeight - (tl.querySelector('.mhs-pin') || tl).clientHeight;
        W.scrollTo({ top: top + max * to / (n - 1), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      });
    }
    return true;
  }
  var t = 0; (function wait() { if (!init() && t++ < 200) setTimeout(wait, 50); })();
})();
