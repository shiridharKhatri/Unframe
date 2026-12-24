# Finding a direction

A direction is a set of connected decisions: how the page opens, how it moves through its story, where text and images sit, how it is lettered, coloured and animated. Changing colour, font or radius alone is the same design again.

## 1. Read before you decide

- The brief, any brand files, and the copy that already exists.
- In an existing project: run `detect`, then open the main layout, two or three pages, the global styles and one component. Note what already has character. See [existing-projects.md](existing-projects.md).
- The subject itself. Write down ten concrete nouns from its world: tools, places, papers, materials, sounds, units, routines. A ferry company has tide tables, ropes, lane markings, cabin keys. These are the raw material. Categories such as "modern" or "clean" are not.
- What visitors came to do, in one sentence with a verb.

If you can see the web, look at how the subject presents itself in print, signs, packaging and film before looking at other websites. Never copy a site.

## 2. Generate, then argue

```
node <skill-dir>/scripts/unframe.mjs concepts "<brief>" --json
```

The generator proposes combinations that fit together and that differ from recent work. It does not know the client. Treat its output as a strong starting position:

- Keep a proposed element when you can say why it belongs to this subject.
- Swap one that does not, with `list <category>` and `--lock slot:id`.
- Reject the whole concept if it would suit any other company in the sector equally well.

Three concepts must differ in structure: opening, layout, story order and art direction. Describe each in three sentences: what visitors see first, how the page moves, what they will remember.

Choose without asking when one clearly serves the visitor's task best. Ask only when the choice changes what the business says about itself, for example a playful voice for a funeral home.

**Without Node.js:** read `scripts/lib/design-engine/data/*.json` directly. Each entry is one line, so text search works. Pick one entry from each file, check `scripts/lib/design-engine/data/rules.json` for clashes, and pick entries whose `industries` or `kinds` match.

## 3. Make it belong

For each decision write one line: *because of this fact about the subject, this*. If the reason is "it looks good", look for a better decision. Then:

- Name one signature idea. Everything else supports it or stays quiet.
- Name one thing you will not do that people expect in this sector.
- Check the words. The opening headline should be a sentence only this organisation could say.

## 4. Record it

```
node <skill-dir>/scripts/unframe.mjs save "<same brief and modifiers>" --seed <seed>
```

Use the words and modifiers you gave to `generate` or `concepts`: a seed gives a different design with another brief. This stores ids and the seed in `.unframe/design.json` inside the project (its folder has a `.gitignore`) and a fingerprint in `~/.unframe`. It never stores the brief, code or names. If it answers "Not saved", say so and keep the fingerprint in your reply. Nothing is sent anywhere.

A saved identity is binding. Later bug fixes, new pages and small requests use `inspect` and keep that identity. Only `/remix`, `/redesign`, `/surprise` or a clear request from the person changes it.

When no file system is available, print the fingerprint in your reply and reuse it from the conversation.

## Range

Do not drift to dark, cinematic, oversized type by habit. A parish council, a tax tool and a children's library need different things, and calm pages can be the most original. If your last few designs shared a trait, `history` shows it.
