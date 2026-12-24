import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { compare as seam } from '@motion/image.js';
import { movingIndicator } from '@motion/micro.js';
import { iris } from '@motion/transitions.js';
import { useMotion } from '@motion/react.js';
import { ArrowLeft, ArrowRight, ArrowUpRight, Shuffle } from 'kubai-icons-react/line';
import Commands from './Commands.jsx';
import Depth from './Depth.jsx';
import Icons from './Icons.jsx';
import Playground from './Playground.jsx';
import Poster from './Poster.jsx';
import { counts, difference, dress, make, randomSeed, subjects } from './engine.js';
import { font, stack } from './fonts.js';
import { repository } from './project.js';

const Manual = lazy(() => import('./Manual.jsx'));
const START = 4;
const own = subjects[0];
const seedFromAddress = () => {
  const n = Number(new URLSearchParams(location.search).get('seed'));
  return Number.isInteger(n) && n > 0 && n < 10_000_000 ? n : START;
};
/** The typefaces of the design that the page starts in. */
export const firstFonts = () => {
  const { type } = make(own, seedFromAddress());
  return Promise.all([font(type.display), font(type.text)]);
};
const wearOnRoot = (d) => {
  const root = document.documentElement;
  for (const [k, v] of Object.entries(dress(d, stack))) root.style.setProperty(k, v);
  root.style.colorScheme = d.palette.mode;
};
const examples = [
  { id: 'himalayan-expedition', name: 'Manaslu, on foot', seed: 31, text: 'A walking company. Five rendered layers turn from night to dawn as you scroll, a map follows the route, and a bag gets heavier as you pack it.' },
  { id: 'photography-portfolio', name: 'Things that hold still', seed: 3, text: 'A photographer with seven plates. Pictures open from where they stand, and one seam moves a table from morning to evening.' },
  { id: 'productivity-dashboard', name: 'Benchday', seed: 39, text: 'A planner for a small workshop. It reads “sand the oak top tomorrow 2h @Mina”, warns when a day is too full and keeps its data in the browser.' },
];

const trio = [
  { id: 'cinematic', seed: 151, name: 'a mountain film', alt: 'Nepal in giant letters behind a snow mountain, two walkers in front' },
  { id: 'magazine', seed: 18, name: 'an argument in print', alt: 'A magazine cover with a long headline over prayer flags' },
  { id: 'topographic', seed: 141, name: 'a map you can read', alt: 'A dark contour map with a walking route in yellow' },
];

export default function App() {
  const [seed, setSeed] = useState(seedFromAddress);
  const [ready, setReady] = useState(false);
  const turn = useRef(0);
  const direction = make(own, seed);

  useEffect(() => {
    const d = make(own, seedFromAddress());
    wearOnRoot(d);
    Promise.all([font(d.type.display), font(d.type.text)]).then(() => setReady(true));
  }, []);

  /** The whole page changes clothes, starting from the point that was pressed. */
  const wear = useCallback(async (next, event) => {
    const mine = ++turn.current;
    const box = event?.currentTarget?.getBoundingClientRect?.();
    const d = make(own, next);
    await Promise.all([font(d.type.display), font(d.type.text)]);
    if (mine !== turn.current) return; // a later choice won
    history.replaceState(null, '', `${location.pathname}?seed=${next}${location.hash}`);
    iris(() => {
      flushSync(() => setSeed(next));
      wearOnRoot(d);
    }, box ? { x: box.left + box.width / 2, y: box.top + box.height / 2 } : {});
  }, []);

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header className="opening" data-ready={ready || undefined}>
        <Poster direction={direction} subject={own} heading="h1" eager />
      </header>
      <nav className="contents" aria-label="On this page">
        <a href="#designs">Designs</a>
        <a href="#playground">Motion</a>
        <a href="#icons">Icons</a>
        <a href="#examples">Examples</a>
        <a href="#commands">Commands</a>
        <a href="#manual">Manual</a>
        {repository && <a href={repository}>GitHub <ArrowUpRight size={18} trigger="parent" aria-hidden="true" /></a>}
      </nav>

      <main id="main">
        <section className="intro">
          <p className="say">Coding agents tend to build the same page for everyone. Unframe gives yours a design engine, {counts.techniques} documented motion techniques and a way to look at its own work.</p>
          <div className="wearing">
            <p>This page wears seed {seed}. The generator called it <strong>{direction.concept}</strong>.</p>
            <dl>
              <div><dt>Art direction</dt><dd>{direction.direction.artDirection.name}</dd></div>
              <div><dt>Type</dt><dd>{direction.type.display}{direction.type.text !== direction.type.display && ` and ${direction.type.text}`}</dd></div>
              <div><dt>Motion</dt><dd>{direction.direction.personality.name}</dd></div>
              <div><dt>Colour</dt><dd>{direction.direction.colour.name}</dd></div>
            </dl>
          </div>
        </section>

        <Designs />
        <BeforeAfter />
        <Playground />
        <Depth />
        <Icons />

        <section className="examples" id="examples" aria-labelledby="examples-title">
          <h2 id="examples-title">Three finished sites, built with the skill’s own parts</h2>
          <ol>
            {examples.map((e) => (
              <li key={e.id}>
                <a href={`./examples/${e.id}/index.html`}>
                  <span className="shots">
                    <img src={`./images/site-${e.id}.webp`} width="1440" height="900" alt={`${e.name} on a computer`} loading="lazy" />
                    <img src={`./images/site-${e.id}-phone.webp`} width="390" height="844" alt={`${e.name} on a phone`} loading="lazy" />
                  </span>
                  <span className="example-name">{e.name} <ArrowUpRight size={30} trigger="parent" aria-hidden="true" /></span>
                </a>
                <p>{e.text} Generated from seed {e.seed}.</p>
              </li>
            ))}
          </ol>
          <div className="trio">
            <h3>The same request, three times</h3>
            <p>“Create a premium trekking website for Nepal.” We picked three seeds out of 160 and built each one as a full page, with the same words and prices.</p>
            <ul>
              {trio.map((t) => (
                <li key={t.id}><a href={`./examples/one-brief/${t.id}/index.html`}><img src={`./images/one-${t.id}.webp`} width="1440" height="900" alt={t.alt} loading="lazy" /><span>Seed {t.seed}, {t.name}</span></a></li>
              ))}
            </ul>
          </div>
          <p className="fine">The companies and people are invented. Mountains and still lifes were modelled and rendered for this repository.</p>
        </section>

        <Commands />
        <Suspense fallback={<section className="manual" id="manual"><h2>Manual</h2></section>}>
          <Manual />
        </Suspense>
      </main>

      <footer className="end">
        <p className="end-word" aria-hidden="true">Unframe</p>
        <p>MIT licence. No account, no server, no telemetry. The design memory stays in your project.</p>
        {repository && <p><a href={repository}>Source on GitHub</a></p>}
      </footer>

      <SeedDock seed={seed} wear={wear} />
    </>
  );
}

/** Always at hand: change what the page wears from anywhere on it. */
function SeedDock({ seed, wear }) {
  const [text, setText] = useState(String(seed));
  useEffect(() => setText(String(seed)), [seed]);
  const typed = Number(text);
  const valid = Number.isInteger(typed) && typed > 0 && typed < 10_000_000;
  return (
    <form
      className="dock"
      aria-label="Design of this page"
      onSubmit={(e) => {
        e.preventDefault();
        if (valid) wear(typed, { currentTarget: e.currentTarget });
      }}
    >
      <button type="button" aria-label="Previous seed" disabled={seed <= 1} onClick={(e) => wear(seed - 1, e)}><ArrowLeft size={24} trigger="parent" /></button>
      <label>
        <span>Seed</span>
        <input inputMode="numeric" value={text} maxLength={7} aria-invalid={!valid} onChange={(e) => setText(e.target.value.replace(/\D/g, ''))} onBlur={() => !valid && setText(String(seed))} />
      </label>
      <button type="button" aria-label="Next seed" onClick={(e) => wear(seed + 1, e)}><ArrowRight size={24} trigger="parent" /></button>
      <button type="button" className="another" onClick={(e) => wear(randomSeed(), e)}><Shuffle size={24} trigger="parent" aria-hidden="true" /> <span>Redress<span className="wide"> the page</span></span></button>
      <span className="sr-only" role="status">{`Seed ${seed}`}</span>
    </form>
  );
}

const FIRST = { trek: [22, 7, 12, 1, 15], photographer: [21, 30, 26, 3, 9], bakery: [2, 27, 6, 11, 14] };

function Designs() {
  const [subject, setSubject] = useState(subjects[1]);
  const [seeds, setSeeds] = useState(FIRST.trek);
  const wall = seeds.map((s) => make(subject, s));
  const pairs = wall.flatMap((a, i) => wall.slice(i + 1).map((b) => difference(a, b).changed.length));
  const tabs = useMotion((node) => movingIndicator(node, { item: 'button' }));
  useEffect(() => {
    for (const d of wall) font(d.type.display), font(d.type.text);
  });
  return (
    <section className="designs" id="designs" aria-labelledby="designs-title">
      <div className="designs-head">
        <h2 id="designs-title">One sentence, five answers</h2>
        <p>
          Same words, same pictures, different seed. Each opening below is drawn live from what the generator returned. Any two of these five differ in at least {Math.min(...pairs)} of their design parts.
        </p>
      </div>
      <div className="designs-pick" ref={tabs} role="group" aria-label="Brief">
        {subjects.slice(1).map((s) => (
          <button key={s.id} type="button" aria-current={s === subject ? 'true' : undefined} aria-pressed={s === subject} onClick={() => (setSubject(s), setSeeds(FIRST[s.id]))}>{s.label}</button>
        ))}
        <span data-marker="line" className="marker" aria-hidden="true" />
      </div>
      <p className="brief">“{subject.brief}”</p>
      <ul className="wall">
        {wall.map((d, i) => (
          <li key={i}>
            <div className="sheet" role="img" aria-label={`Opening for seed ${d.seed}: ${d.concept}`}>
              <Poster key={d.seed + subject.id} direction={d} subject={subject} style={dress(d, stack)} />
            </div>
            <p><b>{d.seed}</b> {d.direction.hero.name}, {d.direction.artDirection.name}</p>
          </li>
        ))}
      </ul>
      <button type="button" className="big" onClick={() => setSeeds(seeds.map(randomSeed))}><Shuffle size={26} trigger="parent" aria-hidden="true" /> Five more</button>
    </section>
  );
}

function BeforeAfter() {
  const root = useMotion((node) => seam(node));
  return (
    <section className="versus" aria-labelledby="versus-title">
      <h2 id="versus-title">The same bakery, twice</h2>
      <div className="seam" ref={root}>
        <img src="./images/before.webp" width="1600" height="1000" alt="Before: a centred headline, two buttons and three identical boxes with small icons" loading="lazy" />
        <div className="seam-top" data-top="">
          <img src="./images/after.webp" width="1600" height="1000" alt="After: the name Crumb set large on dark green, cut by a photograph of a loaf on cloth" loading="lazy" />
        </div>
        <span className="seam-line" aria-hidden="true" />
        <input type="range" min="0" max="100" defaultValue="50" aria-label="Move between the template and the design" />
      </div>
      <p className="versus-text">There is a version you can use, too: one tool library with <a href="./examples/before-after/before/index.html">a page of defaults</a> and <a href="./examples/before-after/after/index.html">its redesign</a>, running on the same code. </p>
      <p className="versus-text">On the right, a template we wrote for this comparison: centred promise, two buttons, three equal boxes. On the left, seed 27 of the brief “neighbourhood bakery with sourdough and coffee”. The checker lists 85 such patterns, says when each one is fine, and names a way out.</p>
    </section>
  );
}
