// Browser verification with Playwright. Everything reported here was observed in a real page load.

import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { domChecks, integrityChecks, targetChecks } from './dom-checks.js';
import { catalogue } from './scan.node.js';

export const VIEWPORTS = {
  320: { width: 320, height: 640, touch: true },
  375: { width: 375, height: 812, touch: true },
  390: { width: 390, height: 844, touch: true },
  430: { width: 430, height: 932, touch: true },
  768: { width: 768, height: 1024, touch: true },
  1024: { width: 1024, height: 768 },
  1280: { width: 1280, height: 800 },
  1440: { width: 1440, height: 900 },
  1920: { width: 1920, height: 1080 },
};

/** Finds Playwright in the project first, then beside this file. Returns null when it is not installed. */
export async function findPlaywright(project = process.cwd()) {
  for (const base of [path.join(path.resolve(project), 'package.json'), import.meta.url]) {
    const require = createRequire(base);
    for (const name of ['playwright', '@playwright/test', 'playwright-core']) {
      try {
        const module = await import(require.resolve(name));
        const api = module.chromium ? module : module.default;
        if (api?.chromium) return api;
      } catch {
        // not here, try the next place
      }
    }
  }
  return null;
}

const settle = (page) => page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(done, 250)))));

/** Scrolls through the page so lazy images and scroll scenes initialise, then returns to the top. */
async function walkThrough(page) {
  await page.evaluate(async () => {
    const step = innerHeight * 0.8;
    const root = document.documentElement;
    const previous = root.style.scrollBehavior;
    root.style.scrollBehavior = 'auto';
    for (let y = 0, n = 0; y < root.scrollHeight && n < 60; y += step, n++) {
      scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 40));
    }
    await Promise.race([Promise.all([...document.images].map((i) => (i.complete ? 0 : i.decode().catch(() => 0)))), new Promise((r) => setTimeout(r, 2500))]);
    scrollTo(0, 0);
    root.style.scrollBehavior = previous;
  });
  await settle(page);
}

async function atViewport(browser, url, size, options) {
  const view = VIEWPORTS[size];
  const context = await browser.newContext({ viewport: { width: view.width, height: view.height }, hasTouch: Boolean(view.touch), isMobile: Boolean(view.touch), deviceScaleFactor: 1 });
  const page = await context.newPage();
  const consoleErrors = [];
  const failed = [];
  page.on('console', (m) => m.type() === 'error' && consoleErrors.push(m.text().slice(0, 200)));
  page.on('pageerror', (e) => consoleErrors.push(`Uncaught: ${e.message.slice(0, 200)}`));
  page.on('response', (r) => r.status() >= 400 && failed.push(`${r.status()} ${r.url()}`));
  await page.addInitScript(() => {
    window.__uf = { cls: 0, lcp: 0, long: 0 };
    try {
      new PerformanceObserver((l) => l.getEntries().forEach((e) => !e.hadRecentInput && (window.__uf.cls += e.value))).observe({ type: 'layout-shift', buffered: true });
      new PerformanceObserver((l) => l.getEntries().forEach((e) => (window.__uf.lcp = e.startTime))).observe({ type: 'largest-contentful-paint', buffered: true });
      new PerformanceObserver((l) => l.getEntries().forEach((e) => (window.__uf.long += Math.max(0, e.duration - 50)))).observe({ type: 'longtask', buffered: true });
    } catch {}
  });
  await page.goto(url, { waitUntil: 'load', timeout: 30_000 });
  await settle(page);
  const shots = [];
  const shoot = async (label, full = false) => {
    if (!options.out) return;
    const file = path.join(options.out, `${options.name}-${size}-${label}.png`);
    await page.screenshot({ path: file, fullPage: full, timeout: 30_000 });
    shots.push(file);
  };
  await shoot('top');
  const performance = await page.evaluate(() => {
    const nav = performance.getEntriesByType('navigation')[0];
    const bytes = performance.getEntriesByType('resource').reduce((n, r) => n + (r.transferSize || 0), nav?.transferSize ?? 0);
    return { lcp: Math.round(window.__uf.lcp) || null, blocking: Math.round(window.__uf.long), kilobytes: Math.round(bytes / 1024), nodes: document.querySelectorAll('*').length };
  });
  await walkThrough(page);
  performance.cls = Number((await page.evaluate(() => window.__uf.cls)).toFixed(4));
  const integrity = await page.evaluate(integrityChecks);
  const slop = await page.evaluate(domChecks);
  const smallTargets = await page.evaluate(targetChecks);
  if (options.positions) {
    const height = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
    for (const p of options.positions) {
      await page.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), Math.round(height * p));
      await page.waitForTimeout(500);
      await shoot(`scroll${Math.round(p * 100)}`);
    }
    await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
  }
  if (options.fullPage) await shoot('full', true);
  await context.close();
  return { size, consoleErrors: [...new Set(consoleErrors)], failed: [...new Set(failed)], performance, integrity, slop, smallTargets, shots };
}

/** Tabs through the page: focus must move, stay visible and never get stuck. */
async function keyboard(browser, url) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();
  await page.goto(url, { waitUntil: 'load' });
  await settle(page);
  const total = await page.evaluate(() => [...document.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select, textarea, [tabindex="0"]')].filter((e) => e.offsetParent && !e.closest('[inert], dialog:not([open])')).length);
  const visited = new Set();
  const invisible = [];
  let stuck = 0;
  let last = '';
  for (let i = 0; i < Math.min(total + 2, 45); i++) {
    await page.keyboard.press('Tab');
    const info = await page.evaluate(() => {
      const e = document.activeElement;
      if (!e || e === document.body) return null;
      e.dataset.ufSeen ??= String(Math.random());
      const s = getComputedStyle(e);
      const parentRing = e.parentElement && getComputedStyle(e.parentElement).outlineStyle !== 'none';
      const ring = (s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 1) || s.boxShadow !== 'none' || parentRing || (e.labels?.[0] && getComputedStyle(e.labels[0]).outlineStyle !== 'none');
      const r = e.getBoundingClientRect();
      return { key: e.dataset.ufSeen, ring, onScreen: r.width > 0 && r.bottom > 0 && r.top < innerHeight, label: `${e.tagName.toLowerCase()} "${(e.innerText || e.getAttribute('aria-label') || '').trim().slice(0, 30)}"` };
    });
    if (!info) continue;
    if (info.key === last) stuck++;
    last = info.key;
    visited.add(info.key);
    if (!info.ring) invisible.push(info.label);
  }
  await context.close();
  return { focusable: total, visited: visited.size, stuck: stuck > 3, withoutVisibleFocus: [...new Set(invisible)] };
}

/** Under reduced motion, content must be visible and nothing may keep running. */
async function reducedMotion(browser, url) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto(url, { waitUntil: 'load' });
  await walkThrough(page);
  await page.waitForTimeout(600);
  const result = await page.evaluate(() => {
    const running = document.getAnimations().filter((a) => a.playState === 'running' && (a.effect?.getComputedTiming().duration ?? 0) > 50).map((a) => `${a.animationName ?? a.transitionProperty ?? a.id ?? 'animation'} on ${a.effect?.target?.className || a.effect?.target?.tagName}`);
    const hidden = [...document.querySelectorAll('h1,h2,h3,p,li')].filter((e) => {
      if (!e.textContent.trim() || e.closest('dialog, [hidden], [aria-hidden="true"], [popover], details:not([open])')) return false;
      let o = 1;
      for (let n = e; n; n = n.parentElement) o *= Number(getComputedStyle(n).opacity);
      return o < 0.05 && getComputedStyle(e).display !== 'none';
    }).map((e) => e.textContent.trim().slice(0, 40));
    return { running: [...new Set(running)].slice(0, 8), hiddenContent: hidden.slice(0, 8) };
  });
  await context.close();
  return result;
}

/** With scripts off the headline and copy must still be there. Only meaningful for server-rendered pages. */
async function withoutScript(browser, url) {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto(url, { waitUntil: 'load' });
  const text = (await page.locator('body').innerText()).trim();
  await context.close();
  return { words: text.split(/\s+/).filter(Boolean).length };
}

/** Fast scroll down, back up and mid-way interruption. Looks for errors and for scenes that do not return to their start. */
async function scrollStress(browser, url) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(url, { waitUntil: 'load' });
  await walkThrough(page);
  await page.waitForTimeout(900);
  // the elements themselves are remembered: a finished text reveal removes its spans, which would shift a list
  const sceneElements = await page.evaluate(() => {
    const nodes = [...document.querySelectorAll('[data-uf-scene], [data-uf-scene] *')].slice(0, 80);
    window.__ufScene = nodes.map((e) => [e, getComputedStyle(e).transform]);
    return nodes.length;
  });
  const frames = await page.evaluate(async () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    const times = [];
    let t0 = performance.now();
    const go = (from, to, steps) => new Promise((done) => {
      let i = 0;
      const tick = (now) => {
        times.push(now - t0);
        t0 = now;
        scrollTo({ top: from + ((to - from) * ++i) / steps, behavior: 'instant' });
        i < steps ? requestAnimationFrame(tick) : done();
      };
      requestAnimationFrame(tick);
    });
    await go(0, max, 45);
    await go(max, max * 0.4, 12);
    await go(max * 0.4, max * 0.8, 10);
    await go(max * 0.8, 0, 30);
    times.sort((a, b) => a - b);
    return { median: Number(times[times.length >> 1].toFixed(1)), p95: Number(times[Math.floor(times.length * 0.95)].toFixed(1)) };
  });
  await page.waitForTimeout(1500);
  const drift = await page.evaluate(() => {
    const parse = (m) => (m.match(/-?[\d.]+(e-?\d+)?/g) ?? []).map(Number);
    return window.__ufScene.filter(([e, was]) => {
      if (!e.isConnected) return false;
      const [a, b] = [parse(was), parse(getComputedStyle(e).transform)];
      return a.length !== b.length ? a.length && b.length : a.some((v, k) => Math.abs(v - b[k]) > 2);
    }).length;
  });
  await context.close();
  return { errors, frames, sceneElements, notRestored: drift };
}

export async function verify(url, { project = process.cwd(), out = null, name = 'page', sizes = [320, 390, 768, 1280, 1920], full = false } = {}) {
  const api = await findPlaywright(project);
  if (!api) {
    return { available: false, message: 'Playwright is not installed here. Install it with "npm i -D playwright" and "npx playwright install chromium", or check the page by hand. No browser checks were run.' };
  }
  if (out) fs.mkdirSync(out, { recursive: true });
  let browser;
  try {
    browser = await api.chromium.launch();
  } catch (error) {
    return { available: false, message: `Playwright is installed but Chromium could not start: ${error.message.split('\n')[0]}. Run "npx playwright install chromium". No browser checks were run.` };
  }
  try {
    const list = full ? Object.keys(VIEWPORTS).map(Number) : sizes;
    const viewports = [];
    for (let i = 0; i < list.length; i += 5) {
      viewports.push(...(await Promise.all(list.slice(i, i + 5).map((size) => atViewport(browser, url, size, { out, name, positions: out && [390, 1280, 1440].includes(size) ? [0.2, 0.4, 0.6, 0.8, 1] : null, fullPage: false })))));
    }
    const [keys, reduced, scriptless] = await Promise.all([keyboard(browser, url), reducedMotion(browser, url), withoutScript(browser, url)]);
    const scroll = await scrollStress(browser, url); // alone, so frame timing is not skewed by the other pages
    return { available: true, url, viewports, keyboard: keys, reducedMotion: reduced, withoutScript: scriptless, scroll };
  } finally {
    await browser.close();
  }
}

const HARD = new Set(['horizontal-overflow', 'broken-image', 'missing-alt', 'clipped-text', 'heading-structure', 'missing-lang', 'missing-main', 'missing-title', 'duplicate-id', 'broken-anchor', 'empty-link']);

/** One line per fault, however many widths show it. */
function merge(list) {
  const known = new Map();
  for (const item of list) {
    const key = `${item.check} ${item.detail}`;
    if (known.has(key)) known.get(key).where = [...new Set([...String(known.get(key).where).split(','), ...String(item.where).split(',')])].join(',');
    else known.set(key, { ...item });
  }
  return [...known.values()];
}

/** Splits a run into failures (must fix), slop findings (decide) and notes (information). */
export function summarise(run) {
  if (!run.available) return { ran: false, message: run.message, failures: [], slop: [], notes: [] };
  const failures = [];
  const notes = [];
  const slop = new Map();
  for (const v of run.viewports) {
    for (const e of v.consoleErrors) failures.push({ check: 'console-error', where: v.size, detail: e });
    for (const f of v.failed) failures.push({ check: 'failed-request', where: v.size, detail: f });
    for (const i of v.integrity) (HARD.has(i.check) ? failures : notes).push({ check: i.check, where: v.size, detail: i.detail + (i.elements?.length ? ` (${i.elements.join(', ')})` : '') });
    if (v.performance.cls > 0.1) failures.push({ check: 'layout-shift', where: v.size, detail: `CLS ${v.performance.cls} in the lab, target 0.1` });
    if (v.performance.lcp > 2500) notes.push({ check: 'lcp', where: v.size, detail: `LCP ${v.performance.lcp}ms in the lab, target 2500ms` });
    if (v.smallTargets.length) notes.push({ check: 'small-targets', where: v.size, detail: v.smallTargets.join('; ') });
    for (const [check, evidence] of Object.entries(v.slop.findings)) {
      const issue = catalogue.find((i) => i.check === check);
      const known = slop.get(check) ?? { id: issue?.id ?? check, title: issue?.title ?? check, correction: issue?.correction, acceptable: issue?.acceptable, where: [], evidence: [] };
      known.where.push(v.size);
      known.evidence = [...new Set([...known.evidence, ...evidence])].slice(0, 6);
      slop.set(check, known);
    }
  }
  const contrast = slop.get('dom:contrast');
  if (contrast) failures.push({ check: 'contrast', where: contrast.where.join(','), detail: contrast.evidence.join('; ') });
  const unnamed = slop.get('dom:unnamed-control');
  if (unnamed) failures.push({ check: 'unnamed-control', where: unnamed.where.join(','), detail: unnamed.evidence.join('; ') });
  const uncertain = [...new Set(run.viewports.flatMap((v) => v.slop.unverifiedContrast))];
  if (uncertain.length) notes.push({ check: 'contrast-needs-eyes', where: 'all', detail: `Text over images or gradients, check on the screenshots: ${uncertain.slice(0, 8).join(', ')}` });
  if (run.keyboard.stuck) failures.push({ check: 'keyboard-trap', where: 1280, detail: 'Tab stopped moving focus' });
  if (run.keyboard.withoutVisibleFocus.length) failures.push({ check: 'focus-not-visible', where: 1280, detail: run.keyboard.withoutVisibleFocus.slice(0, 6).join('; ') });
  if (run.reducedMotion.running.length) failures.push({ check: 'reduced-motion', where: 1280, detail: `Still running: ${run.reducedMotion.running.join('; ')}` });
  if (run.reducedMotion.hiddenContent.length) failures.push({ check: 'reduced-motion-hidden', where: 1280, detail: `Invisible text: ${run.reducedMotion.hiddenContent.join('; ')}` });
  for (const e of run.scroll.errors) failures.push({ check: 'scroll-error', where: 1280, detail: e });
  if (run.scroll.notRestored) failures.push({ check: 'scroll-not-reversible', where: 1280, detail: `${run.scroll.notRestored} of ${run.scroll.sceneElements} scene elements did not return to their start` });
  if (run.scroll.frames.p95 > 34) notes.push({ check: 'frame-time', where: 1280, detail: `95th percentile frame ${run.scroll.frames.p95}ms during a forced fast scroll in headless Chromium` });
  if (run.withoutScript.words < 20) notes.push({ check: 'needs-script', where: 'all', detail: 'Little or no text without JavaScript. Expected for client-rendered apps, a fault for content sites.' });
  const performance = run.viewports.map((v) => ({ width: v.size, lcpMs: v.performance.lcp, cls: v.performance.cls, blockingMs: v.performance.blocking, transferKB: v.performance.kilobytes, domNodes: v.performance.nodes }));
  return { ran: true, performance, frames: { medianMs: run.scroll.frames.median, p95Ms: run.scroll.frames.p95 }, failures: merge(failures), checks: [...slop.keys()], slop: [...slop.values()], notes: merge(notes), screenshots: run.viewports.flatMap((v) => v.shots) };
}
