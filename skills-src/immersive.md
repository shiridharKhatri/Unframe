---
name: immersive
description: Adds WebGL, shader and 3D scenes to a site, such as product models with exploded views, terrain, water, fog, image distortion and data points, with lazy loading, static fallbacks and correct GPU cleanup. Use when someone types /immersive or asks for Three.js, React Three Fiber, shaders, a 3D product viewer or a WebGL hero.
---

# Immersive

3D and shaders where space, material or depth is the point.

{{paths}}

1. Read [references/immersive.md](references/immersive.md). Answer: what does this show that a photo cannot? If the site is a business tool or a form, advise against it and explain.
2. Build the static version first: a good picture and the same facts in text. It stays for reduced motion, missing WebGL and slow devices.
3. Choose the smallest means: `webgl.js` for one picture, `three.js` for a scene, `fiber.jsx` when the project already uses React Three Fiber.
4. Check models and textures: source, licence, size, colour space. Simple objects can be built from code. Do not describe a model you do not have.
5. Load lazily near the viewport (`useLazyMotion`, or `import()` from an IntersectionObserver).
6. Build on `createStage` or `createSurface`, which handle size, pixel ratio, visibility, context loss and disposal.
7. Controls: drag and arrow keys, visible buttons for important views, `touch-action: pan-y`.
8. Test: open and leave the route ten times and watch memory; resize; background tab; a phone or 4x CPU throttling; reduced motion; WebGL off.
9. Measure transfer size and frame times, and report them with the device used.
