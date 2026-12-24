---
name: parallax
description: Builds real multi-layer parallax and depth, with independently moving layers, masked windows, pointer depth, camera moves, depth-map photos and layered type, plus lighter versions for phones and reduced motion. Use when someone types /parallax or asks for parallax, depth, layered landscapes, a 2.5D hero or scroll scenes with foreground and background.
license: MIT
compatibility: For coding agents that read Agent Skills. Node.js 20+ runs the bundled scripts. Browser checks also need Playwright in the project.
metadata:
  version: "0.1.0"
  collection: unframe
---

# Parallax

A scene with distances, not a background that scrolls slowly.

Paths in this file are relative to the folder that contains it. Commands in `code` such as `scan` are run from the project root as `node <skill-dir>/scripts/unframe.mjs <command>`, where `<skill-dir>` is that folder (Node.js 20 or later, nothing to install). If Node.js is missing, follow the steps by hand and read the data in `scripts/lib/`.

1. Read [references/parallax.md](references/parallax.md).
2. Ask what the depth shows: a place, a distance, a stack, something hidden behind something else. If nothing, suggest a different treatment.
3. Check the pictures. Separate layers with alpha and picture behind each cut-out are needed for `depthScene`. A single photo can use `maskedParallax`, or `depthPhoto` with a depth map. Without pictures, use drawn ridgelines, contour lines or type at several distances. Do not fake layers by stacking the same photo.
4. Plan each layer in a table: file, depth, drift, bleed, phone crop, keep on phones or drop.
5. Build the still composition first. It must already be a good picture: it is what reduced motion shows.
6. Add `depthScene`, or `cameraPath` for pinned travel, from `assets/motion/parallax.js`. Place type between two layers.
7. Hunt for edges at the top and bottom of travel at 320x640, 768x1024, 1280x800 and 1920x1080. Fix with more bleed, not with less motion.
8. Resize, rotate, scroll fast both ways. Measure frames with `verify <url>` (the `LAB fast scroll` line); keep the opening under 900kB.
9. One layered scene per page is strong. Three are noise.

Report layers, total weight, the phone version and the source and licence of every picture.

## Reference files

Read a file when you reach its subject, not before.

- [references/parallax.md](references/parallax.md): layered scenes and preparing their pictures
- [references/motion.md](references/motion.md): deciding what moves, how much, and with which tool
- [references/storytelling.md](references/storytelling.md): scroll scenes, storyboards, pinning
- [references/immersive.md](references/immersive.md): WebGL, shaders and 3D
- [references/responsive.md](references/responsive.md): phone and tablet layouts, large screens
- [references/accessibility.md](references/accessibility.md): before building controls and before finishing
- [references/performance.md](references/performance.md): loading, animation cost, measuring
- [references/frameworks.md](references/frameworks.md): starting and stopping effects in React, Next.js, Vue, Svelte, Astro or HTML
- [references/existing-projects.md](references/existing-projects.md): before the first edit in a project that already exists
- [references/quality.md](references/quality.md): browser checks, looking at screenshots, scoring, the final report
- [references/technique-index.md](references/technique-index.md): finding a technique and its function
- [references/interactions.md](references/interactions.md): controls, forms, feedback, page transitions
