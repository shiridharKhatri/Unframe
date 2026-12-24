import { useId, useState } from 'react';
import { copyButton } from '@motion/micro.js';
import { useMotion } from '@motion/react.js';
import { Copy } from 'kubai-icons-react';
import { departures } from './data.js';

/** There is no server behind this example, so the form writes a letter instead of pretending to send one. */
export default function Letter() {
  const [form, setForm] = useState({ name: '', date: departures[1], people: 2, walked: 'some' });
  const id = useId();
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));
  const walked = { none: 'We have not walked at this height before.', some: 'We have walked for several days in a row, but not this high.', high: 'We have slept above 4,000 metres before.' }[form.walked];
  const people = Math.min(8, Math.max(1, Number(form.people) || 1));
  const letter = `Hello Kharka Walks,\n\nWe would like to join the walk around Manaslu that starts on ${form.date}. There ${people === 1 ? 'is one of us' : `are ${people} of us`}. ${people === 1 ? walked.replace(/^We have/, 'I have') : walked}\n\nCould you tell us whether there is room, and what we should do first?\n\n${form.name.trim() || 'Your name'}`;
  const copy = useMotion((node) => copyButton(node, { text: () => node.dataset.letter }));

  return (
    <section className="letter" id="write" aria-labelledby="letter-title">
      <div className="letter-form">
        <h2 id="letter-title">Write to us</h2>
        <p>Eight people at most. Answer four questions and the letter writes itself.</p>
        <form onSubmit={(e) => e.preventDefault()}>
          <label htmlFor={`${id}n`}>Your name</label>
          <input id={`${id}n`} autoComplete="name" value={form.name} onChange={set('name')} />
          <label htmlFor={`${id}d`}>Start</label>
          <select id={`${id}d`} value={form.date} onChange={set('date')}>
            {departures.map((d) => (
              <option key={d}>{d}</option>
            ))}
          </select>
          <label htmlFor={`${id}p`}>People, up to eight</label>
          <input id={`${id}p`} type="number" inputMode="numeric" min="1" max="8" value={form.people} onChange={set('people')} />
          <label htmlFor={`${id}w`}>Walking so far</label>
          <select id={`${id}w`} value={form.walked} onChange={set('walked')}>
            <option value="none">Never at height</option>
            <option value="some">Several days in a row</option>
            <option value="high">Slept above 4,000 m</option>
          </select>
        </form>
      </div>
      <div className="letter-sheet">
        <p>{letter}</p>
        <button type="button" ref={copy} data-letter={letter}>
          <Copy size={22} trigger="parent" /> <span data-label>Copy the letter</span>
        </button>
      </div>
    </section>
  );
}
