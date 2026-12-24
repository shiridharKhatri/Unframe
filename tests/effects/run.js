import { activeFrameJobs, activeTrackers } from '../../packages/motion-engine/src/core.js';
import { cases } from './cases.jsx';

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const frames = async (n = 2) => {
  for (let i = 0; i < n; i++) await new Promise((r) => requestAnimationFrame(r));
};
const until = async (test, ms = 3000) => {
  const end = performance.now() + ms;
  while (performance.now() < end) {
    if (test()) return true;
    await wait(20);
  }
  return Boolean(test());
};
const ok = (value, message) => {
  if (!value) throw new Error(message);
};

/** A generated picture, so the tests need no files. */
export const picture = (hue, w = 320, h = 200) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const p = c.getContext('2d');
  const g = p.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, `hsl(${hue} 60% 30%)`);
  g.addColorStop(1, `hsl(${hue + 60} 60% 70%)`);
  p.fillStyle = g;
  p.fillRect(0, 0, w, h);
  return new Promise((r) => c.toBlob((b) => r(URL.createObjectURL(b))));
};

const pointer = (node, type, x, y, extra = {}) => node.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, pointerType: 'mouse', pointerId: 1, buttons: type === 'pointermove' ? 1 : 0, ...extra }));
const key = (node, k) => node.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }));
const clean = (html) => html.replace(/\sstyle=""/g, '').replace(/\sclass=""/g, '');
const scrollBy01 = async (node, p, range = 'pin') => {
  const r = node.getBoundingClientRect();
  const top = r.top + scrollY;
  scrollTo(0, range === 'pin' ? top + p * (r.height - innerHeight) : top - innerHeight + p * (r.height + innerHeight));
  await frames(3);
};

window.runAll = async ({ only, shard = 0, shards = 1 } = {}) => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pics = await Promise.all([20, 120, 220].map((h) => picture(h)));
  const results = [];
  for (const [index, test] of cases.entries()) {
    if (index % shards !== shard) continue;
    if (only && !test.id.includes(only)) continue;
    const root = document.getElementById('root');
    root.innerHTML = test.html?.({ pics }) ?? '';
    scrollTo(0, 0);
    await Promise.all([...root.querySelectorAll('img')].map((i) => i.decode().catch(() => 0)));
    await frames(2);
    // browsers rewrite a style attribute the first time a script touches it; do that now, so only real leftovers show up as a difference
    for (const n of root.querySelectorAll('[style]')) {
      n.style.setProperty('--uf-touch', '1');
      n.style.removeProperty('--uf-touch');
    }
    const before = clean(root.innerHTML);
    const bodyChildren = document.body.children.length;
    const text = root.innerText;
    const jobs = activeFrameJobs();
    const problems = [];
    try {
      const tools = { root, $: (s) => root.querySelector(s), $$: (s) => [...root.querySelectorAll(s)], wait, frames, until, ok, pics, pointer, key, reduced, scrollTo01: scrollBy01, text };
      const effect = await test.run(tools);
      await effect?.destroy?.();
      await wait(test.settle ?? 40);
      if (!test.keeps && clean(root.innerHTML) !== before) problems.push(`DOM not restored:\n   before ${before.slice(0, 260)}\n   after  ${clean(root.innerHTML).slice(0, 260)}`);
      if (activeTrackers()) problems.push(`${activeTrackers()} scroll trackers left`);
      await until(() => activeFrameJobs() <= jobs, 400);
      if (activeFrameJobs() > jobs) problems.push(`${activeFrameJobs()} frame jobs left`);
      if (document.body.children.length !== bodyChildren) problems.push('nodes left in body');
    } catch (error) {
      problems.push(error.stack?.split('\n').slice(0, 3).join(' | ') ?? String(error));
    }
    results.push({ id: test.id, covers: test.covers, problems });
    root.replaceChildren();
  }
  return { reduced, results };
};
window.ready = true;
