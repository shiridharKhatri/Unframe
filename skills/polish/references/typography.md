# Typography

## Choosing

Start from the subject's own lettering: ship names, seed packets, exam papers, transit signs. Then pick by job:

| Job | Look for |
|---|---|
| Display | One strong feature: width, contrast, an odd terminal. Used large and rarely |
| Text | Open forms, a real italic, old-style or lining figures as needed, 400 to 600 weights |
| Interface | Tabular figures, clear I l 1 and O 0, sturdy at 13 to 15px |

One family with a wide range often beats two. If you pair, contrast clearly (a condensed grotesque with a calm serif) or stay in one superfamily. Two similar sans faces look like a mistake.

Inter, Poppins, Roboto, Montserrat, Geist and Space Grotesk are fine typefaces that say nothing any more. Use them when the brand already does.

`list typography` shows 40 systems with packages, fallbacks, ratios and licences. All are open licences, installable with `@fontsource` or `@fontsource-variable`, so files are served from the project's own domain.

## Setting

```css
h1 {
  font-size: clamp(2.6rem, 1.2rem + 5.6vw, 7rem); /* rem part keeps zoom working */
  line-height: 0.98;            /* large type: 0.92 to 1.08 */
  letter-spacing: -0.02em;      /* tighten as size grows, never below -0.04em */
  text-wrap: balance;
}
p {
  max-width: 66ch;              /* 45 to 75 */
  line-height: 1.55;            /* longer lines need more */
  text-wrap: pretty;
  hanging-punctuation: first last;
}
.figures { font-variant-numeric: tabular-nums; }
```

- Set a scale with real jumps. Two neighbouring sizes should be told apart at a glance: a ratio of 1.25 for tools, 1.33 to 1.6 for stories.
- Use at most five sizes on a page, and use weight, width, case or space before adding a sixth.
- Turn on optical sizing with `font-optical-sizing: auto` for faces with an `opsz` axis.
- Check long words at 320px. `overflow-wrap: break-word` with `hyphens: auto` and a correct `lang`.
- Descenders and accents need room inside masks: pad the mask by 0.15em or use the negative inset that `revealText` uses.
- Do not label every section with small spaced capitals.

## Scripts and languages

- Check that the font covers the language. Vietnamese, Polish and Turkish expose missing marks; Devanagari, Arabic, Thai and CJK need their own family and line height (1.6 to 1.9).
- Never letter-space Arabic or Devanagari, and never split them into characters. `splitText` works by grapheme, but joined scripts should be animated by word or line.
- Use logical properties (`margin-inline`, `inset-inline`) so right-to-left works.
- German and Finnish run about 30% longer than English. Test buttons and navigation.

## Loading

```css
@font-face {
  font-family: "Fraunces Fallback";
  src: local("Georgia");
  size-adjust: 97%;
  ascent-override: 98%;
}
```

- `woff2`, subset by script, `font-display: swap` for text and `optional` for decorative faces.
- Preload only the file used in the first screen's headline.
- Match the fallback with `size-adjust` so nothing jumps. Measure by comparing the two widths of the same sentence.
- Split text for animation after `document.fonts.ready`, or lines break in the wrong place.
