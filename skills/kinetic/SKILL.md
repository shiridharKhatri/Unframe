---
name: kinetic
description: Makes typography the main visual through scale, variable fonts, line, word and character animation, text on paths, moving lines and scroll-linked type, while keeping text selectable, readable and accessible. Use when someone types /kinetic or asks for animated text, kinetic typography, a type-led hero, variable font effects or text reveals.
license: MIT
compatibility: For coding agents that read Agent Skills. Node.js 20+ runs the bundled scripts. Browser checks also need Playwright in the project.
metadata:
  version: "0.1.0"
  collection: unframe
---

# Kinetic

Type as image, voice and movement, and still text.

Paths in this file are relative to the folder that contains it. Commands in `code` such as `concepts` are run from the project root as `node <skill-dir>/scripts/unframe.mjs <command>`, where `<skill-dir>` is that folder (Node.js 20 or later, nothing to install). If Node.js is missing, follow the steps by hand and read the data in `scripts/lib/`.

1. The words come first. Type-led pages fail on weak sentences. Propose better ones from facts you have; do not change required wording.
2. Choose a typeface with a feature worth enlarging: [references/typography.md](references/typography.md) and `list typography`. For axis animation confirm that the font file has the axis.
3. Set the still composition at 320, 768 and 1440px. If it is not good without motion, motion will not save it.
4. Let the meaning choose the movement: an arrival, a stretch, a count, a route. `list techniques --category typography`.

| Want | Function |
|---|---|
| Headline arrives by line, word or character | `revealText` |
| Codes, times, coordinates resolve | `scrambleText` |
| Weight or width follows scroll | `variableType` |
| Passage lights up while reading | `scrollHighlight` |
| Text along a route or ring | `textOnPath`, `ringText` |
| Width reacts to speed or pointer | `stretchText` |
| Running line with real information | `marquee` |
| Lines slide against each other | `driftLines` |

5. One reading-critical animation per screen. Body text stays still.
6. Split after fonts have loaded. Joined scripts (Arabic, Devanagari) move by word or line only.
7. Check: select and copy the headline, zoom to 200%, listen with a screen reader, switch scripts off, reduce motion. Text must be complete in each case.

## Reference files

Read a file when you reach its subject, not before.

- [references/typography.md](references/typography.md): choosing typefaces, setting text, loading fonts, other scripts
- [references/motion.md](references/motion.md): deciding what moves, how much, and with which tool
- [references/storytelling.md](references/storytelling.md): scroll scenes, storyboards, pinning
- [references/parallax.md](references/parallax.md): layered scenes and preparing their pictures
- [references/interactions.md](references/interactions.md): controls, forms, feedback, page transitions
- [references/immersive.md](references/immersive.md): WebGL, shaders and 3D
- [references/technique-index.md](references/technique-index.md): finding a technique and its function
- [references/responsive.md](references/responsive.md): phone and tablet layouts, large screens
- [references/accessibility.md](references/accessibility.md): before building controls and before finishing
- [references/performance.md](references/performance.md): loading, animation cost, measuring
- [references/frameworks.md](references/frameworks.md): starting and stopping effects in React, Next.js, Vue, Svelte, Astro or HTML
- [references/existing-projects.md](references/existing-projects.md): before the first edit in a project that already exists
- [references/quality.md](references/quality.md): browser checks, looking at screenshots, scoring, the final report
- [references/modifiers.md](references/modifiers.md): when the request contains --options
