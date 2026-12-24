# Design engine

The engine turns a brief and a seed into a design direction: a set of decisions that fit together. It uses no model and no network.

## What it chooses from

| Part | Entries | Part | Entries |
|---|---|---|---|
| Openings | 50 | Navigation | 25 |
| Art directions | 46 | Scroll structures | 21 |
| Type pairings | 40 | Motion personalities | 20 |
| Colour strategies | 40 | Transitions | 20 |
| Layouts | 35 | Image treatments | 30 |
| Interactions | 30 | Footers | 29 |

386 in all, in [plain JSON files](../packages/design-engine/data).

## An entry

```json
{
  "id": "split-tension",
  "name": "Split Tension",
  "description": "Two unequal halves disagree: one still, one moving, joined by the headline.",
  "visual": ["38/62 split", "headline crossing the seam", "opposing colour fields"],
  "industries": ["fashion", "agency", "automotive", "commerce", "food"],
  "kinds": ["marketing", "commerce", "portfolio"],
  "traits": ["asymmetric", "photo", "layered"],
  "avoid": ["centered"],
  "intensity": [2, 4],
  "layout": "Two grid tracks with overlap column",
  "responsive": "Stack with the seam horizontal and headline still crossing it",
  "accessibility": "Headline must pass contrast on both fields",
  "cost": "low",
  "implementation": "Overlap with grid-column spans, not absolute offsets, so text can grow."
}
```

`traits` decide what goes together, `avoid` names traits or ids it cannot share a page with, `intensity` is the range of motion it suits. Some files add a field: `palette` for colours, `type` for typefaces, `tokens` for motion personalities, `story` for scroll structures.

## How it chooses

1. **Read the brief.** Kind of site, industry, audience, tone, modifiers. `--kind` and `--industry` overrule the guess.
2. **Draft 40 combinations**, slot by slot, starting with the art direction. Entries that clash with what is already chosen are not offered. Industry, traits, intensity and available pictures change the odds.
3. **Score** how much the parts speak with one voice and suit the brief.
4. **Let the seed pick** from the best 24.
5. **Plan sections** from the story structure, with a deliberate pause on scenic pages, and one or two signature techniques.
6. **Compute colours** in OKLCH and adjust them until text reaches 4.5:1.

Rules for clashes are in [`rules.json`](../packages/design-engine/data/rules.json): pairs that fight, traits a page can have only once, and traits a kind of site must not have, such as pinned film scenes in a tool.

## Seeds

All randomness comes from one [small generator](../packages/design-engine/src/rng.js), started with the seed. The same seed, brief and modifiers give the same direction on any computer, as long as the data and engine are the same version. A seed can be a number or a word. Without one, a fresh one is drawn and printed.

```bash
npm run unframe -- generate "A ferry company in Norway" --seed 12
```

```bash
npm run unframe -- generate "A ferry company in Norway" --seed 12 --format css
```

## Fingerprints and similarity

A direction leaves a fingerprint: the ids of its parts, its section order, seed and date. Two fingerprints are compared part by part:

| Part | Weight | Part | Weight |
|---|---|---|---|
| Opening | 0.16 | Scroll structure | 0.08 |
| Layout | 0.16 | Typography | 0.07 |
| Art direction | 0.14 | Image treatment | 0.05 |
| Section order | 0.10 | Interaction, footer | 0.03 each |
| Navigation, personality | 0.08 each | Colour | 0.02 |

Equal entries count fully, different ones with shared traits count up to half, section order by its longest common sequence. The result runs from 0 to 1. A recoloured page scores 0.98: the same design.

`concepts` and `remix` ask for at least six changed parts, always including structure. A new project avoids recent fingerprints from [the memory](design-memory.md).

`npm run test:diversity` generates 120 directions for each of three briefs and fails if they cluster. Results are in [Decisions](decisions.md#diversity).

## Add a direction

1. Add an entry to a file in `packages/design-engine/data`. The id must be new across all files, techniques included.
2. Give it a reason to exist beside its neighbours. A colour variant is not an entry.
3. Run the checks:

```bash
npm run build && npm test && npm run test:diversity
```

## Honest limits

The engine proposes; it cannot see your subject. The skill tells the agent to argue with the result, replace what does not belong and record why. How good the finished page is depends on the agent, the model and the material you give it.
