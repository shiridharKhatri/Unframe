// Checks the generated skills against the Agent Skills specification and for broken links or imports.
// Usage: npm run validate [-- --official]   --official also runs the specification's own validator through uv (needs network the first time)
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const problems = [];
const say = (skill, text) => problems.push(`${skill}: ${text}`);
const EXPECTED = ['everything', 'unslop', 'redesign', 'animate', 'parallax', 'cinematic', 'immersive', 'kinetic', 'transitions', 'icons', 'remix', 'polish', 'audit', 'optimize', 'surprise'];
const ALLOWED = new Set(['name', 'description', 'license', 'compatibility', 'metadata', 'allowed-tools']);

export function frontmatter(text) {
  const match = text.match(/^---\n([\s\S]*?)\n---\n/);
  if (!match) return null;
  const data = {};
  let parent = null;
  for (const line of match[1].split('\n')) {
    const nested = line.match(/^ {2}([\w-]+): (.*)$/);
    const top = line.match(/^([\w-]+):(?: (.*))?$/);
    if (nested && parent) data[parent][nested[1]] = nested[2].replace(/^"|"$/g, '');
    else if (top && top[2] === undefined) data[(parent = top[1])] = {};
    else if (top) {
      parent = null;
      data[top[1]] = top[2];
    } else return null;
  }
  return data;
}

const folder = path.join(root, 'skills');
if (!fs.existsSync(folder)) {
  console.error('No skills/ folder. Run npm run build first.');
  process.exit(1);
}
try {
  execFileSync(process.execPath, [path.join(root, 'scripts/build-skills.mjs'), '--check'], { stdio: 'pipe' });
} catch (error) {
  problems.push(String(error.stderr).trim());
}
const found = fs.readdirSync(folder).filter((n) => fs.statSync(path.join(folder, n)).isDirectory());
for (const name of EXPECTED) if (!found.includes(name)) say(name, 'missing');
for (const name of found) if (!EXPECTED.includes(name)) say(name, 'not in the expected list');

const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]));
let links = 0;
let imports = 0;
for (const name of found) {
  const dir = path.join(folder, name);
  const text = fs.readFileSync(path.join(dir, 'SKILL.md'), 'utf8');
  const meta = frontmatter(text);
  if (!meta) {
    say(name, 'frontmatter cannot be read');
    continue;
  }
  if (meta.name !== name) say(name, `name "${meta.name}" does not match the folder`);
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(meta.name) || meta.name.length > 64) say(name, 'name breaks the specification');
  if (!meta.description || meta.description.length > 1024) say(name, `description has ${meta.description?.length ?? 0} characters`);
  if (/: |[<>]| #/.test(meta.description)) say(name, 'description contains characters that YAML or an agent may misread');
  if (!/Use when/.test(meta.description)) say(name, 'description does not say when to use the skill');
  if ((meta.compatibility ?? '').length > 500) say(name, 'compatibility is too long');
  for (const key of Object.keys(meta)) if (!ALLOWED.has(key)) say(name, `unknown field ${key}`);
  if (text.split('\n').length > 500) say(name, 'SKILL.md is longer than 500 lines');
  const files = walk(dir);
  const reached = new Set();
  for (const file of files) {
    const source = fs.readFileSync(file, 'utf8');
    if (file.endsWith('.md')) {
      for (const m of source.matchAll(/\]\((?!https?:|#|mailto:)([^)\s]+)\)/g)) {
        links++;
        const target = path.resolve(path.dirname(file), m[1].split('#')[0]);
        if (!target.startsWith(dir) || !fs.existsSync(target)) say(name, `${path.relative(dir, file)} links to ${m[1]}, which is not in this skill`);
        reached.add(target);
      }
    }
    if (/\.(m?js|jsx)$/.test(file)) {
      for (const m of source.matchAll(/(?:from|import)\s*\(?\s*['"](\.[^'"]+)['"]/g)) {
        imports++;
        const target = path.resolve(path.dirname(file), m[1]);
        const isLazy = file.endsWith('cli/unframe.mjs'); // optional parts are loaded on demand and reported politely
        if (!isLazy && !fs.existsSync(target)) say(name, `${path.relative(dir, file)} imports ${m[1]}, which is not in this skill`);
      }
    }
    if (source.includes(root)) say(name, `${path.relative(dir, file)} contains a path from the build machine`);
  }
  for (const file of files.filter((f) => f.includes('/references/'))) if (!reached.has(file)) say(name, `${path.relative(dir, file)} is never linked`);
  // functions that the text mentions as available must be in the skill's assets
  const assets = files.filter((f) => f.includes('/assets/motion/')).map((f) => fs.readFileSync(f, 'utf8')).join('\n');
  if (assets) for (const m of text.matchAll(/`(\w+\.(?:jsx?|css))`/g)) if (!fs.existsSync(path.join(dir, 'assets/motion', m[1]))) say(name, `SKILL.md names ${m[1]}, which is not in assets/motion`);
}

if (process.argv.includes('--official')) {
  const tool = ['--from', 'git+https://github.com/agentskills/agentskills#subdirectory=skills-ref', 'skills-ref', 'validate'];
  const results = found.map((name) => [name, spawnSync('uvx', [...tool, path.join(folder, name)], { encoding: 'utf8' })]);
  if (results[0][1].error) problems.push('The official validator needs uv (https://docs.astral.sh/uv/).');
  else {
    for (const [name, r] of results) if (r.status) say(name, `official validator: ${(r.stderr || r.stdout).trim()}`);
    if (results.every(([, r]) => !r.status)) console.log(`Official Agent Skills validator: ${results.length} of ${results.length} valid.`);
  }
}
if (problems.length) {
  console.error(problems.join('\n'));
  console.error(`\n${problems.length} problems.`);
  process.exit(1);
}
console.log(`${found.length} skills valid. ${links} links and ${imports} imports resolve inside their own skill.`);
