/* DEVELOPMENT ONLY (preview builds): a level control to test the audio-reactive texture at quiet, medium and high
   energy without music. Loaded by me-sys.js only with ?audio=dev and never on melisaergani.netlify.app.
   Remove this file before publishing. */
(function () {
  var W = window, D = document, S = W.__meSys; if (!S) return;
  var I = -1, bpm = 118;   // -1: the real music
  S.dev(function (t) {
    if (I < 0) return null; if (I === 0) return { b: 0, m: 0, h: 0, on: 0 };
    var ph = (t / (60000 / bpm)) % 1, kick = Math.exp(-ph * 7), off = Math.exp(-((ph + 0.5) % 1) * 9);
    return { b: Math.min(1, I * (0.3 + 0.7 * kick)), m: I * (0.45 + 0.25 * Math.sin(t / 900) + 0.2 * off), h: I * (0.35 + 0.45 * off + 0.2 * Math.random()), on: 1 };
  });
  var box = D.createElement('div'); box.setAttribute('data-avoid', '');
  box.style.cssText = 'position:fixed;left:12px;bottom:12px;z-index:2147483600;display:flex;gap:6px;align-items:center;padding:8px 10px;background:#121214;color:#F0EEE9;font:11px/1 JetBrains Mono,ui-monospace,monospace;border-radius:6px';
  box.innerHTML = '<span style="opacity:.6">DEV audio</span>';
  var bs = [['Real', -1], ['Off', 0], ['Quiet', 0.25], ['Medium', 0.55], ['High', 1]];
  bs.forEach(function (b) {
    var e = D.createElement('button'); e.type = 'button'; e.textContent = b[0];
    e.style.cssText = 'font:inherit;color:inherit;background:transparent;border:1px solid rgba(240,238,233,.35);border-radius:99px;padding:5px 9px;cursor:pointer';
    e.onclick = function () { I = b[1]; [].forEach.call(box.querySelectorAll('button'), function (x) { x.style.background = 'transparent'; x.style.color = '#F0EEE9'; }); e.style.background = '#8050ED'; S.kick(); };
    box.appendChild(e);
  });
  W.__meDevLevel = function (v) { I = v; S.kick(); };
  (D.body ? Promise.resolve() : new Promise(function (r) { D.addEventListener('DOMContentLoaded', r); })).then(function () { D.body.appendChild(box); });
})();
