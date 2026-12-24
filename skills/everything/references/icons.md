# Icons: Kubai

Interface icons come from [Kubai Icons](https://icons.kubai.design/) only. One library, one style per project, every icon able to move with purpose.

| Style | Import (React) | Suits | Icons in 0.33.1 |
|---|---|---|---|
| Line | `kubai-icons-react/line` | Tools, editorial, precise | 1463 |
| Two-tone | `kubai-icons-react/duotone` | Friendly products, flat colour | 822 |
| Layered | `kubai-icons-react` | Feature moments, larger sizes | 3168 |

Packages exist for plain JavaScript (`kubai-icons`, with a `<kubai-icon>` element), React, Vue, Svelte and Solid (`kubai-icons-react` and so on). In Astro and plain HTML use the element or the framework package you already have. Import single icons, not the whole set.

```jsx
import { Trash } from 'kubai-icons-react/line';

<button type="button" aria-label="Delete Tilicho day hike">
  <Trash size={18} trigger="parent" />
</button>
```

## Find the right name

```
node <skill-dir>/scripts/unframe.mjs icons scan .
```

checks names against the installed package. To look something up by hand, search `node_modules/kubai-icons/dist/line/icons.json` for a name or tag. Never guess an export. Styles do not contain the same icons: `check`, `x`, `plus` and `minus` exist in line only. Some common names do not exist in any style: use `triangle-alert` for alert, `settings` for gear, `chart-bar` for chart.

## When an icon is missing

1. Look for the same idea under another name or tag.
2. Use a clear text label. This is often better.
3. Draw it by following the [official Kubai drawing guidelines](https://github.com/kubai087/kubai-icons/blob/HEAD/SKILL.md) (line and two-tone have their own files under `styles/`). They are published under their own licence, so read them at the source and do not copy them into a repository.
4. Report it. Do not fill the gap with Lucide, Heroicons, an emoji, Iconify or an improvised SVG.

Brand marks (GitHub, Instagram, payment cards) are logos, not interface icons. Use the owner's official file.

## Movement

| Moment | How |
|---|---|
| Hover or focus on the control | `trigger="parent"`, or `trigger="auto"` which finds the closest button or link |
| Press, scroll entry, loading | React: `const [host, hover] = useIconMotion({ on: ['press', 'visible'], busy })`, then `<Bell hover={hover} />`. Elsewhere: `bindKubai(icon, { on: [...] })` |
| State such as starred or muted | `active` with `onActiveChange` in React, `icon.kubai.state(true)` in plain JavaScript |
| Success or error | Change the icon and the text together; play once with `press` |

- An icon moves because its control was used. No idle loops.
- In lists, bind to the row or the button, not to twenty icons at once.
- `data-kubai-still` on a container keeps icons quiet, for example in dense tables.
- Kubai follows `prefers-reduced-motion`. `bindKubai` jumps to the end state.

## Labels

- Icon-only controls need `aria-label` on the control, plus a tooltip for sighted people.
- Icons beside text are decorative; the library hides them from assistive technology. Use `title` only for an icon that carries meaning alone.
- State goes on the control: `aria-pressed`, `aria-expanded`, `aria-busy`.

## Replace another library

```
node <skill-dir>/scripts/unframe.mjs icons scan .
npm install kubai-icons kubai-icons-react
node <skill-dir>/scripts/unframe.mjs icons migrate .            # shows what would change
node <skill-dir>/scripts/unframe.mjs icons migrate . --force    # writes
node <skill-dir>/scripts/unframe.mjs icons prune .              # lists packages nothing mentions now; --force removes them from package.json
```

Migration keeps component names, props and labels, verifies every export, and leaves icons without an equivalent on their old import. Handle `NONE` and `HAND` lines yourself. Then run the project's build and look at the result, because sizes and visual weight differ. Remove old packages with the package manager only when `prune` lists them.
