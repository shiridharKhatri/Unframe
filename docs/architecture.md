# Architecture

Unframe is text, data and small scripts. An AI agent does the work; the repository gives it judgement, material and checks.

## Folders

| Folder | Holds |
|---|---|
| [`packages/`](../packages) | The code: design engine, memory, motion, icons, quality, command line |
| [`references/`](../references) | Guidance that agents read, one subject per file |
| [`skills-src/`](../skills-src) | The text of each skill, and [`skills.json`](../skills-src/skills.json), which says what each one carries |
| [`skills/`](../skills) | **Generated.** What the installer copies. Tracked, because the installer reads the repository |
| [`examples/`](../examples), [`showcase/`](../showcase) | Sites that use the real parts |
| [`tests/`](../tests), [`scripts/`](../scripts) | Checks, build and recording tools |

## Build pipeline

Someone may install only `/parallax`, so nothing can live beside the skills. `npm run build` copies what each skill needs into it:

```mermaid
flowchart LR
  A[skills-src/*.md] --> B[build-skills.mjs]
  C[skills.json] --> B
  D[references/*.md] --> B
  E[packages/*] --> B
  F[techniques.json<br/>slop.json] -->|become tables| B
  B --> G["skills/everything/<br/>and 14 more"]
  G --> H[SKILL.md]
  G --> I[references/]
  G --> J[scripts/unframe.mjs + lib/]
  G --> K[assets/motion/]
```

`npm run build -- --check` compares without writing. CI fails when `skills/` does not match its sources.

## How an agent finds and reads a skill

```mermaid
sequenceDiagram
  participant P as Person
  participant A as Agent
  participant S as Skill folder
  A->>S: at session start, name and description only
  P->>A: /everything A site for a violin maker
  A->>S: SKILL.md
  A->>S: node scripts/unframe.mjs concepts "…"
  S-->>A: three directions
  A->>S: references/typography.md, when it reaches that stage
  A->>S: copies the needed files from assets/motion/
  A-->>P: a running, checked site
```

This is progressive disclosure. An agent keeps fifteen short descriptions in mind, opens one `SKILL.md` of a page or two when called, and reads a reference only when it gets there. The large data files are never read whole: the script answers questions about them.

## Command line

Each skill carries [`unframe.mjs`](../packages/cli/unframe.mjs) with the parts it needs: `design`, `quality` or `icons`. A command whose part is missing says which skill has it. There are no dependencies. Only the browser checks need Playwright, taken from the project.

## Generating a direction

```mermaid
flowchart TD
  A[Brief and modifiers] --> B[Kind, industry, assets, intensity]
  S[Seed] --> C
  B --> C[Draft 40 combinations<br/>clashing entries are never offered]
  C --> D[Score coherence and fit]
  D --> E[Seed picks from the best 24]
  M[(Recent fingerprints)] --> F
  E --> F{Too close to<br/>earlier work?}
  F -->|yes, next seed| C
  F -->|no| G[Sections, techniques, OKLCH colours]
  G --> H[Markdown, JSON or CSS]
```

Details in [Design engine](design-engine.md) and [Design memory](design-memory.md).

## Tests

| Command | Proves |
|---|---|
| `npm run validate` | Each skill follows the format, its links resolve, its imports work alone |
| `npm test` | Engine, memory, icons, scan and planner logic |
| `npm run test:diversity` | 360 directions do not cluster |
| `npm run test:install` | Real installs into temporary projects, then every skill used from there |
| `npm run test:browser` | Every effect in Chromium and WebKit, then all sites at nine widths with visitor journeys |
| `npm run check:docs` | Links, anchors, images and commands in the documentation |

[CONTRIBUTING.md](../CONTRIBUTING.md) explains how to add to each part.
