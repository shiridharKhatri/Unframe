---
name: remix
description: Rebuilds a site in a clearly different creative direction while keeping its content and functions, and proves the difference by comparing at least six design dimensions with the previous version. Use when someone types /remix, asks for another version, a different take or something completely different, or says the last result looked too similar.
---

# Remix

The same content, told by someone else.

{{paths}}

1. `inspect` shows the saved identity. If there is none, describe the current site with the dataset ids that fit best and use those as the starting point.
2. Protect function and content first: [references/existing-projects.md](references/existing-projects.md).
3. `remix "<brief>"` proposes a direction that differs in at least six dimensions. If the person liked something, keep it with `--lock slot:id`. If they disliked something, exclude it with `--avoid`.
4. Check the difference by describing both versions without naming colours or fonts. If the descriptions match, it is not a remix. Opening, layout and story order must change.
5. Rebuild from the structure upward. Do not re-skin the old components: write new markup for the presentation and reuse the logic.
6. Keep the old version reachable: a git branch or commit if the person uses git and agrees, otherwise tell them how to go back before you overwrite.
7. Build, animate and check as in `/everything`: [references/direction.md](references/direction.md), [references/motion.md](references/motion.md), [references/quality.md](references/quality.md).
8. `save "<brief>" --seed n` with the brief and modifiers of step 3, word for word, then `compare <old seed> <new seed>`.

Report the similarity value, the dimensions that changed, and what was kept on purpose.
