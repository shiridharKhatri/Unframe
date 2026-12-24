import { all, animate, createScope, el, motionTokens, reducedMotion } from './core.js';

const supported = () => typeof document !== 'undefined' && typeof document.startViewTransition === 'function';

async function run(update, style, names = []) {
  if (reducedMotion() || !supported()) {
    await update();
    return false;
  }
  const sheet = document.createElement('style');
  sheet.textContent = style;
  document.head.append(sheet);
  try {
    const t = document.startViewTransition(update);
    await t.finished;
    return true;
  } finally {
    sheet.remove();
    for (const n of names) n?.style.removeProperty('view-transition-name');
  }
}

/**
 * shared-frame-move, contact-zoom, zoom-into-item. The picked element becomes the matching element in the new view.
 * `update` changes the DOM (it may be async). `to` returns the arriving element once the DOM has changed.
 */
export async function sharedElement(from, update, { to, name = 'uf-shared', duration } = {}) {
  const start = el(from);
  const t = motionTokens();
  if (start && supported()) start.style.viewTransitionName = name;
  let end = null;
  return run(
    async () => {
      if (start) start.style.removeProperty('view-transition-name');
      await update();
      end = typeof to === 'function' ? to() : el(to);
      if (end && supported() && !reducedMotion()) end.style.viewTransitionName = name;
    },
    `::view-transition-group(${name}){animation-duration:${duration ?? t.slow * 0.6}ms;animation-timing-function:${t.move};z-index:2}
     ::view-transition-old(${name}),::view-transition-new(${name}){height:100%;width:100%;object-fit:cover;overflow:clip}
     ::view-transition-old(root),::view-transition-new(root){animation-duration:${t.base * 0.6}ms}`,
    [start, { style: { removeProperty: (p) => end?.style.removeProperty(p) } }],
  );
}

/** iris-open. The new view opens as a circle from a point, usually the thing that was clicked. */
export function iris(update, { x = innerWidth / 2, y = innerHeight / 2, duration } = {}) {
  const t = motionTokens();
  const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  return run(
    update,
    `::view-transition-old(root){animation:none;z-index:0}::view-transition-new(root){animation:uf-iris ${duration ?? t.slow * 0.7}ms ${t.move};z-index:1}
     ::view-transition-old(root),::view-transition-new(root){mix-blend-mode:normal}
     @keyframes uf-iris{from{clip-path:circle(0 at ${x}px ${y}px)}to{clip-path:circle(${r}px at ${x}px ${y}px)}}`,
  );
}

/** directional-pages. Forward moves left, back moves right. */
export function directional(update, { direction = 1, distance = 12, duration } = {}) {
  const t = motionTokens();
  const time = duration ?? t.base;
  return run(
    update,
    `::view-transition-old(root){animation:uf-out ${time * 0.7}ms ${t.exit} both}::view-transition-new(root){animation:uf-in ${time}ms ${t.enter} both}
     @keyframes uf-out{to{transform:translateX(${-direction * distance}%);opacity:0}}
     @keyframes uf-in{from{transform:translateX(${direction * distance}%);opacity:0}}`,
  );
}

/** curtain-pass. A coloured sheet covers the view, the view changes behind it, the sheet leaves on the other side. */
export async function curtain(update, { colour = 'var(--accent)', from = 'bottom', duration } = {}) {
  if (reducedMotion()) return void (await update());
  const t = motionTokens();
  const sheet = document.createElement('div');
  const time = duration ?? t.base * 1.1;
  const [enter, leave] = { bottom: ['inset(100% 0 0 0)', 'inset(0 0 100% 0)'], left: ['inset(0 100% 0 0)', 'inset(0 0 0 100%)'], right: ['inset(0 0 0 100%)', 'inset(0 100% 0 0)'], top: ['inset(0 0 100% 0)', 'inset(100% 0 0 0)'] }[from];
  sheet.setAttribute('aria-hidden', 'true');
  sheet.style.cssText = `position:fixed;inset:0;z-index:90;background:${colour};clip-path:${enter}`;
  document.body.append(sheet);
  try {
    await sheet.animate([{ clipPath: enter }, { clipPath: 'inset(0)' }], { duration: time, easing: t.move, fill: 'forwards' }).finished;
    await update();
    await sheet.animate([{ clipPath: 'inset(0)' }, { clipPath: leave }], { duration: time, easing: t.move, fill: 'forwards' }).finished;
  } finally {
    sheet.remove(); // also when update() throws: the visitor must never be left behind a curtain
  }
}

/** layout-morph, row-complete. Measures, changes, then animates each item from where it was. Items keep identity through data-key. */
export function flip(items, change, { key = (n) => n.dataset.key ?? n, duration, stagger = 0, resize = false } = {}) {
  const list = () => (typeof items === 'function' ? all(items()) : all(items));
  const read = (nodes) => new Map(nodes.map((n) => [key(n), n.getBoundingClientRect()]));
  const before = read(list());
  const scope = createScope();
  const play = () => {
    if (reducedMotion() || !scope.alive) return Promise.resolve();
    const t = motionTokens();
    const time = duration ?? t.base * 0.8;
    const runs = [];
    const nodes = list();
    const after = nodes.map((n) => [n, n.getBoundingClientRect()]);
    let moved = 0;
    for (const [n, b] of after) {
      const a = before.get(key(n));
      if (!a) {
        runs.push(animate(n, [{ opacity: 0, transform: 'scale(0.98)' }, { opacity: 1, transform: 'none' }], { duration: time, easing: t.enter }));
        continue;
      }
      const [dx, dy] = [a.left - b.left, a.top - b.top];
      const sx = resize ? a.width / (b.width || 1) : 1;
      const sy = resize ? a.height / (b.height || 1) : 1;
      if (Math.abs(dx) + Math.abs(dy) < 0.5 && sx === 1 && sy === 1) continue;
      runs.push(animate(n, [{ transformOrigin: '0 0', transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})` }, { transformOrigin: '0 0', transform: 'none' }], { duration: time, easing: t.move, delay: Math.min(moved++, 10) * stagger }));
    }
    scope.add(() => runs.forEach((r) => r.cancel()));
    return Promise.allSettled(runs.map((r) => r.finished));
  };
  const result = change();
  const finished = result?.then ? result.then(play) : play();
  return { finished, destroy: scope.destroy };
}
