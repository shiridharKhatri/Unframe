import { NOOP, all, animate, clamp, createScope, damp, el, finePointer, lerp, motionTokens, onFrame, reducedMotion, trackProgress, whenVisible } from './core.js';

const SIDES = { left: 'inset(0 100% 0 0)', right: 'inset(0 0 0 100%)', top: 'inset(0 0 100% 0)', bottom: 'inset(100% 0 0 0)', centre: 'inset(50% 0 50% 0)' };

/** clip-open. The frame opens along one side while the picture settles inside it. */
export function clipReveal(target, { from = 'bottom', settle = 1.08, duration } = {}) {
  const frame = el(target);
  if (!frame || reducedMotion()) return NOOP;
  const scope = createScope();
  const t = motionTokens(frame);
  const picture = frame.matches('img, video') ? null : frame.querySelector('img, video');
  const running = [];
  scope.add(() => running.forEach((a) => a.cancel()));
  const time = duration ?? t.slow;
  scope.add(
    whenVisible(frame, () => {
      running.push(animate(frame, [{ clipPath: SIDES[from] }, { clipPath: 'inset(0)' }], { duration: time, easing: t.enter }));
      if (picture && settle !== 1) running.push(animate(picture, [{ transform: `scale(${settle})` }, { transform: 'none' }], { duration: time * 1.25, easing: t.enter }));
    }, { amount: 0.15 }),
  );
  return scope;
}

/** single-light-change. A second exposure fades in over the first and stays. */
export function crossExposure(target, { duration = 1800 } = {}) {
  const top = el(target);
  if (!top || reducedMotion()) return NOOP;
  const scope = createScope();
  scope.add(whenVisible(top, () => {
    const a = animate(top, [{ opacity: 0 }, { opacity: 1 }], { duration, easing: 'linear' });
    scope.add(() => a.cancel());
  }, { amount: 0.4 }));
  return scope;
}

/** sliced-arrival. Strips of the same decoded image slide into register, then the original takes over. */
export function sliceReveal(target, { slices = 5, axis = 'x', offset = 60 } = {}) {
  const img = el(target);
  if (!img || reducedMotion()) return NOOP;
  const scope = createScope();
  const t = motionTokens(img);
  const count = innerWidth < 768 ? Math.min(3, slices) : slices;
  scope.add(
    whenVisible(img, async () => {
      await img.decode?.().catch(() => {});
      if (!scope.alive) return;
      const parent = img.parentElement;
      if (getComputedStyle(parent).position === 'static') scope.style(parent, { position: 'relative' });
      const holder = document.createElement('div');
      holder.setAttribute('aria-hidden', 'true');
      holder.style.cssText = `position:absolute;left:${img.offsetLeft}px;top:${img.offsetTop}px;width:${img.offsetWidth}px;height:${img.offsetHeight}px;overflow:hidden;pointer-events:none`;
      const runs = Array.from({ length: count }, (_, i) => {
        const strip = document.createElement('img');
        strip.src = img.currentSrc || img.src;
        strip.alt = '';
        const [a, b] = [(i / count) * 100, 100 - ((i + 1) / count) * 100];
        const css = getComputedStyle(img);
        strip.style.cssText = `position:absolute;inset:0;width:100%;height:100%;max-width:none;object-fit:${css.objectFit};object-position:${css.objectPosition};clip-path:${axis === 'x' ? `inset(0 ${b}% 0 ${a}%)` : `inset(${a}% 0 ${b}% 0)`}`;
        holder.append(strip);
        const away = (i % 2 ? 1 : -1) * offset;
        return animate(strip, [{ transform: axis === 'x' ? `translateY(${away}px)` : `translateX(${away}px)`, opacity: 0 }, { opacity: 1, offset: 0.5 }, { transform: 'none', opacity: 1 }], { duration: t.slow, easing: t.move, delay: i * t.stagger });
      });
      parent.append(holder);
      const hide = img.animate([{ opacity: 0 }, { opacity: 0 }], { duration: t.slow + count * t.stagger });
      scope.add(() => (holder.remove(), hide.cancel()));
      Promise.allSettled(runs.map((r) => r.finished)).then(() => (holder.remove(), hide.cancel()));
    }, { amount: 0.25 }),
  );
  return scope;
}

/** pixel-resolve-reveal. Draws the image at falling block sizes on a small canvas, then removes the canvas. */
export function pixelResolve(target, { steps = [32, 18, 10, 6, 3], hold = 110 } = {}) {
  const img = el(target);
  if (!img || reducedMotion()) return NOOP;
  const scope = createScope();
  scope.add(
    whenVisible(img, async () => {
      await img.decode?.().catch(() => {});
      if (!scope.alive || !img.naturalWidth) return;
      const parent = img.parentElement;
      if (getComputedStyle(parent).position === 'static') scope.style(parent, { position: 'relative' });
      const canvas = document.createElement('canvas');
      canvas.setAttribute('aria-hidden', 'true');
      canvas.style.cssText = `position:absolute;left:${img.offsetLeft}px;top:${img.offsetTop}px;width:${img.offsetWidth}px;height:${img.offsetHeight}px;image-rendering:pixelated;pointer-events:none`;
      parent.append(canvas);
      scope.add(() => canvas.remove());
      const pen = canvas.getContext('2d');
      const [w, h] = [img.offsetWidth, img.offsetHeight];
      const cover = Math.max(w / img.naturalWidth, h / img.naturalHeight);
      const [sw, sh] = [w / cover, h / cover];
      let i = 0;
      const draw = () => {
        if (!scope.alive) return;
        if (i >= steps.length) return canvas.remove();
        const size = steps[i++];
        canvas.width = Math.max(1, Math.round(w / size));
        canvas.height = Math.max(1, Math.round(h / size));
        pen.drawImage(img, (img.naturalWidth - sw) / 2, (img.naturalHeight - sh) / 2, sw, sh, 0, 0, canvas.width, canvas.height);
        scope.timeout(draw, hold);
      };
      draw();
    }, { amount: 0.3 }),
  );
  return scope;
}

/** pointer-tilt. Up to `max` degrees toward the pointer; returns on leave. */
export function tilt(target, { max = 8, perspective = 900 } = {}) {
  const node = el(target);
  if (!node || reducedMotion() || !finePointer()) return NOOP;
  const scope = createScope();
  let rect = null;
  const goal = { x: 0, y: 0 };
  const now = { x: 0, y: 0 };
  let stop = null;
  const wake = () => {
    stop ??= onFrame((_, dt) => {
      const k = damp(10, dt);
      now.x = lerp(now.x, goal.x, k);
      now.y = lerp(now.y, goal.y, k);
      node.style.setProperty('transform', `perspective(${perspective}px) rotateX(${now.y.toFixed(2)}deg) rotateY(${now.x.toFixed(2)}deg)`);
      if (Math.abs(now.x - goal.x) + Math.abs(now.y - goal.y) < 0.02) {
        if (!goal.x && !goal.y) node.style.removeProperty('transform');
        stop();
        stop = null;
      }
    });
  };
  scope.style(node, { transform: 'none' });
  scope.add(() => stop?.());
  scope.on(node, 'pointerenter', () => (rect = node.getBoundingClientRect()));
  scope.on(node, 'pointermove', (e) => {
    rect ??= node.getBoundingClientRect();
    goal.x = (clamp((e.clientX - rect.left) / rect.width) - 0.5) * 2 * max;
    goal.y = -(clamp((e.clientY - rect.top) / rect.height) - 0.5) * 2 * max;
    wake();
  });
  scope.on(node, 'pointerleave', () => {
    goal.x = goal.y = 0;
    wake();
  });
  return scope;
}

/** follow-preview. One shared picture follows the pointer over a list; items name it with data-preview. */
export function hoverPreview(list, { item = '[data-preview]', width = 320, ratio = 4 / 3 } = {}) {
  const root = el(list);
  if (!root || !finePointer()) return NOOP;
  const scope = createScope();
  const still = reducedMotion();
  const frame = document.createElement('div');
  frame.setAttribute('aria-hidden', 'true');
  frame.style.cssText = `position:fixed;left:0;top:0;width:${width}px;aspect-ratio:${ratio};overflow:hidden;pointer-events:none;z-index:20;visibility:hidden`;
  const [a, b] = [new Image(), new Image()];
  for (const i of [a, b]) {
    i.alt = '';
    i.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover';
    frame.append(i);
  }
  scope.append(frame, document.body);
  let front = a;
  const pos = { x: 0, y: 0 };
  const goal = { x: 0, y: 0 };
  let stop = null;
  const place = () => (frame.style.transform = `translate(${pos.x.toFixed(1)}px, ${pos.y.toFixed(1)}px)`);
  const wake = () => {
    if (still) {
      Object.assign(pos, goal);
      return place();
    }
    stop ??= onFrame((_, dt) => {
      const k = damp(11, dt);
      pos.x = lerp(pos.x, goal.x, k);
      pos.y = lerp(pos.y, goal.y, k);
      place();
      if (Math.abs(pos.x - goal.x) + Math.abs(pos.y - goal.y) < 0.2) {
        stop();
        stop = null;
      }
    });
  };
  scope.add(() => stop?.());
  const aim = (x, y) => {
    const h = width / ratio;
    goal.x = clamp(x + 24, 12, innerWidth - width - 12);
    goal.y = clamp(y - h / 2, 12, innerHeight - h - 12);
  };
  const show = (source, x, y) => {
    const next = front === a ? b : a;
    next.src = source;
    next.style.zIndex = '1';
    front.style.zIndex = '0';
    if (!still) animate(next, [{ clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0)' }], { duration: 320, easing: motionTokens(root).enter });
    front = next;
    aim(x, y);
    if (frame.style.visibility === 'hidden') {
      Object.assign(pos, goal);
      place();
      frame.style.visibility = 'visible';
    }
    wake();
  };
  const hide = () => (frame.style.visibility = 'hidden');
  for (const link of all(item, root)) {
    scope.on(link, 'pointerenter', (e) => show(link.dataset.preview, e.clientX, e.clientY));
    scope.on(link, 'focusin', () => {
      const r = link.getBoundingClientRect();
      show(link.dataset.preview, r.right - width - 60, r.top + r.height / 2);
    });
    scope.on(link, 'focusout', hide);
  }
  scope.on(root, 'pointermove', (e) => (aim(e.clientX, e.clientY), wake()));
  scope.on(root, 'pointerleave', hide);
  return scope;
}

/** image-trail. A fixed pool of frames dropped along the pointer's path. */
export function imageTrail(target, sources, { gap = 90, size = 180, life = 800 } = {}) {
  const stage = el(target);
  if (!stage || !sources?.length || reducedMotion()) return NOOP;
  const scope = createScope();
  if (getComputedStyle(stage).position === 'static') scope.style(stage, { position: 'relative' });
  const pool = Array.from({ length: Math.min(8, Math.max(4, sources.length)) }, (_, i) => {
    const img = new Image();
    img.src = sources[i % sources.length];
    img.alt = '';
    img.setAttribute('aria-hidden', 'true');
    img.style.cssText = `position:absolute;left:0;top:0;width:${size}px;height:auto;opacity:0;pointer-events:none`;
    return scope.append(img, stage);
  });
  let last = null;
  let index = 0;
  const drop = (x, y, dx = 0) => {
    const img = pool[index++ % pool.length];
    img.style.zIndex = String(index % 1000);
    const at = `translate(${x - size / 2}px, ${y - size * 0.4}px)`;
    img.getAnimations().forEach((a) => a.cancel());
    animate(img, [{ opacity: 1, transform: `${at} scale(0.82)` }, { opacity: 1, transform: `${at} translateX(${clamp(dx, -40, 40)}px) scale(1)`, offset: 0.35 }, { opacity: 0, transform: `${at} translateX(${clamp(dx, -40, 40)}px) translateY(24px)` }], { duration: life, easing: 'cubic-bezier(0.2,0.7,0.2,1)' });
  };
  const local = (e) => {
    const r = stage.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  };
  if (finePointer()) {
    scope.on(stage, 'pointermove', (e) => {
      const [x, y] = local(e);
      if (last && Math.hypot(x - last[0], y - last[1]) < gap) return;
      drop(x, y, last ? (x - last[0]) * 0.4 : 0);
      last = [x, y];
    });
  } else scope.on(stage, 'click', (e) => drop(...local(e)));
  return scope;
}

/** compare-seam. A native range input drives the seam, so keyboard and touch work without extra code. */
export function compare(target, { input = 'input[type="range"]', top = '[data-top]' } = {}) {
  const root = el(target);
  if (!root) return NOOP;
  const scope = createScope();
  const range = root.querySelector(input);
  const upper = root.querySelector(top);
  if (!range || !upper) throw new Error('compare needs a range input and an element marked data-top.');
  const update = () => {
    const [min, max] = [Number(range.min || 0), Number(range.max || 100)]; // the browser's own defaults
    const v = ((range.value - min) / (max - min || 1)) * 100;
    upper.style.clipPath = `inset(0 ${100 - v}% 0 0)`;
    root.style.setProperty('--seam', `${v}%`);
  };
  scope.style(upper, { 'clip-path': 'none' });
  scope.style(root, { '--seam': '50%' });
  scope.on(range, 'input', update);
  update();
  return scope;
}

/** panel-accordion. Tracks trade width; the open panel is a real button state. */
export function expandPanels(target, { panel = '[data-panel]', open = 0, ratio = 5 } = {}) {
  const root = el(target);
  const panels = all(panel, root ?? document);
  if (!root || panels.length < 2) return NOOP;
  const scope = createScope();
  let active = -1;
  const apply = () => {
    const vertical = innerWidth < 768;
    const tracks = panels.map((_, i) => (i === active ? `minmax(0, ${ratio}fr)` : 'minmax(0, 1fr)')).join(' ');
    root.style.setProperty(vertical ? 'grid-template-rows' : 'grid-template-columns', tracks);
    root.style.setProperty(vertical ? 'grid-template-columns' : 'grid-template-rows', 'minmax(0, 1fr)');
  };
  const select = (i) => {
    if (i === active) return;
    active = i;
    panels.forEach((p, k) => {
      p.toggleAttribute('data-open', k === i);
      p.querySelector('button')?.setAttribute('aria-expanded', String(k === i));
    });
    apply();
  };
  const t = motionTokens(root);
  scope.style(root, { display: 'grid', 'grid-template-columns': '', 'grid-template-rows': '', transition: reducedMotion() ? 'none' : `grid-template-columns ${t.base * 1.3}ms ${t.move}, grid-template-rows ${t.base * 1.3}ms ${t.move}` });
  scope.add(() => panels.forEach((p) => p.removeAttribute('data-open')));
  panels.forEach((p, i) => {
    scope.on(p, 'click', () => select(i));
    scope.on(p, 'focusin', () => select(i));
  });
  scope.on(window, 'resize', apply, { passive: true });
  select(open);
  return { select, destroy: scope.destroy };
}

/** frame-sequence. Draws the nearest loaded frame. Loads coarse to fine, so scrubbing works before everything has arrived. */
export function imageSequence(target, { frames, trigger, fit = 'cover', range = 'pin', key = Math.floor((frames?.length ?? 1) / 2) } = {}) {
  const canvas = el(target);
  if (!canvas || !frames?.length) return NOOP;
  const scope = createScope();
  const pen = canvas.getContext('2d');
  const step = innerWidth < 768 ? 2 : 1;
  const list = frames.filter((_, i) => i % step === 0);
  const loaded = new Array(list.length).fill(null);
  let wanted = 0;
  let drawn = -1;
  const draw = (force) => {
    let i = wanted;
    for (let d = 0; d < list.length && !loaded[i]; d++) i = loaded[wanted - d] ? wanted - d : loaded[wanted + d] ? wanted + d : wanted;
    const image = loaded[i];
    if (!image || (i === drawn && !force)) return;
    drawn = i;
    const s = Math[fit === 'cover' ? 'max' : 'min'](canvas.width / image.width, canvas.height / image.height);
    pen.clearRect(0, 0, canvas.width, canvas.height);
    pen.drawImage(image, (canvas.width - image.width * s) / 2, (canvas.height - image.height * s) / 2, image.width * s, image.height * s);
  };
  const size = () => {
    const ratio = Math.min(2, devicePixelRatio || 1);
    canvas.width = Math.round(canvas.clientWidth * ratio);
    canvas.height = Math.round(canvas.clientHeight * ratio);
    draw(true);
  };
  const observer = new ResizeObserver(size);
  observer.observe(canvas);
  scope.add(() => observer.disconnect());
  const load = async (i) => {
    if (!scope.alive || loaded[i]) return;
    try {
      const response = await fetch(list[i]);
      if (!response.ok) return;
      const bitmap = await createImageBitmap(await response.blob());
      if (!scope.alive) return bitmap.close();
      loaded[i] = bitmap;
      draw(i === wanted);
    } catch {
      // a missing frame is covered by its neighbour
    }
  };
  scope.add(() => loaded.forEach((b) => b?.close()));
  if (reducedMotion()) {
    wanted = Math.floor(key / step);
    load(wanted);
    return scope;
  }
  (async () => {
    for (const stride of [16, 8, 4, 2, 1]) {
      for (let i = 0; i < list.length && scope.alive; i += stride * 4) await Promise.all([0, 1, 2, 3].map((k) => i + k * stride).filter((n) => n < list.length).map(load));
    }
  })();
  scope.add(trackProgress(el(trigger) ?? canvas.closest('[data-uf-scene]') ?? canvas, (p) => {
    wanted = Math.round(p * (list.length - 1));
    draw();
  }, { range }));
  return scope;
}

/** brush-uncover. Strokes erase the cover image. `reveal()` clears it for people who cannot or do not want to draw. */
export function brushReveal(target, { cover, radius = 46, onReveal } = {}) {
  const stage = el(target);
  if (!stage || !cover) return NOOP;
  const scope = createScope();
  if (getComputedStyle(stage).position === 'static') scope.style(stage, { position: 'relative' });
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;touch-action:pan-y;cursor:crosshair';
  scope.append(canvas, stage);
  const pen = canvas.getContext('2d');
  const image = new Image();
  image.src = cover;
  let last = null;
  const paint = () => {
    const ratio = Math.min(1.5, devicePixelRatio || 1);
    canvas.width = stage.clientWidth * ratio;
    canvas.height = stage.clientHeight * ratio;
    pen.globalCompositeOperation = 'source-over';
    const s = Math.max(canvas.width / image.naturalWidth, canvas.height / image.naturalHeight);
    pen.drawImage(image, (canvas.width - image.naturalWidth * s) / 2, (canvas.height - image.naturalHeight * s) / 2, image.naturalWidth * s, image.naturalHeight * s);
    pen.globalCompositeOperation = 'destination-out';
    pen.lineCap = pen.lineJoin = 'round';
    pen.lineWidth = radius * 2 * ratio;
  };
  image.decode().then(() => scope.alive && paint()).catch(() => canvas.remove());
  const point = (e) => {
    const r = canvas.getBoundingClientRect();
    return [((e.clientX - r.left) / r.width) * canvas.width, ((e.clientY - r.top) / r.height) * canvas.height];
  };
  const stroke = (e) => {
    const p = point(e);
    pen.beginPath();
    pen.moveTo(...(last ?? p));
    pen.lineTo(p[0] + 0.01, p[1]);
    pen.stroke();
    last = p;
  };
  scope.on(canvas, 'pointerdown', (e) => {
    canvas.setPointerCapture(e.pointerId);
    last = null;
    stroke(e);
  });
  scope.on(canvas, 'pointermove', (e) => e.buttons && stroke(e));
  const reveal = () => {
    const done = () => (canvas.remove(), onReveal?.());
    if (reducedMotion()) done();
    else animate(canvas, [{ opacity: 1 }, { opacity: 0 }], { duration: 400, fill: 'forwards' }).finished.then(done, () => {});
  };
  return { reveal, reset: () => (canvas.isConnected || stage.append(canvas), canvas.getAnimations().forEach((a) => a.cancel()), paint()), destroy: scope.destroy };
}

/** lens-swap. A circle of the second picture follows the pointer; `toggle()` shows all of it. */
export function lens(target, { inner = '[data-inner]', radius = 110 } = {}) {
  const root = el(target);
  const layer = root?.querySelector(inner);
  if (!layer) return NOOP;
  const scope = createScope();
  let open = false;
  let r = 0;
  let goalR = 0;
  const pos = [50, 50];
  let stop = null;
  const paint = () => (layer.style.clipPath = `circle(${r.toFixed(1)}px at ${pos[0].toFixed(1)}px ${pos[1].toFixed(1)}px)`);
  const wake = () => {
    if (reducedMotion()) {
      r = goalR;
      return paint();
    }
    stop ??= onFrame((_, dt) => {
      r = lerp(r, goalR, damp(12, dt));
      paint();
      if (Math.abs(r - goalR) < 0.4) {
        r = goalR;
        paint();
        stop();
        stop = null;
      }
    });
  };
  scope.style(layer, { 'clip-path': 'circle(0px at 50% 50%)' });
  scope.add(() => stop?.());
  scope.on(root, 'pointermove', (e) => {
    if (open) return;
    const b = root.getBoundingClientRect();
    pos[0] = e.clientX - b.left;
    pos[1] = e.clientY - b.top;
    goalR = radius;
    wake();
    paint();
  });
  scope.on(root, 'pointerleave', () => {
    if (open) return;
    goalR = 0;
    wake();
  });
  return {
    toggle(state = !open) {
      open = state;
      goalR = open ? Math.hypot(root.clientWidth, root.clientHeight) : 0;
      wake();
      return open;
    },
    destroy: scope.destroy,
  };
}
