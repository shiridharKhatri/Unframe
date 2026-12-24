import { useCallback, useEffect, useRef, useState } from 'react';
import { maskedParallax } from '@motion/parallax.js';
import { expandFrame } from '@motion/scroll.js';
import { revealText } from '@motion/text.js';
import { useMotion } from '@motion/react.js';
import { Bed, Flag, Flashlight, Moon, Mountain, Sunrise } from 'kubai-icons-react';
import Letter from './Letter.jsx';
import Opening from './Opening.jsx';
import Pack from './Pack.jsx';
import Photo from './Photo.jsx';
import Route from './Route.jsx';
import { metres, passDay } from './data.js';

const icons = { Bed, Flag, Flashlight, Moon, Sunrise };

export default function App() {
  const [height, setHeight] = useState(4460);
  const [past, setPast] = useState(false);
  const page = useRef(null);
  const onHeight = useCallback((h) => setHeight(h), []);

  // The header reads the height of whatever part of the walk is on screen.
  useEffect(() => {
    const observer = new IntersectionObserver((entries) => entries.forEach((e) => e.isIntersecting && setHeight(Number(e.target.dataset.height))), { rootMargin: '-45% 0px -45% 0px' });
    page.current.querySelectorAll('[data-height]').forEach((n) => observer.observe(n));
    const caption = document.querySelector('.opening-foot .hours');
    const above = () => setPast(caption.getBoundingClientRect().top < 60);
    addEventListener('scroll', above, { passive: true });
    above();
    return () => {
      observer.disconnect();
      removeEventListener('scroll', above);
    };
  }, []);

  const statement = useMotion((node) => revealText(node, { by: 'lines' }));
  const face = useMotion((node) => maskedParallax(node, { travel: 0.12 }));
  const pass = useMotion((node) => expandFrame(node, { frame: '.pass-frame', inset: [14, 26] }));

  return (
    <div ref={page}>
      <a className="skip" href="#route">Skip to the route</a>
      <header className="bar" data-past={past || undefined}>
        <a className="bar-name" href="#top">
          <Mountain size={26} trigger="parent" /> Kharka Walks
        </a>
        <p className="bar-height" aria-hidden="true">{metres(height)}</p>
        <nav aria-label="Main">
          <a href="#route">Route</a>
          <a href="#pack">Bag</a>
          <a href="#write">Write</a>
        </nav>
      </header>

      <main>
        <Opening />

        <section className="statement" data-height="700">
          <p className="statement-text" ref={statement}>
            You start among banana trees and end up breathing half the air you are used to. In between is the only thing we sell: time to get there slowly.
          </p>
          <figure className="statement-view">
            <Photo name="view-valley" width={1800} small={900} height={1200} alt="A snow mountain above a dark, folded valley in morning light." sizes="(max-width: 48rem) 100vw, 62vw" />
          </figure>
          <dl className="facts">
            <div><dt>Days on foot</dt><dd>14</dd></div>
            <div><dt>Lowest night</dt><dd>700 m</dd></div>
            <div><dt>Highest point</dt><dd>5,106 m</dd></div>
            <div><dt>People at most</dt><dd>8</dd></div>
          </dl>
        </section>

        <Route onHeight={onHeight} />

        <section className="slow" data-height="3875" aria-labelledby="slow-title">
          <div className="slow-text">
            <h2 id="slow-title">The mountain does not care how fit you are</h2>
            <p>Above 3,000 metres we sleep no more than about 500 metres higher each night, and we stop a full day in Samagaon. Fit people are often the first to feel ill, because they walk too fast.</p>
            <p>If someone has a headache that does not go away, we wait. If it gets worse, we go down, at any hour, together. It has cost us the pass before, and it was the right thing to do.</p>
          </div>
          <figure className="slow-view" ref={face}>
            <Photo name="view-face" width={1500} small={750} height={1900} alt="The upper face: a rock tower above steep snow." sizes="(max-width: 48rem) 100vw, 45vw" />
          </figure>
        </section>

        <section className="pass" ref={pass} data-height="5106" aria-label="The Larkya La at sunset">
          <div className="pass-hold">
            <div className="pass-frame">
              <Photo name="view-pass" width={2200} small={1100} height={1240} alt="The summit above a sea of cloud, the last sun on its left edge." />
            </div>
            <p className="pass-line" data-over-image>Above the weather</p>
          </div>
        </section>

        <section className="passday" aria-labelledby="passday-title" data-height="5106">
          <h2 id="passday-title">Day eleven, hour by hour</h2>
          <ol>
            {passDay.map((d) => {
              const Icon = icons[d.icon];
              return (
                <li key={d.time}>
                  <time>{d.time}</time>
                  <Icon size={30} trigger="parent" />
                  <h3>{d.title}</h3>
                  <p>{d.text}</p>
                </li>
              );
            })}
          </ol>
        </section>

        <div className="walkers" data-height="3590">
          <Photo name="view-walkers" width={1500} small={750} height={1500} alt="Two walkers with full bags, seen from behind, looking up at the mountain." sizes="(max-width: 48rem) 100vw, 42vw" />
          <p>The area is restricted. You need a permit and a licensed guide, and the rules change, so we check them again for every group.</p>
        </div>

        <div data-height="1960">
          <Pack />
        </div>
        <div data-height="700">
          <Letter />
        </div>
      </main>

      <footer className="foot">
        <p className="foot-place">Where we are: {metres(height)}, at the road, with tired feet.</p>
        <p>Kharka Walks is an invented company. This page is an example made with Unframe. The mountains were modelled and rendered for it, and are not photographs of Manaslu.</p>
        <a href="#top">Back to half past three</a>
      </footer>
    </div>
  );
}
