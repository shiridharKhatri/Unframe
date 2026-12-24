---
name: animate
description: Adds purposeful motion to an existing page or component, including entrances, scroll scenes, hover and press feedback, text and image animation, using CSS, GSAP, Motion or the View Transitions API with cleanup and reduced-motion support. Use when someone types /animate or asks to animate something, make a page feel alive, or replace repetitive fade-ins with better motion.
---

# Animate

Motion that explains, confirms or gives weight. The design itself stays.

{{paths}}

1. Look at the page and its code. `detect .` shows which animation library is there; use that one. `inspect` shows whether the project has a saved personality; keep it.
2. Write down what motion is for here, in one line per place. Places without a purpose stay still.
3. Remove bad motion first: identical fade-ups, `transition: all`, endless loops, content hidden until a script runs.
4. Choose a personality (`list motion-personalities`) and a level from 1 to 6. Tools stay at 1 or 2. Put easing, durations and distance into custom properties.
5. Choose one signature moment, two at most, and a few supporting ones. `list techniques --category <name>` and [references/technique-index.md](references/technique-index.md) show the options; `show <id>` gives timing, phone behaviour and reduced-motion state.
6. For scroll scenes write a storyboard first: [references/storytelling.md](references/storytelling.md). For layers: [references/parallax.md](references/parallax.md). For controls and routes: [references/interactions.md](references/interactions.md).
7. Implement. Copy the needed files from `assets/motion/` with `core.js`, and adapt distance, timing and order to this page. Follow the lifecycle rules in [references/frameworks.md](references/frameworks.md).
8. Test: fast scrolling, scrolling back, resizing, leaving the route in the middle, keyboard, touch, reduced motion, scripts off. `verify <url>` covers part of this.
9. Watch it as a visitor on the fifth visit. Shorten what has become annoying.

Report what moves, why, what happens under reduced motion, and any dependency added.
