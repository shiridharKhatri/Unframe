import { gsapStory } from '@motion/gsap.js';
import { useMotion } from '@motion/react.js';
import Photo from './Photo.jsx';

// From far to near. `push` is how much each plane grows while the camera walks in. It never drops below 1, so no picture edge can show.
const planes = [
  { name: 'ranges', push: 1.03 },
  { name: 'peak', push: 1.09 },
  { name: 'valley', push: 1.2 },
  { name: 'firs', push: 1.5 },
  { name: 'front', push: 2.1 },
];

const stars = Array.from({ length: 110 }, (_, i) => {
  const r = (n) => (Math.sin(i * 127.1 + n * 311.7) * 43758.5453) % 1;
  return { x: Math.abs(r(1)) * 100, y: Math.abs(r(2)) * 62, r: 0.05 + Math.abs(r(3)) ** 3 * 0.16, o: 0.35 + Math.abs(r(4)) * 0.65 };
});

/**
 * A dark copy of a plane, drawn once. Fading a finished picture is nearly free; a brightness filter would be worked out again for every
 * frame and every plane. Until the picture has arrived, the filter in the stylesheet stands in.
 */
function nightCopy(img) {
  const canvas = document.createElement('canvas');
  canvas.className = 'plane-night';
  const draw = () => {
    const width = Number(img.currentSrc.match(/-(\d+)\.webp/)?.[1] ?? img.naturalWidth);
    canvas.width = width;
    canvas.height = Math.round((width * img.naturalHeight) / img.naturalWidth);
    const pen = canvas.getContext('2d');
    pen.drawImage(img, 0, 0, canvas.width, canvas.height);
    pen.globalCompositeOperation = 'source-atop';
    pen.fillStyle = 'rgb(0 5 12 / 0.67)';
    pen.fillRect(0, 0, canvas.width, canvas.height);
    img.dataset.copied = '';
  };
  if (img.complete && img.naturalWidth) draw();
  else img.addEventListener('load', draw, { once: true });
  img.after(canvas);
  return () => {
    img.removeEventListener('load', draw);
    delete img.dataset.copied;
    canvas.remove();
  };
}

// Resting markup is dawn. The night only exists while the scene is running.
const story = (node) =>
  gsapStory(
    node,
    ({ timeline, compact }) => {
      const q = (s) => node.querySelectorAll(s);
      const undo = [...q('.plane img')].map(nightCopy);
      timeline
        .fromTo(q('.plane-night'), { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.62 }, 0.06)
        .fromTo(q('.dark'), { autoAlpha: 0.46 }, { autoAlpha: 0, duration: 0.62 }, 0.06)
        .fromTo(q('.sky-night, .stars'), { opacity: 1 }, { opacity: 0, duration: 0.5 }, 0.08)
        .fromTo(q('.sky-glow'), { opacity: 0 }, { opacity: 1, duration: 0.4 }, 0.16)
        .fromTo(q('.opening-title'), { yPercent: 0 }, { yPercent: compact ? -12 : -7, duration: 1 }, 0)
        .fromTo(q('.hour-night'), { opacity: 1, y: 0 }, { opacity: 0, y: -14, duration: 0.12 }, 0.3)
        .fromTo(q('.hour-dawn'), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.14 }, 0.44);
      for (const { name, push } of planes) timeline.fromTo(q(`.plane-${name}`), { scale: 1 }, { scale: 1 + (push - 1) * (compact ? 0.6 : 1), duration: 1 }, 0);
      return () => undo.forEach((f) => f());
    },
    { track: node.parentElement, scrub: 0.5 },
  );

export default function Opening() {
  const scene = useMotion(story);
  return (
    <div className="opening-track" id="top">
      <section className="opening" ref={scene} aria-labelledby="title">
        <div className="sky" aria-hidden="true">
          <div className="sky-glow" />
          <div className="sky-night" />
          <svg className="stars" viewBox="0 0 100 62" preserveAspectRatio="xMidYMin slice">
            {stars.map((s) => (
              <circle key={`${s.x}-${s.y}`} cx={s.x} cy={s.y} r={s.r} opacity={s.o} />
            ))}
          </svg>
        </div>
        <Plane name="ranges" />
        <h1 className="opening-title" id="title">
          Manaslu <span className="sr-only">on foot, fourteen days around the mountain</span>
        </h1>
        {['peak', 'valley', 'firs', 'front'].map((name) => (
          <Plane key={name} name={name} />
        ))}
        <div className="dark" aria-hidden="true" />
        <div className="opening-foot" data-over-image>
          <p className="hours">
            <span className="hour-dawn">First light, and the mountain is suddenly there.</span>
            <span className="hour-night" aria-hidden="true">Half past three. Headlamps on.</span>
          </p>
          <p className="opening-summary">Fourteen days on foot around one mountain in Nepal.</p>
        </div>
      </section>
    </div>
  );
}

function Plane({ name }) {
  return (
    <div className={`plane plane-${name}`} aria-hidden="true">
      <Photo name={`layer-${name}`} width={2200} small={1300} height={1438} eager sizes="(max-aspect-ratio: 3/2) 153vh, 100vw" />
    </div>
  );
}
