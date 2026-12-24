# Interaction details and page transitions

Small responses are where a site feels cared for. They come after content and layout, and they must say something: pressed, moved, saved, failed, more this way.

| Situation | Function | What it handles |
|---|---|---|
| Press | `pressFeedback` | Pointer, Enter and Space alike |
| Primary action | `statusButton` | Runs your async function, blocks double submits, announces success and failure |
| Copy | `copyButton` | Falls back to selecting the text |
| Navigation position | `movingIndicator` | Follows `aria-current` and `aria-selected` |
| Attraction | `magnetic` | Only for one or two important targets |
| Fill from the entry side | `directionalFill` | Pointer direction, keyboard focus |
| List with pictures | `hoverPreview` | Also on focus. Needs a visible picture elsewhere for touch |
| What a click will do | `contextCursor` | A label beside the normal cursor |
| Expand and collapse | `disclosure` | `<details>` or button with `aria-controls`, interruptible |
| Dialog or menu | `dialogMotion` | Native `<dialog>`, focus returns to the opener |
| Tabs | `tabsMotion` | Arrow keys, Home, End, direction of travel |
| Messages | `toastStack` | Live region, pause on hover, undo |
| Tooltip | `tooltip` | Delay, Escape, hoverable |
| Form field | `fieldFeedback` | Validates after blur, not while typing the first time |
| Reorder | `reorderList` | Drag from a handle, or Space and arrow keys |
| Drag a strip | `dragTrack` | Native scroller underneath |
| Numbers | `countTo` | Counts to the number in the markup. Real numbers only |
| Text change | `swapText` | Correct text in the DOM at once |

Rules:

- Everything that works on hover works on focus, and has an answer on touch.
- Keep the system cursor. A custom one may add a label, never hide the pointer.
- Loading states wait 150ms before showing, so fast answers do not flicker.
- Errors say what happened and what to do, next to the field, in text.
- Prefer undo to "Are you sure?".
- Targets are at least 24 by 24px, 44 by 44px for main actions on touch.
- Never add a control that does nothing. If a feature is not built, leave its button out.

## Page and view transitions

| Relationship | Transition |
|---|---|
| Item to its detail | `sharedElement`: the same picture moves and grows |
| Before and after in a sequence | `directional`: forward left, back right |
| Opened from a point | `iris` from the click position |
| A change of world, once or twice in a site | `curtain` |
| Filter, sort, layout switch | `flip` |
| Picture to picture | `dissolve` (shader) |
| Separate documents | `@view-transition { navigation: auto }` in `motion.css` |

- Under 600ms. People repeat navigation many times.
- Never delay the route. Start loading on `pointerenter` or `focus`, and let the transition cover the wait.
- Move focus to the new page's `h1` or `main`, update `document.title`, restore scroll on back.
- Unsupported browsers and reduced motion change instantly. All functions above do that already.
- One element per `view-transition-name`. Clear names afterwards.
