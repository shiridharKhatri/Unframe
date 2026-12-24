import { useCallback, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { clipReveal, compare, hoverPreview } from '@motion/image.js';
import { contextCursor, copyButton, movingIndicator } from '@motion/micro.js';
import { driftLines, maskedParallax, scrollParallax } from '@motion/parallax.js';
import { directional, sharedElement } from '@motion/transitions.js';
import { useMotion } from '@motion/react.js';
import { Copy, Sun, Sunset } from 'kubai-icons-react';
import Picture from './Picture.jsx';
import Viewer from './Viewer.jsx';
import { plates, small, src } from './plates.js';

const vessels = { id: 'blue-vessels', size: [1900, 1500], alt: 'A tall blue bottle, a speckled round pot, a pale blue vase with a sprig, and a small rust-red bowl against a pink ground.' };
const pictureOf = (id) => document.querySelector(`[data-plate="${id}"] img`);

export default function App() {
  const [open, setOpen] = useState(null);
  const [here, setHere] = useState(null);
  const busy = useRef(false);

  // The rail knows which plate is in the middle of the screen.
  useEffect(() => {
    const seen = new IntersectionObserver((list) => list.forEach((e) => (e.isIntersecting ? setHere(e.target.id) : setHere((h) => (h === e.target.id ? null : h)))), { rootMargin: '-50% 0px -50% 0px' });
    document.querySelectorAll('.plate').forEach((n) => seen.observe(n));
    return () => seen.disconnect();
  }, []);

  const once = async (work) => {
    if (busy.current) return;
    busy.current = true;
    try {
      await work();
    } finally {
      busy.current = false;
    }
  };
  const show = (i) => once(() => sharedElement(pictureOf(plates[i].id), () => flushSync(() => setOpen(i)), { to: () => document.querySelector('[data-viewer-picture]') }));
  const close = () => {
    const { id } = plates[open];
    once(async () => {
      pictureOf(id)?.scrollIntoView({ block: 'center', behavior: 'instant' });
      await sharedElement(document.querySelector('[data-viewer-picture]'), () => flushSync(() => setOpen(null)), { to: () => pictureOf(id) });
      document.querySelector(`[data-plate="${id}"]`)?.focus({ preventScroll: true });
    });
  };
  const turn = (d) => once(() => directional(() => flushSync(() => setOpen((i) => (i + d + plates.length) % plates.length)), { direction: d }));

  const page = useMotion((node) => contextCursor(node));
  const rail = useMotion((node) => movingIndicator(node, { axis: matchMedia('(max-width: 48rem)').matches ? 'x' : 'y' }));
  const title = useMotion((node) => driftLines(node.querySelectorAll('span'), { distance: 130, trigger: node.closest('.opening') }));
  const cover = useMotion((node) => scrollParallax(node, { speed: -0.22, range: 'cover' }));
  const list = useMotion((node) => hoverPreview(node, { width: 250, ratio: 4 / 5 }));
  const seam = useMotion((node) => compare(node));
  const address = useMotion((node) => copyButton(node, { text: 'studio@odaferrin.example' }));

  return (
    <div className="page" ref={page}>
      <a className="skip" href="#plates">Skip to the plates</a>
      <header className="rail">
        <a className="rail-name" href="#top">Oda Ferrin</a>
        <nav aria-label="Plates" ref={rail}>
          <i data-marker="" />
          {plates.map((p, i) => (
            <a key={p.id} href={`#${p.id}`} aria-label={`Plate ${i + 1}, ${p.name}`} aria-current={here === p.id ? 'true' : undefined}>
              {i + 1}
            </a>
          ))}
        </nav>
        <a className="rail-about" href="#about">About</a>
      </header>

      <main>
        <section className="opening" id="top" aria-labelledby="title">
          <p className="phone-name">Oda Ferrin</p>
          <h1 id="title" ref={title}>
            <span className="behind">Things that</span> <span className="infront">hold still</span>
          </h1>
          <div className="opening-cover" ref={cover}>
            <Picture plate={{ ...vessels }} sizes="(max-width: 48rem) 92vw, 58vw" eager fetchPriority="high" />
          </div>
          <p className="opening-note">Fruit, paper, glass, bread and a few small buildings, each photographed on one table in the hour when the light is worth it.</p>
        </section>

        <div id="plates" className="plates">
          {plates.map((p, i) => (
            <Plate key={p.id} plate={p} number={i + 1} onOpen={() => show(i)} />
          ))}
        </div>

        <section className="light" aria-labelledby="light-title">
          <div className="light-text">
            <h2 id="light-title">Nothing moved except the sun</h2>
            <p>The same table at half past nine and again at six in the evening. Pull the seam across to see what the light did.</p>
          </div>
          <div className="seam" ref={seam}>
            <Picture plate={{ ...vessels, id: 'blue-vessels-late', alt: 'The same vessels in low orange evening light, with long shadows.' }} sizes="(max-width: 48rem) 100vw, 90vw" />
            <div className="seam-top" data-top="">
              <Picture plate={vessels} sizes="(max-width: 48rem) 100vw, 90vw" />
            </div>
            <span className="seam-line" aria-hidden="true" />
            <input type="range" min="0" max="100" defaultValue="52" aria-label="Morning light on the left, evening light on the right" />
          </div>
          <div className="light-ends" aria-hidden="true">
            <span><Sun size={26} /> Half past nine</span>
            <span>Six o'clock <Sunset size={26} /></span>
          </div>
        </section>

        <section className="index" aria-labelledby="index-title">
          <h2 id="index-title">All seven, by name</h2>
          <ul ref={list}>
            {plates.map((p, i) => (
              <li key={p.id}>
                <button type="button" data-preview={src(p.id, small(p))} onClick={() => show(i)}>
                  <span className="index-name">{p.name}</span>
                  <span>{p.kind}</span>
                  <span className="index-light">{p.light}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section className="about" id="about" aria-labelledby="about-title">
          <h2 id="about-title">I arrange, then I wait</h2>
          <div>
            <p>I work on one table, by one window, with whatever is in the house. Most days nothing happens. I move a cup two centimetres and go and do the washing up.</p>
            <p>I take commissions for books, menus and small museums, and I print to order on cotton paper up to a metre wide.</p>
            <button type="button" ref={address}>
              <Copy size={24} trigger="parent" /> <span data-label="">studio@odaferrin.example</span>
            </button>
          </div>
        </section>
      </main>

      <footer className="colophon">
        <p>Set in Young Serif and Figtree. Oda Ferrin is an invented photographer, and these are not photographs: every object was modelled and lit in Blender for this page, which is an example made with Unframe.</p>
        <a href="#top">Back to the table</a>
      </footer>

      {open !== null && <Viewer plate={plates[open]} number={open + 1} total={plates.length} onClose={close} onTurn={turn} />}
    </div>
  );
}

function Plate({ plate, number, onOpen }) {
  const frame = useMotion((node) => [clipReveal(node, { from: number % 2 ? 'left' : 'bottom', settle: 1 }), maskedParallax(node, { travel: 0.09 })]);
  return (
    <figure className="plate" id={plate.id} data-n={number}>
      <button type="button" data-plate={plate.id} data-cursor="Open" onClick={onOpen} aria-label={`Open plate ${number}, ${plate.name}`} style={{ aspectRatio: plate.size.join(' / ') }}>
        <span className="plate-frame" ref={frame}>
          <Picture plate={plate} sizes="(max-width: 48rem) 92vw, 55vw" />
        </span>
      </button>
      <figcaption>
        <span className="plate-name">{plate.name}</span>
        <span className="plate-note">{plate.note}</span>
      </figcaption>
    </figure>
  );
}
