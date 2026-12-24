// Works with the .kubai controller that kubai-icons puts on every live icon. No dependency here: pass real Kubai icons in.
import { NOOP, all, createScope, el, reducedMotion, whenVisible } from './core.js';

/**
 * icon-act. Gives Kubai icons triggers beyond hover: focus, press, scroll entry, and application state.
 * createIcon() puts a controller on svg.kubai unless trigger is 'none'; in that case pass controller: animate(svg, IconData).
 * In React use useIconMotion from react.js, which drives the `hover` prop instead.
 * `state` accepts a boolean source: { subscribe(fn) → unsubscribe }, or use the returned set().
 */
export function bindKubai(icon, { host, on = ['hover', 'focus', 'press'], state, controller } = {}) {
  const svg = el(icon);
  if (!svg) return NOOP;
  const control = controller ?? svg.kubai;
  if (!control) throw new Error('bindKubai needs a Kubai controller: use createIcon() with a trigger, or pass controller: animate(svg, IconData).');
  const scope = createScope();
  const area = el(host) ?? svg.closest('a, button, summary, label, [role="button"], [role="tab"]') ?? svg;
  const still = reducedMotion();
  const play = (next) => control.hover(next, still);
  let held = false;
  let focused = false;
  const sync = () => play(held || focused);
  if (on.includes('hover')) {
    scope.on(area, 'pointerenter', (e) => e.pointerType !== 'touch' && ((held = true), sync()));
    scope.on(area, 'pointerleave', () => ((held = false), sync()));
  }
  if (on.includes('focus')) {
    scope.on(area, 'focusin', () => ((focused = area.matches(':focus-visible') || Boolean(area.querySelector(':focus-visible'))), sync()));
    scope.on(area, 'focusout', () => ((focused = false), sync()));
  }
  const pulse = (ms = 500) => {
    play(true);
    scope.timeout(sync, ms);
  };
  if (on.includes('press')) scope.on(area, 'click', () => pulse());
  if (on.includes('visible')) scope.add(whenVisible(svg, () => pulse(700), { amount: 0.8 }));
  const set = (value) => control.state?.(value, still);
  if (state?.subscribe) scope.add(state.subscribe(set));
  scope.add(() => control.hover(false, true));
  return { set, pulse, destroy: scope.destroy };
}

/** Binds every live Kubai icon under root that has data-icon-on="visible press". */
export function bindAllKubai(root = document) {
  const scope = createScope();
  for (const svg of all('svg[data-icon-on]', root)) if (svg.kubai) scope.add(bindKubai(svg, { on: svg.dataset.iconOn.split(/\s+/) }));
  return scope;
}
