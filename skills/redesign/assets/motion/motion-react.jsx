// Peer dependencies: react 18.3+, motion 12+. Three components for work that Motion does better than hand-written code: presence, layout, springs.
import { AnimatePresence, MotionConfig, motion, useScroll, useSpring, useTransform } from 'motion/react';
import { useRef } from 'react';

/** Wrap the app once. "user" turns off transforms and layout animation under reduced motion and keeps opacity. */
export function MotionRoot({ children, duration = 0.42, ease = [0.2, 0.7, 0.1, 1] }) {
  return (
    <MotionConfig reducedMotion="user" transition={{ duration, ease }}>
      {children}
    </MotionConfig>
  );
}

/** A list whose rows arrive, leave and move without jumping. Every item needs a stable id. */
export function MovingList({ items, render, as = 'ul', ...props }) {
  const List = motion[as];
  return (
    <List {...props}>
      <AnimatePresence initial={false} mode="popLayout">
        {items.map((item) => (
          <motion.li key={item.id} layout="position" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, transition: { duration: 0.16 } }}>
            {render(item)}
          </motion.li>
        ))}
      </AnimatePresence>
    </List>
  );
}

/** Scroll-linked value for anything Motion can style. `styles` maps a style name to [from, to]. */
export function ScrollStyle({ styles, offset = ['start end', 'end start'], spring = true, children, ...props }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset });
  const smooth = useSpring(scrollYProgress, { stiffness: 140, damping: 28, mass: 0.4 });
  const source = spring ? smooth : scrollYProgress;
  const names = Object.keys(styles).sort();
  // the number of styles is fixed for the life of the component, so the hook order is stable
  const values = names.map((name) => useTransform(source, [0, 1], styles[name])); // eslint-disable-line react-hooks/rules-of-hooks
  return (
    <div ref={ref} {...props}>
      <motion.div style={Object.fromEntries(names.map((n, i) => [n, values[i]]))}>{children}</motion.div>
    </div>
  );
}
