// Peer dependencies: react 19, three, @react-three/fiber 9. Load with React.lazy.
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef, useState } from 'react';
import { Vector3 } from 'three';
import { clamp, damp, lerp, reducedMotion, smoothstep, trackProgress } from './core.js';

/** A canvas that renders on demand, pauses offscreen and shows `fallback` when WebGL is missing. */
export function Stage({ children, fallback = null, label, fov = 35, className, ...props }) {
  const host = useRef(null);
  const [visible, setVisible] = useState(false);
  const [supported, setSupported] = useState(true);
  useEffect(() => {
    const probe = document.createElement('canvas').getContext('webgl2');
    setSupported(Boolean(probe));
    probe?.getExtension('WEBGL_lose_context')?.loseContext();
    const observer = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: '200px' });
    observer.observe(host.current);
    return () => observer.disconnect();
  }, []);
  return (
    <div ref={host} className={className} role="img" aria-label={label}>
      {supported ? (
        <Canvas frameloop={visible ? 'demand' : 'never'} dpr={[1, 1.75]} camera={{ fov }} fallback={fallback} {...props}>
          {children}
        </Canvas>
      ) : (
        fallback
      )}
    </div>
  );
}

/** Moves the camera between keys [{ at, position, look }] as `trigger` (a ref) scrolls. Asks for frames only while moving. */
export function ScrollCamera({ keys, trigger, range = 'pin', rate = 6 }) {
  const { camera, invalidate } = useThree();
  const goal = useRef(0);
  const now = useRef(0);
  const look = useRef(new Vector3());
  useEffect(() => {
    if (!trigger.current || reducedMotion()) return undefined;
    const tracker = trackProgress(trigger.current, (p) => {
      goal.current = p;
      invalidate();
    }, { range });
    return () => tracker.destroy();
  }, [trigger, range, invalidate]);
  useFrame((_, dt) => {
    now.current = lerp(now.current, goal.current, damp(rate, Math.min(dt, 0.064)));
    const p = now.current;
    let i = 0;
    while (i < keys.length - 2 && p > keys[i + 1].at) i++;
    const [a, b] = [keys[i], keys[Math.min(i + 1, keys.length - 1)]];
    const t = smoothstep(clamp((p - a.at) / (b.at - a.at || 1)));
    camera.position.set(...a.position.map((v, k) => lerp(v, b.position[k], t)));
    camera.lookAt(look.current.set(...a.look.map((v, k) => lerp(v, b.look[k], t))));
    if (Math.abs(goal.current - p) > 0.0004) invalidate();
  });
  return null;
}
