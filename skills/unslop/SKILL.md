---
name: unslop
description: Finds and fixes generic, templated or AI-looking patterns in a website or app interface, such as default fonts, purple gradients, identical cards, fade-up everywhere, empty marketing phrases and invented statistics. Use when someone types /unslop, says a page looks AI-generated, generic, bland or like a template, or wants a frontend cleaned up without a full redesign.
license: MIT
compatibility: For coding agents that read Agent Skills. Node.js 20+ runs the bundled scripts. Browser checks also need Playwright in the project.
metadata:
  version: "0.1.0"
  collection: unframe
---

# Unslop

Replace patterns nobody chose with decisions somebody made, and leave function and meaning as they are.

Paths in this file are relative to the folder that contains it. Commands in `code` such as `scan` are run from the project root as `node <skill-dir>/scripts/unframe.mjs <command>`, where `<skill-dir>` is that folder (Node.js 20 or later, nothing to install). If Node.js is missing, follow the steps by hand and read the data in `scripts/lib/`.

1. Read [references/existing-projects.md](references/existing-projects.md) and run `detect .`. Uncommitted work is not yours to overwrite.
2. Run `scan .`. If the site runs, also `verify <url> --out .unframe/review`.
3. For each finding, read `slop <id>`: why it is generic, when it is fine, what else to do. Findings are questions. Keep what fits the subject and say why.
4. Answer the judgement questions from the scan with screenshots open. If you cannot see images, mark them as open.
5. Decide what the page should say about its subject, in one sentence. Fixes serve that sentence.
6. Fix in this order: copy and message, structure, hierarchy, type, colour, surfaces, icons, motion. Follow [references/unslop.md](references/unslop.md), [references/layout-and-colour.md](references/layout-and-colour.md) and [references/typography.md](references/typography.md).
7. Remove invented numbers, logos and quotes. Do not replace them with other invented ones. List what proof the person could supply.
8. Scan again, look again, run the project's build and tests.

If more than half of the findings are structural, say that a redesign would serve better and offer `/redesign`. Do not start one unasked.

Report: findings before and after, what was kept on purpose, what needs input from the person.

## Reference files

Read a file when you reach its subject, not before.

- [references/unslop.md](references/unslop.md): removing generic patterns, writing copy
- [references/slop-catalogue.md](references/slop-catalogue.md): looking up one generic pattern
- [references/layout-and-colour.md](references/layout-and-colour.md): composition, grids, colour roles, images
- [references/typography.md](references/typography.md): choosing typefaces, setting text, loading fonts, other scripts
- [references/existing-projects.md](references/existing-projects.md): before the first edit in a project that already exists
- [references/quality.md](references/quality.md): browser checks, looking at screenshots, scoring, the final report
