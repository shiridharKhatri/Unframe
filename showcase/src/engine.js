// The same generator the skills ship, running in the page.
import art from '@design/data/art-directions.json';
import colours from '@design/data/colours.json';
import footers from '@design/data/footers.json';
import heroes from '@design/data/heroes.json';
import images from '@design/data/image-treatments.json';
import interactions from '@design/data/interactions.json';
import layouts from '@design/data/layouts.json';
import personalities from '@design/data/motion-personalities.json';
import navigation from '@design/data/navigation.json';
import rules from '@design/data/rules.json';
import scroll from '@design/data/scroll-structures.json';
import transitions from '@design/data/transitions.json';
import typography from '@design/data/typography.json';
import techniques from '@root/packages/motion-engine/data/techniques.json';
import { buildContext } from '@design/src/brief.js';
import { contrast } from '@design/src/colour.js';
import { createEngine } from '@design/src/generate.js';
import { compare } from '@root/packages/design-memory/src/similarity.js';

const data = { rules, techniques, 'art-directions': art, colours, footers, heroes, 'image-treatments': images, interactions, layouts, 'motion-personalities': personalities, navigation, 'scroll-structures': scroll, transitions, typography };
const engine = createEngine(data);
const traits = new Map(Object.values(data).filter(Array.isArray).flat().map((e) => [e.id, e.traits]));

export { personalities, techniques };
export const counts = { directions: art.length, heroes: heroes.length, layouts: layouts.length, type: typography.length, colours: colours.length, techniques: techniques.length };

export const subjects = [
  { id: 'unframe', label: 'This page', brief: 'Launch site for a creative design toolkit, bold and unusual', flags: { assets: ['photo'] }, word: 'Unframe', line: 'One command. Complete creative freedom.', photos: ['blue-vessels-1900', 'view-pass-2200', 'stair-and-shadow-1400', 'citrus-1400'], rows: [['Skills', '15'], ['Art directions', String(art.length)], ['Openings', String(heroes.length)], ['Techniques', String(techniques.length)]] },
  { id: 'trek', label: 'A trek', brief: 'Trekking expedition around Manaslu in the Himalaya, small groups on foot', flags: { assets: ['photo'] }, word: 'Manaslu', line: 'Fourteen days on foot around one mountain.', photos: ['view-pass-1100', 'view-valley-900', 'view-face-750', 'view-walkers-750'], cutout: true, rows: [['Soti Khola', '700 m'], ['Namrung', '2,630 m'], ['Samagaon', '3,530 m'], ['Larkya La', '5,106 m']] },
  { id: 'photographer', label: 'A photographer', brief: 'Portfolio of a still life photographer', flags: { kind: 'portfolio', assets: ['photo'] }, word: 'Still', line: 'Seven plates by Oda Ferrin.', photos: ['stair-and-shadow-700', 'blue-vessels-950', 'three-pears-700', 'glass-and-water-700'], rows: [['Three pears, one fallen', 'Fruit'], ['Stair without a house', 'Building'], ['Two folds', 'Paper'], ['Oranges at noon', 'Fruit']] },
  { id: 'bakery', label: 'A bakery', brief: 'Neighbourhood bakery with sourdough and coffee', flags: { assets: ['photo'] }, word: 'Crumb', line: 'Bread before anyone is up.', always: true, photos: ['bread-and-cloth-950', 'citrus-700', 'three-pears-700'], rows: [['Country loaf', 'from 7'], ['Rye, seeded', 'from 8'], ['Fig rolls', 'Saturdays'], ['Orange cake', 'until gone']] },
];
for (const s of subjects) s.context = buildContext(s.brief, s.flags);

export const make = (subject, seed) => engine.generate(subject.context, seed);
export const difference = (a, b) => compare(a.fingerprint, b.fingerprint, (id) => traits.get(id));
export const randomSeed = () => 1 + Math.floor(Math.random() * 99999);

/** CSS variables of one direction, for the page or for a single poster. */
export function dress(d, stack) {
  const r = d.palette.roles;
  const rounded = traits.get(d.fingerprint.artDirection) ?? [];
  return {
    '--ground': r.ground.hex, '--surface': r.surface.hex, '--ink': r.ink.hex, '--muted': r.muted.hex, '--rule': r.rule.hex, '--accent': r.accent.hex, '--on-accent': r.onAccent.hex, '--field': r.field.hex, '--on-field': contrast(r.field.hex, '#111111') >= 4.6 ? '#111111' : '#ffffff',
    '--display': stack(d.type.display, d.type.fallback), '--text': stack(d.type.text, 'system-ui, sans-serif'), '--track': `${d.type.tracking}em`,
    '--ease-move': d.motion.ease, '--ease-enter': d.motion.easeOut, '--time-base': `${Math.min(900, d.motion.duration[0])}ms`, '--time-slow': `${Math.min(1500, d.motion.duration[1])}ms`,
    '--corner': rounded.some((t) => ['organic', 'playful'].includes(t)) ? '1.4rem' : '0rem',
  };
}
