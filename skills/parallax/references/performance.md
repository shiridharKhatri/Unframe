# Performance

Targets for real visitors at the 75th percentile: LCP 2.5s, INP 200ms, CLS 0.1. These are field values. `verify` measures one lab load on your machine: use it to find problems and to compare before and after, not to claim that a site passes.

## First screen

- The largest element is in the HTML, not added by script. If it is an image: `fetchpriority="high"`, no lazy loading, correct `sizes`, AVIF or WebP.
- Preload one font file at most. Inline only critical CSS.
- Motion code loads after the first paint. The headline does not wait for it.
- No preloader. Show the page.

## Motion

- `transform` and `opacity` run on the compositor. `clip-path` and `filter` repaint, so keep areas small. Never animate layout properties in a loop.
- `will-change` only while something moves, on a handful of elements.
- Read layout first, then write. The engine's shared scroll loop does both in order.
- To darken or tint a large picture while scrolling, do not animate `filter`: it is worked out again on every frame for every layer. Lay a finished dark copy over it and fade that copy's `opacity`.
- Hold a stage with `position: sticky` in a taller parent, not by script. A scripted pin can jump where it starts and ends.
- Large blurs and `backdrop-filter` on scrolling content are expensive on phones.
- Stop everything offscreen and in hidden tabs.
- Look at frame times on a mid-range phone, or with 4x CPU throttling. Desktop numbers hide problems.

## Weight

| Item | Aim |
|---|---|
| JavaScript for a content page | under 150kB compressed, animation included |
| Opening images | under 900kB for a layered scene, under 250kB for one picture |
| Fonts | under 120kB, two families |
| Three.js | about 170kB compressed. Only on pages with 3D, only when near the viewport |

- Import single functions and icons. Check the bundle after adding a library.
- Route-level splitting for effects used on one page.
- Reserve space with `width` and `height` or `aspect-ratio`, for embeds too.

## Optimising an existing site

1. Measure three times and note the median. Keep the numbers.
2. Fix the largest cause first. It is usually images, then unused scripts, then fonts, then animation.
3. Change one thing and measure again.
4. Report before and after with how it was measured: device, throttling, lab or field. Never invent a score.

Keep the design. If an effect is the site's signature, make it cheaper before you remove it.
