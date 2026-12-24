// A small CSS reader: enough to reason about rules, not a full parser. Handles nesting, at-rules, comments and strings.

export function parseCss(source, startLine = 1) {
  const css = source.replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, ' '));
  const rules = [];
  const stack = [];
  let buffer = '';
  let line = startLine;
  let bufferLine = line;
  let quote = null;
  let parens = 0;

  const flush = () => {
    const text = buffer.trim();
    buffer = '';
    const frame = stack[stack.length - 1];
    if (!text || !frame) return;
    const i = text.indexOf(':');
    if (i > 0) frame.declarations.push({ property: text.slice(0, i).trim().toLowerCase(), value: text.slice(i + 1).trim(), line: bufferLine });
  };

  for (const ch of css) {
    if (quote) {
      buffer += ch;
      if (ch === quote) quote = null;
    } else if (ch === '"' || ch === "'") {
      quote = ch;
      buffer += ch;
    } else if (ch === '(') {
      parens++;
      buffer += ch;
    } else if (ch === ')') {
      parens = Math.max(0, parens - 1);
      buffer += ch;
    } else if (parens) buffer += ch;
    else if (ch === '{') {
      const frame = { selector: buffer.trim().replace(/\s+/g, ' '), line: bufferLine, declarations: [], context: stack.map((f) => f.selector) };
      rules.push(frame);
      stack.push(frame);
      buffer = '';
    } else if (ch === '}') {
      flush();
      stack.pop();
    } else if (ch === ';') flush();
    else {
      if (!buffer.trim() && ch.trim()) bufferLine = line;
      buffer += ch;
    }
    if (ch === '\n') line++;
  }
  return rules;
}

export const get = (rule, property) => rule.declarations.findLast((d) => d.property === property)?.value;

/** Approximate hue and saturation for hex, rgb(), hsl() and oklch() values. */
export function hueOf(colour) {
  let r, g, b;
  const hex = colour.match(/^#([\da-f]{3,8})$/i)?.[1];
  if (hex) {
    const full = hex.length < 6 ? [...hex].map((c) => c + c).join('') : hex;
    [r, g, b] = [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16) / 255);
  } else if (/^rgba?\(/i.test(colour)) [r, g, b] = colour.match(/[\d.]+/g).map((v) => v / 255);
  else if (/^hsla?\(/i.test(colour)) {
    const [h, s] = colour.match(/[\d.]+/g).map(Number);
    return { hue: h % 360, saturation: s / 100 };
  } else if (/^oklch\(/i.test(colour)) {
    const [, c, h] = colour.match(/[\d.]+/g).map(Number);
    // OKLCH blue-violet sits about 20 to 25 degrees above the HSL hue
    return { hue: ((h ?? 0) - 22 + 360) % 360, saturation: Math.min(1, (c ?? 0) / 0.2) };
  } else return null;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  if (!d) return { hue: 0, saturation: 0 };
  const h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return { hue: (h * 60 + 360) % 360, saturation: d / max };
}

export const coloursIn = (value) => value.match(/#[\da-f]{3,8}\b|(?:rgba?|hsla?|oklch)\([^)]*\)/gi) ?? [];
