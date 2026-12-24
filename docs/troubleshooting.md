# Troubleshooting

**The agent does not know the command.** Start a new session; most agents read skills at the start. Then check that the skill folder is where [your agent looks](installation.md). In Codex write `$everything`, in Windsurf `@everything`.

**`npm warn EBADENGINE` or the installer does not start.** The current installer asks for Node 22.20 or later. Update Node, or [copy the folder by hand](installation.md#by-hand).

**The installer says it finds no skills.** Point it at the root of the repository. If you cloned it and changed `skills-src/`, run `npm run build` first.

**“Playwright is not installed.”** Browser checks need it: `npm install -D playwright`, then `npx playwright install chromium`. Everything else works without.

**The result looks like the last one.** Try `/remix`, or another `--seed`. A saved direction in `.unframe/design.json` is kept on purpose; `reset --scope project --force` clears it.

**The result looks generic.** Give it material: real photographs, real words, facts about the subject. Then `/unslop`, which looks for exactly this.

**Too much movement.** `--intensity 1`, or `--no-animation`.

**Nothing moves.** Check whether your system asks for reduced motion. The effects respect it.

**An icon import fails.** Run `icons scan`. Some names exist in one Kubai style only, for example `Check` in `kubai-icons-react/line`.

**Existing work was changed that should not be.** Unframe tells the agent to leave business logic, forms, payments, sign-in and routes alone and to respect uncommitted changes, but an agent can make mistakes. Commit before a redesign and read the diff.

**`skills update` finds nothing.** It follows installs from GitHub only. After an install from a local folder, run `add` again.

**Still stuck?** [Open an issue](https://github.com/shiridharKhatri/Unframe/issues/new/choose) with the agent, its version, the command and what happened.
