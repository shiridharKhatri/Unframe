// Turns a sentence plus modifiers into the structured context the generator works from.

import { SLOTS } from './compat.js';

export const INDUSTRIES = {
  travel: 'travel trek trekking tour tourism journey expedition visit destination nepal voyage holiday vacation airline',
  outdoors: 'trek trekking hiking climbing mountain mountains camping outdoor outdoors trail himalaya himalayan ski surf expedition',
  hospitality: 'hotel hotels resort guesthouse hostel spa retreat lodge airbnb inn',
  food: 'food restaurant cafe coffee bakery bar wine chef kitchen recipe grocery tea brewery catering',
  fashion: 'fashion clothing apparel streetwear couture shoes sneakers jewellery jewelry lookbook',
  beauty: 'beauty skincare cosmetics perfume fragrance makeup salon barber',
  luxury: 'luxury premium highend bespoke exclusive watch watches yacht',
  architecture: 'architecture architect architects interior interiors landscape',
  realestate: 'property properties realestate apartment apartments housing homes rental estate',
  photography: 'photography photographer photographers photo photos',
  art: 'art artist gallery sculpture painting painter exhibition ceramics illustrator illustration',
  culture: 'museum culture cultural heritage theatre theater library history archive opera',
  music: 'music band album record label dj concert musician orchestra synth',
  film: 'film cinema movie director documentary studio production trailer',
  events: 'event events festival conference wedding summit meetup party tickets',
  games: 'game games gaming esports arcade',
  sports: 'sport sports football running cycling athlete team league marathon tennis basketball',
  health: 'health clinic doctor medical hospital dental dentist therapy patient care pharmacy',
  wellness: 'wellness yoga meditation mindfulness sleep breath sauna fitness gym',
  education: 'education school university course courses learn learning teacher student academy tutoring',
  nonprofit: 'nonprofit charity foundation ngo donate volunteer cause community',
  government: 'government council city public municipal citizen permit',
  finance: 'finance bank banking investment accounting fintech insurance payments budget tax',
  legal: 'law legal lawyer attorney solicitor notary',
  saas: 'saas platform software subscription crm b2b startup',
  devtools: 'developer developers api sdk cli code database deploy infrastructure documentation docs library framework opensource',
  productivity: 'productivity task tasks todo notes calendar planner kanban project management workflow habit',
  data: 'data analytics dashboard metrics reporting insight statistics',
  ai: 'ai agent model machine neural assistant automation',
  hardware: 'hardware device gadget headphones speaker camera keyboard robot drone wearable sensor',
  automotive: 'car cars automotive vehicle motorcycle bike electric ev racing',
  manufacturing: 'manufacturing factory industrial machinery workshop tools fabrication',
  energy: 'energy solar wind battery climate power grid',
  science: 'science research lab laboratory biology physics space astronomy ocean',
  media: 'news media podcast radio channel broadcast',
  publishing: 'magazine book books publisher publishing editorial journal blog author writer newsletter',
  kids: 'kids children toy toys nursery baby playground',
  commerce: 'shop store ecommerce commerce marketplace product products buy cart',
  agency: 'agency studio consultancy branding',
  personal: 'personal portfolio cv resume freelance freelancer',
  logistics: 'logistics shipping freight delivery warehouse transport courier',
  agriculture: 'farm farming agriculture garden plants seeds botanical flower florist',
};

export const KINDS = {
  app: 'dashboard app application tool admin panel tracker editor inbox manager workspace crm kanban',
  docs: 'documentation docs reference manual handbook wiki',
  portfolio: 'portfolio folio lookbook showreel photographer cv resume',
  commerce: 'shop store ecommerce cart checkout marketplace catalogue catalog',
  editorial: 'magazine blog journal news article essay publication newsletter longform',
  experience: 'experience immersive interactive game exhibition microsite story storytelling',
  marketing: 'website site landing homepage page marketing',
};

const TONES = {
  calm: 'calm quiet serene gentle peaceful soothing relaxed soft',
  loud: 'bold loud brash striking energetic intense punchy',
  playful: 'playful fun friendly quirky cheerful whimsical',
  serious: 'serious professional trustworthy authoritative formal credible refined',
  precise: 'precise technical engineered exact minimal clean rigorous',
  organic: 'organic natural earthy handmade craft warm',
  nostalgic: 'vintage retro nostalgic analog analogue classic heritage',
  futuristic: 'futuristic future scifi cyber advanced nextgen',
  luxe: 'luxury premium elegant sophisticated exclusive upscale',
  raw: 'raw brutalist gritty rough industrial underground',
  dark: 'dark night moody noir',
  light: 'bright light airy white daylight',
  colourful: 'colourful colorful vibrant vivid',
  mono: 'monochrome monochromatic',
  'three-d': '3d threejs webgl',
  photo: 'photography photographic photos imagery scenery',
  sparse: 'minimal spacious restrained sparse',
};

const AUDIENCES = {
  children: 'kids children toddlers',
  professionals: 'professionals enterprise teams business b2b managers',
  developers: 'developers engineers programmers',
  students: 'students learners pupils',
  'older adults': 'seniors elderly retirees',
  collectors: 'collectors connoisseurs',
  travellers: 'travellers travelers trekkers hikers tourists guests',
  shoppers: 'shoppers customers buyers',
};

const BOOLEAN_FLAGS = ['cinematic', 'experimental', 'surprise', 'remix', 'preserve-brand', 'performance', 'minimal', 'mobile-first', 'no-webgl', 'no-animation', 'json', 'no-history', 'force', 'full'];
const VALUE_FLAGS = ['intensity', 'seed', 'kind', 'industry', 'audience', 'assets', 'lock', 'avoid', 'prefer', 'brief', 'format', 'out', 'in', 'project', 'limit', 'against', 'concept', 'state-dir', 'count', 'category', 'scope'];
const REPEATED = new Set(['lock', 'avoid', 'prefer', 'industry', 'assets']);

/** Splits a request into text and modifiers. Accepts argv arrays and plain strings, `--flag value` and `--flag=value`. */
export function parseArgs(input) {
  const tokens = Array.isArray(input) ? [...input] : String(input).match(/"[^"]*"|\S+/g)?.map((t) => t.replace(/^"|"$/g, '')) ?? [];
  const flags = {};
  const text = [];
  const unknown = [];
  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];
    if (!token.startsWith('--') || token === '--') {
      if (token !== '--') text.push(token);
      continue;
    }
    const [name, inline] = token.slice(2).split(/=(.*)/s);
    if (BOOLEAN_FLAGS.includes(name)) flags[name] = inline === undefined ? true : inline !== 'false';
    else if (VALUE_FLAGS.includes(name)) {
      const value = inline ?? tokens[++i];
      if (value === undefined || (inline === undefined && value.startsWith('--'))) throw new Error(`--${name} needs a value.`);
      if (REPEATED.has(name)) flags[name] = [...(flags[name] ?? []), ...value.split(',').map((v) => v.trim()).filter(Boolean)];
      else flags[name] = value;
    } else unknown.push(name);
  }
  if (unknown.length) throw new Error(`Unknown option${unknown.length > 1 ? 's' : ''}: ${unknown.map((u) => `--${u}`).join(', ')}.`);
  if (flags.intensity !== undefined) {
    const n = Number(flags.intensity);
    if (!Number.isInteger(n) || n < 1 || n > 6) throw new Error('--intensity takes a whole number from 1 (Essential) to 6 (Unleashed).');
    flags.intensity = n;
  }
  return { text: text.join(' ').trim(), flags };
}

const words = (text) => text.toLowerCase().replace(/e-commerce/g, 'ecommerce').replace(/real[ -]estate/g, 'realestate').replace(/[^a-z0-9]+/g, ' ').trim().split(' ');
function matches(dictionary, tokens) {
  const scored = [];
  for (const [key, list] of Object.entries(dictionary)) {
    const vocabulary = new Set(list.split(' '));
    const score = tokens.filter((t) => vocabulary.has(t)).length;
    if (score) scored.push([key, score]);
  }
  return scored.sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).map(([key]) => key);
}

const LOCKABLE = SLOTS.map(([slot]) => slot);
const ASSETS = ['photo', 'video', 'three-d'];
const union = (...lists) => [...new Set(lists.flat())].sort();

/** The saved context plus the modifiers of this call, so `remix --avoid photo` needs no brief. The same call gives the same result. */
export function extendContext(saved, flags) {
  const extra = buildContext('', { ...flags, kind: saved.kind, industry: saved.industries });
  return {
    ...saved,
    audience: flags.audience ? extra.audience : saved.audience,
    assets: flags.assets ? extra.assets : saved.assets,
    prefer: union(saved.prefer, extra.prefer),
    avoid: union(saved.avoid, extra.avoid),
    locks: { ...saved.locks, ...extra.locks },
    intensity: extra.intensity ?? saved.intensity,
    modes: union(saved.modes, extra.modes),
  };
}

/** Builds the generator context. The brief text itself is not kept: only derived, non-identifying facts are. */
export function buildContext(text = '', flags = {}) {
  const tokens = words(text);
  const industries = flags.industry?.length ? flags.industry : matches(INDUSTRIES, tokens).slice(0, 3);
  for (const id of industries) if (!(id in INDUSTRIES)) throw new Error(`Unknown industry "${id}". Use one of: ${Object.keys(INDUSTRIES).join(', ')}.`);
  const kind = flags.kind ?? matches(KINDS, tokens).find((k) => k !== 'marketing') ?? 'marketing';
  if (!(kind in KINDS)) throw new Error(`Unknown kind "${kind}". Use one of: ${Object.keys(KINDS).join(', ')}.`);

  for (const a of flags.assets ?? []) if (!ASSETS.includes(a)) throw new Error(`Unknown asset "${a}". Use ${ASSETS.join(', ')}.`);

  const prefer = new Set([...matches(TONES, tokens), ...(flags.prefer ?? [])]);
  const avoid = new Set(flags.avoid ?? []);
  if (flags.minimal) ['sparse', 'calm', 'flat'].forEach((t) => prefer.add(t));
  if (flags.cinematic && !['app', 'docs'].includes(kind)) ['photo', 'scroll-linked', 'layered'].forEach((t) => prefer.add(t));
  if (flags.experimental) ['freeform', 'type-led', 'asymmetric'].forEach((t) => prefer.add(t));
  if (flags['no-webgl'] || flags.performance || flags['no-animation']) avoid.add('webgl');
  if (flags['no-animation']) ['pinned', 'scroll-linked', 'video'].forEach((t) => avoid.add(t));
  if (flags['mobile-first']) ['pinned', 'pointer-led'].forEach((t) => avoid.add(t));

  const locks = {};
  for (const entry of flags.lock ?? []) {
    const [slot, id] = entry.split(/[:=]/);
    if (!slot || !id) throw new Error('--lock takes slot:id, for example --lock hero:map-opening.');
    if (!LOCKABLE.includes(slot)) throw new Error(`Cannot lock "${slot}". Use one of: ${LOCKABLE.join(', ')}.`);
    locks[slot] = id;
  }
  return {
    kind,
    industries: [...industries].sort(),
    audience: matches(AUDIENCES, flags.audience ? words(flags.audience) : tokens)[0] ?? 'general',
    assets: [...(flags.assets ?? [])].sort(),
    prefer: [...prefer].sort(),
    avoid: [...avoid].sort(),
    locks,
    intensity: flags['no-animation'] ? 0 : flags.intensity ?? null,
    modes: ['cinematic', 'experimental', 'surprise', 'minimal', 'performance', 'mobile-first', 'preserve-brand', 'no-webgl', 'no-animation'].filter((m) => flags[m]),
  };
}
