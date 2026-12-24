// CSS custom properties for a direction: colour, fluid type, motion.

const round = (n) => Number(n.toFixed(4));

/** clamp() that grows from 360px to 1440px viewports. Uses rem so user font size still applies. */
export function fluid(minPx, maxPx, from = 360, to = 1440) {
  const slope = (maxPx - minPx) / (to - from);
  const base = minPx - slope * from;
  return `clamp(${round(minPx / 16)}rem, ${round(base / 16)}rem + ${round(slope * 100)}vw, ${round(maxPx / 16)}rem)`;
}

const SERIF_TEXT = new Set(['Zilla Slab', 'Literata', 'Crimson Pro', 'Source Serif 4', 'Grenze', 'Roboto Slab']);
const MONO_TEXT = new Set(['Spline Sans Mono', 'JetBrains Mono', 'Courier Prime']);
const genericFor = (family) => (SERIF_TEXT.has(family) ? 'Georgia, serif' : MONO_TEXT.has(family) ? 'Menlo, monospace' : 'system-ui, sans-serif');

export function typeScale(type) {
  const steps = {};
  const small = 1 + (type.ratio - 1) * 0.62; // phones get a calmer ratio, not just smaller numbers
  for (let i = -1; i <= 5; i++) steps[i] = fluid(Math.max(13, 16 * small ** i), Math.max(13.5, 17.5 * type.ratio ** i));
  return steps;
}

export function toCss(direction) {
  const { palette, type, motion, intensity, seed } = direction;
  const scale = typeScale(type);
  const travel = intensity.level === 0 ? 0 : motion.distance;
  const lines = [
    `/* Unframe seed ${seed}: ${direction.concept} */`,
    ':root {',
    `  color-scheme: ${palette.mode};`,
    ...Object.entries(palette.roles).map(([name, v]) => `  --${name.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`)}: ${v.oklch}; /* ${v.hex} */`),
    '',
    `  --font-display: "${type.display}", ${type.fallback};`,
    `  --font-text: "${type.text}", ${genericFor(type.text)};`,
    `  --track-display: ${type.tracking}em;`,
    ...Object.entries(scale).map(([step, value]) => `  --step-${step < 0 ? `m${-step}` : step}: ${value};`),
    '  --measure: 66ch;',
    '',
    `  --ease-move: ${motion.ease};`,
    `  --ease-enter: ${motion.easeOut};`,
    '  --ease-exit: cubic-bezier(0.4, 0, 1, 1);',
    `  --time-quick: ${Math.round(Math.min(200, motion.duration[0] * 0.6))}ms;`,
    `  --time-base: ${motion.duration[0]}ms;`,
    `  --time-slow: ${motion.duration[1]}ms;`,
    `  --stagger: ${motion.stagger}ms;`,
    `  --travel: ${travel}px;`,
    '}',
    '',
    '@media (max-width: 48rem) {',
    `  :root { --travel: ${Math.round(travel * 0.4)}px; }`,
    '}',
    '',
    '@media (prefers-reduced-motion: reduce) {',
    '  :root { --travel: 0px; --stagger: 0ms; --time-quick: 1ms; --time-base: 1ms; --time-slow: 1ms; }',
    '}',
    '',
  ];
  return lines.join('\n');
}
