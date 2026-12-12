/* Mawu case study only (loaded by mawu.html alone).
   Phase 1: the sensory ball library. Pick a ball and the stage shows it; without this script all six
   balls stay listed with their names and the stage shows the first one. */
(function () {
  'use strict';
  var D = document;
  function stageFor(btn) { var lib = btn.closest('.mw-lib'); return lib && lib.querySelector('.mw-stage'); }
  function pick(btn) {
    var st = stageFor(btn); if (!st) return;
    var img = st.querySelector('img'), nm = st.querySelector('[data-mw-name]'), ix = st.querySelector('[data-mw-ix]');
    var e = btn.getAttribute('data-mw-ball');
    btn.closest('.mw-picker').querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
    if (img && img.getAttribute('data-e') !== e) {
      img.style.opacity = '0';
      var next = new Image(); next.src = 'img/play/' + e + '.webp';
      var swap = function () { img.src = next.src; img.alt = e + ' sensory ball'; img.setAttribute('data-e', e); img.style.opacity = '1'; };
      if (next.decode) next.decode().then(swap, swap); else next.onload = swap;
    }
    if (nm) nm.textContent = e;
    if (ix) ix.textContent = btn.getAttribute('data-mw-n') + ' / 06';
  }
  D.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('[data-mw-ball]'); if (!b || b.closest('x-dc')) return;
    pick(b);
  });
  D.addEventListener('keydown', function (ev) {
    var b = ev.target.closest && ev.target.closest('[data-mw-ball]'); if (!b || b.closest('x-dc')) return;
    var k = ev.key, all = Array.prototype.slice.call(b.closest('.mw-picker').querySelectorAll('[data-mw-ball]')), i = all.indexOf(b);
    if (k !== 'ArrowDown' && k !== 'ArrowUp' && k !== 'ArrowRight' && k !== 'ArrowLeft') return;
    ev.preventDefault();
    var n = all[(i + (k === 'ArrowDown' || k === 'ArrowRight' ? 1 : all.length - 1)) % all.length];
    n.focus(); pick(n);
  });
})();
