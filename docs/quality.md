# Quality checks

Three tools, for three kinds of question.

## In the source

```bash
node <skill>/scripts/unframe.mjs scan .
```

Looks for generic patterns in CSS, markup and text. The catalogue has 85 patterns. Each explains how to spot it, why it weakens a page, when it is fine, and what to do instead. A finding is a question, not a verdict.

## In the browser

```bash
node <skill>/scripts/unframe.mjs verify http://localhost:5173 --out .unframe/review --full
```

Needs Playwright in your project. It opens the page at 320, 375, 390, 430, 768, 1024, 1280, 1440 and 1920 pixels and checks overflow, clipped text, contrast, names, keyboard focus, target sizes, reduced motion, fast scrolling, layout shift and console errors. It saves screenshots.

Its timings are lab numbers from one machine. Targets are LCP within 2.5 s, INP within 200 ms and CLS under 0.1, but only field data from real visitors shows whether you meet them. INP needs real use, so the report does not contain it.

## By looking

Overflow can be measured, beauty cannot. The skill tells the agent to open the screenshots and answer six plain questions. An agent that cannot see images has to say “not visually inspected”.

`score review.json` adds up ten weighted categories. It refuses to give a total unless each has evidence, and a failed check caps its category. 90 is an aim, not a promise.

## Performance

Measure a production build, not the development server. The habits that matter most: one large picture in the opening, preloaded and sized for the screen; fonts limited to the weights in use; WebGL loaded when it comes near; loops stopped offscreen; movement by `transform` and `opacity`. `/optimize` follows [the longer list](../references/performance.md).

## Accessibility

The target is WCAG 2.2 AA. Automatic checks find contrast, names, focus and target sizes. They do not find a confusing order or a badly written label, so go through the main task with a keyboard and, if you can, a screen reader. [What the agent follows](../references/accessibility.md)
