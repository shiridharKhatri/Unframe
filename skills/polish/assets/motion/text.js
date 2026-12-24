import { NOOP, animate, clamp, createScope, damp, el, finePointer, lerp, mapRange, motionTokens, onFrame, reducedMotion, stashText, trackProgress, whenVisible, whileVisible } from './core.js';

const segment = (text, granularity) =>
  typeof Intl !== 'undefined' && Intl.Segmenter ? [...new Intl.Segmenter(document.documentElement.lang || undefined, { granularity }).segment(text)].map((s) => s.segment) : granularity === 'word' ? text.split(/(\s+)/) : [...text];

/**
 * Splits text into spans while keeping one readable copy for assistive technology.
 * Links and emphasis inside stay the same elements, with their listeners. Text nodes stay too, emptied until destroy().
 */
export function splitText(target, by = 'words') {
  const node = el(target);
  const restore = [];
  const label = node.textContent.replace(/\s+/g, ' ').trim();
  const words = [];
  const chars = [];
  const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
  const texts = [];
  while (walker.nextNode()) texts.push(walker.currentNode);
  for (const text of texts) {
    const fragment = document.createDocumentFragment();
    for (const part of segment(text.data, 'word')) {
      if (!part.trim()) {
        fragment.append(part);
        continue;
      }
      // punctuation stays with the word before it, so it can never start a line
      const previous = fragment.lastChild;
      if (/^[^\p{L}\p{N}]+$/u.test(part) && previous?.dataset?.uf === 'word' && by !== 'chars') {
        previous.append(part);
        continue;
      }
      const word = document.createElement('span');
      word.dataset.uf = 'word';
      word.style.display = 'inline-block';
      if (by === 'chars') {
        for (const c of segment(part, 'grapheme')) {
          const char = document.createElement('span');
          char.dataset.uf = 'char';
          char.style.display = 'inline-block';
          char.textContent = c;
          word.append(char);
          chars.push(char);
        }
      } else word.textContent = part;
      words.push(word);
      fragment.append(word);
    }
    restore.push(stashText(text, ...fragment.childNodes));
  }
  // Headings and links may carry a name; other elements get a hidden copy instead of a forbidden aria-label.
  const nameable = /^(H[1-6]|A|BUTTON)$/.test(node.tagName) || node.hasAttribute('role');
  const hadLabel = node.getAttribute('aria-label');
  let copy = null;
  if (by === 'chars') {
    if (nameable) node.setAttribute('aria-label', hadLabel ?? label);
    else {
      copy = document.createElement('span');
      copy.textContent = label;
      copy.style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap';
      for (const w of words) w.setAttribute('aria-hidden', 'true');
      node.append(copy);
    }
  }
  return {
    words,
    chars,
    units: by === 'chars' ? chars : words,
    /** Groups words by the line they were laid out on. */
    lines() {
      const rows = [];
      let top = null;
      for (const w of words) {
        const y = w.offsetTop;
        if (top === null || Math.abs(y - top) > w.offsetHeight * 0.4) {
          rows.push([]);
          top = y;
        }
        rows.at(-1).push(w);
      }
      return rows;
    },
    destroy() {
      if (by === 'chars' && nameable) hadLabel === null ? node.removeAttribute('aria-label') : node.setAttribute('aria-label', hadLabel);
      copy?.remove();
      restore.forEach((put) => put());
    },
  };
}

/** line-mask-reveal, word-cascade, character-assembly. Text is complete in the DOM and only animated from an offset. */
export function revealText(target, { by = 'lines', distance = 1.05, stagger, duration, delay = 0, from = null, onDone } = {}) {
  const node = el(target);
  if (!node || reducedMotion()) return NOOP;
  const scope = createScope();
  const t = motionTokens(node);
  const split = splitText(node, by === 'chars' ? 'chars' : 'words');
  scope.add(split);
  const groups = by === 'lines' ? split.lines() : split.units.map((u) => [u]);
  const step = stagger ?? (by === 'chars' ? Math.min(28, t.stagger) : t.stagger);
  const running = [];
  let holds = null;
  let played = false;
  scope.add(() => running.forEach((a) => a.cancel()));
  const play = () => {
    played = true;
    groups.forEach((group, i) => {
      for (const unit of group) {
        const keyframes =
          from?.(unit, i) ??
          (by === 'lines'
            ? [{ transform: `translateY(${distance * 100}%)`, clipPath: `inset(0 -0.2em ${distance * 100}% -0.2em)` }, { transform: 'none', clipPath: 'inset(-0.25em -0.2em -0.25em -0.2em)' }]
            : [{ transform: `translateY(${by === 'chars' ? 0.45 : 0.3}em)`, opacity: 0 }, { transform: 'none', opacity: 1 }]);
        running.push(animate(unit, keyframes, { duration: duration ?? t.slow, easing: t.enter, delay: delay + i * step }));
      }
    });
    Promise.allSettled(running.map((a) => a.finished)).then(() => {
      if (!scope.alive) return;
      split.destroy(); // back to plain text, so resizing and copying behave normally
      onDone?.();
    });
  };
  // From its first visible pixel until it plays, the text is held back, for four seconds at most. The hold is an animation,
  // not CSS, so a script error cannot hide the text. Somebody who already read it does not see it leave and return.
  const hold = () => {
    if (!played) holds ??= groups.flat().map((u) => u.animate([{ opacity: 0 }, { opacity: 0 }], { duration: 4000 }));
  };
  scope.add(() => holds?.forEach((h) => h.cancel()));
  const box = node.getBoundingClientRect();
  if (box.top < innerHeight && box.bottom > 0) hold();
  else scope.add(whenVisible(node, hold, { amount: 0, rootMargin: '0px' }));
  scope.add(
    whenVisible(node, () => {
      if (holds?.length && holds.every((h) => h.playState === 'finished')) return split.destroy();
      holds?.forEach((h) => h.cancel());
      play();
    }, { amount: 0.2 }),
  );
  return scope;
}

/** scramble-decode. Locks left to right. The accessible name never changes. */
export function scrambleText(target, { duration = 700, glyphs = 'ABCDEFGHJKLMNPRSTUVXYZ0123456789', trigger = 'visible' } = {}) {
  const node = el(target);
  if (!node) return NOOP;
  const scope = createScope();
  // one pair per text node: letters to look at, and the true words for assistive technology
  const texts = [];
  const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) if (walker.currentNode.data.trim()) texts.push(walker.currentNode);
  let count = 0;
  const pieces = texts.map((text) => {
    const [visual, spoken] = [document.createElement('span'), document.createElement('span')];
    const letters = [...text.data];
    spoken.textContent = text.data;
    spoken.style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap';
    visual.setAttribute('aria-hidden', 'true');
    visual.textContent = text.data;
    scope.add(stashText(text, visual, spoken));
    const start = count;
    count += letters.length;
    return { visual, letters, start, final: letters.join('') };
  });
  let stop = null;
  const play = () => {
    if (reducedMotion() || stop) return;
    let start = null;
    let last = -1;
    stop = onFrame((now) => {
      start ??= now;
      const p = clamp((now - start) / duration);
      const tick = Math.floor((now - start) / 45); // about 22 changes a second reads as decoding, 60 reads as noise
      if (tick !== last) {
        last = tick;
        const locked = Math.floor(p * count);
        for (const { visual, letters, start: first } of pieces) visual.textContent = letters.map((c, i) => (first + i < locked || /[\s.,:/°-]/.test(c) ? c : glyphs[((first + i) * 7 + tick * 13) % glyphs.length])).join('');
      }
      if (p === 1) {
        for (const { visual, final } of pieces) visual.textContent = final;
        stop();
        stop = null;
      }
    });
  };
  scope.add(() => stop?.());
  if (trigger === 'visible') scope.add(whenVisible(node, play));
  else {
    const host = node.closest('a, button') ?? node;
    scope.on(host, 'pointerenter', play);
    scope.on(host, 'focusin', play);
  }
  return { play, destroy: scope.destroy };
}

/** variable-axis-scroll. Needs a variable font with the axis. */
export function variableType(target, { axis = 'wght', from = 300, to = 800, range = 'cover', trigger } = {}) {
  const node = el(target);
  if (!node) return NOOP;
  const scope = createScope();
  const set = (v) => node.style.setProperty('font-variation-settings', `"${axis}" ${v.toFixed(1)}`);
  scope.style(node, { 'font-variation-settings': `"${axis}" ${lerp(from, to, 0.5)}` });
  if (reducedMotion()) return scope;
  const [a, b] = smallTravel(from, to);
  scope.add(trackProgress(el(trigger) ?? node, (p) => set(lerp(a, b, Math.sin(p * Math.PI))), { range, smooth: 10 }));
  return scope;
}
const smallTravel = (from, to) => (innerWidth < 768 ? [lerp(from, to, 0.2), lerp(from, to, 0.75)] : [from, to]);

/** scroll-highlight. Words gain full ink in reading order. `muted` must itself be readable. */
export function scrollHighlight(target, { muted = 'var(--muted)', ink = 'var(--ink)', spread = 4 } = {}) {
  const node = el(target);
  if (!node || reducedMotion()) return NOOP;
  const scope = createScope();
  const split = scope.add(splitText(node, 'words'));
  const words = split.words;
  words.forEach((w) => w.style.setProperty('color', `color-mix(in oklab, ${ink} var(--uf-on, 0%), ${muted})`));
  scope.add(
    trackProgress(node, (p) => {
      const head = p * (words.length + spread);
      words.forEach((w, i) => w.style.setProperty('--uf-on', `${Math.round(clamp((head - i) / spread) * 100)}%`));
    }, { range: 'read' }),
  );
  return scope;
}

/** ring-text. Characters on a circle around the element's centre. */
export function ringText(target, { radius = 64, seconds = 28, repeat = 1 } = {}) {
  const node = el(target);
  if (!node) return NOOP;
  const scope = createScope();
  const label = node.textContent.trim();
  const before = [...node.childNodes];
  const ring = document.createElement('span');
  ring.setAttribute('aria-hidden', 'true');
  ring.dataset.uf = 'ring';
  ring.style.cssText = `position:absolute;inset:0;display:block`;
  const letters = [...`${label} `.repeat(repeat)];
  letters.forEach((c, i) => {
    const s = document.createElement('span');
    s.textContent = c;
    s.style.cssText = `position:absolute;left:50%;top:50%;transform:translate(-50%,-50%) rotate(${(i / letters.length) * 360}deg) translateY(${-radius}px)`;
    ring.append(s);
  });
  node.replaceChildren(ring);
  scope.attr(node, 'role', 'img');
  scope.attr(node, 'aria-label', label);
  scope.style(node, { position: 'relative', display: 'inline-block', width: `${radius * 2.4}px`, height: `${radius * 2.4}px` });
  scope.add(() => node.replaceChildren(...before));
  if (!reducedMotion()) {
    const spin = ring.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(360deg)' }], { duration: seconds * 1000, iterations: Infinity });
    scope.add(() => spin.cancel());
    scope.add(whileVisible(node, (v) => (v ? spin.play() : spin.pause())));
  }
  return scope;
}

/** text-along-route. Moves a <textPath> along its path as the trigger passes through the viewport. */
export function textOnPath(target, { from = 0, to = 60, trigger } = {}) {
  const node = el(target);
  if (!node) return NOOP;
  const scope = createScope();
  scope.attr(node, 'startOffset', `${reducedMotion() ? lerp(from, to, 0.5) : from}%`);
  if (reducedMotion()) return scope;
  scope.add(trackProgress(el(trigger) ?? node.closest('svg'), (p) => node.setAttribute('startOffset', `${lerp(from, to, p).toFixed(2)}%`), { smooth: 9 }));
  return scope;
}

/** stretch-headline. Width follows scroll speed or horizontal pointer position, then recovers. */
export function stretchText(target, { max = 1.14, source = 'scroll' } = {}) {
  const node = el(target);
  if (!node || reducedMotion() || (source === 'pointer' && !finePointer())) return NOOP;
  const scope = createScope();
  scope.style(node, { transform: 'scaleX(1)', 'transform-origin': '0 50%', display: getComputedStyle(node).display === 'inline' ? 'inline-block' : getComputedStyle(node).display });
  let goal = 1;
  let now = 1;
  let speed = 0;
  let stop = null;
  const wake = () => {
    stop ??= onFrame((_, dt) => {
      speed += ((goal - now) * 170 - speed * 20) * dt; // damped spring, settles in about 400ms
      now += speed * dt;
      if (source === 'scroll') goal = lerp(goal, 1, damp(7, dt));
      node.style.setProperty('transform', `scaleX(${now.toFixed(4)})`);
      if (Math.abs(goal - 1) < 0.001 && Math.abs(now - goal) < 0.001 && Math.abs(speed) < 0.01) {
        node.style.setProperty('transform', 'scaleX(1)');
        now = 1;
        speed = 0;
        stop();
        stop = null;
      }
    });
  };
  scope.add(() => stop?.());
  if (source === 'scroll') {
    let y = scrollY;
    scope.on(window, 'scroll', () => {
      goal = 1 + clamp(Math.abs(scrollY - y) / 160) * (max - 1);
      y = scrollY;
      wake();
    }, { passive: true });
  } else {
    scope.on(node, 'pointermove', (e) => {
      const r = node.getBoundingClientRect();
      goal = mapRange(e.clientX, r.left, r.right, 1, max);
      wake();
    });
    scope.on(node, 'pointerleave', () => ((goal = 1), wake()));
  }
  return scope;
}

/** running-line. One readable copy, one hidden copy, pausable, stopped offscreen. */
export function marquee(target, { speed = 70, direction = -1 } = {}) {
  const node = el(target);
  if (!node || reducedMotion()) return Object.assign({ pause() {}, play() {} }, NOOP);
  const scope = createScope();
  const track = document.createElement('div');
  const first = document.createElement('div');
  const children = [...node.childNodes];
  track.style.cssText = 'display:flex;width:max-content;will-change:transform';
  first.style.cssText = 'display:flex;flex:none';
  first.append(...children);
  track.append(first);
  node.append(track);
  const copies = Math.max(1, Math.ceil(node.clientWidth / Math.max(1, first.offsetWidth)));
  for (let i = 0; i < copies; i++) {
    const clone = first.cloneNode(true);
    clone.setAttribute('aria-hidden', 'true');
    clone.inert = true;
    track.append(clone);
  }
  scope.style(node, { overflow: 'hidden' });
  scope.add(() => {
    node.replaceChildren(...children);
  });
  const width = first.offsetWidth;
  const frames = [{ transform: 'translateX(0)' }, { transform: `translateX(${-width}px)` }];
  const motion = track.animate(direction < 0 ? frames : frames.reverse(), { duration: (width / (speed * (innerWidth < 768 ? 0.7 : 1))) * 1000, iterations: Infinity });
  let wanted = true;
  let visible = true;
  const sync = () => (wanted && visible ? motion.play() : motion.pause());
  scope.add(() => motion.cancel());
  scope.add(whileVisible(node, (v) => ((visible = v), sync())));
  scope.on(node, 'pointerenter', () => ((wanted = false), sync()));
  scope.on(node, 'pointerleave', () => ((wanted = true), sync()));
  scope.on(node, 'focusin', () => ((wanted = false), sync()));
  scope.on(node, 'focusout', () => ((wanted = true), sync()));
  return { pause: () => ((wanted = false), sync()), play: () => ((wanted = true), sync()), destroy: scope.destroy };
}
