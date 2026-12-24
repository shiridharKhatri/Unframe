---
name: transitions
description: Designs and builds page, route and view transitions with the View Transitions API, shared elements, directional moves, curtains, circular openings, FLIP layout changes and shader dissolves, including focus handling and instant fallbacks. Use when someone types /transitions or asks for smooth navigation, page transitions, shared element animation or gallery-to-detail motion.
---

# Transitions

Show how two views belong together, quickly.

{{paths}}

1. List the views and how they relate: item to detail, before and after, one level up, a different world. The relationship decides the transition: table in [references/interactions.md](references/interactions.md).
2. Pick one main transition and at most one for a special change. The rest is instant or a short fade.
3. Find the router's hook: React Router and Next.js (wrap the state change), SvelteKit `onNavigate`, Astro `ClientRouter`, separate documents (`@view-transition` in `motion.css`). See [references/frameworks.md](references/frameworks.md).
4. Use `transitions.js`: `sharedElement`, `directional`, `iris`, `curtain`, `flip`. Each one still changes the view when the API is missing, motion is reduced or loading fails.
5. Prefetch on hover and focus. The transition covers waiting; it never adds any.
6. After every navigation: focus goes to the new heading or `main`, the title changes, scroll position is right for new pages and for back.
7. Test double clicks, back during a transition, slow network, an error page, keyboard, reduced motion.

Keep it under 600ms. Someone who uses the site daily will see it a thousand times.
