// OKLCH colour maths with contrast enforcement. No dependencies.

const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));

export function oklchToLinear({ l, c, h }) {
  const a = c * Math.cos((h * Math.PI) / 180);
  const b = c * Math.sin((h * Math.PI) / 180);
  const L = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const M = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const S = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * L - 3.3077115913 * M + 0.2309699292 * S,
    -1.2684380046 * L + 2.6097574011 * M - 0.3413193965 * S,
    -0.0041960863 * L - 0.7034186147 * M + 1.707614701 * S,
  ];
}

const inGamut = (rgb) => rgb.every((v) => v >= -0.0005 && v <= 1.0005);

/** Lowers chroma until the colour exists in sRGB, keeping lightness and hue. */
export function fitGamut(colour) {
  if (inGamut(oklchToLinear(colour))) return colour;
  let lo = 0;
  let hi = colour.c;
  for (let i = 0; i < 18; i++) {
    const mid = (lo + hi) / 2;
    if (inGamut(oklchToLinear({ ...colour, c: mid }))) lo = mid;
    else hi = mid;
  }
  return { ...colour, c: lo };
}

export function toHex(colour) {
  const channel = (v) => {
    const x = clamp(v);
    const s = x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055;
    return Math.round(clamp(s) * 255).toString(16).padStart(2, '0');
  };
  return `#${oklchToLinear(fitGamut(colour)).map(channel).join('')}`;
}

export function luminance(hex) {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [n >> 16, (n >> 8) & 255, n & 255].map((v) => {
    const s = v / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG 2.x contrast ratio between two hex colours. */
export function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** Moves lightness away from the background until the pair reaches the ratio. */
export function ensureContrast(colour, againstHex, ratio) {
  const direction = luminance(againstHex) > 0.18 ? -1 : 1;
  let current = { ...colour };
  for (let i = 0; i < 100; i++) {
    if (contrast(toHex(current), againstHex) >= ratio) return current;
    const l = clamp(current.l + direction * 0.01);
    if (l === current.l) break;
    current = { ...current, l };
  }
  return current;
}

const wrap = (h) => ((h % 360) + 360) % 360;
const css = ({ l, c, h }) => `oklch(${(l * 100).toFixed(1)}% ${c.toFixed(3)} ${wrap(h).toFixed(1)})`;

/** Turns a colour strategy into a checked palette. `rng` decides the hue inside the strategy's range. */
export function buildPalette(strategy, rng) {
  const p = strategy.palette;
  const hue = wrap(rng.between(p.hue[0], p.hue[1]));
  const accentHue = wrap(hue + rng.between(p.accent.offset[0], p.accent.offset[1]));
  const dark = p.mode === 'dark';
  const ground = fitGamut({ l: p.ground.l, c: p.ground.c, h: hue });
  const groundHex = toHex(ground);
  const surface = fitGamut({ l: clamp(ground.l + (dark ? 0.045 : ground.l > 0.95 ? -0.03 : 0.035)), c: ground.c * 1.05, h: hue });
  const surfaceHex = toHex(surface);
  const onBoth = (colour, ratio) => ensureContrast(ensureContrast(colour, groundHex, ratio), surfaceHex, ratio);
  const ink = onBoth({ l: dark ? 0.955 : 0.2, c: Math.min(0.03, ground.c + 0.012), h: hue }, 7);
  const muted = onBoth({ l: dark ? 0.74 : 0.46, c: Math.min(0.035, ground.c + 0.01), h: hue }, 4.9);
  const rule = fitGamut({ l: clamp(ground.l + (dark ? 0.16 : -0.14)), c: ground.c, h: hue });
  const accentBase = fitGamut({ l: p.accent.l, c: p.accent.c, h: accentHue });
  const accent = onBoth(accentBase, 4.5);
  const accentHex = toHex(accent);
  const lightInk = { l: 0.985, c: 0.004, h: accentHue };
  const darkInk = { l: 0.17, c: 0.02, h: accentHue };
  const onAccent = contrast(toHex(lightInk), accentHex) >= contrast(toHex(darkInk), accentHex) ? lightInk : darkInk;
  const field = fitGamut({ l: dark ? 0.34 : 0.72, c: Math.max(0.06, p.accent.c * 0.8), h: accentHue });

  const roles = { ground, surface, ink, muted, rule, accent, onAccent, field };
  const palette = { mode: p.mode, hue: Math.round(hue), accentHue: Math.round(accentHue), roles: {}, checks: {} };
  for (const [name, colour] of Object.entries(roles)) palette.roles[name] = { oklch: css(fitGamut(colour)), hex: toHex(colour) };
  const hex = (name) => palette.roles[name].hex;
  const check = (a, b) => Number(contrast(hex(a), hex(b)).toFixed(2));
  palette.checks = {
    'ink/ground': check('ink', 'ground'),
    'ink/surface': check('ink', 'surface'),
    'muted/ground': check('muted', 'ground'),
    'muted/surface': check('muted', 'surface'),
    'accent/ground': check('accent', 'ground'),
    'accent/surface': check('accent', 'surface'),
    'onAccent/accent': check('onAccent', 'accent'),
  };
  return palette;
}
