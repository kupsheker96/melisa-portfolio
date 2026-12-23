/* Pody · the narrators as three abstract graphic systems. Same 200 × 200 frame, same 6 px line, the same black
   (the narrator's colour) on a dark neutral card; one rule per system decides all four. Movement only while a card is open. */
const K = 'currentColor';   // each narrator's colour (system C · Pody tonal), set on the card
const N = ['academic', 'storyteller', 'skeptic', 'sarcastic'];
const hash = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

/* 1 · Geometry — temperament as composition: a grid, an arc, a doubt, a cut */
const geo = {
  academic: () => {   // order: a measured grid, read left to right
    let s = ''; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) s += `<rect class="g g${r * 3 + c}" x="${44 + c * 40}" y="${44 + r * 40}" width="32" height="32" fill="${K}"/>`;
    return s + `<path d="M36 36h-8v128h8M164 36h8v128h-8" fill="none" stroke="${K}" stroke-width="6"/>`;
  },
  storyteller: () => [0, 1, 2, 3].map((i) => { const r = 24 + i * 20; return `<path class="a a${i}" d="M${100 - r} 150a${r} ${r} 0 0 1 ${2 * r} 0" fill="none" stroke="${K}" stroke-width="6" stroke-linecap="round" pathLength="1"/>`; }).join('') + `<path d="M22 150h156" stroke="${K}" stroke-width="6" stroke-linecap="round"/>`,
  skeptic: () => `<circle cx="100" cy="100" r="62" fill="none" stroke="${K}" stroke-width="6" stroke-dasharray="300 90" transform="rotate(-60 100 100)"/><g class="q"><circle cx="100" cy="100" r="30" fill="${K}"/></g><circle cx="152" cy="52" r="7" fill="${K}"/>`,
  sarcastic: () => `<g transform="rotate(-35 100 100)"><path d="M96 38a62 62 0 0 0 0 124z" fill="${K}"/><path class="h2" d="M104 38a62 62 0 0 1 0 124z" fill="${K}" transform="translate(12 -10)"/></g><path class="z" d="M24 30l12 14 12-14 12 14" fill="none" stroke="${K}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/>`
};

/* 2 · Sound — each voice as a ring of Pody's rounded bars, with its own rhythm */
const RING = { academic: (i) => (i % 3 === 0 ? 0.62 : 0.48), storyteller: (i) => 0.25 + 0.7 * (0.5 + 0.5 * Math.cos((i / 40) * Math.PI * 2)),
  skeptic: (i) => ([3, 4, 11, 12, 13, 22, 29, 30].includes(i) ? 0 : 0.22 + 0.55 * hash(i + 9)), sarcastic: (i) => (i % 2 ? 0.16 : 0.42 + 0.5 * hash(i + 3)) };
const sound = (n) => { let s = ''; for (let i = 0; i < 40; i++) { const v = RING[n](i); if (!v) continue; const a = (i / 40) * 360, L = 14 + 46 * v;
  s += `<rect class="b" style="--i:${i}" x="97" y="${100 - 34 - L}" width="6" height="${L.toFixed(1)}" rx="3" fill="${K}" transform="rotate(${a} 100 100)"/>`; }
  return `<g class="ring">${s}</g><circle cx="100" cy="100" r="20" fill="${K}"/>`; };

/* 3 · Type — punctuation as personality, with echoes like sound: aligned, arcing, wavering, skewed */
const GLYPH = { academic: ['[ ]', "'Host Grotesk',sans-serif", 170], storyteller: ['“', "'Host Grotesk',sans-serif", 190], skeptic: ['?', "'Host Grotesk',sans-serif", 170], sarcastic: ['!', "'Host Grotesk',sans-serif", 170] };
const ECHO = { academic: (k) => `translate(0 ${-k * 7})`, storyteller: (k) => `rotate(${-k * 7} 100 120)`, skeptic: (k) => `translate(${(k % 2 ? 1 : -1) * k * 6} ${-k * 2})`, sarcastic: (k) => `translate(${k * 9} 0) skewX(${-k * 8})` };
const type = (n) => { const [g, f, z] = GLYPH[n]; const y = n === 'academic' ? 122 : n === 'storyteller' ? 170 : 160;
  let s = ''; for (let k = 3; k >= 1; k--) s += `<text class="e e${k}" x="100" y="${y}" text-anchor="middle" font-family="${f}" font-weight="600" font-size="${z}" fill="none" stroke="${K}" stroke-width="1.6" opacity="${(0.75 - k * 0.18).toFixed(2)}" transform="${ECHO[n](k)}">${g}</text>`;
  return `<g class="t">${s}<text class="m" x="100" y="${y}" text-anchor="middle" font-family="${f}" font-weight="600" font-size="${z}" fill="${K}">${g}</text></g>`; };

export const SYSTEMS = { 1: ['Geometry', (n) => geo[n]()], 2: ['Sound', sound], 3: ['Type', type] };
export function drawNarrators(sys) {
  const [, make] = SYSTEMS[sys] || SYSTEMS[1];
  document.querySelectorAll('#paNar .nc').forEach((card, i) => {
    const n = N[i]; card.dataset.n = n; card.dataset.sys = sys;
    card.querySelector('.art').innerHTML = `<svg viewBox="0 0 200 200" class="s${sys} ${n}">${make(n)}</svg>`;
  });
  // Type: every glyph is centred and scaled from its measured outline, so all four share one optical size
  if (String(sys) === '3') document.fonts.ready.then(() => document.querySelectorAll('#paNar .s3 .t').forEach((g) => {
    const m = g.querySelector('.m'), cx = document.createElement('canvas').getContext('2d'), y = +m.getAttribute('y');
    cx.font = `600 ${m.getAttribute('font-size')}px ${m.getAttribute('font-family')}`; cx.textAlign = 'center';
    const t = cx.measureText(m.textContent), L = 100 - t.actualBoundingBoxLeft, R = 100 + t.actualBoundingBoxRight, T = y - t.actualBoundingBoxAscent, B = y + t.actualBoundingBoxDescent;
    const k = Math.min(2, 108 / Math.max(B - T, R - L));   // the same ink size for all four
    g.setAttribute('transform', `translate(100 100) scale(${k.toFixed(3)}) translate(${(-(L + R) / 2).toFixed(1)} ${(-(T + B) / 2).toFixed(1)})`);
  }));
}

/* ---------- the artwork listens: a signal moves the geometry itself (no separate waveform) ----------
   sig(i) gives 0–1 for element i; amt is how open the card is (0 closed … 1 open), already eased. */
const st = new WeakMap();
const lerp = (a, b, k) => a + (b - a) * k;
export function listen(card, sig, amt, dt) {
  const svg = card.querySelector('.art svg'); if (!svg) return;
  let S = st.get(svg); if (!S) { S = { v: new Float32Array(48) }; st.set(svg, S); }
  const k = Math.min(1, dt * 10), v = (i) => (S.v[i] = lerp(S.v[i], sig(i) * amt, k));   // smoothed, never springy
  const sys = card.dataset.sys, n = card.dataset.n;
  if (sys === '1') {
    if (n === 'academic') {
      svg.querySelectorAll('.g').forEach((r, i) => { const x = +r.getAttribute('x') + 16, y = +r.getAttribute('y') + 16, s = 1 - 0.3 * v(i); r.setAttribute('transform', `translate(${x} ${y}) scale(${s.toFixed(3)}) translate(${-x} ${-y})`); });
      const o = 7 * v(10); svg.querySelector('path').setAttribute('d', `M${36 - o} 36h-8v128h8M${164 + o} 36h8v128h-8`);
    } else if (n === 'storyteller') {
      svg.querySelectorAll('.a').forEach((p, i) => { const r = 24 + i * 20 + 9 * (i + 1) * v(i) / 2.5; p.setAttribute('d', `M${(100 - r).toFixed(1)} 150a${r.toFixed(1)} ${r.toFixed(1)} 0 0 1 ${(2 * r).toFixed(1)} 0`); });
    } else if (n === 'skeptic') {
      const ring = svg.querySelector('circle'), q = svg.querySelector('.q circle');
      ring.setAttribute('transform', `rotate(${(-60 + 38 * v(0)).toFixed(1)} 100 100)`); q.setAttribute('r', (30 - 9 * v(1)).toFixed(1));
    } else {
      const h = svg.querySelector('.h2'), z = svg.querySelector('.z'), d = 1 + 1.6 * v(0);
      h.setAttribute('transform', `translate(${(12 * d).toFixed(1)} ${(-10 * d).toFixed(1)})`); z.setAttribute('transform', `translate(0 ${(-8 * v(1)).toFixed(1)})`);
    }
  } else if (sys === '2') {
    svg.querySelectorAll('.b').forEach((b, i) => {
      if (!b.dataset.L) b.dataset.L = b.getAttribute('height');
      const L = +b.dataset.L * (1 - 0.5 * amt + 1.05 * v(i % 48));
      b.setAttribute('height', L.toFixed(1)); b.setAttribute('y', (100 - 34 - L).toFixed(1));
    });
  } else if (sys === '3') {
    svg.querySelectorAll('.e').forEach((e, i) => { const kk = 3 - i, f = 0.35 + 1.9 * v(i);
      const T = { academic: `translate(0 ${(-kk * 7 * f).toFixed(1)})`, storyteller: `rotate(${(-kk * 7 * f).toFixed(1)} 100 120)`, skeptic: `translate(${((kk % 2 ? 1 : -1) * kk * 6 * f).toFixed(1)} ${(-kk * 2 * f).toFixed(1)})`, sarcastic: `translate(${(kk * 9 * f).toFixed(1)} 0) skewX(${(-kk * 8 * f).toFixed(1)})` }[n];
      e.setAttribute('transform', T); e.setAttribute('opacity', (0.12 + 0.55 * Math.max(amt * 0.4, v(i + 4))).toFixed(2));
    });
  }
}
