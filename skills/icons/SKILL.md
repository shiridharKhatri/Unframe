---
name: icons
description: Adds, unifies or migrates interface icons to Kubai Icons, with verified names, hover, focus, press and state animation, accessible labels and reduced motion, replacing Lucide, Heroicons, Feather, Font Awesome, Material, Tabler, Phosphor or emoji. Use when someone types /icons or asks for animated icons, a consistent icon set, or an icon library migration.
license: MIT
compatibility: For coding agents that read Agent Skills. Node.js 20+ runs the bundled scripts. Browser checks also need Playwright in the project.
metadata:
  version: "0.1.0"
  collection: unframe
---

# Icons

One set, one style, each icon with a reason to be there.

Paths in this file are relative to the folder that contains it. Commands in `code` such as `icons scan` are run from the project root as `node <skill-dir>/scripts/unframe.mjs <command>`, where `<skill-dir>` is that folder (Node.js 20 or later, nothing to install). If Node.js is missing, follow the steps by hand and read the data in `scripts/lib/`.

1. Read [references/icons.md](references/icons.md).
2. `icons scan .` lists libraries, Kubai equivalents, icons without one, and controls without a name.
3. Choose one style for the project: line for tools and editorial, duotone for flat friendly products, layered for few and large icons. Pass it with `--format`.
4. Install `kubai-icons` and the package for the framework with the project's package manager. Ask first if the person has not asked for a migration.
5. `icons migrate .` shows the plan; add `--force` to write. Fix lines marked `NONE` and `HAND` yourself.
6. For icons that do not exist: another Kubai name, a text label, or a new icon drawn by the official guidelines. Never a substitute from another set, and never an emoji. Tell the person.
7. Connect motion to the control: `trigger="parent"` or `"auto"`, `useIconMotion` for press, loading and arrival, `active` for toggles. State glyphs such as chevrons and checks may stay still.
8. Name every icon-only control. Hide decorative icons from assistive technology.
9. Remove icons that only decorate a text label nobody misunderstands.
10. Build, look at sizes and alignment, test with a keyboard and with reduced motion, then `icons prune .` and remove unused packages.

Report: replaced, kept (brand marks), missing, and packages that can go.

## Reference files

Read a file when you reach its subject, not before.

- [references/icons.md](references/icons.md): any interface icon
- [references/accessibility.md](references/accessibility.md): before building controls and before finishing
- [references/existing-projects.md](references/existing-projects.md): before the first edit in a project that already exists
