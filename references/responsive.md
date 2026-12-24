# Responsive

Design the phone as its own composition, not as a stacked desktop. Decide what a person with one thumb and thirty seconds needs first.

Check at 320, 375, 390, 430, 768, 1024, 1280, 1440 and 1920. `verify <url> --full` covers them all; without `--full` it takes 320, 390, 768, 1280 and 1920.

| Width | Look for |
|---|---|
| 320 | Long words, tables, side padding, buttons side by side |
| 375 to 430 | First screen says something, menu reachable, tap targets |
| 768 | The forgotten one: neither phone nor desktop. Give it a layout |
| 1024 | Navigation fits, hover may not exist (tablets) |
| 1440 | The composition you designed |
| 1920 | Text not stretched, pictures sharp, something uses the space |

## Techniques

- Container queries for components, media queries for page composition.
- `clamp()` with a rem part for type and space.
- `svh` for full-height sections and pinned scenes, `dvh` only for things attached to the visible edge.
- Safe areas: `padding-inline: max(1.25rem, env(safe-area-inset-left))`, plus the bottom inset for fixed bars. Needs `viewport-fit=cover`.
- `@media (hover: hover) and (pointer: fine)` for hover, tilt, magnets and cursors. Width does not tell you the input type.
- Landscape phones are about 390px high. Pinned scenes and dialogs must scroll there.
- Inputs at 16px or more, or iOS zooms in.

## What changes on phones

| Desktop | Phone |
|---|---|
| Pinned sideways track | Native swipe with a visible next item |
| Hover preview | Picture in the list |
| Seven depth layers | Three or four, about 40% of the travel |
| Large 3D scene | Poster, or a smaller scene started by a tap |
| Wide table | Rows as labelled blocks, or a scroller with a sticky first column |
| Side navigation | Bottom bar for tools, full menu for sites |

Horizontal overflow is always a bug. `overflow-x: hidden` on the body hides it and breaks sticky positioning; find the element instead. `verify` names it.
