# Frameworks

The motion files are plain ES modules. Copy them into the project, for example `src/motion/`. Rule for all: render the finished state on the server, start effects on the client, destroy them on unmount.

| Framework | Start | Stop |
|---|---|---|
| React, Vite | `useMotion(create, deps)` from `react.js` | automatic |
| Next.js App Router | the same, in a file that starts with `'use client'` | automatic |
| Vue, Nuxt | `onMounted(() => (fx = revealText(el.value)))` | `onBeforeUnmount(() => fx?.destroy())` |
| Svelte, SvelteKit | `use:motion={revealText}`, see below | returned `destroy` |
| Astro | `<script>` in the component | `astro:before-swap` when using `ClientRouter` |
| Plain HTML | `<script type="module">` | only if you remove the element |

**React.** StrictMode mounts effects twice in development. Everything here is safe with that. Do not store progress in state on every frame; write to the DOM through a ref. Pass changing options through `deps`.

**Next.js.** Keep pages as server components and make small client components for the moving parts. Load heavy scenes with `next/dynamic` and `ssr: false` from a client component, with the static picture as `loading`. Do not read `window` during render. Move page transitions into a client layout, or use View Transitions.

**Vue and Nuxt.** Use template refs. In Nuxt, `onMounted` never runs on the server, so no guard is needed. Wrap canvas scenes in `<ClientOnly>` with a `#fallback`.

**Svelte.**

```js
// actions/motion.js
export const motion = (node, create) => create(node);   // the returned object already has destroy()
```

In SvelteKit, run same-document transitions in `onNavigate`.

**Astro.** Static by default, which suits editorial sites. With `ClientRouter`, start on `astro:page-load` and destroy on `astro:before-swap`.

**Plain HTML.** Native `<dialog>`, `<details>` and `popover` cover most needs. `motion.css` works alone.

## Libraries

- GSAP: `useGSAP` from `@gsap/react`, or `gsapStory`, which reverts through `gsap.matchMedia`. Its licence is free of charge for ordinary sites; read it before building a tool that competes with Webflow.
- Motion: `motion/react`. In Next.js import from `motion/react-client` inside server components.
- React Three Fiber 9 needs React 19; version 8 is for React 18.
- Do not run two libraries on the same property of the same element.

## Fit in

Use the styling system, folder structure, naming and package manager that are already there. In a Tailwind project, add tokens to its theme and write utilities. In a TypeScript project, add types. The preference for plain CSS and JavaScript only applies when you start from nothing.
