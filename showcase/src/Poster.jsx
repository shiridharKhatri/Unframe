import { useLayoutEffect, useRef } from 'react';

// Turns a generated direction into a picture of an opening. Ten compositions; the engine's choice of opening decides which one is used.
const FAMILIES = {
  behind: 'depth-landscape type-behind-subject night-day tide-line stacked-posters',
  corner: 'corner-weight object-on-plinth horizon-line question-field chapter-card grid-of-one signal-lamp',
  split: 'split-tension aperture-reveal doorway staircase radial-dial storefront-window',
  index: 'index-first conversation-start quiet-inventory running-text sentence-with-objects letter-to-reader command-first',
  vertical: 'vertical-title marginalia specimen-card',
  collage: 'collage-table contact-sheet portrait-wall playable-opening fold-out-map',
  sheet: 'map-opening ledger-opening scoreboard living-chart split-flap machine-room today-focus working-demo recipe-opening exploded-assembly',
  monolith: 'type-monolith macro-surface',
  front: 'front-page',
  film: 'film-title long-exposure opening-credits panorama-pan',
};
const byHero = Object.fromEntries(Object.entries(FAMILIES).flatMap(([family, ids]) => ids.split(' ').map((id) => [id, family])));
export const familyOf = (direction) => byHero[direction.fingerprint.hero] ?? 'corner';

/** How much of the poster the word may take. Typefaces differ in width by half, so the word is measured, not guessed. */
const ROOM = { behind: 0.94, corner: 0.6, split: 0.42, index: 0.3, vertical: 0.92, collage: 0.44, sheet: 0.54, monolith: 0.95, front: 0.9, film: 0.6 };
const ROOM_TALL = { corner: 0.92, split: 0.92, index: 0.7, collage: 0.84, sheet: 0.92, film: 0.92 };

function useFit(family, key) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const poster = ref.current;
    const word = poster.querySelector('.p-word');
    const fit = () => {
      if (!poster.clientWidth) return;
      const tall = poster.clientWidth / poster.clientHeight < 0.8;
      const upright = family === 'vertical';
      const room = ((tall && ROOM_TALL[family]) || ROOM[family]) * (upright ? poster.clientHeight : poster.clientWidth);
      poster.style.setProperty('--fit', 1);
      const range = document.createRange();
      range.selectNodeContents(word);
      const box = range.getBoundingClientRect();
      const size = upright ? box.height : box.width;
      poster.style.setProperty('--fit', Math.min(1, room / size).toFixed(3));
    };
    fit();
    const watch = new ResizeObserver(fit);
    watch.observe(poster);
    document.fonts.addEventListener('loadingdone', fit);
    return () => {
      watch.disconnect();
      document.fonts.removeEventListener('loadingdone', fit);
    };
  }, [family, key]);
  return ref;
}

export default function Poster({ direction, subject, style, heading: Heading = 'div', eager = false }) {
  const family = familyOf(direction);
  const { word, line, photos, rows, cutout, always } = subject;
  const ref = useFit(family, `${direction.seed} ${word}`);
  // the seed also decides which picture leads
  const lead = (i) => photos[((always ? 0 : direction.seed) + i) % photos.length];
  const img = (className, i = 0) => <img className={className} src={`./images/${lead(i)}.webp`} alt="" loading={eager ? 'eager' : 'lazy'} fetchPriority={eager && !i ? 'high' : undefined} />;
  const title = () => (
    <Heading className="p-title">
      <span className="p-word" style={{ '--n': word.length }}>{word}</span> <span className="p-line">{line}</span>
    </Heading>
  );
  const list = () => (
    <ul className="p-rows">
      {rows.map(([a, b]) => (
        <li key={a}><span>{a}</span><span>{b}</span></li>
      ))}
    </ul>
  );
  return (
    <div className={`poster p-${family}`} style={style} ref={ref}>
      <div className="p-in">
        {family === 'behind' && (
          <>
            {cutout && <img className="p-far" src="./images/layer-ranges-1300.webp" alt="" />}
            {title()}
            {cutout ? <img className="p-cut" src="./images/layer-peak-1300.webp" alt="" /> : img('p-front')}
          </>
        )}
        {family === 'corner' && <>{img('p-pic')}{title()}</>}
        {family === 'split' && <>{img('p-pic')}{title()}</>}
        {family === 'index' && <>{title()}{list()}{img('p-pic')}</>}
        {family === 'vertical' && <>{title()}{img('p-pic')}</>}
        {family === 'collage' && <>{img('p-a')}{img('p-b', 1)}{img('p-c', 2)}{title()}</>}
        {family === 'sheet' && <>{cutout && <img className="p-map" src="./images/map.svg" alt="" />}{!cutout && img('p-pic')}{title()}{list()}</>}
        {family === 'monolith' && <><Heading className="p-title"><span className="p-word" style={{ '--n': word.length, backgroundImage: `url(./images/${lead(0)}.webp)` }}>{word}</span> <span className="p-line">{line}</span></Heading></>}
        {family === 'front' && <>{title()}{img('p-pic')}{list()}</>}
        {family === 'film' && <>{img('p-pic')}{title()}</>}
      </div>
    </div>
  );
}
