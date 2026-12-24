# Configuration

There is no configuration file. You steer with words, modifiers and a few optional switches.

## In your request

Plain sentences come first: “Keep our logo and the dark blue”, “no pinned sections”, “the map must be the opening”. [Modifiers](commands.md#modifiers) are shorthand for common wishes.

## Fixing one part

The generator can hold any part and vary the rest:

```bash
npm run unframe -- concepts "A ferry company in Norway" --lock hero:map-opening --avoid pinned
```

| Switch | Effect |
|---|---|
| `--lock slot:id` | Keeps this entry. Slots: `hero`, `layout`, `artDirection`, `navigation`, `personality`, `scrollStructure`, `typography`, `image`, `interaction`, `footer`, `colour`, `transition` |
| `--prefer trait` | Leans towards entries with this trait |
| `--avoid trait-or-id` | Excludes a trait or one entry |
| `--kind` | `marketing`, `commerce`, `editorial`, `portfolio`, `app`, `docs` or `experience`, when the brief does not make it clear |
| `--industry a,b` | The same for the industry |
| `--assets photo,video,three-d` | What you really have. Directions that need more are left out |

`list` shows all entries of a category, `show <id>` one of them in full.

These commands run in a clone of this repository. In your own project the same tool is `node <skill>/scripts/unframe.mjs`, where `<skill>` is the installed folder, for example `.claude/skills/everything`.

## Environment

| Variable | Effect |
|---|---|
| `UNFRAME_HOME` | Moves the personal memory from `~/.unframe` |
| `DISABLE_TELEMETRY=1` | For the `skills` installer, which is not part of this project |

Unframe itself sends nothing, so it has nothing to switch off.

## Files in your project

| File | Holds | Commit it? |
|---|---|---|
| `.unframe/design.json` | The chosen direction | If your team should share it, see [Design memory](design-memory.md) |
| `.unframe/review/` | Screenshots from browser checks | No |

Delete `.unframe/` at any time. The site does not depend on it.

## Icon style

One Kubai style per project: `line`, `duotone` or `layered`. Say it in your request, or pass `--format line` to `icons migrate`.
