import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowRight, Calendar, Heart, Search, Sparkles, Users, Wrench } from 'kubai-icons-react/line';
import { days, kinds, LIMIT, useLibrary } from '../useLibrary.js';
import './styles.css';

const label = { free: 'Available', out: 'Checked out', mine: 'Reserved' };

function App() {
  const lib = useLibrary();
  return (
    <>
      <header className="nav"><strong><Wrench size={20} /> Elm Street Tool Library</strong><nav><a href="#features">Features</a><a href="#tools">Tools</a><a className="pill" href="#tools">Get Started</a></nav></header>
      <main>
        <section className="hero">
          <span className="badge"><Sparkles size={16} /> Community powered</span>
          <h1>Borrow Tools. <span>Build Together.</span></h1>
          <p>The seamless way to discover, reserve and share the tools you need, all in one place.</p>
          <a className="button" href="#tools">Browse Tools <ArrowRight size={18} /></a>
        </section>
        <section className="features" id="features">
          {[[Search, 'Easy Discovery', 'Find the perfect tool for any project in seconds.'], [Calendar, 'Simple Reservations', 'Reserve your tools with just one click.'], [Users, 'Built for Community', 'Share more, buy less and connect with neighbours.']].map(([Icon, t, d]) => (
            <div className="card" key={t}><span className="tile"><Icon size={24} /></span><h2>{t}</h2><p>{d}</p></div>
          ))}
        </section>
        <section className="tools" id="tools">
          <h2>Explore Our Tools</h2>
          <p className="sub">Everything you need to bring your ideas to life.</p>
          <div className="filters">
            <input type="search" aria-label="Search tools" placeholder="Search tools..." value={lib.query} onChange={(e) => lib.setQuery(e.target.value)} />
            <div role="group" aria-label="Kind">{kinds.map((k) => <button key={k} type="button" aria-pressed={lib.kind === k} onClick={() => lib.setKind(k)}>{k}</button>)}</div>
            <label><input type="checkbox" checked={lib.freeOnly} onChange={(e) => lib.setFreeOnly(e.target.checked)} /> Only free tools</label>
          </div>
          <ul className="grid">
            {lib.found.map((t) => {
              const s = lib.status(t);
              return (
                <li className="card" key={t.id} data-tool={t.id} data-status={s}>
                  <span className="tile"><Wrench size={24} /></span>
                  <h3>{t.name}</h3>
                  <p>{t.note}</p>
                  <span className={`status ${s}`}>{label[s]}{s === 'out' && `, back ${t.out}`}</span>
                  <button type="button" className="button" disabled={s !== 'free'} onClick={() => lib.reserve(t)} aria-label={`Reserve ${t.name}`}>{s === 'free' ? 'Reserve Now' : label[s]}</button>
                </li>
              );
            })}
          </ul>
          {!lib.found.length && <p className="sub">No tools found. <button type="button" className="link" onClick={lib.clear}>Clear filters</button></p>}
        </section>
        <section className="mine card" aria-label="Your tools">
          <h2>Your Reservations</h2>
          <p className="sub">{lib.mine.length} of {LIMIT} reserved</p>
          <label>Pick up on <select value={lib.day} onChange={(e) => lib.setDay(e.target.value)}>{days.map((d) => <option key={d}>{d}</option>)}</select></label>
          <ul>{lib.mine.map((t) => <li key={t.id}>{t.name} <button type="button" className="link" onClick={() => lib.giveBack(t)} aria-label={`Return ${t.name}`}>Cancel</button></li>)}</ul>
          <p role="status">{lib.message}</p>
        </section>
      </main>
      <footer>Made with <Heart size={16} /> for the community</footer>
    </>
  );
}

createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>);
