---
name: icons
description: Adds, unifies or migrates interface icons to Kubai Icons, with verified names, hover, focus, press and state animation, accessible labels and reduced motion, replacing Lucide, Heroicons, Feather, Font Awesome, Material, Tabler, Phosphor or emoji. Use when someone types /icons or asks for animated icons, a consistent icon set, or an icon library migration.
---

# Icons

One set, one style, each icon with a reason to be there.

{{paths}}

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
