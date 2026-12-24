# Removing generic patterns

A pattern is generic when it could be moved to any other site without anyone noticing. Most are fine alone. They become a signature of carelessness when several appear together for no reason.

## Procedure

1. `scan .` reads the source. `verify <url>` looks at the rendered page. Both report evidence with file and line, or element.
2. For each finding read its `acceptable` case: `slop <id>`. If the case applies, keep the pattern and say why. Findings are questions, not verdicts.
3. Answer the judgement questions the scan prints. They need eyes: open the screenshots.
4. Fix causes before symptoms. Work in this order: message, structure, hierarchy, type, colour, surface, motion. New colours on a template are still a template.
5. Scan again. Compare counts, and look at the page again.

The full list with alternatives is in [slop-catalogue.md](slop-catalogue.md).

## Measured and judged

- **Measured**: counted in CSS, code, copy or the DOM. Examples: hue of gradient stops, share of centred text, contrast ratio, dash density, identical shadows.
- **Judged**: needs a person or a model that looks. Examples: whether the headline could belong to a competitor, whether pictures show the actual subject.

Never report a judged item as measured, and never say you looked at a page if you only read its source.

## Copy

Generic writing gives a page away faster than its colours.

- Say what it is, for whom, and what happens next. Use the reader's words.
- Replace claims with facts. "Seamless onboarding" becomes "Import your calendar in two minutes", if that is true.
- Buttons name the result: "See October departures", not "Learn more".
- Do not invent numbers, customers, quotes, awards or ratings. If proof is missing, leave the section out and tell the person.
- Avoid the "not just X, but Y" shape, stacked three-word fragments, and dashes used as a drumroll.
- Keep the project's own terms, tone and language. Do not rewrite content you were not asked to touch.

## Overcorrection

Removing the defaults is half the work. Do not land on the next default: brutalist mono type on cream, acid green on black, giant serif with a tiny italic word. Ask again what this subject looks like.
