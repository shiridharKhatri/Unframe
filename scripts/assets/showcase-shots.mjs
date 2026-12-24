// Pictures for the showcase: the template and the design of the comparison, and the three examples.
// Needs built sites (npm run build:sites) and cwebp. Usage: node scripts/assets/showcase-shots.mjs [examples|versus]
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { serve } from '../serve.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const out = path.join(root, 'showcase/public/images');
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'unframe-shots-'));
const only = process.argv[2];
const browser = await chromium.launch();
const save = async (page, name, locator) => {
  const png = path.join(temp, `${name}.png`);
  await (locator ?? page).screenshot({ path: png });
  execFileSync('cwebp', ['-quiet', '-q', '82', png, '-o', path.join(out, `${name}.webp`)]);
  console.log(`${name}.webp ${Math.round(fs.statSync(path.join(out, `${name}.webp`)).size / 1024)} kB`);
};
const jobs = [];
if (only !== 'versus') {
  for (const id of ['himalayan-expedition', 'photography-portfolio', 'productivity-dashboard']) {
    jobs.push((async () => {
      const server = await serve(path.join(root, 'examples', id, 'dist'));
      for (const [suffix, viewport] of [['', { width: 1440, height: 900 }], ['-phone', { width: 390, height: 844 }]]) {
        const page = await (await browser.newContext({ viewport })).newPage();
        await page.goto(server.url, { waitUntil: 'networkidle' });
        await page.waitForTimeout(1800);
        await save(page, `site-${id}${suffix}`);
      }
      server.close();
    })());
  }
  jobs.push((async () => {
    const server = await serve(path.join(root, 'examples/one-brief/dist'));
    for (const id of ['cinematic', 'magazine', 'topographic']) {
      const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
      await page.goto(`${server.url}${id}/`, { waitUntil: 'networkidle' });
      if (id === 'cinematic') await page.evaluate(() => scrollTo({ top: innerHeight * 1.8, behavior: 'instant' }));
      await page.waitForTimeout(1800);
      await save(page, `one-${id}`);
    }
    server.close();
  })());
}
if (only !== 'examples') {
  jobs.push((async () => {
    const page = await (await browser.newContext({ viewport: { width: 1600, height: 1000 } })).newPage();
    await page.goto(`file://${path.join(root, 'scripts/assets/template-before.html')}`);
    await save(page, 'before');
    const server = await serve(path.join(root, 'showcase/dist'));
    await page.goto(`${server.url}?poster=bakery&seed=27`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(1200);
    await save(page, 'after');
    server.close();
  })());
}
await Promise.all(jobs);
await browser.close();
fs.rmSync(temp, { recursive: true });
