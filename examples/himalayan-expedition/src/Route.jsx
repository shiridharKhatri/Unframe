import { useCallback, useEffect, useRef, useState } from 'react';
import { stepScene } from '@motion/scroll.js';
import { reducedMotion } from '@motion/core.js';
import { useMotion } from '@motion/react.js';
import { Footprints } from 'kubai-icons-react';
import { ArrowLeft, ArrowRight } from 'kubai-icons-react/line';
import { line, metres, stops } from './data.js';

const last = stops.length - 1;
const highest = Math.max(...stops.map((s) => s.height));
const profile = stops.map((s, i) => [(i / last) * 100, 34 - (s.height / highest) * 30]);

/** The map stays, the days pass. Scroll, press a stop on the map, or use the two arrows: all three keep the same state. */
export default function Route({ onHeight }) {
  const [active, setActive] = useState(0);
  const path = useRef(null);
  const marker = useRef(null);
  const list = useMotion((node) => stepScene(node, { step: '.stop', line: 0.55, onStep: setActive }));

  useEffect(() => onHeight(stops[active].height), [active, onHeight]);

  // One travelling value moves both the drawn line and the walker.
  const at = useRef(0);
  useEffect(() => {
    const total = path.current.getTotalLength();
    const goal = stops[active].t;
    const draw = (t) => {
      at.current = t;
      path.current.style.strokeDasharray = `${total * t} ${total}`;
      const p = path.current.getPointAtLength(total * t);
      marker.current.setAttribute('transform', `translate(${p.x} ${p.y})`);
    };
    if (reducedMotion()) return draw(goal);
    const from = at.current;
    const time = Math.min(1500, 500 + Math.abs(goal - from) * 3200);
    let frame;
    let start;
    const tick = (now) => {
      start ??= now;
      const p = Math.min(1, (now - start) / time);
      draw(from + (goal - from) * (p < 0.5 ? 2 * p * p : 1 - (2 - 2 * p) ** 2 / 2));
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [active]);

  const go = useCallback((i) => {
    const node = list.current?.querySelectorAll('.stop')[i];
    if (!node) return;
    const box = node.getBoundingClientRect();
    // on phones the map covers the top part of the screen, so aim below it
    window.scrollTo({ top: scrollY + box.top - innerHeight * 0.55 + Math.min(80, box.height / 2), behavior: reducedMotion() ? 'instant' : 'smooth' });
  }, [list]);

  const now = stops[active];
  return (
    <section className="route" id="route" aria-labelledby="route-title">
      <header className="route-head">
        <h2 id="route-title">Around, not up</h2>
        <p>Nobody climbs the mountain. The path goes up one river, over the Larkya La and down the next, with the summit always on the left.</p>
      </header>

      <div className="route-body">
        <div className="map">
          <div className="map-sheet">
            <img src="./map.svg" alt="" width="1000" height="1000" />
            <svg viewBox="0 0 1000 1000" aria-hidden="true">
              <path className="route-all" d={line} />
              <path className="route-done" d={line} ref={path} />
              <g ref={marker} className="walker">
                <circle r="26" />
                <circle r="11" />
              </g>
            </svg>
            {stops.map((s, i) => (
              <button
                key={s.name}
                type="button"
                className="pin"
                style={{ left: `${s.x / 10}%`, top: `${s.y / 10}%` }}
                data-side={s.x > 720 ? 'left' : 'right'}
                aria-current={i === active ? 'step' : undefined}
                aria-label={`${s.name}, ${metres(s.height)}, ${s.day}`}
                onClick={() => go(i)}
              >
                <span aria-hidden="true">{s.name}</span>
              </button>
            ))}
          </div>
          <div className="map-panel">
            <p className="map-now" aria-live="polite">
              <strong>{now.name}</strong> {metres(now.height)}
            </p>
            <svg className="profile" viewBox="0 0 100 36" preserveAspectRatio="none" aria-hidden="true">
              <polygon points={`0,36 ${profile.map((p) => p.join(',')).join(' ')} 100,36`} />
              <polyline points={profile.map((p) => p.join(',')).join(' ')} />
              <line x1={profile[active][0]} x2={profile[active][0]} y1="0" y2="36" />
            </svg>
            <div className="map-keys">
              <button type="button" onClick={() => go(active - 1)} disabled={active === 0} aria-label="Previous stop">
                <ArrowLeft trigger="parent" size={22} />
              </button>
              <button type="button" onClick={() => go(active + 1)} disabled={active === last} aria-label="Next stop">
                <ArrowRight trigger="parent" size={22} />
              </button>
            </div>
          </div>
        </div>

        <ol className="stops" ref={list}>
          {stops.map((s, i) => (
            <li key={s.name} className="stop" data-step={i} data-active={i === active || undefined}>
              <p className="stop-day">{s.day}</p>
              <h3>{s.name}</h3>
              <p className="stop-height">{metres(s.height)}</p>
              <p className="stop-text">{s.text}</p>
              <p className="stop-note">
                <Footprints size={20} active={i === active} /> {s.note}
              </p>
            </li>
          ))}
        </ol>
      </div>
      <p className="route-source">Heights are rounded and change with the source. The map is drawn from the modelled terrain on this page: it shows the order of the stops, not where they really are. Do not walk by it.</p>
    </section>
  );
}
