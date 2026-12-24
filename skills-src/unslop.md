---
name: unslop
description: Finds and fixes generic, templated or AI-looking patterns in a website or app interface, such as default fonts, purple gradients, identical cards, fade-up everywhere, empty marketing phrases and invented statistics. Use when someone types /unslop, says a page looks AI-generated, generic, bland or like a template, or wants a frontend cleaned up without a full redesign.
---

# Unslop

Replace patterns nobody chose with decisions somebody made, and leave function and meaning as they are.

{{paths}}

1. Read [references/existing-projects.md](references/existing-projects.md) and run `detect .`. Uncommitted work is not yours to overwrite.
2. Run `scan .`. If the site runs, also `verify <url> --out .unframe/review`.
3. For each finding, read `slop <id>`: why it is generic, when it is fine, what else to do. Findings are questions. Keep what fits the subject and say why.
4. Answer the judgement questions from the scan with screenshots open. If you cannot see images, mark them as open.
5. Decide what the page should say about its subject, in one sentence. Fixes serve that sentence.
6. Fix in this order: copy and message, structure, hierarchy, type, colour, surfaces, icons, motion. Follow [references/unslop.md](references/unslop.md), [references/layout-and-colour.md](references/layout-and-colour.md) and [references/typography.md](references/typography.md).
7. Remove invented numbers, logos and quotes. Do not replace them with other invented ones. List what proof the person could supply.
8. Scan again, look again, run the project's build and tests.

If more than half of the findings are structural, say that a redesign would serve better and offer `/redesign`. Do not start one unasked.

Report: findings before and after, what was kept on purpose, what needs input from the person.
