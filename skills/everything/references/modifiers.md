# Modifiers

Write them after any Unframe command: `/everything A site for a violin maker --cinematic --intensity 4`.

**S** = the generator applies it by calculation. **A** = you, the agent, apply it while designing and building.

| Modifier | Effect | By |
|---|---|---|
| `--intensity 1-6` | Sets the motion level within the range allowed for the kind of site | S, A |
| `--seed value` | Same seed, brief and modifiers give the same direction. Numbers or words | S |
| `--cinematic` | Favours photography, layers and scroll scenes. Raises intensity to 4 for sites, never for tools | S, A |
| `--experimental` | Favours unusual layouts and type-led openings. Raises intensity to 5 | S, A |
| `--minimal` | Favours sparse, calm, flat entries and lower intensity | S, A |
| `--performance` | Excludes WebGL and costly entries. You also keep budgets tight | S, A |
| `--mobile-first` | Excludes pinned and pointer-led entries. You design the phone first | S, A |
| `--no-webgl` | Excludes WebGL and 3D | S, A |
| `--no-animation` | Intensity 0: no techniques. You keep instant state changes | S, A |
| `--surprise` | Prefers unusual combinations that still pass every rule | S |
| `--remix` | Moves away from the saved direction | S |
| `--preserve-brand` | Keeps logo, colours, typefaces and tone; everything else may change. You collect the brand from the project and pass `--lock` for matching entries | A |

More for the script: `--kind`, `--industry`, `--assets`, `--prefer`, `--avoid`, `--lock slot:id`. Run `unframe help`.

When modifiers disagree, the more careful one wins: `--no-animation` beats `--cinematic`, `--performance` beats `--experimental`. Accessibility and existing behaviour are never switched off by a modifier.
