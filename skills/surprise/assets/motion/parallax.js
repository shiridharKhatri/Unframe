import { NOOP, all, clamp, createScope, damp, el, finePointer, lerp, onFrame, reducedMotion, smallScreen, smoothstep, trackProgress, whileVisible } from './core.js';

/**
 * layered-depth-scene. Independent layers in one frame. Each layer has data-depth:
 *   0 is the sky (stays with the camera), 1 is the plane of the page (scrolls normally), above 1 is in front of it.
 * Optional per layer: data-drift="-20" for sideways px, data-zoom="0.06" for growth.
 * Layers in front of the page plane rise faster than the frame, so they are extended downwards by exactly that distance.
 */
export function depthScene(target, { layers = '[data-depth]', strength = 1, range = 'exit', smooth = 0, phone = 0.4 } = {}) {
  const root = el(target);
  const planes = all(layers, root ?? document);
  if (!root || !planes.length) return NOOP;
  const scope = createScope();
  scope.attr(root, 'data-uf-scene', '');
  if (reducedMotion()) return scope;
  let height = 0;
  const data = planes.map((node) => ({ node, depth: Number(node.dataset.depth), drift: Number(node.dataset.drift ?? 0), zoom: Number(node.dataset.zoom ?? 0) }));
  for (const { node } of data) scope.style(node, { transform: 'none', 'will-change': 'auto' });
  const amount = () => strength * (smallScreen() ? phone : 1);
  const measure = () => {
    height = root.offsetHeight;
    for (const d of data) if (d.depth > 1) d.node.style.setProperty('margin-bottom', `${-Math.ceil((d.depth - 1) * amount() * height)}px`);
  };
  for (const d of data) if (d.depth > 1) scope.style(d.node, { 'margin-bottom': '0px' });
  const observer = new ResizeObserver(measure);
  observer.observe(root);
  scope.add(() => observer.disconnect());
  measure();
  const k = range === 'cover' ? (p) => p - 0.5 : (p) => p;
  scope.add(
    trackProgress(root, (p) => {
      const q = k(p);
      for (const { node, depth, drift, zoom } of data) {
        const y = q * height * (1 - depth) * amount();
        node.style.transform = `translate3d(${(q * drift * amount()).toFixed(2)}px, ${y.toFixed(2)}px, 0)${zoom ? ` scale(${(1 + Math.max(0, q) * zoom).toFixed(4)})` : ''}`;
      }
    }, { range, smooth }),
  );
  scope.add(whileVisible(root, (v) => data.forEach(({ node }) => (node.style.willChange = v ? 'transform' : 'auto'))));
  return scope;
}

/** reverse-drift, horizontal-drift, foreground-pass. One element, any axis, positive or negative speed. */
export function scrollParallax(target, { speed = 0.2, axis = 'y', range = 'cover', trigger, smooth = 0 } = {}) {
  const node = el(target);
  if (!node || reducedMotion()) return NOOP;
  const scope = createScope();
  scope.style(node, { transform: 'none' });
  const factor = () => speed * (smallScreen() ? 0.45 : 1);
  // measure the parent, because the element itself is being moved
  scope.add(
    trackProgress(el(trigger) ?? node.parentElement, (p) => {
      const d = (p - 0.5) * innerHeight * factor();
      node.style.transform = axis === 'x' ? `translate3d(${d.toFixed(2)}px,0,0)` : `translate3d(0,${d.toFixed(2)}px,0)`;
    }, { range, smooth }),
  );
  return scope;
}

/** masked-window, ken-burns-scroll. The picture is made taller than its window by exactly the distance it travels. */
export function maskedParallax(frame, { image = 'img, video', travel = 0.18 } = {}) {
  const root = el(frame);
  const picture = root?.querySelector(image);
  if (!picture) return NOOP;
  const scope = createScope();
  scope.style(root, { overflow: 'clip' });
  if (reducedMotion()) return scope;
  const t = travel * (smallScreen() ? 0.6 : 1);
  // Scaling works for every way a frame can get its height. A percentage height would not, for example inside an aspect-ratio frame.
  scope.style(picture, { width: '100%', 'object-fit': 'cover', 'max-width': 'none', transform: 'none', display: 'block' });
  scope.add(trackProgress(root, (p) => (picture.style.transform = `translate3d(0, ${((p - 0.5) * t * 100).toFixed(3)}%, 0) scale(${1 + t})`), { range: 'cover' }));
  return scope;
}

/** pointer-depth. Layers look around with the pointer. The loop sleeps when everything has settled. */
export function pointerDepth(target, { layers = '[data-depth]', distance = 26 } = {}) {
  const root = el(target);
  const planes = all(layers, root ?? document);
  if (!planes.length || reducedMotion() || !finePointer()) return NOOP;
  const scope = createScope();
  const goal = [0, 0];
  const now = [0, 0];
  let stop = null;
  for (const n of planes) scope.style(n, { translate: 'none' }); // `translate` composes with transforms written by depthScene
  const wake = () => {
    stop ??= onFrame((_, dt) => {
      const k = damp(5, dt);
      now[0] = lerp(now[0], goal[0], k);
      now[1] = lerp(now[1], goal[1], k);
      for (const n of planes) {
        const d = Number(n.dataset.depth) * distance;
        n.style.translate = `${(-now[0] * d).toFixed(2)}px ${(-now[1] * d * 0.5).toFixed(2)}px`;
      }
      if (Math.abs(now[0] - goal[0]) + Math.abs(now[1] - goal[1]) < 0.002) {
        stop();
        stop = null;
      }
    });
  };
  scope.add(() => stop?.());
  scope.on(root, 'pointermove', (e) => {
    goal[0] = (e.clientX / innerWidth - 0.5) * 2;
    goal[1] = (e.clientY / innerHeight - 0.5) * 2;
    wake();
  });
  scope.on(root, 'pointerleave', () => {
    goal[0] = goal[1] = 0;
    wake();
  });
  return scope;
}

/** per-line-parallax. Alternate lines drift against each other. */
export function driftLines(lines, { distance = 90, trigger } = {}) {
  const rows = all(lines);
  if (!rows.length || reducedMotion()) return NOOP;
  const scope = createScope();
  rows.forEach((n) => scope.style(n, { transform: 'none' }));
  scope.add(
    trackProgress(el(trigger) ?? rows[0].parentElement, (p) => {
      const d = (p - 0.5) * distance * (smallScreen() ? 0.35 : 1);
      rows.forEach((n, i) => (n.style.transform = `translate3d(${(i % 2 ? -d : d).toFixed(2)}px,0,0)`));
    }, { smooth: 10 }),
  );
  return scope;
}

/**
 * camera-truck, zoom-depth. A rig moves through keyed positions while layers stay at fixed depths.
 * keys: [{ at: 0, x, y, z, rotate }] with px and degrees. Layers carry data-z in px (negative is further away).
 * Each layer is scaled up to compensate its distance, so the first key looks exactly like the flat composition.
 */
export function cameraPath(target, { rig = '[data-rig]', keys, perspective = 1000, range = 'pin', smooth = 8 } = {}) {
  const root = el(target);
  const camera = root?.querySelector(rig);
  if (!camera || !keys?.length) return NOOP;
  const scope = createScope();
  scope.attr(root, 'data-uf-scene', '');
  scope.style(camera.parentElement, { perspective: `${perspective}px`, overflow: 'clip' });
  scope.style(camera, { 'transform-style': 'preserve-3d', transform: 'none' });
  for (const layer of all('[data-z]', camera)) {
    const z = Number(layer.dataset.z);
    scope.style(layer, { transform: `translateZ(${z}px) scale(${((perspective - z) / perspective).toFixed(4)})` });
  }
  const list = (smallScreen() ? [keys[0], keys.at(-1)] : keys).map((k) => ({ x: 0, y: 0, z: 0, rotate: 0, ...k }));
  const pose = (p) => {
    let i = 0;
    while (i < list.length - 2 && p > list[i + 1].at) i++;
    const [a, b] = [list[i], list[Math.min(i + 1, list.length - 1)]];
    const t = smoothstep(clamp((p - a.at) / (b.at - a.at || 1)));
    const v = (n) => lerp(a[n], b[n], t);
    camera.style.transform = `translate3d(${(-v('x')).toFixed(2)}px, ${(-v('y')).toFixed(2)}px, ${v('z').toFixed(2)}px) rotateY(${v('rotate').toFixed(3)}deg)`;
  };
  if (reducedMotion()) {
    pose(list[0].at);
    return scope;
  }
  scope.add(trackProgress(root, pose, { range, smooth }));
  return scope;
}

/** fog-bank. Slow sideways loop for haze or cloud planes, paused offscreen. The plane should tile or fade at both ends. */
export function driftLoop(target, { distance = 6, seconds = 60 } = {}) {
  const node = el(target);
  if (!node || reducedMotion()) return NOOP;
  const scope = createScope();
  const motion = node.animate([{ translate: `${-distance}% 0` }, { translate: `${distance}% 0` }], { duration: seconds * 1000, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out', iterationStart: 0.5 });
  scope.add(() => motion.cancel());
  scope.add(whileVisible(node, (v) => (v ? motion.play() : motion.pause())));
  return scope;
}
