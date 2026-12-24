// Compatibility: which curated entries may share a page, and why not when they may not.

export const SLOTS = [
  ['artDirection', 'art-directions'],
  ['personality', 'motion-personalities'],
  ['colour', 'colours'],
  ['hero', 'heroes'],
  ['scrollStructure', 'scroll-structures'],
  ['layout', 'layouts'],
  ['typography', 'typography'],
  ['navigation', 'navigation'],
  ['image', 'image-treatments'],
  ['interaction', 'interactions'],
  ['transition', 'transitions'],
  ['footer', 'footers'],
];

const hits = (entry, other) => entry.avoid.filter((key) => key === other.id || other.traits.includes(key));

/** Every reason two entries clash. Empty means they can live together. */
export function conflictsBetween(slotA, a, slotB, b, rules) {
  const reasons = [];
  for (const key of hits(a, b)) reasons.push(`${a.name} avoids ${key}, which ${b.name} brings.`);
  for (const key of hits(b, a)) reasons.push(`${b.name} avoids ${key}, which ${a.name} brings.`);
  for (const rule of rules.pairs) {
    if ((rule.a === a.id && rule.b === b.id) || (rule.a === b.id && rule.b === a.id)) reasons.push(rule.reason);
  }
  for (const rule of rules.single) {
    if (rule.among.includes(slotA) && rule.among.includes(slotB) && a.traits.includes(rule.trait) && b.traits.includes(rule.trait)) reasons.push(rule.reason);
  }
  const [art, colour] = slotA === 'artDirection' && slotB === 'colour' ? [a, b] : slotB === 'artDirection' && slotA === 'colour' ? [b, a] : [];
  if (art && colour) {
    if (art.traits.includes('dark') && colour.palette.mode !== 'dark') reasons.push(`${art.name} needs a dark ground.`);
    if (art.traits.includes('light') && colour.palette.mode !== 'light') reasons.push(`${art.name} needs a light ground.`);
  }
  return reasons;
}

/** Checks a complete selection ({ slot: entry }) and returns all violations. */
export function violations(selection, rules, kind) {
  const found = [];
  const slots = Object.entries(selection).filter(([, e]) => e);
  for (let i = 0; i < slots.length; i++) {
    const [slotA, a] = slots[i];
    for (const trait of rules.forbiddenByKind[kind] ?? []) {
      if (a.traits.includes(trait)) found.push({ slots: [slotA], reason: `${a.name} is ${trait}, which does not suit a ${kind}.` });
    }
    for (let j = i + 1; j < slots.length; j++) {
      const [slotB, b] = slots[j];
      for (const reason of conflictsBetween(slotA, a, slotB, b, rules)) found.push({ slots: [slotA, slotB], reason });
    }
  }
  return found;
}

/** 0 to 1: how much of the selection speaks with the same voice as the art direction. */
export function coherence(selection) {
  const lead = new Set(selection.artDirection.traits);
  const others = Object.entries(selection).filter(([slot, e]) => e && slot !== 'artDirection');
  const shared = others.map(([, e]) => Math.min(1, e.traits.filter((t) => lead.has(t)).length / 2));
  return shared.reduce((sum, v) => sum + v, 0) / shared.length;
}
