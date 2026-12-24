// Reads a project's source and reports measurable anti-slop findings, plus the questions only a person or a model looking at the page can answer.

import fs from 'node:fs';
import path from 'node:path';
import { parseCss } from './css.js';
import { staticChecks } from './static-checks.js';

export const catalogue = JSON.parse(fs.readFileSync(new URL('../data/slop.json', import.meta.url), 'utf8'));

const EXTENSIONS = new Set(['.css', '.scss', '.html', '.jsx', '.tsx', '.js', '.ts', '.mjs', '.vue', '.svelte', '.astro']);
const SKIP = new Set(['node_modules', 'dist', 'build', 'out', '.next', '.nuxt', '.svelte-kit', '.astro', '.git', 'coverage', 'vendor', '.unframe', 'test-results', '.agents', '.claude', '.codex', '.cursor']);
const MAX_FILES = 3000;
const MAX_BYTES = 800_000;

function* walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1))) {
    if (entry.isDirectory()) {
      if (!SKIP.has(entry.name)) yield* walk(path.join(dir, entry.name));
    } else if (entry.isFile() && EXTENSIONS.has(path.extname(entry.name)) && !/\.(test|spec|config|min)\./.test(entry.name)) yield path.join(dir, entry.name);
  }
}

/** Visible words only: markup text and quoted JSX text, without tags, code or attributes that are not copy. */
function copyFrom(text, extension) {
  if (extension === '.css' || extension === '.scss') return '';
  let source = text.replace(/<(script|style)\b[\s\S]*?<\/\1>/g, '').replace(/\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->/g, '').replace(/^\s*(\/\/|import\s|export \* ).*$/gm, '');
  const between = [...source.matchAll(/>([^<>{}]*[A-Za-z][^<>{}]*)</g)].map((m) => m[1]);
  const strings = [...source.matchAll(/\b(?:title|heading|text|body|lead|label|copy|description|headline|summary|quote|cta)\s*[:=]\s*(["'`])((?:(?!\1)[^\\]|\\.){3,})\1/g)].map((m) => m[2]);
  return [...between, ...strings].map((s) => s.replace(/\s+/g, ' ').trim()).filter(Boolean).join('\n');
}

export function readProject(root) {
  const files = [];
  const rules = [];
  const stats = fs.statSync(root);
  for (const full of stats.isFile() ? [root] : walk(root)) {
    if (files.length >= MAX_FILES) break;
    if (fs.statSync(full).size > MAX_BYTES) continue;
    const text = fs.readFileSync(full, 'utf8');
    const extension = path.extname(full);
    const relative = path.relative(stats.isFile() ? path.dirname(root) : root, full) || path.basename(full);
    const isCss = extension === '.css' || extension === '.scss';
    const blocks = isCss ? [{ css: text, line: 1 }] : [...text.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g)].map((m) => ({ css: m[1], line: text.slice(0, m.index).split('\n').length }));
    for (const block of blocks) for (const rule of parseCss(block.css, block.line)) rules.push({ ...rule, file: relative });
    files.push({ path: relative, text, markup: isCss ? '' : text, copy: copyFrom(text, extension) });
  }
  return { files, rules };
}

/**
 * @returns {{ measured: Array, questions: Array, scanned: { files: number, rules: number } }}
 * measured: evidence found in source. questions: subjective issues the scanner cannot decide.
 */
export function scan(root) {
  const project = readProject(root);
  const measured = [];
  for (const issue of catalogue) {
    const check = staticChecks[issue.check];
    if (!check) continue;
    const hits = check(project);
    if (hits.length) measured.push({ id: issue.id, title: issue.title, category: issue.category, why: issue.why, acceptable: issue.acceptable, correction: issue.correction, count: hits.length, evidence: hits.slice(0, 6) });
  }
  const questions = catalogue.filter((i) => i.kind === 'judgement').map(({ id, title, identify, acceptable }) => ({ id, title, look: identify, acceptable }));
  const browserOnly = catalogue.filter((i) => i.check?.startsWith('dom:')).length;
  return { measured, questions, browserOnly, scanned: { files: project.files.length, rules: project.rules.length } };
}
