// Peer dependency: gsap 3.13 or later (all plugins are free of charge under GSAP's standard licence; read it before resale of builder tools).
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { el, NOOP } from './core.js';

gsap.registerPlugin(ScrollTrigger);

/**
 * pinned-timeline. Pins one stage and gives you a scrubbed timeline. Use it when a story needs labels, overlaps and nested timelines.
 * For a single value tied to scroll, trackProgress in core.js is smaller.
 * build({ timeline, select, compact }) is run again whenever the size class changes; GSAP reverts the previous one first.
 */
export function gsapStory(target, build, { length = 2.5, compactLength = 1.4, scrub = 0.6, pin = true } = {}) {
  const root = el(target);
  if (!root) return NOOP;
  const media = gsap.matchMedia(root);
  media.add(
    { wide: '(min-width: 48.01rem) and (prefers-reduced-motion: no-preference)', compact: '(max-width: 48rem) and (prefers-reduced-motion: no-preference)' },
    (context) => {
      const { compact } = context.conditions;
      root.setAttribute('data-uf-scene', '');
      const timeline = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: root, start: 'top top', end: () => `+=${innerHeight * (compact ? compactLength : length)}`, scrub, pin, anticipatePin: 1, invalidateOnRefresh: true },
      });
      build({ gsap, timeline, compact, select: gsap.utils.selector(root) });
      return () => root.removeAttribute('data-uf-scene');
    },
  );
  // late fonts and images move everything below them
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
  return { destroy: () => media.revert() };
}

export { gsap, ScrollTrigger };
