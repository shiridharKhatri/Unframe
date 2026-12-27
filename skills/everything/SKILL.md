---
name: everything
description: Designs, builds, animates and checks a complete website or web app frontend from one request, or redesigns an existing one without breaking what it does. Use when someone types /everything, or asks for a distinctive, creative, animated or non-generic site, landing page, portfolio, shop or app interface and wants it finished rather than planned. Accepts modifiers such as --cinematic, --minimal, --intensity 1-6, --seed, --preserve-brand, --no-webgl and --no-animation.
license: MIT
compatibility: For coding agents that read Agent Skills. Node.js 20+ runs the bundled scripts. Browser checks also need Playwright in the project.
metadata:
  version: "0.1.0"
  collection: unframe
---

# Everything

Take a brief to a finished, checked frontend in one go. The result should look made for this one subject and could not be swapped onto another.

Paths in this file are relative to the folder that contains it. Commands in `code` such as `concepts` are run from the project root as `node <skill-dir>/scripts/unframe.mjs <command>`, where `<skill-dir>` is that folder (Node.js 20 or later, nothing to install). If Node.js is missing, follow the steps by hand and read the data in `scripts/lib/`.

## Working rules

- Make routine decisions yourself and state them in a line. Ask only when the answer changes the business meaning, risks existing work, or needs something only the person has. Ask once, all questions together.
- Look before changing. Existing functions, content and uncommitted work are protected: [references/existing-projects.md](references/existing-projects.md).
- Real content only. No invented customers, numbers, quotes or awards. Mark gaps for the person.
- Choose few effects and do them well. This skill contains far more than one page needs.
- Interface icons come from Kubai Icons only: [references/icons.md](references/icons.md).
- A request for a small fix in a project with a saved identity is a small fix. Run `inspect`, keep the design, change only what was asked.
- Read a reference when you reach its stage, not all at the start.
- One direction at a time. If another design skill is active for the same job, take the direction from this one: two mixed together give an average.

## A site that already exists

"Make this look better" means a redesign, unless the person names one small thing or wants to keep the look. Recolouring the old blocks is the most common way to fail. Before the first edit, write down what **stays** (functions, links, forms, facts) and which block shapes **go** (the opening, the card grids, the section order). Structure first, in greys, then type and colour. Steps: [references/existing-projects.md](references/existing-projects.md), "When the look should change".

## Stages

Keep a checklist. Skip a stage only when it does not apply, and say so at the end.

**Understand**
1. *Discovery.* What is it, who comes, what do they want to do, what must they remember. Read modifiers: [references/modifiers.md](references/modifiers.md).
2. *Codebase.* `detect .`, then read the layout, main pages, styles, and content. Run existing tests and note failures.
3. *Brand and audience.* Logo, colours, type, tone, languages, devices, constraints.
4. *Visual research.* Ten concrete things from the subject's world. References from outside the web if you can look.
5. *Existing design.* What to keep, what holds it back. Screenshots of before, if possible.
6. *Generic patterns.* `scan .` and [references/unslop.md](references/unslop.md).

**Decide** ([references/direction.md](references/direction.md))

7. *Fingerprint.* `history`, so this one differs from recent work.
8. *Three concepts.* `concepts "<brief>"`. Different openings, layouts and story structures. Three sentences each.
9. *Selection.* Choose the one that serves the visitor best and belongs most to the subject. Say why in two sentences.
10. *Typography.* [references/typography.md](references/typography.md)
11. *Colour.* [references/layout-and-colour.md](references/layout-and-colour.md). `generate ... --format css` gives checked tokens.
12. *Layout.* Sketch every section in words or ASCII before code. No two neighbours with the same structure.
13. *Assets.* List every picture: source, licence, crop per screen, size. No placeholders. No pictures available means a direction without pictures.
14. *Responsive plan.* The phone composition, designed for itself: [references/responsive.md](references/responsive.md)
15. *Motion personality and level.* [references/motion.md](references/motion.md)
16. *Storyboard.* `storyboard "<brief and modifiers>" --seed n`, then edit for the real content. Mark the still moments: [references/storytelling.md](references/storytelling.md)
17. *Depth and scroll choreography*, if the storyboard has any: [references/parallax.md](references/parallax.md)
18. *Icons.* Which controls need one, which style, exact export names.

**Build**

19. *Implementation.* The still, complete, semantic page first. Tokens as custom properties. Then motion from `assets/motion/`: [references/frameworks.md](references/frameworks.md)
20. *States.* Hover, focus, active, disabled, loading, empty, error, success, long text: [references/interactions.md](references/interactions.md)
21. *Page transitions*, where there is more than one view.
22. *Immersive effects*, only when the concept needs them: [references/immersive.md](references/immersive.md)

**Check** ([references/quality.md](references/quality.md))

23. *Accessibility.* [references/accessibility.md](references/accessibility.md)
24. *Performance.* [references/performance.md](references/performance.md)
25. *Browser.* `verify <url> --out .unframe/review --full`
26. *Screenshots.* Look at them. If `verify` cannot run, use your own browser tool: open the page, take pictures at 390 and 1280px, top and middle. If you cannot look at all, say so.
27. *Improve.* Weakest category first, up to three rounds.
28. *Final verification.* Build, lint and existing tests, compared with stage 2. `scan .` again.

**Finish**

29. *Memory.* `save "<brief>" --seed n` with the brief and modifiers of stage 8, word for word. A seed belongs to its brief: with other words it is another design. `save` prints the direction, so check that it is yours.
30. *Report.* Short: direction and reason, how to run it, what was checked and how, what was not, known limits.

## Technology for new projects

If the person has no preference: React, Vite, JavaScript, plain CSS with custom properties, Fontsource fonts, Kubai Icons, GSAP only when a pinned story needs it. A page with little interaction can be plain HTML and CSS. In an existing project use what is there.

## Before you call it done

`scan .` again, and look at the page as a stranger. These give a page away even when each looks tasteful. Remove them, or say in the report which fact about the subject asks for them:

- Small labels in monospace or spaced capitals. "01 / 02 / 03" on things that have no order.
- Every section built alike: heading, a line of text, a grid of equal boxes. A headline beside a card with three figures. Three steps with icons.
- Near-black or cream with one accent colour and an elegant serif, one word in italics.
- Hairline boxes, pills, badges and status dots, above all the same set repeated on every row.
- Everything fading up. Dots that pulse. Grain and glow.
- Words any competitor could use, and numbers nobody gave you.

## Done means

The site runs, every link and control does something real, it works at 320px, with a keyboard and with reduced motion, and the build passes. Anything short of that is named in the report.

## Reference files

Read a file when you reach its subject, not before.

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
- [references/existing-projects.md](references/existing-projects.md): before the first edit in a project that already exists
- [references/quality.md](references/quality.md): browser checks, looking at screenshots, scoring, the final report
- [references/modifiers.md](references/modifiers.md): when the request contains --options
- [references/technique-index.md](references/technique-index.md): finding a technique and its function
- [references/slop-catalogue.md](references/slop-catalogue.md): looking up one generic pattern
