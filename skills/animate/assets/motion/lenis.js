// Peer dependency: lenis 1.3 or later.
import Lenis from 'lenis';
import { NOOP, onFrame, reducedMotion } from './core.js';

/**
 * smooth-scroll. Wheel input only: touch scrolling, keyboard, anchors and find-in-page stay native.
 * Pass ScrollTrigger when you use GSAP, so both read the same position.
 */
export function smoothScroll({ duration = 1, ScrollTrigger, ...options } = {}) {
  if (reducedMotion() || matchMedia('(pointer: coarse)').matches) return NOOP;
  const lenis = new Lenis({ duration, smoothWheel: true, syncTouch: false, anchors: true, prevent: (n) => n.closest?.('dialog, [data-native-scroll]') !== null, ...options });
  const stop = onFrame((now) => lenis.raf(now));
  const off = ScrollTrigger ? lenis.on('scroll', ScrollTrigger.update) : null;
  return {
    lenis,
    destroy() {
      stop();
      off?.();
      lenis.destroy();
    },
  };
}
