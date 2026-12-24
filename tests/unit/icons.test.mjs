import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { parseAst } from 'vite';
import { kubaiCatalogue, match, migrateIcons, pascal, pruneIcons, scanIcons } from '../../packages/icon-engine/src/icons.node.js';

const root = new URL('../..', import.meta.url).pathname;
const require = createRequire(import.meta.url);
const aliases = require('../../packages/icon-engine/data/aliases.json');

function project({ kubai = true } = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'unframe-icons-'));
  fs.mkdirSync(path.join(dir, 'src'));
  fs.writeFileSync(path.join(dir, 'package.json'), JSON.stringify({ name: 'x', dependencies: { 'lucide-react': '1', 'react-icons': '5', react: '19' } }));
  fs.writeFileSync(path.join(dir, 'src/a.jsx'), `import { Trash2, Search as Find, Github, type LucideIcon } from 'lucide-react';
export const A = () => <div><button aria-label="Delete"><Trash2 size={18} /></button><button><Find /></button><Github /></div>;
`);
  fs.writeFileSync(path.join(dir, 'src/b.jsx'), `import { FiBell } from 'react-icons/fi';
export const B = () => <a href="/alerts"><FiBell className="i" /> Alerts</a>;
`);
  if (kubai) {
    fs.mkdirSync(path.join(dir, 'node_modules'));
    for (const p of ['kubai-icons', 'kubai-icons-react']) fs.symlinkSync(path.join(root, 'node_modules', p), path.join(dir, 'node_modules', p));
  }
  return dir;
}

test('every alias points to an icon that exists in at least one style', () => {
  const c = kubaiCatalogue(root);
  assert.ok(c.verified, 'kubai-icons should be installed in this repository');
  for (const [from, to] of Object.entries(aliases)) assert.ok(c.line.has(to) || c.layered.has(to) || c.duotone.has(to), `${from} → ${to}`);
});

test('scan finds libraries, equivalents, brand marks and unnamed controls', () => {
  const report = scanIcons(project());
  const names = report.matched.map((m) => `${m.name}:${m.icon}`);
  assert.ok(names.some((n) => n.startsWith('Trash2:')), names.join());
  assert.ok(names.some((n) => n === 'FiBell:bell'), names.join());
  assert.match(report.unmatched.find((u) => u.name === 'Github').reason, /brand mark/);
  assert.equal(report.matched.find((m) => m.name === 'Search').unnamedControls, 1);
});

test('migration keeps labels and props, and only imports exports that exist', async () => {
  const dir = project();
  const dry = migrateIcons(dir);
  assert.equal(dry.written, false);
  assert.match(fs.readFileSync(path.join(dir, 'src/a.jsx'), 'utf8'), /from 'lucide-react'/);
  migrateIcons(dir, { write: true });
  const a = fs.readFileSync(path.join(dir, 'src/a.jsx'), 'utf8');
  assert.match(a, /from 'kubai-icons-react\/line'/);
  assert.match(a, /aria-label="Delete"/);
  assert.match(a, /size=\{18\}/);
  assert.match(a, /trigger="auto"/);
  assert.match(a, /import \{ Github, type LucideIcon \} from 'lucide-react'/, 'the brand mark and the type keep their import');
  const line = await import('kubai-icons-react/line');
  for (const m of a.matchAll(/import \{ ([^}]+) \} from 'kubai-icons-react\/line'/g)) for (const s of m[1].split(', ')) assert.ok(line[s.split(' as ')[0]], `${s} is not exported`);
});

test('nothing is written when exports cannot be verified', () => {
  const dir = project({ kubai: false });
  assert.throws(() => migrateIcons(dir, { write: true }), /not installed/);
  assert.match(fs.readFileSync(path.join(dir, 'src/a.jsx'), 'utf8'), /lucide-react/);
});

test('prune removes only packages nothing uses', () => {
  const dir = project();
  migrateIcons(dir, { write: true });
  const report = pruneIcons(dir, { write: true });
  assert.deepEqual(report.removable, ['react-icons']);
  assert.deepEqual(report.stillUsed, ['lucide-react']);
  const deps = JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8')).dependencies;
  assert.ok(deps.react && !deps['react-icons'] && deps['lucide-react']);
});

test('a missing icon gives suggestions, never another library', () => {
  const miss = match('SomethingFolderThatDoesNotExist', kubaiCatalogue(root), 'line');
  assert.equal(miss.icon, null);
  assert.ok(miss.suggestions.every((s) => kubaiCatalogue(root).line.has(s)));
  assert.equal(pascal('mail-plus'), 'MailPlus');
});

const nasty = `'use client';
import {
  Bell, // rings, "loudly", {or not}
  /* the person's own page */
  User,
  Search as Find,
  type LucideIcon,
} from 'lucide-react';
import type { LucideProps } from 'lucide-react';
import { useState } from 'react';
// import { Trash2 } from 'lucide-react';
export { Settings } from 'lucide-react';
const Lazy = () => import('lucide-react');
type User2 = { id: string };
const list: Array<User> = [];
export function A(props: LucideProps) {
  const [user] = useState<User>();
  const Icon: LucideIcon = Bell;
  return (
    <nav title="1 > 0">
      <Bell onClick={() => user} trigger="hover" />
      <Bell onClick={() => user} />
      {user && <User size={18} />}
      <p>Don't stop: https://example.com <Find/></p>
    </nav>
  );
}
`;

test('migration survives comments, types, generics and arrow functions in props', () => {
  const dir = project();
  const file = path.join(dir, 'src/nasty.tsx');
  fs.writeFileSync(file, nasty);
  const report = migrateIcons(dir, { write: true });
  const after = fs.readFileSync(file, 'utf8');
  assert.doesNotThrow(() => parseAst(after, { lang: 'tsx' }), after);
  assert.match(after, /import \{ Bell, User, Search as Find \} from 'kubai-icons-react\/line';\nimport \{ type LucideIcon \} from 'lucide-react';/);
  assert.match(after, /\/\/ rings, "loudly", \{or not\}\n\/\* the person's own page \*\//, 'comments are kept');
  assert.match(after, /\/\/ import \{ Trash2 \} from 'lucide-react';/, 'commented code is left alone');
  assert.match(after, /useState<User>\(\)/);
  assert.match(after, /Array<User>/);
  assert.match(after, /<Bell onClick=\{\(\) => user\} trigger="hover" \/>/);
  assert.match(after, /<Bell trigger="auto" onClick=\{\(\) => user\} \/>/);
  assert.match(after, /<User trigger="auto" size=\{18\} \/>/);
  assert.match(after, /<Find trigger="auto"\/>/);
  const reasons = report.manual.filter((m) => m.file === 'src/nasty.tsx').map((m) => m.reason).join('\n');
  for (const word of ['re-export', 'dynamic import()', 'LucideIcon', 'LucideProps']) assert.ok(reasons.includes(word), `${word} not reported:\n${reasons}`);
});

test('a default import that stays is still a default import', () => {
  const dir = project();
  const file = path.join(dir, 'src/c.jsx');
  fs.writeFileSync(file, "import Everything, { Bell } from 'lucide-react';\nexport const C = () => <Bell />;\n");
  migrateIcons(dir, { write: true });
  assert.match(fs.readFileSync(file, 'utf8'), /import \{ Bell \} from 'kubai-icons-react\/line';\nimport Everything from 'lucide-react';/);
});

test('migration leaves build output and vendored files alone and names uncommitted work', () => {
  const dir = project();
  for (const d of ['out', 'public', 'vendor', '.vercel']) {
    fs.mkdirSync(path.join(dir, d));
    fs.copyFileSync(path.join(dir, 'src/b.jsx'), path.join(dir, d, 'b.jsx'));
  }
  assert.deepEqual(migrateIcons(dir).changes.map((c) => c.file).sort(), ['src/a.jsx', 'src/b.jsx']);
  assert.equal(migrateIcons(dir).uncommitted, null, 'no version control');
  const git = (...a) => execFileSync('git', ['-C', dir, '-c', 'user.name=t', '-c', 'user.email=t@example.com', '-c', 'commit.gpgsign=false', ...a], { stdio: 'ignore' });
  fs.writeFileSync(path.join(dir, '.gitignore'), 'node_modules\n');
  git('init');
  git('add', '.');
  git('commit', '-m', 'x', '--no-verify');
  assert.deepEqual(migrateIcons(dir).uncommitted, []);
  fs.appendFileSync(path.join(dir, 'src/a.jsx'), '// mine\n');
  assert.deepEqual(migrateIcons(dir).uncommitted, ['src/a.jsx']);
});

test('prune finds usage in styles, pages, content and other workspaces', () => {
  const places = { 'src/deep/site.scss': "@import 'bootstrap-icons/font/bootstrap-icons.css';", 'public/index.html': '<link href="/node_modules/bootstrap-icons/a.css">', 'content/a.mdx': "import 'bootstrap-icons/x.css'", 'config/icons.json': '{"from":"bootstrap-icons"}', 'build/webpack.cjs': "require('bootstrap-icons')" };
  for (const [file, text] of Object.entries(places)) {
    const dir = project({ kubai: false });
    fs.writeFileSync(path.join(dir, 'package.json'), JSON.stringify({ dependencies: { 'bootstrap-icons': '1', 'react-bootstrap-icons': '1' } }));
    fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
    fs.writeFileSync(path.join(dir, file), text);
    const report = pruneIcons(dir, { write: true });
    assert.deepEqual(report.stillUsed, ['bootstrap-icons'], file);
    assert.equal(report.usedIn['bootstrap-icons'], path.normalize(file));
    assert.deepEqual(report.removable, ['react-bootstrap-icons'], 'a longer name is not the same package');
  }
});
