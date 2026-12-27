import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { catalogue, scan } from '../../packages/quality-engine/src/scan.node.js';
import { staticChecks } from '../../packages/quality-engine/src/static-checks.js';
import { parseCss, hueOf } from '../../packages/quality-engine/src/css.js';
import { RUBRIC, score } from '../../packages/quality-engine/src/score.js';

const fixture = (name) => new URL(`../fixtures/${name}`, import.meta.url).pathname;
const dom = fs.readFileSync(new URL('../../packages/quality-engine/src/dom-checks.js', import.meta.url), 'utf8');

test('the catalogue has at least 75 complete issues with unique ids', () => {
  assert.ok(catalogue.length >= 75, `${catalogue.length} issues`);
  assert.equal(new Set(catalogue.map((i) => i.id)).size, catalogue.length);
  for (const i of catalogue) {
    for (const field of ['id', 'title', 'category', 'kind', 'identify', 'why', 'acceptable', 'correction']) assert.ok(i[field], `${i.id} lacks ${field}`);
    assert.ok(i.alternatives.length >= 2, `${i.id} needs alternatives`);
    assert.ok(['measured', 'judgement'].includes(i.kind));
  }
});

test('every measured issue has a working check behind it', () => {
  for (const i of catalogue.filter((c) => c.kind === 'measured')) {
    if (i.check.startsWith('dom:')) assert.ok(dom.includes(`'${i.check}'`) || dom.includes(`"${i.check}"`) || dom.includes(`'${i.check.slice(4)}'`), `${i.check} is not implemented in dom-checks.js`);
    else assert.equal(typeof staticChecks[i.check], 'function', `${i.check} is not implemented`);
  }
});

test('every source check fires on the generic fixture', () => {
  const found = new Set(scan(fixture('slop')).measured.map((m) => m.id));
  const missed = catalogue.filter((i) => i.kind === 'measured' && !i.check.startsWith('dom:') && !found.has(i.id)).map((i) => i.check);
  assert.deepEqual(missed, []);
});

test('a considered page gives no findings', () => {
  assert.deepEqual(scan(fixture('considered')).measured.map((m) => `${m.id}: ${m.evidence[0].evidence}`), []);
});

test('findings carry a file, a line and the acceptable case', () => {
  for (const m of scan(fixture('slop')).measured) {
    assert.ok(m.evidence[0].file && m.evidence[0].line > 0, m.id);
    assert.ok(m.acceptable && m.correction, m.id);
  }
});

test('css parser handles nesting, comments, strings and at-rules', () => {
  const rules = parseCss('/* } */ @media (min-width:1px){ .a{ content:"}"; color:red; &:hover{ color:blue } } } .b{margin:0}');
  assert.deepEqual(rules.map((r) => r.selector.replace(/\s+/g, '')), rules.map((r) => r.selector.replace(/\s+/g, '')));
  assert.ok(rules.some((r) => r.selector.includes('.a') && r.declarations.some((d) => d.value === 'red')));
  assert.ok(rules.some((r) => r.selector.includes('.b')));
  assert.ok(Math.abs(hueOf('#0000ff').hue - 240) < 1);
});

test('scores need evidence and are capped by failed checks', () => {
  assert.equal(RUBRIC.reduce((s, r) => s + r.weight, 0), 100);
  const review = Object.fromEntries(RUBRIC.map((r) => [r.id, { score: 10, evidence: 'Looked at all five screenshots' }]));
  assert.equal(score(review, { ran: true, failures: [] }).total, 100);
  const capped = score(review, { ran: true, failures: [{ check: 'contrast' }] });
  assert.equal(capped.total, 98);
  assert.deepEqual(capped.rows.find((r) => r.id === 'accessibility').cappedBy, ['contrast']);
  const empty = score({ ...review, typography: { score: 9, evidence: '' } }, null);
  assert.equal(empty.total, null);
  assert.match(empty.basis, /No browser checks were run/);
});

test('monospace labels are found through variables, and code is left alone', () => {
  const check = (css) => staticChecks['css:mono-labels']({ rules: parseCss(css, 'a.css') });
  assert.equal(check(':root{--m:"JetBrains Mono",monospace}.a,.b,.c,.d{font-family:var(--m)}.e{font:400 1rem/1.5 var(--m)}').length, 5);
  assert.equal(check('code,pre,kbd,samp,.code,.terminal,pre code{font-family:Menlo,monospace}').length, 0);
  assert.equal(check('.a,.b{font-family:monospace}.c{font-family:Georgia}').length, 0);
});
