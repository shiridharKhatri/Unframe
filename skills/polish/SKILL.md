---
name: polish
description: Finishes a frontend that is nearly there, covering spacing, alignment, type detail, states, micro-interactions, icon and motion consistency, phone layouts and edge cases, without changing its identity. Use when someone types /polish or asks for finishing touches, a last pass before launch, better details, or a design that feels more considered.
license: MIT
compatibility: For coding agents that read Agent Skills. Node.js 20+ runs the bundled scripts. Browser checks also need Playwright in the project.
metadata:
  version: "0.1.0"
  collection: unframe
---

# Polish

The last tenth. Same design, fewer faults.

Paths in this file are relative to the folder that contains it. Commands in `code` such as `concepts` are run from the project root as `node <skill-dir>/scripts/unframe.mjs <command>`, where `<skill-dir>` is that folder (Node.js 20 or later, nothing to install). If Node.js is missing, follow the steps by hand and read the data in `scripts/lib/`.

1. `inspect`, then look at the site: every page, at 390 and 1440px, in every state you can reach. `verify <url> --out .unframe/review` and open the screenshots.
2. Write one list of faults, sorted by how many people will notice. Fix from the top. New ideas go into the report, not into the code.

Look at:

- **Space.** Neighbouring gaps that are nearly equal, optical alignment of large type and round shapes, the last item in a list, the space under the footer.
- **Type.** Widows in headings, line length, tabular figures, real quotes and dashes, consistent case, the fallback before the font loads.
- **States.** Hover, focus, active, disabled, loading, empty, error, success, one item, a hundred items, a very long name.
- **Response.** Press feedback, saved states, undo, fields that explain errors: [references/interactions.md](references/interactions.md).
- **Motion.** One set of durations and curves, exits shorter than entrances, nothing that annoys the second time: [references/motion.md](references/motion.md).
- **Icons.** One style, one size per context, aligned with the text: [references/icons.md](references/icons.md).
- **Images.** Crops per screen, sharpness, no layout shift.
- **Phones.** Thumb reach, safe areas, keyboard over inputs, landscape.
- **Edges.** 404, print, offline, page title, favicon, link previews, scroll position on back.

3. Run the checks and the project's tests again.

If the design needs more than polish, say so and name `/redesign` or `/unslop`.

## Reference files

Read a file when you reach its subject, not before.

- [references/quality.md](references/quality.md): browser checks, looking at screenshots, scoring, the final report
- [references/interactions.md](references/interactions.md): controls, forms, feedback, page transitions
- [references/typography.md](references/typography.md): choosing typefaces, setting text, loading fonts, other scripts
- [references/layout-and-colour.md](references/layout-and-colour.md): composition, grids, colour roles, images
- [references/motion.md](references/motion.md): deciding what moves, how much, and with which tool
- [references/icons.md](references/icons.md): any interface icon
- [references/unslop.md](references/unslop.md): removing generic patterns, writing copy
- [references/slop-catalogue.md](references/slop-catalogue.md): looking up one generic pattern
- [references/responsive.md](references/responsive.md): phone and tablet layouts, large screens
- [references/accessibility.md](references/accessibility.md): before building controls and before finishing
- [references/performance.md](references/performance.md): loading, animation cost, measuring
- [references/existing-projects.md](references/existing-projects.md): before the first edit in a project that already exists
- [references/storytelling.md](references/storytelling.md): scroll scenes, storyboards, pinning
- [references/frameworks.md](references/frameworks.md): starting and stopping effects in React, Next.js, Vue, Svelte, Astro or HTML
- [references/technique-index.md](references/technique-index.md): finding a technique and its function
- [references/parallax.md](references/parallax.md): layered scenes and preparing their pictures
- [references/immersive.md](references/immersive.md): WebGL, shaders and 3D
