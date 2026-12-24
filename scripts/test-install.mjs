// Installs the skills into throw-away projects with the real `skills` command, then uses them from there.
// Proves: discovery, all-at-once and single installs, copies and symlinks, several agents, and that each skill works without this repository.
// Usage: npm run test:install [-- --keep]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFile, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CLI = 'skills@1.12.2';
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'unframe-install-'));
const names = Object.keys(JSON.parse(fs.readFileSync(path.join(root, 'skills-src/skills.json'), 'utf8')));
const cache = execFileSync('npm', ['config', 'get', 'cache'], { encoding: 'utf8' }).trim();
const results = [];
const report = { installer: CLI, node: process.version, checks: results };

// A copy of what a visitor would download, in another place, so nothing can reach back into this repository.
const repository = path.join(temp, 'repository');
fs.cpSync(root, repository, { recursive: true, filter: (p) => !/node_modules|\/dist(\/|$)|\/\.git(\/|$)|test-results|\/\.unframe/.test(p.slice(root.length)) });

const run = (command, args, cwd, env = {}) => new Promise((done) => execFile(command, args, { cwd, timeout: 120000, maxBuffer: 2e7, env: { ...process.env, HOME: path.join(temp, 'home'), npm_config_cache: cache, DISABLE_TELEMETRY: '1', DO_NOT_TRACK: '1', CI: '1', UNFRAME_HOME: path.join(cwd, 'state'), ...env } }, (error, stdout, stderr) => done({ code: error ? (error.code ?? 1) : 0, text: `${stdout}\n${stderr}`.replace(/\x1b\[[\d;?]*[A-Za-z]/g, ''), stdout, stderr })));
const skills = (args, cwd) => run('npx', ['--yes', CLI, ...args], cwd);
const project = (name) => {
  const dir = path.join(temp, name);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'package.json'), '{ "name": "trial", "private": true }\n');
  return dir;
};
const check = async (name, fn) => {
  const start = Date.now();
  try {
    const detail = await fn();
    results.push({ name, ok: true, detail, ms: Date.now() - start });
    console.log(`ok   ${name}${detail ? ` (${detail})` : ''}`);
  } catch (error) {
    results.push({ name, ok: false, detail: error.message, ms: Date.now() - start });
    console.log(`FAIL ${name}: ${error.message}`);
  }
};
const need = (value, message) => {
  if (!value) throw new Error(message);
};

/** Runs what each skill claims to offer, from the installed folder. */
async function exercise(folder, cwd) {
  const spec = JSON.parse(fs.readFileSync(path.join(repository, 'skills-src/skills.json'), 'utf8'))[path.basename(folder)];
  const tool = path.join(folder, 'scripts/unframe.mjs');
  const go = (...args) => run(process.execPath, [tool, ...args], cwd);
  const jobs = [['help', go('help')]];
  if (spec.parts.includes('design')) jobs.push(['generate', go('generate', 'A bakery', '--seed', '5', '--json', '--no-history')]);
  if (spec.parts.includes('quality')) jobs.push(['scan', go('scan', cwd)]);
  if (spec.parts.includes('icons')) jobs.push(['icons', go('icons', 'scan', cwd)]);
  for (const [what, job] of jobs) {
    const r = await job;
    need(r.code === 0, `${path.basename(folder)} ${what}: ${r.text.trim().slice(0, 200)}`);
  }
  if (!spec.parts.includes('design')) {
    const r = await go('generate', 'A bakery');
    need(r.code !== 0 && /everything/.test(r.text), `${path.basename(folder)} does not explain that a part is missing`);
  }
  for (const m of fs.readFileSync(path.join(folder, 'SKILL.md'), 'utf8').matchAll(/\]\((references\/[^)]+)\)/g)) need(fs.existsSync(path.join(folder, m[1])), `${m[1]} missing after install`);
  if (spec.motion) {
    const probe = await run(process.execPath, ['--input-type=module', '-e', `const m = await import(${JSON.stringify(path.join(folder, 'assets/motion/core.js'))}); if (typeof m.trackProgress !== 'function') process.exit(1);`], cwd);
    need(probe.code === 0, 'motion core cannot be imported');
  }
}
const inBatches = async (items, size, fn) => {
  for (let i = 0; i < items.length; i += size) await Promise.all(items.slice(i, i + size).map(fn));
};

fs.mkdirSync(path.join(temp, 'home'));
await check('the installer finds all skills', async () => {
  const r = await skills(['add', repository, '--list'], project('list'));
  const missing = names.filter((n) => !new RegExp(`\\b${n}\\b`).test(r.text));
  need(!missing.length, `not listed: ${missing.join(', ')}\n${r.text.slice(-400)}`);
  return `${names.length} listed`;
});

await Promise.all([
  check('install all skills for Claude Code and use every one', async () => {
    const cwd = project('all-claude');
    const r = await skills(['add', repository, '--skill', '*', '-a', 'claude-code', '-y'], cwd);
    need(r.code === 0, r.text.slice(-400));
    const base = path.join(cwd, '.claude/skills');
    const got = fs.readdirSync(base).sort();
    need(names.every((n) => got.includes(n)), `installed only ${got.join(', ')}`);
    await inBatches(names, 5, (n) => exercise(path.join(base, n), cwd));
    return `${got.length} skills`;
  }),
  check('install one skill alone', async () => {
    const cwd = project('single');
    const r = await skills(['add', repository, '--skill', 'parallax', '-a', 'claude-code', '-y'], cwd);
    need(r.code === 0, r.text.slice(-400));
    const got = fs.readdirSync(path.join(cwd, '.claude/skills'));
    need(got.length === 1 && got[0] === 'parallax', got.join(', '));
    await exercise(path.join(cwd, '.claude/skills/parallax'), cwd);
  }),
  check('several agents at once share one copy', async () => {
    const cwd = project('agents');
    const r = await skills(['add', repository, '--skill', 'everything', '-a', 'claude-code', 'codex', 'cursor', 'gemini-cli', 'github-copilot', 'opencode', 'cline', 'antigravity', '-y'], cwd);
    need(r.code === 0, r.text.slice(-400));
    const places = ['.agents/skills/everything', '.claude/skills/everything'].map((p) => path.join(cwd, p));
    for (const p of places) {
      need(fs.existsSync(path.join(p, 'SKILL.md')), `${path.relative(cwd, p)} missing`);
      await exercise(p, cwd);
    }
    return places.map((p) => `${path.relative(cwd, p)}: ${fs.lstatSync(p).isSymbolicLink() ? 'symlink' : 'folder'}`).join(', ');
  }),
  check('install with --copy leaves real files', async () => {
    const cwd = project('copies');
    const r = await skills(['add', repository, '--skill', 'icons', '-a', 'claude-code', 'codex', '--copy', '-y'], cwd);
    need(r.code === 0, r.text.slice(-400));
    const p = path.join(cwd, '.claude/skills/icons');
    need(!fs.lstatSync(p).isSymbolicLink(), 'is a symlink');
    await exercise(p, cwd);
  }),
]);

for (const agent of ['windsurf', 'kiro-cli']) {
  await check(`installer accepts ${agent}`, async () => {
    const cwd = project(`agent-${agent}`);
    const r = await skills(['add', repository, '--skill', 'polish', '-a', agent, '-y'], cwd);
    need(r.code === 0, r.text.trim().slice(-300));
    const hit = fs.readdirSync(cwd).filter((n) => n.startsWith('.')).map((n) => `${n}/skills/polish`).filter((p) => fs.existsSync(path.join(cwd, p, 'SKILL.md')));
    need(hit.length, 'no skill folder found');
    return hit.join(', ');
  });
}

await check('every skill works after the source repository is gone, moved to a path with spaces', async () => {
  const from = path.join(temp, 'all-claude/.claude/skills');
  const cwd = path.join(temp, 'a folder with spaces');
  fs.cpSync(from, path.join(cwd, 'skills'), { recursive: true, dereference: true });
  const moved = path.join(temp, 'gone');
  fs.renameSync(repository, moved);
  try {
    const spec = JSON.parse(fs.readFileSync(path.join(moved, 'skills-src/skills.json'), 'utf8'));
    await inBatches(names, 5, async (n) => {
      const r = await run(process.execPath, [path.join(cwd, 'skills', n, 'scripts/unframe.mjs'), ...(spec[n].parts.includes('design') ? ['concepts', 'A bakery', '--json'] : ['help'])], cwd);
      need(r.code === 0, `${n}: ${r.text.slice(0, 200)}`);
    });
  } finally {
    fs.renameSync(moved, repository);
  }
});

const failed = results.filter((r) => !r.ok).length;
fs.mkdirSync(path.join(root, 'test-results'), { recursive: true });
fs.writeFileSync(path.join(root, 'test-results/install.json'), `${JSON.stringify(report, null, 2)}\n`);
if (process.argv.includes('--keep')) console.log(`Kept ${temp}`);
else fs.rmSync(temp, { recursive: true, force: true });
console.log(`${results.length - failed} of ${results.length} install checks passed.`);
process.exit(failed ? 1 : 0);
