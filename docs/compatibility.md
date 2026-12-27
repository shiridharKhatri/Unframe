# Compatibility

What we know, and how we know it.

| Word | Means |
|---|---|
| **Tested successfully** | We installed the skill, called it in the real agent, and it loaded and ran its own script |
| **Supported by installer** | The installer accepted the agent and wrote a complete skill, whose scripts run. We have not used it inside the agent |
| **Expected compatibility** | The agent reads the [Agent Skills format](https://agentskills.io). Nothing was tried |

| Agent | Installation method | Invocation | Verification status | Limitations |
|---|---|---|---|---|
| Claude Code 2.1.322 | `--agent claude-code` | `/everything` | Tested successfully | Tested on macOS |
| Codex 0.180.0 | `--agent codex` | `$everything` | Tested successfully | Tested on macOS |
| Antigravity command line 1.6.3 | `--agent antigravity` | `/everything` | Tested successfully | Tested on macOS. The Antigravity editor reads the same folder, but was not run |
| Cursor | `--agent cursor` | `/everything` | Supported by installer | Not run |
| Gemini CLI | `--agent gemini-cli` | “Use the everything skill: …” | Supported by installer | Not run. The agent decides when to load the skill |
| GitHub Copilot | `--agent github-copilot` | `/everything` in VS Code | Supported by installer | Not run. May need a [copy step](installation.md#github-copilot) |
| OpenCode | `--agent opencode` | “Use the everything skill: …” | Supported by installer | Not run. The agent decides when to load the skill |
| Windsurf | `--agent windsurf` | `@everything` | Supported by installer | Not run |
| Cline | `--agent cline` | `/everything` | Supported by installer | Not run |
| Kiro | `--agent kiro-cli` | `/everything` | Supported by installer | Not run. Probably needs a [copy step](installation.md#kiro) |
| Others that read Agent Skills | see `npx skills add --help` | ask for the skill by name | Expected compatibility | Not tried |

The way to call a skill in an agent we have not run comes from its maker’s documentation in December 2026 and may change.

In Claude Code and Codex the test was an empty project, in Antigravity two existing pages that `/everything` redesigned. This does not say that every one of the fifteen skills was run in each agent, or that two agents produce equally good sites.

## What the agent needs

| Ability | Without it |
|---|---|
| Read files and run commands | Nothing works without reading. Without commands, the agent follows the steps by hand |
| Node.js 20.11 or later | No generator, memory, scan or checks; the data can still be read |
| Playwright in the project | No browser checks. Everything else works |
| Seeing images | It cannot judge screenshots and has to say so |

## Platforms

Developed and tested on macOS with Node 22. The tests also run on Ubuntu for every change, see [Actions](https://github.com/shiridharKhatri/Unframe/actions). Windows has not been tried.

Tell us what works for you: [compatibility report](https://github.com/shiridharKhatri/Unframe/issues/new?template=agent_compatibility.yml).
