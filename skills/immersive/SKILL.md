---
name: immersive
description: Adds WebGL, shader and 3D scenes to a site, such as product models with exploded views, terrain, water, fog, image distortion and data points, with lazy loading, static fallbacks and correct GPU cleanup. Use when someone types /immersive or asks for Three.js, React Three Fiber, shaders, a 3D product viewer or a WebGL hero.
license: MIT
compatibility: For coding agents that read Agent Skills. Node.js 20+ runs the bundled scripts. Browser checks also need Playwright in the project.
metadata:
  version: "0.1.0"
  collection: unframe
---

# Immersive

3D and shaders where space, material or depth is the point.

Paths in this file are relative to the folder that contains it. Commands in `code` such as `scan` are run from the project root as `node <skill-dir>/scripts/unframe.mjs <command>`, where `<skill-dir>` is that folder (Node.js 20 or later, nothing to install). If Node.js is missing, follow the steps by hand and read the data in `scripts/lib/`.

1. Read [references/immersive.md](references/immersive.md). Answer: what does this show that a photo cannot? If the site is a business tool or a form, advise against it and explain.
2. Build the static version first: a good picture and the same facts in text. It stays for reduced motion, missing WebGL and slow devices.
3. Choose the smallest means: `webgl.js` for one picture, `three.js` for a scene, `fiber.jsx` when the project already uses React Three Fiber.
4. Check models and textures: source, licence, size, colour space. Simple objects can be built from code. Do not describe a model you do not have.
5. Load lazily near the viewport (`useLazyMotion`, or `import()` from an IntersectionObserver).
6. Build on `createStage` or `createSurface`, which handle size, pixel ratio, visibility, context loss and disposal.
7. Controls: drag and arrow keys, visible buttons for important views, `touch-action: pan-y`.
8. Test: open and leave the route ten times and watch memory; resize; background tab; a phone or 4x CPU throttling; reduced motion; WebGL off.
9. Measure transfer size and frame times, and report them with the device used.

## Reference files

Read a file when you reach its subject, not before.

- [references/immersive.md](references/immersive.md): WebGL, shaders and 3D
- [references/parallax.md](references/parallax.md): layered scenes and preparing their pictures
- [references/motion.md](references/motion.md): deciding what moves, how much, and with which tool
- [references/storytelling.md](references/storytelling.md): scroll scenes, storyboards, pinning
- [references/responsive.md](references/responsive.md): phone and tablet layouts, large screens
- [references/accessibility.md](references/accessibility.md): before building controls and before finishing
- [references/performance.md](references/performance.md): loading, animation cost, measuring
- [references/frameworks.md](references/frameworks.md): starting and stopping effects in React, Next.js, Vue, Svelte, Astro or HTML
- [references/existing-projects.md](references/existing-projects.md): before the first edit in a project that already exists
- [references/quality.md](references/quality.md): browser checks, looking at screenshots, scoring, the final report
- [references/technique-index.md](references/technique-index.md): finding a technique and its function
- [references/interactions.md](references/interactions.md): controls, forms, feedback, page transitions
