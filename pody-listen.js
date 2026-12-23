/* Pody · 02 · one episode on a minute ruler, drawn the V3 way: sharp, line-based, monochrome, aligned to the ruler.
   Three treatments share one signal (31 samples, one per 10-second tick, so every mark sits on a tick of the ruler):
     a · architectural — vertical members of quantised heights standing on the ruler, like an elevation drawing
     b · angular       — one continuous line, sharp at every sample, drawn like a plotter along a centre axis
     c · segmented     — each sample as a column of square cells, on or off, built outward from the centre
   k (0–1) is how far scrolling has revealed it; the drawing follows k exactly, so it plays back in reverse. */
const N = 31;
const SIG = Array.from({ length: N }, (_, i) => {
  const v = Math.abs(Math.sin(i * 0.53 + 0.4) * Math.sin(i * 0.17 + 1.1)) * (0.7 + 0.3 * Math.sin(i * 1.9));
  return Math.max(0.12, Math.min(1, 0.18 + 0.82 * v));
});
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const eOut = (t) => 1 - Math.pow(1 - t, 3);
export const LISTEN_MODES = { a: 'Architectural', b: 'Angular signal', c: 'Segmented' };

export function drawListen(cv, k, mode = 'a', ink = '#0b0b0b') {
  const d = Math.min(2, devicePixelRatio || 1), W = cv.clientWidth, H = cv.clientHeight;
  if (!W || !H) return;
  if (cv.width !== Math.round(W * d) || cv.height !== Math.round(H * d)) { cv.width = Math.round(W * d); cv.height = Math.round(H * d); }
  const g = cv.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, H);
  g.fillStyle = ink; g.strokeStyle = ink; g.lineCap = 'butt'; g.lineJoin = 'miter';
  const x = (i) => Math.round((i / (N - 1)) * (W - 1)) + 0.5;            // every sample on a 10-second tick
  const reveal = (i) => eOut(clamp(k * (N + 4) - i, 0, 1));              // column by column, left to right
  if (mode === 'a') {
    // architectural: 1.5 px members on the baseline, heights in eighths, a datum line where the tallest reaches
    const steps = 8, top = 4, base = H, span = base - top;
    g.globalAlpha = 0.28; g.lineWidth = 1; g.beginPath(); g.moveTo(0, top + 0.5); g.lineTo(W * clamp(k * 1.05, 0, 1), top + 0.5); g.stroke(); g.globalAlpha = 1;
    g.lineWidth = 1.5;
    for (let i = 0; i < N; i++) {
      const e = reveal(i); if (!e) continue;
      const h = (Math.round(SIG[i] * steps) / steps) * span * e;
      g.beginPath(); g.moveTo(x(i), base); g.lineTo(x(i), base - h); g.stroke();
      if (i % 6 === 0) { g.fillRect(x(i) - 2.5, base - h - 2.5, 5, 5); }   // a node on each minute
    }
  } else if (mode === 'b') {
    // angular: one line, alternating above and below the axis; the last segment draws partway
    const mid = H / 2, amp = H / 2 - 4;
    g.globalAlpha = 0.28; g.lineWidth = 1; g.beginPath(); g.moveTo(0, Math.round(mid) + 0.5); g.lineTo(W, Math.round(mid) + 0.5); g.stroke(); g.globalAlpha = 1;
    const p = clamp(k * 1.04, 0, 1) * (N - 1), last = Math.floor(p), f = p - last;
    const pt = (i) => [x(i), mid + (i % 2 ? 1 : -1) * SIG[i] * amp * (i === 0 || i === N - 1 ? 0 : 1)];
    g.lineWidth = 1.5; g.beginPath(); g.moveTo(...pt(0));
    for (let i = 1; i <= Math.min(last, N - 1); i++) g.lineTo(...pt(i));
    if (last < N - 1 && f > 0) { const [ax, ay] = pt(last), [bx, by] = pt(last + 1); g.lineTo(ax + (bx - ax) * f, ay + (by - ay) * f); }
    g.stroke();
    const head = last < N - 1 ? (() => { const [ax, ay] = pt(last), [bx, by] = pt(last + 1); return [ax + (bx - ax) * f, ay + (by - ay) * f]; })() : pt(N - 1);
    if (k > 0.01 && k < 0.99) g.fillRect(head[0] - 2.5, head[1] - 2.5, 5, 5);   // the pen
  } else {
    // segmented: square cells, centred, built outward from the axis as the column is revealed
    const cell = Math.max(3, Math.min(6, Math.floor((W / N) * 0.42))), gap = 2, rows = Math.floor((H + gap) / (cell + gap)), mid = H / 2;
    for (let i = 0; i < N; i++) {
      const e = reveal(i); if (!e) continue;
      const on = Math.max(1, Math.round(SIG[i] * rows)), shown = Math.round(on * e);
      const cx = x(i) - cell / 2;
      for (let r = 0; r < rows; r++) {
        const off = r - (rows - 1) / 2, y = mid + off * (cell + gap) - cell / 2, rank = Math.abs(off) * 2;
        if (rank < shown) g.fillRect(Math.round(cx), Math.round(y), cell, cell);
        else { g.globalAlpha = 0.14; g.fillRect(Math.round(cx), Math.round(y), cell, cell); g.globalAlpha = 1; }
      }
    }
  }
}
