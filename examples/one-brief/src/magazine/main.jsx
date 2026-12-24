import { StrictMode, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/marcellus';
import '@fontsource-variable/karla';
import '@fontsource-variable/karla/wght-italic.css';
import { ArrowUp, Check, Copy, Minus, Plus } from 'kubai-icons-react/line';
import { createScope, trackProgress } from '@motion/core.js';
import { statusButton } from '@motion/micro.js';
import { maskedParallax } from '@motion/parallax.js';
import { useMotion } from '@motion/react.js';
import { scrollHighlight } from '@motion/text.js';
import Shot from '../Shot.jsx';
import { euros, metres, treks } from '../content.js';
import { useRequest } from '../useRequest.js';
import './styles.css';

const chapters = [
  ['claim', 'The claim'],
  ['reasons', 'Three reasons'],
  ['objection', 'The objection'],
  ['answer', 'The answer'],
  ['routes', 'Three routes'],
];

/** The bar fills with the chapter being read, and names it for assistive technology. */
function chapterBar(nav) {
  const scope = createScope();
  const links = [...nav.querySelectorAll('a[data-for]')];
  for (const link of links) {
    const fill = link.querySelector('i');
    scope.style(fill, { transform: 'scaleX(0)' });
    scope.add(
      trackProgress(document.getElementById(link.dataset.for), (p) => {
        fill.style.transform = `scaleX(${p.toFixed(4)})`;
        if (p > 0 && p < 1) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      }, { range: 'read' }),
    );
  }
  return scope;
}

const Plate = ({ children, className = '', ...picture }) => {
  const frame = useMotion((n) => maskedParallax(n, { travel: 0.12 }));
  return (
    <figure className={`plate ${className}`}>
      <div className="window" ref={frame}><Shot {...picture} /></div>
      <figcaption>{children}</figcaption>
    </figure>
  );
};

/** Text with a note beside it. On a narrow screen the note follows its paragraph. */
const Noted = ({ note, children }) => (
  <div className="noted">
    <p>{children}</p>
    <aside>{note}</aside>
  </div>
);

function Coupon() {
  const r = useRequest('langtang');
  const copy = useRef(r.copy);
  copy.current = r.copy;
  const send = useMotion((n) => statusButton(n, () => copy.current()));
  return (
    <form className="coupon" id="coupon" onSubmit={(e) => e.preventDefault()} aria-labelledby="coupon-title">
      <h3 id="coupon-title">Fill in, copy, send</h3>
      <fieldset>
        <legend>I would like to walk</legend>
        {treks.map((t) => (
          <label key={t.id} className="tick">
            <input type="radio" name="trek" value={t.id} checked={r.trek === t.id} onChange={() => r.choose(t.id)} />
            <span className="box" aria-hidden="true">{r.trek === t.id && <Check size={20} trigger="mount" />}</span>
            <span>{t.name}, {t.days} days</span>
          </label>
        ))}
      </fieldset>
      <fieldset>
        <legend>in</legend>
        {r.chosen.months.map((m) => (
          <label key={m} className="tick">
            <input type="radio" name="month" value={m} checked={r.month === m} onChange={() => r.setMonth(m)} />
            <span className="box" aria-hidden="true">{r.month === m && <Check size={20} trigger="mount" />}</span>
            <span>{m}</span>
          </label>
        ))}
      </fieldset>
      <div className="count" role="group" aria-label="People">
        <span>and we are</span>
        <button type="button" aria-label="One fewer" onClick={() => r.setPeople(r.people - 1)} disabled={r.people === 1}><Minus size={18} trigger="parent" /></button>
        <output>{r.people}</output>
        <button type="button" aria-label="One more" onClick={() => r.setPeople(r.people + 1)} disabled={r.people === 8}><Plus size={18} trigger="parent" /></button>
      </div>
      <p className="reads" aria-live="polite">{r.text}</p>
      <button className="copy" type="button" ref={send} data-busy="Copying" data-done="Copied" data-failed="Your browser blocked copying">
        <Copy size={20} trigger="parent" /> <span data-label>Copy this letter</span>
      </button>
    </form>
  );
}

function App() {
  const bar = useMotion(chapterBar);
  const claim = useMotion((n) => scrollHighlight(n, { muted: 'var(--faint)', ink: 'var(--ink)' }));
  const cover = useMotion((n) => maskedParallax(n, { travel: 0.1 }));
  return (
    <>
      <a className="skip" href="#claim">Skip to the article</a>
      <header className="masthead" id="cover">
        <p className="paper">Bato</p>
        <p className="issue">Walking in Nepal, for eight people at most</p>
        <h1>Nepal is best seen at four kilometres an hour</h1>
        <div className="cover-picture" ref={cover}><Shot name="plate-cover" size={[2600, 1600]} small={1300} alt="Prayer flags strung across a view of a snow mountain and dark forest hills." eager /></div>
      </header>

      <nav className="chapters" ref={bar} aria-label="Chapters">
        {chapters.map(([id, label]) => (
          <a key={id} href={`#${id}`} data-for={id}><span>{label}</span><i aria-hidden="true" /></a>
        ))}
      </nav>

      <main>
        <section id="claim" className="claim" aria-label="The claim">
          <p ref={claim}>There is an airstrip near most of the views in Nepal. You can fly in, take the picture and be back for lunch. We think you should walk, and that you should do it slowly enough to be overtaken by a grandmother with a basket of firewood.</p>
        </section>

        <section id="reasons" aria-labelledby="reasons-title">
          <h2 id="reasons-title">Three reasons to go slowly</h2>
          <article className="reason reason-air">
            <h3>Your blood needs the time</h3>
            <Noted note="This is a common rule of thumb. It isn’t medical advice, and your doctor should know where you are going.">Above three thousand metres we sleep no more than about five hundred metres higher each night, and we rest a full day when the ground gets steep. People who rush get headaches. Some get much worse.</Noted>
            <Plate name="plate-walkers" size={[2000, 1300]} small={1000} sizes="(max-width: 60rem) 100vw, 62vw" alt="Three walkers with large rucksacks looking over a forested valley.">Second morning, before the sun gets into the valley.</Plate>
          </article>
          <article className="reason reason-forest">
            <Plate name="plate-forest" size={[2200, 1300]} small={1100} alt="Ridge after ridge of forest fading into haze.">Fir, then birch, then nothing.</Plate>
            <h3>The country changes while you walk</h3>
            <Noted note="Five kinds of forest on the Langtang walk alone, if you count bamboo.">In one week the path goes from banana trees to ice. From a helicopter that’s a colour change. On foot it is a different smell each morning, and a different soup each night.</Noted>
          </article>
          <article className="reason reason-ice">
            <Plate name="plate-ice" size={[1500, 1900]} small={750} sizes="(max-width: 60rem) 100vw, 38vw" alt="A wall of ice and rock, very close.">You hear it before you see it.</Plate>
            <div>
              <h3>Somebody pours you tea</h3>
              <Noted note="We pay the lodge directly and in cash, the same evening.">Walkers sleep in houses with a kitchen and a family in them. The stove is lit at five. By the third night you know whose children are whose.</Noted>
            </div>
          </article>
        </section>

        <section id="objection" className="objection" aria-labelledby="objection-title">
          <h2 id="objection-title">“But I only have a week.”</h2>
          <p>Fair. Flights, a night in the city and a spare day for bad weather already take four. Anybody who sells you a high pass in the three that are left is selling you a headache.</p>
        </section>

        <section id="answer" className="answer" aria-labelledby="answer-title">
          <h2 id="answer-title">Then walk one ridge, and walk it properly</h2>
          <Noted note={`${metres(4500)} is the viewpoint. The highest bed is at ${metres(3580)}.`}>Mardi Himal takes five days from the road and back. You start among rice fields and on the fourth morning you are standing under the fishtail mountain. It’s short, and it isn’t a compromise.</Noted>
          <Plate className="tall" name="plate-flags" size={[1600, 2000]} small={800} sizes="(max-width: 60rem) 100vw, 45vw" alt="Prayer flags close to the camera, a snow mountain behind them.">The end of the ridge. Everybody goes quiet here.</Plate>
        </section>

        <section id="routes" className="routes" aria-labelledby="routes-title">
          <h2 id="routes-title">Three routes we know well</h2>
          <div className="table">
            <table>
              <thead><tr><th scope="col">Walk</th><th scope="col">Days</th><th scope="col">Highest point</th><th scope="col">Months</th><th scope="col">Each</th></tr></thead>
              <tbody>
                {treks.map((t) => (
                  <tr key={t.id}>
                    <th scope="row">{t.name}<span>{t.line}</span></th>
                    <td data-label="Days">{t.days}</td>
                    <td data-label="Highest point">{metres(t.high)}</td>
                    <td data-label="Months">{t.months.join(', ')}</td>
                    <td data-label="Each">{euros(t.price)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Coupon />
        </section>
      </main>

      <footer className="closing">
        <div className="closing-picture" aria-hidden="true"><Shot name="plate-forest" size={[2200, 1300]} small={1100} /></div>
        <div className="closing-text">
          <p className="last">Leave your watch at the hotel.</p>
          <nav aria-label="Footer"><a href="#cover"><ArrowUp size={18} trigger="parent" /> Back to the cover</a><a href="../">The other two sites</a></nav>
          <small>Bato is an invented company. This page is an Unframe example, seed 18. The pictures are rendered.</small>
        </div>
      </footer>
    </>
  );
}

createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>);
