// Deterministic randomness. Everything random in Unframe flows through here so a seed is enough to replay a direction.

/** 32-bit FNV-1a with a final avalanche. Stable across Node and browsers. */
export function hash(text) {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;
  return h >>> 0;
}

/** mulberry32: small, fast and good enough for choosing between curated entries. */
export function createRng(seed) {
  let a = seed >>> 0;
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    next,
    between: (min, max) => min + next() * (max - min),
    int: (min, max) => Math.floor(min + next() * (max - min + 1)),
    chance: (p) => next() < p,
    weighted(items, weight) {
      let total = 0;
      const weights = items.map((item) => {
        const w = Math.max(0, weight(item));
        total += w;
        return w;
      });
      if (!items.length || total <= 0) return null;
      let roll = next() * total;
      for (let i = 0; i < items.length; i++) {
        roll -= weights[i];
        if (roll < 0) return items[i];
      }
      return items[items.length - 1];
    },
  };
}

/** A fresh seed, short enough to read aloud. */
export function freshSeed() {
  const buffer = new Uint32Array(1);
  globalThis.crypto.getRandomValues(buffer);
  return (buffer[0] % 9_999_999) + 1;
}

/** Accepts any integer or word as a seed. Words are hashed so `--seed everest` works. */
export function normaliseSeed(value) {
  if (value === undefined || value === null || value === '') return null;
  const text = String(value).trim();
  if (/^\d{1,10}$/.test(text)) return Number(text) >>> 0;
  if (/^[\w-]{1,64}$/.test(text)) return hash(text);
  throw new Error(`Seed must be a whole number or a single word, received "${text}".`);
}
