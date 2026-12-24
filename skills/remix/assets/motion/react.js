// Peer dependency: react 18.3 or later. No JSX in this file, so it needs no build step of its own.
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { guard } from './core.js';

const useBrowserLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/**
 * Runs an effect on a ref and destroys it on unmount. Safe in StrictMode, where React mounts everything twice in development.
 *
 *   const title = useMotion((node) => revealText(node, { by: 'lines' }));
 *   <h1 ref={title}>…</h1>
 *
 * Return one effect or an array of effects. `deps` works as in useEffect.
 */
export function useMotion(create, deps = []) {
  const ref = useRef(null);
  useBrowserLayoutEffect(() => {
    if (!ref.current) return undefined;
    // an effect that fails is reported, but must not take the page with it: an error in a layout effect unmounts the whole root
    const made = [guard(create, ref.current)].flat().filter(Boolean);
    return () => made.reverse().forEach((m) => (typeof m === 'function' ? m() : m.destroy?.()));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return ref;
}

/** Loads a heavy module (three, webgl) only when the element is close to the viewport, then runs the effect. */
export function useLazyMotion(load, create, deps = [], { margin = '400px' } = {}) {
  const ref = useRef(null);
  const [state, setState] = useState('waiting');
  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;
    let effect = null;
    let gone = false;
    const observer = new IntersectionObserver(async ([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      try {
        const module = await load();
        if (gone) return;
        effect = create(node, module);
        setState('ready');
      } catch {
        if (!gone) setState('failed'); // the static fallback in the markup stays
      }
    }, { rootMargin: margin });
    observer.observe(node);
    return () => {
      gone = true;
      observer.disconnect();
      effect?.destroy?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return [ref, state];
}

/** True when the visitor asked for less motion. False during server rendering, so markup stays the same. */
export function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const change = () => setReduced(media.matches);
    change();
    media.addEventListener('change', change);
    return () => media.removeEventListener('change', change);
  }, []);
  return reduced;
}

/**
 * Plays a kubai-icons-react icon for more reasons than hover. Put the ref on the control and pass `hover` to the icon:
 *
 *   const [host, hover] = useIconMotion({ on: ['hover', 'focus', 'press', 'visible'] });
 *   <button ref={host}><Bell hover={hover} size={20} /> Alerts</button>
 *
 * `busy` keeps the icon moving in a slow rhythm while something real is loading.
 */
export function useIconMotion({ on = ['hover', 'focus', 'press'], busy = false, hold = 520 } = {}) {
  const ref = useRef(null);
  const [active, setActive] = useState(false);
  const wanted = on.join(' ');
  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;
    const stop = new AbortController();
    const { signal } = stop;
    const reasons = new Set();
    const timers = new Set();
    const set = (reason, value) => {
      if (value) reasons.add(reason);
      else reasons.delete(reason);
      setActive(reasons.size > 0);
    };
    const pulse = (reason) => {
      set(reason, true);
      const id = setTimeout(() => (timers.delete(id), set(reason, false)), hold);
      timers.add(id);
    };
    const has = (name) => wanted.split(' ').includes(name);
    if (has('hover')) {
      node.addEventListener('pointerenter', (e) => e.pointerType !== 'touch' && set('hover', true), { signal });
      node.addEventListener('pointerleave', () => set('hover', false), { signal });
    }
    if (has('focus')) {
      node.addEventListener('focusin', (e) => e.target.matches(':focus-visible') && set('focus', true), { signal });
      node.addEventListener('focusout', () => set('focus', false), { signal });
    }
    if (has('press')) node.addEventListener('click', () => pulse('press'), { signal });
    let observer;
    if (has('visible')) {
      observer = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        pulse('visible');
      }, { threshold: 0.8 });
      observer.observe(node);
    }
    let beat;
    if (busy) {
      pulse('busy');
      beat = setInterval(() => pulse('busy'), hold * 2.2);
    }
    return () => {
      stop.abort();
      observer?.disconnect();
      clearInterval(beat);
      timers.forEach(clearTimeout);
      setActive(false);
    };
  }, [wanted, busy, hold]);
  return [ref, active];
}
