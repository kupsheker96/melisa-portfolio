/* Sources for the character grid: the hero's 3D lettering, the First About statements, the footer artwork */
import { THREE, extrudeGeo, damp, clamp } from './core.js';

const LIT_V = `varying vec3 vN; void main(){ vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const LIT_F = `uniform float uState; uniform float uLum; varying vec3 vN;
void main(){ float d = max(dot(normalize(vN), normalize(vec3(-0.25, 0.35, 0.9))), 0.0); float l = (0.3 + 0.7 * d) * uLum;
  gl_FragColor = vec4(l, uState / 3.0, 0.0, 1.0); }`;
const litMat = (state, lum = 1) => new THREE.ShaderMaterial({ vertexShader: LIT_V, fragmentShader: LIT_F, uniforms: { uState: { value: state }, uLum: { value: lum } } });

function glyphGeo(gl, depth) {
  const g = extrudeGeo(gl.p, depth, 1, -gl.b[0], 0);
  return g; // origin at the glyph's bottom-left
}

/* Hero: MELISA (lettering 05) in code with its liquid E as a solid letter; ERGANI (lettering 04) in outlined boxes */
export class HeroSource {
  constructor(D, renderer) {
    this.r = renderer; this.D = D;
    this.scene = new THREE.Scene(); this.scene.background = new THREE.Color(0, 0, 0);
    this.camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
    this.group = new THREE.Group(); this.scene.add(this.group);
    this.rt = null; this.spawns = []; this.mobile = null;
    this.cam = { x: 0, y: 0 };
  }
  layout(mobile) {
    if (this.mobile === mobile) return;
    this.mobile = mobile;
    this.group.clear();
    // Round 5 composition: one immense MELISA (lettering 05), cropped by the viewport, every cell in code at rest
    const gl = this.D.glyphs['05'];
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    gl.forEach((q) => { x0 = Math.min(x0, q.b[0]); y0 = Math.min(y0, q.b[1]); x1 = Math.max(x1, q.b[2]); y1 = Math.max(y1, q.b[3]); });
    const polys = []; gl.forEach((q) => polys.push(...q.p));
    const depth = 1.1;
    const geo = extrudeGeo(polys, depth, 1, -(x0 + x1) / 2, -(y0 + y1) / 2); geo.translate(0, 0, depth / 2);
    const m = new THREE.Mesh(geo, litMat(0));
    const holder = new THREE.Group(); holder.add(m);
    holder.scale.setScalar((1.45 * 8.5) / (x1 - x0));
    if (!mobile) { holder.rotation.set(0.06, -0.22, 0.02); holder.position.set(0.4, -0.15, 0); }
    else { holder.rotation.set(0.05, -0.18, -Math.PI / 2 + 0.06); holder.position.set(-0.35, -0.6, 0); }
    this.group.add(holder);
    this.group.rotation.set(0, 0, 0);
  }
  resize(w, h, pr) {
    this.layout(w < 760);
    this.camera.aspect = w / h; this.camera.position.set(0, 0, 7.4); this.camera.lookAt(0.14, -0.05, 0); this.camera.updateProjectionMatrix();
    this.rt?.dispose();
    this.rt = new THREE.WebGLRenderTarget(Math.round(w * pr), Math.round(h * pr), { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
  }
  spawn(ch) {
    const pool = {}; const mel = this.D.glyphs['05'], erg = this.D.glyphs['04e'];
    'MELISA'.split('').forEach((c, i) => (pool[c] = pool[c] || []).push(mel[i]));
    'ERGANI'.split('').forEach((c, i) => (pool[c] = pool[c] || []).push(erg[i]));
    const all = [...mel, ...erg];
    const list = pool[ch] || all; const gl = list[Math.floor(Math.random() * list.length)];
    const m = new THREE.Mesh(glyphGeo(gl, 0.5), litMat(3));
    const cap = (this.mobile ? 1.1 : 1.8) + Math.random() * (this.mobile ? 0.6 : 1.4);
    const W = this.mobile ? 1.6 : 4.6, H = this.mobile ? 2.6 : 2.2;
    m.scale.setScalar(cap); m.position.set((Math.random() * 2 - 1) * W - cap * 0.3, (Math.random() * 2 - 1) * H - cap * 0.5, 1.2);
    m.rotation.set(0, (Math.random() - 0.5) * 0.6, (Math.random() - 0.5) * 0.12);
    m.userData.age = 0;
    this.scene.add(m); this.spawns.push(m);
    if (this.spawns.length > 7) this._kill(this.spawns[0]);
  }
  _kill(m) { this.scene.remove(m); m.geometry.dispose(); m.material.dispose(); this.spawns.splice(this.spawns.indexOf(m), 1); }
  update(dt, I, act) {
    // the camera only moves when the visitor moves; at rest nothing drifts
    const tx = act ? I.x * 1.1 : 0, ty = act ? I.y * 0.7 : 0;
    this.cam.x = damp(this.cam.x, tx, 4, dt); this.cam.y = damp(this.cam.y, ty, 4, dt);
    this.camera.position.set(this.cam.x, this.cam.y, 7.4); this.camera.lookAt(0.14, -0.05, 0);
    for (const m of [...this.spawns]) {
      m.userData.age += dt;
      const a = m.userData.age;
      m.material.uniforms.uState.value = Math.max(0, 3 - Math.floor(a / 0.55));     // letter → module → box → code, in steps
      m.material.uniforms.uLum.value = a > 2.2 ? Math.max(0, 1 - (a - 2.2) / 0.6) : 1;
      if (a > 2.8) this._kill(m);
    }
  }
  render() { this.r.setRenderTarget(this.rt); this.r.setClearColor(0x000000, 1); this.r.clear(); this.r.render(this.scene, this.camera); this.r.setRenderTarget(null); return this.rt.texture; }
}

/* A 2D canvas source; drawn once, uploaded when it changes */
class CanvasSource {
  constructor() { this.cv = document.createElement('canvas'); this.g = this.cv.getContext('2d'); this.tex = new THREE.CanvasTexture(this.cv); this.tex.minFilter = this.tex.magFilter = THREE.NearestFilter; this.tex.generateMipmaps = false; }
  size(w, h) { if (this.cv.width !== w || this.cv.height !== h) { this.cv.width = w; this.cv.height = h; this.tex.dispose(); this.tex = new THREE.CanvasTexture(this.cv); this.tex.minFilter = this.tex.magFilter = THREE.NearestFilter; this.tex.generateMipmaps = false; } }
  col(r, g, b) { return `rgb(${Math.round(r * 255)},${Math.round(g * 255)},${Math.round(b * 255)})`; }
}

/* First About: three statements, each on its own line, each line index stored in blue */
export class StageSource extends CanvasSource {
  draw(lines, w, h, mobile) {
    this.size(w, h);
    const g = this.g; g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
    const fam = '"Host Grotesk", system-ui, sans-serif';
    const pad = w * (mobile ? 0.06 : 0.045);
    const ex = Math.max(2, Math.round(w * 0.004));
    const fit = (txt, maxW, maxS) => { let s = maxS; g.font = `800 ${s}px ${fam}`; const m = g.measureText(txt).width; if (m > maxW) s = maxS * maxW / m; return s; };
    const wrap = (txt, maxW, s) => { g.font = `800 ${s}px ${fam}`; const words = txt.split(' '); const out = []; let cur = '';
      for (const wd of words) { const t = cur ? cur + ' ' + wd : wd; if (g.measureText(t).width > maxW && cur) { out.push(cur); cur = wd; } else cur = t; } out.push(cur); return out; };
    const put = (txt, x, y, s, li, align) => {
      g.font = `800 ${s}px ${fam}`; g.textAlign = align; g.textBaseline = 'alphabetic';
      for (let k = ex * 6; k > 0; k -= ex) { g.fillStyle = this.col(0.38, 0, (li + 1) / 3); g.fillText(txt, x + k * (align === 'right' ? -0.6 : 0.6), y + k); }
      g.fillStyle = this.col(1, 0, (li + 1) / 3); g.fillText(txt, x, y);
    };
    if (!mobile) {
      const s1 = fit(lines[0], w * 0.6, h * 0.2); put(lines[0], pad, h * 0.3, s1, 0, 'left');
      const s2 = fit(lines[1], w * 0.62, h * 0.2); put(lines[1], w - pad, h * 0.56, s2, 1, 'right');
      const s3 = fit(lines[2], w * 0.9, h * 0.22); put(lines[2], pad, h * 0.84, s3, 2, 'left');
    } else {
      let y = h * 0.2;
      lines.forEach((ln, li) => {
        const s = Math.min(h * 0.09, w * 0.2);
        const parts = wrap(ln, w - pad * 2, s);
        parts.forEach((p) => { put(p, pad, y, s, li, 'left'); y += s * 0.95; });
        y += s * 0.45;
      });
    }
    this.tex.needsUpdate = true;
    return this.tex;
  }
}

/* Footer artwork, three compositions. Links set the state; the cursor transforms locally. */
function glyphPath(gl, X, Y) {
  const path = new Path2D();
  for (const poly of gl.p) for (const ring of poly) { for (let i = 0; i < ring.length; i += 2) { const px = X(ring[i]), py = Y(ring[i + 1]); i ? path.lineTo(px, py) : path.moveTo(px, py); } path.closePath(); }
  return path;
}
export class FooterSource extends CanvasSource {
  draw(D, w, h, mobile, variant = 'A') {
    this.size(w, h);
    const g = this.g; g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
    const ex = Math.max(2, Math.round(w * 0.0025));
    const extrude = (path, dx, dy, n) => { for (let k = n; k > 0; k--) { g.save(); g.translate(dx * k, dy * k); g.fillStyle = this.col(0.36, 0, 0); g.fill(path, 'evenodd'); g.restore(); } g.fillStyle = this.col(1, 0, 0); g.fill(path, 'evenodd'); };
    const bounds = (gl) => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; gl.forEach((q) => { x0 = Math.min(x0, q.b[0]); y0 = Math.min(y0, q.b[1]); x1 = Math.max(x1, q.b[2]); y1 = Math.max(y1, q.b[3]); }); return { x0, y0, x1, y1, w: x1 - x0, h: y1 - y0 }; };
    if (variant === 'A') {
      // the hero's lettering, immense, sinking below the bottom edge
      const gl = D.glyphs['05']; const b = bounds(gl);
      const S = mobile ? (h * 0.46) / b.h : (w * 1.18) / b.w;
      const X = (x) => (mobile ? w * 0.04 : -w * 0.06) + (x - b.x0) * S, Y = (y) => h * (mobile ? 0.98 : 1.12) - (y - b.y0) * S;
      gl.forEach((q) => extrude(glyphPath(q, X, Y), ex * 0.6, -ex * 0.4, 8));
    } else if (variant === 'B') {
      // clean sans, set tight in two lines across the upper half
      const fam = '"Host Grotesk", system-ui, sans-serif';
      const lines = mobile ? ['Melisa', 'Ergani'] : ['Melisa', 'Ergani'];
      let s = h * (mobile ? 0.2 : 0.34);
      g.font = `700 ${s}px ${fam}`; const mw = Math.max(...lines.map((l) => g.measureText(l).width));
      s = Math.min(s, (w * (mobile ? 0.94 : 0.9)) / mw * s);
      g.font = `700 ${s}px ${fam}`; g.textBaseline = 'alphabetic'; g.textAlign = 'left';
      lines.forEach((l, i) => {
        const x = w * (mobile ? 0.03 : 0.035) + (i ? s * 0.9 : 0), y = h * (mobile ? 0.3 : 0.36) + i * s * 0.84;
        for (let k = 8; k > 0; k--) { g.fillStyle = this.col(0.36, 0, 0); g.fillText(l, x + k * ex * 0.6, y + k * ex * 0.5); }
        g.fillStyle = this.col(1, 0, 0); g.fillText(l, x, y);
      });
    } else {
      // lettering 03 turned on its side, a column down the right edge
      const gl = D.glyphs['03']; const b = bounds(gl);
      const S = (h * (mobile ? 1.05 : 1.4)) / b.w;
      const cx = mobile ? w * 0.74 : w * 0.76;
      const X = (x, y) => cx - (y - (b.y0 + b.y1) / 2) * S, Y = (x) => h * 0.01 + (x - b.x0) * S;
      gl.forEach((q) => {
        const path = new Path2D();
        for (const poly of q.p) for (const ring of poly) { for (let i = 0; i < ring.length; i += 2) { const px = X(ring[i], ring[i + 1]), py = Y(ring[i]); i ? path.lineTo(px, py) : path.moveTo(px, py); } path.closePath(); }
        extrude(path, ex * 0.6, ex * 0.4, 6);
      });
    }
    this.tex.needsUpdate = true;
    return this.tex;
  }
}
