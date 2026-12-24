// Shared plumbing: one frame loop, one scroll listener, one place that knows about reduced motion.
// Every effect returns an object with destroy(). Calling destroy() puts the DOM back the way it was found.

const browser = typeof window !== 'undefined';
const query = (q) => (browser ? matchMedia(q) : { matches: false, addEventListener() {}, removeEventListener() {} });

export const reducedMotion = () => query('(prefers-reduced-motion: reduce)').matches;
export const finePointer = () => query('(hover: hover) and (pointer: fine)').matches;
export const smallScreen = () => query('(max-width: 48rem)').matches;

export const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const mapRange = (v, a, b, c = 0, d = 1) => lerp(c, d, clamp((v - a) / (b - a || 1)));
export const smoothstep = (t) => t * t * (3 - 2 * t);
/** Frame-rate independent smoothing factor. `rate` is roughly how many times per second the gap halves, times 1.44. */
export const damp = (rate, dt) => 1 - Math.exp(-rate * dt);

export const el = (target) => (typeof target === 'string' ? document.querySelector(target) : target);
export const all = (target, root = document) => (typeof target === 'string' ? [...root.querySelectorAll(target)] : target instanceof Element ? [target] : [...(target ?? [])]);

export const NOOP = Object.freeze({ destroy() {} });

/** Collects undo steps. Listeners, inline styles, attributes and nodes all go back on destroy(). */
/** One broken callback must not stop its neighbours. The error still reaches the console and error monitoring. */
export function guard(fn, ...args) {
  try {
    return fn(...args);
  } catch (error) {
    typeof reportError === 'function' ? reportError(error) : console.error(error);
    return undefined;
  }
}

/**
 * Shows `nodes` in place of a text node without taking it out of the page. React, Vue and Svelte keep pointers to their
 * text nodes, so these are emptied for a while, never replaced. If the framework writes new text meanwhile, that text stays.
 */
export function stashText(text, ...items) {
  const nodes = items.map((n) => (typeof n === 'string' ? document.createTextNode(n) : n));
  const value = text.data;
  text.data = '';
  text.after(...nodes);
  return () => {
    nodes.forEach((n) => n.remove());
    if (text.data === '') text.data = value;
  };
}

export function createScope() {
  const undo = [];
  let alive = true;
  const scope = {
    get alive() {
      return alive;
    },
    add(fn) {
      if (typeof fn === 'function') undo.push(fn);
      else if (fn?.destroy) undo.push(() => fn.destroy());
      return fn;
    },
    on(target, type, handler, options) {
      target.addEventListener(type, handler, options);
      undo.push(() => target.removeEventListener(type, handler, options));
    },
    style(node, styles) {
      for (const [property, value] of Object.entries(styles)) {
        const before = node.style.getPropertyValue(property);
        node.style.setProperty(property, value);
        undo.push(() => (before ? node.style.setProperty(property, before) : node.style.removeProperty(property)));
      }
    },
    attr(node, name, value) {
      const before = node.getAttribute(name);
      node.setAttribute(name, value);
      undo.push(() => (before === null ? node.removeAttribute(name) : node.setAttribute(name, before)));
    },
    append(node, parent) {
      parent.append(node);
      undo.push(() => node.remove());
      return node;
    },
    timeout(fn, ms) {
      const id = setTimeout(() => alive && fn(), ms);
      undo.push(() => clearTimeout(id));
      return id;
    },
    destroy() {
      if (!alive) return;
      alive = false;
      while (undo.length) guard(undo.pop());
    },
  };
  return scope;
}

// --- one frame loop --------------------------------------------------------------------------------------------

const frameJobs = new Set();
let frameId = 0;
let lastFrame = 0;
function runFrame(now) {
  const dt = Math.min(0.064, (now - (lastFrame || now)) / 1000 || 1 / 60);
  lastFrame = now;
  for (const job of [...frameJobs]) {
    let ok = false;
    guard(() => (job(now, dt), (ok = true)));
    if (!ok) frameJobs.delete(job); // it would fail again on every frame
  }
  frameId = frameJobs.size ? requestAnimationFrame(runFrame) : 0;
  if (!frameId) lastFrame = 0;
}

/** Runs fn(now, dt) every frame until the returned function is called. The loop stops when nobody needs it. */
export function onFrame(fn) {
  frameJobs.add(fn);
  if (!frameId) frameId = requestAnimationFrame(runFrame);
  return () => frameJobs.delete(fn);
}

/** How many jobs are running. Used by tests to prove that effects clean up. */
export const activeFrameJobs = () => frameJobs.size;

// --- one scroll listener ---------------------------------------------------------------------------------------

const trackers = new Set();
let queued = false;
let bound = false;
let settle = 0;
function schedule() {
  // A jump can carry a scene from above the window to below it without the observer ever seeing it. Once things are quiet, everyone is asked.
  clearTimeout(settle);
  settle = setTimeout(() => {
    const work = [...trackers].filter((t) => !t.near).map((t) => [t, t.read(innerHeight)]);
    for (const [t, p] of work) guard(() => t.push(p));
  }, 140);
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => {
    queued = false;
    const vh = innerHeight;
    // read everything first, then write, so effects never force layout on each other
    const work = [];
    for (const t of trackers) if (t.near) work.push([t, t.read(vh)]);
    for (const [t, p] of work) guard(() => t.push(p));
  });
}
function bindScroll() {
  if (bound === trackers.size > 0) return;
  bound = trackers.size > 0;
  const method = bound ? 'addEventListener' : 'removeEventListener';
  window[method]('scroll', schedule, { passive: true, capture: true });
  window[method]('resize', schedule, { passive: true });
}
export const activeTrackers = () => trackers.size;

const RANGES = {
  /** 0 as the element enters from below, 1 as it leaves above. */
  cover: (r, vh) => (vh - r.top) / (vh + r.height),
  /** 0 when its top meets the top of the viewport, 1 when its bottom meets the bottom. For sticky scenes. */
  pin: (r, vh) => -r.top / Math.max(1, r.height - vh),
  /** 0 as it enters from below, 1 when its top reaches the top. */
  enter: (r, vh) => (vh - r.top) / Math.max(1, Math.min(vh, r.height)),
  /** 0 when its top meets the top, 1 when it has left. For openings. */
  exit: (r) => -r.top / Math.max(1, r.height),
  /** 0 when its top passes 80% of the viewport, 1 when its bottom passes 45%. For reading. */
  read: (r, vh) => (vh * 0.8 - r.top) / Math.max(1, r.height + vh * 0.35),
};

/**
 * Calls update(progress 0-1) while `trigger` is near the viewport.
 * @param {{ range?: keyof typeof RANGES, smooth?: number }} options smooth: 0 for a direct link, 6-14 for a damped one
 */
export function trackProgress(trigger, update, { range = 'cover', smooth = 0 } = {}) {
  const measure = RANGES[range];
  if (!measure) throw new Error(`Unknown range "${range}".`);
  let current = null;
  let target = 0;
  let stop = null;
  const tracker = {
    near: true,
    read: (vh) => clamp(measure(trigger.getBoundingClientRect(), vh)),
    push(p) {
      target = p;
      if (current === null || !smooth) {
        if (current === p) return;
        current = p;
        update(p);
      } else if (!stop && Math.abs(target - current) > 0.0004) {
        stop = onFrame((_, dt) => {
          current = lerp(current, target, damp(smooth, dt));
          if (Math.abs(target - current) < 0.0004) {
            current = target;
            stop?.();
            stop = null;
          }
          update(current);
        });
      }
    },
  };
  const observer = new IntersectionObserver(([entry]) => {
    tracker.near = entry.isIntersecting;
    // one last push on the way out, so a fast scroll still lands on 0 or 1
    tracker.push(tracker.read(innerHeight));
  }, { rootMargin: '25% 0px' });
  const resize = new ResizeObserver(schedule);
  trackers.add(tracker);
  bindScroll();
  observer.observe(trigger);
  resize.observe(trigger);
  tracker.push(tracker.read(innerHeight));
  return {
    refresh: schedule,
    get progress() {
      return current ?? 0;
    },
    destroy() {
      stop?.();
      stop = null;
      observer.disconnect();
      resize.disconnect();
      trackers.delete(tracker);
      bindScroll();
    },
  };
}

/** A share of the element that fits on the screen, or something very tall would never count as visible. */
export const reachable = (node, amount) => Math.min(amount, 0.99, (innerHeight * 0.5) / Math.max(1, node.getBoundingClientRect().height));

/** Runs once when the element is properly in view. */
export function whenVisible(node, fn, { amount = 0.35, rootMargin = '0px 0px -8% 0px' } = {}) {
  const observer = new IntersectionObserver((entries) => {
    if (!entries.some((e) => e.isIntersecting)) return;
    observer.disconnect();
    fn();
  }, { threshold: reachable(node, amount), rootMargin });
  observer.observe(node);
  return () => observer.disconnect();
}

/** Calls fn(true|false) as the element enters and leaves the viewport. */
export function whileVisible(node, fn) {
  const observer = new IntersectionObserver(([e]) => fn(e.isIntersecting));
  observer.observe(node);
  return () => observer.disconnect();
}

/** Motion tokens from CSS, so every effect speaks with the project's own personality. */
export function motionTokens(node = document.documentElement) {
  const css = getComputedStyle(node);
  const value = (name, fallback) => css.getPropertyValue(name).trim() || fallback;
  const time = (name, fallback) => {
    const v = value(name, '');
    return v ? parseFloat(v) * (v.endsWith('ms') ? 1 : 1000) : fallback;
  };
  return {
    enter: value('--ease-enter', 'cubic-bezier(0.2, 0.7, 0.1, 1)'),
    move: value('--ease-move', 'cubic-bezier(0.6, 0, 0.2, 1)'),
    exit: value('--ease-exit', 'cubic-bezier(0.4, 0, 1, 1)'),
    quick: time('--time-quick', 160),
    base: time('--time-base', 420),
    slow: time('--time-slow', 900),
    stagger: time('--stagger', 60),
  };
}

/** Web Animations with sane defaults. Keeps nothing alive afterwards: the element's own styles are the end state. */
export function animate(node, keyframes, options = {}) {
  return node.animate(keyframes, { duration: 420, easing: 'ease-out', fill: 'backwards', ...options });
}

/** Wraps an effect so it switches off and on when the visitor changes their motion preference. */
export function respectMotion(create) {
  const media = query('(prefers-reduced-motion: reduce)');
  let effect = media.matches ? null : create();
  const change = () => {
    effect?.destroy();
    effect = media.matches ? null : create();
  };
  media.addEventListener('change', change);
  return {
    destroy() {
      media.removeEventListener('change', change);
      effect?.destroy();
      effect = null;
    },
  };
}
