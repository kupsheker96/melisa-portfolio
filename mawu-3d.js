/* Mawu case study only: interactive 3D anatomy (Phase 3).
   mawu.js imports this module only when the anatomy section comes near the screen AND a figure carries
   data-mw-glb. Until a model has loaded, the exploded drawing stays exactly as it is; if WebGL or the
   file fails, it simply stays. The model never takes the page's scroll: no wheel zoom, and on touch a
   vertical swipe still scrolls the page while a sideways drag turns the model. */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const norm = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '');
const VIOLET = new THREE.Color('#4a2bd6');

export function mount(fig, cb = {}) {
  if (fig.dataset.mw3d) return; fig.dataset.mw3d = '1';
  const explodeOn = fig.getAttribute('data-mw-explode') !== 'off';
  const url = fig.getAttribute('data-mw-glb');
  const box = fig.querySelector('.mw-3d-box') || fig;
  const img = box.querySelector('img');
  const anat = fig.closest('.mw-anat');
  const list = anat ? Array.from(anat.querySelectorAll('.mw-parts li')) : [];

  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: explodeOn ? 'low-power' : 'high-performance' }); }
  catch (e) { if (cb.fail) cb.fail(); return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const cv = renderer.domElement; cv.className = 'mw-3d-cv';
  cv.setAttribute('role', 'img');
  cv.setAttribute('aria-label', (img && img.alt ? img.alt : 'Mawu') + ', 3D model. Drag sideways to turn it.');

  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; pm.dispose();
  scene.add(new THREE.HemisphereLight(0xffffff, 0xe7e2d8, .6));
  const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(3, 5, 4); scene.add(key);
  const rim = new THREE.DirectionalLight(0xffffff, .6); rim.position.set(-4, 2, -3); scene.add(rim);
  const cam = new THREE.PerspectiveCamera(30, 1, .01, 1000);

  const ctl = new OrbitControls(cam, cv);
  ctl.enableZoom = false; ctl.enablePan = false; ctl.enableDamping = !reduce; ctl.dampingFactor = .08;
  ctl.minPolarAngle = Math.PI * .12; ctl.maxPolarAngle = Math.PI * .58;
  cv.style.touchAction = 'pan-y';

  const parts = []; // { obj, base:Vector3, dir:Vector3, name, mats:[{m, e, ei}] }
  let explode = 0, target = 0, hot = null, visible = false, dirty = true, raf = 0, ready = false;

  function size() {
    const r = box.getBoundingClientRect(); const w = Math.max(1, r.width), h = Math.max(1, r.height);
    renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); dirty = true;
  }
  function frame() {
    raf = 0;
    if (!visible) return;
    const moving = Math.abs(target - explode) > .001;
    if (moving) { explode += (target - explode) * (reduce ? 1 : .12); dirty = true; }
    if (ctl.update()) dirty = true;
    if (dirty) {
      parts.forEach((p) => p.obj.position.copy(p.base).addScaledVector(p.dir, explode));
      renderer.render(scene, cam); dirty = false;
    }
    if (moving || ctl.enableDamping) raf = requestAnimationFrame(frame);
  }
  const kick = () => { dirty = true; if (!raf) raf = requestAnimationFrame(frame); };
  ctl.addEventListener('change', kick);

  function light(name) {
    hot = name;
    parts.forEach((p) => p.mats.forEach((x) => {
      if (!x.m.emissive) return;
      const on = name && p.key === name;
      x.m.emissive.copy(on ? VIOLET : x.e); x.m.emissiveIntensity = on ? .55 : x.ei;
      x.m.transparent = !!name && !on; x.m.opacity = name && !on ? .28 : 1; x.m.needsUpdate = true;
    }));
    list.forEach((li) => li.classList.toggle('is-hot', !!name && li.dataset.key === name));
    kick();
  }

  const draco = new DRACOLoader().setDecoderPath(new URL('vendor/three/addons/libs/draco/gltf/', document.baseURI).href).setDecoderConfig({ type: 'wasm' });
  new GLTFLoader().setDRACOLoader(draco).load(url, (gltf) => {
    const model = gltf.scene; scene.add(model);
    const bb = new THREE.Box3().setFromObject(model), c = bb.getCenter(new THREE.Vector3()), s = bb.getSize(new THREE.Vector3());
    const R = Math.max(s.x, s.y, s.z);
    model.position.sub(c); model.updateMatrixWorld(true);
    // explode along each named part's offset from the middle, mostly upward like the drawing
    const names = new Set(list.map((li) => norm(li.textContent.replace(/^\s*\d+\s*/, ''))));
    const named = [];
    model.traverse((o) => { if (o !== model && o.name && names.has(norm(o.name)) && !named.some((n) => n.getObjectById(o.id))) named.push(o); });
    let g = model; while (g.children.length === 1 && !g.children[0].isMesh) g = g.children[0];
    const top = !explodeOn ? [] : named.length ? named : g.children.slice();
    top.forEach((o) => {
      const pc = new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3());
      const d = pc.clone(); d.y *= 2.2; if (d.lengthSq() < 1e-6) d.set(0, 1, 0);
      d.normalize().multiplyScalar(R * .45);
      const mats = [];
      o.traverse((m) => { if (m.isMesh) [].concat(m.material).forEach((mm) => { const cl = mm.clone(); mats.push({ m: cl, e: cl.emissive ? cl.emissive.clone() : null, ei: cl.emissiveIntensity || 0 }); }); });
      // give each part its own material copies so one can be lit without the others
      let k = 0; o.traverse((m) => { if (m.isMesh) { const n = [].concat(m.material).length; m.material = n > 1 ? mats.slice(k, k + n).map((x) => x.m) : mats[k].m; k += n; } });
      parts.push({ obj: o, base: o.position.clone(), dir: o.parent ? o.parent.worldToLocal(d.clone().add(o.getWorldPosition(new THREE.Vector3()))).sub(o.position) : d, key: norm(o.name), mats });
    });
    cam.position.set(R * 1.6, R * 1.15, R * 2.1); ctl.target.set(0, 0, 0); cam.near = R / 100; cam.far = R * 50; cam.updateProjectionMatrix();
    ctl.update(); ctl.saveState();

    // the drawing hands over to the model
    box.classList.add('mw-3d-on'); box.appendChild(cv); size(); ready = true;
    buildUi(); kick();
    if (img) img.setAttribute('aria-hidden', 'true');
    draco.dispose(); if (cb.done) cb.done();
  }, (e) => { if (cb.progress && e.total) cb.progress(e.loaded / e.total); }, () => { /* keep the drawing */ renderer.dispose(); draco.dispose(); fig.dataset.mw3d = ''; if (cb.fail) cb.fail(); });

  function buildUi() {
    const ui = document.createElement('div'); ui.className = 'mw-3d-ui';
    ui.innerHTML = (explodeOn ? '<label><span>Assembled</span><input type="range" min="0" max="100" value="0" aria-label="Explode the model"><span>Exploded</span></label>' : '<span class="mw-lab">Drag sideways to turn it</span>') +
      '<button type="button" class="mw-3d-reset">Reset view</button>';
    fig.appendChild(ui);
    const rng = ui.querySelector('input');
    if (rng) rng.addEventListener('input', () => { target = rng.value / 100; kick(); });
    ui.querySelector('.mw-3d-reset').addEventListener('click', () => { ctl.reset(); if (rng) rng.value = 0; target = 0; light(null); kick(); });
    if (!explodeOn) return;
    const have = new Set(parts.map((p) => p.key));
    list.forEach((li) => {
      const k = norm(li.textContent.replace(/^\s*\d+\s*/, '')); li.dataset.key = k;
      if (!have.has(k)) return;
      li.tabIndex = 0; li.classList.add('is-live');
      li.addEventListener('mouseenter', () => light(k)); li.addEventListener('focus', () => light(k));
      li.addEventListener('mouseleave', () => light(null)); li.addEventListener('blur', () => light(null));
    });
    // tap a part on the model to find it in the list
    const ray = new THREE.Raycaster(), v = new THREE.Vector2(); let down = null;
    cv.addEventListener('pointerdown', (e) => { down = [e.clientX, e.clientY]; });
    cv.addEventListener('pointerup', (e) => {
      if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 5) return;
      const r = cv.getBoundingClientRect(); v.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(v, cam); const hit = ray.intersectObjects(parts.map((p) => p.obj), true)[0];
      let k = null; if (hit) { for (const p of parts) { let f = false; p.obj.traverse((o) => { if (o === hit.object) f = true; }); if (f) { k = p.key; break; } } }
      light(k === hot ? null : k);
    });
  }

  new IntersectionObserver((es) => { visible = es[0].isIntersecting; if (visible && ready) kick(); }).observe(fig);
  addEventListener('resize', () => { if (ready) size(); });
}
