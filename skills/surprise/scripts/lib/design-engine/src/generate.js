// The creative direction generator. Pure: same context + same seed + same data = same direction.

import { createRng, hash, freshSeed } from './rng.js';
import { buildPalette } from './colour.js';
import { SLOTS, conflictsBetween, violations, coherence } from './compat.js';
import { compare, nearest, DIMENSIONS } from '../../design-memory/src/similarity.js';

export const ENGINE_VERSION = 1;
export const INTENSITY_NAMES = ['Still', 'Essential', 'Refined', 'Dynamic', 'Cinematic', 'Experimental', 'Unleashed'];
const POOL = 40; // drafts per seed
const SHORTLIST = 24; // drafts the seed may choose between
const SEARCH = 32; // seeds tried when looking for something new

const SIGNATURE_CATEGORIES = new Set(['typography', 'image', 'parallax', 'scroll', 'webgl', 'illustration']);
/** Useful, but housekeeping: nobody remembers a site for its reading progress bar. */
const NEVER_SIGNATURE = new Set(['exhibit-steps', 'reading-progress', 'scroll-snap-chapters', 'smooth-scroll', 'pinned-counter', 'filmstrip-snap', 'title-swap', 'css-native-parallax', 'outline-to-solid']);
const MOTION_SLOTS = new Set(['personality', 'scrollStructure', 'transition', 'interaction', 'hero', 'image']);

/** Beats that make sense for tools and docs do not get scenic interludes. */
const SCENIC = new Set(['marketing', 'commerce', 'portfolio', 'experience', 'editorial']);

export function createEngine(data) {
  const byId = new Map();
  for (const [, file] of SLOTS) for (const entry of data[file]) byId.set(entry.id, entry);
  const traitsOf = (id) => byId.get(id)?.traits;
  const rules = data.rules;

  /** Refuses words that would silently do nothing. */
  function check({ prefer = [], avoid = [] }) {
    const traits = [...new Set([...byId.values(), ...data.techniques].flatMap((e) => e.traits ?? []))].sort();
    for (const [option, list] of [['prefer', prefer], ['avoid', avoid]]) {
      for (const word of list) if (!byId.has(word) && !traits.includes(word)) throw new Error(`--${option} does not know "${word}". Use an id from "list", or one of these traits: ${traits.join(', ')}.`);
    }
  }

  function pickIntensity(context, rng) {
    if (context.intensity !== null && context.intensity !== undefined) return context.intensity;
    let [lo, hi] = rules.intensityByKind[context.kind];
    if (context.industries.includes('luxury') && lo > 1) [lo, hi] = [3, 5];
    const mode = (m) => context.modes.includes(m);
    if (mode('minimal')) [lo, hi] = [1, 2];
    if (mode('cinematic') && lo > 1) [lo, hi] = [4, 5];
    if (mode('experimental') && lo > 1) [lo, hi] = [5, 5];
    if (mode('performance')) hi = Math.min(hi, 3);
    return rng.int(Math.min(lo, hi), hi);
  }

  function weightFor(slot, entry, context, intensity, chosen) {
    if (context.kind && !entry.kinds.includes('all') && !entry.kinds.includes(context.kind)) return 0;
    const forbidden = [...(rules.forbiddenByKind[context.kind] ?? []), ...context.avoid];
    if (entry.traits.some((t) => forbidden.includes(t)) || context.avoid.includes(entry.id)) return 0;

    let weight = 1;
    const direct = context.industries.filter((i) => entry.industries.includes(i)).length;
    if (context.industries.length) weight *= direct ? 1.7 + direct * 0.3 : entry.industries.includes('any') ? 1.2 : 0.55;
    if (context.modes.includes('surprise')) weight = Math.sqrt(weight) * (direct ? 0.8 : 1.5); // reach outside the category on purpose
    const liked = entry.traits.filter((t) => context.prefer.includes(t)).length;
    weight *= 1 + liked * 0.6;
    if (context.prefer.includes(entry.id)) weight *= 6;

    const level = Math.max(1, intensity);
    if (level < entry.intensity[0]) weight *= MOTION_SLOTS.has(slot) ? 0 : 0.4;
    else if (level > entry.intensity[1]) weight *= 0.55;
    if (context.modes.includes('performance')) weight *= entry.cost === 'high' ? 0 : entry.cost === 'medium' ? 0.4 : 1.2;
    if (context.assets.length) {
      for (const need of ['photo', 'video', 'three-d']) {
        if (entry.traits.includes(need) && !context.assets.includes(need)) weight *= 0.3;
      }
    }
    if (chosen.artDirection) weight *= 0.7 + Math.min(3, entry.traits.filter((t) => chosen.artDirection.traits.includes(t)).length) * 0.35;
    return weight;
  }

  function draft(context, intensity, rng) {
    const chosen = {};
    for (const [slot, file] of SLOTS) {
      const locked = context.locks[slot];
      if (locked) {
        const entry = data[file].find((e) => e.id === locked);
        if (!entry) throw new Error(`Cannot lock ${slot}: no entry called "${locked}".`);
        chosen[slot] = entry;
        continue;
      }
      const open = data[file].filter((entry) => Object.entries(chosen).every(([s, e]) => !conflictsBetween(slot, entry, s, e, rules).length));
      const pick = rng.weighted(open, (e) => weightFor(slot, e, context, intensity, chosen));
      if (!pick) return null; // dead end, the pool simply holds one draft fewer
      chosen[slot] = pick;
    }
    return chosen;
  }

  /** Section order: the structure's beats, varied slightly, with a deliberate pause where the page is scenic. */
  function planSections(selection, context, intensity, rng) {
    const beats = [...selection.scrollStructure.story.beats];
    if (beats.length > 5 && rng.chance(0.5)) {
      const i = rng.int(2, beats.length - 4);
      [beats[i], beats[i + 1]] = [beats[i + 1], beats[i]];
    }
    if (SCENIC.has(context.kind)) beats.splice(rng.int(3, beats.length - 2), 0, 'stillness');
    const signatures = new Set([0]);
    if (intensity >= 3) signatures.add(rng.int(2, beats.length - 2));
    const heights = [100, 60, 85, 140, 45, 110, 70, 95, 55, 120];
    return beats.map((beat, i) => ({
      beat,
      role: beat === 'stillness' ? 'still' : signatures.has(i) ? 'signature' : 'support',
      height: context.kind === 'app' || context.kind === 'docs' ? null : i === 0 ? 100 : heights[(i * 3 + (rng.next() * 10 | 0)) % heights.length],
    }));
  }

  function chooseTechniques(selection, context, intensity, rng) {
    if (intensity === 0) return { signature: [], support: [] };
    const voice = new Set([...selection.artDirection.traits, ...selection.personality.traits, ...selection.hero.traits]);
    const forbidden = [...(rules.forbiddenByKind[context.kind] ?? []), ...context.avoid];
    const usable = data.techniques.filter(
      (t) => t.category !== 'stillness' && intensity >= t.intensity[0] && !t.traits.some((x) => forbidden.includes(x)),
    );
    const weight = (t) => (0.3 + t.traits.filter((x) => voice.has(x)).length) * (t.implementation ? 1.5 : 1);
    const take = (count, pool, varied = false) => {
      const taken = [];
      while (taken.length < count) {
        const left = pool.filter((t) => !taken.includes(t) && !(varied && taken.some((x) => x.category === t.category)));
        const next = rng.weighted(left, weight);
        if (!next) break;
        taken.push(next);
      }
      return taken;
    };
    const scenic = usable.filter((t) => SIGNATURE_CATEGORIES.has(t.category) && !NEVER_SIGNATURE.has(t.id) && t.intensity[1] >= Math.min(intensity, 4));
    const signature = take(intensity >= 3 && SCENIC.has(context.kind) ? 2 : 1, SCENIC.has(context.kind) ? scenic : usable.filter((t) => t.category === 'micro'), true);
    const support = take(intensity >= 3 ? 4 : 3, usable.filter((t) => t.category === 'micro' && !signature.includes(t)));
    return { signature: signature.map((t) => t.id), support: support.map((t) => t.id) };
  }

  /** Share of the selection that was curated for this industry. */
  function fitOf(selection, context) {
    if (!context.industries.length) return 1;
    const entries = Object.values(selection);
    return entries.filter((e) => e.industries.includes('any') || e.industries.some((i) => context.industries.includes(i))).length / entries.length;
  }

  function iconStyle(selection) {
    const t = new Set([...selection.artDirection.traits, ...selection.typography.traits]);
    if (t.has('playful') || t.has('three-d') || t.has('nostalgic')) return 'layered';
    if (t.has('flat') && (t.has('colourful') || t.has('loud'))) return 'duotone';
    return 'line';
  }

  /** One complete direction for one seed. */
  function generate(context, seed) {
    const rng = createRng(hash(`${ENGINE_VERSION}|${seed}|${JSON.stringify(context)}`));
    const intensity = pickIntensity(context, rng);
    const drafts = [];
    for (let i = 0; i < POOL; i++) {
      const selection = draft(context, intensity, rng);
      if (selection) drafts.push({ selection, clashes: violations(selection, rules, context.kind), coherence: coherence(selection) });
    }
    if (!drafts.length) throw new Error('No compatible direction exists for these constraints. Remove a --lock or --avoid and try again.');
    drafts.sort((a, b) => a.clashes.length - b.clashes.length || b.coherence - a.coherence);
    const clean = drafts.filter((d) => d.clashes.length === drafts[0].clashes.length);
    const { selection, clashes, coherence: voice } = clean[rng.int(0, Math.min(SHORTLIST, clean.length) - 1)];

    const sections = planSections(selection, context, intensity, rng);
    const palette = buildPalette(selection.colour, rng);
    const techniques = chooseTechniques(selection, context, intensity, rng);
    const direction = Object.fromEntries(SLOTS.map(([slot]) => [slot, { id: selection[slot].id, name: selection[slot].name }]));
    const fingerprint = {
      ...Object.fromEntries(SLOTS.map(([slot]) => [slot, selection[slot].id])),
      sections: sections.map((s) => s.beat),
      kind: context.kind,
      intensity,
      seed,
    };
    return {
      engine: ENGINE_VERSION,
      seed,
      context,
      concept: `${selection.hero.name}, told as ${selection.scrollStructure.name}, in the manner of ${selection.artDirection.name}`,
      intensity: { level: intensity, name: INTENSITY_NAMES[intensity] },
      direction,
      sections,
      palette,
      type: selection.typography.type,
      motion: selection.personality.tokens,
      techniques,
      icons: { library: 'kubai-icons', style: iconStyle(selection) },
      quality: { coherence: Number(voice.toFixed(3)), fit: Number(fitOf(selection, context).toFixed(3)), violations: clashes },
      fingerprint,
    };
  }

  /** A new direction that avoids recent work. Bounded: tries SEARCH seeds and keeps the best. */
  function explore(context, history = [], start = freshSeed()) {
    const recent = history.slice(-12);
    let best = null;
    for (let i = 0; i < SEARCH; i++) {
      const seed = i === 0 ? start : (hash(`${start}:${i}`) % 9_999_999) + 1;
      const candidate = generate(context, seed);
      const near = nearest(candidate.fingerprint, recent, traitsOf);
      const rank = candidate.quality.coherence * 0.35 - (near?.score ?? 0) - candidate.quality.violations.length;
      if (!best || rank > best.rank) best = { rank, candidate, near };
      if (!recent.length) break;
    }
    return { ...best.candidate, novelty: best.near ? { nearest: best.near.score, changed: best.near.changed, seed: best.near.against.seed } : null };
  }

  /** Three directions that differ from one another in at least `minimum` dimensions, best first. */
  function concepts(context, { seed = freshSeed(), history = [], count = 3, minimum = 6 } = {}) {
    const chosen = [];
    const reserve = [];
    for (let i = 0; i < SEARCH && chosen.length < count; i++) {
      const candidate = generate(context, i === 0 ? seed : (hash(`${seed}:concept:${i}`) % 9_999_999) + 1);
      const structural = (other) => compare(candidate.fingerprint, other.fingerprint, traitsOf);
      const distinct = chosen.every((c) => {
        const r = structural(c);
        return r.changed.length >= minimum && r.changed.includes('hero') && r.changed.includes('layout') && r.changed.includes('artDirection');
      });
      const near = nearest(candidate.fingerprint, history.slice(-12), traitsOf);
      if (distinct && !candidate.quality.violations.length && (!near || near.changed.length >= minimum)) chosen.push(candidate);
      else reserve.push(candidate);
    }
    while (chosen.length < count && reserve.length) chosen.push(reserve.shift());
    const ranked = chosen
      .map((c) => ({ ...c, rank: Number((c.quality.coherence * 0.5 + c.quality.fit * 0.5 - c.quality.violations.length).toFixed(3)) }))
      .sort((a, b) => b.rank - a.rank || a.seed - b.seed);
    return ranked;
  }

  /** A deliberate departure from one fingerprint: at least six dimensions move, always including structure. */
  function remix(context, previous, { seed = freshSeed(), minimum = 6, history = [] } = {}) {
    let best = null;
    for (let i = 0; i < SEARCH; i++) {
      const candidate = generate(context, i === 0 ? seed : (hash(`${seed}:remix:${i}`) % 9_999_999) + 1);
      const delta = compare(candidate.fingerprint, previous, traitsOf);
      const near = nearest(candidate.fingerprint, history.slice(-12), traitsOf);
      const enough = delta.changed.length >= minimum && ['hero', 'layout', 'artDirection'].every((d) => delta.changed.includes(d));
      const rank = (enough ? 10 : 0) - delta.score - (near?.score ?? 0) * 0.5 - candidate.quality.violations.length;
      if (!best || rank > best.rank) best = { rank, candidate, delta, enough };
      if (enough && delta.score < 0.12) break;
    }
    return { ...best.candidate, remix: { similarity: best.delta.score, changed: best.delta.changed, kept: best.delta.same, meetsMinimum: best.enough } };
  }

  const find = (id) => byId.get(id) ?? data.techniques.find((t) => t.id === id) ?? null;

  /** Full guidance for every chosen entry, ready for an agent or a person to build from. */
  function expand(direction) {
    return Object.fromEntries(
      SLOTS.map(([slot]) => {
        const { industries, kinds, avoid, ...useful } = byId.get(direction.fingerprint[slot]);
        return [slot, useful];
      }),
    );
  }

  return { data, check, generate, explore, concepts, remix, expand, find, traitsOf, dimensions: DIMENSIONS, slots: SLOTS };
}
