# Install

You need [Node.js](https://nodejs.org). The current installer, [`skills` 1.12](https://github.com/vercel-labs/skills), asks for Node 22.20 or later. The scripts inside the skills run from Node 20.11. Without Node an agent can still read the skills and follow them by hand.

## The usual way

```bash
npx skills add shiridharKhatri/Unframe
```

It asks which skills, which agents, and whether to install for this project or for all.

Tick every agent you use. Claude Code reads `.claude/skills`; Antigravity, Codex and most others read `.agents/skills`. A skill installed for one of them only is invisible to the other, and the installer still says that all went well.

## Without questions

| You want | Command |
|---|---|
| Only the main skill | `npx skills add shiridharKhatri/Unframe --skill everything` |
| Several skills | `npx skills add shiridharKhatri/Unframe --skill parallax --skill icons` |
| All fifteen | `npx skills add shiridharKhatri/Unframe --skill '*'` |
| For one agent | add `--agent claude-code` |
| For several agents | add `--agent claude-code --agent codex` |
| For all your projects | add `--global` |
| Real folders instead of links | add `--copy` |
| No questions at all | add `--yes` |
| Just look | `npx skills add shiridharKhatri/Unframe --list` |

A complete example:

```bash
npx skills add shiridharKhatri/Unframe --skill everything --agent claude-code --yes
```

**This project or all?** A project install writes into the project folder, and your team gets the skill if you commit it. A global install writes into your home folder and works everywhere.

The installer notes what it installed in `skills-lock.json`. It is a separate project with its own telemetry; `DISABLE_TELEMETRY=1` in front of the command, or `--no-telemetry`, turns that off.

## Agents

| Agent | `--agent` | You write |
|---|---|---|
| Claude Code | `claude-code` | `/everything …` |
| Codex | `codex` | `$everything …` |
| Antigravity | `antigravity` | `/everything …` |
| Cursor | `cursor` | `/everything …` |
| Gemini CLI | `gemini-cli` | “Use the everything skill: …” |
| GitHub Copilot | `github-copilot` | `/everything …` in VS Code |
| OpenCode | `opencode` | “Use the everything skill: …” |
| Windsurf | `windsurf` | `@everything …` |
| Cline | `cline` | `/everything …` |
| Kiro | `kiro-cli` | `/everything …` |

What has been tested in which agent is in [Compatibility](compatibility.md). Start a new session after installing.

### Kiro

The installer writes to `.agents/skills`. Kiro’s documentation only names `.kiro/skills`. If Kiro does not list the skill, copy it over:

```bash
mkdir -p .kiro/skills && cp -R .agents/skills/. .kiro/skills/
```

### GitHub Copilot

The installer writes to `.agents/skills`. VS Code’s documentation names `.github/skills` for Copilot. If the skill does not appear:

```bash
mkdir -p .github/skills && cp -R .agents/skills/. .github/skills/
```

## From a copy on your computer

```bash
git clone https://github.com/shiridharKhatri/Unframe.git
```

```bash
npx skills add ./Unframe --skill everything
```

Use this to try your own changes. `skills update` does not follow local folders: run `add` again.

## By hand

Copy any folder from [`skills/`](../skills) into the folder where your agent looks for skills, for example `.claude/skills/` for Claude Code. Each folder is complete; nothing else is needed.

## Update

```bash
npx skills update
```

Add skill names to update only those, `--global` for global installs.

## Remove

```bash
npx skills remove everything
```

`npx skills remove` alone lets you choose. The design memory in `.unframe/` stays in your project until you delete that folder.
