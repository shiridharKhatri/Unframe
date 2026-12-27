# Decisions and evidence

What we looked at, what we chose, and what was checked. December 2026.

## Sources

| Question | Source |
|---|---|
| Skill format | [agentskills.io](https://agentskills.io) and its reference validator |
| Installer | [vercel-labs/skills](https://github.com/vercel-labs/skills), version 1.12.2 |
| Writing skills | [anthropics/skills](https://github.com/anthropics/skills), read for structure, nothing copied |
| Icons | [kubai087/kubai-icons](https://github.com/kubai087/kubai-icons), version 0.33.1 |
| Codex | [developers.openai.com/codex/skills](https://developers.openai.com/codex/skills) |
| Antigravity | [antigravity.google/docs/skills](https://antigravity.google/docs/skills) |
| Cursor | [cursor.com/docs/skills](https://cursor.com/docs/skills) |
| Gemini CLI | [geminicli.com/docs/cli/skills](https://geminicli.com/docs/cli/skills/) |
| GitHub Copilot | [code.visualstudio.com, Agent Skills](https://code.visualstudio.com/docs/agent-customization/agent-skills) |
| OpenCode | [opencode.ai/docs/skills](https://opencode.ai/docs/skills/) |
| Windsurf | [docs.windsurf.com, skills](https://docs.windsurf.com/windsurf/cascade/skills) |
| Cline | [docs.cline.bot, skills](https://docs.cline.bot/customization/skills) |
| Kiro | [kiro.dev/docs/skills](https://kiro.dev/docs/skills/) |
| Speed targets | [web.dev, Core Web Vitals](https://web.dev/articles/vitals) |

For Cursor, Gemini CLI, Copilot, OpenCode, Windsurf, Cline and Kiro we worked from search summaries of these pages, not from running the agents.

## Choices

**Fifteen complete skills from one source.** Someone may install only `/parallax`. A shared folder beside the skills would be missing then, so `npm run build` copies what each skill needs into it. The price is repetition in `skills/`, which is why nobody edits that folder by hand.

**Curated entries, not free text.** A model asked to “be original” drifts back to its favourites. A seeded choice from entries with rules does not, can be tested, and works with any model.

**Structure weighs more than colour.** The brief for this project was that a new palette on the same page is not a new design. The similarity weights say the same.

**Helpers without dependencies first.** Most effects use the browser alone. GSAP, Lenis, Motion and three.js are used where they earn their size.

**Plain files instead of a package.** The motion code is copied into your project. You can read it, change it and keep it.

**One icon library, strictly.** Mixed icon sets are one of the clearest signs of an assembled page.

## What was checked

An independent review found 15 faults in the first complete version, among them text effects that broke React elements and an icon migration that could write invalid code. All were fixed, with a test for each that a machine can check. The numbers below are from after that.

The commands are in [CONTRIBUTING](../CONTRIBUTING.md#commands). Results are written to `test-results/`.

Last full run: 24 December 2026, macOS, Node 22.19.

| Check | Result |
|---|---|
| Format, links, imports | 15 of 15 skills, also with the official validator |
| Unit tests | 52 of 52 |
| Links, anchors, pictures and commands in the documentation | no problems |
| Real installs into temporary projects | 8 of 8, one of them after the source folder was gone |
| Effects in Chromium and WebKit, desktop, phone and reduced motion | 92 of 92 in each of five setups |
| Nine pages of six sites at nine widths, keyboard, reduced motion, fast scrolling | no failures |
| Visitor journeys on those pages | 35 of 35 |
| Page with planted patterns | all 12 found |
| Page without them | none reported |

Lab numbers from those pages on one fast computer, served locally, at 390 and 1440 pixels: LCP at most 280 ms, CLS at most 0.05. They say little about a real network.

### Diversity

120 directions for each brief. Similarity runs from 0, nothing in common, to 1, identical.

| Brief | Unique | Clashes | Median similarity | 95th percentile | Most alike pair | Pairs with six or more changes |
|---|---|---|---|---|---|---|
| Trekking site | 120 | 0 | 0.16 | 0.40 | 0.76 | 99.9% |
| Photographer | 120 | 0 | 0.16 | 0.43 | 0.85 | 99.7% |
| Task dashboard | 120 | 0 | 0.20 | 0.51 | 0.93 | 99.1% |

Two random seeds can still land close together. `concepts`, `remix` and the memory exist to avoid that. This measures structure on paper, not how finished pages feel.

## Not verified

- Skills inside the Antigravity editor, Cursor, Gemini CLI, Copilot, OpenCode, Windsurf, Cline and Kiro.
- Projects in Next.js, Vue, Nuxt, Svelte, SvelteKit and Astro.
- Firefox, real phones and screen readers. Phone checks use an emulated phone.
- Speed for real visitors. All timings are lab numbers.
- Windows. The numbers above are from macOS; the same tests run on Ubuntu in [Actions](https://github.com/shiridharKhatri/Unframe/actions).
- Whether finished sites made by different models reach the same quality. We measured directions, not taste.
