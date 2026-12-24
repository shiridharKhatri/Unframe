// Every typeface the generator can pick. Each one is fetched only when a design uses it.
const load = {
  'Big Shoulders': () => import('@fontsource-variable/big-shoulders'),
  'Public Sans': () => import('@fontsource-variable/public-sans'),
  'Fraunces': () => import('@fontsource-variable/fraunces'),
  'Hanken Grotesk': () => import('@fontsource-variable/hanken-grotesk'),
  'Schibsted Grotesk': () => import('@fontsource-variable/schibsted-grotesk'),
  'Bodoni Moda': () => import('@fontsource-variable/bodoni-moda'),
  'Jost': () => import('@fontsource-variable/jost'),
  'Zilla Slab': () => import('@fontsource/zilla-slab'),
  'Archivo': () => import('@fontsource-variable/archivo'),
  'Literata': () => import('@fontsource-variable/literata'),
  'Familjen Grotesk': () => import('@fontsource-variable/familjen-grotesk'),
  'Spline Sans Mono': () => import('@fontsource-variable/spline-sans-mono'),
  'Baloo 2': () => import('@fontsource-variable/baloo-2'),
  'Nunito Sans': () => import('@fontsource-variable/nunito-sans'),
  'Cinzel': () => import('@fontsource-variable/cinzel'),
  'Crimson Pro': () => import('@fontsource-variable/crimson-pro'),
  'Bricolage Grotesque': () => import('@fontsource-variable/bricolage-grotesque'),
  'Instrument Sans': () => import('@fontsource-variable/instrument-sans'),
  'Newsreader': () => import('@fontsource-variable/newsreader'),
  'Source Serif 4': () => import('@fontsource-variable/source-serif-4'),
  'Chakra Petch': () => import('@fontsource/chakra-petch'),
  'IBM Plex Sans': () => import('@fontsource/ibm-plex-sans'),
  'Alegreya Sans': () => import('@fontsource/alegreya-sans'),
  'Anton': () => import('@fontsource/anton'),
  'Work Sans': () => import('@fontsource-variable/work-sans'),
  'Young Serif': () => import('@fontsource/young-serif'),
  'Figtree': () => import('@fontsource-variable/figtree'),
  'Anybody': () => import('@fontsource-variable/anybody'),
  'Rubik': () => import('@fontsource-variable/rubik'),
  'Libre Baskerville': () => import('@fontsource-variable/libre-baskerville'),
  'Mulish': () => import('@fontsource-variable/mulish'),
  'Pixelify Sans': () => import('@fontsource-variable/pixelify-sans'),
  'JetBrains Mono': () => import('@fontsource-variable/jetbrains-mono'),
  'Kaushan Script': () => import('@fontsource/kaushan-script'),
  'Cabin': () => import('@fontsource-variable/cabin'),
  'Outfit': () => import('@fontsource-variable/outfit'),
  'Atkinson Hyperlegible': () => import('@fontsource/atkinson-hyperlegible'),
  'Saira Stencil One': () => import('@fontsource/saira-stencil-one'),
  'Saira': () => import('@fontsource-variable/saira'),
  'Marcellus': () => import('@fontsource/marcellus'),
  'Karla': () => import('@fontsource-variable/karla'),
  'Noto Serif': () => import('@fontsource-variable/noto-serif'),
  'Noto Sans': () => import('@fontsource-variable/noto-sans'),
  'Host Grotesk': () => import('@fontsource-variable/host-grotesk'),
  'Chonburi': () => import('@fontsource/chonburi'),
  'DM Sans': () => import('@fontsource-variable/dm-sans'),
  'Raleway': () => import('@fontsource-variable/raleway'),
  'Grenze Gotisch': () => import('@fontsource-variable/grenze-gotisch'),
  'Grenze': () => import('@fontsource/grenze'),
  'Geologica': () => import('@fontsource-variable/geologica'),
  'Onest': () => import('@fontsource-variable/onest'),
  'Gelasio': () => import('@fontsource-variable/gelasio'),
  'Albert Sans': () => import('@fontsource-variable/albert-sans'),
  'Syne': () => import('@fontsource-variable/syne'),
  'Sora': () => import('@fontsource-variable/sora'),
  'Instrument Serif': () => import('@fontsource/instrument-serif'),
  'Manrope': () => import('@fontsource-variable/manrope'),
  'Special Elite': () => import('@fontsource/special-elite'),
  'Courier Prime': () => import('@fontsource/courier-prime'),
  'Yatra One': () => import('@fontsource/yatra-one'),
  'Mukta': () => import('@fontsource/mukta'),
  'Michroma': () => import('@fontsource/michroma'),
  'Exo 2': () => import('@fontsource-variable/exo-2'),
  'Red Hat Text': () => import('@fontsource-variable/red-hat-text'),
  'Rye': () => import('@fontsource/rye'),
  'Roboto Slab': () => import('@fontsource-variable/roboto-slab'),
};
const asked = new Map();

/** Resolves when the family can be drawn, or after two seconds: a slow font must not hold up a design. */
export function font(family) {
  if (!load[family]) return Promise.resolve();
  if (!asked.has(family)) {
    asked.set(family, load[family]().then(() => {
      // variable packages register the family as "Name Variable"
      const names = [family, `${family} Variable`];
      return Promise.all(names.flatMap((n) => [400, 700].map((w) => document.fonts.load(`${w} 24px "${n}"`, 'Unframe').catch(() => []))));
    }).catch(() => {}));
  }
  return Promise.race([asked.get(family), new Promise((r) => setTimeout(r, 2000))]);
}
export const stack = (family, fallback) => `'${family} Variable', '${family}', ${fallback}`;
