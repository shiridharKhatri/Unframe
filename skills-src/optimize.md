---
name: optimize
description: Makes a frontend faster and smoother by measuring first, then improving images, fonts, JavaScript, layout stability and animation cost while keeping the design and its signature effects. Use when someone types /optimize or asks about slow loading, Core Web Vitals, LCP, CLS, INP, janky scrolling, bundle size or heavy animation.
---

# Optimize

Measure, change one thing, measure again. Keep the look.

{{paths}}

1. Read [references/performance.md](references/performance.md) and [references/existing-projects.md](references/existing-projects.md).
2. Baseline from a production build, not the dev server: three runs of `verify <url> --json`. Take the median of each value under `performance` (LCP, CLS, blocking time, transfer size, per width) and `frames`. Note bundle sizes from the build output.
3. Find the cause of the worst value before touching code. Largest element, longest task, heaviest file, element that shifts.
4. Fix in order of effect: images, unused code and lazy loading, fonts, third-party scripts, rendering, animation.
5. Animation: move to `transform` and `opacity`, shrink painted areas, stop loops offscreen, merge scroll listeners, dispose WebGL, use a lighter version on phones. Remove an effect only when it cannot be made cheap, and ask first if it is the site's signature.
6. Measure after every change. Undo what does not help.
7. Check that nothing broke: same screenshots, same tests, reduced motion, keyboard.

Report a table with before and after, how it was measured, and what remains. These are lab values from one machine. Field data (Core Web Vitals) needs real visitors, so do not claim that targets are met for them.
