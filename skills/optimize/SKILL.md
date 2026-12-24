---
name: optimize
description: Makes a frontend faster and smoother by measuring first, then improving images, fonts, JavaScript, layout stability and animation cost while keeping the design and its signature effects. Use when someone types /optimize or asks about slow loading, Core Web Vitals, LCP, CLS, INP, janky scrolling, bundle size or heavy animation.
license: MIT
compatibility: For coding agents that read Agent Skills. Node.js 20+ runs the bundled scripts. Browser checks also need Playwright in the project.
metadata:
  version: "0.1.0"
  collection: unframe
---

# Optimize

Measure, change one thing, measure again. Keep the look.

Paths in this file are relative to the folder that contains it. Commands in `code` such as `scan` are run from the project root as `node <skill-dir>/scripts/unframe.mjs <command>`, where `<skill-dir>` is that folder (Node.js 20 or later, nothing to install). If Node.js is missing, follow the steps by hand and read the data in `scripts/lib/`.

1. Read [references/performance.md](references/performance.md) and [references/existing-projects.md](references/existing-projects.md).
2. Baseline from a production build, not the dev server: three runs of `verify <url> --json`. Take the median of each value under `performance` (LCP, CLS, blocking time, transfer size, per width) and `frames`. Note bundle sizes from the build output.
3. Find the cause of the worst value before touching code. Largest element, longest task, heaviest file, element that shifts.
4. Fix in order of effect: images, unused code and lazy loading, fonts, third-party scripts, rendering, animation.
5. Animation: move to `transform` and `opacity`, shrink painted areas, stop loops offscreen, merge scroll listeners, dispose WebGL, use a lighter version on phones. Remove an effect only when it cannot be made cheap, and ask first if it is the site's signature.
6. Measure after every change. Undo what does not help.
7. Check that nothing broke: same screenshots, same tests, reduced motion, keyboard.

Report a table with before and after, how it was measured, and what remains. These are lab values from one machine. Field data (Core Web Vitals) needs real visitors, so do not claim that targets are met for them.

## Reference files

Read a file when you reach its subject, not before.

- [references/performance.md](references/performance.md): loading, animation cost, measuring
- [references/accessibility.md](references/accessibility.md): before building controls and before finishing
- [references/responsive.md](references/responsive.md): phone and tablet layouts, large screens
- [references/frameworks.md](references/frameworks.md): starting and stopping effects in React, Next.js, Vue, Svelte, Astro or HTML
- [references/existing-projects.md](references/existing-projects.md): before the first edit in a project that already exists
- [references/quality.md](references/quality.md): browser checks, looking at screenshots, scoring, the final report
