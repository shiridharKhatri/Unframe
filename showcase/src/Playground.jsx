import { useEffect, useRef, useState } from 'react';
import { brushReveal, clipReveal, pixelResolve, sliceReveal, tilt } from '@motion/image.js';
import { reorderList, statusButton } from '@motion/micro.js';
import { reducedMotion } from '@motion/core.js';
import { drawPath } from '@motion/scroll.js';
import { revealText, scrambleText } from '@motion/text.js';
import { Grip, Printer, RotateCw } from 'kubai-icons-react/line';
import Copy from './Copy.jsx';
import { personalities } from './engine.js';

const picture = (name) => <span className="stage-pic"><img src={`./images/${name}.webp`} alt="" /></span>;
const words = <p className="stage-words">Bread before anyone is up</p>;

/** `run` is exactly what `code` shows. Returns something with destroy(). */
const EFFECTS = [
  { id: 'lines', name: 'Lines rise', file: 'text.js', code: "revealText('.title', { by: 'lines' })", body: words, run: (n) => revealText(n.querySelector('p'), { by: 'lines' }) },
  { id: 'letters', name: 'Letters gather', file: 'text.js', code: "revealText('.title', { by: 'chars' })", body: words, run: (n) => revealText(n.querySelector('p'), { by: 'chars' }) },
  { id: 'decode', name: 'Decode', file: 'text.js', code: "scrambleText('.departure')", body: <p className="stage-words">Platform 14, 06:42</p>, run: (n) => scrambleText(n.querySelector('p')) },
  { id: 'clip', name: 'Opening frame', file: 'image.js', code: "clipReveal('.photo', { from: 'left' })", body: picture('arches-700'), run: (n) => clipReveal(n.querySelector('.stage-pic'), { from: 'left' }) },
  { id: 'slices', name: 'Slices', file: 'image.js', code: "sliceReveal('.photo img', { slices: 6 })", body: picture('citrus-1400'), run: (n) => sliceReveal(n.querySelector('img'), { slices: 6 }) },
  { id: 'pixels', name: 'Coarse to fine', file: 'image.js', code: "pixelResolve('.photo img')", body: picture('three-pears-700'), run: (n) => pixelResolve(n.querySelector('img')) },
  { id: 'path', name: 'Line drawing', file: 'scroll.js', code: "drawPath('svg path', { once: true })", body: <svg className="stage-line" viewBox="0 0 400 200" aria-hidden="true"><path d="M10 170 L70 95 L98 122 L168 22 L206 88 L238 58 L300 140 L332 112 L390 170" /><path d="M10 186 H390" /></svg>, run: (n) => drawPath(n.querySelectorAll('path'), { once: true, duration: 1400 }) },
  { id: 'brush', name: 'Wipe to uncover', file: 'image.js', hint: 'Draw on the picture.', code: "brushReveal('.photo', { cover: 'morning.webp' })", body: picture('blue-vessels-950'), run: (n) => brushReveal(n.querySelector('.stage-pic'), { cover: './images/stair-and-shadow-700.webp' }) },
  { id: 'tilt', name: 'Tilt', file: 'image.js', hint: 'Move a pointer over the picture. Touch screens leave it flat.', code: "tilt('.photo', { max: 10 })", body: picture('folded-paper-950'), run: (n) => tilt(n.querySelector('.stage-pic'), { max: 10 }) },
  { id: 'status', name: 'Honest button', file: 'micro.js', hint: 'Press it. It waits for the work, then says how it went.', code: "statusButton('button', () => save(form))", body: <button type="button" className="stage-button" data-busy="Printing" data-done="Printed"><Printer size={28} trigger="parent" aria-hidden="true" /><span data-label="">Print the menu</span></button>, run: (n) => statusButton(n.querySelector('button'), () => new Promise((r) => setTimeout(r, 1300))) },
  { id: 'order', name: 'Drag to reorder', file: 'micro.js', hint: 'Drag a handle, or focus one, press Space and use the arrow keys.', code: "reorderList('ol', { onChange: saveOrder })", body: <ol className="stage-list">{['Feed the starter', 'Shape the loaves', 'Heat the oven', 'Open the door'].map((t) => <li key={t} data-name={t}><button type="button" data-handle="" aria-label={`Move ${t}`}><Grip size={22} trigger="parent" /></button>{t}</li>)}</ol>, run: (n) => reorderList(n.querySelector('ol')) },
];

export default function Playground() {
  const [effect, setEffect] = useState(EFFECTS[0]);
  const [mood, setMood] = useState(personalities.find((p) => p.id === 'cinematic') ?? personalities[0]);
  const [round, setRound] = useState(0);
  const m = mood.tokens;
  return (
    <section className="playground" id="playground" aria-labelledby="playground-title">
      <h2 id="playground-title">Motion with a temperament</h2>
      <p className="lede">Pick an effect, then a personality. The effect stays the same; timing, weight and rhythm change.</p>
      <div className="bench">
        <div className="effects" role="group" aria-label="Effect">
          {EFFECTS.map((e) => (
            <button key={e.id} type="button" aria-pressed={e === effect} onClick={() => (setEffect(e), setRound((r) => r + 1))}>{e.name}</button>
          ))}
        </div>
        <div className="stage-wrap">
          <Stage key={`${effect.id}-${mood.id}-${round}`} effect={effect} mood={mood} />
          <div className="stage-foot">
            <button type="button" onClick={() => setRound((r) => r + 1)}><RotateCw size={24} trigger="parent" aria-hidden="true" /> Play again</button>
            <p>{effect.hint ?? mood.description}</p>
          </div>
        </div>
        <div className="moods">
          <label htmlFor="mood">Personality</label>
          <select id="mood" value={mood.id} onChange={(e) => (setMood(personalities.find((p) => p.id === e.target.value)), setRound((r) => r + 1))}>
            {personalities.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <Curve ease={m.easeOut} />
          <p>{m.duration[0]} to {m.duration[1]} ms, {m.stagger} ms apart</p>
        </div>
      </div>
      <Copy name="Code for this effect" text={`import { ${effect.code.split('(')[0]} } from './motion/${effect.file}';\n\nconst effect = ${effect.code};\n// later: effect.destroy();`} />
    </section>
  );
}

function Stage({ effect, mood }) {
  const ref = useRef(null);
  const m = mood.tokens;
  useEffect(() => {
    const made = effect.run(ref.current);
    return () => made?.destroy();
  }, [effect]);
  const still = typeof window !== 'undefined' && reducedMotion();
  return (
    <div className="stage" ref={ref} style={{ '--ease-enter': m.easeOut, '--ease-move': m.ease, '--time-base': `${m.duration[0]}ms`, '--time-slow': `${m.duration[1]}ms`, '--stagger': `${m.stagger}ms` }}>
      {effect.body}
      {still && <p className="stage-still">Your system asks for less motion, so effects show their end state.</p>}
    </div>
  );
}

/** The easing as a curve, sampled by the browser itself. */
function Curve({ ease }) {
  const ref = useRef(null);
  useEffect(() => {
    const probe = document.createElement('i').animate([{ opacity: 0 }, { opacity: 1 }], { duration: 1000, easing: ease });
    probe.pause();
    const points = Array.from({ length: 61 }, (_, i) => {
      probe.currentTime = (i / 60) * 999.9;
      return `${(4 + (i / 60) * 112).toFixed(1)} ${(76 - probe.effect.getComputedTiming().progress * 56).toFixed(1)}`;
    });
    probe.cancel();
    ref.current.setAttribute('d', `M${points.join('L')}`);
  }, [ease]);
  return <svg className="curve" viewBox="0 0 120 90" role="img" aria-label="Easing curve"><path ref={ref} /></svg>;
}
