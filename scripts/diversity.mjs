// Generates many directions from one brief and reports how different they really are.
import fs from 'node:fs';
import { loadEngine } from '../packages/design-engine/src/load.node.js';
import { buildContext } from '../packages/design-engine/src/brief.js';
import { compare } from '../packages/design-memory/src/similarity.js';

const BRIEFS = ['Create a premium trekking website for Nepal', 'A portfolio for an experimental photographer', 'A task management dashboard for small teams'];
const COUNT = 120;
const engine = loadEngine();
const report = [];
let failed = false;

for (const brief of BRIEFS) {
  const context = buildContext(brief);
  const prints = Array.from({ length: COUNT }, (_, i) => engine.generate(context, i + 1));
  const again = Array.from({ length: COUNT }, (_, i) => engine.generate(context, i + 1));
  const reproducible = JSON.stringify(prints) === JSON.stringify(again);

  const spread = Object.fromEntries(
    [...engine.slots.map(([s]) => s), 'sections'].map((slot) => {
      const counts = new Map();
      for (const p of prints) {
        const key = String(p.fingerprint[slot]);
        counts.set(key, (counts.get(key) ?? 0) + 1);
      }
      const [top, topCount] = [...counts].sort((a, b) => b[1] - a[1])[0];
      return [slot, { distinct: counts.size, mostRepeated: slot === 'sections' ? '-' : top, share: topCount / COUNT }];
    }),
  );
  const scores = [];
  const changed = [];
  for (let i = 0; i < prints.length; i++) {
    for (let j = i + 1; j < prints.length; j++) {
      const r = compare(prints[i].fingerprint, prints[j].fingerprint, engine.traitsOf);
      scores.push(r.score);
      changed.push(r.changed.length);
    }
  }
  scores.sort((a, b) => a - b);
  const at = (q) => scores[Math.min(scores.length - 1, Math.floor(q * scores.length))];
  const unique = new Set(prints.map((p) => JSON.stringify({ ...p.fingerprint, seed: 0 }))).size;
  const violations = prints.reduce((n, p) => n + p.quality.violations.length, 0);
  const sixPlus = changed.filter((n) => n >= 6).length / changed.length;
  const contrastFailures = prints.filter((p) => Object.values(p.palette.checks).some((v) => v < 4.5)).length;
  const row = { brief, kind: context.kind, count: COUNT, reproducible, unique, violations, contrastFailures, similarity: { min: at(0), median: at(0.5), p95: at(0.95), max: at(1) }, pairsWithSixOrMoreChanges: sixPlus, spread };
  report.push(row);

  console.log(`\n${brief}  (${context.kind}, ${COUNT} seeds)`);
  console.log(`  unique directions     ${unique}/${COUNT}`);
  console.log(`  reproducible          ${reproducible}`);
  console.log(`  compatibility clashes ${violations}`);
  console.log(`  palettes under 4.5:1  ${contrastFailures}`);
  console.log(`  similarity            min ${at(0)}  median ${at(0.5)}  p95 ${at(0.95)}  max ${at(1)}`);
  console.log(`  pairs with 6+ changes ${(sixPlus * 100).toFixed(1)}%`);
  for (const [slot, s] of Object.entries(spread)) console.log(`  ${slot.padEnd(16)} ${String(s.distinct).padStart(3)} distinct   top ${(s.share * 100).toFixed(0).padStart(3)}%  ${s.mostRepeated}`);

  const scenic = context.kind !== 'app';
  const limits = { unique: 0.95 * COUNT, six: scenic ? 0.95 : 0.7, heroShare: scenic ? 0.25 : 0.7 };
  if (!reproducible || violations || contrastFailures || unique < limits.unique || sixPlus < limits.six || spread.hero.share > limits.heroShare) {
    failed = true;
    console.log('  FAILED limits:', JSON.stringify(limits));
  }
}
fs.mkdirSync(new URL('../test-results/', import.meta.url), { recursive: true });
fs.writeFileSync(new URL('../test-results/diversity.json', import.meta.url), JSON.stringify(report, null, 2));
process.exitCode = failed ? 1 : 0;
