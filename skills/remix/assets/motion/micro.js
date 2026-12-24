import { NOOP, all, animate, clamp, createScope, damp, el, finePointer, lerp, motionTokens, onFrame, reducedMotion, stashText, whenVisible } from './core.js';

/** magnetic-target. The control leans toward a nearby pointer. Its hit area never moves away from the pointer. */
export function magnetic(target, { pull = 0.28, reach = 60, inner } = {}) {
  const node = el(target);
  if (!node || reducedMotion() || !finePointer()) return NOOP;
  const scope = createScope();
  const label = inner ? node.querySelector(inner) : null;
  const goal = [0, 0];
  const now = [0, 0];
  let rect = null;
  let stop = null;
  scope.style(node, { translate: 'none' });
  if (label) scope.style(label, { translate: 'none' });
  const wake = () => {
    stop ??= onFrame((_, dt) => {
      const k = damp(12, dt);
      now[0] = lerp(now[0], goal[0], k);
      now[1] = lerp(now[1], goal[1], k);
      node.style.translate = `${now[0].toFixed(2)}px ${now[1].toFixed(2)}px`;
      if (label) label.style.translate = `${(now[0] * 0.4).toFixed(2)}px ${(now[1] * 0.4).toFixed(2)}px`;
      if (Math.abs(goal[0] - now[0]) + Math.abs(goal[1] - now[1]) < 0.05) {
        stop();
        stop = null;
      }
    });
  };
  scope.add(() => stop?.());
  const measure = () => {
    const r = node.getBoundingClientRect();
    rect = { x: r.left - now[0] + r.width / 2 + scrollX, y: r.top - now[1] + r.height / 2 + scrollY, w: r.width / 2, h: r.height / 2 };
  };
  scope.on(window, 'resize', () => (rect = null), { passive: true });
  scope.on(document, 'pointermove', (e) => {
    if (!rect) measure();
    const dx = e.pageX - rect.x;
    const dy = e.pageY - rect.y;
    const inside = Math.abs(dx) < rect.w + reach && Math.abs(dy) < rect.h + reach;
    if (!inside && !goal[0] && !goal[1]) {
      rect = null; // measured again next time, so layout changes are picked up
      return;
    }
    goal[0] = inside ? dx * pull : 0;
    goal[1] = inside ? dy * pull : 0;
    wake();
  }, { passive: true });
  return scope;
}

/** directional-fill, direction-hover-image. The fill enters from the side the pointer came from and leaves the way it goes. */
export function directionalFill(target, { fill = '[data-fill]' } = {}) {
  const node = el(target);
  const layer = node?.querySelector(fill);
  if (!layer) return NOOP;
  const scope = createScope();
  const t = motionTokens(node);
  const still = reducedMotion();
  const outside = { top: 'inset(0 0 100% 0)', right: 'inset(0 0 0 100%)', bottom: 'inset(100% 0 0 0)', left: 'inset(0 100% 0 0)' };
  const side = (e) => {
    const r = node.getBoundingClientRect();
    const x = (e.clientX - r.left - r.width / 2) / r.width;
    const y = (e.clientY - r.top - r.height / 2) / r.height;
    return Math.abs(x) > Math.abs(y) ? (x > 0 ? 'right' : 'left') : y > 0 ? 'bottom' : 'top';
  };
  let shape = outside.bottom;
  scope.style(layer, { 'clip-path': shape });
  const move = (to, from = getComputedStyle(layer).clipPath) => {
    layer.getAnimations().forEach((a) => a.cancel());
    layer.style.clipPath = to;
    shape = to;
    if (!still) animate(layer, [{ clipPath: from }, { clipPath: to }], { duration: Math.min(320, t.base), easing: t.enter });
  };
  const resting = () => shape !== 'inset(0)' && !layer.getAnimations().length;
  scope.on(node, 'pointerenter', (e) => e.pointerType !== 'touch' && move('inset(0)', resting() ? outside[side(e)] : undefined));
  scope.on(node, 'pointerleave', (e) => e.pointerType !== 'touch' && !node.matches(':focus-visible') && move(outside[side(e)]));
  scope.on(node, 'focus', () => node.matches(':focus-visible') && move('inset(0)', outside.left));
  scope.on(node, 'blur', () => move(outside.right));
  return scope;
}

/** moving-indicator. One marker slides between items. It follows [aria-current] or [aria-selected="true"], and previews hover and focus. */
export function movingIndicator(target, { item = 'a, button', marker = '[data-marker]', axis = 'x', preview = true } = {}) {
  const root = el(target);
  const bar = root?.querySelector(marker);
  if (!bar) return NOOP;
  const scope = createScope();
  const t = motionTokens(root);
  if (getComputedStyle(root).position === 'static') scope.style(root, { position: 'relative' });
  scope.style(bar, { position: 'absolute', left: '0', top: '0', 'transform-origin': '0 0', 'pointer-events': 'none', translate: '0 0', width: '0px', transition: 'none' });
  const items = () => all(item, root).filter((i) => !bar.contains(i));
  const current = () => items().find((i) => (i.getAttribute('aria-current') && i.getAttribute('aria-current') !== 'false') || i.getAttribute('aria-selected') === 'true' || i.getAttribute('aria-pressed') === 'true');
  let placed = false;
  const to = (node) => {
    if (!node) return bar.style.setProperty('opacity', '0');
    const a = root.getBoundingClientRect();
    const b = node.getBoundingClientRect();
    bar.style.opacity = '';
    bar.style.transition = placed && !reducedMotion() ? `translate ${t.base * 0.7}ms ${t.move}, width ${t.base * 0.7}ms ${t.move}, height ${t.base * 0.7}ms ${t.move}` : 'none';
    bar.style.translate = `${b.left - a.left - root.clientLeft + root.scrollLeft}px ${axis === 'x' ? b.top - a.top - root.clientTop + (b.height - (bar.dataset.marker === 'line' ? bar.offsetHeight : b.height)) : b.top - a.top - root.clientTop}px`;
    bar.style.width = `${b.width}px`;
    if (bar.dataset.marker !== 'line') bar.style.height = `${b.height}px`;
    placed = true;
  };
  const home = () => to(current());
  if (bar.dataset.marker !== 'line') scope.style(bar, { height: '0px' });
  const watch = new MutationObserver(home);
  watch.observe(root, { subtree: true, attributes: true, attributeFilter: ['aria-current', 'aria-selected', 'aria-pressed'] });
  const size = new ResizeObserver(() => {
    placed = false; // no sliding while the window is being resized
    home();
  });
  size.observe(root);
  for (const i of items()) size.observe(i); // a late web font changes the items, not the list
  scope.add(() => (watch.disconnect(), size.disconnect()));
  if (preview) {
    for (const i of items()) {
      scope.on(i, 'pointerenter', (e) => e.pointerType !== 'touch' && to(i));
      scope.on(i, 'focus', () => i.matches(':focus-visible') && to(i));
    }
    scope.on(root, 'pointerleave', home);
    scope.on(root, 'focusout', (e) => root.contains(e.relatedTarget) || home());
  }
  home();
  return { update: home, destroy: scope.destroy };
}

/** press-sink. Responds to pointer, Enter and Space in the same way. */
export function pressFeedback(target, { scale = 0.97, travel = 1 } = {}) {
  const node = el(target);
  if (!node || reducedMotion()) return NOOP;
  const scope = createScope();
  const t = motionTokens(node);
  let held = null;
  const pose = `translateY(${travel}px) scale(${scale})`;
  const down = () => {
    if (held || node.disabled) return;
    held = node.animate([{ transform: 'none' }, { transform: pose }], { duration: 90, easing: 'ease-out', fill: 'forwards' });
  };
  const up = () => {
    if (!held) return;
    held.cancel();
    held = null;
    animate(node, [{ transform: pose }, { transform: 'none' }], { duration: t.quick * 1.6, easing: t.enter });
  };
  scope.on(node, 'pointerdown', down);
  for (const type of ['pointerup', 'pointercancel', 'pointerleave', 'blur', 'keyup']) scope.on(node, type, up);
  scope.on(node, 'keydown', (e) => (e.key === 'Enter' || e.key === ' ') && down());
  scope.add(() => held?.cancel());
  return scope;
}

/**
 * The words of a button, ready to be exchanged. Icons and markup around them are left alone.
 * A button without words gets a hidden place for announcements.
 */
function wordsOf(button, label) {
  const host = button.querySelector(label) ?? button;
  const walker = document.createTreeWalker(host, NodeFilter.SHOW_TEXT);
  let text = null;
  while (!text && walker.nextNode()) if (walker.currentNode.data.trim() && !walker.currentNode.parentElement.closest('svg')) text = walker.currentNode;
  const span = document.createElement('span');
  if (!text) {
    span.style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap';
    host.append(span);
    return { span, rest: '', release: () => span.remove() };
  }
  const [, before, rest, after] = text.data.match(/^(\s*)([\s\S]*?)(\s*)$/);
  span.textContent = rest;
  return { span, rest, release: stashText(text, before, span, after) };
}

/**
 * status-button. Runs a real async action and shows what happened. Keeps its width, blocks double submits, announces results.
 * States appear on data-state: idle, busy, done, failed. Labels come from data-busy, data-done, data-failed.
 */
export function statusButton(target, action, { label = '[data-label]', hold = 1800 } = {}) {
  const button = el(target);
  if (!button) return NOOP;
  const scope = createScope();
  const { span: text, rest, release } = wordsOf(button, label);
  let busy = false;
  let swap = null;
  const live = document.createElement('span');
  live.setAttribute('role', 'status');
  live.style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap';
  button.after(live);
  scope.add(() => live.remove());
  scope.attr(button, 'data-state', 'idle');
  const show = (state) => {
    button.dataset.state = state;
    const next = state === 'idle' ? rest : (button.dataset[state] ?? { busy: 'Working', done: 'Done', failed: 'Try again' }[state]);
    swap?.destroy();
    swap = swapText(text, next);
    live.textContent = state === 'idle' ? '' : next;
  };
  scope.on(button, 'click', async (event) => {
    event.preventDefault();
    if (busy) return;
    busy = true;
    button.style.minWidth = `${button.offsetWidth}px`;
    button.setAttribute('aria-disabled', 'true');
    // a fast answer should not flash a loading state
    const slow = setTimeout(() => scope.alive && show('busy'), 160);
    let state = 'done';
    try {
      await action(event);
    } catch {
      state = 'failed';
    }
    clearTimeout(slow);
    if (!scope.alive) return;
    busy = false;
    button.removeAttribute('aria-disabled');
    show(state);
    if (state === 'done') scope.timeout(() => !busy && show('idle'), hold);
  });
  scope.add(() => {
    swap?.destroy();
    release();
    button.style.removeProperty('min-width');
    button.removeAttribute('aria-disabled');
  });
  return scope;
}

/** title-swap. Replaces text in place: the old line leaves upwards, the new one follows. The DOM text is correct at once. */
export function swapText(target, next, { direction = 1 } = {}) {
  const node = el(target);
  if (!node || node.dataset.ufText === next || (node.textContent === next && !node.dataset.ufText)) return NOOP;
  node.getAnimations({ subtree: true }).forEach((a) => a.cancel());
  node.querySelector('[data-uf-ghost]')?.remove();
  const before = node.textContent;
  node.textContent = next;
  if (reducedMotion() || !before) return NOOP;
  const t = motionTokens(node);
  const css = getComputedStyle(node);
  const [display, position] = [node.style.display, node.style.position];
  if (css.display === 'inline') node.style.display = 'inline-block';
  if (css.position === 'static') node.style.position = 'relative';
  const ghost = document.createElement('span');
  ghost.dataset.ufGhost = '';
  ghost.setAttribute('aria-hidden', 'true');
  ghost.textContent = before;
  ghost.style.cssText = 'position:absolute;left:0;top:0;white-space:nowrap;pointer-events:none';
  node.dataset.ufText = next;
  node.append(ghost);
  const out = ghost.animate([{ transform: 'none', opacity: 1 }, { transform: `translateY(${-60 * direction}%)`, opacity: 0 }], { duration: t.quick, easing: t.exit, fill: 'forwards' });
  animate(node, [{ clipPath: 'inset(0 -0.2em 100% -0.2em)' }, { clipPath: 'inset(-0.2em)' }], { duration: t.quick * 1.4, easing: t.enter });
  const clear = () => {
    if (!ghost.isConnected && node.dataset.ufText !== next) return;
    ghost.remove();
    if (node.dataset.ufText !== next) return; // a newer swap owns the element now
    delete node.dataset.ufText;
    node.style.display = display;
    node.style.position = position;
  };
  out.finished.then(clear, clear);
  return { destroy: () => (clear(), out.cancel()) };
}

/**
 * context-cursor. A label that travels with the pointer over elements marked data-cursor="View".
 * The system cursor stays visible: this adds information, it does not replace the pointer.
 */
export function contextCursor(root = document.body, { selector = '[data-cursor]', className = 'uf-cursor' } = {}) {
  const host = el(root);
  if (!host || !finePointer() || reducedMotion()) return NOOP;
  const scope = createScope();
  const tag = document.createElement('div');
  tag.className = className;
  tag.setAttribute('aria-hidden', 'true');
  tag.style.cssText = 'position:fixed;left:0;top:0;pointer-events:none;z-index:60;visibility:hidden';
  scope.append(tag, document.body);
  const goal = [0, 0];
  const now = [0, 0];
  let on = null;
  let stop = null;
  scope.add(() => stop?.());
  const place = () => (tag.style.transform = `translate(${now[0].toFixed(1)}px, ${now[1].toFixed(1)}px)`);
  scope.on(host, 'pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    const match = e.target.closest?.(selector);
    goal[0] = e.clientX + 16;
    goal[1] = e.clientY + 18;
    if (match !== on) {
      on = match;
      if (on) {
        tag.textContent = on.dataset.cursor;
        if (tag.style.visibility === 'hidden') {
          now[0] = goal[0];
          now[1] = goal[1];
          place();
        }
      }
      tag.style.visibility = on ? 'visible' : 'hidden';
    }
    if (!on) return;
    stop ??= onFrame((_, dt) => {
      const k = damp(18, dt);
      now[0] = lerp(now[0], goal[0], k);
      now[1] = lerp(now[1], goal[1], k);
      place();
      if (!on || Math.abs(now[0] - goal[0]) + Math.abs(now[1] - goal[1]) < 0.2) {
        stop();
        stop = null;
      }
    });
  });
  scope.on(document.documentElement, 'pointerleave', () => ((on = null), (tag.style.visibility = 'hidden')));
  return scope;
}

/** disclosure-height. Works on <details>, or on a button with aria-controls. Interruptible in both directions. */
export function disclosure(target) {
  const node = el(target);
  if (!node) return NOOP;
  const scope = createScope();
  const t = motionTokens(node);
  const details = node.matches('details');
  const button = details ? node.querySelector('summary') : node;
  const panel = details ? null : document.getElementById(node.getAttribute('aria-controls'));
  if (!details && !panel) throw new Error('disclosure needs a <details>, or a button whose aria-controls names the panel.');
  const box = details ? node : panel;
  const isOpen = () => (details ? node.open && node.dataset.closing === undefined : button.getAttribute('aria-expanded') === 'true');
  let running = null;
  const run = (from, to, done) => {
    running?.cancel();
    if (reducedMotion()) return done?.();
    box.style.overflow = 'clip';
    running = box.animate([{ height: `${from}px` }, { height: `${to}px` }], { duration: clamp(Math.abs(to - from) * 0.9, t.quick, t.base), easing: t.move });
    running.finished.then(() => {
      box.style.removeProperty('overflow');
      running = null;
      done?.();
    }, () => {});
  };
  const closedHeight = () => (details ? button.offsetHeight + box.offsetHeight - box.clientHeight : 0);
  const toggle = (event) => {
    event?.preventDefault();
    const from = box.offsetHeight;
    if (isOpen()) {
      if (details) node.dataset.closing = '';
      else button.setAttribute('aria-expanded', 'false');
      run(from, closedHeight(), () => {
        if (details) {
          node.open = false;
          delete node.dataset.closing;
        } else panel.hidden = true;
      });
    } else {
      running?.cancel();
      if (details) {
        delete node.dataset.closing;
        node.open = true;
      } else {
        button.setAttribute('aria-expanded', 'true');
        panel.hidden = false;
      }
      run(from, box.offsetHeight);
    }
  };
  scope.on(button, 'click', toggle);
  scope.add(() => {
    running?.cancel();
    box.style.removeProperty('overflow');
    delete node.dataset.closing;
  });
  return { toggle, destroy: scope.destroy };
}

/** dialog-arrival, menu-sequence. Opens a native <dialog>, so focus trapping and Escape come from the browser. */
export function dialogMotion(target, { from = 'translateY(16px)', items } = {}) {
  const dialog = el(target);
  if (!dialog) return NOOP;
  const scope = createScope();
  const t = motionTokens(dialog);
  let closing = false;
  const open = (opener = document.activeElement) => {
    if (dialog.open) return;
    dialog.showModal();
    const back = () => opener?.focus?.({ preventScroll: true });
    dialog.addEventListener('close', back, { once: true });
    if (reducedMotion()) return;
    animate(dialog, [{ transform: from, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: t.base * 0.8, easing: t.enter });
    dialog.animate([{ opacity: 0 }, { opacity: 1 }], { duration: t.quick * 1.4, pseudoElement: '::backdrop' });
    if (items) all(items, dialog).forEach((n, i) => animate(n, [{ transform: 'translateY(0.6em)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: t.base, easing: t.enter, delay: Math.min(i, 8) * Math.min(45, t.stagger) }));
  };
  const close = async (value) => {
    if (!dialog.open || closing) return;
    closing = true;
    if (!reducedMotion()) {
      dialog.animate([{ opacity: 1 }, { opacity: 0 }], { duration: t.quick, fill: 'forwards', pseudoElement: '::backdrop' }).finished.then((a) => a.cancel(), () => {});
      const out = dialog.animate([{ transform: 'none', opacity: 1 }, { transform: from, opacity: 0 }], { duration: t.quick, easing: t.exit, fill: 'forwards' });
      await out.finished.catch(() => {});
      dialog.close(value);
      out.cancel();
    } else dialog.close(value);
    closing = false;
  };
  scope.on(dialog, 'cancel', (e) => {
    e.preventDefault();
    close();
  });
  scope.on(dialog, 'click', (e) => {
    if (e.target.closest('[data-close]')) return close();
    if (e.target !== dialog) return;
    const r = dialog.getBoundingClientRect(); // a click on the backdrop lands on the dialog element, outside its box
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) close();
  });
  scope.add(() => dialog.open && dialog.close());
  return { open, close, destroy: scope.destroy };
}

/** panel-slide-order. Tabs with full keyboard support; panels move in the direction of travel. */
export function tabsMotion(target, { distance = 28, onChange } = {}) {
  const root = el(target);
  const list = root?.querySelector('[role="tablist"]');
  if (!list) return NOOP;
  const scope = createScope();
  const t = motionTokens(root);
  const tabs = all('[role="tab"]', list);
  const panels = tabs.map((tab) => document.getElementById(tab.getAttribute('aria-controls')));
  let active = Math.max(0, tabs.findIndex((tab) => tab.getAttribute('aria-selected') === 'true'));
  const select = (i, focus = false) => {
    const dir = Math.sign(i - active);
    active = i;
    tabs.forEach((tab, k) => {
      tab.setAttribute('aria-selected', String(k === i));
      tab.tabIndex = k === i ? 0 : -1;
      if (panels[k]) panels[k].hidden = k !== i;
    });
    if (focus) tabs[i].focus();
    if (dir && panels[i] && !reducedMotion()) animate(panels[i], [{ transform: `translateX(${dir * distance}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: t.base * 0.75, easing: t.enter });
    if (dir) onChange?.(i);
  };
  tabs.forEach((tab, i) => scope.on(tab, 'click', () => select(i)));
  scope.on(list, 'keydown', (e) => {
    const vertical = list.getAttribute('aria-orientation') === 'vertical';
    const rtl = getComputedStyle(list).direction === 'rtl';
    const step = { [vertical ? 'ArrowDown' : rtl ? 'ArrowLeft' : 'ArrowRight']: 1, [vertical ? 'ArrowUp' : rtl ? 'ArrowRight' : 'ArrowLeft']: -1 }[e.key];
    const next = step ? (active + step + tabs.length) % tabs.length : e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : null;
    if (next === null) return;
    e.preventDefault();
    select(next, true);
  });
  select(active);
  return { select, destroy: scope.destroy };
}

/** toast-queue. Messages stay while hovered or focused; an action can be offered. Uses a live region that exists from the start. */
export function toastStack(target, { life = 5000, max = 3 } = {}) {
  const host = el(target);
  if (!host) return Object.assign({ show() {} }, NOOP);
  const scope = createScope();
  scope.attr(host, 'role', 'status');
  scope.attr(host, 'aria-live', 'polite');
  const t = motionTokens(host);
  const live = new Set();
  const shift = (change) => {
    const before = new Map([...host.children].map((n) => [n, n.getBoundingClientRect().top]));
    change();
    if (reducedMotion()) return;
    for (const [n, top] of before) {
      const d = top - n.getBoundingClientRect().top;
      if (n.isConnected && d) animate(n, [{ transform: `translateY(${d}px)` }, { transform: 'none' }], { duration: t.base * 0.7, easing: t.move });
    }
  };
  const show = (message, { action, onAction, tone = 'neutral' } = {}) => {
    const node = document.createElement('div');
    node.dataset.toast = tone;
    const text = document.createElement('span');
    text.textContent = message;
    node.append(text);
    let timer;
    const item = { dismiss };
    function dismiss() {
      if (!live.delete(item)) return;
      clearTimeout(timer);
      if (reducedMotion()) return node.remove();
      node.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(8px)' }], { duration: t.quick, easing: t.exit, fill: 'forwards' }).finished.then(() => shift(() => node.remove()), () => node.remove());
    }
    if (action) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = action;
      button.addEventListener('click', () => (onAction?.(), dismiss()));
      node.append(button);
    }
    const wait = () => {
      clearTimeout(timer);
      timer = setTimeout(dismiss, life);
    };
    for (const e of ['pointerenter', 'focusin']) node.addEventListener(e, () => clearTimeout(timer));
    for (const e of ['pointerleave', 'focusout']) node.addEventListener(e, wait);
    if (live.size >= max) [...live][0].dismiss();
    live.add(item);
    shift(() => host.append(node));
    if (!reducedMotion()) animate(node, [{ opacity: 0, transform: 'translateY(100%)' }, { opacity: 1, transform: 'none' }], { duration: t.base * 0.7, easing: t.enter });
    wait();
    return item;
  };
  scope.add(() => {
    for (const item of [...live]) item.dismiss();
    host.replaceChildren();
  });
  return { show, destroy: scope.destroy };
}

/** tooltip-delay. First tip waits, neighbours answer at once. Escape hides it, and it can be hovered (WCAG 1.4.13). */
export function tooltip(root = document.body, { selector = '[data-tip]', className = 'uf-tip', delay = 450 } = {}) {
  const host = el(root);
  if (!host) return NOOP;
  const scope = createScope();
  const tip = document.createElement('div');
  tip.id = `uf-tip-${Math.random().toString(36).slice(2, 8)}`;
  tip.className = className;
  tip.setAttribute('role', 'tooltip');
  tip.style.cssText = 'position:fixed;left:0;top:0;z-index:70;visibility:hidden;max-width:min(18rem,90vw)';
  scope.append(tip, document.body);
  let owner = null;
  let timer;
  let warm = 0;
  scope.add(() => clearTimeout(timer));
  const hide = () => {
    clearTimeout(timer);
    if (!owner) return;
    const others = (owner.getAttribute('aria-describedby') ?? '').split(/\s+/).filter((id) => id && id !== tip.id);
    others.length ? owner.setAttribute('aria-describedby', others.join(' ')) : owner.removeAttribute('aria-describedby');
    owner = null;
    warm = performance.now();
    tip.style.visibility = 'hidden';
  };
  scope.add(() => hide());
  const show = (node) => {
    if (owner === node) return;
    hide();
    owner = node;
    tip.textContent = node.dataset.tip;
    const r = node.getBoundingClientRect();
    const b = tip.getBoundingClientRect();
    const above = r.top > b.height + 12;
    tip.style.left = `${clamp(r.left + r.width / 2 - b.width / 2, 8, innerWidth - b.width - 8)}px`;
    tip.style.top = `${above ? r.top - b.height - 8 : r.bottom + 8}px`;
    tip.style.visibility = 'visible';
    if (node.getAttribute('aria-label') !== node.dataset.tip) node.setAttribute('aria-describedby', [node.getAttribute('aria-describedby'), tip.id].filter(Boolean).join(' '));
    if (!reducedMotion()) animate(tip, [{ opacity: 0, transform: `translateY(${above ? 4 : -4}px)` }, { opacity: 1, transform: 'none' }], { duration: 120 });
  };
  const over = (e) => {
    const node = e.target.closest?.(selector);
    clearTimeout(timer);
    if (tip.contains(e.target)) return;
    if (!node) return void (timer = setTimeout(hide, 120));
    timer = setTimeout(() => show(node), owner || performance.now() - warm < 300 ? 0 : delay);
  };
  scope.on(document, 'pointerover', (e) => e.pointerType !== 'touch' && over(e));
  scope.on(host, 'focusin', (e) => {
    const node = e.target.closest?.(selector);
    if (node?.matches(':focus-visible')) show(node);
  });
  scope.on(host, 'focusout', hide);
  scope.on(document, 'keydown', (e) => e.key === 'Escape' && hide());
  scope.on(window, 'scroll', hide, { passive: true, capture: true });
  return scope;
}

/** field-feedback. Validates after the first blur, then as the person corrects it. Uses the browser's own validity rules. */
export function fieldFeedback(target, { message = '[data-message]', validate } = {}) {
  const field = el(target);
  const input = field?.matches('input, select, textarea') ? field : field?.querySelector('input, select, textarea');
  const holder = field?.querySelector?.(message) ?? document.getElementById(input?.getAttribute('aria-describedby') ?? '');
  if (!input || !holder) return NOOP;
  const scope = createScope();
  const t = motionTokens(input);
  if (!holder.id) holder.id = `uf-msg-${Math.random().toString(36).slice(2, 8)}`;
  scope.attr(input, 'aria-describedby', holder.id);
  let touched = false;
  const check = () => {
    input.setCustomValidity(validate?.(input.value) ?? '');
    const text = input.validity.valid ? '' : (input.dataset.error ?? input.validationMessage);
    input.setAttribute('aria-invalid', String(Boolean(text)));
    if (holder.textContent === text) return !text;
    holder.textContent = text;
    if (text && !reducedMotion()) animate(holder, [{ transform: 'translateY(-0.4em)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: t.quick, easing: t.enter });
    return !text;
  };
  scope.on(input, 'blur', () => {
    if (!input.value && !touched) return; // do not scold someone for tabbing through
    touched = true;
    check();
  });
  scope.on(input, 'input', () => touched && check());
  scope.on(input, 'invalid', (e) => {
    e.preventDefault();
    touched = true;
    check();
  });
  scope.add(() => (input.removeAttribute('aria-invalid'), (holder.textContent = '')));
  return { check: () => ((touched = true), check()), destroy: scope.destroy };
}

/** list-reorder. Pointer drag from a handle, or Space then arrow keys. Announces every move. */
export function reorderList(target, { item = ':scope > *', handle = '[data-handle]', onChange, name = (n) => n.dataset.name ?? n.textContent.trim().slice(0, 60) } = {}) {
  const list = el(target);
  if (!list) return NOOP;
  const scope = createScope();
  const t = motionTokens(list);
  const live = document.createElement('div');
  live.setAttribute('role', 'status');
  live.style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)';
  list.after(live);
  scope.add(() => live.remove());
  const rows = () => all(item, list);
  const settle = (change, skip) => {
    const before = new Map(rows().map((n) => [n, n.getBoundingClientRect().top]));
    change();
    if (reducedMotion()) return;
    for (const [n, top] of before) {
      const d = top - n.getBoundingClientRect().top;
      if (n !== skip && d) animate(n, [{ transform: `translateY(${d}px)` }, { transform: 'none' }], { duration: t.quick * 1.4, easing: t.enter });
    }
  };
  const put = (node, index) => {
    const others = rows().filter((n) => n !== node);
    settle(() => list.insertBefore(node, others[index] ?? null), node);
  };
  const say = (node, text) => (live.textContent = `${name(node)}. ${text}`);
  let drag = null;
  scope.on(list, 'pointerdown', (e) => {
    const grip = e.target.closest(handle);
    const node = grip && rows().find((n) => n.contains(grip));
    if (!node || e.button) return;
    e.preventDefault();
    grip.setPointerCapture(e.pointerId);
    drag = { node, grip, start: rows().indexOf(node), y: e.clientY, from: rows().map((n) => n) };
    node.setAttribute('data-dragging', '');
  });
  const move = (e) => {
    if (!drag) return;
    const { node } = drag;
    node.style.transform = `translateY(${e.clientY - drag.y}px)`;
    const box = node.getBoundingClientRect();
    const middle = box.top + box.height / 2;
    const list_ = rows();
    const at = list_.indexOf(node);
    const up = list_[at - 1]?.getBoundingClientRect();
    const down = list_[at + 1]?.getBoundingClientRect();
    const to = up && middle < up.top + up.height / 2 ? at - 1 : down && middle > down.top + down.height / 2 ? at + 1 : at;
    if (to === at) return;
    const before = box.top;
    put(node, to);
    // keep the row under the pointer after its slot has moved
    node.style.transform = 'none';
    const slot = node.getBoundingClientRect().top;
    drag.y = e.clientY - (before - slot);
    node.style.transform = `translateY(${e.clientY - drag.y}px)`;
  };
  const drop = (cancel) => {
    if (!drag) return;
    const { node, start } = drag;
    const offset = new DOMMatrix(getComputedStyle(node).transform).m42;
    node.style.removeProperty('transform');
    node.removeAttribute('data-dragging');
    if (cancel) put(node, start);
    else if (offset && !reducedMotion()) animate(node, [{ transform: `translateY(${offset}px)` }, { transform: 'none' }], { duration: t.quick * 1.4, easing: t.enter });
    const end = rows().indexOf(node);
    drag = null;
    if (!cancel && end !== start) {
      say(node, `Moved to position ${end + 1} of ${rows().length}.`);
      onChange?.(rows(), start, end);
    }
  };
  scope.on(list, 'pointermove', move);
  scope.on(list, 'pointerup', () => drop(false));
  scope.on(list, 'pointercancel', () => drop(true));
  let held = null;
  scope.on(list, 'keydown', (e) => {
    const grip = e.target.closest(handle);
    const node = grip && rows().find((n) => n.contains(grip));
    if (!node) return;
    const at = rows().indexOf(node);
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      if (held) {
        const { start } = held;
        held = null;
        node.removeAttribute('data-dragging');
        say(node, `Dropped at position ${at + 1} of ${rows().length}.`);
        if (at !== start) onChange?.(rows(), start, at);
      } else {
        held = { node, start: at };
        node.setAttribute('data-dragging', '');
        say(node, `Picked up, position ${at + 1} of ${rows().length}. Use the arrow keys to move, Space to drop, Escape to cancel.`);
      }
    } else if (held && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
      e.preventDefault();
      const to = clamp(at + (e.key === 'ArrowUp' ? -1 : 1), 0, rows().length - 1);
      if (to === at) return;
      put(node, to);
      grip.focus();
      say(node, `Position ${to + 1} of ${rows().length}.`);
    } else if (held && e.key === 'Escape') {
      put(node, held.start);
      held = null;
      node.removeAttribute('data-dragging');
      grip.focus();
      say(node, 'Cancelled.');
    }
  });
  return scope;
}

/** copy-separate. Copies real text. If the clipboard is refused, the text is selected so it can be copied by hand. */
export function copyButton(target, { text, label = '[data-label]', done = 'Copied', failed = 'Press Ctrl or Cmd + C' } = {}) {
  const button = el(target);
  if (!button) return NOOP;
  const scope = createScope();
  const source = () => document.getElementById(button.dataset.copyFrom ?? '');
  const value = () => (typeof text === 'function' ? text() : text) ?? button.dataset.copy ?? source()?.textContent.trim() ?? '';
  const { span: node, rest, release } = wordsOf(button, label);
  scope.attr(node, 'aria-live', 'polite');
  let turn = 0;
  let swap = null;
  const say = (value_, options) => (swap?.destroy(), (swap = swapText(node, value_, options)));
  scope.on(button, 'click', async () => {
    const mine = ++turn;
    let ok = true;
    try {
      await navigator.clipboard.writeText(value());
    } catch {
      ok = false;
      if (source()) getSelection().selectAllChildren(source());
    }
    if (!scope.alive) return;
    button.dataset.state = ok ? 'done' : 'failed';
    say(ok ? done : failed);
    scope.timeout(() => {
      if (mine !== turn) return;
      delete button.dataset.state;
      say(rest, { direction: -1 });
    }, 1800);
  });
  scope.add(() => (swap?.destroy(), delete button.dataset.state, release()));
  return scope;
}

/** pinned-counter. Counts to the number already in the markup, so without JavaScript the true value is shown. */
export function countTo(target, { from = 0, duration, format } = {}) {
  const node = el(target);
  if (!node || reducedMotion()) return NOOP;
  const scope = createScope();
  const final = node.textContent;
  const match = final.match(/-?[\d.,\s\u202f\u00a0]*\d/);
  if (!match) return NOOP;
  const raw = match[0].trim();
  const decimals = (raw.match(/[.,](\d{1,2})$/)?.[1] ?? '').length;
  const value = Number(raw.replace(/[^\d-]/g, '')) / 10 ** decimals;
  const write = format ?? ((v) => final.replace(raw, new Intl.NumberFormat(document.documentElement.lang || undefined, { minimumFractionDigits: decimals, maximumFractionDigits: decimals }).format(v)));
  scope.style(node, { 'font-variant-numeric': 'tabular-nums' });
  scope.attr(node, 'aria-label', final);
  if (!node.hasAttribute('role')) scope.attr(node, 'role', 'text');
  let stop = null;
  scope.add(() => (stop?.(), (node.textContent = final)));
  scope.add(
    whenVisible(node, () => {
      const time = duration ?? motionTokens(node).slow * 1.4;
      let start = null;
      stop = onFrame((now) => {
        start ??= now;
        const p = clamp((now - start) / time);
        node.textContent = p === 1 ? final : write(lerp(from, value, 1 - (1 - p) ** 4));
        if (p === 1) stop();
      });
    }, { amount: 0.6 }),
  );
  return scope;
}

/** elastic-drag. Drag and flick on a scroller that already works by itself, with rubber-band ends. */
export function dragTrack(target, { friction = 3.2, onSettle } = {}) {
  const track = el(target);
  if (!track) return NOOP;
  const scope = createScope();
  if (!track.hasAttribute('tabindex')) scope.attr(track, 'tabindex', '0');
  if (!finePointer()) return scope; // touch already has better physics than anything written here
  scope.style(track, { cursor: 'grab' });
  let drag = null;
  let stop = null;
  let moved = false;
  const halt = () => (stop?.(), (stop = null));
  const own = new Map(); // what the children had before the ends were stretched
  const pull = (d) => {
    if (!d) return void (own.forEach((was, child) => (child.style.translate = was)), own.clear());
    for (const child of track.children) {
      if (!own.has(child)) own.set(child, child.style.translate);
      child.style.translate = `${d.toFixed(1)}px 0`;
    }
  };
  const inline = { snap: track.style.scrollSnapType, select: track.style.userSelect };
  scope.add(() => {
    halt();
    pull(0);
    track.style.scrollSnapType = inline.snap;
    track.style.userSelect = inline.select;
  });
  scope.on(track, 'pointerdown', (e) => {
    if (e.button || e.pointerType === 'touch') return;
    halt();
    moved = false;
    drag = { x: e.clientX, left: track.scrollLeft, last: e.clientX, time: e.timeStamp, speed: 0 };
  });
  scope.on(window, 'pointermove', (e) => {
    if (!drag) return;
    const d = e.clientX - drag.x;
    if (!moved && Math.abs(d) < 5) return;
    if (!moved) {
      moved = true;
      track.style.scrollSnapType = 'none';
      track.style.cursor = 'grabbing';
      track.style.userSelect = 'none';
    }
    const max = track.scrollWidth - track.clientWidth;
    const want = drag.left - d;
    track.scrollLeft = want;
    const over = want < 0 ? -want : want > max ? max - want : 0;
    pull(Math.sign(over) * 70 * (1 - Math.exp(-Math.abs(over) / 160)));
    const dt = Math.max(1, e.timeStamp - drag.time);
    drag.speed = lerp(drag.speed, ((drag.last - e.clientX) / dt) * 1000, 0.5);
    drag.last = e.clientX;
    drag.time = e.timeStamp;
  });
  const release = () => {
    if (!drag) return;
    let { speed } = drag;
    drag = null;
    track.style.cursor = 'grab';
    track.style.userSelect = inline.select;
    if (!moved) return;
    let stretch = own.size ? parseFloat(track.firstElementChild.style.translate) || 0 : 0;
    const finish = () => {
      halt();
      pull(0);
      track.style.scrollSnapType = inline.snap;
      onSettle?.(track.scrollLeft);
    };
    if (reducedMotion()) return finish();
    stop = onFrame((_, dt) => {
      speed *= Math.exp(-friction * dt);
      track.scrollLeft += speed * dt;
      stretch *= Math.exp(-12 * dt);
      pull(Math.abs(stretch) < 0.3 ? 0 : stretch);
      if (Math.abs(speed) < 20 && Math.abs(stretch) < 0.3) finish();
    });
  };
  scope.on(window, 'pointerup', release);
  scope.on(window, 'pointercancel', release);
  // a drag that ends on a link must not follow the link
  scope.on(track, 'click', (e) => {
    if (!moved) return;
    e.preventDefault();
    e.stopPropagation();
    moved = false;
  }, true);
  scope.on(track, 'dragstart', (e) => e.preventDefault());
  return scope;
}
