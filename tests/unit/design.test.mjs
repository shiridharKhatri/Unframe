import test from 'node:test';
import assert from 'node:assert/strict';
import { loadData, loadEngine } from '../../packages/design-engine/src/load.node.js';
import { buildContext, parseArgs } from '../../packages/design-engine/src/brief.js';
import { contrast } from '../../packages/design-engine/src/colour.js';
import { toCss } from '../../packages/design-engine/src/tokens.js';
import { storyboard } from '../../packages/design-engine/src/storyboard.js';
import { compare } from '../../packages/design-memory/src/similarity.js';

const data = loadData();
const engine = loadEngine();
const context = buildContext('A trekking company running small group walks in Nepal');

const MINIMUM = { 'art-directions': 30, heroes: 40, layouts: 25, typography: 30, colours: 30, navigation: 20, 'image-treatments': 25, interactions: 25, transitions: 15, footers: 20, 'motion-personalities': 16 };
const REQUIRED = ['id', 'name', 'description', 'visual', 'industries', 'kinds', 'traits', 'avoid', 'intensity', 'layout', 'responsive', 'accessibility', 'cost', 'implementation'];

const key = (name) => Object.keys(data).find((k) => k.toLowerCase().replace(/-/g, '') === name.replace(/-/g, ''));

test('datasets meet their minimum size and every entry is complete', () => {
  for (const [name, minimum] of Object.entries(MINIMUM)) {
    const list = data[key(name)];
    assert.ok(list, `dataset ${name} missing; have ${Object.keys(data)}`);
    assert.ok(list.length >= minimum, `${name}: ${list.length} < ${minimum}`);
    assert.equal(new Set(list.map((i) => i.id)).size, list.length, `${name} ids`);
    for (const item of list) for (const f of REQUIRED) assert.ok(item[f] !== undefined && item[f] !== '', `${name}/${item.id} lacks ${f}`);
  }
});

test('techniques: at least 100, each with timing, phone, reduced-motion and cleanup notes', () => {
  assert.ok(data.techniques.length >= 100);
  for (const t of data.techniques) for (const f of ['purpose', 'context', 'technology', 'trigger', 'timeline', 'easing', 'duration', 'responsive', 'reducedMotion', 'performance', 'cleanup']) assert.ok(t[f], `${t.id} lacks ${f}`);
});

test('the same seed always gives the same direction', () => {
  assert.deepEqual(engine.generate(context, 42).fingerprint, engine.generate(context, 42).fingerprint);
  assert.notDeepEqual(engine.generate(context, 42).fingerprint, engine.generate(context, 43).fingerprint);
});

test('three concepts differ in at least six dimensions, pair by pair', () => {
  const result_ = engine.concepts(context, { seed: 7 });
  const concepts = result_.concepts ?? result_;
  assert.equal(concepts.length, 3);
  for (const [a, b] of [[0, 1], [0, 2], [1, 2]]) {
    const result = compare(concepts[a].fingerprint, concepts[b].fingerprint, engine.traitsOf);
    assert.ok(result.changed.length >= 6, `concepts ${a} and ${b} changed ${result.changed.length}`);
  }
});

test('colour or type alone does not count as a different direction', () => {
  const a = engine.generate(context, 5).fingerprint;
  const b = { ...a, colour: data[key('colours')].find((c) => c.id !== a.colour).id, typography: data[key('typography')].find((c) => c.id !== a.typography).id };
  assert.ok(compare(a, b, engine.traitsOf).score > 0.7);
});

test('remix moves far from what it starts with', () => {
  const start = engine.generate(context, 11);
  const next = engine.remix(context, start.fingerprint, { seed: 12, history: [start.fingerprint] });
  assert.ok(compare(start.fingerprint, next.fingerprint, engine.traitsOf).changed.length >= 6);
});

test('no generated direction breaks a compatibility rule or a contrast minimum', () => {
  for (const text of ['A trekking company', 'A portrait photographer portfolio', 'A task manager app', 'API documentation', 'An online shop for ceramics']) {
    const c = buildContext(text);
    for (let seed = 1; seed <= 25; seed++) {
      const d = engine.generate(c, seed);
      assert.deepEqual(d.quality.violations, [], `${text} seed ${seed}`);
      const { roles } = d.palette;
      assert.ok(contrast(roles.ink.hex, roles.ground.hex) >= 7, `${text} ${seed} ink`);
      assert.ok(contrast(roles.muted.hex, roles.surface.hex) >= 4.5, `${text} ${seed} muted`);
      assert.ok(contrast(roles.onAccent.hex, roles.accent.hex) >= 4.5, `${text} ${seed} on accent`);
    }
  }
});

test('modifiers are read from a sentence and bad ones are explained', () => {
  const parsed = parseArgs('A site for a boat builder --cinematic --intensity 4 --seed 99 --no-webgl');
  assert.equal(parsed.flags.intensity, 4);
  assert.equal(Number(parsed.flags.seed), 99);
  assert.ok(parsed.flags.cinematic);
  assert.match(parsed.brief ?? parsed.text, /boat builder/);
  assert.throws(() => parseArgs('x --intensity 9'), /1.*6/);
});

test('--no-animation and --no-webgl are obeyed', () => {
  const still = engine.generate(buildContext('A museum', { 'no-animation': true }), 3);
  assert.equal(still.intensity.level, 0);
  for (let seed = 1; seed < 30; seed++) {
    const d = engine.generate(buildContext('A museum', { 'no-webgl': true, experimental: true }), seed);
    for (const id of [...d.techniques.signature, ...d.techniques.support]) assert.ok(!/^(?!.*transforms or).*(WebGL|three)/i.test(engine.find(id).technology), `seed ${seed}: ${id}`);
  }
});

test('tokens include every custom property the motion engine reads', () => {
  const css = toCss(engine.generate(context, 8));
  for (const name of ['--ease-enter', '--ease-move', '--ease-exit', '--time-quick', '--time-base', '--time-slow', '--stagger', '--ground', '--ink', '--muted', '--accent']) assert.ok(css.includes(`${name}:`), name);
  assert.match(css, /prefers-reduced-motion/);
});

test('a storyboard has beats with still moments', () => {
  const board = storyboard(engine.generate(context, 21), engine);
  const beats = board.beats ?? board;
  assert.ok(beats.length >= 4);
  assert.match(JSON.stringify(beats), /still/i);
});

test('no entry and no technique share an id, so `show` always finds the one that was meant', () => {
  const ids = Object.values(data).filter(Array.isArray).flat().map((e) => e.id);
  const twice = ids.filter((id, i) => ids.indexOf(id) !== i);
  assert.ok(ids.length > 400, `only ${ids.length} ids were compared`);
  assert.deepEqual(twice, []);
});
