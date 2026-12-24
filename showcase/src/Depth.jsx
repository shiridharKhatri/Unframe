import { useRef, useState } from 'react';
import { depthScene, pointerDepth } from '@motion/parallax.js';
import { useMotion } from '@motion/react.js';

const layers = [
  ['ranges', 0.15, 'Far range'],
  ['peak', 0.35, 'Summit'],
  ['valley', 0.6, 'Valley'],
  ['firs', 0.85, 'Firs'],
  ['front', 1, 'Walkers’ ridge'],
];

export default function Depth() {
  const [apart, setApart] = useState(0);
  const scene = useMotion((node) => (apart ? [] : [depthScene(node, { layers: '.plane-img', strength: 0.7 }), pointerDepth(node, { layers: '.plane-img', distance: 18 })]), [apart > 0]);
  return (
    <section className="depth" aria-labelledby="depth-title">
      <div className="depth-scene" ref={scene} style={{ '--apart': apart / 100 }}>
        <div className="depth-rig">
          {layers.map(([file, depth, name], i) => (
            <div className="plane" key={file} style={{ '--i': i - 2 }}>
              <img className="plane-img" data-depth={depth} src={`./images/layer-${file}-1300.webp`} alt={i === 1 ? 'A snow peak above a forested valley' : ''} width="1300" height="813" loading="lazy" />
              <span aria-hidden="true">{name}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="depth-text">
        <h2 id="depth-title">Five pictures, one mountain</h2>
        <p>Parallax needs something behind the thing in front. These are five separate images with real transparency, each moving at its own speed.</p>
        <label htmlFor="apart">Pull them apart</label>
        <input id="apart" type="range" min="0" max="100" value={apart} onChange={(e) => setApart(Number(e.target.value))} />
      </div>
    </section>
  );
}
