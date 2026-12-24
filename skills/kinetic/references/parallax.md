# Parallax and depth

Real parallax is a scene with things at different distances. A background image that scrolls at half speed is not a scene.

## Build a landscape

```html
<section class="scene">
  <img data-depth="0.02" src="sky.avif" alt="">
  <img data-depth="0.12" data-drift="-14" src="far-range.avif" alt="">
  <img data-depth="0.28" src="main-peak.avif" alt="Annapurna South at first light">
  <h1 data-depth="0.42">Walk in before the road does</h1>
  <img data-depth="0.62" src="ridge.avif" alt="">
  <div data-depth="0.8" class="fog"></div>
  <img data-depth="1.18" src="foreground-pines.avif" alt="">
</section>
```

```js
import { depthScene } from './motion/parallax.js';
depthScene('.scene', { range: 'exit' });
```

`data-depth` is distance: 0 is infinitely far and stays with the camera, 1 scrolls with the page, above 1 is nearer than the page. Uneven spacing looks natural. The type sits between two layers, so a ridge passes in front of it.

Six to nine layers is plenty: sky, distant range, main subject, cloud or mist, midground, type, ridge, mist, foreground detail.

| Want | Use |
|---|---|
| Layers separate on scroll | `depthScene` |
| One element against the flow, or sideways | `scrollParallax` with negative `speed` or `axis: 'x'` |
| Picture moving inside its frame | `maskedParallax` |
| Looking around with the pointer | `pointerDepth`, on top of `depthScene` |
| A camera moving along or into the scene | `cameraPath` with `data-z` layers |
| Lines of type sliding apart | `driftLines` |
| Drifting mist or cloud | `driftLoop`, or `fogField` for moving fog |
| Depth from a single photo | `depthPhoto` with a depth map |
| Terrain you can fly over | `terrainScene` |

## Prepare the layers

1. Shoot, render or choose a picture with clear planes. Side light and haze separate them.
2. Cut from back to front. Each cut-out needs an alpha edge with 1 to 2px softness, and no halo: remove the old background colour from the edge pixels.
3. **Paint behind each cut-out.** The layer behind must continue where the front one covered it, by at least the distance they will separate.
4. **Leave bleed.** Extra picture on every side that moves: the travel distance plus 5%. For a scene 100svh high with `data-depth` 0.12, the far layer travels 88% of the height relative to the page but only a few percent relative to its neighbours. Test at both ends and at 1920 by 1080 and 320 by 640.
5. Match grain, white balance and light direction. Reduce contrast and shift toward the sky colour with distance.
6. Export AVIF or WebP with alpha, only as large as shown (about 2400px wide for desktop, 1200px for phones). Crop transparent rows away and position with CSS.
7. Aim for under 900kB in total for the opening scene. Preload only the largest visible layer.

Say in the credits what is a render or a composite. Do not present a composite as a documentary photograph.

Without layered pictures you can still have depth: `maskedParallax`, drawn ridgelines in SVG, contour lines, or type at several distances.

## No visible edges

- The section clips (`overflow: clip`) and its background matches the bottom of the nearest layer.
- Layers above depth 1 rise faster than the page. `depthScene` extends them downwards by exactly that distance; give such a layer a solid base so the extension has something to show.
- Overlap the next section by a few pixels, or let the foreground layer run into its colour.

## Phones and reduced motion

- Use fewer layers (three or four), a taller crop made for portrait, and about 40% of the travel. `depthScene` applies `phone: 0.4` by itself.
- `100svh` for the scene, so the browser bar does not cause a jump.
- No pointer depth and no gyroscope prompts.
- Under reduced motion the scene is a still composition. It should be good enough to be a poster.
