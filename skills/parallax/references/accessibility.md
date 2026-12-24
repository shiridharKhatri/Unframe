# Accessibility

Target: WCAG 2.2 AA. Automatic checks find perhaps a third of real problems, so do the manual list as well. Never claim conformance from a script.

## While building

- Landmarks: one `main`, labelled `nav`s, a skip link, one `h1`, no skipped heading levels, `lang` on `html`.
- Native elements first: `button`, `a`, `dialog`, `details`, `input`. A `div` with a click handler is missing six behaviours.
- Contrast 4.5:1 for text, 3:1 for large text, icons, borders of controls and focus rings.
- Visible focus with `:focus-visible`: at least 2px and 3:1 against both neighbours. Sticky bars must not cover it (`scroll-padding`).
- Targets at least 24 by 24px. Dragging has an alternative.
- Forms: a label for every field, errors in text linked with `aria-describedby`, `autocomplete` on personal fields.
- Changes announced where they are not visible: live regions for results, saved states and errors.
- Alt text says what the picture tells in this place. Decorative pictures have `alt=""`.

## Motion

- `prefers-reduced-motion` keeps content and composition, and removes travel, zoom, parallax and loops.
- Content is visible without JavaScript and before animation. No `opacity: 0` in CSS waiting for a script.
- Split text keeps one readable copy. `splitText` does this. Test by selecting and copying the headline.
- Anything that moves for over five seconds can be paused.
- Scroll scenes stay in reading order, and keyboard focus brings hidden items into view.

## By hand

1. Unplug the mouse. Reach and use everything, see where you are, get out of every dialog.
2. Zoom to 200% and to 400% at 1280px wide. Nothing overlaps or disappears.
3. Listen to the page once with VoiceOver, NVDA or TalkBack, especially the opening and the forms.
4. Turn on reduced motion and scroll the whole page.
5. Turn on forced colours. Controls still have edges.

`verify` covers: contrast on plain backgrounds, names of controls, focus order and visibility, reduced motion, headings, landmarks, alt attributes, overflow and target size. Text over images is reported for a person to check.
