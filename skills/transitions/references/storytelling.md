# Scroll storytelling

## Storyboard first

`storyboard "<brief and modifiers>" --seed n` gives beats for a direction. Edit them for the real content and keep this table with the project:

| Beat | Visitor learns | Picture | Motion | Length | Phone | Reduced motion |
|---|---|---|---|---|---|---|
| Arrival | Where this is | Peak behind the title | Layers separate | 100svh | 3 layers | Still |
| The road ends | Why it is remote | Map, route to the last village | Route draws | 220svh | Map above, steps below | Full route, stops listed |
| Rest | What a day is like | One photo, one paragraph | None | auto | Same | Same |

Rules that keep a story readable:

- Each pinned scene answers one question. Two or three pinned scenes per page is a lot.
- 80 to 150svh of scroll per idea. If people must scroll for longer without learning something, cut it.
- After a scene, rest: a still section with ordinary text.
- Let the order of facts decide the order of scenes.
- The same content exists as normal text in the DOM, in order. Scrolling only stages it.

## Scenes

| Scene | Function | Note |
|---|---|---|
| Sticky picture, moving steps | `stepScene` | The safest scene. Start here |
| Pinned timeline with labels | `gsapStory` with `track` and a sticky stage | When several things overlap in time |
| Sideways hall | `horizontalTrack` | Section height equals track width, so speed stays natural. Native swipe on touch |
| Growing window | `expandFrame` | Uses `clip-path`, no reflow |
| Sheets over sheets | `stackSheets` | Skips sheets taller than the screen |
| Route on a map | `routeMarker` with `drawPath` | Give stops as a list too |
| Product assembly | `assemble`, or `explodedModel` in 3D | Label parts in text |
| Frame sequence | `imageSequence` | 60 to 120 frames, loaded coarse to fine |
| Video tied to scroll | `scrubVideo` | Encode with a keyframe every 4 to 8 frames |
| Ground colour change | `colourShift` | Check contrast in both states |
| Line drawing | `drawPath` | For things that are really lines: routes, stitches, wiring |

## Never trap people

- Do not cancel `wheel` or `touchmove`, and do not use mandatory snapping on the page.
- Scroll distance and movement stay proportional. No scene that needs exactly one wheel notch.
- Keyboard: Tab must reach everything and scroll it into view. Space, Page Down, Home and End keep working.
- Anchors land at the start of a scene with its content visible.
- Offer a way past long scenes, for example a chapter list.
- Going back up reverses the scene. Fast scrolling lands on the final state. `verify` tests both for elements inside `[data-uf-scene]`.

## Pinning without surprises

- Prefer `position: sticky`. It survives resizing, zoom and back-forward cache without code. No ancestor may have `overflow: hidden`; use `overflow: clip`.
- Use `svh` for pinned heights. `dvh` changes while scrolling.
- With ScrollTrigger: create triggers from top to bottom, call `ScrollTrigger.refresh()` after fonts and images, set `invalidateOnRefresh`, and revert through `gsap.matchMedia()`.
- Lenis is optional. It must not touch keyboard or touch scrolling, and it needs `lenis.on('scroll', ScrollTrigger.update)` when both are used.
