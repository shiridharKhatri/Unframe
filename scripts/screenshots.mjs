// Takes the stills in assets/screenshots and assets/comparisons, and the banner. Needs built sites and cwebp. Usage: node scripts/screenshots.mjs [text]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { GPU } from './gpu.mjs';
import { run } from './recorder.mjs';
import { serve } from './serve.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'unframe-stills-'));
const SIZES = { wide: { width: 1920, height: 1080 }, desk: { width: 1440, height: 900 }, phone: { width: 390, height: 844 } };
const top = (page, y) => page.evaluate((k) => scrollTo({ top: innerHeight * k, behavior: 'instant' }), y);
const show = (page, selector, share = 0) => page.evaluate(([s, k]) => scrollTo({ top: document.querySelector(s).getBoundingClientRect().top + scrollY - innerHeight * k, behavior: 'instant' }), [selector, share]);
/** Scrolls there in steps, so that everything on the way has been seen and loaded. */
const walk = async (page, selector, share = 0) => {
  const y = await page.evaluate(([s, k]) => document.querySelector(s).getBoundingClientRect().top + scrollY - innerHeight * k, [selector, share]);
  for (let at = 0; at < y; at += 500) {
    await page.evaluate((v) => scrollTo({ top: v, behavior: 'instant' }), at);
    await page.waitForTimeout(25);
  }
  await show(page, selector, share);
};

const H = 'examples/himalayan-expedition';
const P = 'examples/photography-portfolio';
const D = 'examples/productivity-dashboard';
const B = 'examples/one-brief';
const T = 'examples/before-after';
/** name: [site, page, size, what to do first] */
const STILLS = {
  'screenshots/expedition-hero': [H, '', 'wide', (p) => top(p, 1.7)],
  'screenshots/expedition-parallax': [H, '', 'desk', (p) => top(p, 0.72)],
  'screenshots/expedition-destination': [H, '', 'desk', (p) => walk(p, '.pass', -0.6)],
  'screenshots/expedition-route': [H, '', 'desk', async (p) => (await walk(p, '#route', -1.2), await p.getByRole('button', { name: /^Samdo/ }).click(), await p.waitForTimeout(900))],
  'screenshots/expedition-mobile': [H, '', 'phone', (p) => top(p, 1)],
  'screenshots/photography-hero': [P, '', 'wide'],
  'screenshots/photography-gallery': [P, '', 'desk', (p) => walk(p, '[data-plate="citrus"]', 0.08)],
  'screenshots/photography-interaction': [P, '', 'desk', async (p) => (await walk(p, '.seam', 0.08), await p.getByRole('slider').fill('38'))],
  'screenshots/photography-fullscreen': [P, '', 'desk', async (p) => (await walk(p, '[data-plate="citrus"]', 0.1), await p.locator('[data-plate="citrus"]').click(), await p.mouse.move(5, 5), await p.waitForTimeout(1500))],
  'screenshots/photography-mobile': [P, '', 'phone'],
  'screenshots/dashboard-main': [D, '', 'wide'],
  'screenshots/dashboard-task': [D, '', 'desk', async (p) => (await p.locator('.row-main').first().click(), await p.waitForTimeout(700))],
  'screenshots/dashboard-states': [D, '', 'desk', async (p) => (await p.locator('#new-job').fill('Build a staircase 6h'), await p.keyboard.press('Enter'), await p.waitForTimeout(700))],
  'screenshots/dashboard-icons': [D, '', 'desk', async (p) => (await p.locator('.list > .rows').getByRole('checkbox').first().click(), await p.waitForTimeout(900))],
  'screenshots/dashboard-mobile': [D, '', 'phone'],
  'screenshots/showcase-home': ['showcase', '?seed=4', 'wide'],
  'screenshots/showcase-playground': ['showcase', '?seed=4', 'desk', (p) => walk(p, '.playground', 0.02)],
  'screenshots/showcase-generator': ['showcase', '?seed=4', 'desk', (p) => walk(p, '#designs', 0.02)],
  'screenshots/showcase-install': ['showcase', '?seed=4', 'desk', (p) => walk(p, '#commands', 0.02)],
  'comparisons/nepal-a-cinematic': [B, 'cinematic/', 'desk', (p) => top(p, 1.8)],
  'comparisons/nepal-a-section': [B, 'cinematic/', 'desk', (p) => walk(p, '.band-2', 0.3)],
  'comparisons/nepal-b-magazine': [B, 'magazine/', 'desk'],
  'comparisons/nepal-b-section': [B, 'magazine/', 'desk', (p) => walk(p, '.answer', 0.02)],
  'comparisons/nepal-c-topographic': [B, 'topographic/', 'desk'],
  'comparisons/nepal-c-section': [B, 'topographic/', 'desk', (p) => walk(p, '#high-camp', -0.12)],
  'comparisons/before': [T, 'before/', 'desk'],
  'comparisons/before-tools': [T, 'before/', 'desk', (p) => walk(p, '#tools', 0.1)],
  'comparisons/after': [T, 'after/', 'desk'],
};

const only = process.argv[2] ?? '';
const jobs = Object.entries(STILLS).filter(([name]) => name.includes(only));
const servers = new Map();
for (const [, [site]] of jobs) if (!servers.has(site)) servers.set(site, await serve(path.join(root, site, 'dist')));
const browser = await chromium.launch({ args: GPU });
const save = async (page, name, width, quality = 84) => {
  const png = path.join(temp, `${name.replace('/', '-')}.png`);
  const file = path.join(root, 'assets', `${name}.webp`);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  await page.screenshot({ path: png });
  await run('cwebp', ['-quiet', '-q', String(quality), ...(width ? ['-resize', String(width), '0'] : []), png, '-o', file]);
};
let next = 0;
let failed = false;
await Promise.all(Array.from({ length: 5 }, async () => {
  while (next < jobs.length) {
    const [name, [site, address, size, before]] = jobs[next++];
    const phone = size === 'phone';
    const context = await browser.newContext({ viewport: SIZES[size], deviceScaleFactor: phone ? 2 : 1, isMobile: phone, hasTouch: phone });
    const page = await context.newPage();
    page.setDefaultTimeout(8000);
    try {
      await page.goto(servers.get(site).url + address, { waitUntil: 'networkidle' });
      await page.evaluate(() => document.fonts.ready);
      await before?.(page);
      await page.waitForTimeout(1500);
      await save(page, name);
    } catch (error) {
      failed = true;
      console.log(`FAIL ${name}: ${error.message.split('\n')[0]}`);
    }
    await context.close();
  }
}));
if (!only || 'branding/banner'.includes(only)) {
  // The banner: every letter shows another of the real pages. One picture per colour scheme of GitHub.
  for (const scheme of ['light', 'dark']) {
    const page = await (await browser.newContext({ viewport: { width: 1280, height: 350 }, deviceScaleFactor: 2 })).newPage();
    await page.goto(`file://${path.join(root, 'scripts/assets/banner.html')}?${scheme}`, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(400);
    const png = path.join(temp, `banner-${scheme}.png`);
    await page.screenshot({ path: png, omitBackground: true });
    await run('cwebp', ['-quiet', '-q', '88', png, '-o', path.join(root, `assets/branding/banner-${scheme}.webp`)]);
  }
  if (!only) for (const [name, files] of [['side-by-side', ['before-tools', 'after']], ['one-brief', ['nepal-a-cinematic', 'nepal-b-magazine', 'nepal-c-topographic']]]) {
    const inputs = files.flatMap((f) => ['-i', path.join(root, `assets/comparisons/${f}.webp`)]);
    const png = path.join(temp, `${name}.png`);
    await run('ffmpeg', ['-v', 'error', '-y', ...inputs, '-filter_complex', `${files.map((_, i) => `[${i}:v]scale=960:-2[s${i}]`).join(';')};${files.map((_, i) => `[s${i}]`).join('')}hstack=inputs=${files.length}`, '-frames:v', '1', png]);
    await run('cwebp', ['-quiet', '-q', '82', png, '-o', path.join(root, `assets/comparisons/${name}.webp`)]);
  }
}
await browser.close();
fs.rmSync(temp, { recursive: true });
process.exit(failed ? 1 : 0);
