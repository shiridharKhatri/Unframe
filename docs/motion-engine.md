# Motion engine

The motion library documents 111 techniques. For 90 of them there is finished code: 70 JavaScript helpers, tested in Chromium and WebKit, and 3 plain CSS classes. Some helpers serve several techniques. The other 21 are written guidance.

The files are ordinary ES modules. The skill copies the ones it needs into your project, and they are then yours.

```js
import { revealText } from './motion/text.js';

const effect = revealText('.title', { by: 'lines' });
// when the element goes away
effect.destroy();
```

In React:

```jsx
import { useMotion } from './motion/react.js';
import { depthScene } from './motion/parallax.js';

const scene = useMotion((node) => depthScene(node));
return <div ref={scene}>…</div>;
```

| File | Holds | Needs |
|---|---|---|
| `text.js` | lines, words, letters, variable fonts, text on paths | nothing |
| `image.js` | reveals, slices, comparison, sequences, brush, lens | nothing |
| `parallax.js` | depth scenes, masked images, pointer depth, camera | nothing |
| `scroll.js` | steps, horizontal tracks, line drawing, video | nothing |
| `micro.js` | buttons, lists, dialogs, tabs, notices, forms | nothing |
| `transitions.js` | shared elements, curtains, circles, FLIP | nothing |
| `webgl.js` | dissolve, water, fog, depth photos | nothing |
| `gsap.js` | pinned timelines | `gsap` |
| `lenis.js` | smooth scrolling | `lenis` |
| `three.js`, `fiber.jsx` | product models, terrain, points | `three`, `@react-three/fiber` |
| `motion-react.jsx` | layout animation | `motion` |
| `react.js` | hooks with cleanup | `react` |
| `motion.css` | effects without JavaScript | nothing |

How often each file is used, and what a technique is for, is in the [technique data](../packages/motion-engine/data/techniques.json). `npm run unframe -- show pixel-resolve-reveal` prints one of them. Layered scenes have [their own page](parallax.md).

## Personalities and intensity

A direction has one motion personality, such as Calm, Cinematic or Playful: durations, delays and curves that all effects share. Helpers take them as options, and the generator prints them as CSS custom properties with `--format css`.

Intensity runs from 0, still, to 6. Tools and documentation stay low whatever the modifiers say.

## Rules every helper follows

- Text and pictures are in the page and visible before any effect starts. If a script fails, nothing stays hidden.
- With reduced motion, the end state appears at once.
- `destroy()` puts the page back: listeners, observers, canvases and styles.
- Your elements stay the same elements. Split text keeps the original text nodes in place, so React, Vue and Svelte can go on updating them.
- An effect that fails is reported in the console and stops. The page and the other effects go on.
- Nothing takes over the scroll wheel.

GSAP is free of charge under [its own licence](https://gsap.com/standard-license), which is not an open-source licence.

## Add a technique

1. Describe it in `packages/motion-engine/data/techniques.json`: purpose, trigger, phone version, reduced motion, cost, cleanup.
2. If it has code, add the function to the matching file in `packages/motion-engine/src` and name it in `implementation`. Build it on `createScope` from `core.js`, which takes care of cleanup.
3. Add a case to `tests/effects/cases.jsx`.
4. Run it alone, then build:

```bash
npm run test:browser -- --effects --only yourEffect
```
