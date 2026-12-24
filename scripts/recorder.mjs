// Films a page in a real browser. Used by scripts/record.mjs.
// Chromium hands over every painted frame with its time stamp; ffmpeg lines them up at 60 frames a second. Nothing is interpolated or sped up.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

export const run = (command, args) =>
  new Promise((done, fail) => {
    const p = spawn(command, args, { stdio: ['ignore', 'pipe', 'pipe'] });
    let text = '';
    p.stdout.on('data', (d) => (text += d));
    p.stderr.on('data', (d) => (text += d));
    p.on('close', (code) => (code ? fail(new Error(`${command}: ${text.slice(-800)}`)) : done(text)));
  });

/** A headless browser has no pointer, so one is drawn where the mouse events happen. */
const POINTER = () => {
  const add = () => {
    if (!document.body || document.getElementById('film-pointer')) return;
    const p = document.createElement('div');
    p.id = 'film-pointer';
    p.setAttribute('aria-hidden', 'true');
    p.style.cssText = 'position:fixed;left:0;top:0;z-index:2147483647;pointer-events:none;opacity:0;transition:opacity .2s;will-change:transform';
    p.innerHTML = '<svg width="26" height="30" viewBox="0 0 26 30" style="display:block;filter:drop-shadow(0 1px 2px rgb(0 0 0/.4))"><path d="M2 2v22l6-5 4 9 4-2-4-9h8z" fill="#111" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"/></svg>';
    p.popover = 'manual';
    p.style.margin = p.style.padding = '0';
    p.style.border = '0';
    p.style.background = 'none';
    p.style.overflow = 'visible';
    p.style.inset = '0 auto auto 0';
    document.documentElement.append(p);
    p.showPopover();
    const put = (e) => {
      p.style.opacity = '1';
      p.style.transform = `translate(${e.clientX - 2}px, ${e.clientY - 2}px)`;
    };
    addEventListener('pointermove', put, true);
    addEventListener('pointerdown', (e) => (put(e), (p.firstChild.style.scale = '.84')), true);
    addEventListener('pointerup', () => (p.firstChild.style.scale = '1'), true);
    // an open dialog would cover it
    new MutationObserver(() => (p.hidePopover(), p.showPopover())).observe(document.documentElement, { subtree: true, attributeFilter: ['open'] });
  };
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', add);
  else add();
};

const ease = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

/** What a scene can do: look at things, scroll like a hand on a trackpad, point, press, type. */
function director(page) {
  let at = { x: 0, y: 0 };
  const wait = (s) => page.waitForTimeout(s * 1000);
  const top = (where, share = 0) => page.evaluate(([w, k]) => (typeof w === 'number' ? w * innerHeight : document.querySelector(w).getBoundingClientRect().top + scrollY - k * innerHeight), [where, share]);
  const d = {
    page,
    wait,
    /** To a number of screens or to a selector. `share` is where its top ends up, as a part of the screen. */
    async scroll(where, seconds, { share = 0, linear = false } = {}) {
      const to = await top(where, share);
      await page.evaluate(([target, time, even]) => new Promise((done) => {
        const from = scrollY;
        const start = performance.now();
        const curve = even ? (t) => t : (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
        const step = (now) => {
          const t = Math.min(1, (now - start) / time);
          scrollTo({ top: from + (target - from) * curve(t), behavior: 'instant' });
          if (t < 1) requestAnimationFrame(step);
          else done();
        };
        requestAnimationFrame(step);
      }), [to, seconds * 1000, linear]);
    },
    jump: async (where, share = 0) => {
      const to = await top(where, share);
      await page.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), to);
    },
    async move(x, y, seconds = 0.6) {
      const from = at;
      const start = Date.now();
      for (let t = 0; t < 1; ) {
        t = Math.min(1, (Date.now() - start) / (seconds * 1000));
        const k = ease(t);
        await page.mouse.move(from.x + (x - from.x) * k, from.y + (y - from.y) * k);
        if (t < 1) await page.waitForTimeout(8);
      }
      at = { x, y };
    },
    place: async (x, y) => ((at = { x, y }), page.mouse.move(x, y)),
    async to(target, seconds = 0.6, [u, v] = [0.5, 0.5]) {
      const node = typeof target === 'string' ? page.locator(target).first() : target;
      let box = await node.boundingBox();
      // out of sight: a visitor would have to scroll there as well
      if (box.y < 0 || box.y + box.height > page.viewportSize().height) {
        const share = box.y / page.viewportSize().height;
        await d.scroll((await page.evaluate(() => scrollY / innerHeight)) + share - 0.6, 0.9);
        box = await node.boundingBox();
      }
      await d.move(box.x + box.width * u, box.y + box.height * v, seconds);
    },
    async press(target, seconds = 0.6, part) {
      if (target) await d.to(target, seconds, part);
      await page.mouse.down();
      await wait(0.09);
      await page.mouse.up();
    },
    type: (words, delay = 70) => page.keyboard.type(words, { delay }),
  };
  return d;
}

/**
 * @param {import('playwright').Browser} browser
 * @param {{ name: string, url: string, out: string, size?: number[], scale?: number, phone?: boolean, before?: Function, scene: Function }} job
 */
export async function film(browser, { name, url, out, size = [1440, 810], scale = 4 / 3, phone = false, before, scene }) {
  const frames = path.join(out, `${name}-frames`);
  fs.rmSync(frames, { recursive: true, force: true });
  fs.mkdirSync(frames, { recursive: true });
  const context = await browser.newContext({ viewport: { width: size[0], height: size[1] }, deviceScaleFactor: scale, isMobile: phone, hasTouch: phone, permissions: ['clipboard-read', 'clipboard-write'] });
  const page = await context.newPage();
  if (!phone) await page.addInitScript(POINTER);
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  const d = director(page);
  await before?.(d);
  await page.waitForTimeout(500);
  const cdp = await context.newCDPSession(page);
  const shots = [];
  const writes = [];
  cdp.on('Page.screencastFrame', ({ data, metadata, sessionId }) => {
    cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {});
    const file = path.join(frames, `${String(shots.length).padStart(5, '0')}.jpg`);
    shots.push({ file, time: metadata.timestamp });
    writes.push(fs.promises.writeFile(file, Buffer.from(data, 'base64')));
  });
  const [width, height] = size.map((v) => Math.round((v * scale) / 2) * 2);
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 94, maxWidth: width, maxHeight: height, everyNthFrame: 1 });
  const began = Date.now() / 1000;
  await scene(d);
  await cdp.send('Page.stopScreencast');
  const ended = Date.now() / 1000;
  await Promise.all(writes);
  await context.close();
  const list = shots.map((s, i) => `file '${s.file}'\nduration ${Math.max(0.001, (shots[i + 1]?.time ?? ended) - (i ? s.time : Math.min(s.time, began))).toFixed(4)}`);
  fs.writeFileSync(path.join(frames, 'list.txt'), `${list.join('\n')}\nfile '${shots.at(-1).file}'\n`);
  const clip = path.join(out, `${name}.mp4`);
  await run('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', path.join(frames, 'list.txt'), '-vf', `scale=${width}:${height}:flags=lanczos,fps=60,format=yuv420p`, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '12', clip]);
  const seconds = ended - began;
  const gaps = shots.slice(1).map((s, i) => s.time - shots[i].time).sort((a, b) => a - b);
  fs.rmSync(frames, { recursive: true });
  return { name, clip, seconds: Number(seconds.toFixed(1)), painted: shots.length, median: Math.round(1 / gaps[Math.floor(gaps.length / 2)]), width, height };
}
