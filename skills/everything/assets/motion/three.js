// Peer dependency: three 0.170 or later. Import this file lazily: three is about 170 kB compressed.
import * as THREE from 'three';
import { NOOP, clamp, createScope, damp, el, finePointer, lerp, onFrame, reducedMotion, smoothstep, trackProgress, whileVisible } from './core.js';

/** Frees geometries, materials and textures under a node. Removing a mesh from a scene does not free GPU memory by itself. */
export function disposeTree(node) {
  const seen = new Set();
  node.traverse((o) => {
    o.geometry?.dispose();
    for (const material of [o.material].flat().filter(Boolean)) {
      if (seen.has(material)) continue;
      seen.add(material);
      for (const value of Object.values(material)) if (value?.isTexture) value.dispose();
      for (const u of Object.values(material.uniforms ?? {})) if (u.value?.isTexture) u.value.dispose();
      material.dispose();
    }
  });
}

/**
 * A stage: renderer, camera, size, visibility, context loss and disposal. Draws only when something asked for a frame.
 * Returns null without WebGL2, so callers can keep their static fallback.
 */
export function createStage(target, { fov = 35, alpha = true, maxRatio = 1.75, shadows = false } = {}) {
  const host = el(target);
  if (!host) return null;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ alpha, antialias: true, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: true });
  } catch {
    return null;
  }
  const scope = createScope();
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(fov, 1, 0.1, 200);
  const canvas = renderer.domElement;
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block';
  if (getComputedStyle(host).position === 'static') scope.style(host, { position: 'relative' });
  renderer.shadowMap.enabled = shadows;
  host.append(canvas);
  const jobs = new Set();
  let visible = true;
  let dirty = true;
  let stop = null;
  let ratio = Math.min(maxRatio, devicePixelRatio || 1);
  let slow = 0;
  const frame = (now, dt) => {
    let busy = false;
    for (const job of jobs) busy = job(dt, now) !== false || busy;
    if (!busy && !dirty) {
      stop?.();
      stop = null;
      return;
    }
    dirty = false;
    renderer.render(scene, camera);
    // step the resolution down on machines that cannot keep up
    slow = dt > 0.028 ? slow + 1 : Math.max(0, slow - 1);
    if (slow > 40 && ratio > 1) {
      ratio = Math.max(1, ratio * 0.8);
      slow = 0;
      resize();
    }
  };
  const wake = () => {
    dirty = true;
    if (visible && !stop) stop = onFrame(frame);
  };
  const resize = () => {
    const { clientWidth: w, clientHeight: h } = host;
    if (!w || !h) return;
    renderer.setPixelRatio(ratio);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    wake();
  };
  const observer = new ResizeObserver(resize);
  observer.observe(host);
  scope.add(() => observer.disconnect());
  scope.add(whileVisible(host, (v) => {
    visible = v;
    if (v) wake();
    else {
      stop?.();
      stop = null;
    }
  }));
  scope.on(canvas, 'webglcontextlost', (e) => {
    e.preventDefault();
    canvas.style.visibility = 'hidden';
  });
  scope.on(canvas, 'webglcontextrestored', () => {
    canvas.style.visibility = '';
    wake();
  });
  scope.add(() => {
    stop?.();
    stop = null;
    jobs.clear();
    disposeTree(scene);
    renderer.dispose();
    renderer.forceContextLoss();
    canvas.remove();
  });
  resize();
  return {
    THREE, scene, camera, renderer, canvas, host, wake,
    /** job(dt) runs each frame while visible. Return false when it has nothing left to do. */
    each(job) {
      jobs.add(job);
      wake();
      return () => jobs.delete(job);
    },
    scope,
    destroy: scope.destroy,
  };
}

/**
 * height-terrain. Terrain from a greyscale height map (image URL) or from height(x, z), drawn as contour lines over a tinted surface.
 * The camera flies between keys [{ at, position: [x,y,z], look: [x,y,z] }] with scroll.
 */
export function terrainScene(target, { heightMap, height, size = [24, 24], relief = 5, detail = 180, low = '#2c4038', high = '#e9e4d8', line = '#101613', contours = 18, fog = '#c9d3d2', keys, trigger, onReady } = {}) {
  const host = el(target);
  if (!host) return NOOP;
  const stage = createStage(host, { fov: 38 });
  if (!stage) return NOOP;
  const { scene, camera, scope } = stage;
  const cells = innerWidth < 768 ? Math.min(110, detail) : detail;
  const path = keys ?? [{ at: 0, position: [0, 9, 17], look: [0, 1, 0] }, { at: 1, position: [6, 4.5, 8], look: [-1, 1.5, -2] }];
  const geometry = new THREE.PlaneGeometry(size[0], size[1], cells, cells).rotateX(-Math.PI / 2);
  const material = new THREE.ShaderMaterial({
    uniforms: { low: { value: new THREE.Color(low) }, high: { value: new THREE.Color(high) }, line: { value: new THREE.Color(line) }, fog: { value: new THREE.Color(fog) }, relief: { value: relief }, contours: { value: contours } },
    vertexShader: `varying float h; varying vec3 n; varying float d;
      void main(){ h = position.y; n = normal; vec4 m = modelViewMatrix * vec4(position, 1.); d = -m.z; gl_Position = projectionMatrix * m; }`,
    fragmentShader: `uniform vec3 low, high, line, fog; uniform float relief, contours; varying float h; varying vec3 n; varying float d;
      void main(){
        float t = clamp(h / relief, 0., 1.);
        float light = clamp(dot(normalize(n), normalize(vec3(-.6, .7, .35))), 0., 1.);
        vec3 c = mix(low, high, smoothstep(.1, .95, t)) * (.45 + .75 * light);
        float s = h / relief * contours; float w = fwidth(s);
        float ring = 1. - smoothstep(0., 1.4, abs(fract(s - .5) - .5) / max(w, 1e-4));
        c = mix(c, line, ring * .55 * (1. - smoothstep(14., 34., d)));
        gl_FragColor = vec4(mix(c, fog, smoothstep(12., 40., d)), 1.);
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new THREE.Mesh(geometry, material);
  const shape = (sample) => {
    const p = geometry.attributes.position;
    for (let i = 0; i < p.count; i++) p.setY(i, sample(p.getX(i), p.getZ(i)));
    p.needsUpdate = true;
    geometry.computeVertexNormals();
    geometry.computeBoundingSphere();
    scene.add(mesh);
    stage.wake();
    onReady?.(stage);
  };
  if (height) shape(height);
  else if (heightMap) {
    const image = new Image();
    image.crossOrigin = 'anonymous';
    image.src = heightMap;
    image.decode().then(() => {
      if (!scope.alive) return;
      const c = new OffscreenCanvas(256, 256);
      const pen = c.getContext('2d', { willReadFrequently: true });
      pen.drawImage(image, 0, 0, 256, 256);
      const { data } = pen.getImageData(0, 0, 256, 256);
      const at = (x, y) => data[(clamp(y, 0, 255) * 256 + clamp(x, 0, 255)) * 4] / 255;
      shape((x, z) => {
        const [u, w] = [clamp(x / size[0] + 0.5) * 255, clamp(z / size[1] + 0.5) * 255];
        const [i, j] = [Math.floor(u), Math.floor(w)];
        return lerp(lerp(at(i, j), at(i + 1, j), u - i), lerp(at(i, j + 1), at(i + 1, j + 1), u - i), w - j) * relief;
      });
    }).catch(() => stage.destroy());
  }
  scope.add(() => (geometry.dispose(), material.dispose()));
  const look = new THREE.Vector3();
  const pose = (p) => {
    let i = 0;
    while (i < path.length - 2 && p > path[i + 1].at) i++;
    const [a, b] = [path[i], path[Math.min(i + 1, path.length - 1)]];
    const t = smoothstep(clamp((p - a.at) / (b.at - a.at || 1)));
    camera.position.set(...a.position.map((v, k) => lerp(v, b.position[k], t)));
    camera.lookAt(look.set(...a.look.map((v, k) => lerp(v, b.look[k], t))));
    stage.wake();
  };
  pose(0);
  if (!reducedMotion()) scope.add(trackProgress(el(trigger) ?? host.closest('[data-uf-scene]') ?? host, pose, { range: trigger || host.closest('[data-uf-scene]') ? 'pin' : 'cover', smooth: 6 }));
  return { stage, pose, destroy: stage.destroy };
}

/**
 * exploded-model. Give it any Object3D whose children carry userData.explode = [x, y, z]. set(0..1) separates the parts.
 * Turning is by drag or by the arrow keys on the host; parts can be picked with select(name).
 */
export function explodedModel(target, { model, trigger, drag = true, background = null, position = [0, 1.2, 7], onProgress } = {}) {
  const host = el(target);
  if (!host || !model) return NOOP;
  const stage = createStage(host, { alpha: background === null, fov: 32 });
  if (!stage) return NOOP;
  const { scene, camera, scope } = stage;
  if (background) scene.background = new THREE.Color(background);
  camera.position.set(...position);
  camera.lookAt(0, 0, 0);
  const pivot = new THREE.Group();
  pivot.add(model);
  scene.add(pivot, new THREE.HemisphereLight('#ffffff', '#8a8f94', 1.6));
  const key = new THREE.DirectionalLight('#ffffff', 2.4);
  key.position.set(4, 6, 5);
  scene.add(key);
  const parts = [];
  model.traverse((o) => o.userData.explode && parts.push({ o, home: o.position.clone(), away: new THREE.Vector3(...o.userData.explode) }));
  let amount = 0;
  let goal = 0;
  let turn = 0.5;
  let turnGoal = 0.5;
  const still = reducedMotion();
  const pose = () => {
    for (const { o, home, away } of parts) o.position.copy(home).addScaledVector(away, amount);
    pivot.rotation.y = turn;
    onProgress?.(amount);
  };
  stage.each((dt) => {
    const k = still ? 1 : damp(7, dt);
    amount = lerp(amount, goal, k);
    turn = lerp(turn, turnGoal, k);
    pose();
    return Math.abs(amount - goal) + Math.abs(turn - turnGoal) > 0.0005;
  });
  const set = (v) => ((goal = clamp(v)), stage.wake());
  if (trigger) scope.add(trackProgress(el(trigger), (p) => set(Math.sin(p * Math.PI)), { range: 'pin' }));
  if (drag) {
    let last = null;
    scope.style(host, { 'touch-action': 'pan-y', cursor: finePointer() ? 'grab' : 'auto' });
    scope.on(host, 'pointerdown', (e) => {
      last = e.clientX;
      host.setPointerCapture(e.pointerId);
    });
    scope.on(host, 'pointermove', (e) => {
      if (last === null) return;
      turnGoal += (e.clientX - last) * 0.009;
      last = e.clientX;
      stage.wake();
    });
    for (const type of ['pointerup', 'pointercancel']) scope.on(host, type, () => (last = null));
    if (!host.hasAttribute('tabindex')) scope.attr(host, 'tabindex', '0');
    scope.on(host, 'keydown', (e) => {
      const d = { ArrowLeft: -0.25, ArrowRight: 0.25 }[e.key];
      if (!d) return;
      e.preventDefault();
      turnGoal += d;
      stage.wake();
    });
  }
  const select = (name) => {
    for (const { o } of parts) {
      o.traverse((m) => {
        if (!m.material) return;
        m.material.transparent = true;
        m.material.opacity = !name || o.name === name ? 1 : 0.18;
      });
    }
    stage.wake();
  };
  return { stage, set, select, turnTo: (v) => ((turnGoal = v), stage.wake()), destroy: stage.destroy };
}

/**
 * data-particles. One point per real data item, moving between arrangements. shapes: { name: Float32Array(count * 3) }.
 * Points with meaning only: pass counts that match something the page says.
 */
export function pointsMorph(target, { shapes, colour = '#1d2b28', size = 0.07, start, distance = 14 } = {}) {
  const host = el(target);
  const names = Object.keys(shapes ?? {});
  if (!host || !names.length) return NOOP;
  const stage = createStage(host, { fov: 36 });
  if (!stage) return NOOP;
  const { scene, camera } = stage;
  camera.position.set(0, 0, distance);
  const first = shapes[start ?? names[0]];
  if (names.some((n) => shapes[n].length !== first.length)) throw new Error('pointsMorph: every shape needs the same number of points.');
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(first.slice(), 3));
  geometry.setAttribute('next', new THREE.BufferAttribute(first.slice(), 3));
  geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), distance * 2);
  const material = new THREE.ShaderMaterial({
    transparent: true,
    uniforms: { t: { value: 0 }, size: { value: size }, scale: { value: 1 }, colour: { value: new THREE.Color(colour) } },
    vertexShader: `attribute vec3 next; uniform float t, size, scale;
      void main(){ float w = fract(sin(float(gl_VertexID) * 12.9898) * 43758.5453) * .35;
        float k = smoothstep(w, .65 + w, t); vec3 q = mix(position, next, k);
        vec4 m = modelViewMatrix * vec4(q, 1.); gl_Position = projectionMatrix * m; gl_PointSize = size * scale / -m.z; }`,
    fragmentShader: `uniform vec3 colour; void main(){ float d = length(gl_PointCoord - .5); float a = 1. - smoothstep(.42, .5, d); if(a < .02) discard; gl_FragColor = vec4(colour, a);
      #include <colorspace_fragment>
      }`,
  });
  scene.add(new THREE.Points(geometry, material));
  let goal = 0;
  stage.each((dt) => {
    material.uniforms.scale.value = stage.canvas.height / (2 * Math.tan((camera.fov * Math.PI) / 360));
    const t = material.uniforms.t;
    if (t.value >= goal) return false;
    t.value = Math.min(goal, t.value + dt / 1.3);
  });
  const to = (name) => {
    const target_ = shapes[name];
    if (!target_) throw new Error(`pointsMorph: no shape called "${name}".`);
    const { position, next } = geometry.attributes;
    const t = material.uniforms.t.value;
    // freeze where the points are now, so a change of mind half way does not jump
    for (let i = 0; i < position.count; i++) {
      const s = Math.sin(i * 12.9898) * 43758.5453;
      const w = (s - Math.floor(s)) * 0.35;
      const k = smoothstep(clamp((t - w) / 0.65));
      for (let c = 0; c < 3; c++) position.array[i * 3 + c] = lerp(position.array[i * 3 + c], next.array[i * 3 + c], k);
    }
    next.array.set(target_);
    position.needsUpdate = next.needsUpdate = true;
    material.uniforms.t.value = reducedMotion() ? 1 : 0;
    goal = 1;
    stage.wake();
  };
  return { stage, to, destroy: stage.destroy };
}
