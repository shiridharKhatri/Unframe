import test from 'node:test';
import assert from 'node:assert/strict';
import { summarise } from '../../packages/quality-engine/src/browser.node.js';

test('the summary carries the numbers that /optimize and /parallax ask for', () => {
  const view = (size, lcp) => ({ size, consoleErrors: [], failed: [], integrity: [], smallTargets: [], shots: [], slop: { findings: {}, unverifiedContrast: [] }, performance: { lcp, cls: 0.01, blocking: 20, kilobytes: 300, nodes: 400 } });
  const s = summarise({ available: true, viewports: [view(390, 900), view(1280, 700)], keyboard: { stuck: false, withoutVisibleFocus: [] }, reducedMotion: { running: [], hiddenContent: [] }, withoutScript: { words: 90 }, scroll: { errors: [], frames: { median: 8.3, p95: 16.7 }, sceneElements: 0, notRestored: 0 } });
  assert.deepEqual(s.performance[0], { width: 390, lcpMs: 900, cls: 0.01, blockingMs: 20, transferKB: 300, domNodes: 400 });
  assert.deepEqual(s.frames, { medianMs: 8.3, p95Ms: 16.7 });
  assert.equal(s.failures.length, 0);
});
