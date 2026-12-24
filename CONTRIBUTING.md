# Contributing

Thank you for looking in. The most useful things to send are a design entry from a field you know, a technique with working code, a generic pattern you keep seeing, and [a report from an agent we have not tested](https://github.com/shiridharKhatri/Unframe/issues/new?template=agent_compatibility.yml).

For something large, open an issue first, so that nobody works for nothing. Everyone here follows the [code of conduct](CODE_OF_CONDUCT.md).

## Set up

You need Node.js 22.12 or later. The skills themselves must keep running on 20.11.

```bash
git clone https://github.com/shiridharKhatri/Unframe.git && cd Unframe
```

```bash
npm install && npx playwright install chromium webkit
```

```bash
npm run dev
```

## Structure

| Folder | Holds |
|---|---|
| `packages/` | the code: design engine, memory, motion, quality, icons, command line |
| `references/` | guidance that agents read |
| `skills-src/` | the text of each skill, and `skills.json` with what each one carries |
| `skills/` | **generated.** Built from the three folders above, committed so that the installer finds it |
| `examples/`, `showcase/` | sites that use the real parts |
| `tests/`, `scripts/` | checks and tools |

Edit the sources, then run `npm run build`. Never edit `skills/`.

## Commands

| Command | Does |
|---|---|
| `npm run build` | writes `skills/` |
| `npm run validate` | checks format, links and imports of every skill; `-- --official` adds the reference validator, needs `uvx` |
| `npm test` | unit tests |
| `npm run test:diversity` | 360 directions in three briefs |
| `npm run test:install` | real installs into temporary projects |
| `npm run test:browser` | every effect in Chromium and WebKit, then all sites; `-- --effects`, `-- --sites`, `-- --only name`, and `-- --slow 3` for a slower processor |
| `npm run check:docs` | links, anchors, pictures and commands in the documentation |
| `npm run test:all` | all of the above |
| `npm run dev` | the showcase |

## Where things go

| You add | Edit | Then |
|---|---|---|
| A design entry | `packages/design-engine/data/` | [steps](docs/design-engine.md#add-a-direction) |
| A technique | `packages/motion-engine/` | [steps](docs/motion-engine.md#add-a-technique) |
| A generic pattern | `packages/quality-engine/data/slop.json` | a planted case in `tests/fixtures/` if a script finds it |
| Icon names | `packages/icon-engine/data/aliases.json` | `npm test` |
| A skill | `skills-src/<name>.md` and an entry in `skills-src/skills.json` | build, validate, add it to [the commands](docs/commands.md) |
| An example | `examples/<name>/` | [steps](docs/examples.md#add-an-example) |

To try your version in an agent, install it from the folder: `npx skills add ./Unframe --skill everything`.

## Rules

- **A design entry** needs a reason to exist beside the others, traits, clashes and a phone behaviour. Colour variants of an existing entry are not entries.
- **An effect** keeps content visible without it, returns `destroy()`, handles reduced motion, and has a case in `tests/effects/cases.jsx`.
- **A generic pattern** says when it is acceptable. If a script cannot decide it, mark it as judgement.
- **Icons** in anything we ship come from Kubai Icons.
- **Claims** in the docs match a test, or say that they do not.
- Skill texts stay short. Detail belongs in `references/`.
- No code or text copied from other skills. Name the source when you build on an idea.

## Send it

Work on a branch, keep one subject per pull request, and commit `skills/` together with its sources. Commit messages start with `feat:`, `fix:`, `docs:`, `test:` or `ci:`. [The architecture](docs/architecture.md) helps to find your way.

## Pictures

Scripts in `scripts/assets/` render them with Blender and `cwebp`. Do not add pictures without a licence that allows this repository to pass them on.
