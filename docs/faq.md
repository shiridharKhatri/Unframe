# FAQ

**Can I see results before installing?**
Yes. The [showcase](https://unframe-48j.pages.dev/) and all [example sites](examples.md) are online.

**Is this a component library or a template?**
Neither. It is instructions, data and small scripts for your coding agent. What it builds is ordinary code in your project.

**Does it cost anything?**
No. Your agent may, and a full site takes a long session.

**Does it send my code anywhere?**
Unframe sends nothing. Your agent sends what it always sends to its model. The installer has its own telemetry, which [can be turned off](installation.md#without-questions).

**Will the same seed give me the same site?**
The same direction, not the same site. The seed fixes opening, layout, type, colour, story and motion. The agent writes the code, and writes it differently each time.

**Will two sites ever look alike?**
They can. Similar seeds, briefs and models can land close together. The generator avoids your recent work, and `/remix` insists on at least six different parts. [What we measured](decisions.md#diversity)

**Can I use it on a site that already makes money?**
Yes, with care. The skill tells the agent to leave business logic, forms, payments, sign-in and routes alone. Agents make mistakes: commit first, read the diff, run your tests.

**Can I keep our brand?**
`--preserve-brand` keeps logo, colours, typefaces and tone.

**Which framework do I need?**
The one you have. React with Vite is tested; others have [guidance](frameworks.md).

**Why only Kubai Icons?**
Mixed icon sets are one of the clearest signs of an assembled page. One set with built-in states fixes that. Brand logos stay as they are.

**Do I have to use GSAP or three.js?**
No. Most effects use the browser alone. Libraries come in when a scene needs them, and `--no-webgl` keeps 3D out.

**Were the demo videos edited?**
They are cut, not sped up. A script scrolls and clicks through the real sites in a real browser and records them. The mouse pointer is drawn in, because an automated browser has none, and the last seconds of the showreel are a title card. [How to record them](examples.md#recording-the-demos)

**Did the generator make the example sites by itself?**
It proposed directions. We chose among them, and a coding agent built the pages. [Which seeds, and why](examples.md)
