# Parallax

A scene with things at different distances. A background that scrolls at half speed is not a scene.

See it move: [the film](https://cdn.jsdelivr.net/gh/shiridharKhatri/Unframe@main/assets/demos/parallax-preview.mp4), forwards and backwards, recorded from the [expedition](../examples/himalayan-expedition) and the [cinematic Nepal page](../examples/one-brief/src/cinematic). Or scroll them yourself: [expedition](https://unframe-48j.pages.dev/examples/himalayan-expedition/), [Nepal](https://unframe-48j.pages.dev/examples/one-brief/cinematic/).

## A layered scene

```html
<section class="scene">
  <img data-depth="0.02" src="sky.webp" alt="" />
  <img data-depth="0.12" data-drift="-14" src="far-range.webp" alt="" />
  <img data-depth="0.28" src="peak.webp" alt="Snow peak at first light" />
  <h1 data-depth="0.42">Walk in before the road does</h1>
  <img data-depth="1.18" src="pines.webp" alt="" />
</section>
```

```css
.scene { position: relative; height: 100svh; overflow: clip; }
.scene > * { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
```

```js
import { depthScene } from './motion/parallax.js';

const scene = depthScene('.scene');
// when the section goes away
scene.destroy();
```

| Attribute | Meaning |
|---|---|
| `data-depth` | Distance. 0 stays with the camera like the sky, 1 scrolls with the page, above 1 is nearer than the page |
| `data-drift` | Sideways movement in pixels |
| `data-zoom` | Growth over the scene, `0.06` is six percent |

`depthScene` accepts `strength`, `smooth` and `phone`, the share of the travel that phones keep (0.4 unless you say otherwise).

## Which function

| You want | Function in `parallax.js` |
|---|---|
| Layers that separate while scrolling | `depthScene` |
| One element slower, faster or sideways | `scrollParallax` |
| A picture moving inside its frame | `maskedParallax` |
| Layers that follow the pointer | `pointerDepth`, together with `depthScene` |
| A camera travelling through a scene | `cameraPath` |
| Lines of type sliding apart | `driftLines` |
| Slow mist or cloud | `driftLoop` |

With a depth map, `depthPhoto` in `webgl.js` gives a single photograph depth. `terrainScene` in `three.js` draws a landscape from a height map.

## The pictures decide

- Each layer needs transparency and must continue behind the one in front of it. Cutting out a mountain leaves a hole; paint it.
- Leave more picture than you see, on every side that moves.
- Distant layers are paler and closer to the colour of the sky.
- Stacking the same photo several times is not depth.
- Keep the opening under about 900 kB. The five layers of the expedition are separate WebP files with a smaller set for phones.

No layers? Ridgelines, contour lines or type at several distances work too.

## Phones and reduced motion

Phones keep 40 percent of the travel and can drop layers. With reduced motion nothing moves: the layers show as one still picture, so compose that picture first. The page never takes over the scroll wheel, and scrolling back plays everything in reverse because each position is calculated from the scroll position.

## Check it

Look for edges at the top and bottom of the travel at 320×640, 768×1024 and 1920×1080. Scroll fast in both directions. Fix gaps with more picture, not with less movement.

The full guide the agent works from is [references/parallax.md](../references/parallax.md).
