import { NOOP, all, animate, clamp, createScope, damp, el, lerp, motionTokens, onFrame, reducedMotion, smallScreen, smoothstep, trackProgress, reachable } from './core.js';

/** sticky-steps. Marks the step crossing the middle of the viewport and tells you which one it is. */
export function stepScene(target, { step = '[data-step]', onStep, line = 0.5 } = {}) {
  const root = el(target);
  const steps = all(step, root ?? document);
  if (!steps.length) return NOOP;
  const scope = createScope();
  let current = -1;
  const go = (i) => {
    if (i === current) return;
    current = i;
    steps.forEach((s, k) => s.toggleAttribute('data-active', k === i));
    root.dataset.active = String(i);
    onStep?.(i, steps[i]);
  };
  const observer = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) go(steps.indexOf(e.target));
  }, { rootMargin: `-${line * 100}% 0px -${(1 - line) * 100 - 0.5}% 0px` });
  steps.forEach((s) => observer.observe(s));
  scope.add(() => {
    observer.disconnect();
    steps.forEach((s) => s.removeAttribute('data-active'));
    delete root.dataset.active;
  });
  go(0);
  return scope;
}

/**
 * sideways-hall. Vertical scroll moves a wide track. The section grows by exactly the overflow, so one pixel down is one pixel along.
 * On touch and under reduced motion the track is a normal horizontal scroller.
 */
export function horizontalTrack(target, { track = '[data-track]', smooth = 0 } = {}) {
  const root = el(target);
  const row = root?.querySelector(track);
  if (!row) return NOOP;
  const scope = createScope();
  const frame = row.parentElement;
  if (reducedMotion() || smallScreen() || matchMedia('(pointer: coarse)').matches) {
    scope.style(frame, { 'overflow-x': 'auto', 'scroll-snap-type': 'x proximity' });
    scope.attr(frame, 'tabindex', '0');
    return scope;
  }
  scope.attr(root, 'data-uf-scene', '');
  scope.style(frame, { position: 'sticky', top: '0', height: '100svh', overflow: 'clip' });
  scope.style(row, { transform: 'none', width: 'max-content' });
  scope.style(root, { height: 'auto' });
  let extra = 0;
  const measure = () => {
    extra = Math.max(0, row.scrollWidth - frame.clientWidth);
    root.style.height = `${innerHeight + extra}px`;
  };
  const observer = new ResizeObserver(measure);
  observer.observe(row);
  observer.observe(frame);
  scope.add(() => observer.disconnect());
  measure();
  scope.add(trackProgress(root, (p) => (row.style.transform = `translate3d(${(-p * extra).toFixed(2)}px,0,0)`), { range: 'pin', smooth }));
  // keyboard users: bring a focused item into view by scrolling the page, not the clipped frame
  scope.on(row, 'focusin', (e) => {
    const item = e.target.getBoundingClientRect();
    frame.scrollLeft = 0;
    if (item.left >= 0 && item.right <= innerWidth) return;
    const centre = item.left - row.getBoundingClientRect().left + item.width / 2 - innerWidth / 2;
    scrollTo({ top: root.getBoundingClientRect().top + scrollY + clamp(centre, 0, extra), behavior: 'instant' });
  });
  return scope;
}

/** stacked-sheets. Sections cover one another; the covered one recedes a little. Tall sections are left alone. */
export function stackSheets(target, { sheet = ':scope > *', offset = 0, recede = 0.05 } = {}) {
  const root = el(target);
  const sheets = all(sheet, root ?? document);
  if (!root || sheets.length < 2) return NOOP;
  const scope = createScope();
  sheets.forEach((s, i) => {
    if (s.offsetHeight > innerHeight * 1.02) return;
    scope.style(s, { position: 'sticky', top: `${i * offset}px` });
    const next = sheets[i + 1];
    if (!next || !recede || reducedMotion() || smallScreen()) return;
    const inner = s.firstElementChild;
    if (!inner) return;
    scope.style(inner, { transform: 'none', 'transform-origin': '50% 0' });
    scope.add(trackProgress(next, (p) => (inner.style.transform = `scale(${(1 - p * recede).toFixed(4)})`), { range: 'enter' }));
  });
  return scope;
}

/** fullscreen-grow. An inset window opens to the edges of the frame. Uses clip-path, so nothing reflows. */
export function expandFrame(target, { frame = '[data-frame]', inset = [18, 30], radius = 0, range = 'pin' } = {}) {
  const root = el(target);
  const node = root?.querySelector(frame);
  if (!node || reducedMotion()) return NOOP;
  const scope = createScope();
  scope.attr(root, 'data-uf-scene', '');
  const [y, x] = smallScreen() ? [10, 8] : inset;
  scope.style(node, { 'clip-path': 'none' });
  scope.add(
    trackProgress(root, (p) => {
      const k = 1 - smoothstep(clamp(p / 0.85));
      node.style.clipPath = `inset(${(y * k).toFixed(3)}% ${(x * k).toFixed(3)}% round ${(radius * k).toFixed(1)}px)`;
    }, { range }),
  );
  return scope;
}

/** ground-colour-shift. Sections name their tokens: data-ground="oklch(...)" data-ink="oklch(...)". Tokens change together on the root. */
export function colourShift(sections, { root = document.documentElement, duration } = {}) {
  const list = all(sections);
  if (!list.length) return NOOP;
  const scope = createScope();
  const t = motionTokens();
  for (const name of ['--ground', '--ink']) {
    try {
      CSS.registerProperty({ name, syntax: '<color>', inherits: true, initialValue: name === '--ground' ? 'white' : 'black' });
    } catch {
      // already registered, or not supported: the colours then change at once
    }
  }
  const base = getComputedStyle(root);
  const rest = { ground: base.getPropertyValue('--ground').trim(), ink: base.getPropertyValue('--ink').trim() };
  scope.style(root, { '--ground': rest.ground, '--ink': rest.ink, transition: reducedMotion() ? 'none' : `--ground ${duration ?? t.base}ms linear, --ink ${duration ?? t.base}ms linear` });
  const set = (node) => {
    root.style.setProperty('--ground', node?.dataset.ground ?? rest.ground);
    root.style.setProperty('--ink', node?.dataset.ink ?? rest.ink);
  };
  const observer = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) set(e.target);
  }, { rootMargin: '-50% 0px -49.5% 0px' });
  list.forEach((s) => observer.observe(s));
  scope.add(() => observer.disconnect());
  return scope;
}

/** line-drawing. Any path, line or circle, drawn in step with scroll or once on arrival. */
export function drawPath(target, { trigger, range = 'read', once = false, duration, from = 0, to = 1, smooth = 8 } = {}) {
  const paths = all(target);
  if (!paths.length || reducedMotion()) return NOOP;
  const scope = createScope();
  for (const p of paths) {
    scope.attr(p, 'pathLength', '1');
    scope.style(p, { 'stroke-dasharray': '1 1', 'stroke-dashoffset': String(1 - from) });
  }
  const host = el(trigger) ?? paths[0].closest('svg');
  if (once) {
    const t = motionTokens(host);
    const observer = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      observer.disconnect();
      paths.forEach((p, i) => {
        p.style.setProperty('stroke-dashoffset', String(1 - to));
        const a = animate(p, [{ strokeDashoffset: 1 - from }, { strokeDashoffset: 1 - to }], { duration: duration ?? t.slow, delay: i * t.stagger, easing: t.enter });
        scope.add(() => a.cancel());
      });
    }, { threshold: reachable(host, 0.3) });
    observer.observe(host);
    scope.add(() => observer.disconnect());
  } else scope.add(trackProgress(host, (v) => paths.forEach((p) => (p.style.strokeDashoffset = (1 - lerp(from, to, v)).toFixed(4))), { range, smooth }));
  return scope;
}

/** route-marker. Moves a marker along a path and lights the stops it has passed. Stops carry data-at="0.35". */
export function routeMarker(target, { path, marker, stops = '[data-at]', trigger, range = 'pin', smooth = 8, onStop } = {}) {
  const root = el(target);
  const line = root?.querySelector(path);
  const dot = root?.querySelector(marker);
  if (!line || !dot) return NOOP;
  const scope = createScope();
  const total = line.getTotalLength();
  const samples = Array.from({ length: 161 }, (_, i) => line.getPointAtLength((i / 160) * total)); // sampled once: getPointAtLength is slow
  const list = all(stops, root).sort((a, b) => a.dataset.at - b.dataset.at);
  let passed = -1;
  scope.attr(dot, 'transform', dot.getAttribute('transform') ?? '');
  const place = (p) => {
    const f = clamp(p) * 160;
    const [a, b] = [samples[Math.floor(f)], samples[Math.min(160, Math.ceil(f))]];
    dot.setAttribute('transform', `translate(${lerp(a.x, b.x, f % 1).toFixed(2)} ${lerp(a.y, b.y, f % 1).toFixed(2)})`);
    const now = list.filter((s) => Number(s.dataset.at) <= p + 0.004).length - 1;
    if (now !== passed) {
      passed = now;
      list.forEach((s, i) => s.toggleAttribute('data-passed', i <= now));
      onStop?.(now, list[now]);
    }
  };
  scope.add(() => list.forEach((s) => s.removeAttribute('data-passed')));
  if (reducedMotion()) {
    // follow discretely: jump to the nearest stop, no travel
    scope.add(trackProgress(el(trigger) ?? root, (p) => place(list.reduce((best, s) => (Number(s.dataset.at) <= p + 0.02 ? Number(s.dataset.at) : best), 0)), { range }));
  } else scope.add(trackProgress(el(trigger) ?? root, place, { range, smooth }));
  return { place, destroy: scope.destroy };
}

/** velocity-lean. Content skews with scroll speed and springs back. */
export function velocitySkew(target, { max = 5 } = {}) {
  const node = el(target);
  if (!node || reducedMotion()) return NOOP;
  const scope = createScope();
  scope.style(node, { transform: 'none' });
  const limit = smallScreen() ? Math.min(3, max) : max;
  let y = scrollY;
  let goal = 0;
  let now = 0;
  let stop = null;
  scope.add(() => stop?.());
  scope.on(window, 'scroll', () => {
    goal = clamp((scrollY - y) / 14, -limit, limit);
    y = scrollY;
    stop ??= onFrame((_, dt) => {
      now = lerp(now, goal, damp(12, dt));
      goal = lerp(goal, 0, damp(8, dt));
      if (Math.abs(now) < 0.01 && Math.abs(goal) < 0.01) {
        now = 0;
        node.style.transform = 'none';
        stop();
        stop = null;
      } else node.style.transform = `skewY(${now.toFixed(3)}deg)`;
    });
  }, { passive: true });
  return scope;
}

/** video-scrub. Seeks only when the previous seek has finished, which is what keeps it smooth. */
export function scrubVideo(target, { trigger, range = 'pin' } = {}) {
  const video = el(target);
  if (!video) return NOOP;
  const scope = createScope();
  if (reducedMotion() || smallScreen()) {
    scope.attr(video, 'controls', ''); // the visitor plays it instead
    return scope;
  }
  video.pause();
  let want = 0;
  const seek = () => {
    if (!video.seeking && video.duration && Math.abs(video.currentTime - want) > 0.02) video.currentTime = want;
  };
  scope.on(video, 'seeked', seek);
  scope.on(video, 'loadedmetadata', seek);
  scope.add(trackProgress(el(trigger) ?? video.closest('[data-uf-scene]') ?? video, (p) => {
    want = p * Math.max(0, (video.duration || 0) - 0.05);
    seek();
  }, { range }));
  return scope;
}

/**
 * product-assembly. Parts travel from their data-from="x,y,rotate" pose into place, each within its own data-range="0.1,0.5".
 * One progress value controls everything, so scrolling back takes it apart again.
 */
export function assemble(target, { part = '[data-from]', range = 'pin', trigger, smooth = 9, reverse = false } = {}) {
  const root = el(target);
  const parts = all(part, root ?? document);
  if (!parts.length || reducedMotion()) return NOOP;
  const scope = createScope();
  scope.attr(root, 'data-uf-scene', '');
  const k = smallScreen() ? 0.55 : 1;
  const list = parts.map((node) => {
    const [x = 0, y = 0, rotate = 0] = node.dataset.from.split(',').map(Number);
    const [a = 0, b = 1] = (node.dataset.range ?? '0,1').split(',').map(Number);
    scope.style(node, { transform: 'none' });
    return { node, x, y, rotate, a, b };
  });
  const pose = (p) => {
    for (const { node, x, y, rotate, a, b } of list) {
      const t = smoothstep(clamp(((reverse ? 1 - p : p) - a) / (b - a)));
      const away = 1 - t;
      node.style.transform = away < 0.0005 ? 'none' : `translate3d(${(x * away * k).toFixed(2)}px, ${(y * away * k).toFixed(2)}px, 0) rotate(${(rotate * away).toFixed(2)}deg)`;
    }
  };
  scope.add(trackProgress(el(trigger) ?? root, pose, { range, smooth }));
  return { pose, destroy: scope.destroy };
}
