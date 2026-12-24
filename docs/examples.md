# Examples

Five projects and a showcase, all real sites built with the skills’ own parts. The companies and people are invented. The pictures were modelled and rendered for this repository.

| Example | Live | Seed | Shows | Run it |
|---|---|---|---|---|
| [Himalayan expedition](../examples/himalayan-expedition) | [Open](https://unframe-48j.pages.dev/examples/himalayan-expedition/) | 31, Night and Day / Ascent / Cartographic | Five depth layers from night to dawn, a pinned route map, a packing list, GSAP | `npm run dev:himalaya` |
| [Still life photographer](../examples/photography-portfolio) | [Open](https://unframe-48j.pages.dev/examples/photography-portfolio/) | 3, Long Exposure / Catalogue Walk / Editorial Broadside | Gallery, full-screen viewer, a slider between two lights | `npm run dev:photography` |
| [Workshop planner](../examples/productivity-dashboard) | [Open](https://unframe-48j.pages.dev/examples/productivity-dashboard/) | 39, Working Demo / Task Loop / Scandinavian Utility | A quiet tool: plain-language entry, capacity, reordering, undo, local data | `npm run dev:tasks` |
| [One brief, three sites](../examples/one-brief) | [Film](https://unframe-48j.pages.dev/examples/one-brief/cinematic/), [magazine](https://unframe-48j.pages.dev/examples/one-brief/magazine/), [map](https://unframe-48j.pages.dev/examples/one-brief/topographic/) | 151, 18 and 141 | The same sentence as a film, a magazine and a map | `npm run dev:one-brief` |
| [Before and after](../examples/before-after) | [Before](https://unframe-48j.pages.dev/examples/before-after/before/), [after](https://unframe-48j.pages.dev/examples/before-after/after/) | 16, Ingredients First / Question and Evidence / Swiss International | A generic page and its redesign on the same logic | `npm run dev:before-after` |
| [Showcase](../showcase) | [Open](https://unframe-48j.pages.dev/) | any | A page that redesigns itself by seed, a motion playground, the manual | `npm run dev` |

All of them are online at [unframe-48j.pages.dev](https://unframe-48j.pages.dev/), nothing to install.

To run them on your own computer, run `npm install` once in the root first. `npm run dev` builds the examples and opens the showcase at http://localhost:5180 with all of them inside.

## How they were made

The generator proposed the directions. We looked at several and chose; the seed names the one we took. A coding agent then wrote the pages, and departed from the plan where the subject asked for it. They show what the skills lead to with patient work, not what one prompt returns in one minute.

**One brief, three sites.** The brief is “Create a premium trekking website for Nepal.” We chose three seeds from 160 because we wanted a film, a magazine and a map. Text, prices and pictures come from [one file](../examples/one-brief/src/content.js) so that only the design differs. The mountain in the map is invented; do not walk by it.

**Before and after.** We wrote the “before” page by hand as the kind of page this project is against, so it is a specimen, not somebody’s site. Both pages use [the same logic](../examples/before-after/src/useLibrary.js) and pass the same browser test.

## Recording the demos

The films in [`assets/demos`](../assets/demos) are recorded from these sites by a script. Chromium scrolls, hovers and clicks through the real pages at 60 frames a second. Clips are cut, not sped up. Two things are added: a mouse pointer, because an automated browser has none, and the title card at the end of the showreel.

GitHub offers committed MP4 files as downloads only. The links in the README therefore open the same files through [jsDelivr](https://www.jsdelivr.com), a public mirror of GitHub, where they play.

To record them again you need `ffmpeg` and `cwebp`.

```bash
npm run build:sites
```

```bash
npm run demos:record
```

```bash
npm run demos:edit
```

```bash
npm run demos:stills
```

Raw clips go to a temporary folder, or to `UNFRAME_RECORDINGS`. They are large and never belong in a commit.

## Add an example

1. Create a folder in `examples/` with its own `package.json`, and add it to `SITES` in [`scripts/build-sites.mjs`](../scripts/build-sites.mjs).
2. Generate a direction, choose, and write the seed at the top of the stylesheet.
3. Add a journey to [`scripts/test-sites.mjs`](../scripts/test-sites.mjs): the main thing a visitor does.
4. Use only pictures and typefaces that this repository may pass on, and list them in [THIRD_PARTY_NOTICES.md](../THIRD_PARTY_NOTICES.md).

```bash
npm run test:browser -- --sites --only your-example
```
