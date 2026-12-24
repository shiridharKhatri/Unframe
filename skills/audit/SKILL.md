---
name: audit
description: Reviews a website or app interface and reports prioritised, evidence-based findings on originality, usability, typography, motion, responsiveness, accessibility, performance and icons, without changing any file. Use when someone types /audit or asks for a design review, UX critique, accessibility check, or an opinion on what is wrong with a frontend.
license: MIT
compatibility: For coding agents that read Agent Skills. Node.js 20+ runs the bundled scripts. Browser checks also need Playwright in the project.
metadata:
  version: "0.1.0"
  collection: unframe
---

# Audit

Find out, show evidence, change nothing.

Paths in this file are relative to the folder that contains it. Commands in `code` such as `concepts` are run from the project root as `node <skill-dir>/scripts/unframe.mjs <command>`, where `<skill-dir>` is that folder (Node.js 20 or later, nothing to install). If Node.js is missing, follow the steps by hand and read the data in `scripts/lib/`.

**Do not edit, install, format or commit anything** unless the person asks for fixes. Write reports only where they agree; by default, answer in the conversation. `verify --out` writes screenshots, so point it to a temporary folder outside the project.

1. Scope: which pages, which visitors, which goal. If not given, take the home page and the most important task, and say so.
2. `detect .`, `scan .`, `icons scan .`, and `verify <url> --out <temporary folder> --full` if the site runs and Playwright is available. If it is not, do not install it: list the checks that could not be done.
3. Look at the screenshots. Complete the main task yourself with the keyboard and on a phone width.
4. Judge with [references/quality.md](references/quality.md) and [references/unslop.md](references/unslop.md). Use [references/accessibility.md](references/accessibility.md) and [references/performance.md](references/performance.md) for limits.
5. Separate **measured** (with number, place and tool), **observed** (seen in a screenshot or while using it) and **opinion**.

Report:

- Two sentences: overall state and the most important thing to do.
- What works and should survive any change.
- Findings, most important first: what, where, evidence, who is affected, fix, effort (small, medium, large). Ten good ones beat forty.
- Score table only if every category has evidence. Otherwise leave out the total.
- Not checked, and why.

Then offer the next step: `/polish` for details, `/unslop` for generic patterns, `/redesign` for structure, `/optimize` for speed.

## Reference files

Read a file when you reach its subject, not before.

- [references/quality.md](references/quality.md): browser checks, looking at screenshots, scoring, the final report
- [references/unslop.md](references/unslop.md): removing generic patterns, writing copy
- [references/slop-catalogue.md](references/slop-catalogue.md): looking up one generic pattern
- [references/accessibility.md](references/accessibility.md): before building controls and before finishing
- [references/performance.md](references/performance.md): loading, animation cost, measuring
- [references/responsive.md](references/responsive.md): phone and tablet layouts, large screens
- [references/existing-projects.md](references/existing-projects.md): before the first edit in a project that already exists
- [references/layout-and-colour.md](references/layout-and-colour.md): composition, grids, colour roles, images
- [references/typography.md](references/typography.md): choosing typefaces, setting text, loading fonts, other scripts
- [references/icons.md](references/icons.md): any interface icon
