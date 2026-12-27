<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/branding/banner-dark.webp" />
    <img src="assets/branding/banner-light.webp" width="860" alt="Unframe. One command. A different experience every time. Each letter is filled with a piece of a different website from this repository." />
  </picture>
</p>

<p align="center">
  An open-source creative development skill that brings art direction, distinctive interfaces, cinematic motion,<br />
  animated iconography and visual quality checks to AI coding agents.
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/github/license/shiridharKhatri/Unframe?color=ef5b25" alt="Licence" /></a>
  <a href="https://github.com/shiridharKhatri/Unframe/actions/workflows/ci.yml"><img src="https://github.com/shiridharKhatri/Unframe/actions/workflows/ci.yml/badge.svg?branch=main" alt="CI status" /></a>
  <a href="https://github.com/shiridharKhatri/Unframe/commits/main"><img src="https://img.shields.io/github/last-commit/shiridharKhatri/Unframe?color=15171a" alt="Last commit" /></a>
  <a href="https://github.com/shiridharKhatri/Unframe"><img src="https://img.shields.io/github/stars/shiridharKhatri/Unframe?color=15171a" alt="GitHub stars" /></a>
  <a href="package.json"><img src="https://img.shields.io/badge/node-%E2%89%A5%2020.11-15171a" alt="Node 20.11 or later" /></a>
</p>

<h3 align="center"><a href="https://unframe-48j.pages.dev/">Live Demo: unframe-48j.pages.dev</a></h3>

<p align="center">
  <a href="https://cdn.jsdelivr.net/gh/shiridharKhatri/Unframe@main/assets/demos/unframe-showreel.mp4"><img src="assets/demos/unframe-showreel.gif" width="860" alt="A mountain film, a printed magazine, a contour map, a still life gallery, a tool wall and a planner, all recorded from sites in this repository" /></a>
  <br />
  <sub>Everything here is a running site from this repository. <a href="https://cdn.jsdelivr.net/gh/shiridharKhatri/Unframe@main/assets/demos/unframe-showreel.mp4">Watch the full film</a> (34 s, silent). Click any preview below to see its film.</sub>
</p>

```bash
npx skills add shiridharKhatri/Unframe
```

Then ask your agent, in your own words:

```text
/everything A site for a violin maker in Cremona. Photos are in ./photos.
```

<p align="center">
  <a href="https://unframe-48j.pages.dev/">Live demo</a> ·
  <a href="#install">Install</a> ·
  <a href="docs/quick-start.md">First site in ten minutes</a> ·
  <a href="#commands">Commands</a> ·
  <a href="#examples">Examples</a> ·
  <a href="#documentation">Documentation</a> ·
  <a href="CONTRIBUTING.md">Contribute</a>
</p>

## Why it exists

Ask three agents for a landing page and you get the same page three times: a centred headline, a gradient, three cards, everything fading up. The agent is not short of skill. It is short of a point of view.

Unframe gives it one. A seeded engine picks a direction from 386 curated entries and rejects combinations that fight each other. The agent then builds it with real motion code, one consistent icon set and checks in a real browser. The next project starts somewhere else.

It is a set of plain [Agent Skills](https://agentskills.io): text, data and small scripts. No account, no server, no API key, no particular model.

## Same prompt. Different experiences.

> Create a premium trekking website for Nepal.

| A. A mountain film | B. An argument in print | C. A map you can read |
|:---:|:---:|:---:|
| <img src="assets/comparisons/nepal-a-cinematic.webp" alt="The word Nepal stands behind a snow peak at dawn, two walkers in front" /> | <img src="assets/comparisons/nepal-b-magazine.webp" alt="A pale magazine cover with a large serif headline above prayer flags" /> | <img src="assets/comparisons/nepal-c-topographic.webp" alt="A dark green contour map with a yellow route and a height slider" /> |
| <img src="assets/comparisons/nepal-a-section.webp" alt="A torn band of olive green with the word Grass and a running altitude" /> | <img src="assets/comparisons/nepal-b-section.webp" alt="A text column beside a tall photograph, chapter names above" /> | <img src="assets/comparisons/nepal-c-section.webp" alt="The map has moved to High Camp and shows its description" /> |
| [Open the film](https://unframe-48j.pages.dev/examples/one-brief/cinematic/) | [Open the magazine](https://unframe-48j.pages.dev/examples/one-brief/magazine/) | [Open the map](https://unframe-48j.pages.dev/examples/one-brief/topographic/) |
| `--seed 151` | `--seed 18` | `--seed 141` |

<details>
<summary><b>What is different, part by part</b></summary>

| | A | B | C |
|---|---|---|---|
| Opening | A title standing inside a layered landscape | A magazine cover with a claim as its headline | The map itself, ready to touch |
| Navigation | Name left, one action right | Chapter bar that shows how far you have read | Index tabs on the edge of the sheet |
| Typography | Bodoni Moda with Jost | Marcellus with Karla | Zilla Slab |
| Colour | Blue night, one band of first light | Snow white, dark green, slate | Forest floor, yellow route |
| Order | film, lead, climb, credits, stillness, walks | claim, three reasons, objection, answer, routes | sheet, stops, rubbing, practical, booking |
| Pictures | Cut-out layers, full frame | Framed plates with captions | Drawn contour lines, one hidden picture |
| Movement | Layers part, altitude runs as you climb, water | Text darkens as you read, pictures drift in their frames | The camera travels along the route, names follow the line |
| You can | Switch between three walks | Write to the office from a route | Trace a height, rub the map away |

</details>

How this was made, so that nobody has to guess: the three directions came out of the generator. We picked these three seeds from 160 because we wanted a film, a magazine and a map. Words, prices and pictures are shared, the company is invented, and a coding agent wrote the pages. [Watch them side by side](https://cdn.jsdelivr.net/gh/shiridharKhatri/Unframe@main/assets/demos/one-brief.mp4), read [the code](examples/one-brief), or print a direction yourself:

```bash
npm run unframe -- generate "Create a premium trekking website for Nepal." --seed 151
```

## Before and after

<p align="center">
  <a href="https://cdn.jsdelivr.net/gh/shiridharKhatri/Unframe@main/assets/demos/before-after.mp4"><img src="assets/demos/before-after.gif" width="860" alt="Left, a generic page with purple gradients and identical cards. Right, the same tool library as a wall of drawn tools. The same tool is searched and reserved on both sides" /></a>
</p>

A neighbourhood tool library, redesigned. Search, filters, reservations and the three-tool limit run on [the same file](examples/before-after/src/useLibrary.js) in both versions, and the same test passes on both. We wrote the page on the left ourselves, as the kind of page this project is against. Try both: [before](https://unframe-48j.pages.dev/examples/before-after/before/) and [after](https://unframe-48j.pages.dev/examples/before-after/after/).

## Motion and parallax

<p align="center">
  <a href="https://cdn.jsdelivr.net/gh/shiridharKhatri/Unframe@main/assets/demos/parallax-preview.mp4"><img src="assets/demos/parallax-preview.gif" width="640" alt="Scrolling through the expedition opening: stars fade, the mountain lights up and the forest rises in front of it" /></a>
</p>

Five independent layers from night to first light, scrolled forwards and backwards. The library documents **111 techniques, 90 of them with finished code**: depth scenes, line and letter reveals, image dissolves, pinned stories, shared elements, shaders and 3D.

```js
import { depthScene } from './motion/parallax.js';

const scene = depthScene('.landscape'); // layers carry data-depth="0" … "1.4"
scene.destroy();                        // puts everything back
```

The files are copied into your project and are yours. Most need no library. Text stays visible when a script fails, and reduced motion shows the finished state. [Motion](docs/motion-engine.md) · [Parallax](docs/parallax.md)

| Scroll storytelling | Interface transitions |
|:---:|:---:|
| <a href="https://cdn.jsdelivr.net/gh/shiridharKhatri/Unframe@main/assets/demos/scroll-storytelling.mp4"><img src="assets/demos/scroll-storytelling.gif" alt="A contour map travels along its route while the page scrolls" /></a> | <a href="https://cdn.jsdelivr.net/gh/shiridharKhatri/Unframe@main/assets/demos/interface-transitions.mp4"><img src="assets/demos/interface-transitions.gif" alt="Tools on a wall rearrange as they are filtered and reserved" /></a> |

## Icons that react

<p align="center">
  <a href="https://cdn.jsdelivr.net/gh/shiridharKhatri/Unframe@main/assets/demos/kubai-interactions.mp4"><img src="assets/demos/kubai-interactions.gif" width="640" alt="Kubai icons moving as the pointer passes over them" /></a>
</p>

Interface icons come from [Kubai Icons](https://icons.kubai.design/) only, in one style per project. They move because a control was hovered, focused, pressed or changed state, never in a loop. `/icons` moves a project over from Lucide, Heroicons, Font Awesome and others, and checks each name against the installed package. [Icons](docs/kubai-icons.md)

## Install

Requires Node.js. The current installer asks for 22.20 or later, the skills' own scripts for 20.11.

```bash
npx skills add shiridharKhatri/Unframe
```

It asks which of the fifteen skills you want and for which agents. **Tick every agent you use**: each one looks in its own folder, and a skill installed for one can be invisible to another. To skip the questions, name them:

```bash
npx skills add shiridharKhatri/Unframe --skill everything --agent claude-code --agent antigravity --yes
```

`--skill '*'` takes all of them, `--global` installs for all your projects. Everything else, including updates, removal, manual installs and local copies, is in [docs/installation.md](docs/installation.md).

### Agents

| Agent | You write | Status |
|---|---|---|
| Claude Code | `/everything …` | **Tested successfully**, 2.1.322 |
| Codex | `$everything …` | **Tested successfully**, 0.180.0 |
| Antigravity | `/everything …` | **Tested successfully**, command line 1.6.3 |
| Cursor, Cline | `/everything …` | Supported by installer |
| Windsurf | `@everything …` | Supported by installer |
| Gemini CLI, OpenCode | “Use the everything skill: …” | Supported by installer |
| GitHub Copilot, Kiro | `/everything …` | Supported by installer, may need a [copy step](docs/installation.md#kiro) |

“Tested” means the skill was loaded and ran in that agent. “Supported by installer” means it installs completely, but we have not run it there. If you have, [tell us](https://github.com/shiridharKhatri/Unframe/issues/new?template=agent_compatibility.yml). [Full matrix](docs/compatibility.md)

## Commands

Each skill is complete on its own. Take one or take all.

| Command | What it does |
|---|---|
| `/everything` | The whole job, from a sentence to a checked site |
| `/redesign` | New identity and layout, same functions |
| `/unslop` | Finds generic patterns and replaces them |
| `/surprise` | An unexpected direction that still works |
| `/remix` | Rebuilds in another direction, at least six parts different |
| `/animate` | Motion with a reason |
| `/parallax` | Layers with real depth |
| `/cinematic` | A story told by scrolling |
| `/immersive` | 3D and shaders, with a still fallback |
| `/kinetic` | Type as the main picture |
| `/transitions` | Movement between pages and views |
| `/icons` | One animated icon set |
| `/polish` | The last ten percent |
| `/audit` | A report with evidence, no changes |
| `/optimize` | Measure, then speed up |

Add modifiers to any of them:

```text
/redesign Our booking page. Keep the flow and the API. --preserve-brand
/everything A planner for a small workshop, used on a phone --minimal --mobile-first
/surprise A site for a night bakery --intensity 5 --seed 212
```

[Every command and modifier](docs/commands.md), with what is calculated and what the agent interprets.

## How it works

```mermaid
flowchart LR
  A[Your sentence] --> B[Agent reads SKILL.md]
  B --> C[Engine drafts directions<br/>from curated entries]
  C --> D[Rules reject clashes,<br/>memory rejects repeats]
  D --> E[Agent chooses, argues<br/>and builds]
  E --> F[Browser checks<br/>at nine widths]
  F -->|fix| E
  F --> G[Finished site]
```

**Different on purpose.** Openings, layouts and story order weigh most when two designs are compared, colour least. A recoloured page counts as the same page. `npm run test:diversity` generates 360 directions and fails if they cluster. [Design engine](docs/design-engine.md)

**Consistent when it should be.** The chosen direction is saved in your project, so a bug fix next week does not arrive with a new design. Nothing is uploaded. [Design memory](docs/design-memory.md)

**Checked, not assumed.** A source scan and browser checks look for overflow, contrast, focus, layout shift, console errors and 85 generic patterns. [Quality](docs/quality.md)

A seed fixes the direction, not the code. Two agents with the same seed get the same plan and write different pages. How good they are depends on the agent, the model and the material you give it.

## Examples

| | |
|:---:|:---:|
| <img src="assets/screenshots/expedition-hero.webp" alt="Manaslu at first light, the name behind the peak and forest in front" /> | <img src="assets/screenshots/photography-hero.webp" alt="Things that hold still, set in blue and brown around a still life of vases" /> |
| **[Himalayan expedition](examples/himalayan-expedition)** Night to dawn in five layers, route map, packing list<br />[Open live](https://unframe-48j.pages.dev/examples/himalayan-expedition/) | **[Still life photographer](examples/photography-portfolio)** Seven plates, a viewer, morning and evening light<br />[Open live](https://unframe-48j.pages.dev/examples/photography-portfolio/) |
| <img src="assets/screenshots/dashboard-main.webp" alt="Benchday, a day planner for a workshop in olive and orange" /> | <img src="assets/screenshots/showcase-home.webp" alt="The showcase in pink and red, dressed by seed 4" /> |
| **[Workshop planner](examples/productivity-dashboard)** Plain-language entry, capacity warnings, reordering, local data<br />[Open live](https://unframe-48j.pages.dev/examples/productivity-dashboard/) | **[Showcase](showcase)** Redesigns itself by seed, tries every effect<br />[Open live](https://unframe-48j.pages.dev/) |

<details>
<summary><b>More screenshots</b></summary>

| | |
|:---:|:---:|
| <img src="assets/screenshots/expedition-route.webp" alt="The route map with Samdo selected and a height profile" /> | <img src="assets/screenshots/expedition-destination.webp" alt="Above the weather: a peak in evening light" /> |
| <img src="assets/screenshots/photography-gallery.webp" alt="Pears and oranges in the gallery" /> | <img src="assets/screenshots/photography-fullscreen.webp" alt="Oranges at noon in the full-screen viewer" /> |
| <img src="assets/screenshots/photography-interaction.webp" alt="A slider between morning and evening light on the same vases" /> | <img src="assets/screenshots/dashboard-states.webp" alt="The planner warns that the day is too full and offers to move a job" /> |
| <img src="assets/screenshots/showcase-playground.webp" alt="The motion playground with eleven effects and a personality menu" /> | <img src="assets/screenshots/showcase-generator.webp" alt="One sentence, five answers from the generator" /> |

</details>

They hold up on phones, where parallax gets shorter and pinned scenes let go:

<p align="center">
  <a href="https://cdn.jsdelivr.net/gh/shiridharKhatri/Unframe@main/assets/demos/mobile-preview.mp4"><img src="assets/demos/mobile-preview.gif" width="640" alt="The expedition, the map and the tool wall on phone screens" /></a>
</p>

Run them on your own computer:

```bash
git clone https://github.com/shiridharKhatri/Unframe.git
```

```bash
cd Unframe && npm install && npm run dev
```

The showcase opens at http://localhost:5180 with the examples inside (Node 22.12 or later). Their companies and people are invented; the pictures were modelled and rendered for this repository. [About the examples](docs/examples.md)

## Documentation

| Start | Use | Understand |
|---|---|---|
| [Quick start](docs/quick-start.md) | [Commands and modifiers](docs/commands.md) | [Architecture](docs/architecture.md) |
| [Installation](docs/installation.md) | [Configuration](docs/configuration.md) | [Design engine](docs/design-engine.md) |
| [Agent compatibility](docs/compatibility.md) | [Motion](docs/motion-engine.md) and [parallax](docs/parallax.md) | [Design memory](docs/design-memory.md) |
| [FAQ](docs/faq.md) | [Kubai Icons](docs/kubai-icons.md) | [Quality checks](docs/quality.md) |
| [Troubleshooting](docs/troubleshooting.md) | [Frameworks](docs/frameworks.md) | [Decisions and evidence](docs/decisions.md) |

## Limits worth knowing

- Seven of the ten agents have only been checked as far as installation.
- React with Vite is built and tested here. Next.js, Vue, Svelte and Astro have [written guidance](docs/frameworks.md), not a tested project.
- Browser checks run in Chromium and WebKit, on an emulated phone. Automated accessibility checks find a part of the problems. Test with real people and devices.
- There is no release yet. The version is 0.1.0 and things can still move.

## Contributing

New directions, techniques and generic patterns are the most useful things to send. [CONTRIBUTING.md](CONTRIBUTING.md) shows where each one goes and how to test it. Please read the [code of conduct](CODE_OF_CONDUCT.md), report security problems [privately](SECURITY.md), and look at the [roadmap](ROADMAP.md) for what is open.

## Licence

[MIT](LICENSE), © 2026 Shiridhar Khatri. Libraries and typefaces keep their own licences, listed in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). GSAP, used by one optional helper and one example, is free of charge under its own terms, which are not an open-source licence.
