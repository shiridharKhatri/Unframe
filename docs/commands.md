# Commands and modifiers

A command is a skill name followed by what you want in your own words. There is no strict syntax: arguments are sentences, file names and addresses.

| Agent | Write |
|---|---|
| Claude Code, Antigravity, Cursor, Cline, Copilot, Kiro | `/everything …` |
| Codex | `$everything …` |
| Windsurf | `@everything …` |
| Gemini CLI, OpenCode | “Use the everything skill: …” |

Each skill is complete on its own. `/unslop` and the others below work without `/everything` installed.

| | |
|---|---|
| Whole sites | [`/everything`](#everything) [`/redesign`](#redesign) [`/surprise`](#surprise) [`/remix`](#remix) |
| Movement | [`/animate`](#animate) [`/parallax`](#parallax) [`/cinematic`](#cinematic) [`/immersive`](#immersive) [`/kinetic`](#kinetic) [`/transitions`](#transitions) |
| Care | [`/unslop`](#unslop) [`/icons`](#icons) [`/polish`](#polish) [`/audit`](#audit) [`/optimize`](#optimize) |

## /everything

Takes a request from a sentence to a finished, checked site. Reads the folder, drafts three concepts, picks one and says why, builds the still page first, then motion, then checks it in a browser.

```text
/everything A site for a violin maker in Cremona. Photos are in ./photos. --cinematic
```

- **Use it for:** A new site; an app interface; a page where you want the whole job done.
- **Tell it:** What the site is for, and any material you have.
- **Know this:** A long session. It is only as good as the material, the model and your agent. It will not invent customers, numbers or awards, so expect marked gaps.
- **More:** [Quick start](quick-start.md) · [the skill itself](../skills/everything/SKILL.md)

## /redesign

Gives an existing site a new identity, layout and motion, and keeps features, content, routes, forms, sign-in, payments and data.

```text
/redesign Our booking page looks like every other one. Keep the flow and the API. --preserve-brand
```

- **Use it for:** A site that works but looks like every other one.
- **Tell it:** What must stay, what bothers you.
- **Know this:** Commit first. It runs your tests, but it cannot know about behaviour no test covers.
- **More:** [Quality checks](quality.md) · [the skill itself](../skills/redesign/SKILL.md)

## /unslop

Finds patterns nobody chose, such as purple gradients, identical cards, fade-ups everywhere and empty phrases, and replaces them.

```text
/unslop the pricing page
```

- **Use it for:** A page that looks generated; a page that is fine but bland.
- **Tell it:** A page or folder, or nothing for the whole project.
- **Know this:** A finding is a question. Some fit your subject and stay. If most problems are structural, it suggests `/redesign` instead of starting one.
- **More:** [Quality checks](quality.md) · [the skill itself](../skills/unslop/SKILL.md)

## /surprise

Builds an unusual direction that still passes every rule on use, contrast and compatibility.

```text
/surprise A site for a night bakery --intensity 5
```

- **Use it for:** Full creative freedom; a subject whose sector all looks the same.
- **Tell it:** The subject.
- **Know this:** Unusual is not always right for the audience. Use `/remix` if it misses.
- **More:** [Design engine](design-engine.md) · [the skill itself](../skills/surprise/SKILL.md)

## /remix

Rebuilds in another direction with at least six parts different, among them opening, layout and story order. Shows the comparison.

```text
/remix keep the map, change the rest
```

- **Use it for:** A second version; “something completely different”.
- **Tell it:** What to keep, or a seed.
- **Know this:** Replaces the pages that are there. It asks about a branch or tells you how to go back.
- **More:** [Design memory](design-memory.md) · [the skill itself](../skills/remix/SKILL.md)

## /animate

Adds movement that explains or responds: entrances, scroll scenes, hover and press feedback.

```text
/animate the project list, so that filtering makes sense
```

- **Use it for:** A finished page that feels dead; uniform fade-ups.
- **Tell it:** What should move, or nothing for a proposal.
- **Know this:** Does not change the layout. Chooses few effects on purpose.
- **More:** [Motion engine](motion-engine.md) · [the skill itself](../skills/animate/SKILL.md)

## /parallax

Builds a scene from layers with real distances, with a lighter version for phones.

```text
/parallax the hero, using hero-front.png, hero-mid.png and sky.jpg
```

- **Use it for:** Landscapes, products, anything with near and far.
- **Tell it:** The pictures, ideally as separate layers.
- **Know this:** Without layered pictures it uses a depth map, drawn shapes or type. It does not fake depth by stacking one photo.
- **More:** [Parallax](parallax.md) · [the skill itself](../skills/parallax/SKILL.md)

## /cinematic

Turns a page into a story told by scrolling, from a storyboard: pinned scenes, depth, sequences, route maps.

```text
/cinematic the story of how the bridge was built, five moments
```

- **Use it for:** Expeditions, products, reports with a plot.
- **Tell it:** The story, or the page.
- **Know this:** Wrong for tools and for pages people visit daily. Never takes over the scroll wheel.
- **More:** [Motion engine](motion-engine.md) · [the skill itself](../skills/cinematic/SKILL.md)

## /immersive

Adds 3D and shader scenes that load late, clean up after themselves and have a still fallback.

```text
/immersive show how the lamp comes apart, model in ./lamp.glb
```

- **Use it for:** Product models, terrain, water, data in space.
- **Tell it:** The subject, and a model file if you have one.
- **Know this:** Costs download and battery. It does not model your product; bring a file or accept simple shapes.
- **More:** [Motion engine](motion-engine.md) · [the skill itself](../skills/immersive/SKILL.md)

## /kinetic

Makes type the main picture: scale, variable fonts, letters and lines that move, text on paths.

```text
/kinetic the opening. The sentence is “We repair what others throw away.”
```

- **Use it for:** No photographs; a strong sentence; events and studios.
- **Tell it:** The words.
- **Know this:** Text stays selectable and readable, which rules out some tricks.
- **More:** [Motion engine](motion-engine.md) · [the skill itself](../skills/kinetic/SKILL.md)

## /transitions

Connects pages and views: shared elements, directional moves, curtains, rearranging layouts.

```text
/transitions from the gallery to a project page
```

- **Use it for:** Gallery to detail, tabs, filters, wizard steps.
- **Tell it:** From where to where.
- **Know this:** Uses the View Transitions API. Browsers without it switch at once.
- **More:** [Motion engine](motion-engine.md) · [the skill itself](../skills/transitions/SKILL.md)

## /icons

Brings all interface icons to Kubai Icons in one style, with names, states and motion.

```text
/icons use the line style
```

- **Use it for:** Mixed icon sets; a move from Lucide, Heroicons, Feather, Font Awesome, Material, Tabler or Phosphor.
- **Tell it:** `scan` only, or a style.
- **Know this:** Adds a package and asks first if you did not order a migration. Icon fonts, inline SVG and re-exports are listed for you, not changed by script. Brand logos stay.
- **More:** [Kubai Icons](kubai-icons.md) · [the skill itself](../skills/icons/SKILL.md)

## /polish

Finishes spacing, alignment, type details, states, small screens and edge cases without changing the identity.

```text
/polish the contact form
```

- **Use it for:** Before launch; “nearly there”.
- **Tell it:** A page or component.
- **Know this:** Will not fix a weak idea. That is `/redesign`.
- **More:** [Quality checks](quality.md) · [the skill itself](../skills/polish/SKILL.md)

## /audit

Reports findings with evidence, most important first. Changes nothing.

```text
/audit http://localhost:3000
```

- **Use it for:** A second opinion; before deciding between polish and redesign.
- **Tell it:** An address or a page.
- **Know this:** Without Playwright and a running site it reads code only and says what it could not check. No certificate of accessibility.
- **More:** [Quality checks](quality.md) · [the skill itself](../skills/audit/SKILL.md)

## /optimize

Measures, changes one thing, measures again. Keeps the look and the signature effects.

```text
/optimize the home page, LCP is bad on phones
```

- **Use it for:** Slow loading, layout shift, rough scrolling.
- **Tell it:** A page, or the number you want better.
- **Know this:** Lab numbers from one computer. Real visitors decide whether you meet the targets.
- **More:** [Performance](quality.md#performance) · [the skill itself](../skills/optimize/SKILL.md)

## Modifiers

**Script** means the generator applies it by calculation, the same way each time. **Agent** means the agent interprets it while designing and building.

| Modifier | Effect | Applied by |
|---|---|---|
| `--intensity 1-6` | how much moves | script and agent |
| `--seed value` | same seed, brief and modifiers give the same direction | script |
| `--cinematic` | photography, layers, scroll scenes; never raises motion in tools | script and agent |
| `--experimental` | unusual layouts, intensity 5 | script and agent |
| `--minimal` | sparse and calm | script and agent |
| `--performance` | no WebGL or costly entries, tight budgets | script and agent |
| `--mobile-first` | no pinned or pointer-led ideas; the phone is designed first | script and agent |
| `--no-webgl` | no 3D | script and agent |
| `--no-animation` | instant state changes only | script and agent |
| `--surprise` | unusual combinations that pass every rule | script |
| `--remix` | moves away from the saved direction | script |
| `--preserve-brand` | logo, colours, type and tone stay | agent |

When two disagree, the more careful one wins.

Seeds fix the direction, not the code. Two agents with the same seed get the same plan and will still write different pages. The generator has more switches, such as `--lock` and `--avoid`: see [Configuration](configuration.md).

## The script

Every skill carries `scripts/unframe.mjs`, or the parts of it that it needs. You can run it yourself:

```bash
npm run unframe -- generate "A ferry company in Norway" --seed 12
```

`npm run unframe -- help` lists everything.
