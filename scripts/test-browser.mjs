// Runs every motion implementation in real browsers: Chromium and WebKit, desktop and phone, with and without reduced motion.
// Usage: npm run test:browser [-- --only text] [-- --chromium] [-- --effects | --sites]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GPU } from './gpu.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const option = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined);
const SLOW = Number(option('--slow') ?? 1); // --slow 4: a processor four times slower, to find checks that depend on speed
const { chromium, webkit } = await import('playwright');
const { createServer } = await import('vite');
const react = (await import('@vitejs/plugin-react')).default;
let failed = false;
const report = {};

async function effects() {
  const server = await createServer({ root, configFile: false, plugins: [react()], logLevel: 'error', server: { port: 0, hmr: false, fs: { allow: [root] } }, optimizeDeps: { entries: ['tests/effects/cases.jsx'], include: ['react', 'react-dom/client', 'three', 'gsap', 'gsap/ScrollTrigger', 'lenis', 'motion/react', '@react-three/fiber', 'kubai-icons', 'kubai-icons-react'] }, cacheDir: path.join(root, 'node_modules/.vite-effects') });
  await server.listen();
  const url = `${server.resolvedUrls.local[0]}tests/effects/index.html`;
  const runs = [
    ['chromium desktop', chromium, {}],
    ['chromium phone', chromium, { viewport: { width: 390, height: 844 } }],
    ['chromium reduced motion', chromium, { reducedMotion: 'reduce' }],
    ...(args.includes('--chromium') ? [] : [['webkit desktop', webkit, {}], ['webkit reduced motion', webkit, { reducedMotion: 'reduce' }]]),
  ];
  const browsers = new Map();
  const launch = (type) => {
    if (!browsers.has(type)) browsers.set(type, type.launch(type === chromium ? { args: GPU } : {}));
    return browsers.get(type);
  };
  const covered = new Set();
  // the first page warms Vite's dependency cache; the others then run side by side
  const one = async ([name, type, context]) => {
    const browser = await launch(type);
    const errors = [];
    // each shard gets its own window, so focus, scroll position and frame timing are not shared
    const shards = option('--only') ? 1 : 3;
    const parts = await Promise.all(
      Array.from({ length: shards }, async (_, shard) => {
        const session = await browser.newContext({ viewport: { width: 1280, height: 800 }, ...context });
        const page = await session.newPage();
        page.on('pageerror', (e) => errors.push(String(e)));
        if (SLOW > 1 && type === chromium) await (await session.newCDPSession(page)).send('Emulation.setCPUThrottlingRate', { rate: SLOW });
        await page.goto(url);
        await page.waitForFunction('window.ready', null, { timeout: 60000 });
        const part = await page.evaluate((o) => window.runAll(o), { only: option('--only'), shard, shards });
        await session.close();
        return part.results;
      }),
    );
    const results = parts.flat();
    const bad = results.filter((r) => r.problems.length);
    results.forEach((r) => r.covers && covered.add(r.covers));
    report[name] = { cases: results.length, failed: bad, errors };
    console.log(`${bad.length || errors.length ? 'FAIL' : 'ok  '} ${name}: ${results.length - bad.length}/${results.length} effects`);
    for (const b of bad) console.log(`   ${b.id}: ${b.problems.join('; ').slice(0, 420)}`);
    for (const e of errors) console.log(`   page error: ${e}`);
    failed ||= Boolean(bad.length || errors.length);
  };
  try {
    await one(runs[0]);
    for (let i = 1; i < runs.length; i += 2) await Promise.all(runs.slice(i, i + 2).map(one));
  } finally {
    for (const b of browsers.values()) await (await b).close();
    await server.close();
  }
  if (!option('--only')) {
    const techniques = JSON.parse(fs.readFileSync(path.join(root, 'packages/motion-engine/data/techniques.json'), 'utf8'));
    const named = new Set(techniques.map((t) => t.implementation).filter((i) => i && !i.startsWith('motion.css')));
    const missing = [...named].filter((n) => !covered.has(n));
    if (missing.length) {
      failed = true;
      console.log(`FAIL implementations without a browser test: ${missing.join(', ')}`);
    } else console.log(`ok   all ${named.size} JavaScript implementations named in techniques.json have a browser test`);
  }
}

if (!args.includes('--sites')) await effects();
if (!args.includes('--effects')) {
  const sites = path.join(root, 'scripts/test-sites.mjs');
  if (fs.existsSync(sites)) {
    const result = await (await import('./test-sites.mjs')).testSites(args);
    report.sites = result.report;
    failed ||= result.failed;
  }
}
fs.mkdirSync(path.join(root, 'test-results'), { recursive: true });
// a partial run replaces its own part only, and every part says when it ran
const resultFile = path.join(root, 'test-results/browser.json');
let earlier = {};
try {
  earlier = JSON.parse(fs.readFileSync(resultFile, 'utf8'));
} catch {}
const ran = new Date().toISOString();
const stamped = Object.fromEntries(Object.entries(report).map(([name, part]) => [name, { ran, ...(option('--only') ? { only: option('--only') } : {}), ...part }]));
fs.writeFileSync(resultFile, `${JSON.stringify({ ...earlier, ...stamped }, null, 2)}\n`);
process.exit(failed ? 1 : 0);
