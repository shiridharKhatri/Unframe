# Kubai Icons

Interface icons come from [Kubai Icons](https://icons.kubai.design/) only. Unframe checks every name against the installed package, because a guessed name breaks the build. The [live showcase](https://unframe-48j.pages.dev/) has a sheet of them to try.

Install it in a React project:

```bash
npm install kubai-icons kubai-icons-react
```

```jsx
import { Compass } from 'kubai-icons-react/line';

<a href="#route"><Compass size={20} trigger="parent" aria-hidden="true" /> Route</a>
```

`trigger="parent"` plays the icon when its link is hovered or focused. `/line`, `/duotone` and the plain import are the three styles. Use one per project.

## Move a project over

`/icons` does this for you. The steps behind it, where `<skill>` is the installed folder:

| Command | Does |
|---|---|
| `node <skill>/scripts/unframe.mjs icons scan .` | Lists icon libraries, matches, gaps and buttons without a name |
| `node <skill>/scripts/unframe.mjs icons migrate .` | Shows the changes |
| `node <skill>/scripts/unframe.mjs icons migrate . --force` | Writes them |
| `node <skill>/scripts/unframe.mjs icons prune .` | Finds icon packages nobody uses any more |

`migrate` shows the changes first and writes only with `--force`. It keeps props and labels, and leaves an icon on its old library when Kubai has no match, so you can decide. Commit first: it tells you when a file it wants to change holds uncommitted work. Lines marked `HAND` are what it does not touch, such as re-exports, `require()`, types, icon fonts and inline SVG. Folders written by a build and `public`, `static` and `vendor` are skipped.

`prune` lists icon packages that nothing mentions any more, in code, styles, HTML, content or configuration, and says where the others are still used. With `--force` it removes the unused ones from `package.json`; your package manager then updates the lock file.

## When an icon does not exist

Another Kubai icon with the same meaning, then a plain text label, then a new drawing made after the [official Kubai drawing guidelines](https://github.com/kubai087/kubai-icons). Never another library in silence. The agent reports each case.

Brand logos stay as they are. They are not interface icons.

## Movement

An icon moves because its control was hovered, focused, pressed, or changed state. Not in a loop. Kubai Icons follows the reduced-motion setting, and so do the Unframe helpers.
