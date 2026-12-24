import { StrictMode, createElement, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Bell as BellData, animate as kubaiAnimate, createIcon } from 'kubai-icons';
import { Bell } from 'kubai-icons-react';
import * as text from '../../packages/motion-engine/src/text.js';
import * as image from '../../packages/motion-engine/src/image.js';
import * as parallax from '../../packages/motion-engine/src/parallax.js';
import * as scroll from '../../packages/motion-engine/src/scroll.js';
import * as micro from '../../packages/motion-engine/src/micro.js';
import * as transitions from '../../packages/motion-engine/src/transitions.js';
import * as webgl from '../../packages/motion-engine/src/webgl.js';
import * as three from '../../packages/motion-engine/src/three.js';
import * as icons from '../../packages/motion-engine/src/icons.js';
import { gsapStory } from '../../packages/motion-engine/src/gsap.js';
import { smoothScroll } from '../../packages/motion-engine/src/lenis.js';
import { useIconMotion, useLazyMotion, useMotion } from '../../packages/motion-engine/src/react.js';
import { MotionRoot, MovingList, ScrollStyle } from '../../packages/motion-engine/src/motion-react.jsx';
import { ScrollCamera, Stage } from '../../packages/motion-engine/src/fiber.jsx';
import { onFrame, respectMotion, trackProgress } from '../../packages/motion-engine/src/core.js';

const y = (node) => new DOMMatrix(getComputedStyle(node).transform).m42;
const x = (node) => new DOMMatrix(getComputedStyle(node).transform).m41;
const at = (node) => {
  const r = node.getBoundingClientRect();
  return [r.left + r.width / 2, r.top + r.height / 2];
};
/** What is seen: without the copies meant for screen readers. */
const $$text = (node) => [...node.childNodes].map((n) => (n.nodeType === 3 ? n.data : n.style?.clipPath ? '' : $$text(n))).join('');
const box = 'width:320px;height:200px';
const tall = (inner, h = 300) => `<section id="s" style="height:${h}vh;position:relative">${inner}</section>`;

export const cases = [
  // --- text ---
  ...['lines', 'words', 'chars'].map((by) => ({
    id: `revealText ${by}`,
    covers: 'text.revealText',
    html: () => '<h2 id="t">The road ends at <em>Jagat</em>, the walking starts here and keeps going.</h2>',
    async run({ $, scrollTo01, until, ok, reduced }) {
      const plain = $('#t').textContent;
      const e = text.revealText($('#t'), { by });
      if (reduced) {
        ok(!$('#t [data-uf]'), 'split under reduced motion');
        return e;
      }
      ok($('#t [data-uf="word"]'), 'not split');
      if (by === 'chars') ok($('#t').getAttribute('aria-label') === plain, 'accessible name lost');
      else ok($('#t').textContent === plain, 'text changed');
      await scrollTo01($('#t'), 0.6, 'cover');
      ok(await until(() => !$('#t [data-uf]')), 'never returned to plain text');
      ok($('#t em'), 'inline markup lost');
      return e;
    },
  })),
  {
    id: 'scrambleText',
    covers: 'text.scrambleText',
    html: () => '<p id="t">28.5983 N</p>',
    async run({ $, scrollTo01, until, ok }) {
      const e = text.scrambleText($('#t'), { duration: 200 });
      await scrollTo01($('#t'), 0.6, 'cover');
      await until(() => false, 350);
      ok($('#t [aria-hidden]').textContent === '28.5983 N', 'did not resolve');
      return e;
    },
  },
  {
    id: 'variableType',
    covers: 'text.variableType',
    html: () => '<h2 id="t">Weight</h2>',
    async run({ $, scrollTo01, until, ok, reduced }) {
      const e = text.variableType($('#t'));
      const a = $('#t').style.fontVariationSettings;
      await scrollTo01($('#t'), 0.5, 'cover');
      const changed = await until(() => $('#t').style.fontVariationSettings !== a, 700);
      ok(changed !== reduced, `changed=${changed} reduced=${reduced}`);
      return e;
    },
  },
  {
    id: 'scrollHighlight',
    covers: 'text.scrollHighlight',
    html: () => '<p id="t" style="font-size:3rem">We walk for five hours a day and we stop when the light tells us to stop.</p>',
    async run({ $, $$, scrollTo01, ok, reduced }) {
      const e = text.scrollHighlight($('#t'));
      if (reduced) return e;
      scrollTo(0, 5000);
      await new Promise((r) => setTimeout(r, 120));
      ok($$('#t [data-uf]').every((w) => w.style.getPropertyValue('--uf-on') === '100%'), 'words left muted after a fast scroll');
      await scrollTo01($('#t'), 0, 'cover');
      await new Promise((r) => setTimeout(r, 80));
      ok($$('#t [data-uf]').at(-1).style.getPropertyValue('--uf-on') === '0%', 'does not reverse');
      return e;
    },
  },
  { id: 'ringText', covers: 'text.ringText', html: () => '<span id="t">Season open</span>', run: async ({ $, ok }) => { const e = text.ringText($('#t')); ok($('#t').getAttribute('aria-label') === 'Season open', 'no name'); return e; } },
  {
    id: 'textOnPath',
    covers: 'text.textOnPath',
    html: () => '<svg id="s" viewBox="0 0 400 100" width="400" height="100"><path id="p" d="M0 50 Q200 0 400 50" fill="none"></path><text><textPath id="t" href="#p">Larke pass</textPath></text></svg>',
    async run({ $, scrollTo01, until, ok }) {
      const e = text.textOnPath($('#t'));
      await scrollTo01($('#s'), 0.8, 'cover');
      ok(await until(() => parseFloat($('#t').getAttribute('startOffset')) > 20, 1500), 'did not move');
      return e;
    },
  },
  { id: 'stretchText', covers: 'text.stretchText', html: () => '<h2 id="t">Wide</h2>', run: async ({ $, frames, ok, reduced }) => { const e = text.stretchText($('#t')); let max = 1; for (let i = 0; i < 14; i++) { scrollBy(0, 60); await frames(1); max = Math.max(max, new DOMMatrix(getComputedStyle($('#t')).transform).a); } ok(reduced ? max === 1 : max > 1.01, `max ${max}`); return e; } },
  {
    id: 'marquee',
    covers: 'text.marquee',
    html: () => '<div id="t"><span style="padding:0 2rem">Permits, porters and tea</span></div>',
    async run({ $, ok, reduced }) {
      const e = text.marquee($('#t'));
      if (!reduced) ok($('#t [inert]') && $('#t [aria-hidden="true"]'), 'copies are not hidden');
      e.pause();
      return e;
    },
  },
  // --- image ---
  { id: 'clipReveal', covers: 'image.clipReveal', html: ({ pics }) => `<figure id="f" style="${box};overflow:hidden"><img src="${pics[0]}" alt=""></figure>`, run: async ({ $, scrollTo01, until, ok, reduced }) => { const e = image.clipReveal($('#f')); await scrollTo01($('#f'), 0.6, 'cover'); if (!reduced) ok(await until(() => $('#f').getAnimations().length, 800), 'did not run'); ok(await until(() => getComputedStyle($('#f')).clipPath === 'none'), 'left clipped'); return e; } },
  { id: 'crossExposure', covers: 'image.crossExposure', html: ({ pics }) => `<img id="i" src="${pics[0]}" alt="">`, run: async ({ $, scrollTo01, until, ok }) => { const e = image.crossExposure($('#i'), { duration: 120 }); await scrollTo01($('#i'), 0.6, 'cover'); ok(await until(() => getComputedStyle($('#i')).opacity === '1' && !$('#i').getAnimations().length), 'not opaque'); return e; } },
  { id: 'sliceReveal', covers: 'image.sliceReveal', html: ({ pics }) => `<div style="${box}"><img id="i" src="${pics[0]}" alt="" style="width:100%"></div>`, run: async ({ $, $$, scrollTo01, until, ok, reduced }) => { const e = image.sliceReveal($('#i')); await scrollTo01($('#i'), 0.6, 'cover'); if (!reduced) ok(await until(() => $$('#root img, img').length > 1, 800), 'no slices'); ok(await until(() => $$('img').length === 1), 'slices left'); return e; } },
  { id: 'pixelResolve', covers: 'image.pixelResolve', html: ({ pics }) => `<div style="${box}"><img id="i" src="${pics[0]}" alt=""></div>`, run: async ({ $, scrollTo01, until, ok, reduced }) => { const e = image.pixelResolve($('#i'), { hold: 40 }); await scrollTo01($('#i'), 0.6, 'cover'); if (!reduced) ok(await until(() => $('canvas'), 800), 'no canvas'); ok(await until(() => !$('canvas')), 'canvas left'); return e; } },
  { id: 'tilt', covers: 'image.tilt', html: () => `<div id="d" style="${box}"></div>`, run: async ({ $, pointer, until, ok, reduced }) => { const e = image.tilt($('#d')); const r = $('#d').getBoundingClientRect(); pointer($('#d'), 'pointerenter', r.left, r.top); pointer($('#d'), 'pointermove', r.left + 5, r.top + 5); const moved = await until(() => /rotateX/.test($('#d').style.transform) && !/rotateX\(0/.test($('#d').style.transform), 500); ok(moved !== reduced, 'tilt state wrong'); pointer($('#d'), 'pointerleave', 0, 0); await until(() => !$('#d').style.transform, 1500); return e; } },
  { id: 'hoverPreview', covers: 'image.hoverPreview', html: ({ pics }) => `<ul id="l"><li><a href="#a" data-preview="${pics[0]}">One</a></li><li><a href="#b" data-preview="${pics[1]}">Two</a></li></ul>`, run: async ({ $, pointer, ok }) => { const e = image.hoverPreview($('#l')); const [px, py] = at($('a')); pointer($('a'), 'pointerenter', px, py); const f = document.body.lastElementChild; ok(f.style.visibility === 'visible', 'hidden'); pointer($('#l'), 'pointerleave', 0, 0); ok(f.style.visibility === 'hidden', 'left visible'); return e; } },
  { id: 'imageTrail', covers: 'image.imageTrail', html: () => `<div id="d" style="${box}"></div>`, run: async ({ $, pointer, pics, ok, reduced }) => { const e = image.imageTrail($('#d'), pics, { gap: 20 }); const [px, py] = at($('#d')); for (let i = 0; i < 6; i++) pointer($('#d'), 'pointermove', px + i * 30, py); if (!reduced) ok(document.querySelectorAll('#d img').length === 4 && [...document.querySelectorAll('#d img')].some((n) => n.getAnimations().length), 'no trail'); return e; } },
  { id: 'compare', covers: 'image.compare', html: ({ pics }) => `<div id="d" style="${box};position:relative"><img src="${pics[0]}" alt=""><img data-top src="${pics[1]}" alt=""><input type="range" min="0" max="100" value="50" aria-label="Seam"></div>`, run: async ({ $, ok }) => { const e = image.compare($('#d')); $('input').value = 25; $('input').dispatchEvent(new Event('input')); ok($('#d').style.getPropertyValue('--seam') === '25%', 'seam did not follow'); return e; } },
  { id: 'expandPanels', covers: 'image.expandPanels', html: () => `<div id="d" style="width:700px;height:300px">${[1, 2, 3].map((n) => `<div data-panel><button aria-expanded="false">${n}</button></div>`).join('')}</div>`, keeps: true, run: async ({ $, $$, wait, ok }) => { const e = image.expandPanels($('#d')); $$('[data-panel]')[2].click(); await wait(300); ok($$('button')[2].getAttribute('aria-expanded') === 'true', 'state'); const [a, c] = [$$('[data-panel]')[0], $$('[data-panel]')[2]].map((n) => (innerWidth < 768 ? n.offsetHeight : n.offsetWidth)); ok(c > a * 2, `sizes ${a} ${c}`); return e; } },
  { id: 'imageSequence', covers: 'image.imageSequence', html: () => tall('<div style="position:sticky;top:0;height:100vh"><canvas id="c" style="width:300px;height:200px"></canvas></div>'), keeps: true, run: async ({ $, pics, scrollTo01, until, ok }) => { const e = image.imageSequence($('#c'), { frames: pics, trigger: $('#s') }); const px = () => [...$('#c').getContext('2d').getImageData($('#c').width / 2, $('#c').height / 2, 1, 1).data].join(); ok(await until(() => px() !== '0,0,0,0'), 'nothing drawn'); const a = px(); await scrollTo01($('#s'), 1); const b = await until(() => px() !== a, 800); ok(b || matchMedia('(prefers-reduced-motion: reduce)').matches, 'same frame'); return e; } },
  { id: 'brushReveal', covers: 'image.brushReveal', html: ({ pics }) => `<div id="d" style="${box}"><img src="${pics[0]}" alt=""></div>`, run: async ({ $, pics, until, wait, ok }) => { const e = image.brushReveal($('#d'), { cover: pics[1] }); await until(() => $('canvas')?.width > 10); await wait(60); const pen = $('canvas').getContext('2d'); const mid = () => pen.getImageData($('canvas').width / 2, $('canvas').height / 2, 1, 1).data[3]; ok(mid() === 255, 'not covered'); const [px, py] = at($('#d')); $('canvas').setPointerCapture = () => {}; $('canvas').dispatchEvent(new PointerEvent('pointerdown', { clientX: px, clientY: py, pointerId: 1, buttons: 1 })); ok(mid() === 0, 'not erased'); e.reveal(); ok(await until(() => !$('canvas')), 'reveal() left the cover'); return e; } },
  { id: 'lens', covers: 'image.lens', html: ({ pics }) => `<div id="d" style="${box}"><img src="${pics[0]}" alt=""><img data-inner src="${pics[1]}" alt=""></div>`, run: async ({ $, until, ok }) => { const e = image.lens($('#d')); e.toggle(true); ok(await until(() => parseFloat($('[data-inner]').style.clipPath.slice(7)) > 300), 'did not open'); return e; } },
  // --- parallax ---
  {
    id: 'a jump that never shows the scene',
    html: () => `<div style="height:300vh"></div><section id="s" style="height:60vh"></section><div style="height:400vh"></div>`,
    async run({ $, ok }) {
      let last = null;
      const e = trackProgress($('#s'), (p) => (last = p));
      const top = $('#s').getBoundingClientRect().top + scrollY;
      const wait = (ms) => new Promise((r) => setTimeout(r, ms));
      scrollTo({ top: top + innerHeight * 3, behavior: 'instant' });
      await wait(400);
      ok(last === 1, `after the jump down progress is ${last}`);
      scrollTo({ top: 0, behavior: 'instant' });
      await wait(400);
      ok(last === 0, `after the jump up progress is ${last}`);
      return e;
    },
  },
  {
    id: 'depthScene',
    covers: 'parallax.depthScene',
    html: () => `<section id="s" style="height:100vh;position:relative;overflow:clip">${[0, 0.4, 0.8, 1.25].map((d) => `<div data-depth="${d}" style="position:absolute;inset:0;height:20px"></div>`).join('')}</section>`,
    async run({ $, $$, frames, ok, reduced }) {
      const e = parallax.depthScene($('#s'));
      const top = $('#s').getBoundingClientRect().top + scrollY;
      scrollTo(0, top + innerHeight * 0.5);
      await frames(4);
      const moves = $$('[data-depth]').map(y);
      if (reduced) ok(moves.every((m) => m === 0), 'moved under reduced motion');
      else {
        ok(moves[0] > moves[1] && moves[1] > moves[2] && moves[2] > 0 && moves[3] < 0, `layers not independent: ${moves}`);
        scrollTo(0, 0);
        await frames(4);
        ok($$('[data-depth]').every((n) => Math.abs(y(n)) < 0.5), 'does not reverse');
        scrollTo(0, 9999);
        await new Promise((r) => setTimeout(r, 120));
        scrollTo(0, 0);
        await new Promise((r) => setTimeout(r, 120));
        ok($$('[data-depth]').every((n) => Math.abs(y(n)) < 0.5), 'stuck after a jump');
      }
      return e;
    },
  },
  { id: 'scrollParallax', covers: 'parallax.scrollParallax', html: () => tall('<div id="d">x</div>', 100), run: async ({ $, scrollTo01, ok, reduced }) => { const e = parallax.scrollParallax($('#d'), { speed: -0.3, axis: 'x' }); await scrollTo01($('#s'), 0.9, 'cover'); ok(reduced ? x($('#d')) === 0 : x($('#d')) < -5, `x ${x($('#d'))}`); return e; } },
  {
    id: 'maskedParallax',
    covers: 'parallax.maskedParallax',
    html: ({ pics }) => `<div id="d" style="${box}"><img src="${pics[0]}" alt=""></div>`,
    async run({ $, scrollTo01, ok }) {
      const e = parallax.maskedParallax($('#d'));
      for (const p of [0.02, 0.5, 0.98]) {
        await scrollTo01($('#d'), p, 'cover');
        const [f, i] = [$('#d').getBoundingClientRect(), $('img').getBoundingClientRect()];
        ok(i.top <= f.top + 0.6 && i.bottom >= f.bottom - 0.6, `edge visible at ${p}: ${i.top - f.top} ${i.bottom - f.bottom}`);
      }
      return e;
    },
  },
  {
    id: 'maskedParallax in an aspect-ratio frame',
    covers: 'parallax.maskedParallax',
    html: ({ pics }) => `<div style="display:grid;align-items:end"><div id="d" style="width:300px;aspect-ratio:4/5;overflow:hidden"><img src="${pics[0]}" alt="" style="width:100%;height:100%;object-fit:cover;display:block"></div></div>`,
    async run({ $, scrollTo01, ok }) {
      const e = parallax.maskedParallax($('#d'));
      for (const p of [0.02, 0.5, 0.98]) {
        await scrollTo01($('#d'), p, 'cover');
        const [f, i] = [$('#d').getBoundingClientRect(), $('img').getBoundingClientRect()];
        ok(i.top <= f.top + 0.6 && i.bottom >= f.bottom - 0.6, `edge visible at ${p}: ${i.top - f.top} ${i.bottom - f.bottom}`);
      }
      return e;
    },
  },
  { id: 'pointerDepth', covers: 'parallax.pointerDepth', html: () => `<div id="d" style="${box}"><i data-depth="1">a</i><i data-depth="0.2">b</i></div>`, run: async ({ $, $$, pointer, until, ok, reduced }) => { const e = parallax.pointerDepth($('#d')); pointer($('#d'), 'pointermove', 10, 10); const v = (n) => parseFloat(n.style.translate) || 0; await until(() => v($$('i')[0]) > 10, 900); ok(reduced ? v($$('i')[0]) === 0 : v($$('i')[0]) > v($$('i')[1]) * 3, 'depths equal'); return e; } },
  { id: 'driftLines', covers: 'parallax.driftLines', html: () => '<div id="d"><p>One line</p><p>Two line</p></div>', run: async ({ $, $$, scrollTo01, until, ok, reduced }) => { const e = parallax.driftLines($$('#d p')); await scrollTo01($('#d'), 0.9, 'cover'); await until(() => x($$('p')[0]) > 5, 700); ok(reduced ? x($$('p')[0]) === 0 : x($$('p')[0]) > 0 && x($$('p')[1]) < 0, 'same direction'); return e; } },
  { id: 'cameraPath', covers: 'parallax.cameraPath', html: () => tall('<div style="position:sticky;top:0;height:100vh"><div data-rig style="position:absolute;inset:0"><div data-z="-600" style="position:absolute;inset:0"></div><div data-z="0" id="n" style="position:absolute;inset:0"></div></div></div>'), run: async ({ $, scrollTo01, until, ok, reduced }) => { const e = parallax.cameraPath($('#s'), { keys: [{ at: 0 }, { at: 1, x: 300, z: 200 }] }); const far = $('[data-z="-600"]'); await scrollTo01($('#s'), 0); const w = far.getBoundingClientRect().width; ok(Math.abs(w - innerWidth) < 2, `far layer does not fill: ${w}`); await scrollTo01($('#s'), 1); ok((await until(() => /-29\d|-300/.test($('[data-rig]').style.transform), 1800)) !== reduced, $('[data-rig]').style.transform); return e; } },
  { id: 'driftLoop', covers: 'parallax.driftLoop', html: () => `<div id="d" style="${box}"></div>`, run: async ({ $, ok, reduced }) => { const e = parallax.driftLoop($('#d')); ok($('#d').getAnimations().length === (reduced ? 0 : 1), 'loop'); return e; } },
  // --- scroll ---
  { id: 'stepScene', covers: 'scroll.stepScene', html: () => tall([1, 2, 3].map((n) => `<div data-step style="height:100vh">${n}</div>`).join('')), run: async ({ $, $$, ok, wait }) => { const seen = []; const e = scroll.stepScene($('#s'), { onStep: (i) => seen.push(i) }); $$('[data-step]')[2].scrollIntoView({ block: 'center' }); await wait(120); ok(seen.at(-1) === 2, `last ${seen}`); $$('[data-step]')[0].scrollIntoView({ block: 'center' }); await wait(120); ok(seen.at(-1) === 0, 'reverse'); return e; } },
  { id: 'horizontalTrack', covers: 'scroll.horizontalTrack', html: () => '<section id="s"><div id="f"><div data-track style="display:flex">' + [1, 2, 3, 4].map((n) => `<a href="#${n}" style="flex:none;width:80vw;height:50vh">${n}</a>`).join('') + '</div></div></section>', run: async ({ $, $$, scrollTo01, wait, ok, reduced }) => { const e = scroll.horizontalTrack($('#s')); if (reduced || innerWidth < 768) { ok($('#f').style.overflowX === 'auto', 'no native scroller'); return e; } await wait(50); await scrollTo01($('#s'), 1); const last = $$('a')[3].getBoundingClientRect(); ok(last.right <= innerWidth + 1, `end not reached ${last.right}`); scrollTo(0, 0); await wait(60); $$('a')[3].focus(); await wait(60); const r = $$('a')[3].getBoundingClientRect(); ok(r.left >= -1 && r.left < innerWidth, 'focused item out of view'); return e; } },
  { id: 'stackSheets', covers: 'scroll.stackSheets', html: () => `<div id="d">${[1, 2, 3].map((n) => `<section style="height:100vh"><div style="height:100%">${n}</div></section>`).join('')}</div>`, run: async ({ $, $$, frames, ok, reduced }) => { const e = scroll.stackSheets($('#d')); ok($$('section')[0].style.position === 'sticky', 'not sticky'); $$('section')[1].scrollIntoView(); await frames(4); if (!reduced && innerWidth > 768) ok(new DOMMatrix(getComputedStyle($$('section')[0].firstElementChild).transform).a < 0.99, 'no recede'); return e; } },
  { id: 'expandFrame', covers: 'scroll.expandFrame', html: () => tall('<div data-frame style="position:sticky;top:0;height:100vh"></div>'), run: async ({ $, scrollTo01, ok, reduced }) => { const e = scroll.expandFrame($('#s')); await scrollTo01($('#s'), 0); if (!reduced) ok(/inset\(1/.test($('[data-frame]').style.clipPath), 'not inset'); await scrollTo01($('#s'), 1); if (!reduced) ok(/^inset\(0(px|%)?/.test($('[data-frame]').style.clipPath), `not open ${$('[data-frame]').style.clipPath}`); return e; } },
  { id: 'colourShift', covers: 'scroll.colourShift', html: () => tall('<div class="c" data-ground="oklch(0.2 0 0)" data-ink="oklch(0.95 0 0)" style="height:100vh"></div>', 200), run: async ({ $, until, ok }) => { const e = scroll.colourShift('.c'); $('.c').scrollIntoView({ block: 'center' }); ok(await until(() => document.documentElement.style.getPropertyValue('--ground').includes('0.2')), 'no change'); return e; } },
  { id: 'drawPath', covers: 'scroll.drawPath', html: () => '<svg id="s" width="300" height="200" viewBox="0 0 300 200"><path d="M0 100 L300 100" stroke="black"></path></svg>', run: async ({ $, until, ok, reduced }) => { const e = scroll.drawPath('#s path'); scrollTo(0, 9999); ok(reduced ? !$('path').style.strokeDashoffset : await until(() => parseFloat($('path').style.strokeDashoffset) === 0, 1800), 'not complete'); return e; } },
  { id: 'routeMarker', covers: 'scroll.routeMarker', html: () => tall('<svg style="position:sticky;top:0" width="300" height="200" viewBox="0 0 300 200"><path id="p" d="M0 100 L300 100" stroke="black"></path><circle id="m" r="4"></circle><g data-at="0.1"></g><g data-at="0.9"></g></svg>'), run: async ({ $, $$, scrollTo01, until, ok }) => { let stop = -1; const e = scroll.routeMarker($('#s'), { path: '#p', marker: '#m', onStop: (i) => (stop = i) }); await scrollTo01($('#s'), 1); ok(await until(() => stop === 1 && $$('[data-passed]').length === 2, 2000), `stop ${stop}`); await scrollTo01($('#s'), 0.3); ok(await until(() => stop === 0, 2000), 'reverse'); return e; }, keeps: true },
  { id: 'velocitySkew', covers: 'scroll.velocitySkew', html: () => `<div id="d" style="${box}"></div>`, run: async ({ $, frames, until, ok, reduced }) => { const e = scroll.velocitySkew($('#d')); let seen = false; for (let i = 0; i < 10; i++) { scrollBy(0, 80); await frames(1); seen ||= /skewY/.test($('#d').style.transform); } ok(seen !== reduced, 'skew'); if (!reduced) ok(await until(() => $('#d').style.transform === 'none'), 'did not settle'); return e; } },
  { id: 'scrubVideo', covers: 'scroll.scrubVideo', html: () => tall('<video id="v" muted playsinline style="position:sticky;top:0"></video>'), run: async ({ $, scrollTo01, ok, reduced }) => { let now = 0; Object.defineProperties($('#v'), { duration: { get: () => 10 }, seeking: { get: () => false }, currentTime: { get: () => now, set: (v) => (now = v) } }); const e = scroll.scrubVideo($('#v'), { trigger: $('#s') }); if (reduced || innerWidth < 768) { ok($('#v').controls, 'no controls'); return e; } await scrollTo01($('#s'), 0.5); ok(Math.abs(now - 5) < 0.4, `time ${now}`); await scrollTo01($('#s'), 0.1); ok(now < 1.6, 'reverse'); return e; } },
  { id: 'assemble', covers: 'scroll.assemble', html: () => tall('<div style="position:sticky;top:0"><b data-from="200,-100,30" data-range="0,0.6">a</b><b data-from="-200,50,-20" data-range="0.4,1">b</b></div>'), run: async ({ $, $$, scrollTo01, until, ok, reduced }) => { const e = scroll.assemble($('#s')); await scrollTo01($('#s'), 1); ok(await until(() => $$('b').every((b) => !b.style.transform || b.style.transform === 'none'), 2000), 'not assembled'); await scrollTo01($('#s'), 0); if (!reduced) ok(await until(() => /translate/.test($$('b')[0].style.transform), 1500), 'reverse'); return e; } },
  // --- micro ---
  { id: 'magnetic', covers: 'micro.magnetic', html: () => '<button id="b" style="width:120px;height:44px">Go</button>', run: async ({ $, pointer, until, ok, reduced }) => { const e = micro.magnetic($('#b')); const [px, py] = at($('#b')); pointer(document, 'pointermove', px + 40, py); ok((await until(() => parseFloat($('#b').style.translate) > 4, 700)) !== reduced, 'pull'); pointer(document, 'pointermove', px + 600, py); await until(() => Math.abs(parseFloat($('#b').style.translate) || 0) < 0.1, 1500); return e; } },
  { id: 'directionalFill', covers: 'micro.directionalFill', html: () => '<a id="a" href="#x" style="display:block;width:200px;height:60px;position:relative"><span data-fill></span>Go</a>', run: async ({ $, pointer, until, ok }) => { const e = micro.directionalFill($('#a')); const r = $('#a').getBoundingClientRect(); pointer($('#a'), 'pointerenter', r.left + 1, r.top + 30); ok(/^inset\(0(px)?\)$/.test($('[data-fill]').style.clipPath), $('[data-fill]').style.clipPath); pointer($('#a'), 'pointerleave', r.right, r.top + 30); ok(await until(() => $('[data-fill]').style.clipPath.includes('100%')), 'stays'); return e; } },
  { id: 'movingIndicator', covers: 'micro.movingIndicator', html: () => '<nav id="n"><i data-marker="line" style="height:2px;background:red"></i><a href="#a" aria-current="page">First</a> <a href="#b">Second one</a></nav>', keeps: true, run: async ({ $, $$, wait, ok }) => { const e = micro.movingIndicator($('#n')); await wait(60); const w = parseFloat($('[data-marker]').style.width); $$('a')[0].removeAttribute('aria-current'); $$('a')[1].setAttribute('aria-current', 'page'); await wait(200); ok(parseFloat($('[data-marker]').style.width) > w, 'did not move'); return e; } },
  { id: 'pressFeedback', covers: 'micro.pressFeedback', html: () => '<button id="b">Go</button>', run: async ({ $, pointer, wait, ok, reduced }) => { const e = micro.pressFeedback($('#b')); pointer($('#b'), 'pointerdown', 0, 0); await wait(120); ok((new DOMMatrix(getComputedStyle($('#b')).transform).a < 0.99) !== reduced, 'press'); pointer($('#b'), 'pointerup', 0, 0); return e; } },
  { id: 'statusButton', covers: 'micro.statusButton', html: () => '<div><button id="b" data-busy="Saving" data-done="Saved" data-failed="Not saved"><span data-label>Save</span></button></div>', run: async ({ $, until, ok }) => { let calls = 0; let fail = false; const e = micro.statusButton($('#b'), () => (calls++, new Promise((y_, n) => setTimeout(fail ? n : y_, 260))), { hold: 100 }); $('#b').click(); $('#b').click(); ok(await until(() => $('#b').dataset.state === 'busy'), 'busy'); ok(await until(() => $('#b').dataset.state === 'done'), 'done'); ok(calls === 1, `double submit ${calls}`); await until(() => $('#b').dataset.state === 'idle'); fail = true; $('#b').click(); ok(await until(() => $('#b').dataset.state === 'failed'), 'failed'); ok($('[role=status]').textContent === 'Not saved', 'announce'); return e; } },
  { id: 'swapText', covers: 'micro.swapText', html: () => '<p><span id="t">One</span></p>', keeps: true, run: async ({ $, until, ok }) => { micro.swapText($('#t'), 'Two'); micro.swapText($('#t'), 'Three'); ok(await until(() => $('#t').textContent === 'Three'), $('#t').textContent); } },
  { id: 'contextCursor', covers: 'micro.contextCursor', html: () => `<a id="a" href="#x" data-cursor="View" style="display:block;${box}">x</a>`, run: async ({ $, pointer, ok, reduced }) => { const e = micro.contextCursor(document.body); const [px, py] = at($('#a')); pointer($('#a'), 'pointermove', px, py); const tag = document.querySelector('.uf-cursor'); ok(reduced ? !tag : tag.textContent === 'View' && tag.style.visibility === 'visible', 'label'); return e; } },
  ...['details', 'button'].map((kind) => ({
    id: `disclosure ${kind}`,
    covers: 'micro.disclosure',
    keeps: true,
    html: () => (kind === 'details' ? '<details id="d"><summary>More</summary><p>Text inside here</p></details>' : '<button id="d" aria-expanded="false" aria-controls="p">More</button><div id="p" hidden><p>Text inside here</p></div>'),
    async run({ $, until, wait, ok }) {
      const e = micro.disclosure($('#d'));
      const trigger = kind === 'details' ? $('summary') : $('#d');
      const shown = () => (kind === 'details' ? $('#d').open : !$('#p').hidden);
      trigger.click();
      await wait(30);
      trigger.click();
      await wait(30);
      trigger.click();
      await wait(300);
      ok(shown(), 'should be open after three clicks');
      trigger.click();
      ok(await until(() => !shown()), 'did not close');
      return e;
    },
  })),
  { id: 'dialogMotion', covers: 'micro.dialogMotion', html: () => '<button id="b">Open</button><dialog id="d"><button data-close>Close</button></dialog>', run: async ({ $, until, wait, ok }) => { const e = micro.dialogMotion($('#d')); $('#b').focus(); e.open(); ok($('#d').open && $('#d').contains(document.activeElement), 'focus not inside'); await wait(60); $('[data-close]').click(); ok(await until(() => !$('#d').open), 'still open'); await wait(30); ok(document.activeElement === $('#b'), 'focus not returned'); return e; } },
  { id: 'tabsMotion', covers: 'micro.tabsMotion', keeps: true, html: () => '<div id="d"><div role="tablist"><button role="tab" aria-selected="true" aria-controls="p1">A</button><button role="tab" aria-selected="false" aria-controls="p2">B</button></div><div role="tabpanel" id="p1">a</div><div role="tabpanel" id="p2">b</div></div>', run: async ({ $, $$, key, ok }) => { const e = micro.tabsMotion($('#d')); ok($('#p2').hidden, 'both shown'); key($$('[role=tab]')[0], 'ArrowRight'); ok(!$('#p2').hidden && $('#p1').hidden && document.activeElement === $$('[role=tab]')[1], 'arrow key'); key($$('[role=tab]')[1], 'ArrowRight'); ok(!$('#p1').hidden, 'wrap'); return e; } },
  { id: 'toastStack', covers: 'micro.toastStack', html: () => '<div id="t"></div>', settle: 250, run: async ({ $, $$, until, ok }) => { let undone = false; const e = micro.toastStack($('#t'), { life: 5000 }); e.show('Deleted', { action: 'Undo', onAction: () => (undone = true) }); e.show('b'); e.show('c'); e.show('d'); ok(await until(() => $$('[data-toast]').length === 3, 1000), `count ${$$('[data-toast]').length}`); const f = e.show('e', { action: 'Undo', onAction: () => (undone = true) }); $('[data-toast] button').click(); ok(undone, 'action'); f.dismiss(); return e; } },
  { id: 'tooltip', covers: 'micro.tooltip', html: () => '<button id="b" data-tip="Archive">A</button>', run: async ({ $, pointer, key, until, ok }) => { const e = micro.tooltip(document.body, { delay: 20 }); const tip = document.querySelector('.uf-tip'); pointer($('#b'), 'pointerover', ...at($('#b'))); ok(await until(() => tip.style.visibility === 'visible' && tip.textContent === 'Archive'), 'not shown'); ok($('#b').getAttribute('aria-describedby') === tip.id, 'not described'); key(document.body, 'Escape'); ok(tip.style.visibility === 'hidden', 'Escape'); return e; } },
  { id: 'fieldFeedback', covers: 'micro.fieldFeedback', html: () => '<label id="f">Mail <input type="email" required><span id="m" data-message></span></label>', run: async ({ $, ok }) => { const e = micro.fieldFeedback($('#f')); const i = $('input'); const type = (v) => ((i.value = v), i.dispatchEvent(new Event('input'))); type('abc'); ok(!$('#m').textContent, 'scolded while typing'); i.dispatchEvent(new Event('blur')); ok($('#m').textContent && i.getAttribute('aria-invalid') === 'true', 'no message'); type('a@b.co'); ok(!$('#m').textContent && i.getAttribute('aria-invalid') === 'false', 'not cleared'); type(''); return e; } },
  { id: 'reorderList', covers: 'micro.reorderList', keeps: true, html: () => `<div><ul id="l">${['a', 'b', 'c'].map((n) => `<li data-name="${n}" style="height:40px"><button data-handle>${n}</button></li>`).join('')}</ul></div>`, run: async ({ $, $$, key, ok }) => { let moved = null; const e = micro.reorderList($('#l'), { onChange: (r, a, b) => (moved = [a, b]) }); const h = $$('[data-handle]')[0]; key(h, ' '); key(h, 'ArrowDown'); key(h, 'ArrowDown'); key(h, ' '); const order = () => $$('li').map((n) => n.dataset.name).join(''); ok(order() === 'bca' && String(moved) === '0,2', `${order()} ${moved}`); const g = $$('[data-handle]')[2]; g.setPointerCapture = () => {}; const r = g.getBoundingClientRect(); const send = (t, py) => g.dispatchEvent(new PointerEvent(t, { bubbles: true, cancelable: true, clientX: r.left, clientY: py, pointerId: 1 })); send('pointerdown', r.top); send('pointermove', r.top - 50); send('pointermove', r.top - 90); send('pointerup', r.top - 90); ok(order() === 'abc', `drag ${order()}`); return e; } },
  { id: 'copyButton', covers: 'micro.copyButton', html: () => '<button id="b" data-copy="npx skills"><span data-label>Copy</span></button>', run: async ({ $, until, ok }) => { let got; Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async (v) => (got = v) } }); const e = micro.copyButton($('#b')); $('#b').click(); ok(await until(() => $('#b').dataset.state === 'done'), 'state'); ok(got === 'npx skills', got); return e; } },
  { id: 'countTo', covers: 'micro.countTo', html: () => '<p id="n">5,106 m</p>', run: async ({ $, scrollTo01, until, wait, ok }) => { const e = micro.countTo($('#n')); await scrollTo01($('#n'), 0.6, 'cover'); await wait(420); ok(await until(() => $('#n').textContent === '5,106 m'), $('#n').textContent); return e; } },
  { id: 'dragTrack', covers: 'micro.dragTrack', html: () => `<div id="t" style="display:flex;overflow-x:auto;width:300px">${[1, 2, 3, 4].map((n) => `<div style="flex:none;width:200px;height:80px">${n}</div>`).join('')}</div>`, run: async ({ $, pointer, until, ok }) => { const e = micro.dragTrack($('#t')); pointer($('#t'), 'pointerdown', 200, 20); pointer(window, 'pointermove', 150, 20); pointer(window, 'pointermove', 80, 20); ok($('#t').scrollLeft >= 115, `left ${$('#t').scrollLeft}`); pointer(window, 'pointerup', 80, 20); await until(() => $('#t').style.scrollSnapType === '', 2500); return e; } },
  // --- transitions ---
  { id: 'sharedElement', covers: 'transitions.sharedElement', keeps: true, html: ({ pics }) => `<img id="a" src="${pics[0]}" alt="">`, run: async ({ $, root, pics, ok }) => { await transitions.sharedElement($('#a'), () => (root.innerHTML = `<img id="b" src="${pics[0]}" alt="">`), { to: () => $('#b') }); ok($('#b') && !$('#b').style.viewTransitionName, 'name left'); } },
  { id: 'iris', covers: 'transitions.iris', keeps: true, html: () => '<p>a</p>', run: async ({ root, ok }) => { await transitions.iris(() => (root.innerHTML = '<p>b</p>')); ok(root.textContent === 'b' && !document.head.textContent.includes('uf-iris'), 'style left'); } },
  { id: 'directional', covers: 'transitions.directional', keeps: true, html: () => '<p>a</p>', run: async ({ root, ok }) => { await transitions.directional(() => (root.innerHTML = '<p>b</p>'), { direction: -1 }); ok(root.textContent === 'b', 'content'); } },
  { id: 'curtain', covers: 'transitions.curtain', keeps: true, html: () => '<p>a</p>', run: async ({ ok }) => { const n = document.body.children.length; await transitions.curtain(() => Promise.reject(new Error('route failed'))).catch(() => {}); ok(document.body.children.length === n, 'left behind a curtain after an error'); } },
  { id: 'flip', covers: 'transitions.flip', keeps: true, html: () => '<ul id="l"><li data-key="1">1</li><li data-key="2">2</li></ul>', run: async ({ $, $$, ok, reduced }) => { const f = transitions.flip(() => $$('li'), () => $('#l').prepend($$('li')[1])); if (!reduced) ok($$('li')[0].getAnimations().length === 1, 'no motion'); await f.finished; ok($$('li')[0].dataset.key === '2', 'order'); return f; } },
  // --- webgl ---
  ...[
    ['depthPhoto', (n, p) => webgl.depthPhoto(n, { depth: p[1] })],
    ['displaceImage', (n) => webgl.displaceImage(n)],
    ['waterSurface', (n) => webgl.waterSurface(n, { horizon: 0.6 })],
    ['fogField', (n) => webgl.fogField(n)],
  ].map(([name, make]) => ({
    id: name,
    covers: `webgl.${name}`,
    html: ({ pics }) => `<div id="d" style="${box};position:relative;overflow:hidden"><img src="${pics[0]}" alt="" style="width:100%;height:100%"></div>`,
    async run({ $, pics, until, wait, ok, reduced }) {
      $('#d').scrollIntoView({ block: 'center' });
      const e = make($('#d'), pics);
      const drawn = await until(() => $('canvas'), reduced ? 200 : 1500);
      if (name !== 'fogField') ok(drawn !== reduced, `canvas ${drawn}`);
      if (drawn) {
        await wait(120);
        const c = document.createElement('canvas');
        c.width = c.height = 8;
        await new Promise((r) => requestAnimationFrame(r));
        ok($('canvas').width > 0 && !$('canvas').getContext('webgl2').getError(), 'GL error');
      }
      return e;
    },
  })),
  { id: 'dissolve', covers: 'webgl.dissolve', keeps: true, html: ({ pics }) => `<div id="d" style="${box};position:relative"><img src="${pics[0]}" alt="a" style="width:100%"></div>`, run: async ({ $, pics, until, ok }) => { const e = webgl.dissolve($('#d'), { duration: 150 }); $('#d').scrollIntoView(); e.go(pics[1]); await e.go(pics[2], { alt: 'c' }); ok(await until(() => $('img').src === pics[2] && $('img').alt === 'c' && !$('canvas')), 'end state'); return e; } },
  // --- three ---
  { id: 'terrainScene', covers: 'three.terrainScene', html: () => `<div id="d" style="${box}"></div>`, run: async ({ $, wait, ok }) => { $('#d').scrollIntoView({ block: 'center' }); const e = three.terrainScene($('#d'), { height: (a, b) => Math.max(0, 5 - Math.hypot(a, b) * 0.6), detail: 40 }); await wait(150); ok(e.stage.renderer.info.render.triangles > 1000, 'nothing drawn'); return e; } },
  { id: 'explodedModel', covers: 'three.explodedModel', html: () => `<div id="d" style="${box}"></div>`, run: async ({ $, key, until, ok }) => { $('#d').scrollIntoView({ block: 'center' }); const { Group, Mesh, BoxGeometry, MeshStandardMaterial } = await import('three'); const g = new Group(); for (const dir of [-1, 1]) { const m = new Mesh(new BoxGeometry(1, 1, 1), new MeshStandardMaterial()); m.userData.explode = [dir * 2, 0, 0]; g.add(m); } const e = three.explodedModel($('#d'), { model: g }); e.set(1); ok(await until(() => Math.abs(g.children[1].position.x - 2) < 0.05), 'did not separate'); key($('#d'), 'ArrowRight'); return e; } },
  { id: 'pointsMorph', covers: 'three.pointsMorph', html: () => `<div id="d" style="${box}"></div>`, run: async ({ $, wait, ok }) => { $('#d').scrollIntoView({ block: 'center' }); const shapes = { a: new Float32Array(300).map(() => Math.random()), b: new Float32Array(300).map(() => -Math.random()) }; const e = three.pointsMorph($('#d'), { shapes }); await wait(60); e.to('b'); await wait(100); e.to('a'); await wait(100); ok(e.stage.renderer.info.render.points === 100, 'points'); return e; } },
  // --- libraries ---
  { id: 'gsapStory', covers: 'gsap.gsapStory', keeps: true, html: () => '<section id="s" style="height:100vh"><b id="b">x</b></section>', run: async ({ $, wait, until, ok, reduced }) => { const e = gsapStory($('#s'), ({ timeline, select }) => timeline.to(select('#b'), { x: 200 }), { scrub: true }); await wait(80); scrollTo(0, 99999); await wait(150); ok((await until(() => x($('#b')) > 150, 800)) !== reduced, 'timeline'); e.destroy(); ok(x($('#b')) === 0 && !document.querySelector('.pin-spacer'), 'not reverted'); return e; } },
  { id: 'gsapStory-track', covers: 'gsap.gsapStory', keeps: true, html: () => '<div id="t" style="height:300vh"><section id="s" style="height:100vh;position:sticky;top:0"><b id="b">x</b></section></div>', run: async ({ $, wait, until, ok, reduced }) => { let undone = 0; const e = gsapStory($('#s'), ({ timeline, select }) => { timeline.to(select('#b'), { x: 200 }); return () => undone++; }, { track: '#t', scrub: true }); await wait(80); ok(!document.querySelector('.pin-spacer'), 'pinned by script'); scrollTo(0, 99999); await wait(150); ok((await until(() => x($('#b')) > 150, 800)) !== reduced, 'timeline'); e.destroy(); ok(x($('#b')) === 0 && undone === (reduced ? 0 : 1), 'not reverted'); return e; } },
  { id: 'smoothScroll', covers: 'lenis.smoothScroll', run: async ({ ok, reduced }) => { const e = smoothScroll(); ok(Boolean(e.lenis) !== reduced, 'lenis state'); return e; } },
  {
    id: 'bindKubai',
    covers: 'icons.bindKubai',
    keeps: true,
    html: () => '<button id="b"></button>',
    async run({ $, until, ok }) {
      const icon = createIcon(BellData, { trigger: 'none', size: 24 });
      const controller = kubaiAnimate(icon, BellData);
      $('#b').append(icon);
      const e = icons.bindKubai(icon, { controller });
      $('#b').click();
      ok(await until(() => controller.hovered), 'press did not play');
      ok(await until(() => !controller.hovered), 'did not rest');
      return e;
    },
  },
  {
    id: 'respectMotion',
    html: () => '<p id="t">x</p>',
    async run({ ok, reduced }) {
      let on = 0;
      const e = respectMotion(() => (on++, { destroy: () => on-- }));
      ok(on === (reduced ? 0 : 1), 'state');
      e.destroy();
      ok(on === 0, 'left on');
      return e;
    },
  },
  {
    id: 'react useMotion in StrictMode',
    html: () => '',
    async run({ root, $, until, ok, wait }) {
      let live = 0;
      const lazy = { mounted: 0 };
      function Demo() {
        const a = useMotion((node) => (live++, [micro.pressFeedback(node), () => live--]));
        const [b] = useLazyMotion(async () => ({ value: 1 }), () => (lazy.mounted++, { destroy: () => lazy.mounted-- }));
        return createElement('div', null, createElement('button', { ref: a }, 'x'), createElement('i', { ref: b }, 'y'));
      }
      const host = document.createElement('div');
      root.append(host);
      const app = createRoot(host);
      app.render(createElement(StrictMode, null, createElement(Demo)));
      ok(await until(() => $('button')), 'not rendered');
      $('i').scrollIntoView();
      ok(await until(() => lazy.mounted === 1), `lazy ${lazy.mounted}`);
      ok(live === 1, `${live} effects alive in StrictMode`);
      app.unmount();
      await wait(60);
      host.remove();
      ok(live === 0 && lazy.mounted === 0, `left ${live} ${lazy.mounted}`);
    },
  },
  {
    id: 'react useIconMotion',
    html: () => '',
    async run({ root, $, until, ok, wait }) {
      const seen = [];
      function Demo() {
        const [host, hover] = useIconMotion({ on: ['press', 'visible'], hold: 80 });
        seen.push(hover);
        return createElement('button', { ref: host }, createElement(Bell, { hover, size: 20 }), 'Alerts');
      }
      const host = document.createElement('div');
      root.append(host);
      const app = createRoot(host);
      app.render(createElement(Demo));
      ok(await until(() => $('button svg')), 'icon missing');
      await wait(60);
      $('button').click();
      ok(await until(() => seen.at(-1) === true, 500), 'press did not play');
      ok(await until(() => seen.at(-1) === false, 800), 'did not rest');
      app.unmount();
      host.remove();
    },
  },
  {
    id: 'motion components',
    html: () => '',
    async run({ root, until, ok, wait }) {
      const host = document.createElement('div');
      root.append(host);
      const app = createRoot(host);
      const view = (items) => app.render(<MotionRoot duration={0.05}><MovingList items={items} render={(i) => i.name} /><ScrollStyle styles={{ x: [0, 100] }}><b>z</b></ScrollStyle></MotionRoot>);
      view([{ id: 1, name: 'a' }, { id: 2, name: 'b' }]);
      ok(await until(() => host.querySelectorAll('li').length === 2), 'list');
      view([{ id: 2, name: 'b' }]);
      ok(await until(() => host.querySelectorAll('li').length === 1), 'exit never finished');
      app.unmount();
      await wait(30);
      host.remove();
    },
  },
  {
    id: 'fiber stage',
    html: () => '',
    async run({ root, until, ok, wait }) {
      const host = document.createElement('div');
      host.style.cssText = box;
      root.append(host);
      host.scrollIntoView({ block: 'center' });
      const app = createRoot(host);
      const trigger = { current: root };
      app.render(<Stage label="A cube"><mesh><boxGeometry /><meshBasicMaterial /></mesh><ScrollCamera trigger={trigger} range="cover" keys={[{ at: 0, position: [0, 0, 5], look: [0, 0, 0] }, { at: 1, position: [0, 2, 5], look: [0, 0, 0] }]} /></Stage>);
      ok(await until(() => host.querySelector('canvas')), 'no canvas');
      ok(host.querySelector('[role=img]').getAttribute('aria-label') === 'A cube', 'label');
      app.unmount();
      await wait(700);
      host.remove();
    },
  },
  // --- what a page owns must come back as it was ---
  {
    id: 'react keeps its text after a reveal',
    html: () => '',
    async run({ root, $, until, ok, reduced, scrollTo01 }) {
      const host = document.createElement('div');
      root.append(host);
      let set;
      let clicks = 0;
      function Demo() {
        const [state, change] = useState({ n: 1, extra: true });
        set = change;
        const title = useMotion((node) => text.revealText(node, { by: 'lines' }));
        return <h2 ref={title}>From {state.n} euro {state.extra && <i>today</i>} <b onClick={() => clicks++}>book</b></h2>;
      }
      const app = createRoot(host);
      app.render(<StrictMode><Demo /></StrictMode>);
      ok(await until(() => (reduced ? $('b') : $('[data-uf]'))), 'not mounted');
      const b = $('b');
      set({ n: 2, extra: false }); // while the words are still split
      ok(await until(() => !$('i')), 'could not remove an element during the reveal');
      await scrollTo01($('h2'), 0.6, 'cover');
      ok(await until(() => !$('[data-uf]')), 'still split');
      ok($('b') === b, 'React lost its element');
      b.click();
      ok(clicks === 1, `handler ran ${clicks} times`);
      set({ n: 3, extra: true });
      ok(await until(() => $('i')), 'could not add an element');
      ok($('h2').textContent === 'From 3 euro today book', $('h2').textContent);
      app.unmount();
      host.remove();
    },
  },
  {
    id: 'react survives an effect that fails',
    html: () => '',
    async run({ root, $, until, ok }) {
      let seen = 0;
      const catcher = (e) => (e.preventDefault(), e.stopImmediatePropagation(), seen++);
      addEventListener('error', catcher, true);
      const host = document.createElement('div');
      root.append(host);
      const Demo = () => <p ref={useMotion(() => { throw new Error('planted'); })}>Still here</p>;
      const app = createRoot(host);
      app.render(<Demo />);
      const shown = await until(() => $('p')?.textContent === 'Still here', 800);
      await until(() => seen, 300);
      removeEventListener('error', catcher, true);
      ok(shown && $('p'), 'the page went blank');
      ok(seen === 1, `reported ${seen} times`);
      app.unmount();
      host.remove();
    },
  },
  {
    id: 'a failing frame job leaves the others running',
    html: () => '',
    async run({ until, ok }) {
      let seen = 0;
      const catcher = (e) => (e.preventDefault(), e.stopImmediatePropagation(), seen++);
      addEventListener('error', catcher, true);
      let count = 0;
      const stopBad = onFrame(() => { throw new Error('planted'); });
      const stopGood = onFrame(() => count++);
      const fine = await until(() => count > 4, 800);
      stopBad();
      stopGood();
      removeEventListener('error', catcher, true);
      ok(fine, `ran ${count} times`);
      ok(seen === 1, `reported ${seen} times`);
    },
  },
  {
    id: 'a heading below the fold does not flash',
    html: () => '<div style="height:180vh"></div><h2 id="t" style="height:300px">Later on</h2><div style="height:100vh"></div>',
    async run({ $, wait, frames, until, ok, reduced }) {
      const e = text.revealText($('#t'), { by: 'words' });
      if (reduced) return e;
      await wait(4200); // longer than any hold
      const top = $('#t').getBoundingClientRect().top + scrollY;
      scrollTo(0, top - innerHeight + 12);
      await frames(4);
      const opacity = getComputedStyle($('[data-uf]')).opacity;
      ok(opacity === '0', `first pixel shows the finished text (opacity ${opacity})`);
      scrollTo(0, top - innerHeight + 260);
      ok(await until(() => !$('[data-uf]')), 'never revealed');
      return e;
    },
  },
  { id: 'copyButton keeps an icon', html: () => '<button id="b" data-copy="x"><svg width="9" height="9"><title>Copy</title></svg> Copy link</button>', run: async ({ $, until, ok }) => { Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async () => {} } }); const e = micro.copyButton($('#b')); $('#b').click(); ok(await until(() => $('#b').dataset.state === 'done'), 'state'); ok($('#b svg title'), 'icon gone'); return e; } },
  { id: 'statusButton keeps an icon', html: () => '<button id="b" data-busy="Saving"><svg width="9" height="9"></svg>Save</button>', run: async ({ $, ok }) => { const svg = $('svg'); micro.statusButton($('#b'), async () => {}).destroy(); ok($('svg') === svg, 'icon replaced'); return micro.statusButton($('#b'), async () => {}); } },
  { id: 'scrambleText keeps nested markup', html: () => '<p id="t">28.5 <a href="#n">N</a> 84.3 E</p>', run: async ({ $, scrollTo01, wait, ok }) => { const a = $('a'); const e = text.scrambleText($('#t'), { duration: 150 }); await scrollTo01($('#t'), 0.6, 'cover'); await wait(300); ok($('a') === a, 'link replaced'); ok($$text($('#t')) === '28.5 N 84.3 E', $$text($('#t'))); return e; } },
  { id: 'tooltip keeps an existing description', html: () => '<p id="h">Help</p><button id="b" aria-describedby="h" data-tip="Archive">A</button>', run: async ({ $, pointer, until, ok }) => { const e = micro.tooltip(document.body, { delay: 20 }); pointer($('#b'), 'pointerover', ...at($('#b'))); ok(await until(() => /^h uf-tip/.test($('#b').getAttribute('aria-describedby'))), $('#b').getAttribute('aria-describedby')); return e; } },
  { id: 'dragTrack destroyed during a drag', html: () => `<div id="t" style="display:flex;overflow-x:auto;width:300px;scroll-snap-type:x mandatory">${[1, 2, 3].map((n) => `<div style="flex:none;width:200px;height:80px">${n}</div>`).join('')}</div>`, run: async ({ $, pointer }) => { const e = micro.dragTrack($('#t')); pointer($('#t'), 'pointerdown', 100, 20); pointer(window, 'pointermove', 180, 20); pointer(window, 'pointermove', 240, 20); return e; } },
  { id: 'compare on a range without limits', html: ({ pics }) => `<div id="d" style="${box};position:relative"><img src="${pics[0]}" alt=""><img data-top src="${pics[1]}" alt=""><input type="range" aria-label="Seam"></div>`, run: async ({ $, ok }) => { const e = image.compare($('#d')); ok($('#d').style.getPropertyValue('--seam') === '50%', $('#d').style.getPropertyValue('--seam')); return e; } },
  { id: 'drawPath once on a very tall drawing', html: () => '<svg id="s" width="40" height="6000" style="display:block"><path d="M9 0 L9 6000" stroke="black"></path></svg>', run: async ({ $, until, ok, reduced }) => { const e = scroll.drawPath('#s path', { once: true }); scrollTo(0, 2500); ok(reduced || (await until(() => parseFloat($('path').style.strokeDashoffset) === 0, 1200)), `never drawn: ${$('path').style.strokeDashoffset}`); return e; } },
];
