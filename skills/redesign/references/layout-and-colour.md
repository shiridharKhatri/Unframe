# Layout and colour

## Composition

Decide what each screen is for, then give the main thing far more space than the rest. Equal shares say that nothing matters.

Use named grid lines so elements can break the text column on purpose:

```css
.page {
  display: grid;
  grid-template-columns:
    [full-start] minmax(1.25rem, 1fr)
    [wide-start] minmax(0, 12rem)
    [text-start] minmax(0, 38rem) [text-end]
    minmax(0, 24rem) [wide-end]
    minmax(1.25rem, 1fr) [full-end];
}
.page > * { grid-column: text; }
.page > .wide { grid-column: wide; }
.page > .full { grid-column: full; }
```

- Vary rhythm. A tight list after an empty field, a full image after dense text. If every section has the same padding, no section has a beginning.
- Align to something real: the edge of a photo's horizon, the baseline of the headline, a column of dates.
- Overlap with a reason. An overlap links two things; a random one looks broken.
- Prefer rules, alignment and space over boxes. A card is for something that can be picked up, opened or compared as a unit.
- Order sections by what the visitor needs next. Hero, logos, three features, testimonials, pricing, FAQ is a template, not an argument.
- Keep the DOM in reading order. Rearranging with `order` or grid placement breaks keyboard navigation and screen readers.

Tools need density and stillness: aligned columns, compact rows, one primary action per view, and nothing decorative between a person and their work.

## Colour

Work in OKLCH: lightness is comparable across hues, so contrast is easier to plan. Take hues from the subject (oxidised copper, high-visibility vest, wet slate), not from a trend.

| Role | Purpose |
|---|---|
| ground, surface | what everything sits on |
| ink, muted | text. Ink at least 7:1, muted at least 4.5:1 on both ground and surface |
| rule | hairlines |
| accent, on-accent | the one thing to do, and text on it at 4.5:1 |
| field | one large area of colour |

- Spend colour in one large place instead of sprinkling it everywhere.
- Tint greys toward the ground's hue.
- State is never colour alone: add a word, a shape or an icon.
- A dark theme is a second palette, not an inversion. Reduce chroma, raise surfaces by lightness, keep text off pure white.
- Purple-to-blue gradients, glowing blobs and glass panels are defaults. Use them if the subject truly is ultraviolet light, neon or glass.

`generate --format css` prints a checked palette and type scale as custom properties.

## Images

- One strong picture used large beats six small ones.
- Art direction per screen: use `<picture>` with a different crop for phones, not a scaled-down landscape.
- Always give `width` and `height`. Lazy-load below the first screen, never the largest image in it.
- Use real, licensed or original pictures. If none exist, choose a direction that does not need photographs (type, diagrams, colour, drawn matter) and say so. No grey boxes and no stock smiles.
- Text over a picture needs contrast from the picture itself: choose the crop, darken the area in the file, or move the text. Mark it `data-over-image` so the checker asks you to look.
