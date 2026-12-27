// Browser checks for the built sites: the quality engine at nine widths, then the things a visitor can do.
// Usage: npm run test:browser -- --sites [--site text] [--built] [--shots] [--slow 4]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { summarise, verify } from '../packages/quality-engine/src/browser.node.js';
import { PAGES, SITES, buildSites } from './build-sites.mjs';
import { serve } from './serve.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
/** --slow 4 makes the processor four times slower, to find checks that depend on speed. */
const SLOW = process.argv.includes('--slow') ? Number(process.argv[process.argv.indexOf('--slow') + 1]) : 1;
const need = (value, message) => {
  if (!value) throw new Error(message);
};
/** A frozen page never answers, and Playwright waits for it without end. Better a named failure than a silent half hour. */
const within = (seconds, work) => {
  let timer;
  const limit = new Promise((_, reject) => (timer = setTimeout(() => reject(new Error(`no answer for ${seconds * SLOW} seconds, the page or browser is frozen`)), seconds * SLOW * 1000)));
  return Promise.race([work, limit]).finally(() => clearTimeout(timer));
};
const until = async (fn, message, time = 4000) => {
  const end = Date.now() + time * SLOW;
  while (Date.now() < end) {
    if (await fn()) return;
    await new Promise((r) => setTimeout(r, 60));
  }
  throw new Error(message);
};
const text = (page, selector) => page.locator(selector).first().innerText();
const scrollToNode = (page, selector, block = 'center') => page.evaluate(([s, b]) => document.querySelector(s).scrollIntoView({ block: b, behavior: 'instant' }), [selector, block]);

/** The request that every page of examples/one-brief puts together ends up on the clipboard. */
const copies = async (page, context, button, expected) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.getByRole('button', { name: button }).click();
  await until(async () => expected.test(await page.evaluate(() => navigator.clipboard.readText())), `clipboard: ${await page.evaluate(() => navigator.clipboard.readText())}`);
};

/** The same steps for the page before and the page after. Everything goes through names that a screen reader hears. */
const LIBRARY = {
  async 'search, kinds and the free filter narrow the list'(page) {
    const count = () => page.locator('[data-tool][data-status]').count();
    need((await count()) === 12, `${await count()} tools at the start`);
    await page.getByRole('searchbox', { name: 'Search tools' }).fill('drill');
    await until(async () => (await count()) === 1, 'search does not narrow');
    await page.getByRole('searchbox', { name: 'Search tools' }).fill('');
    await page.getByRole('group', { name: 'Kind' }).getByRole('button', { name: 'Garden' }).click();
    await until(async () => (await count()) === 3, 'kind does not narrow');
    await page.getByRole('group', { name: 'Kind' }).getByRole('button', { name: 'All' }).click();
    await page.getByText('Only free tools').click();
    await until(async () => (await count()) === 10, 'tools that are out still show');
    await page.getByRole('searchbox', { name: 'Search tools' }).fill('submarine');
    await until(async () => (await count()) === 0, 'finds a submarine');
    await page.getByRole('button', { name: /Clear filters|Show every tool/ }).click();
    await until(async () => (await count()) === 12, 'filters do not clear');
  },
  async 'three tools can be reserved, a fourth is refused, one goes back'(page) {
    const status = page.getByRole('status');
    const bag = page.getByRole('region', { name: 'Your tools' });
    need(await page.getByRole('button', { name: 'Reserve G clamp' }).isDisabled(), 'a tool that is out can be taken');
    await bag.getByLabel('Pick up on').selectOption('Friday');
    for (const tool of ['Claw hammer', 'Hand saw', 'Ladder']) {
      await page.getByRole('button', { name: `Reserve ${tool}` }).click();
      await until(async () => (await status.innerText()) === `${tool} is yours for a week, from Friday.`, `no word about the ${tool}`);
      await until(() => bag.getByRole('button', { name: `Return ${tool}` }).count(), `${tool} is not in the bag`);
    }
    await page.getByRole('button', { name: 'Reserve Spade' }).click();
    await until(async () => (await status.innerText()).startsWith('Three tools at a time'), 'the fourth tool is not refused');
    await bag.getByRole('button', { name: 'Return Hand saw' }).click();
    await until(async () => page.getByRole('button', { name: 'Reserve Hand saw' }).isEnabled(), 'the saw does not come back');
    need((await bag.getByRole('button', { name: /^Return/ }).count()) === 2, 'wrong number of tools in the bag');
  },
};

const JOURNEYS = {
  'examples/before-after/before': LIBRARY,
  'examples/before-after/after': LIBRARY,
  'examples/one-brief/cinematic': {
    async 'the light comes up, and goes down on the way back'(page) {
      const night = () => page.evaluate(() => Number(getComputedStyle(document.querySelector('.f-night')).opacity));
      need((await night()) > 0.8, 'does not start in the dark');
      await page.evaluate(() => scrollTo({ top: innerHeight * 1.8, behavior: 'instant' }));
      await until(async () => (await night()) < 0.05, 'the sun does not rise');
      const planes = await page.evaluate(() => ['.f-ranges', '.f-peak', '.f-crest'].map((s) => new DOMMatrix(getComputedStyle(document.querySelector(s)).transform).a));
      need(planes[0] < planes[1] && planes[1] < planes[2], `planes: ${planes}`);
      await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
      await until(async () => (await night()) > 0.8, 'it stays day');
    },
    async 'the altimeter climbs'(page) {
      const height = async () => Number(await text(page, '[data-value]'));
      await scrollToNode(page, '.band-1');
      await until(async () => (await height()) > 2600 && (await height()) < 3800, `height ${await height()}`);
      await scrollToNode(page, '.band-4');
      await until(async () => (await height()) > 5000, 'never reaches the pass');
    },
    async 'a walk is chosen with the arrow keys and requested'(page, context) {
      await page.getByRole('tab', { name: 'Manaslu' }).focus();
      await page.keyboard.press('ArrowLeft');
      need(await page.getByRole('tabpanel', { name: 'Langtang' }).isVisible(), 'tabs do not follow the keys');
      await page.getByRole('button', { name: 'One more' }).click();
      await copies(page, context, 'Copy the request', /3 people would like to walk Langtang .*€2,820/);
    },
  },
  'examples/one-brief/magazine': {
    async 'the chapter bar follows the argument'(page) {
      await scrollToNode(page, '#objection');
      await until(async () => (await page.locator('.chapters [aria-current]').allInnerTexts()).includes('The objection'), 'chapter is not marked');
      await until(() => page.evaluate(() => new DOMMatrix(getComputedStyle(document.querySelector('.chapters a i')).transform).a === 1), 'a chapter that was read is not full');
    },
    async 'the coupon only offers months in which the walk runs'(page, context) {
      await page.getByText('Mardi Himal, 5 days').click();
      await page.getByText('March', { exact: true }).click();
      await page.getByText('Manaslu, 14 days').click();
      need(!(await page.getByText('March', { exact: true }).count()), 'Manaslu in March');
      await copies(page, context, 'Copy this letter', /Manaslu .*in April/);
    },
  },
  'examples/one-brief/topographic': {
    async 'one height is traced with the pointer and with the slider'(page) {
      const shown = () => text(page, '.trace b');
      const before = await shown();
      await page.waitForTimeout(400);
      await page.mouse.move(820, 330);
      await page.mouse.move(840, 340);
      await until(async () => (await shown()) !== before, 'the pointer reads no height');
      need((await text(page, '.reading')) === (await shown()), 'label and slider disagree');
      await page.getByRole('slider').focus();
      const pointer = await shown();
      await page.keyboard.press('ArrowRight');
      need((await shown()) !== pointer, 'the keyboard does not change the height');
    },
    async 'the map travels to each stop'(page) {
      const view = () => page.evaluate(() => document.querySelector('.trail').getAttribute('viewBox'));
      const start = await view();
      await page.getByRole('navigation', { name: 'Places on the map' }).getByRole('link', { name: '1,770 m' }).click();
      await until(async () => (await view()) !== start && Number((await view()).split(' ')[2]) < 260, `view ${await view()}`);
      await until(async () => (await page.locator('.tabs [aria-current]').innerText()) === '1,770 m', 'tab does not follow');
    },
    async 'the lines come off and can be drawn again'(page) {
      await scrollToNode(page, '.paper');
      await until(() => page.locator('.paper > canvas').count(), 'no drawing');
      await page.getByRole('button', { name: 'Remove all of them' }).click();
      await until(async () => !(await page.locator('.paper > canvas').count()), 'the lines stay');
      await page.getByRole('button', { name: 'Draw the lines again' }).click();
      await until(() => page.locator('.paper > canvas').count(), 'the lines do not come back');
    },
    async 'profile and list point at the same camp, and the request is copied'(page, context) {
      await page.getByRole('button', { name: /^Forest Camp/ }).focus();
      await until(() => page.evaluate(() => [...document.querySelectorAll('.profile .pin')].findIndex((n) => n.classList.contains('on')) === 2), 'the profile does not follow');
      await page.getByRole('button', { name: /^Langtang/ }).click();
      await copies(page, context, /^Copy the request/, /Langtang \(8 days/);
    },
  },
  'examples/himalayan-expedition': {
    async 'the browser holds the opening, and no filter runs in it'(page) {
      await page.waitForFunction(() => document.querySelectorAll('.plane img[data-copied]').length === 5);
      for (const at of [0.4, 1, 1.6]) {
        await page.evaluate((y) => scrollTo({ top: innerHeight * y, behavior: 'instant' }), at);
        await page.waitForTimeout(120);
        const state = await page.evaluate(() => {
          const stage = document.querySelector('.opening');
          return { top: Math.round(stage.getBoundingClientRect().top), position: getComputedStyle(stage).position, filters: [...stage.querySelectorAll('*')].filter((n) => getComputedStyle(n).filter !== 'none').length };
        });
        need(state.top === 0 && state.position === 'sticky' && state.filters === 0, `at ${at} screens: ${JSON.stringify(state)}`);
      }
      await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
    },
    async 'the night turns into day and back'(page) {
      const night = () => page.evaluate(() => Number(getComputedStyle(document.querySelector('.sky-night')).opacity));
      need((await night()) > 0.95, 'does not start at night');
      await page.evaluate(() => scrollTo({ top: innerHeight * 1.7, behavior: 'instant' }));
      await until(async () => (await night()) < 0.05, 'dawn never comes');
      const scales = await page.evaluate(() => [...document.querySelectorAll('.plane')].map((n) => new DOMMatrix(getComputedStyle(n).transform).a));
      need(new Set(scales.map((s) => s.toFixed(2))).size === 5, `the planes move together: ${scales}`);
      await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
      await until(async () => (await night()) > 0.95, 'night does not come back');
    },
    async 'the map follows scrolling, pins and arrows'(page) {
      await page.getByRole('button', { name: /^Samagaon/ }).click();
      await until(async () => (await text(page, '.map-now')).includes('Samagaon'), 'pin does not lead to its stop');
      await page.getByRole('button', { name: 'Next stop' }).click();
      await until(async () => (await text(page, '.map-now')).includes('Samdo'), 'next stop does not work');
      await until(() => page.evaluate(() => parseFloat(document.querySelector('.route-done').style.strokeDasharray) > 700), 'route is not drawn');
      need((await text(page, '.bar-height')) === '3,875 m', 'header height does not follow');
    },
    async 'packing changes the weight'(page) {
      const weight = () => text(page, '.scale strong');
      const before = await weight();
      await page.getByRole('button', { name: /Sleeping bag/ }).click();
      need((await weight()) !== before && (await text(page, '.scale p')).includes('too much'), 'weight does not change');
    },
    async 'the letter is written and copied'(page, context) {
      await context.grantPermissions(['clipboard-read', 'clipboard-write']);
      await page.getByLabel('Your name').fill('Asha');
      await page.getByLabel(/People/).fill('1');
      need(/There is one of us/.test(await text(page, '.letter-sheet p')), 'letter does not follow the form');
      await page.getByRole('button', { name: 'Copy the letter' }).click();
      await until(async () => (await page.evaluate(() => navigator.clipboard.readText())).endsWith('Asha'), 'nothing copied');
    },
  },
  'examples/photography-portfolio': {
    async 'a plate opens, turns and closes with the keyboard'(page) {
      await scrollToNode(page, '#citrus');
      await page.locator('[data-plate="citrus"]').focus();
      await page.keyboard.press('Enter');
      await until(() => page.locator('dialog[open]').count(), 'viewer does not open');
      need((await text(page, '#viewer-name')) === 'Oranges at noon', 'wrong plate');
      await page.waitForTimeout(1300);
      await page.keyboard.press('ArrowRight');
      await until(async () => (await text(page, '#viewer-name')) === 'Stair without a house', 'arrow key does not turn');
      await page.waitForTimeout(1300);
      await page.keyboard.press('Escape');
      await until(async () => !(await page.locator('dialog[open]').count()), 'Escape does not close');
      await until(() => page.evaluate(() => document.activeElement?.dataset.plate === 'stair-and-shadow'), 'focus is lost');
      need((await page.evaluate(() => document.documentElement.style.overflow)) === '', 'page stays locked');
    },
    async 'the seam moves with the arrow keys'(page) {
      const seam = page.getByRole('slider');
      await seam.focus();
      const clip = () => page.evaluate(() => document.querySelector('.seam-top').style.clipPath);
      const before = await clip();
      await page.keyboard.press('ArrowLeft');
      need((await clip()) !== before, 'seam does not move');
    },
    async 'the rail marks the plate on screen'(page) {
      await scrollToNode(page, '#folded-paper');
      await until(async () => (await page.locator('.rail nav [aria-current]').innerText().catch(() => '')) === '4', 'rail does not follow');
    },
    async 'the list shows a picture under the pointer'(page) {
      await scrollToNode(page, '.index ul');
      await page.locator('.index button').nth(1).hover();
      await until(() => page.evaluate(() => [...document.querySelectorAll('body > [aria-hidden="true"] img')].some((i) => /citrus/.test(i.src) && getComputedStyle(i.parentElement).visibility === 'visible')), 'no preview');
    },
  },
  'examples/productivity-dashboard': {
    async 'a job is read, added, kept after a reload and undone'(page) {
      await page.keyboard.press('n');
      await page.keyboard.type('Oil the oak top 1.5h @Mina');
      need((await text(page, '.reading')).includes('1 h 30, Mina'), `reading: ${await text(page, '.reading')}`);
      await page.keyboard.press('Enter');
      await until(() => page.locator('.row', { hasText: 'Oil the oak top' }).count(), 'not added');
      await page.reload();
      need(await page.locator('.row', { hasText: 'Oil the oak top' }).count(), 'lost after reload');
      await page.getByRole('checkbox', { name: 'Oil the oak top, done' }).click();
      await until(async () => !(await page.locator('.list > .rows .row', { hasText: 'Oil the oak top' }).count()), 'not completed');
      await page.getByRole('button', { name: 'Undo' }).click();
      await until(() => page.locator('.list > .rows .row', { hasText: 'Oil the oak top' }).count(), 'undo does not work');
    },
    async 'jobs change order with the keyboard and with the pointer'(page) {
      const order = () => page.locator('.list > .rows .row-title').allInnerTexts();
      const before = await order();
      await page.locator('[data-handle]').first().focus();
      for (const key of ['Space', 'ArrowDown', 'Space']) await page.keyboard.press(key);
      await until(async () => (await order())[1] === before[0], 'keyboard reorder');
      await page.waitForTimeout(500); // the row is still sliding into place
      const grip = await page.locator('[data-handle]').nth(0).boundingBox();
      await page.mouse.move(grip.x + 10, grip.y + 10);
      await page.mouse.down();
      await page.mouse.move(grip.x + 10, grip.y + 95, { steps: 12 });
      await page.mouse.up();
      await until(async () => (await order())[0] === before[0], `pointer reorder: ${await order()}`);
      const now = await order();
      await page.reload();
      need((await order()).join() === now.join(), 'order is not saved');
    },
    async 'an overfull day offers to move a job'(page) {
      await page.locator('#new-job').fill('Build a staircase 6h');
      await page.keyboard.press('Enter');
      await page.getByRole('button', { name: 'Move it' }).click();
      await until(async () => !(await page.locator('.relief').count()), 'day is still too full');
    },
    async 'details are edited and the panel closes'(page) {
      await page.locator('.row-main').first().click();
      await page.getByLabel('Job', { exact: true }).fill('A new name');
      await until(async () => (await text(page, '.row-title')) === 'A new name', 'title does not follow');
      await page.keyboard.press('Escape');
      await until(() => page.evaluate(() => document.querySelector('.panel').inert), 'panel stays open');
    },
    async 'broken saved data does not break the page'(page) {
      await page.evaluate(() => localStorage.setItem('benchday-v1', '{oops'));
      await page.reload();
      need((await text(page, '.empty')).length > 5, 'no empty state');
      need((await text(page, '.toasts')).includes('could not be read'), 'no message');
    },
  },
};
try {
  Object.assign(JOURNEYS, (await import('../showcase/journeys.mjs')).default({ need, until, text, scrollToNode }));
} catch (error) {
  if (error.code !== 'ERR_MODULE_NOT_FOUND') throw error;
}

export async function testSites(args = []) {
  const pick = args.includes('--site') ? args[args.indexOf('--site') + 1] : '';
  const report = {};
  // --built reuses the last build, so that several parts can run side by side
  let failed = args.includes('--built') ? false : !(await buildSites());
  if (failed) return { report, failed };
  const fail = (line) => {
    failed = true;
    console.log(`FAIL ${line}`);
  };

  // The checks themselves: they must find the planted faults, and stay quiet on the careful page.
  const checkFixtures = async () => {
    const planted = ['centred-hero', 'accent-word', 'eyebrow', 'equal-triplet', 'icon-tile', 'nested-cards', 'blob', 'arrow-suffix', 'fake-numbers', 'section-order', 'contrast', 'unnamed-control'];
    await Promise.all(['slop-rendered', 'considered'].map(async (name) => {
      const server = await serve(path.join(root, 'tests/fixtures', name));
      const run = await within(90, verify(server.url, { sizes: [390, 1280] })).catch((error) => fail(`fixture "${name}": ${error.message.split('\n')[0]}`));
      server.close();
      if (!run) return;
      const result = summarise(run);
      report[`fixture ${name}`] = { failures: result.failures.length, patterns: result.slop.map((s) => s.id) };
      const missed = planted.filter((c) => !result.checks.includes(`dom:${c}`));
      const good = name === 'considered' ? !result.failures.length && !result.slop.length : !missed.length;
      const line = `fixture "${name}": ${result.failures.length} failures, ${result.slop.length} generic patterns`;
      if (good) console.log(`ok   ${line}`);
      else fail(name === 'considered' ? `${line}\n${JSON.stringify([...result.failures, ...result.slop.map((s) => [s.id, s.evidence])]).slice(0, 1200)}` : `${line}, not found: ${missed.join(', ')}`);
    }));
  };

  const play = async ({ id: site, dir, page: sub }) => {
    const server = await serve(dir);
    const browser = await chromium.launch();
    const done = await Promise.all(
      Object.entries(JOURNEYS[site] ?? {}).map(async ([name, run]) => {
        const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
        const page = await context.newPage();
        page.setDefaultTimeout(SLOW > 1 ? 20000 : 8000);
        if (SLOW > 1) await (await context.newCDPSession(page)).send('Emulation.setCPUThrottlingRate', { rate: SLOW });
        const errors = [];
        page.on('pageerror', (e) => errors.push(e.message));
        try {
          await within(60, (async () => {
            await page.goto(server.url + sub, { waitUntil: 'load' });
            await page.waitForTimeout(400);
            await run(page, context);
          })());
          need(!errors.length, errors.join('; '));
          console.log(`ok   ${site}: ${name}`);
          return { name, ok: true };
        } catch (error) {
          fail(`${site}: ${name}: ${error.message.split('\n')[0]}`);
          return { name, ok: false, detail: error.message.split('\n')[0] };
        } finally {
          await within(10, context.close()).catch(() => {});
        }
      }),
    );
    await within(10, browser.close()).catch(() => {});
    server.close();
    report[site] = { journeys: done };
  };

  const inspect = async ({ id: site, dir, page: sub }) => {
    const server = await serve(dir);
    const run = await within(150, verify(server.url + sub, { full: true, out: args.includes('--shots') ? path.join(root, 'test-results/shots') : null, name: path.basename(site) })).catch((error) => fail(`${site}: nine widths: ${error.message.split('\n')[0]}`));
    server.close();
    if (!run) return;
    const result = summarise(run);
    Object.assign(report[site], {
      failures: result.failures,
      patterns: result.slop.map(({ id, title, where, evidence }) => ({ id, title, where, evidence })),
      notes: result.notes,
      lab: run.viewports.map((v) => ({ width: v.size, ...v.performance })),
      frames: run.scroll.frames,
      keyboard: run.keyboard,
    });
    if (result.failures.length) for (const f of result.failures) fail(`${site} at ${f.where}: ${f.check}: ${f.detail}`);
    else console.log(`ok   ${site}: nine widths, keyboard, reduced motion, fast scrolling`);
    // the page before must stay generic, otherwise the comparison shows nothing
    if (site.endsWith('/before') && result.slop.length < 3) fail(`${site}: only ${result.slop.length} generic patterns found`);
    for (const s of result.slop) console.log(`note ${site}: ${s.id} at ${s.where.join(',')}: ${s.evidence.slice(0, 3).join(' | ')}`);
    for (const n of result.notes) console.log(`note ${site} at ${n.where}: ${n.check}: ${n.detail.slice(0, 260)}`);
  };
  const sites = SITES.flatMap((site) => (PAGES[site] ?? ['']).map((page) => ({ id: page ? `${site}/${page}` : site, dir: path.join(root, site, 'dist'), page: page && `${page}/` }))).filter((s) => s.id.includes(pick));
  // every site opens a page per journey, so a small machine takes fewer sites at a time
  const jobs = [...(pick ? [] : [checkFixtures]), ...sites.map((s) => () => play(s))];
  await Promise.all(Array.from({ length: Math.max(1, Math.floor(os.availableParallelism() / 3 / SLOW)) }, async () => {
    while (jobs.length) await jobs.shift()();
  }));
  // two at a time: a larger crowd would spoil frame times
  for (let i = 0; i < sites.length; i += 2) await Promise.all(sites.slice(i, i + 2).map(inspect));
  return { report, failed };
}
if (process.argv[1] === fileURLToPath(import.meta.url)) process.exit((await testSites(process.argv.slice(2))).failed ? 1 : 0);
