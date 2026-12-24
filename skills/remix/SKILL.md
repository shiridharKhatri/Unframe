---
name: remix
description: Rebuilds a site in a clearly different creative direction while keeping its content and functions, and proves the difference by comparing at least six design dimensions with the previous version. Use when someone types /remix, asks for another version, a different take or something completely different, or says the last result looked too similar.
license: MIT
compatibility: For coding agents that read Agent Skills. Node.js 20+ runs the bundled scripts. Browser checks also need Playwright in the project.
metadata:
  version: "0.1.0"
  collection: unframe
---

# Remix

The same content, told by someone else.

Paths in this file are relative to the folder that contains it. Commands in `code` such as `concepts` are run from the project root as `node <skill-dir>/scripts/unframe.mjs <command>`, where `<skill-dir>` is that folder (Node.js 20 or later, nothing to install). If Node.js is missing, follow the steps by hand and read the data in `scripts/lib/`.

1. `inspect` shows the saved identity. If there is none, describe the current site with the dataset ids that fit best and use those as the starting point.
2. Protect function and content first: [references/existing-projects.md](references/existing-projects.md).
3. `remix "<brief>"` proposes a direction that differs in at least six dimensions. If the person liked something, keep it with `--lock slot:id`. If they disliked something, exclude it with `--avoid`.
4. Check the difference by describing both versions without naming colours or fonts. If the descriptions match, it is not a remix. Opening, layout and story order must change.
5. Rebuild from the structure upward. Do not re-skin the old components: write new markup for the presentation and reuse the logic.
6. Keep the old version reachable: a git branch or commit if the person uses git and agrees, otherwise tell them how to go back before you overwrite.
7. Build, animate and check as in `/everything`: [references/direction.md](references/direction.md), [references/motion.md](references/motion.md), [references/quality.md](references/quality.md).
8. `save "<brief>" --seed n` with the brief and modifiers of step 3, word for word, then `compare <old seed> <new seed>`.

Report the similarity value, the dimensions that changed, and what was kept on purpose.

## Reference files

Read a file when you reach its subject, not before.

- [references/direction.md](references/direction.md): choosing or judging a creative direction
- [references/existing-projects.md](references/existing-projects.md): before the first edit in a project that already exists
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
