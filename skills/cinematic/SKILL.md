---
name: cinematic
description: Turns a page into a scroll-driven story with a storyboard, pinned and sticky scenes, layered depth, image sequences, scroll-tied video, route maps, product assembly and staged typography, without trapping the scroll. Use when someone types /cinematic or asks for scrollytelling, an Apple-style scroll page, a film-like landing page or a story told by scrolling.
license: MIT
compatibility: For coding agents that read Agent Skills. Node.js 20+ runs the bundled scripts. Browser checks also need Playwright in the project.
metadata:
  version: "0.1.0"
  collection: unframe
---

# Cinematic

A story with scenes, cuts and silence. Cinematic does not mean dark.

Paths in this file are relative to the folder that contains it. Commands in `code` such as `concepts` are run from the project root as `node <skill-dir>/scripts/unframe.mjs <command>`, where `<skill-dir>` is that folder (Node.js 20 or later, nothing to install). If Node.js is missing, follow the steps by hand and read the data in `scripts/lib/`.

1. Find the story: what changes between the first and the last screen? A journey, an assembly, a day, a decision. Without a change there is no story; suggest another treatment.
2. Storyboard before code: [references/storytelling.md](references/storytelling.md). `storyboard "<brief>" --cinematic` gives a first version. Each scene has one question, one picture, one movement, a length, a phone version and a still version.
3. Limit it: three pinned scenes at most, a rest after each, one climax.
4. Check material. A frame sequence, video or layered picture needs source files. Build scenes only from what exists or can honestly be made.
5. Write the page as a readable article first. Every fact is in the text, in order.
6. Stage it with the smallest tool: `position: sticky` and `stepScene`, then `trackProgress`, then `gsapStory` when events overlap. Layers: [references/parallax.md](references/parallax.md). 3D: [references/immersive.md](references/immersive.md).
7. Type is part of the picture: [references/typography.md](references/typography.md). Let headlines sit in the scene, and change them on cuts, not all the time.
8. Test like an impatient visitor: flick to the end, jump back, press End, Tab through, rotate the phone, reduce motion. Nothing may stick, go blank or lock.
9. `verify <url> --out .unframe/review`, then look at every scroll position. Each frozen frame should be a good picture.

For tools, checkouts, forms and documentation, say that this treatment gets in the way and offer `/animate` at level 1 or 2.

## Reference files

Read a file when you reach its subject, not before.

- [references/storytelling.md](references/storytelling.md): scroll scenes, storyboards, pinning
- [references/parallax.md](references/parallax.md): layered scenes and preparing their pictures
- [references/motion.md](references/motion.md): deciding what moves, how much, and with which tool
- [references/immersive.md](references/immersive.md): WebGL, shaders and 3D
- [references/interactions.md](references/interactions.md): controls, forms, feedback, page transitions
- [references/technique-index.md](references/technique-index.md): finding a technique and its function
- [references/typography.md](references/typography.md): choosing typefaces, setting text, loading fonts, other scripts
- [references/responsive.md](references/responsive.md): phone and tablet layouts, large screens
- [references/accessibility.md](references/accessibility.md): before building controls and before finishing
- [references/performance.md](references/performance.md): loading, animation cost, measuring
- [references/frameworks.md](references/frameworks.md): starting and stopping effects in React, Next.js, Vue, Svelte, Astro or HTML
- [references/existing-projects.md](references/existing-projects.md): before the first edit in a project that already exists
- [references/quality.md](references/quality.md): browser checks, looking at screenshots, scoring, the final report
- [references/modifiers.md](references/modifiers.md): when the request contains --options
