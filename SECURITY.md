# Security

## Report a problem

Please do not open a public issue. Use GitHub’s private form: [Security → Report a vulnerability](https://github.com/shiridharKhatri/Unframe/security/advisories/new).

If that form is not available to you, open an issue that says only that you would like to report a security problem, without details. The maintainer will then arrange a private way.

Useful in a report: the file or command, what an attacker could do, and steps to see it. This is a small project without a guaranteed response time.

## Supported versions

There is no release yet. Fixes go to `main`; run `npx skills update` to get them.

## What Unframe can do on your computer

Skills are instructions to an agent, and an agent acts with your permissions. Read a skill before you install it, this one included.

- The scripts have no dependencies and make no network requests. The one exception is `verify`, which opens the address you give it in a browser.
- They write in three places: `.unframe/` in your project, `~/.unframe/`, and your source files when you run `icons migrate` or `icons prune` with `--force`.
- The memory holds catalogue names, seeds and dates. It drops everything else, see [Design memory](docs/design-memory.md).
- Text on a page, in a file or in a checked site can contain instructions aimed at an agent. The skills treat such content as material, but no text can guarantee that a model does.

Problems in the installer belong to [vercel-labs/skills](https://github.com/vercel-labs/skills), problems in an agent to its maker.
