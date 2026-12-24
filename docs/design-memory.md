# Design memory

Unframe remembers which direction a project settled on, so a bug fix next week does not come with a new design. It also remembers recent fingerprints, so your next project looks different.

## Where it is

| File | Holds |
|---|---|
| `.unframe/design.json` in your project | the chosen direction and its history |
| `~/.unframe/history.json` | fingerprints of recent work |

Nothing is uploaded. There is no telemetry.

## What is stored

Names of catalogue entries, a seed, an intensity, section names, a date, and from the brief only the derived kind, industries, audience group and modifiers. Never your words, code, file names or keys. Anything that does not match the expected form is dropped when read and when written.

## Use it

```bash
node <skill>/scripts/unframe.mjs inspect
node <skill>/scripts/unframe.mjs export --out design.json
node <skill>/scripts/unframe.mjs import design.json
node <skill>/scripts/unframe.mjs reset --scope project --force
```

`--no-history` ignores it once. `UNFRAME_HOME` moves the personal file.

`.unframe/` holds its own `.gitignore`, so it stays out of your commits. To share the direction with a team, add that one file on purpose: `git add -f .unframe/design.json`.

A seed belongs to the brief and modifiers it was made with. `save` and `storyboard` refuse a seed without a brief, unless the project already has a saved one.

If a file is damaged, it is set aside as `design.json.corrupt-…` and work goes on. If the disk is read-only, generation still works, and `save` says that nothing was saved and ends with an error code.
