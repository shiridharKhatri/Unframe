import { StrictMode, useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import '@fontsource/yatra-one/latin.css';
import '@fontsource/mukta/latin-400.css';
import '@fontsource/mukta/latin-600.css';
import { Search, Undo } from 'kubai-icons-react/line';
import { movingIndicator } from '@motion/micro.js';
import { useMotion } from '@motion/react.js';
import { flip, sharedElement } from '@motion/transitions.js';
import { days, kinds, LIMIT, useLibrary } from '../useLibrary.js';
import Drawing, { drawings } from './drawings.jsx';
import './styles.css';

function App() {
  const lib = useLibrary();
  const search = useRef(null);
  const wall = useRef(null);
  const kindBar = useMotion((n) => movingIndicator(n, { item: 'button' }));

  useEffect(() => {
    const key = (e) => {
      const typing = e.target.closest?.('input, select, textarea, [contenteditable]');
      if (e.key === '/' && !typing && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        search.current.focus();
      }
      if (e.key === 'Escape' && e.target === search.current) lib.setQuery('');
    };
    addEventListener('keydown', key);
    return () => removeEventListener('keydown', key);
  });

  // The tool itself travels from the wall to the bag, and back to its own outline.
  const travel = (tool, from, to, change) => {
    const start = document.querySelector(from(tool));
    sharedElement(start, () => flushSync(change), { to: () => document.querySelector(to(tool)) });
  };
  const onWall = (t) => `.wall [data-tool="${t.id}"] .drawing`;
  const inBag = (t) => `.bag [data-tool="${t.id}"] .drawing`;
  const take = (t) => (lib.full ? lib.reserve(t) : travel(t, onWall, inBag, () => lib.reserve(t)));
  const giveBack = (t) => travel(t, inBag, onWall, () => lib.giveBack(t));
  const filter = (change) => flip(() => [...wall.current.querySelectorAll('[data-key]')], () => flushSync(change));

  return (
    <>
      <a className="skip" href="#wall">Skip to the tools</a>
      <header className="head">
        <p className="name">Elm Street<br />Tool Library</p>
        <h1>Take one off the wall</h1>
        <p className="how">Three tools at a time, a week each. Pick them up at the back door on the day you choose.</p>
      </header>

      <main id="wall">
        <form className="find" role="search" onSubmit={(e) => e.preventDefault()}>
          <label className="search">
            <Search size={22} trigger="parent" />
            <input ref={search} type="search" aria-label="Search tools" placeholder="What are you fixing?" value={lib.query} onChange={(e) => filter(() => lib.setQuery(e.target.value))} />
          </label>
          <div className="kinds" role="group" aria-label="Kind" ref={kindBar}>
            {kinds.map((k) => <button key={k} type="button" aria-pressed={lib.kind === k} onClick={() => filter(() => lib.setKind(k))}>{k}</button>)}
            <span data-marker="line" className="kind-line" />
          </div>
          <label className="free"><input type="checkbox" checked={lib.freeOnly} onChange={(e) => filter(() => lib.setFreeOnly(e.target.checked))} /><span aria-hidden="true" /> Only free tools</label>
        </form>

        <ul className="wall" ref={wall}>
          {lib.found.map((t) => {
            const s = lib.status(t);
            return (
              <li key={t.id} data-key={t.id} data-tool={t.id} data-status={s} style={{ '--w': drawings[t.id].w }}>
                <button type="button" onClick={() => take(t)} disabled={s !== 'free'} aria-label={`Reserve ${t.name}`} aria-describedby={`note-${t.id}`}>
                  <Drawing id={t.id} ghost={s !== 'free'} />
                </button>
                <p id={`note-${t.id}`}><b>{t.name}</b> <span>{s === 'out' ? `Back on ${t.out}` : s === 'mine' ? 'In your bag' : t.note}</span></p>
              </li>
            );
          })}
          {!lib.found.length && <li className="none"><p>Nothing on the wall fits that. <button type="button" onClick={() => filter(lib.clear)}>Show every tool</button></p></li>}
        </ul>
      </main>

      <section className="bag" aria-label="Your tools">
        <div className="bag-day">
          <label>Pick up on <select value={lib.day} onChange={(e) => lib.setDay(e.target.value)}>{days.map((d) => <option key={d}>{d}</option>)}</select></label>
          <p role="status">{lib.message || 'Your bag is empty.'}</p>
        </div>
        <ul>
          {Array.from({ length: LIMIT }, (_, i) => {
            const t = lib.mine[i];
            return t ? (
              <li key={t.id} data-tool={t.id}><Drawing id={t.id} /><span>{t.name}</span><button type="button" onClick={() => giveBack(t)} aria-label={`Return ${t.name}`}><Undo size={20} trigger="parent" /></button></li>
            ) : <li key={`empty-${i}`} className="empty" aria-hidden="true" />;
          })}
        </ul>
        <p className="keys"><kbd>/</kbd> search <kbd>Esc</kbd> clear</p>
      </section>
      <footer><p>An invented library. This page follows Unframe seed 16. <a href="../before/">See the page it replaced</a></p></footer>
    </>
  );
}

// The wall is laid out by the widths of words, so the fonts come first. After 0.8 s the page starts without them.
const fonts = Promise.all(['400 1em "Yatra One"', '400 1em Mukta', '600 1em Mukta'].map((f) => document.fonts.load(f)));
Promise.race([fonts, new Promise((r) => setTimeout(r, 800))]).catch(() => {}).then(() => createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>));
