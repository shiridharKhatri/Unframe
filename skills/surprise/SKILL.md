---
name: surprise
description: Creates an unexpected but fitting creative direction and builds it, choosing unusual combinations from curated design systems that still pass usability, accessibility and compatibility rules. Use when someone types /surprise, says surprise me, gives full creative freedom, or wants something nobody else in the sector would have.
license: MIT
compatibility: For coding agents that read Agent Skills. Node.js 20+ runs the bundled scripts. Browser checks also need Playwright in the project.
metadata:
  version: "0.1.0"
  collection: unframe
---

# Surprise

Unexpected, and then obvious. The surprise serves the subject, not the designer.

Paths in this file are relative to the folder that contains it. Commands in `code` such as `concepts` are run from the project root as `node <skill-dir>/scripts/unframe.mjs <command>`, where `<skill-dir>` is that folder (Node.js 20 or later, nothing to install). If Node.js is missing, follow the steps by hand and read the data in `scripts/lib/`.

1. Read the brief for limits: what must work, what may never be odd (price, safety, legal text, checkout).
2. `concepts "<brief>" --surprise`. Run it twice with different seeds. Look at `history` to avoid repeating yourself.
3. For each concept find the link to the subject in one sentence. No link, no concept. [references/direction.md](references/direction.md) helps.
4. Take the boldest one that a first-time visitor still understands within five seconds. Put the strangeness in one place: opening, navigation, layout or motion. Keep the others familiar enough to carry it.
5. Tell the person in two or three sentences what you will do, then build it. Do not ask for approval unless it affects what the business says about itself.
6. Build and check as in `/everything`: [references/motion.md](references/motion.md), [references/icons.md](references/icons.md), [references/quality.md](references/quality.md).
7. Test the odd part with the plain question: can someone who does not know the idea still find, read, buy or book?

Dark backgrounds, giant type and glitch effects are not surprising any more. Neither is chaos.

Report the seed, so the same direction can be made again, and one calmer alternative.

## Reference files

Read a file when you reach its subject, not before.

- [references/direction.md](references/direction.md): choosing or judging a creative direction
- [references/typography.md](references/typography.md): choosing typefaces, setting text, loading fonts, other scripts
- [references/layout-and-colour.md](references/layout-and-colour.md): composition, grids, colour roles, images
- [references/motion.md](references/motion.md): deciding what moves, how much, and with which tool
- [references/parallax.md](references/parallax.md): layered scenes and preparing their pictures
- [references/storytelling.md](references/storytelling.md): scroll scenes, storyboards, pinning
- [references/interactions.md](references/interactions.md): controls, forms, feedback, page transitions
- [references/immersive.md](references/immersive.md): WebGL, shaders and 3D
- [references/icons.md](references/icons.md): any interface icon
- [references/unslop.md](references/unslop.md): removing generic patterns, writing copy
- [references/responsive.md](references/responsive.md): phone and tablet layouts, large screens
- [references/accessibility.md](references/accessibility.md): before building controls and before finishing
- [references/performance.md](references/performance.md): loading, animation cost, measuring
- [references/frameworks.md](references/frameworks.md): starting and stopping effects in React, Next.js, Vue, Svelte, Astro or HTML
- [references/existing-projects.md](references/existing-projects.md): before the first edit in a project that already exists
- [references/quality.md](references/quality.md): browser checks, looking at screenshots, scoring, the final report
- [references/modifiers.md](references/modifiers.md): when the request contains --options
- [references/technique-index.md](references/technique-index.md): finding a technique and its function
- [references/slop-catalogue.md](references/slop-catalogue.md): looking up one generic pattern
