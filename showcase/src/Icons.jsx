import { useState } from 'react';
import { Bell, Camera, Coffee, Compass, Dice, Download, Eye, Flame, Folder, Gift, Heart, Hourglass, Key, Lightbulb, Lock, Mail, Map, Moon, Music, Rocket, Scissors, Search, Send, Sun, Trash, Umbrella } from 'kubai-icons-react';
import Copy from './Copy.jsx';

const set = { Bell, Camera, Coffee, Compass, Dice, Download, Eye, Flame, Folder, Gift, Heart, Hourglass, Key, Lightbulb, Lock, Mail, Map, Moon, Music, Rocket, Scissors, Search, Send, Sun, Trash, Umbrella };

export default function Icons() {
  const [name, setName] = useState('Compass');
  return (
    <section className="icons" id="icons" aria-labelledby="icons-title">
      <div className="icons-head">
        <h2 id="icons-title">Icons that answer</h2>
        <p>Every interface icon comes from <a href="https://icons.kubai.design/">Kubai Icons</a> and moves on hover, focus and press. If the set has no fitting icon, Unframe says so and uses words. It never slips in another library.</p>
      </div>
      <div className="icon-field" role="group" aria-label="Icons, press one to see its code">
        {Object.entries(set).map(([key, Icon]) => (
          <button key={key} type="button" aria-label={key} aria-pressed={key === name} onClick={() => setName(key)}><Icon size={52} trigger="parent" /></button>
        ))}
      </div>
      <Copy name="Code for this icon" text={`import { ${name} } from 'kubai-icons-react';\n\n<button type="button" aria-label="…">\n  <${name} size={24} trigger="parent" />\n</button>`} />
    </section>
  );
}
