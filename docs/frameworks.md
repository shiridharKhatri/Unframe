# Frameworks

The skill works with what your project already uses. It reads the folder first and keeps your styling system, structure and package manager.

| Framework | How effects start and stop | Checked |
|---|---|---|
| React with Vite | `useMotion`, stops by itself, safe in StrictMode | built and tested: five examples and the showcase |
| Plain HTML | module script | helpers are tested without a framework |
| Next.js | the same hook in a client component | written guidance |
| Vue, Nuxt | `onMounted`, `onBeforeUnmount` | written guidance |
| Svelte, SvelteKit | an action; `destroy` matches what Svelte expects | written guidance |
| Astro | page script, `astro:before-swap` | written guidance |

“Written guidance” means we have not built a project with it.

When it starts from nothing, Unframe prefers React, Vite, JavaScript and plain CSS. Say otherwise and it follows you.
