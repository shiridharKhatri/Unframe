// Peer dependency: gsap 3.13 or later (all plugins are free of charge under GSAP's standard licence; read it before resale of builder tools).
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { el, NOOP } from './core.js';

gsap.registerPlugin(ScrollTrigger);

/**
 * pinned-timeline. Pins one stage and gives you a scrubbed timeline. Use it when a story needs labels, overlaps and nested timelines.
 * For a single value tied to scroll, trackProgress in core.js is smaller.
 * Best with `track`: a taller parent, while CSS `position: sticky; top: 0` holds the stage. The browser then does the holding, so it cannot
 * lag behind a fast scroll. The length is the height of the track. Without it, GSAP pins the stage by script for `length` screens.
 * build({ timeline, select, compact }) is run again whenever the size class changes; GSAP reverts the previous one first.
 * If build returns a function, it is called then too.
 */
export function gsapStory(target, build, { length = 2.5, compactLength = 1.4, scrub = 0.6, pin = true, track } = {}) {
  const root = el(target);
  const parent = track ? el(track) : null;
  if (!root) return NOOP;
  const media = gsap.matchMedia(root);
  media.add(
    { wide: '(min-width: 48.01rem) and (prefers-reduced-motion: no-preference)', compact: '(max-width: 48rem) and (prefers-reduced-motion: no-preference)' },
    (context) => {
      const { compact } = context.conditions;
      root.setAttribute('data-uf-scene', '');
      const timeline = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: parent
          ? { trigger: parent, start: 'top top', end: 'bottom bottom', scrub, invalidateOnRefresh: true }
          : { trigger: root, start: 'top top', end: () => `+=${innerHeight * (compact ? compactLength : length)}`, scrub, pin, anticipatePin: 1, invalidateOnRefresh: true },
      });
      const undo = build({ gsap, timeline, compact, select: gsap.utils.selector(root) });
      return () => {
        root.removeAttribute('data-uf-scene');
        if (typeof undo === 'function') undo();
      };
    },
  );
  // late fonts and images move everything below them
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
  return { destroy: () => media.revert() };
}

export { gsap, ScrollTrigger };
