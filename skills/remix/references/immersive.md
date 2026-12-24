# WebGL and 3D

Use it when depth, material or space is the message: a product with parts, terrain, water, a place. Not for tax software, forms or reading.

## Before starting

- What does 3D show that a photo cannot? If the answer is "it looks impressive", use the photo.
- What will people see without WebGL, on a slow phone, or with reduced motion? Build that first. It is the page; the canvas is an enhancement.
- Budget: canvas code loads lazily after the first paint; under 200kB of library code compressed; models under 1.5MB with Meshopt or Draco; textures in KTX2 or WebP at 2048px at most.

## What is included

| File | Functions |
|---|---|
| `webgl.js` (no library) | `depthPhoto`, `displaceImage`, `dissolve`, `waterSurface`, `fogField`, and `createSurface` for your own fragment shader |
| `three.js` | `createStage`, `terrainScene`, `explodedModel`, `pointsMorph`, `disposeTree` |
| `fiber.jsx` | `Stage` and `ScrollCamera` for React Three Fiber |

`createSurface` and `createStage` handle size, pixel ratio limits, pausing offscreen, context loss and disposal. Write new effects on top of them.

```js
// loaded only when near the viewport
const { explodedModel } = await import('./motion/three.js');
const view = explodedModel('#frame', { model, trigger: '#assembly' });
view.select('gearbox');   // dims the other parts
view.destroy();
```

## Quality on a budget

- One canvas per screen. Draw on demand; a still scene renders zero frames.
- Pixel ratio 1.75 at most. `createStage` lowers it when frames take too long.
- Bake light into textures for anything that does not move. Use one environment map in place of many lamps.
- Merge static meshes and use instancing for repeats. Keep under 100 draw calls on phones.
- Colour: textures in sRGB, output in sRGB, a tone mapping you chose. Washed-out 3D is usually a colour space error.
- Sound only after a click, with a visible mute control.

## Clean up

Removing a canvas does not free GPU memory. Dispose geometries, materials, textures and the renderer, stop the loop, and remove listeners. `destroy()` does all of this. Browsers allow roughly 8 to 16 contexts per page before dropping the oldest.

## Accessible 3D

- The canvas is `aria-hidden` and the same information is in text next to it, or the wrapper is `role="img"` with a label.
- Every control works from the keyboard. Dragging has buttons or arrow keys as an alternative (WCAG 2.5.7).
- `touch-action: pan-y`, so a finger on the model still scrolls the page.
- Particles and points stand for something countable, or are left out.
