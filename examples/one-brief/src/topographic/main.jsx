import { StrictMode, useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/zilla-slab/400.css';
import '@fontsource/zilla-slab/400-italic.css';
import '@fontsource/zilla-slab/600.css';
import { Copy, Eraser, Minus, Plus } from 'kubai-icons-react/line';
import { clamp, createScope, lerp, reducedMotion, smallScreen, smoothstep, trackProgress } from '@motion/core.js';
import { brushReveal } from '@motion/image.js';
import { statusButton } from '@motion/micro.js';
import { useMotion } from '@motion/react.js';
import { textOnPath } from '@motion/text.js';
import { euros, metres, treks } from '../content.js';
import { useRequest } from '../useRequest.js';
import { contours, heightAt, levelsEvery, loadTerrain, relief } from './terrain.js';
import trail from './trail.json';
import './styles.css';

const INK = { thin: 'rgba(157, 190, 160, 0.36)', thick: 'rgba(190, 220, 192, 0.66)', traced: '#ddb149' };

// Where the map looks. `w` is how many map units fit across the free part of the screen.
const near = (i, w) => ({ x: trail.stops[i].x, y: trail.stops[i].y, w });
const places = [
  { id: 'sheet', view: { x: 500, y: 500, w: 1000 }, tab: 'Sheet' },
  { id: 'map', view: { x: 205, y: 362, w: 470 }, tab: 'Route' },
  { id: 'high-camp', view: near(4, 120), tab: metres(3580), stop: 4 },
  { id: 'road', view: near(0, 120), tab: metres(1770), stop: 0 },
  { id: 'viewpoint', view: near(5, 105), tab: metres(4500), stop: 5 },
];

const names = ['Kande', 'Australian Camp', 'Forest Camp', 'Low Camp', 'High Camp', 'Viewpoint'];

/**
 * One map behind five texts. Scrolling moves the camera in a straight line from place to place.
 * The line under the pointer lights up all the way around the mountain, and the slider does the same from the keyboard.
 */
function sheet(root, terrain, controls) {
  const scope = createScope();
  const canvas = root.querySelector('canvas');
  const svg = root.querySelector('.trail');
  const reading = root.querySelector('.reading');
  const sections = [...root.querySelectorAll('[data-place]')];
  const pen = canvas.getContext('2d');
  let every = [];
  let traced = null;
  let view = places[0].view;
  let size = { w: 1, h: 1, shift: 0 };
  let frame = 0;

  const draw = () => {
    frame = 0;
    const ratio = Math.min(2, devicePixelRatio || 1);
    const k = size.free / view.w; // screen px per map unit
    const left = size.shift + size.free / 2 - view.x * k;
    const top = size.middle - view.y * k;
    pen.setTransform(1, 0, 0, 1, 0, 0);
    pen.clearRect(0, 0, canvas.width, canvas.height);
    pen.setTransform(k * ratio, 0, 0, k * ratio, left * ratio, top * ratio);
    pen.lineJoin = pen.lineCap = 'round';
    for (const { path, thick } of every) {
      pen.strokeStyle = thick ? INK.thick : INK.thin;
      pen.lineWidth = (thick ? 1.5 : 1) / k;
      pen.stroke(path);
    }
    if (traced) {
      pen.strokeStyle = INK.traced;
      pen.lineWidth = 2.2 / k;
      pen.stroke(traced);
    }
    svg.setAttribute('viewBox', `${-left / k} ${-top / k} ${size.w / k} ${size.h / k}`);
    svg.style.setProperty('--px', 1 / k);
    svg.toggleAttribute('data-far', view.w > 620);
  };
  const ask = () => (frame ||= requestAnimationFrame(draw));
  scope.add(() => cancelAnimationFrame(frame));

  const look = () => {
    // full weight while a text is being read, a straight move between two texts
    const middle = innerHeight * 0.5;
    const at = sections.map((s) => s.getBoundingClientRect());
    let i = at.findLastIndex((r) => r.top <= middle);
    i = Math.max(0, i);
    const next = Math.min(i + 1, places.length - 1);
    const part = clamp((middle - at[i].top) / at[i].height);
    const t = reducedMotion() ? 0 : smoothstep(clamp((part - 0.55) / 0.45));
    const [a, b] = [places[i].view, places[next].view];
    // zoom is a ratio, so it is interpolated as one
    const w = a.w * (b.w / a.w) ** t;
    const q = Math.abs(a.w - b.w) < 1 ? t : (w - a.w) / (b.w - a.w);
    view = { x: lerp(a.x, b.x, q), y: lerp(a.y, b.y, q), w };
    ask();
  };

  const measure = () => {
    const box = canvas.parentElement.getBoundingClientRect();
    const ratio = Math.min(2, devicePixelRatio || 1);
    const phone = smallScreen();
    size = { w: box.width, h: box.height, shift: phone ? 0 : box.width * 0.36, free: phone ? box.width : box.width * 0.64, middle: phone ? box.height * 0.36 : box.height / 2 };
    canvas.width = box.width * ratio;
    canvas.height = box.height * ratio;
    look();
  };
  measure();
  const watch = new ResizeObserver(measure);
  watch.observe(canvas.parentElement);
  scope.add(() => watch.disconnect());
  scope.add(trackProgress(root, look, { range: 'cover' }));

  const trace = (h) => {
    traced = h === null ? null : contours(terrain, [h])[0];
    ask();
  };
  const move = (e) => {
    if (e.pointerType === 'touch') return;
    const r = canvas.getBoundingClientRect();
    const k = size.free / view.w;
    const h = heightAt(terrain, view.x + (e.clientX - r.left - size.shift - size.free / 2) / k, view.y + (e.clientY - r.top - size.middle) / k);
    const on = h !== null && !e.target.closest('.card, .tools, .tabs, .top');
    reading.hidden = !on;
    if (!on) return;
    reading.style.transform = `translate(${e.clientX - r.left}px, ${e.clientY - r.top}px)`;
    reading.textContent = metres(Math.round(h / 10) * 10);
    trace(h);
    controls.heard(Math.round(h / 10) * 10);
  };
  scope.on(root, 'pointermove', move);
  scope.on(root, 'pointerleave', () => (reading.hidden = true));

  return {
    interval(gap) {
      const levels = levelsEvery(gap);
      every = contours(terrain, levels).map((path, i) => ({ path, thick: levels[i] % (gap * 5) === 0 }));
      ask();
    },
    trace,
    destroy: scope.destroy,
  };
}

// The words follow a calmer line than the walkers do, and run uphill on the free side of the ridge.
const calm = (() => {
  const p = trail.path.slice(1).split('L').map((q) => q.split(' ').map(Number));
  const mean = (i, k) => p.slice(Math.max(0, i - 12), i + 13).reduce((n, q, _, a) => n + q[k] / a.length, 0);
  return `M${p.map((_, i) => `${mean(i, 0).toFixed(1)} ${mean(i, 1).toFixed(1)}`).reverse().join('L')}`;
})();

function Trail() {
  const words = useMotion((n) => textOnPath(n, { from: 42, to: 6, trigger: document.getElementById('map') }));
  return (
    <svg className="trail" aria-hidden="true" preserveAspectRatio="none">
      <path className="halo" d={trail.path} />
      <path className="walked" id="trail" d={trail.path} />
      <path id="calm" d={calm} style={{ stroke: 'none' }} />
      <text className="along" dy="-2.4em"><textPath href="#calm" ref={words}>2,730 metres up, along one ridge</textPath></text>
      {trail.stops.map((s, i) => (
        <g key={s.height} transform={`translate(${s.x} ${s.y})`} className={places.some((p) => p.stop === i) ? 'stop main' : 'stop'}>
          <circle />
          <text x="0" y="0" dx="1em" dy="0.35em">{names[i]}</text>
        </g>
      ))}
    </svg>
  );
}

const Card = ({ id, title, level = 2, children }) => {
  const Tag = `h${level}`;
  return (
    <section id={id} data-place className="place" aria-labelledby={`${id}-title`}>
      <div className="card"><Tag id={`${id}-title`}>{title}</Tag>{children}</div>
    </section>
  );
};

function MapStory({ terrain }) {
  const root = useRef(null);
  const map = useRef(null);
  const [gap, setGap] = useState(100);
  const [height, setHeight] = useState(3580);
  const [here, setHere] = useState(0);
  useEffect(() => {
    if (!terrain) return undefined;
    map.current = sheet(root.current, terrain, { heard: setHeight });
    map.current.trace(3580);
    return () => map.current.destroy();
  }, [terrain]);
  useEffect(() => {
    if (terrain) map.current?.interval(gap);
  }, [gap, terrain]);
  useEffect(() => {
    const seen = new IntersectionObserver((list) => list.forEach((e) => e.isIntersecting && setHere(places.findIndex((p) => p.id === e.target.id))), { rootMargin: '-50% 0px -49.5% 0px' });
    root.current.querySelectorAll('[data-place]').forEach((s) => seen.observe(s));
    return () => seen.disconnect();
  }, []);
  return (
    <div className="story" ref={root}>
      <div className="stage" role="img" aria-label="Contour map of an invented mountain, with the Mardi Himal walk drawn on its western ridge.">
        <canvas />
        <Trail />
        <p className="reading" hidden />
      </div>
      <div className="chrome">
        <nav className="tabs" aria-label="Places on the map">
          {places.map((p, i) => (
            <a key={p.id} href={`#${p.id}`} aria-current={here === i ? 'location' : undefined}>{p.tab}</a>
          ))}
        </nav>
        <form className="tools" onSubmit={(e) => e.preventDefault()}>
          <label>
            A line every
            <select value={gap} onChange={(e) => setGap(Number(e.target.value))}>{[50, 100, 250].map((g) => <option key={g} value={g}>{g} m</option>)}</select>
          </label>
          <label className="trace">
            <span>Trace <b>{metres(height)}</b></span>
            <input
              type="range" min="1500" max="6900" step="10" value={height} aria-valuetext={metres(height)}
              onChange={(e) => {
                setHeight(Number(e.target.value));
                map.current?.trace(Number(e.target.value));
              }}
            />
          </label>
        </form>
      </div>
      <div className="texts">
        <Card id="sheet" title="Nepal, read from the lines" level={1}>
          <p>Where the lines crowd together, you will be out of breath. Move over the map to follow one height around the mountain.</p>
        </Card>
        <Card id="map" title="Five days on one ridge">
          <p>Mardi Himal starts at a road and ends at a viewpoint. In between there is a single ridge, and you stay on top of it nearly all the way.</p>
          <p>We tell it from the best evening backwards.</p>
        </Card>
        <Card id="high-camp" title="High Camp, the third night">
          <p>{metres(3580)}. A row of blue roofs on bare ground. The cloud lies below you, and at some point somebody opens the kitchen door and says “now”, and everybody runs outside.</p>
          <p>Bed at eight. The alarm is set for four.</p>
        </Card>
        <Card id="road" title="Kande, the first morning">
          <p>{metres(1770)}. The bus stops by a tea shop. The steps start behind it, among rice fields and barking dogs, and you’ll think the rucksack is far too heavy. It is.</p>
        </Card>
        <Card id="viewpoint" title="The viewpoint, day four">
          <p>{metres(4500)}. Nine hundred metres higher than your bed, most of them in the dark. The ridge simply stops, and the fishtail mountain stands on the other side of the gap.</p>
          <p>Down to Low Camp for lunch.</p>
        </Card>
      </div>
    </div>
  );
}

/** The drawing on top, the ground beneath. Both come from the same numbers. */
function Rubbing({ terrain }) {
  const box = useRef(null);
  const brush = useRef(null);
  const [gone, setGone] = useState(false);
  useEffect(() => {
    if (!terrain) return undefined;
    const crop = { x: 60, y: 130, w: 880, h: 495 };
    const ground = relief(terrain, crop, 960, 540);
    box.current.querySelector('.ground').replaceChildren(ground);
    const cover = Object.assign(document.createElement('canvas'), { width: 1920, height: 1080 });
    const pen = cover.getContext('2d');
    pen.fillStyle = '#112414';
    pen.fillRect(0, 0, 1920, 1080);
    const k = 1920 / crop.w;
    pen.setTransform(k, 0, 0, k, -crop.x * k, -crop.y * k);
    const levels = levelsEvery(100);
    contours(terrain, levels).forEach((path, i) => {
      const thick = levels[i] % 500 === 0;
      pen.strokeStyle = thick ? INK.thick : INK.thin;
      pen.lineWidth = (thick ? 2.6 : 1.7) / k;
      pen.stroke(path);
    });
    brush.current = brushReveal(box.current.querySelector('.paper'), { cover: cover.toDataURL('image/webp', 0.9), radius: 64, onReveal: () => setGone(true) });
    return () => brush.current.destroy();
  }, [terrain]);
  return (
    <section className="rubbing" aria-labelledby="rubbing-title" ref={box}>
      <div className="paper"><div className="ground" role="img" aria-label="The same mountain as a shaded relief, lit from the north west." /></div>
      <div className="rubbing-text">
        <h2 id="rubbing-title">Rub the lines away</h2>
        <p>Lines are a promise about the shape of the ground. Drag over the drawing to see whether it is kept.</p>
        <button type="button" className="plain" onClick={() => (gone ? (setGone(false), brush.current?.reset()) : brush.current?.reveal())}>
          <Eraser size={20} trigger="parent" /> {gone ? 'Draw the lines again' : 'Remove all of them'}
        </button>
      </div>
    </section>
  );
}

const W = 1000;
const H = 300;
const yOf = (m) => H - 8 - ((m - 1500) / 3200) * (H - 24);

/** Point at a camp in the list and it shows in the profile, and the other way round. */
function Practical() {
  const [on, setOn] = useState(4);
  const line = useMemo(() => trail.profile.map((m, i) => `${((i / (trail.profile.length - 1)) * W).toFixed(1)} ${yOf(m).toFixed(1)}`).join('L'), []);
  const words = ['Tea shop, steps, rice', 'First view, lunch', 'First night, wet boots', 'Second night, birch', 'Third night, above the trees', 'Turn around here'];
  return (
    <section className="practical" aria-labelledby="practical-title">
      <h2 id="practical-title">What the ridge asks of you</h2>
      <svg viewBox={`0 0 ${W} ${H}`} className="profile" role="img" aria-label="Height along the walk, from 1,770 metres to 4,500 metres.">
        {[2000, 3000, 4000].map((m) => <g key={m}><path className="grid" d={`M0 ${yOf(m)}H${W}`} /><text x="0" y={yOf(m) - 6}>{metres(m)}</text></g>)}
        <path className="ridge" d={`M${line}`} />
        {trail.stops.map((s, i) => (
          <g key={s.height} className={on === i ? 'pin on' : 'pin'} onPointerEnter={() => setOn(i)}>
            <rect x={s.t * W - 26} y="0" width="52" height={H} fill="transparent" />
            <path d={`M${s.t * W} ${H}V${yOf(s.height)}`} /><circle cx={s.t * W} cy={yOf(s.height)} r="6" />
          </g>
        ))}
      </svg>
      <ol className="camps">
        {trail.stops.map((s, i) => (
          <li key={s.height}><button type="button" aria-pressed={on === i} onClick={() => setOn(i)} onPointerEnter={() => setOn(i)} onFocus={() => setOn(i)}><b>{names[i]}</b><span>{metres(s.height)}</span><span>{words[i]}</span></button></li>
        ))}
      </ol>
      <dl className="needs">
        <div><dt>Walking</dt><dd>Four to six hours a day</dd></div>
        <div><dt>Carrying</dt><dd>Eight kilos at most, a porter takes the rest</dd></div>
        <div><dt>Boots</dt><dd>Already worn in, please</dd></div>
        <div><dt>Group</dt><dd>Eight guests, two guides</dd></div>
      </dl>
    </section>
  );
}

function Booking() {
  const r = useRequest('mardi');
  const copy = useRef(r.copy);
  copy.current = r.copy;
  const send = useMotion((n) => statusButton(n, () => copy.current()));
  return (
    <section className="booking" id="booking" aria-labelledby="booking-title">
      <h2 id="booking-title">Put a cross on the map</h2>
      <form onSubmit={(e) => e.preventDefault()}>
        <div className="row" role="group" aria-label="Walk">
          {treks.map((t) => (
            <button key={t.id} type="button" className="key" aria-pressed={r.trek === t.id} onClick={() => r.choose(t.id)}>
              <b>{t.name}</b><span>{t.days} days</span><span>{metres(t.high)}</span><span>{euros(t.price)} each</span>
            </button>
          ))}
        </div>
        <div className="row" role="group" aria-label="Month">
          {r.chosen.months.map((m) => <button key={m} type="button" className="key small" aria-pressed={r.month === m} onClick={() => r.setMonth(m)}>{m}</button>)}
        </div>
        <div className="row count" role="group" aria-label="People">
          <button type="button" className="step" aria-label="One fewer" onClick={() => r.setPeople(r.people - 1)} disabled={r.people === 1}><Minus size={18} trigger="parent" /></button>
          <output>{r.people} {r.people === 1 ? 'person' : 'people'}</output>
          <button type="button" className="step" aria-label="One more" onClick={() => r.setPeople(r.people + 1)} disabled={r.people === 8}><Plus size={18} trigger="parent" /></button>
        </div>
        <p className="letter" aria-live="polite">{r.text}</p>
        <button type="button" className="send" ref={send} data-busy="Copying" data-done="Copied" data-failed="Your browser blocked copying"><Copy size={20} trigger="parent" /> <span data-label>Copy the request, {euros(r.total)}</span></button>
      </form>
    </section>
  );
}

function Strip({ terrain }) {
  const canvas = useRef(null);
  useEffect(() => {
    if (!terrain) return undefined;
    const node = canvas.current;
    const paths = contours(terrain, levelsEvery(100));
    const draw = () => {
      const ratio = Math.min(2, devicePixelRatio || 1);
      node.width = node.clientWidth * ratio;
      node.height = node.clientHeight * ratio;
      const pen = node.getContext('2d');
      const k = node.width / 1000;
      pen.setTransform(k, 0, 0, k, 0, -(500 * k - node.height / 2));
      pen.strokeStyle = 'rgba(19, 15, 6, 0.55)';
      pen.lineWidth = ratio / k;
      paths.forEach((p) => pen.stroke(p));
    };
    const watch = new ResizeObserver(draw);
    watch.observe(node);
    return () => watch.disconnect();
  }, [terrain]);
  return <canvas ref={canvas} aria-hidden="true" />;
}

function App() {
  const [terrain, setTerrain] = useState(null);
  useEffect(() => {
    loadTerrain().then(setTerrain, () => {});
  }, []);
  return (
    <>
      <a className="skip" href="#booking">Skip to booking</a>
      <header className="top"><a href="#sheet">Bato</a><a href="#booking">Book</a></header>
      <main>
        <MapStory terrain={terrain} />
        <Rubbing terrain={terrain} />
        <Practical />
        <Booking />
      </main>
      <footer className="strip">
        <Strip terrain={terrain} />
        <div><nav aria-label="Footer"><a href="#sheet">Back to the sheet</a><a href="../">The other two sites</a></nav><small>Bato is an invented company and this is an invented mountain, not a map to walk by. An Unframe example, seed 141.</small></div>
      </footer>
    </>
  );
}

createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>);
