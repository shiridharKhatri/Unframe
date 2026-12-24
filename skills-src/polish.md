---
name: polish
description: Finishes a frontend that is nearly there, covering spacing, alignment, type detail, states, micro-interactions, icon and motion consistency, phone layouts and edge cases, without changing its identity. Use when someone types /polish or asks for finishing touches, a last pass before launch, better details, or a design that feels more considered.
---

# Polish

The last tenth. Same design, fewer faults.

{{paths}}

1. `inspect`, then look at the site: every page, at 390 and 1440px, in every state you can reach. `verify <url> --out .unframe/review` and open the screenshots.
2. Write one list of faults, sorted by how many people will notice. Fix from the top. New ideas go into the report, not into the code.

Look at:

- **Space.** Neighbouring gaps that are nearly equal, optical alignment of large type and round shapes, the last item in a list, the space under the footer.
- **Type.** Widows in headings, line length, tabular figures, real quotes and dashes, consistent case, the fallback before the font loads.
- **States.** Hover, focus, active, disabled, loading, empty, error, success, one item, a hundred items, a very long name.
- **Response.** Press feedback, saved states, undo, fields that explain errors: [references/interactions.md](references/interactions.md).
- **Motion.** One set of durations and curves, exits shorter than entrances, nothing that annoys the second time: [references/motion.md](references/motion.md).
- **Icons.** One style, one size per context, aligned with the text: [references/icons.md](references/icons.md).
- **Images.** Crops per screen, sharpness, no layout shift.
- **Phones.** Thumb reach, safe areas, keyboard over inputs, landscape.
- **Edges.** 404, print, offline, page title, favicon, link previews, scroll position on back.

3. Run the checks and the project's tests again.

If the design needs more than polish, say so and name `/redesign` or `/unslop`.
