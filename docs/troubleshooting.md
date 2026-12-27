# Troubleshooting

**The agent does not know the command**, or answers without using the skill. Usually the skill was installed for another agent. Install it again and name yours, for example:

```bash
npx skills add shiridharKhatri/Unframe --skill everything --agent antigravity --yes
```

Then start a new session in that folder; agents read skills at the start. Claude Code reads `.claude/skills`, Antigravity and Codex read `.agents/skills`; here is [the list of agents and their names](installation.md). In Codex write `$everything`, in Windsurf `@everything`.

**Another design skill answers instead.** If you have several, the agent may pick or mix them. Call this one by name with `/everything`, and say "use only this skill for the design".

**`npm warn EBADENGINE` or the installer does not start.** The current installer asks for Node 22.20 or later. Update Node, or [copy the folder by hand](installation.md#by-hand).

**The installer says it finds no skills.** Point it at the root of the repository. If you cloned it and changed `skills-src/`, run `npm run build` first.

**“Playwright is not installed.”** Browser checks need it: `npm install -D playwright`, then `npx playwright install chromium`. Everything else works without.

**The result looks like the last one.** Try `/remix`, or another `--seed`. A saved direction in `.unframe/design.json` is kept on purpose; `reset --scope project --force` clears it.

**The result looks generic.** First make sure that the skill really ran: a folder `.unframe` appears in the project, and the report names a direction and a seed. Then give it material: real photographs, real words, facts about the subject.

**An existing site only got new colours.** Ask for more than "better", and name what must go:

```text
/redesign New structure, not new colours. Drop the centred opening and the card grids. Keep all links, forms and facts. Use the photos in ./public.
```

`/unslop` is for smaller corrections: it finds generic patterns and leaves the structure mostly as it is.

**Too much movement.** `--intensity 1`, or `--no-animation`.

**Nothing moves.** Check whether your system asks for reduced motion. The effects respect it.

**An icon import fails.** Run `icons scan`. Some names exist in one Kubai style only, for example `Check` in `kubai-icons-react/line`.

**Existing work was changed that should not be.** Unframe tells the agent to leave business logic, forms, payments, sign-in and routes alone and to respect uncommitted changes, but an agent can make mistakes. Commit before a redesign and read the diff.

**`skills update` finds nothing.** It follows installs from GitHub only. After an install from a local folder, run `add` again.

**Still stuck?** [Open an issue](https://github.com/shiridharKhatri/Unframe/issues/new/choose) with the agent, its version, the command and what happened.
