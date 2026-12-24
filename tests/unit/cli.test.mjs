import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFile } from 'node:child_process';

const cli = new URL('../../packages/cli/unframe.mjs', import.meta.url).pathname;
const slop = new URL('../fixtures/slop', import.meta.url).pathname;
const place = () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'unframe-cli-'));
  return { cwd: dir, env: { ...process.env, UNFRAME_HOME: path.join(dir, 'home') } };
};
const run = (args, options = place()) => new Promise((done) => execFile(process.execPath, [cli, ...args], options, (error, stdout, stderr) => done({ code: error?.code ?? 0, stdout, stderr, options })));

test('help lists the commands', async () => {
  const { code, stdout } = await run(['help']);
  assert.equal(code, 0);
  for (const c of ['generate', 'concepts', 'remix', 'storyboard', 'save', 'history', 'compare', 'export', 'import', 'reset', 'detect', 'scan', 'verify', 'score', 'icons']) assert.ok(stdout.includes(c), c);
});

test('--json output parses and a seed reproduces it', async () => {
  const [a, b] = await Promise.all([run(['generate', 'A ferry company', '--seed', '31', '--json']), run(['generate', 'A ferry company', '--seed', '31', '--json'])]);
  assert.equal(a.code, 0, a.stderr);
  const pick = (r) => { const j = JSON.parse(r.stdout); return (j.fingerprint ?? j.direction?.fingerprint ?? j); };
  const [x, y] = [pick(a), pick(b)];
  delete x.timestamp; delete y.timestamp;
  assert.deepEqual(x, y);
});

test('save, export, reset and import go round', async () => {
  const at = place();
  assert.equal((await run(['save', 'A ferry company', '--seed', '31'], at)).code, 0);
  const file = path.join(at.cwd, 'dna.json');
  assert.equal((await run(['export', '--out', file], at)).code, 0);
  assert.notEqual((await run(['reset'], at)).code, 0, 'reset must ask for --force');
  assert.equal((await run(['reset', '--force'], at)).code, 0);
  const back = await run(['import', file], at);
  assert.equal(back.code, 0, back.stderr);
  assert.match((await run(['inspect'], at)).stdout, /31/);
});

test('bad input gives a sentence and a non-zero code, not a stack trace', async () => {
  for (const args of [['nonsense'], ['generate', 'x', '--intensity', '9'], ['generate', 'x', '--seed'], ['show', 'heroes', 'not-there'], ['icons', 'scan', '--format', 'emoji'], ['score', 'missing.json']]) {
    const r = await run(args);
    assert.notEqual(r.code, 0, args.join(' '));
    assert.ok((r.stderr + r.stdout).trim().length > 10, args.join(' '));
    assert.ok(!/\n\s+at .*\(.*:\d+:\d+\)/.test(r.stderr), `${args.join(' ')}: ${r.stderr}`);
  }
});

test('scan reports findings with files', async () => {
  const r = await run(['scan', slop]);
  assert.match(r.stdout, /style\.css/);
  const j = JSON.parse((await run(['scan', slop, '--json'])).stdout);
  assert.ok(j.measured.length > 30);
});

test('detect names the stack and the areas to leave alone, without reading secrets', async () => {
  const at = place();
  fs.writeFileSync(path.join(at.cwd, 'package.json'), JSON.stringify({ dependencies: { next: '16', react: '19', 'next-auth': '5', stripe: '18' } }));
  fs.writeFileSync(path.join(at.cwd, '.env.local'), 'STRIPE_SECRET=sk_live_123');
  fs.mkdirSync(path.join(at.cwd, 'app/api/checkout'), { recursive: true });
  fs.writeFileSync(path.join(at.cwd, 'app/api/checkout/route.js'), 'export async function POST() {}');
  const { stdout } = await run(['detect', '--json'], at);
  assert.match(stdout, /next/i);
  assert.match(stdout, /api/);
  assert.ok(!stdout.includes('sk_live_123'));
});

test('a seed without its brief is refused by save and storyboard, and explained by generate', async () => {
  for (const command of ['save', 'storyboard']) {
    const r = await run([command, '--seed', '31']);
    assert.notEqual(r.code, 0, command);
    assert.match(r.stderr, /needs the brief/);
  }
  assert.match((await run(['generate', '--seed', '31'])).stderr, /without a brief/);
});

test('later commands continue from the saved brief, and extra modifiers count', async () => {
  const at = place();
  const pick = (r) => { const j = JSON.parse(r.stdout).fingerprint; delete j.timestamp; return j; };
  const brief = ['A ferry company for tired trekkers', '--avoid', 'dark', '--cinematic'];
  const made = pick(await run(['generate', ...brief, '--seed', '31', '--json'], at));
  assert.match((await run(['save', ...brief, '--seed', '31'], at)).stdout, /Saved seed 31/);
  assert.deepEqual(pick(await run(['generate', '--seed', '31', '--json'], at)), made, 'the saved context reproduces the design');
  assert.match((await run(['generate', '--seed', '32'], at)).stderr, /saved context/);
  const remix = JSON.parse((await run(['remix', '--avoid', 'photo', '--seed', '5', '--json'], at)).stdout);
  assert.deepEqual(remix.context.avoid, ['dark', 'photo'], 'a modifier without a brief must not be ignored');
  const again = JSON.parse((await run(['generate', '--avoid', 'photo', '--seed', String(remix.seed), '--json'], at)).stdout);
  assert.equal(again.fingerprint.hero, remix.fingerprint.hero);
});

test('words typed as an audience are reduced to a known group and never stored', async () => {
  const at = place();
  await run(['save', 'A ferry company', '--audience', 'my neighbour henrietta and other tourists', '--seed', '3'], at);
  const stored = fs.readFileSync(path.join(at.cwd, '.unframe/design.json'), 'utf8');
  assert.ok(!stored.includes('henrietta'));
  assert.match(stored, /travellers/);
});

test('save says so and fails when the project is read-only', { skip: process.platform === 'win32' || process.getuid?.() === 0 }, async () => {
  const at = place();
  const cwd = path.join(at.cwd, 'locked');
  fs.mkdirSync(cwd);
  fs.chmodSync(cwd, 0o555);
  const r = await run(['save', 'A ferry company', '--seed', '31'], { ...at, cwd });
  fs.chmodSync(cwd, 0o755);
  assert.equal(r.code, 1);
  assert.match(r.stdout, /^Not saved/);
  assert.match(r.stderr, /Could not write project memory/);
});

test('values that would do nothing are refused', async () => {
  const cases = [[['generate', 'x', '--lock', 'heroo:map-opening'], /Cannot lock/], [['generate', 'x', '--avoid', 'zzz'], /does not know "zzz"/], [['generate', 'x', '--prefer', 'zzz'], /does not know/], [['generate', 'x', '--assets', 'zzz'], /Unknown asset/], [['generate', 'x', '--format', 'xml'], /--format takes/], [['export', '--scope', 'bogus'], /--scope takes/], [['export'], /no project memory/], [['list', 'heroes', '--kind', 'zzz'], /--kind takes/]];
  for (const [args, message] of cases) {
    const r = await run(args);
    assert.notEqual(r.code, 0, args.join(' '));
    assert.match(r.stderr, message);
  }
});
