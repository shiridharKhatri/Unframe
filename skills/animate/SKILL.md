---
name: animate
description: Adds purposeful motion to an existing page or component, including entrances, scroll scenes, hover and press feedback, text and image animation, using CSS, GSAP, Motion or the View Transitions API with cleanup and reduced-motion support. Use when someone types /animate or asks to animate something, make a page feel alive, or replace repetitive fade-ins with better motion.
license: MIT
compatibility: For coding agents that read Agent Skills. Node.js 20+ runs the bundled scripts. Browser checks also need Playwright in the project.
metadata:
  version: "0.1.0"
  collection: unframe
---

# Animate

Motion that explains, confirms or gives weight. The design itself stays.

Paths in this file are relative to the folder that contains it. Commands in `code` such as `concepts` are run from the project root as `node <skill-dir>/scripts/unframe.mjs <command>`, where `<skill-dir>` is that folder (Node.js 20 or later, nothing to install). If Node.js is missing, follow the steps by hand and read the data in `scripts/lib/`.

1. Look at the page and its code. `detect .` shows which animation library is there; use that one. `inspect` shows whether the project has a saved personality; keep it.
2. Write down what motion is for here, in one line per place. Places without a purpose stay still.
3. Remove bad motion first: identical fade-ups, `transition: all`, endless loops, content hidden until a script runs.
4. Choose a personality (`list motion-personalities`) and a level from 1 to 6. Tools stay at 1 or 2. Put easing, durations and distance into custom properties.
5. Choose one signature moment, two at most, and a few supporting ones. `list techniques --category <name>` and [references/technique-index.md](references/technique-index.md) show the options; `show <id>` gives timing, phone behaviour and reduced-motion state.
6. For scroll scenes write a storyboard first: [references/storytelling.md](references/storytelling.md). For layers: [references/parallax.md](references/parallax.md). For controls and routes: [references/interactions.md](references/interactions.md).
7. Implement. Copy the needed files from `assets/motion/` with `core.js`, and adapt distance, timing and order to this page. Follow the lifecycle rules in [references/frameworks.md](references/frameworks.md).
8. Test: fast scrolling, scrolling back, resizing, leaving the route in the middle, keyboard, touch, reduced motion, scripts off. `verify <url>` covers part of this.
9. Watch it as a visitor on the fifth visit. Shorten what has become annoying.

Report what moves, why, what happens under reduced motion, and any dependency added.

## Reference files

Read a file when you reach its subject, not before.

- [references/motion.md](references/motion.md): deciding what moves, how much, and with which tool
- [references/parallax.md](references/parallax.md): layered scenes and preparing their pictures
- [references/storytelling.md](references/storytelling.md): scroll scenes, storyboards, pinning
- [references/interactions.md](references/interactions.md): controls, forms, feedback, page transitions
- [references/immersive.md](references/immersive.md): WebGL, shaders and 3D
- [references/technique-index.md](references/technique-index.md): finding a technique and its function
- [references/frameworks.md](references/frameworks.md): starting and stopping effects in React, Next.js, Vue, Svelte, Astro or HTML
- [references/accessibility.md](references/accessibility.md): before building controls and before finishing
- [references/performance.md](references/performance.md): loading, animation cost, measuring
- [references/existing-projects.md](references/existing-projects.md): before the first edit in a project that already exists
- [references/quality.md](references/quality.md): browser checks, looking at screenshots, scoring, the final report
- [references/modifiers.md](references/modifiers.md): when the request contains --options
