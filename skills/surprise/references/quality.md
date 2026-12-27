# Checking the work

## Measure

```
node <skill-dir>/scripts/unframe.mjs verify http://localhost:5173 --out .unframe/review --full
```

The folder is kept out of git. When you may not change the project, as in `/audit`, use a temporary folder outside it.

Needs Playwright in the project (`npm install -D playwright` and `npx playwright install chromium`). Ask before installing it in someone's project. Without it the command says so and exits with code 3; continue with `scan`, open the page with your own browser tool if you have one, look at pictures at 390 and 1280px, and report what was not checked.

It loads the page at several widths and reports:

- **FAIL**: overflow, clipped text, missing names or alt, invisible focus, keyboard traps, content hidden under reduced motion, layout shift, scenes that do not return after fast scrolling, console errors, failed requests, broken anchors.
- **LOOK**: patterns that are often generic. Decide, then fix or justify.
- **NOTE**: things for a person to check.
- **LAB**: LCP, CLS, blocking time, transfer size per width, and frame times. One load on one machine, not what visitors get.

## Look

If you can view images, open the screenshots: first screen on a phone and on a desktop, then each scroll position. Ask:

1. Covering the logo, whose site is this?
2. Where does the eye go first, second, third? Is that the right order?
3. Is anything cramped, orphaned, misaligned, repeated or empty for no reason?
4. Does the phone look designed, or stacked?
5. In the middle of a scroll scene, is the frame still a good picture?
6. Are pictures sharp, relevant and cropped well?

If you cannot view images, say "not visually inspected". Reading the DOM is not looking.

## Score

Write a review file and let the script add it up:

```json
{
  "originality": { "score": 8, "evidence": "Opening map at 1280 and 390 is specific to the route; footer is ordinary" },
  "ux":          { "score": 9, "evidence": "Booked a departure with the keyboard in four steps" }
}
```

`score review.json --against .unframe/review/report.json`

| Category | Weight |
|---|---|
| originality, ux, animation | 15 each |
| typography, scroll, responsive, performance | 10 each |
| accessibility, iconography, detail | 5 each |

Every category needs evidence from something you actually did, or the total is withheld. Failed checks cap their category. 90 is the aim, not a promise. Judge as a strict stranger; most first versions land between 60 and 75. Without evidence there is no score. Do not make one up.

## Improve

Up to three rounds. In each: take the weakest category and the most visible fault, change it, verify again, look again. Stop earlier when remaining faults are matters of taste. Do not trade a pass in one area for a failure in another.

## Report

Short. What was built and why this direction, how to run it, what was checked and how, what was not checked, known limits. No adjectives about your own work.
