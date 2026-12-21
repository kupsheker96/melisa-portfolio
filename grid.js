/* Character-grid renderer (Round 6).
   One full-screen pass draws whichever black section is on screen as a grid of cells.
   Each cell is in one of four states: 0 binary digit · 1 outlined box · 2 solid module · 3 the letter itself.
   Source textures encode: R = light (front faces ≈1, sides ≈0.4), G = resting state / 3, B = line index (About). */
import { THREE } from './core.js';

const VERT = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

const TRAIL = `
uniform sampler2D tPrev; uniform vec2 uRes; uniform vec2 uA; uniform vec2 uB; uniform float uR; uniform float uDecay; uniform float uOn;
varying vec2 vUv;
void main(){
  float p = texture2D(tPrev, vUv).r * uDecay;
  vec2 px = vUv * uRes; vec2 ab = uB - uA;
  float t = clamp(dot(px - uA, ab) / max(dot(ab, ab), 1e-4), 0.0, 1.0);
  float d = length(px - (uA + ab * t));
  p = max(p, smoothstep(uR, uR * 0.4, d) * uOn);
  gl_FragColor = vec4(p, 0.0, 0.0, 1.0);
}`;

const FRAG = `
precision highp float;
uniform sampler2D tSrc; uniform sampler2D tTrail; uniform sampler2D tAtlas;
uniform vec2 uRes; uniform vec4 uSec; uniform float uCell; uniform float uPR;
uniform vec3 uPointer; uniform float uPointerOn; uniform float uLensOn;
uniform float uTime; uniform float uLow; uniform float uMid; uniform float uHigh; uniform float uKick; uniform float uKickN; uniform float uReduced;
uniform float uBoost; uniform float uForce; uniform float uForceMix; uniform float uDispMode; uniform float uDispAmt;
uniform float uEdge; uniform float uEdgeDir; uniform float uLead;
uniform float uStage; uniform float uDim; uniform float uSoft;
uniform float uScanOn; uniform float uScan; uniform float uScanBand; uniform float uWave;
varying vec2 vUv;
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float glyph(float idx, vec2 cuv){ cuv = clamp(cuv, 0.03, 0.97); return texture2D(tAtlas, vec2((idx + cuv.x) / 4.0, cuv.y)).r; }
float outline(vec2 cuv, float s, float lw){ vec2 q = abs(cuv - 0.5); float m = max(q.x, q.y); return step(m, s * 0.5) * step(s * 0.5 - lw, m); }
float solid(vec2 cuv, float s){ vec2 q = abs(cuv - 0.5); return step(max(q.x, q.y), s * 0.5); }
vec4 src(vec2 q){ return texture2D(tSrc, q / uSec.zw); }

void main(){
  vec2 px = gl_FragCoord.xy;
  vec2 q = px - uSec.xy;
  if (q.x < 0.0 || q.y < 0.0 || q.x > uSec.z || q.y > uSec.w) { gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0); return; }
  float cs = uCell;
  vec2 cell = floor(q / cs); vec2 cuv = fract(q / cs);
  float h = hash(cell), h2 = hash(cell + 17.3);

  // pointer, measured in whole cells: a square lens of rings
  vec2 pc = floor((uPointer.xy - uSec.xy) / cs);
  vec2 dv = cell - pc; float ring = max(abs(dv.x), abs(dv.y));
  float R3 = 7.0 + floor(uPointer.z * 5.0);
  float lens = uPointerOn * step(ring, R3);
  vec2 sc = cell;
  if (lens > 0.5 && uLensOn > 0.5 && uReduced < 0.5) sc = pc + floor(dv * 0.5);          // ×2 magnification, whole cells only

  // precise displacement: footer hover modes, and bass kicks moving bands of rows by one cell
  if (uDispMode > 0.5 && uDispMode < 1.5) sc.x += (mod(cell.y, 2.0) < 1.0 ? 1.0 : -1.0) * uDispAmt;
  if (uDispMode > 1.5 && uDispMode < 2.5) sc.y += (mod(cell.x, 2.0) < 1.0 ? 1.0 : -1.0) * uDispAmt;
  if (uDispMode > 2.5) sc = floor(sc / 2.0) * 2.0;
  float band = floor(cell.y / 3.0);
  if (uKick > 0.45 && uReduced < 0.5 && hash(vec2(band, uKickN)) < 0.28) sc.x += hash(vec2(band, uKickN + 3.0)) < 0.5 ? -1.0 : 1.0;

  vec2 cc = (sc + 0.5) * cs;
  vec4 s = src(cc);
  float o = cs * 0.3;
  float lum = (s.r * 2.0 + src(cc + vec2(o, o)).r + src(cc + vec2(-o, -o)).r) / 4.0;
  vec2 pp = sc * cs + cuv * cs;                       // pixel inside the (displaced) cell, for state 3
  float trail = texture2D(tTrail, px / uRes).r;

  float st = floor(s.g * 3.0 + 0.5);
  bool vis = lum > 0.05;

  if (uStage > -0.5) {
    // First About: each line is built from code to its final state, one line at a time
    float li = floor(s.b * 3.0 + 0.5) - 1.0;
    float lp = clamp(uStage - li, 0.0, 1.0);
    vis = vis && h < lp * 1.25;
    st = floor(lp * 3.99);
    if (uStage > li + 1.0) st = 1.0;
    if (uStage > li + 2.0) st = 0.0;
  }

  // the cursor: core of solid letter, then modules, then outlines
  float boost = 0.0;
  if (uPointerOn > 0.5) boost += ring < 2.5 ? 3.0 : ring < 4.5 ? 2.0 : ring < R3 + 0.5 ? 1.0 : 0.0;
  boost += floor(clamp(trail, 0.0, 0.999) * 3.0);                       // marks: modules that step back down to code
  boost += step(h2, uLow * 0.7);                                         // bass builds modules
  boost += floor(uBoost) + step(h, fract(uBoost));
  st = clamp(st + boost, 0.0, 3.0);
  if (uForce > -0.5 && h < uForceMix) st = uForce;

  // footer entrance: cells arrive as binary characters (uScan, denser from the top down); then a diagonal wave (uWave)
  // crosses the viewport: at its front the letters are solid, just behind it modules, then outlines, then back to code
  float appear = 1.0;
  if (uScanOn > 0.5) {
    vec2 cn = (cell + 0.5) * cs / uSec.zw;
    float yn = 1.0 - cn.y;
    appear = step(h, uScan * 1.4 - yn * 0.4);
    float d = uWave - (cn.x * 0.82 + yn * 0.18);
    float bump = d < 0.0 ? 0.0 : d < 0.06 ? 3.0 : d < 0.13 ? 2.0 : d < 0.24 ? 1.0 : 0.0;
    st = clamp(st + bump, 0.0, 3.0);
  }

  // edges between black and white sections: the white is built from modules
  float grow = 0.0;
  if (uLead > 0.0) {
    float d = (px.y - uEdge) * uEdgeDir;            // >0 inside the black section, distance from the white edge
    grow = clamp(1.0 - d / uLead, 0.0, 1.0);
  }

  float front = step(0.6, lum);
  float tone = mix(0.6, 1.0, front);
  float ink = 0.0;
  if (vis) {
    if (st < 0.5) {
      float fl = (uReduced < 0.5 && (trail > 0.04 || uHigh > 0.35)) ? floor(uTime * (6.0 + uHigh * 20.0)) : 0.0;
      float bit = step(0.5, hash(cell + fl * 0.731));
      if (uSoft > 0.5) ink = glyph(bit + step(0.5, lum) * 2.0, cuv) * mix(0.22, 1.0, smoothstep(0.08, 0.85, lum));
      else ink = glyph(bit + front * 2.0, cuv) * tone;
    } else if (st < 1.5) {
      float lw = (1.0 + step(0.45, uMid)) * uPR / cs;
      ink = outline(cuv, mix(0.62, 0.86, front), lw) * tone;
    } else if (st < 2.5) {
      ink = solid(cuv, mix(0.6, 0.84, front)) * tone;
    } else {
      float v = src(pp).r;
      ink = step(0.05, v) * mix(0.55, 1.0, step(0.6, v));
    }
  }
  if (uDim > 0.0) ink *= mix(1.0, 0.32, uDim);
  if (grow > 0.0) {
    // 0 → .45: cells near the edge become bright binary characters; .45 → .7: small outlined modules;
    // .7 → 1: one hairline per cell row thickens until the rows close into the white section
    float g = clamp(grow + (h - 0.5) * 0.12, 0.0, 1.0);
    if (g > 0.18 && g < 0.45) ink = max(ink, glyph(step(0.5, h2), cuv) * step(h, (g - 0.18) * 4.0));
    else if (g >= 0.45 && g < 0.7) ink = outline(cuv, 0.42, uPR / cs) * step(h, 0.85);
    else if (g >= 0.7) { float th = (g - 0.7) / 0.3; ink = step(abs(cuv.y - 0.5), max(th * 0.52, 0.5 * uPR / cs)); }
  }
  if (appear < 0.5) ink = 0.0;
  gl_FragColor = vec4(vec3(ink), 1.0);
}`;

export async function makeAtlas() {
  try { await Promise.all([document.fonts.load('500 52px "Geist Mono"'), document.fonts.load('800 52px "Geist Mono"')]); } catch (e) {}
  const S = 64, cv = document.createElement('canvas'); cv.width = S * 4; cv.height = S;
  const g = cv.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, cv.width, S);
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
  [['0', 500], ['1', 500], ['0', 800], ['1', 800]].forEach(([c, w], i) => { g.font = `${w} 56px "Geist Mono", ui-monospace, monospace`; g.fillText(c, i * S + S / 2, S / 2 + 3); });
  const t = new THREE.CanvasTexture(cv); t.minFilter = t.magFilter = THREE.LinearFilter; t.generateMipmaps = false;
  return t;
}

export class Grid {
  constructor(renderer, atlas) {
    this.r = renderer; this.size = new THREE.Vector2();
    this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const quad = new THREE.PlaneGeometry(2, 2);
    this.u = {
      tSrc: { value: null }, tTrail: { value: null }, tAtlas: { value: atlas },
      uRes: { value: new THREE.Vector2() }, uSec: { value: new THREE.Vector4() }, uCell: { value: 12 }, uPR: { value: 1 },
      uPointer: { value: new THREE.Vector3() }, uPointerOn: { value: 0 }, uLensOn: { value: 1 },
      uTime: { value: 0 }, uLow: { value: 0 }, uMid: { value: 0 }, uHigh: { value: 0 }, uKick: { value: 0 }, uKickN: { value: 0 }, uReduced: { value: 0 },
      uBoost: { value: 0 }, uForce: { value: -1 }, uForceMix: { value: 0 }, uDispMode: { value: 0 }, uDispAmt: { value: 0 },
      uEdge: { value: 0 }, uEdgeDir: { value: 1 }, uLead: { value: 0 }, uStage: { value: -1 }, uDim: { value: 0 }, uSoft: { value: 0 }, uScanOn: { value: 0 }, uScan: { value: 0 }, uScanBand: { value: 0 }, uWave: { value: 2 },
    };
    this.scene = new THREE.Scene();
    this.scene.add(new THREE.Mesh(quad, new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: this.u, depthTest: false, depthWrite: false })));
    this.t = { tPrev: { value: null }, uRes: { value: new THREE.Vector2() }, uA: { value: new THREE.Vector2() }, uB: { value: new THREE.Vector2() }, uR: { value: 30 }, uDecay: { value: 0.955 }, uOn: { value: 0 } };
    this.tScene = new THREE.Scene();
    this.tScene.add(new THREE.Mesh(quad, new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: TRAIL, uniforms: this.t, depthTest: false, depthWrite: false })));
    this.last = null; this.speed = 0;
    this.resize();
  }
  resize() {
    this.r.getDrawingBufferSize(this.size);
    this.pr = this.r.getPixelRatio();
    const tw = Math.ceil(this.size.x / 4), th = Math.ceil(this.size.y / 4);
    const o = { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false };
    this.ta?.dispose(); this.tb?.dispose();
    this.ta = new THREE.WebGLRenderTarget(tw, th, o); this.tb = new THREE.WebGLRenderTarget(tw, th, o);
    this.u.uRes.value.copy(this.size); this.t.uRes.value.set(tw, th); this.u.uPR.value = this.pr;
  }
  /* I: shared input; down widens the brush */
  pointer(I, dt) {
    const pr = this.pr, H = this.size.y;
    if (!I.inside) { this.t.uOn.value = 0; this.u.uPointerOn.value = 0; this.last = null; return; }
    const x = I.px * pr, y = H - I.py * pr;
    const cur = new THREE.Vector2(x, y), prev = this.last || cur.clone();
    const v = cur.distanceTo(prev) / Math.max(dt, 1e-3);
    this.speed += (Math.min(1, v / 3000) - this.speed) * 0.2;
    this.t.uA.value.copy(prev).multiplyScalar(0.25); this.t.uB.value.copy(cur).multiplyScalar(0.25);
    this.t.uOn.value = cur.distanceTo(prev) > 0.5 || I.down ? 1 : 0;
    this.t.uR.value = (I.down ? 22 : 11) * pr;
    this.u.uPointer.value.set(x, y, this.speed); this.u.uPointerOn.value = 1;
    this.last = cur;
  }
  stepTrail() {
    this.t.tPrev.value = this.ta.texture;
    this.r.setRenderTarget(this.tb); this.r.render(this.tScene, this.cam); this.r.setRenderTarget(null);
    [this.ta, this.tb] = [this.tb, this.ta];
  }
  /* rect: DOM rect of the black section (CSS px) */
  draw(srcTex, rect) {
    const pr = this.pr, vh = innerHeight;
    this.u.uSec.value.set(rect.left * pr, (vh - rect.bottom) * pr, rect.width * pr, rect.height * pr);
    this.u.tSrc.value = srcTex; this.u.tTrail.value = this.ta.texture;
    this.r.setRenderTarget(null); this.r.render(this.scene, this.cam);
  }
}
