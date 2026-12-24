// Checks what a reader could trip over in the documentation: links, anchors, pictures without a description, npm scripts and
// installer options that do not exist, facts in numbers. Usage: npm run check:docs [-- --external]   (--external also opens the web addresses)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const list = (dir) => (fs.existsSync(path.join(root, dir)) ? fs.readdirSync(path.join(root, dir)).filter((f) => f.endsWith('.md')).map((f) => path.join(dir, f)) : []);
const pages = [...list('.').filter((f) => !['PROGRESS.md'].includes(f)), ...list('docs'), ...list('.github')];
const json = (file) => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
const scripts = json('package.json').scripts;
const problems = [];
const external = new Map();
const text = new Map(pages.map((p) => [p, fs.readFileSync(path.join(root, p), 'utf8')]));

/** The id GitHub gives a heading. */
const slug = (heading) => heading.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[`*]/g, '').trim().toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, '').replace(/\s/g, '-');
const prose = (t) => t.replace(/```[\s\S]*?```/g, '');
const anchors = new Map([...text].map(([p, t]) => [p, new Set([...prose(t).matchAll(/^#{1,6} (.+)$/gm)].map((m) => slug(m[1])))]));
/** Like existsSync, but exact about capitals, because GitHub is and macOS is not. */
const exists = (target) => {
  let at = root;
  for (const part of path.relative(root, target).split(path.sep).filter(Boolean)) {
    if (!fs.existsSync(at) || !fs.statSync(at).isDirectory() || !fs.readdirSync(at).includes(part)) return false;
    at = path.join(at, part);
  }
  return true;
};

/** Pages of the live site. It answers unknown addresses with its home page, so only the title proves that a page is there. */
const LIVE = 'https://unframe-48j.pages.dev/';
const titleOf = (html) => html.match(/<title>([^<]*)/)?.[1];
const livePage = (url) => {
  const inside = decodeURI(url.slice(LIVE.length).split('#')[0]);
  const file = path.join(root, inside || 'showcase', 'index.html');
  return exists(file) ? titleOf(fs.readFileSync(file, 'utf8')) : null;
};

let links = 0;
for (const [page, body] of text) {
  const plain = prose(body).replace(/`[^`\n]*`/g, (code) => (code.includes('](') ? '' : code));
  const targets = [...plain.matchAll(/\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g), ...plain.matchAll(/(?:href|src|srcset)="([^"]+)"/g)].map((m) => m[1]);
  for (const target of targets) {
    links++;
    if (/^https?:/.test(target)) {
      external.set(target, page);
      if (target.startsWith(LIVE) && !livePage(target)) problems.push(`${page}: ${target} is not a page of the live site`);
      const mirrored = target.match(/^https:\/\/cdn\.jsdelivr\.net\/gh\/shiridharKhatri\/Unframe@main\/(.+)$/);
      if (mirrored && !exists(path.join(root, mirrored[1]))) problems.push(`${page}: ${target} mirrors a file that does not exist`);
      continue;
    }
    const [file, anchor] = target.split('#');
    const full = file ? path.resolve(root, path.dirname(page), file) : path.join(root, page);
    if (!full.startsWith(root) || !exists(full)) problems.push(`${page}: ${target} does not exist`);
    else if (anchor) {
      const known = anchors.get(path.relative(root, full));
      if (known && !known.has(anchor)) problems.push(`${page}: ${target} has no such heading`);
    }
  }
  for (const [tag] of plain.matchAll(/<img [^>]*>/g)) if (!/alt="[^"]+"/.test(tag)) problems.push(`${page}: picture without a description: ${tag.slice(0, 80)}`);
  for (const [, name] of body.matchAll(/npm run ([a-z][\w:-]*)/g)) if (!scripts[name]) problems.push(`${page}: "npm run ${name}" does not exist`);
  for (const [, command] of body.matchAll(/npx skills ((?:add|update|remove|list|use)[^`\n]*)/g)) {
    for (const [flag] of command.matchAll(/--[a-z-]+/g)) {
      if (!['--skill', '--agent', '--global', '--copy', '--list', '--yes', '--all', '--help', '--no-telemetry'].includes(flag)) problems.push(`${page}: installer option ${flag} is not one we have tried`);
    }
  }
  if (/<github-username>|TODO|FIXME|lorem ipsum/i.test(body)) problems.push(`${page}: unfinished text`);
}

// Numbers that the documentation repeats
const data = 'packages/design-engine/data';
const entries = fs.readdirSync(path.join(root, data)).filter((f) => f !== 'rules.json').reduce((n, f) => n + json(`${data}/${f}`).length, 0);
const techniques = json('packages/motion-engine/data/techniques.json');
const facts = [
  [/(\d+)(?= (?:curated )?entries)/g, [entries, ...fs.readdirSync(path.join(root, data)).filter((f) => f !== 'rules.json').map((f) => json(`${data}/${f}`).length)]],
  [/(\d+) (?:documented |motion )?techniques/g, [techniques.length, techniques.filter((t) => !t.implementation).length]],
  [/(\d+) (?:of them )?with (?:finished )?code/g, [techniques.filter((t) => t.implementation).length]],
  [/(\d+) generic patterns/g, [json('packages/quality-engine/data/slop.json').length]],
];
for (const [page, body] of text) {
  for (const [pattern, right] of facts) for (const [all, n] of body.matchAll(pattern)) if (!right.includes(Number(n))) problems.push(`${page}: "${all}" should be ${right[0]}`);
}
const commands = text.get(path.join('docs', 'commands.md')) ?? '';
for (const skill of Object.keys(json('skills-src/skills.json'))) {
  if (!commands.includes(`## /${skill}\n`)) problems.push(`docs/commands.md: /${skill} is missing`);
  if (!text.get('README.md').includes(`\`/${skill}\``)) problems.push(`README.md: /${skill} is missing`);
}

if (process.argv.includes('--external')) {
  // our own addresses only work once the repository is public
  const waiting = [...external];
  await Promise.all(Array.from({ length: 12 }, async () => {
    while (waiting.length) {
      const [url, page] = waiting.pop();
      try {
        const answer = await fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(15000), headers: { 'user-agent': 'Mozilla/5.0 link check' } });
        if (answer.status === 404 || answer.status === 410 || answer.status >= 500) problems.push(`${page}: ${url} answers ${answer.status}`);
        else if (url.startsWith(LIVE) && titleOf(await answer.text()) !== livePage(url)) problems.push(`${page}: ${url} shows another page`);
        else if (!answer.ok) console.log(`note ${url} answers ${answer.status}, look by hand`);
      } catch (error) {
        problems.push(`${page}: ${url} cannot be reached (${error.cause?.code ?? error.name})`);
      }
    }
  }));
}
for (const p of problems) console.log(`FAIL ${p}`);
console.log(`${pages.length} pages, ${links} links, ${external.size} web addresses${process.argv.includes('--external') ? '' : ' not opened'}, ${problems.length} problems`);
process.exitCode = problems.length ? 1 : 0;
