import { useState } from 'react';
import { BatteryCharging, Bed, Book, Bottle, Camera, FirstAid, Flashlight, Glasses, Mug, Shirt, Sock, Wind } from 'kubai-icons-react';
import { bag } from './data.js';

const icons = { BatteryCharging, Bed, Book, Bottle, Camera, FirstAid, Flashlight, Glasses, Mug, Shirt, Sock, Wind };
const LIMIT = 4000;
const kilos = (g) => `${(g / 1000).toFixed(1)} kg`;

export default function Pack() {
  const [mine, setMine] = useState(() => new Set(bag.filter((b) => !b.ours).map((b) => b.id)));
  const weight = bag.filter((b) => mine.has(b.id)).reduce((s, b) => s + b.grams, 0);
  const over = weight > LIMIT;
  const toggle = (id) =>
    setMine((old) => {
      const next = new Set(old);
      if (!next.delete(id)) next.add(id);
      return next;
    });

  return (
    <section className="pack" id="pack" aria-labelledby="pack-title">
      <div className="pack-head">
        <h2 id="pack-title">What goes on your back</h2>
        <p>Press a thing to move it between your day bag and the duffel a porter carries. Keep the bag under four kilos and the pass will feel shorter.</p>
        <div className="scale" data-over={over || undefined}>
          <p aria-live="polite">
            <strong>{kilos(weight)}</strong> {over ? `${kilos(weight - LIMIT)} too much` : `${kilos(LIMIT - weight)} to spare`}
          </p>
          <div className="beam" aria-hidden="true">
            <span style={{ transform: `scaleX(${Math.min(1, weight / 6000)})` }} />
            <i style={{ left: `${(LIMIT / 6000) * 100}%` }} />
          </div>
        </div>
      </div>
      <ul className="things">
        {bag.map((b) => {
          const Icon = icons[b.icon];
          const on = mine.has(b.id);
          return (
            <li key={b.id}>
              <button type="button" aria-pressed={on} onClick={() => toggle(b.id)}>
                <Icon size={34} active={on} trigger="parent" />
                <span className="thing-name">{b.name}</span>
                <span className="thing-weight">{b.grams >= 1000 ? kilos(b.grams) : `${b.grams} g`}</span>
                <span className="thing-place">{on ? 'Day bag' : 'Duffel'}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
