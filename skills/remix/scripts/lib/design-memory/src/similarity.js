// Weighted similarity between two design fingerprints. Structure and concept outweigh colour.

export const WEIGHTS = {
  hero: 0.16,
  layout: 0.16,
  artDirection: 0.14,
  sections: 0.1,
  navigation: 0.08,
  personality: 0.08,
  scrollStructure: 0.08,
  typography: 0.07,
  image: 0.05,
  interaction: 0.03,
  footer: 0.03,
  colour: 0.02,
};

export const DIMENSIONS = Object.keys(WEIGHTS);

function longestCommonSubsequence(a, b) {
  const row = new Array(b.length + 1).fill(0);
  for (const x of a) {
    let diagonal = 0;
    for (let j = 1; j <= b.length; j++) {
      const kept = row[j];
      row[j] = x === b[j - 1] ? diagonal + 1 : Math.max(row[j], row[j - 1]);
      diagonal = kept;
    }
  }
  return row[b.length];
}

export function sectionSimilarity(a = [], b = []) {
  if (!a.length && !b.length) return 1;
  return longestCommonSubsequence(a, b) / Math.max(a.length, b.length);
}

/** Entries that differ but share a voice count as partly similar when traits are known. */
function relatedness(idA, idB, traitsOf) {
  if (idA === idB) return 1;
  const a = traitsOf?.(idA);
  const b = traitsOf?.(idB);
  if (!a || !b) return 0;
  const shared = a.filter((t) => b.includes(t)).length;
  return 0.5 * (shared / new Set([...a, ...b]).size);
}

/**
 * Compares two fingerprints.
 * @returns {{ score: number, changed: string[], same: string[], parts: Record<string, number> }} score 0 (unrelated) to 1 (identical)
 */
export function compare(a, b, traitsOf) {
  const parts = {};
  let score = 0;
  for (const [dimension, weight] of Object.entries(WEIGHTS)) {
    const part = dimension === 'sections' ? sectionSimilarity(a.sections, b.sections) : relatedness(a[dimension], b[dimension], traitsOf);
    parts[dimension] = Number(part.toFixed(3));
    score += part * weight;
  }
  const isSame = (d) => (d === 'sections' ? parts[d] >= 0.8 : a[d] === b[d]);
  return {
    score: Number(score.toFixed(4)),
    changed: DIMENSIONS.filter((d) => !isSame(d)),
    same: DIMENSIONS.filter(isSame),
    parts,
  };
}

/** The most similar entry in a history, or null when there is none. */
export function nearest(fingerprint, history, traitsOf) {
  let best = null;
  for (const past of history) {
    const result = compare(fingerprint, past, traitsOf);
    if (!best || result.score > best.score) best = { ...result, against: past };
  }
  return best;
}
