# Quick start

From nothing to a first site. To see what comes out before you install anything, open the [live demo](https://unframe-48j.pages.dev/). You need an AI coding agent and [Node.js](https://nodejs.org). The current installer asks for Node 22.20 or later; run `node --version` to see yours.

**1. Open a project.** A new empty folder is fine. So is an existing site: commit your work first, so that you can go back.

```bash
mkdir violin && cd violin
```

**2. Install one skill.** `everything` is the one to start with.

```bash
npx skills add shiridharKhatri/Unframe --skill everything
```

The installer asks which agents you use and whether to install for this project or for all. Tick every agent you use. For the second question, this project is a good answer.

**3. Start a new session of your agent** in that folder. Agents read their skills when a session starts. Type `/every`: if `/everything` is not offered, [the skill is not where your agent looks](troubleshooting.md).

**4. Ask.** One or two sentences about the subject are worth more than ten about style.

| Agent | Write |
|---|---|
| Claude Code, Antigravity, Cursor, Cline, Copilot, Kiro | `/everything A site for a violin maker in Cremona. Photos are in ./photos.` |
| Codex | `$everything A site for a violin maker in Cremona. Photos are in ./photos.` |
| Windsurf | `@everything A site for a violin maker in Cremona. Photos are in ./photos.` |
| Gemini CLI, OpenCode | `Use the everything skill: a site for a violin maker in Cremona. Photos are in ./photos.` |

**5. Let it work.** It reads the folder, drafts three concepts, picks one and says why, then builds and checks. It asks only when something is really yours to decide.

**6. Look at the result.** The agent tells you which command starts the site, usually:

```bash
npm run dev
```

**7. Steer.** Say what is wrong in plain words, or use another command:

```text
The opening is too loud. Keep the rest.
/polish the contact form
/remix
```

**8. Come back later.** The direction is saved in `.unframe/`. Small fixes keep the design. A new project gets a new one.

## Prompts to borrow

```text
/everything A portfolio for a ceramicist. Eleven pots, each with one photo. --minimal
/redesign Our booking page looks like every other one. Keep the flow and the API. --preserve-brand
/unslop the pricing page
/parallax the hero, using hero-front.png, hero-mid.png and sky.jpg
/audit http://localhost:3000
/everything A planner for a small workshop. It must work on a phone. --mobile-first
```

## What helps

- **Real material.** Photographs, prices, names, the owner's own words. Unframe will not invent customers or numbers; it leaves a gap and tells you.
- **A subject, not a style.** “A bakery that opens at midnight” gives more to work with than “modern and clean”.
- **One request at a time** after the first build.

Stuck? [Troubleshooting](troubleshooting.md) and [FAQ](faq.md).
