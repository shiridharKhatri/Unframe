// Source-level checks for the anti-slop catalogue. Each returns evidence, never a verdict on taste.
// Input: { rules: [{selector, declarations, file, line}], files: [{path, text, markup, kind}] }

import { get, hueOf, coloursIn } from './css.js';

const at = (rule, evidence) => ({ file: rule.file, line: rule.line, evidence });
const px = (value) => {
  const m = String(value).trim().match(/^(-?[\d.]+)(px|rem|em)?$/);
  return m ? Number(m[1]) * (m[2] && m[2] !== 'px' ? 16 : 1) : NaN;
};
const inside = (rule, pattern) => rule.context.some((c) => pattern.test(c));
const isKeyframe = (rule) => inside(rule, /@(-webkit-)?keyframes/);
const groupBy = (items, key) => {
  const map = new Map();
  for (const item of items) {
    const k = key(item);
    if (k === undefined || k === null) continue;
    map.set(k, [...(map.get(k) ?? []), item]);
  }
  return map;
};
const largest = (map) => [...map].sort((a, b) => b[1].length - a[1].length)[0];
const backgrounds = (rule) => rule.declarations.filter((d) => /^background(-image)?$/.test(d.property));

const lineAt = (text, index) => text.slice(0, index).split('\n').length;
function search(files, pattern, field = 'markup') {
  const found = [];
  for (const file of files) {
    for (const m of (file[field] ?? '').matchAll(pattern)) found.push({ file: file.path, line: lineAt(file[field], m.index), evidence: m[0].trim().replace(/\s+/g, ' ').slice(0, 90) });
  }
  return found;
}
const when = (list, minimum = 1) => (list.length >= minimum ? list : []);

const ICON_PACKAGES = /from\s+['"]((?:lucide|@heroicons|react-feather|feather-icons|@fortawesome|react-icons|@mui\/icons-material|@material-ui\/icons|bootstrap-icons|react-bootstrap-icons|@iconify|@tabler\/icons|phosphor|@phosphor-icons|@radix-ui\/react-icons|kubai-icons|remixicon|@remixicon|ionicons)[^'"]*)['"]/g;
const DEFAULT_FONTS = /^["']?(inter|poppins|roboto|montserrat|open sans|lato|system-ui|-apple-system|geist|space grotesk)["']?/i;
const EMOJI = /\p{Extended_Pictographic}/u;

export const staticChecks = {
  'css:purple-gradient': ({ rules }) =>
    rules.flatMap((r) =>
      backgrounds(r)
        .filter((d) => /gradient\(/.test(d.value))
        .filter((d) => {
          const hues = coloursIn(d.value).map(hueOf).filter((c) => c && c.saturation > 0.35);
          return hues.length >= 2 && hues.every((c) => c.hue >= 215 && c.hue <= 315) && hues.some((c) => c.hue > 245);
        })
        .map((d) => at(r, d.value.slice(0, 90))),
    ),
  'css:gradient-text': ({ rules }) =>
    rules.filter((r) => /text/.test(get(r, 'background-clip') ?? get(r, '-webkit-background-clip') ?? '') && backgrounds(r).some((d) => /gradient\(/.test(d.value) && !/url\(/.test(d.value))).map((r) => at(r, r.selector)),
  'css:blur-glow': ({ rules }) =>
    rules.filter((r) => Number(get(r, 'filter')?.match(/blur\(([\d.]+)px/)?.[1] ?? 0) >= 40).map((r) => at(r, `${r.selector} { filter: ${get(r, 'filter')} }`)),
  'css:glass': ({ rules }) => when(rules.filter((r) => /blur\(/.test(get(r, 'backdrop-filter') ?? get(r, '-webkit-backdrop-filter') ?? '')).map((r) => at(r, r.selector)), 3),
  'css:uniform-radius': ({ rules }) => {
    const rounded = rules.filter((r) => px(get(r, 'border-radius')) > 0 && px(get(r, 'border-radius')) < 100);
    if (rounded.length < 6) return [];
    const [value, same] = largest(groupBy(rounded, (r) => get(r, 'border-radius')));
    return px(value) >= 12 && same.length / rounded.length > 0.7 ? [at(same[0], `${same.length} of ${rounded.length} rounded rules use ${value}`)] : [];
  },
  'css:pill-count': ({ rules }) => when(rules.filter((r) => /^(999+px|50vw|100vmax|9999px|calc\(infinity.*)$/.test(get(r, 'border-radius') ?? '')).map((r) => at(r, r.selector)), 5),
  'css:shadow-repeat': ({ rules }) => {
    const top = largest(groupBy(rules.filter((r) => (get(r, 'box-shadow') ?? 'none') !== 'none'), (r) => get(r, 'box-shadow')));
    return top && top[1].length >= 5 ? [at(top[1][0], `${top[1].length} rules share box-shadow: ${top[0].slice(0, 60)}`)] : [];
  },
  'css:border-density': ({ rules }) => {
    const boxes = rules.filter((r) => /^1px solid/.test(get(r, 'border') ?? '') && !/input|button|table|td|th|select|textarea/.test(r.selector));
    return boxes.length >= 8 ? [at(boxes[0], `${boxes.length} non-control rules draw a full 1px border`)] : [];
  },
  'css:left-bar': ({ rules }) => rules.filter((r) => /^([3-9]|\d\d)px solid/.test(get(r, 'border-left') ?? get(r, 'border-inline-start') ?? '') && !/blockquote|diff/.test(r.selector)).map((r) => at(r, r.selector)),
  'css:bento': ({ rules }) => {
    const spans = rules.filter((r) => /span [2-4]/.test(`${get(r, 'grid-column')} ${get(r, 'grid-row')}`) && px(get(r, 'border-radius')) >= 12);
    const named = rules.filter((r) => /bento/i.test(r.selector));
    return [...named.slice(0, 1), ...when(spans, 3)].map((r) => at(r, r.selector));
  },
  'css:uniform-section-padding': ({ rules }) => {
    const sections = rules.filter((r) => /section|\bpanel\b|\bband\b/i.test(r.selector) && !r.context.length);
    const top = largest(groupBy(sections, (r) => get(r, 'padding-block') ?? get(r, 'padding') ?? null));
    return top && top[1].length >= 4 ? [at(top[1][0], `${top[1].length} section rules share padding ${top[0]}`)] : [];
  },
  'css:single-max-width': ({ rules }) => {
    const wraps = rules.filter((r) => /container|wrapper|\bwrap\b/i.test(r.selector) && px(get(r, 'max-width')) >= 1000);
    const wide = rules.some((r) => /full|bleed/i.test(r.selector) || /100vw|100dvw/.test(get(r, 'width') ?? '') || /\[full/.test(get(r, 'grid-template-columns') ?? ''));
    return wraps.length === 1 && !wide && rules.length > 20 ? [at(wraps[0], `${wraps[0].selector} { max-width: ${get(wraps[0], 'max-width')} } is the only width in use`)] : [];
  },
  'css:default-font': ({ rules }) => {
    const variables = new Map(rules.flatMap((r) => r.declarations.filter((d) => d.property.startsWith('--')).map((d) => [d.property, d.value])));
    const resolve = (v) => v.replace(/var\((--[\w-]+)[^)]*\)/, (_, name) => variables.get(name) ?? '');
    return rules
      .filter((r) => /(^|[\s,])(h1|h2|body|html|:root|\.display|\.headline|\.title)\b/.test(r.selector) && !inside(r, /@font-face/))
      .map((r) => [r, resolve(get(r, 'font-family') ?? get(r, 'font')?.replace(/^.*?(["'A-Z])/, '$1') ?? '')])
      .filter(([, family]) => DEFAULT_FONTS.test(family))
      .map(([r, family]) => at(r, `${r.selector} uses ${family.split(',')[0]}`));
  },
  'css:uppercase-density': ({ rules }) => when(rules.filter((r) => get(r, 'text-transform') === 'uppercase' && px(get(r, 'letter-spacing') ?? '0') > 0).map((r) => at(r, r.selector)), 5),
  'css:mono-labels': ({ rules }) => {
    const variables = new Map(rules.flatMap((r) => r.declarations.filter((d) => d.property.startsWith('--')).map((d) => [d.property, d.value])));
    const family = (r) => (get(r, 'font-family') ?? get(r, 'font') ?? '').replace(/var\((--[\w-]+)[^)]*\)/g, (_, name) => variables.get(name) ?? '');
    // code is what these faces are for
    const labels = rules
      .filter((r) => /\bmono(space)?\b|\b(Menlo|Consolas|Courier)\b/i.test(family(r)) && !inside(r, /@font-face/))
      .flatMap((r) => r.selector.split(',').map((s) => s.trim()).filter((s) => !/\b(code|pre|kbd|samp|terminal|console|editor)\b/i.test(s)).map((s) => at(r, `${s} is set in a monospace face`)));
    return when(labels, 5);
  },
  'css:text-wrap': ({ rules }) => {
    const headings = rules.find((r) => /(^|[\s,])h1\b/.test(r.selector));
    const wrapped = rules.some((r) => /balance|pretty/.test(get(r, 'text-wrap') ?? get(r, 'text-wrap-style') ?? ''));
    return headings && !wrapped ? [at(headings, 'No text-wrap: balance or pretty found for headings')] : [];
  },
  'css:tilt-shot': ({ rules }) => rules.filter((r) => /img|screenshot|mockup|shot|device/i.test(r.selector) && /rotate[XY]\(/.test(get(r, 'transform') ?? '') && !isKeyframe(r)).map((r) => at(r, r.selector)),
  'css:noise-overlay': ({ rules }) =>
    rules.filter((r) => /noise|grain/i.test(`${r.selector} ${backgrounds(r).map((d) => d.value).join(' ')}`) && /fixed|absolute/.test(get(r, 'position') ?? '') && /body|html|:root|::?(before|after)|overlay|noise|grain/i.test(r.selector) && get(r, 'inset') === '0').map((r) => at(r, r.selector)),
  'css:grid-bg': ({ rules }) =>
    rules
      .filter((r) => {
        const image = backgrounds(r).map((d) => d.value).join(' ');
        const size = get(r, 'background-size') ?? '';
        return /(linear|radial)-gradient\([^)]*(1px|2px)/.test(image) && /\d+(px|rem)/.test(size);
      })
      .map((r) => at(r, r.selector)),

  'code:icon-mix': ({ files }) => {
    const families = new Map();
    for (const hit of search(files, ICON_PACKAGES, 'text')) {
      const name = hit.evidence.match(/['"]([^'"]+)['"]/)[1];
      families.set(name.startsWith('kubai-icons') ? 'kubai-icons' : name.split('/').slice(0, name.startsWith('@') ? 2 : 1).join('/'), hit);
    }
    return families.size > 1 ? [...families].map(([name, hit]) => ({ ...hit, evidence: name })) : [];
  },
  'code:emoji': ({ files }) => search(files, /<(button|h[1-6]|li|a)\b[^>]*>[^<]{0,80}/g).filter((h) => EMOJI.test(h.evidence)),
  'code:static-icon': ({ files }) => search(files, /import\s+[^;]*from\s+['"](lucide-react|react-feather|@heroicons\/[^'"]+|react-icons\/[^'"]+|bootstrap-icons[^'"]*|@tabler\/icons-react)['"]/g, 'text'),
  'code:sparkle': ({ files }) => search(files, /✨|<(Sparkles?|MagicWand|Wand\d?)\b/g),
  'code:kit-defaults': ({ files }) => search(files, /--(primary|radius|muted-foreground):\s*(222\.2 47\.4% 11\.2%|0\.5rem|215\.4 16\.3% 46\.9%|0\.625rem)/g, 'text'),
  'code:particles': ({ files }) => search(files, /['"](tsparticles|@tsparticles\/[^'"]+|particles\.js|react-particles|react-tsparticles)['"]/g, 'text'),

  'copy:dash-density': ({ files }) =>
    files.flatMap((f) => {
      const dashes = (f.copy.match(/—/g) ?? []).length;
      const words = f.copy.split(/\s+/).length;
      return dashes >= 2 && dashes / words > 1 / 80 ? [{ file: f.path, line: 1, evidence: `${dashes} em dashes in ${words} words of copy` }] : [];
    }),
  'copy:buzzwords': ({ files }) => search(files, /\b(elevate|unlock|unleash|supercharge|seamless(ly)?|effortless(ly)?|cutting-edge|next-generation|game-chang(er|ing)|revolutioni[sz]e|empower(ing)?|delve|tapestry|best-in-class|world-class)\b/gi, 'copy'),
  'copy:not-just': ({ files }) => search(files, /\b(not just|more than just|isn['’]t just|not only)\b[^.!?\n]{2,70}/gi, 'copy'),
  'copy:triplets': ({ files }) => search(files, /(^|\n)\s*([A-Z][\w'’]+( [\w'’]+)?\. ){2}[A-Z][\w'’]+( [\w'’]+)?\.\s*(?=\n|$)/g, 'copy'),
  'copy:round-stats': ({ files }) => search(files, /\b\d{1,3}(k|m)\+|\b\d{2,3},?000\+|\b99\.\d+%|\b[45]\.\d\s?(★|stars?|\/\s?5)/gi, 'copy'),
  'copy:trusted-by': ({ files }) => search(files, /\b(trusted by|as (seen|featured) (in|on)|loved by) [^\n]{0,50}/gi, 'copy'),
  'copy:vague-cta': ({ files }) => when(search(files, />\s*(Get started|Learn more|Discover more|Explore now|Find out more|Start now)\s*</gi), 2),
  'copy:lorem': ({ files }) => search(files, /\b(lorem ipsum|your text here|jane doe|john doe|acme (inc|corp)|placeholder text)\b/gi, 'copy'),
  'copy:status-theatre': ({ files }) => search(files, /\b(SYSTEM (ONLINE|ACTIVE|STATUS)|ALL SYSTEMS (GO|OPERATIONAL)|SIGNAL ACQUIRED|STATUS: ?(ONLINE|ACTIVE)|INITIALI[SZ]ING|EST\. ?20\d\d)\b/g, 'copy'),
  'copy:scroll-cue': ({ files }) => search(files, /\bscroll (to explore|down|to discover|for more)\b/gi, 'copy'),

  'motion:fade-up': ({ rules, files }) => {
    const frames = groupBy(rules.filter(isKeyframe), (r) => r.context.find((c) => /keyframes/.test(c)));
    const css = [...frames].filter(([, steps]) => steps.some((s) => get(s, 'opacity') === '0' && /translate(Y|3d)?\([^)]*\d/.test(get(s, 'transform') ?? get(s, 'translate') ?? ''))).map(([name, steps]) => {
      const id = name.split(/\s+/)[1];
      const uses = rules.filter((r) => (get(r, 'animation') ?? get(r, 'animation-name') ?? '').includes(id));
      return { ...at(steps[0], `${id} is used by ${uses.length} rules`), uses: uses.length };
    });
    const script = search(files, /initial=\{\{\s*opacity:\s*0,\s*y:\s*\d+|\.from(To)?\([^)]*opacity:\s*0[^)]*\by:\s*\d+|data-aos=["']fade-up/g, 'text');
    return [...css.filter((c) => c.uses >= 3), ...when(script, 3)];
  },
  'motion:hover-scale': ({ rules }) => when(rules.filter((r) => /:hover/.test(r.selector) && Number(`${get(r, 'transform') ?? ''} scale(${get(r, 'scale') ?? 1})`.match(/scale\(([\d.]+)/)?.[1] ?? 1) > 1.02).map((r) => at(r, r.selector)), 3),
  'motion:single-easing': ({ rules }) => {
    const list = rules.flatMap((r) => r.declarations.filter((d) => d.property === 'transition' && d.value !== 'none').flatMap((d) => d.value.split(/,(?![^(]*\))/).map((t) => ({ r, key: t.trim().split(/\s+/).slice(1).join(' ') }))));
    if (list.length < 6) return [];
    const [key, same] = largest(groupBy(list, (t) => t.key));
    return same.length / list.length > 0.8 && !/var\(/.test(key) ? [at(same[0].r, `${same.length} of ${list.length} transitions use "${key}"`)] : [];
  },
  'motion:transition-all': ({ rules }) => rules.filter((r) => /(^|,\s*)all\b/.test(get(r, 'transition') ?? '') || get(r, 'transition-property') === 'all').map((r) => at(r, r.selector)),
  'motion:infinite': ({ rules }) => when(rules.filter((r) => /infinite/.test(`${get(r, 'animation')} ${get(r, 'animation-iteration-count')}`)).map((r) => at(r, `${r.selector} { ${get(r, 'animation') ?? 'infinite'} }`)), 3),
  'motion:stagger-delay': ({ rules, files }) =>
    when([...rules.filter((r) => /nth-child/.test(r.selector) && (get(r, 'animation-delay') || get(r, 'transition-delay'))).map((r) => at(r, r.selector)), ...search(files, /delay:\s*(i|index|idx)\s*\*\s*[\d.]+/g, 'text')], 3),
  'motion:preloader': ({ rules, files }) => [
    ...rules.filter((r) => /pre-?loader|loading-screen|splash-screen/i.test(r.selector)).slice(0, 1).map((r) => at(r, r.selector)),
    ...search(files, /set(Progress|Percent|Loaded)\([^)]*(Math\.random|\+\s*\d+)[^)]*\)/g, 'text'),
  ],
  'motion:wheel-hijack': ({ rules, files }) => [
    ...files.filter((f) => /addEventListener\(\s*['"]wheel['"][\s\S]{0,400}?preventDefault\(/.test(f.text) && !/canvas|map/i.test(f.path)).map((f) => ({ file: f.path, line: lineAt(f.text, f.text.search(/['"]wheel['"]/)), evidence: 'wheel listener calls preventDefault' })),
    ...rules.filter((r) => /^(html|body|:root)/.test(r.selector) && /mandatory/.test(get(r, 'scroll-snap-type') ?? '')).map((r) => at(r, 'mandatory snap on the page')),
  ],
  'motion:no-mobile-branch': ({ rules, files }) => {
    const heavy = files.filter((f) => /ScrollTrigger|useScroll\(|mousemove|pointermove/.test(f.text));
    const branched = files.some((f) => /matchMedia|pointer:\s*(fine|coarse)|useMediaQuery/.test(f.text)) || rules.some((r) => /pointer:\s*(fine|coarse)|hover:\s*(hover|none)/.test([r.selector, ...r.context].join(' ')));
    return heavy.length && !branched ? [{ file: heavy[0].path, line: 1, evidence: 'Scroll or pointer effects without a width or pointer branch' }] : [];
  },
  'motion:no-reduced': ({ rules, files }) => {
    const animated = rules.find((r) => get(r, 'animation') || (get(r, 'transition') && get(r, 'transition') !== 'none'));
    const script = files.find((f) => /gsap|requestAnimationFrame|\.animate\(|from ['"]motion/.test(f.text));
    const handled = rules.some((r) => /prefers-reduced-motion/.test([r.selector, ...r.context].join(' '))) || files.some((f) => /prefers-reduced-motion|useReducedMotion|reducedMotion/.test(f.text));
    if (handled || !(animated || script)) return [];
    return [animated ? at(animated, 'Animation without a prefers-reduced-motion path') : { file: script.path, line: 1, evidence: 'Scripted animation without a prefers-reduced-motion path' }];
  },
  'motion:hidden-initial': ({ rules }) =>
    rules.filter((r) => get(r, 'opacity') === '0' && !isKeyframe(r) && !r.context.length && /reveal|fade|animate|aos|appear|hidden-until|in-view/i.test(r.selector)).map((r) => at(r, `${r.selector} { opacity: 0 }`)),
  'motion:cursor-none': ({ rules }) => rules.filter((r) => /^none/.test(get(r, 'cursor') ?? '') && /^(\*|html|body|:root|a|button)/.test(r.selector)).map((r) => at(r, r.selector)),
  'motion:autoplay': ({ files }) => search(files, /autoplay:\s*(true|\{)|setInterval\([^)]*(next|slide|advance)/gi, 'text'),
};
