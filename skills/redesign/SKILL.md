---
name: redesign
description: Gives an existing website or app a new visual identity, layout and motion while keeping its features, content, routes, forms, authentication, payments, SEO and data intact. Use when someone types /redesign or asks to modernise, rework, restyle or completely change the look of a site that already exists. Use --preserve-brand to keep logo, colours, typefaces and tone.
license: MIT
compatibility: For coding agents that read Agent Skills. Node.js 20+ runs the bundled scripts. Browser checks also need Playwright in the project.
metadata:
  version: "0.1.0"
  collection: unframe
---

# Redesign

New design, same product.

Paths in this file are relative to the folder that contains it. Commands in `code` such as `concepts` are run from the project root as `node <skill-dir>/scripts/unframe.mjs <command>`, where `<skill-dir>` is that folder (Node.js 20 or later, nothing to install). If Node.js is missing, follow the steps by hand and read the data in `scripts/lib/`.

## Before

1. Follow "Before the first edit" in [references/existing-projects.md](references/existing-projects.md): `detect .`, uncommitted work, current test results, screenshots, and the list of what people can do on each page.
2. Say what is good. Something in the current design usually deserves to survive: a colour, a tone, a layout people know by heart.
3. `scan .` shows generic patterns to leave behind.
4. With `--preserve-brand`: collect logo, colours, type and voice from the code. Those are fixed. Structure, layout, imagery and motion are open. Pass matching entries with `--lock slot:id`.

## Decide

5. `concepts "<what the site is>"` and pick with [references/direction.md](references/direction.md). Changing colours, fonts or corners is not a redesign: the opening, the order of the story and the layout must change too.
6. Map old to new: a table with every section, control and link, and where it goes. Nothing disappears without the person's agreement.

## Build

7. Shared parts first: tokens, type, layout, navigation. Then one page fully, checked, then the rest.
8. Change markup around logic. Keep handlers, names, ids, test ids, analytics hooks and data loading.
9. Use the styling system and libraries that are there. Motion from `assets/motion/`: [references/motion.md](references/motion.md). Icons: [references/icons.md](references/icons.md).
10. Do not leave the project half old and half new. If it is too large for one session, finish whole routes and list the rest.

## After

11. Same build, lint and tests as before. Walk through the list from step 1.
12. `verify <url> --out .unframe/review --full`, look at the screenshots, improve up to three times: [references/quality.md](references/quality.md).
13. `save "<brief>" --seed n` with the brief and modifiers the direction was made with. Report changed files, new dependencies, what was not verified, how to undo.

## Reference files

Read a file when you reach its subject, not before.

- [references/existing-projects.md](references/existing-projects.md): before the first edit in a project that already exists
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
- [references/quality.md](references/quality.md): browser checks, looking at screenshots, scoring, the final report
- [references/modifiers.md](references/modifiers.md): when the request contains --options
- [references/technique-index.md](references/technique-index.md): finding a technique and its function
- [references/slop-catalogue.md](references/slop-catalogue.md): looking up one generic pattern
