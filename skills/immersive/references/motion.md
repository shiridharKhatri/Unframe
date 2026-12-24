# Motion

## Order of work

1. Say what motion does for this page: explains a route, shows cause and effect, gives weight to a choice. If there is no answer, use less.
2. Pick a personality: `list motion-personalities`. It sets easing, duration, distance and stagger for everything.
3. Choose one to three signature moments. Mark where the page is deliberately still.
4. Write the storyboard before code: `storyboard "<brief and modifiers>" --seed n`, or `storyboard` alone once the direction is saved. See [storytelling.md](storytelling.md).
5. Build the still page first, complete and readable. Then add motion.

## Intensity

| Level | Name | What it means | Suits |
|---|---|---|---|
| 1 | Essential | State feedback only | Forms, tools, documents |
| 2 | Refined | Quiet arrivals, active navigation | Services, health, finance, public sector |
| 3 | Dynamic | One scroll scene, richer hover and transitions | Most marketing, shops, portfolios |
| 4 | Cinematic | Pinned scenes, depth, staged type | Travel, launches, culture |
| 5 | Experimental | Unusual navigation, shaders | Studios, festivals, art |
| 6 | Unleashed | The motion is the content | One-off experiences with a plain alternative |

Tools stay at 1 to 2 (3 at most) whatever the brief says. The generator enforces ranges per kind.

## What makes motion generic

- Everything fades up 20px on scroll. Choose who arrives, from where, and who was simply there.
- One easing and one duration for everything. Entering, leaving, moving and pressing are different acts.
- Hover scale on every card. Show what a click will do instead.
- Loops that never end. If it moves while nothing happens, it competes with reading.
- Effects that hide content until a script runs.

Rules of thumb: feedback within 100ms, 120 to 200ms for small changes, 300 to 500ms for panels, 700 to 1200ms only for a signature. Exits are shorter than entrances. Repeated actions get faster motion than first ones.

## Which tool

| Need | Use |
|---|---|
| Hover, press, simple state | CSS transition |
| Entrance on view, simple parallax, progress bar | CSS scroll-driven animation (`motion.css`), complete without support |
| One value linked to scroll | `trackProgress` in `core.js` |
| Sequenced, pinned, labelled story | GSAP with ScrollTrigger (`gsap.js`) |
| Presence, reordering and springs in React | Motion (`motion-react.jsx`) |
| Same-document or cross-page change | View Transitions (`transitions.js`, `motion.css`) |
| Image distortion, fog, water | `webgl.js`, no library |
| 3D scene | Three.js (`three.js`) or React Three Fiber (`fiber.jsx`), loaded lazily |

Add a library only when the job needs it. If the project already has one, use that one.

## Ready-made implementations

Copy what you need from `assets/motion/` into the project, together with `core.js`. Files are plain ES modules with no build step. Every function has the same shape:

```js
import { revealText } from './motion/text.js';
const effect = revealText('h1', { by: 'lines' });
effect.destroy(); // listeners, styles and split text are all put back
```

- They read `--ease-enter`, `--ease-move`, `--ease-exit`, `--time-quick`, `--time-base`, `--time-slow` and `--stagger` from CSS, so the personality lives in one place.
- They do nothing, or show the end state, under reduced motion.
- They share one frame loop and one scroll listener, and stop offscreen.
- [technique-index.md](technique-index.md) lists all techniques with their function, timing, phone behaviour and reduced-motion state. `show <technique>` prints one.

These are building blocks. Combine and retune them for the storyboard. A page that uses six of them at their defaults is a demo, not a design.

## In React

```jsx
import { useMotion } from './motion/react.js';
import { revealText } from './motion/text.js';

function Title({ children }) {
  const ref = useMotion((node) => revealText(node, { by: 'lines' }));
  return <h1 ref={ref}>{children}</h1>;
}
```

Effects run after hydration and are destroyed on unmount, twice in StrictMode. Details for each framework are in [frameworks.md](frameworks.md).

## Always

- Animate `transform`, `opacity`, `clip-path` and `filter` on small areas. Not `top`, `width` or `box-shadow` on many elements.
- Reverse and fast scrolling must land on the right state. Drive scenes from progress, not from events.
- Under `prefers-reduced-motion`, keep the composition and the information, remove travel, parallax, zoom and loops.
- Anything that moves by itself for more than five seconds needs a pause control (WCAG 2.2.2). Nothing flashes more than three times a second.
