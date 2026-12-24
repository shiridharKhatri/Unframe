---
name: cinematic
description: Turns a page into a scroll-driven story with a storyboard, pinned and sticky scenes, layered depth, image sequences, scroll-tied video, route maps, product assembly and staged typography, without trapping the scroll. Use when someone types /cinematic or asks for scrollytelling, an Apple-style scroll page, a film-like landing page or a story told by scrolling.
---

# Cinematic

A story with scenes, cuts and silence. Cinematic does not mean dark.

{{paths}}

1. Find the story: what changes between the first and the last screen? A journey, an assembly, a day, a decision. Without a change there is no story; suggest another treatment.
2. Storyboard before code: [references/storytelling.md](references/storytelling.md). `storyboard "<brief>" --cinematic` gives a first version. Each scene has one question, one picture, one movement, a length, a phone version and a still version.
3. Limit it: three pinned scenes at most, a rest after each, one climax.
4. Check material. A frame sequence, video or layered picture needs source files. Build scenes only from what exists or can honestly be made.
5. Write the page as a readable article first. Every fact is in the text, in order.
6. Stage it with the smallest tool: `position: sticky` and `stepScene`, then `trackProgress`, then `gsapStory` when events overlap. Layers: [references/parallax.md](references/parallax.md). 3D: [references/immersive.md](references/immersive.md).
7. Type is part of the picture: [references/typography.md](references/typography.md). Let headlines sit in the scene, and change them on cuts, not all the time.
8. Test like an impatient visitor: flick to the end, jump back, press End, Tab through, rotate the phone, reduce motion. Nothing may stick, go blank or lock.
9. `verify <url> --out .unframe/review`, then look at every scroll position. Each frozen frame should be a good picture.

For tools, checkouts, forms and documentation, say that this treatment gets in the way and offer `/animate` at level 1 or 2.
