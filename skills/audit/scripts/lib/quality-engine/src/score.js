// The weighted review rubric. Tests measure; people and vision-capable agents judge. The two are never merged silently.

export const RUBRIC = [
  { id: 'originality', name: 'Visual originality', weight: 15 },
  { id: 'ux', name: 'UI/UX quality', weight: 15 },
  { id: 'animation', name: 'Animation quality', weight: 15 },
  { id: 'typography', name: 'Typography', weight: 10 },
  { id: 'scroll', name: 'Scroll experience', weight: 10 },
  { id: 'responsive', name: 'Responsive design', weight: 10 },
  { id: 'performance', name: 'Performance', weight: 10 },
  { id: 'accessibility', name: 'Accessibility', weight: 5 },
  { id: 'iconography', name: 'Iconography', weight: 5 },
  { id: 'detail', name: 'Attention to detail', weight: 5 },
];

export const TARGET = 90;

/** Failures that cap a category however good it looks. */
const CAPS = {
  responsive: ['horizontal-overflow', 'clipped-text'],
  accessibility: ['contrast', 'unnamed-control', 'missing-alt', 'keyboard-trap', 'focus-not-visible', 'missing-main', 'missing-lang', 'heading-structure', 'reduced-motion', 'reduced-motion-hidden'],
  performance: ['layout-shift'],
  scroll: ['scroll-error', 'scroll-not-reversible'],
  detail: ['broken-image', 'console-error', 'failed-request', 'broken-anchor', 'empty-link'],
};

/**
 * @param {Record<string, { score: number, evidence: string }>} review 0-10 per category, each with what was looked at
 * @param {{ ran: boolean, failures: Array<{check: string}> } | null} measured result of summarise()
 */
export function score(review, measured) {
  const problems = [];
  const rows = RUBRIC.map(({ id, name, weight }) => {
    const entry = review?.[id];
    if (!entry || typeof entry.score !== 'number' || entry.score < 0 || entry.score > 10) {
      problems.push(`${name}: no valid score between 0 and 10`);
      return { id, name, weight, points: null };
    }
    if (typeof entry.evidence !== 'string' || entry.evidence.trim().length < 12) {
      problems.push(`${name}: say what was looked at`);
      return { id, name, weight, points: null };
    }
    const hits = measured?.ran ? measured.failures.filter((f) => CAPS[id]?.includes(f.check)) : [];
    const capped = hits.length ? Math.min(entry.score, 6) : entry.score;
    return { id, name, weight, judged: entry.score, points: Number(((capped / 10) * weight).toFixed(2)), evidence: entry.evidence.trim(), cappedBy: [...new Set(hits.map((h) => h.check))] };
  });
  const complete = !problems.length;
  return {
    total: complete ? Number(rows.reduce((sum, r) => sum + r.points, 0).toFixed(1)) : null,
    target: TARGET,
    complete,
    problems,
    rows,
    basis: measured?.ran ? 'Judged scores, capped where browser checks failed.' : 'Judged scores only. No browser checks were run, so responsive, accessibility and performance are unverified.',
    weakest: complete ? [...rows].sort((a, b) => a.points / a.weight - b.points / b.weight).slice(0, 3).map((r) => r.name) : [],
  };
}
