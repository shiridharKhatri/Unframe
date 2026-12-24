// Builds the examples side by side, then the showcase, which contains a copy of them. Usage: npm run build:sites [-- --examples]
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const SITES = ['examples/himalayan-expedition', 'examples/photography-portfolio', 'examples/productivity-dashboard', 'examples/one-brief', 'examples/before-after', 'showcase'].filter((s) => fs.existsSync(path.join(root, s, 'package.json')));

/** Examples with more than one page. Everything else is tested at its root. */
export const PAGES = { 'examples/one-brief': ['cinematic', 'magazine', 'topographic'], 'examples/before-after': ['before', 'after'] };

export const buildSites = async ({ showcase = true } = {}) => {
  const build = (site) => new Promise((done) => {
    execFile(process.execPath, [path.join(root, 'node_modules/vite/bin/vite.js'), 'build', '--logLevel', 'warn'], { cwd: path.join(root, site) }, (error, stdout, stderr) => done({ site, ok: !error, text: `${stdout}${stderr}`.trim() }));
  });
  const results = await Promise.all(SITES.filter((s) => s !== 'showcase').map(build));
  if (showcase && SITES.includes('showcase')) results.push(await build('showcase'));
  for (const { site, ok, text } of results) {
    const assets = path.join(root, site, 'dist/assets');
    const js = ok ? fs.readdirSync(assets).filter((f) => f.endsWith('.js')).reduce((n, f) => n + fs.statSync(path.join(assets, f)).size, 0) : 0;
    console.log(`${ok ? 'ok  ' : 'FAIL'} ${site}${ok ? ` (${Math.round(js / 1024)} kB of JavaScript before compression)` : ''}${text ? `\n${text}` : ''}`);
  }
  return results.every((r) => r.ok);
};
if (process.argv[1] === fileURLToPath(import.meta.url)) process.exit((await buildSites({ showcase: !process.argv.includes('--examples') })) ? 0 : 1);
