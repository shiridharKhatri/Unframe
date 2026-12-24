import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createStore, sanitise } from '../../packages/design-memory/src/store.node.js';
import { loadEngine } from '../../packages/design-engine/src/load.node.js';
import { buildContext } from '../../packages/design-engine/src/brief.js';

const engine = loadEngine();
const print = (seed) => engine.generate(buildContext('A bakery'), seed).fingerprint;
const place = () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'unframe-memory-'));
  return { dir, options: { project: path.join(dir, 'project'), home: path.join(dir, 'home') } };
};
const save = (store, f) => store.save(f);

test('a saved design is found again by a new store', () => {
  const { options } = place();
  fs.mkdirSync(options.project);
  save(createStore(options), print(1));
  const again = createStore(options).current();
  assert.equal(again.current.seed, 1);
});

test('the memory folder ignores itself in git', () => {
  const { options } = place();
  fs.mkdirSync(options.project);
  save(createStore(options), print(1));
  assert.equal(fs.readFileSync(path.join(options.project, '.unframe/.gitignore'), 'utf8').trim(), '*');
});

test('a damaged file is kept aside and work goes on', () => {
  const { options } = place();
  fs.mkdirSync(path.join(options.project, '.unframe'), { recursive: true });
  fs.writeFileSync(path.join(options.project, '.unframe/design.json'), '{"history": [oops');
  const store = createStore(options);
  assert.equal(store.current().current, null);
  assert.match(store.notes.join(' '), /damaged/);
  assert.ok(fs.readdirSync(path.join(options.project, '.unframe')).some((f) => f.includes('.corrupt-')));
  save(store, print(2));
  assert.equal(createStore(options).current().current.seed, 2);
});

test('nothing but known design fields is stored', () => {
  const clean = sanitise({ ...print(3), email: 'someone@example.com', brief: 'secret launch', API_KEY: 'abc' });
  assert.ok(!/someone|secret|abc/.test(JSON.stringify(clean)));
  assert.equal(sanitise({ ...print(3), hero: '<script>' }), null);
  assert.equal(sanitise({ ...print(3), seed: 'x' }), null);
});

test('an unwritable place gives a note, not a crash', () => {
  const { dir } = place();
  const blocked = path.join(dir, 'file');
  fs.writeFileSync(blocked, '');
  const store = createStore({ project: blocked, home: path.join(blocked, 'home') });
  assert.doesNotThrow(() => save(store, print(4)));
  assert.ok(store.notes.length > 0);
});
