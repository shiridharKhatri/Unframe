// Films the demos from the built sites. Usage: npm run build:sites && node scripts/record.mjs [scene ...]
// The raw clips land outside the repository, in $UNFRAME_RECORDINGS or the system's temporary folder. scripts/edit-demos.mjs cuts them.
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { GPU } from './gpu.mjs';
import { film } from './recorder.mjs';
import { serve } from './serve.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = process.env.UNFRAME_RECORDINGS ?? path.join(os.tmpdir(), 'unframe-recordings');
const button = (d, name, inside = d.page) => inside.getByRole('button', { name }).first();
const middle = (d, selector, share = 0.5) => d.page.evaluate(([s, k]) => {
  const n = document.querySelector(s);
  scrollTo({ top: n.getBoundingClientRect().top + scrollY + n.offsetHeight / 2 - innerHeight * k, behavior: 'instant' });
}, [selector, share]);

/** The same hand movements for the page before and the page after. Every step waits for its turn on the clock, so the two clips stay together. */
const library = async (d) => {
  const start = Date.now();
  const at = async (s) => d.wait(Math.max(0, s - (Date.now() - start) / 1000));
  const search = d.page.getByRole('searchbox', { name: 'Search tools' });
  await at(0.4);
  await d.press(search, 0.7);
  await at(1.4);
  await d.type('dr', 130);
  await at(2.6);
  await d.press(button(d, 'Reserve Cordless drill'), 0.7);
  await at(4.4);
  await search.fill('');
  await at(4.7);
  await d.press(button(d, 'Hand', d.page.getByRole('group', { name: 'Kind' })), 0.7);
  await at(6.2);
  await d.press(button(d, 'Reserve Claw hammer'), 0.7);
  await at(8.2);
  await d.press(d.page.getByText('Only free tools'), 0.8);
  await at(10);
  await d.press(button(d, 'Return Cordless drill'), 0.9);
  await at(12.4);
};

export const SCENES = {
  film: { site: 'examples/one-brief', page: 'cinematic/', scene: async (d) => (await d.wait(0.5), await d.scroll(1.9, 3.4), await d.wait(0.7)) },
  magazine: { site: 'examples/one-brief', page: 'magazine/', scene: async (d) => (await d.wait(0.5), await d.scroll('#claim', 1.9, { share: 0.05 }), await d.scroll(1.95, 1.6), await d.wait(0.2), await d.scroll('.reason-air', 1.5, { share: 0.14 }), await d.wait(0.6)) },
  map: {
    site: 'examples/one-brief', page: 'topographic/', before: (d) => d.place(1120, 640),
    scene: async (d) => {
      await d.wait(0.3);
      await d.move(1010, 330, 1);
      await d.move(860, 420, 0.8);
      await d.move(940, 560, 0.8);
      await d.scroll('#map', 1.5, { share: 0.3 });
      await d.scroll('#high-camp', 1.9, { share: -0.1 });
      await d.scroll('#road', 1.9, { share: -0.1 });
      await d.scroll('#viewpoint', 1.9, { share: -0.1 });
      await d.wait(0.7);
    },
  },
  rubbing: {
    site: 'examples/one-brief', page: 'topographic/', before: (d) => middle(d, '.paper'),
    scene: async (d) => {
      await d.place(420, 330);
      await d.wait(0.4);
      await d.page.mouse.down();
      for (const [x, y, t] of [[960, 250, 0.6], [470, 420, 0.6], [1010, 400, 0.6], [520, 520, 0.5], [980, 540, 0.5]]) await d.move(x, y, t);
      await d.page.mouse.up();
      await d.wait(0.8);
    },
  },
  dawn: { site: 'examples/himalayan-expedition', scene: async (d) => (await d.wait(0.5), await d.scroll(1.75, 4), await d.wait(0.5), await d.scroll(0, 3), await d.wait(0.3), await d.scroll(1.75, 2.4), await d.wait(0.4)) },
  layers: {
    site: 'showcase', page: '?seed=4', before: (d) => middle(d, '.depth-scene', 0.95),
    scene: async (d) => {
      const slider = d.page.locator('.depth input[type="range"]');
      await d.scroll('.depth input[type="range"]', 2.8, { share: 0.78 });
      const box = await slider.boundingBox();
      const y = box.y + box.height / 2;
      await d.move(box.x + 8, y, 0.6);
      await d.page.mouse.down();
      await d.move(box.x + box.width - 8, y, 1.7);
      await d.wait(0.6);
      await d.move(box.x + 8, y, 1.3);
      await d.page.mouse.up();
      await d.wait(0.4);
    },
  },
  route: {
    site: 'examples/himalayan-expedition', before: (d) => d.jump('#route'),
    scene: async (d) => {
      await d.wait(0.4);
      const from = await d.page.evaluate(() => scrollY / innerHeight);
      await d.scroll(from + 3.4, 6);
      await d.press(button(d, 'Next stop'), 0.8);
      await d.wait(1.6);
    },
  },
  gallery: {
    site: 'examples/photography-portfolio', before: (d) => middle(d, '[data-plate="citrus"]'),
    scene: async (d) => {
      await d.place(1300, 720);
      await d.wait(0.3);
      await d.press('[data-plate="citrus"]', 0.8);
      await d.wait(1.7);
      await d.page.keyboard.press('ArrowRight');
      await d.wait(1.6);
      await d.page.keyboard.press('Escape');
      await d.wait(1.3);
    },
  },
  seam: {
    site: 'examples/photography-portfolio', before: (d) => middle(d, '.seam'),
    scene: async (d) => {
      const box = await d.page.locator('.seam').boundingBox();
      const y = Math.min(700, box.y + box.height * 0.6);
      await d.place(box.x + box.width / 2, y);
      await d.wait(0.3);
      await d.page.mouse.down();
      await d.move(box.x + box.width * 0.12, y, 1.4);
      await d.move(box.x + box.width * 0.9, y, 1.9);
      await d.page.mouse.up();
      await d.wait(0.4);
    },
  },
  planner: {
    site: 'examples/productivity-dashboard',
    scene: async (d) => {
      await d.wait(0.4);
      await d.press('#new-job', 0.6);
      await d.type('Oil the oak top 1h @Mina', 48);
      await d.wait(0.4);
      await d.page.keyboard.press('Enter');
      await d.wait(0.9);
      const grip = await d.page.locator('[data-handle]').nth(2).boundingBox();
      await d.move(grip.x + 11, grip.y + 11, 0.7);
      await d.page.mouse.down();
      await d.move(grip.x + 14, grip.y - 118, 1);
      await d.page.mouse.up();
      await d.wait(0.6);
      await d.press(d.page.locator('.list > .rows').getByRole('checkbox').first(), 0.6);
      await d.wait(1.5);
    },
  },
  wall: { site: 'examples/before-after', page: 'after/', scene: library },
  'pair-before': { site: 'examples/before-after', page: 'before/', size: [960, 1080], scale: 1, before: async (d) => d.jump('.filters', 0.1), scene: library },
  'pair-after': { site: 'examples/before-after', page: 'after/', size: [960, 1080], scale: 1, scene: library },
  dress: {
    site: 'showcase', page: '?seed=4',
    scene: async (d) => {
      const next = button(d, 'Next seed');
      await d.wait(0.5);
      await d.press(next, 0.8);
      for (let i = 0; i < 4; i++) {
        await d.wait(1.15);
        await d.press();
      }
      await d.wait(1.2);
    },
  },
  icons: {
    site: 'showcase', page: '?seed=4', size: [960, 540], scale: 2, before: (d) => middle(d, '.icon-field', 0.5),
    scene: async (d) => {
      const field = d.page.locator('.icon-field');
      for (const [name, t] of [['Bell', 0.5], ['Compass', 0.4], ['Flame', 0.4], ['Hourglass', 0.4], ['Lock', 0.35], ['Mail', 0.35], ['Rocket', 0.4], ['Trash', 0.4], ['Umbrella', 0.4]]) {
        await d.to(button(d, name, field), t);
        await d.wait(0.55);
      }
      await d.press(button(d, 'Rocket', field), 0.4);
      await d.wait(0.7);
    },
  },
  states: {
    site: 'examples/one-brief', page: 'topographic/', size: [1120, 630], scale: 12 / 7, before: (d) => middle(d, '.booking form', 0.55),
    scene: async (d) => {
      await d.wait(0.3);
      await d.press(button(d, 'One more'), 0.6);
      await d.wait(0.35);
      await d.press();
      await d.wait(0.5);
      await d.press(button(d, /^Copy the request/), 0.7);
      await d.wait(2.4);
    },
  },
  navigation: {
    site: 'showcase', page: '?seed=4', size: [1120, 630], scale: 12 / 7, before: (d) => d.jump('.designs', 0.05),
    scene: async (d) => {
      await d.wait(0.3);
      for (const n of [1, 2, 0]) {
        await d.press(d.page.locator('.designs-pick button').nth(n), 0.6);
        await d.wait(1.1);
      }
    },
  },
  'phone-dawn': { site: 'examples/himalayan-expedition', phone: true, size: [390, 844], scale: 1.28, scene: async (d) => (await d.wait(0.4), await d.scroll(1.7, 3.2), await d.wait(0.3), await d.scroll('.statement', 2, { share: 0.2 }), await d.wait(1.6)) },
  'phone-map': { site: 'examples/one-brief', page: 'topographic/', phone: true, size: [390, 844], scale: 1.28, scene: async (d) => (await d.wait(0.4), await d.scroll(1.2, 2.2), await d.wait(0.4), await d.scroll(2.4, 2.2), await d.wait(0.4), await d.scroll(3.6, 1.9)) },
  'phone-wall': {
    site: 'examples/before-after', page: 'after/', phone: true, size: [390, 844], scale: 1.28,
    scene: async (d) => {
      await d.wait(0.9);
      await button(d, 'Reserve Claw hammer').tap();
      await d.wait(1.4);
      await button(d, 'Reserve Spanner').tap();
      await d.wait(1.2);
      await d.scroll(0.9, 1.6);
      await button(d, 'Reserve Cordless drill').tap();
      await d.wait(1.6);
    },
  },
};

const only = process.argv.slice(2);
const jobs = Object.entries(SCENES).filter(([name]) => !only.length || only.includes(name));
const servers = new Map();
for (const [, { site }] of jobs) if (!servers.has(site)) servers.set(site, await serve(path.join(root, site, 'dist')));
let next = 0;
let failed = false;
// two cameras at a time: a third one costs frames
await Promise.all([0, 1].map(async () => {
  const browser = await chromium.launch({ args: GPU });
  while (next < jobs.length) {
    const [name, { site, page = '', ...job }] = jobs[next++];
    try {
      const r = await film(browser, { name, url: servers.get(site).url + page, out, ...job });
      console.log(`${name}: ${r.seconds} s, ${r.painted} painted frames, usually ${r.median} a second, ${r.width} by ${r.height}`);
    } catch (error) {
      failed = true;
      console.log(`FAIL ${name}: ${error.message.split('\n')[0]}`);
    }
  }
  await browser.close();
}));
console.log(out);
process.exit(failed ? 1 : 0);
