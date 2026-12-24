import { StrictMode, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/bodoni-moda';
import '@fontsource-variable/bodoni-moda/wght-italic.css';
import '@fontsource-variable/jost';
import { ArrowRight, Copy, Minus, Plus } from 'kubai-icons-react/line';
import { clamp, createScope, lerp, reducedMotion, smallScreen, smoothstep, trackProgress } from '@motion/core.js';
import { movingIndicator, statusButton, tabsMotion } from '@motion/micro.js';
import { useMotion } from '@motion/react.js';
import { drawPath } from '@motion/scroll.js';
import { revealText } from '@motion/text.js';
import { waterSurface } from '@motion/webgl.js';
import Shot from '../Shot.jsx';
import { euros, metres, treks } from '../content.js';
import { useRequest } from '../useRequest.js';
import './styles.css';

const FILM = [2400, 1500];

/** One shot. The camera walks in, the light comes up, the ridge in front rises past. Resting markup is the lit frame. */
function film(root) {
  const scope = createScope();
  if (reducedMotion()) return scope;
  const q = (s) => root.querySelector(s);
  scope.attr(root, 'data-uf-scene', '');
  const moves = [['.f-ranges', 0.03, 0, 0], ['.f-title', 0.05, -9, 0], ['.f-peak', 0.13, 0, 0], ['.f-cloud', 0.3, 2, -5], ['.f-crest', 0.62, 9, 3]].map(([s, zoom, y, x]) => ({ node: q(s), zoom, y, x }));
  for (const { node } of moves) scope.style(node, { transform: 'none' });
  for (const s of ['.f-night', '.f-light', '.line-one', '.line-two']) scope.style(q(s), { opacity: '1' });
  scope.add(
    trackProgress(root, (p) => {
      const k = smallScreen() ? 0.55 : 1;
      for (const { node, zoom, y, x } of moves) node.style.transform = `translate3d(${(x * p * k).toFixed(3)}%, ${(y * p * k).toFixed(3)}%, 0) scale(${(1 + zoom * p * k).toFixed(4)})`;
      q('.f-night').style.opacity = (0.86 * (1 - smoothstep(clamp(p / 0.7)))).toFixed(3);
      q('.f-light').style.opacity = smoothstep(clamp((p - 0.12) / 0.6)).toFixed(3);
      q('.line-one').style.opacity = (1 - smoothstep(clamp((p - 0.28) / 0.14))).toFixed(3);
      q('.line-two').style.opacity = smoothstep(clamp((p - 0.5) / 0.16)).toFixed(3);
    }, { range: 'pin', smooth: 9 }),
  );
  return scope;
}

const strata = [
  { at: 1400, name: 'Rice', text: 'Terraces, roosters, buffalo on the path. You walk in a T-shirt and wonder why you packed so much.' },
  { at: 2600, name: 'Fir', text: 'The valley narrows and the light turns green. Houses are stone from here, and somebody is always burning juniper.' },
  { at: 3800, name: 'Grass', text: 'The last tree is behind you. Yaks, wind, and a first headache for some. We stop for a full day.' },
  { at: 4500, name: 'Stone', text: 'Two huts and a tap that freezes. Supper is at five and everybody is in bed by seven.' },
  { at: 5106, name: 'Snow', text: 'The pass. Flags, ten minutes, a photograph with all of us in it. Then down, a long way, to beer.' },
];

/** The altimeter reads the height of the layer in the middle of the screen. */
function altimeter(root) {
  const value = root.querySelector('[data-value]');
  const mark = root.querySelector('[data-mark]');
  const bands = [...root.querySelectorAll('.band')];
  return trackProgress(root.querySelector('.bands'), () => {
    const middle = innerHeight * 0.55;
    const i = Math.max(0, bands.findLastIndex((b) => b.getBoundingClientRect().top < middle));
    const r = bands[i].getBoundingClientRect();
    const next = strata[Math.min(i + 1, strata.length - 1)].at;
    const h = lerp(strata[i].at, next, clamp((middle - r.top) / r.height));
    value.textContent = Math.round(h / 10).toString().padStart(3, '0') + '0';
    mark.style.transform = `translateY(${(-100 * (h - 1400)) / (5106 - 1400)}%)`;
  }, { range: 'cover' });
}

function Offer() {
  const r = useRequest('manaslu');
  const tabs = useMotion((n) => [tabsMotion(n, { distance: 60, onChange: (i) => r.choose(treks[i].id) }), movingIndicator(n.querySelector('[role=tablist]'), { item: '[role=tab]', preview: false })]);
  const copy = useRef(r.copy);
  copy.current = r.copy;
  const send = useMotion((n) => statusButton(n, () => copy.current()));
  const lines = useMotion((n) => [...n.querySelectorAll('.climb path.top')].map((p) => drawPath(p, { trigger: n, once: true })));
  return (
    <section className="offer" id="ask" aria-labelledby="offer-title">
      <h2 id="offer-title">Three walks, one at a time</h2>
      <div ref={tabs}>
        <div className="reel" role="tablist" aria-label="Walks">
          {treks.map((t) => (
            <button key={t.id} type="button" role="tab" id={`tab-${t.id}`} aria-controls={`walk-${t.id}`} aria-selected={t.id === 'manaslu'}>
              {t.name}
            </button>
          ))}
          <span data-marker="line" className="reel-line" />
        </div>
        <div ref={lines}>
          {treks.map((t) => (
            <article key={t.id} role="tabpanel" id={`walk-${t.id}`} aria-labelledby={`tab-${t.id}`} hidden={t.id !== 'manaslu'} className="walk">
              <p className="walk-line">{t.line}</p>
              <Climb trek={t} />
              <p className="walk-facts">
                {t.days} days from {t.start}. Highest point {metres(t.high)}, highest bed {metres(t.sleep)}. {euros(t.price)} each, with permits, food and beds.
              </p>
            </article>
          ))}
        </div>
      </div>
      <form className="slate" onSubmit={(e) => e.preventDefault()}>
        <label>
          <span>Month</span>
          <select value={r.month} onChange={(e) => r.setMonth(e.target.value)}>{r.chosen.months.map((m) => <option key={m}>{m}</option>)}</select>
        </label>
        <div className="people" role="group" aria-label="People">
          <span>People</span>
          <button type="button" aria-label="One fewer" onClick={() => r.setPeople(r.people - 1)} disabled={r.people === 1}><Minus size={18} trigger="parent" /></button>
          <output>{r.people}</output>
          <button type="button" aria-label="One more" onClick={() => r.setPeople(r.people + 1)} disabled={r.people === 8}><Plus size={18} trigger="parent" /></button>
        </div>
        <button className="ask" type="button" ref={send} data-busy="Copying" data-done="Copied, now paste it into an email" data-failed="Your browser blocked copying">
          <Copy size={20} trigger="parent" /> <span data-label>Copy the request</span>
        </button>
        <p className="slate-text" aria-live="polite">{r.text}</p>
      </form>
    </section>
  );
}

function Climb({ trek }) {
  const w = 1000;
  const y = (m) => 210 - ((m - 600) / 4600) * 200;
  const points = trek.profile.map((m, i) => `${((i / (trek.profile.length - 1)) * w).toFixed(0)} ${y(m).toFixed(0)}`);
  return (
    <svg className="climb" viewBox={`0 0 ${w} 220`} preserveAspectRatio="none" role="img" aria-label={`Height over ${trek.days} days: from ${metres(trek.profile[0])} to ${metres(trek.high)} and down to ${metres(trek.profile.at(-1))}`}>
      <path className="under" d={`M0 220L${points.join('L')}L${w} 220Z`} />
      <path className="top" d={`M${points.join('L')}`} />
    </svg>
  );
}

function App() {
  const scene = useMotion(film);
  const lead = useMotion((n) => revealText(n, { by: 'lines' }));
  const cut = useMotion(altimeter);
  const water = useMotion((n) => waterSurface(n, { horizon: 0.36, reflect: true, height: 0.01, speed: 0.6 }));
  const [away, setAway] = useState(false);
  useEffect(() => {
    let last = scrollY;
    const move = () => {
      setAway(scrollY > 200 && scrollY > last);
      last = scrollY;
    };
    addEventListener('scroll', move, { passive: true });
    return () => removeEventListener('scroll', move);
  }, []);
  return (
    <>
      <a className="skip" href="#ask">Skip to the walks</a>
      <header className="top" data-away={away || undefined}>
        <a className="name" href="#start">Bato</a>
        <a className="ticket" href="#ask">Ask for a place <ArrowRight size={18} trigger="parent" /></a>
      </header>
      <main>
        <section className="film" id="start" ref={scene} aria-labelledby="title">
          <div className="stage">
            <div className="f-sky" aria-hidden="true" />
            <div className="f-light" aria-hidden="true" />
            <Shot className="plane f-ranges" name="film-ranges" size={FILM} small={1300} eager />
            <h1 className="f-title" id="title">Nepal<span className="sr-only">, on foot, for eight people at most</span></h1>
            <Shot className="plane f-peak" name="film-peak" size={FILM} small={1300} eager />
            <div className="f-cloud" aria-hidden="true" />
            <Shot className="plane f-crest" name="film-crest" size={FILM} small={1300} eager />
            <div className="f-night" aria-hidden="true" />
            <div className="captions" data-over-image>
              <p className="line-one">A quarter to six. Nobody speaks.</p>
              <p className="line-two">Then the light finds the top.</p>
            </div>
          </div>
        </section>

        <section className="lead">
          <p ref={lead}>We walk three routes in Nepal, slowly, with eight guests and two guides, and we turn around when the mountain says so.</p>
        </section>

        <section className="cut" ref={cut} aria-labelledby="cut-title">
          <h2 id="cut-title">Scroll down to climb</h2>
          <div className="climbing">
          <div className="altimeter" aria-hidden="true">
            <p><b data-value>1400</b> m</p>
            <div className="scale"><span data-mark /></div>
          </div>
          <ol className="bands">
            {strata.map((s, i) => (
              <li key={s.name} className={`band band-${i}`}>
                <svg className="edge" viewBox="0 0 1200 60" preserveAspectRatio="none" aria-hidden="true"><path d={edges[i]} /></svg>
                <h3>{s.name}</h3>
                <p><span className="band-at">{metres(s.at)}</span> {s.text}</p>
              </li>
            ))}
          </ol>
          </div>
        </section>

        <section className="credits" aria-labelledby="credits-title">
          <h2 id="credits-title">With</h2>
          <dl>
            <div><dt>Leading</dt><dd>a licensed guide who grew up on the route</dd></div>
            <div><dt>Walking last</dt><dd>a second guide with oxygen and first aid</dd></div>
            <div><dt>Pace</dt><dd>no more than 500 metres higher a night above 3,000</dd></div>
            <div><dt>Turning back</dt><dd>decided by the guide, never by a vote</dd></div>
            <div><dt>Food</dt><dd>rice and lentils, twice a day, as much as you like</dd></div>
          </dl>
        </section>

        <figure className="still">
          <div ref={water}><Shot name="film-summit" size={[2200, 1240]} small={1100} alt="The summit in the last blue light, mirrored in still water." /></div>
        </figure>

        <Offer />
      </main>
      <footer className="under">
        <p>Walk slowly</p>
        <nav aria-label="Footer"><a href="#start">Start</a><a href="#cut-title">Climb</a><a href="#ask">Walks</a><a href="../">The other two sites</a></nav>
        <small>Bato is an invented company. This page is an Unframe example, seed 151. The mountains are rendered.</small>
      </footer>
    </>
  );
}
const jag = (seed) => {
  let d = 'M0 60';
  for (let i = 0; i <= 40; i++) d += `L${i * 30} ${(60 - Math.abs(Math.sin(i * 12.9898 + seed * 78.233) * 43758.5453 % 1) * 30 - Math.abs(Math.sin(i * 0.31 + seed)) * 26).toFixed(1)}`;
  return `${d}L1200 60Z`;
};
const edges = strata.map((_, i) => jag(i + 1));

// The word fills the screen, so it must not change its shape after it appeared. Slow connections get the fallback font after 0.8 s.
const fonts = Promise.all(['400 1em "Bodoni Moda Variable"', 'italic 400 1em "Bodoni Moda Variable"', '400 1em "Jost Variable"'].map((f) => document.fonts.load(f)));
Promise.race([fonts, new Promise((r) => setTimeout(r, 800))]).catch(() => {}).then(() => createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>));
