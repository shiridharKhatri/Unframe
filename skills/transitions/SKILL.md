---
name: transitions
description: Designs and builds page, route and view transitions with the View Transitions API, shared elements, directional moves, curtains, circular openings, FLIP layout changes and shader dissolves, including focus handling and instant fallbacks. Use when someone types /transitions or asks for smooth navigation, page transitions, shared element animation or gallery-to-detail motion.
license: MIT
compatibility: For coding agents that read Agent Skills. Node.js 20+ runs the bundled scripts. Browser checks also need Playwright in the project.
metadata:
  version: "0.1.0"
  collection: unframe
---

# Transitions

Show how two views belong together, quickly.

Paths in this file are relative to the folder that contains it. Commands in `code` such as `scan` are run from the project root as `node <skill-dir>/scripts/unframe.mjs <command>`, where `<skill-dir>` is that folder (Node.js 20 or later, nothing to install). If Node.js is missing, follow the steps by hand and read the data in `scripts/lib/`.

1. List the views and how they relate: item to detail, before and after, one level up, a different world. The relationship decides the transition: table in [references/interactions.md](references/interactions.md).
2. Pick one main transition and at most one for a special change. The rest is instant or a short fade.
3. Find the router's hook: React Router and Next.js (wrap the state change), SvelteKit `onNavigate`, Astro `ClientRouter`, separate documents (`@view-transition` in `motion.css`). See [references/frameworks.md](references/frameworks.md).
4. Use `transitions.js`: `sharedElement`, `directional`, `iris`, `curtain`, `flip`. Each one still changes the view when the API is missing, motion is reduced or loading fails.
5. Prefetch on hover and focus. The transition covers waiting; it never adds any.
6. After every navigation: focus goes to the new heading or `main`, the title changes, scroll position is right for new pages and for back.
7. Test double clicks, back during a transition, slow network, an error page, keyboard, reduced motion.

Keep it under 600ms. Someone who uses the site daily will see it a thousand times.

## Reference files

Read a file when you reach its subject, not before.

- [references/interactions.md](references/interactions.md): controls, forms, feedback, page transitions
- [references/motion.md](references/motion.md): deciding what moves, how much, and with which tool
- [references/immersive.md](references/immersive.md): WebGL, shaders and 3D
- [references/storytelling.md](references/storytelling.md): scroll scenes, storyboards, pinning
- [references/parallax.md](references/parallax.md): layered scenes and preparing their pictures
- [references/technique-index.md](references/technique-index.md): finding a technique and its function
- [references/accessibility.md](references/accessibility.md): before building controls and before finishing
- [references/performance.md](references/performance.md): loading, animation cost, measuring
- [references/frameworks.md](references/frameworks.md): starting and stopping effects in React, Next.js, Vue, Svelte, Astro or HTML
- [references/existing-projects.md](references/existing-projects.md): before the first edit in a project that already exists
- [references/quality.md](references/quality.md): browser checks, looking at screenshots, scoring, the final report
