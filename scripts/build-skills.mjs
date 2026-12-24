// Generates skills/ from skills-src, references and packages. Every skill folder is complete on its own, so it works when only one
// is installed, when it is copied, and when it is a symlink. Never edit skills/ by hand.
// Usage: npm run build [-- --check]   (--check compares without writing)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const at = (...p) => path.join(root, ...p);
const check = process.argv.includes('--check');
const read = (p) => fs.readFileSync(p, 'utf8');
const manifest = JSON.parse(read(at('skills-src/skills.json')));
const { version, license } = JSON.parse(read(at('package.json')));
const files = new Map();
const add = (target, content) => files.set(target, content);
const addDir = (source, target, keep = () => true) => {
  for (const entry of fs.readdirSync(source, { withFileTypes: true })) {
    if (entry.isDirectory()) addDir(path.join(source, entry.name), `${target}/${entry.name}`, keep);
    else if (keep(entry.name)) add(`${target}/${entry.name}`, read(path.join(source, entry.name)));
  }
};

// --- references generated from data ----------------------------------------------------------------------------
const techniques = JSON.parse(read(at('packages/motion-engine/data/techniques.json')));
const slop = JSON.parse(read(at('packages/quality-engine/data/slop.json')));
const group = (list, key) => list.reduce((map, i) => map.set(i[key], [...(map.get(i[key]) ?? []), i]), new Map());
const cell = (t) => String(t).replace(/\|/g, '\\|');
const title = (s) => s[0].toUpperCase() + s.slice(1).replace(/-/g, ' ');
const techniqueIndex = [
  '# Technique index',
  '',
  `${techniques.length} techniques. ${techniques.filter((t) => t.implementation).length} have a ready implementation, named as \`file.function\` in \`assets/motion/\` when this skill includes it. The others are built from the description. Levels are intensity 1 to 6.`,
  ...[...group(techniques, 'category')].flatMap(([category, list]) => [
    '', `## ${title(category)}`, '', '| Technique | For | Function | Levels | Time | Phone | Reduced motion |', '|---|---|---|---|---|---|---|',
    ...list.map((t) => `| ${t.name} (\`${t.id}\`) | ${cell(t.purpose)} | ${t.implementation ? `\`${t.implementation}\`` : t.technology} | ${t.intensity.join('-')} | ${cell(t.duration)} | ${cell(t.responsive)} | ${cell(t.reducedMotion)} |`),
  ]), '',
].join('\n');
const slopCatalogue = [
  '# Catalogue of generic patterns',
  '',
  `${slop.length} patterns. **Measured** ones are found by \`scan\` (source) or \`verify\` (rendered page). **Judged** ones need someone who looks.`,
  ...[...group(slop, 'category')].flatMap(([category, list]) => [
    '', `## ${title(category)}`,
    ...list.map((i) => `\n**${i.title}** (\`${i.id}\`, ${i.kind === 'measured' ? `measured by ${i.check.startsWith('dom:') ? 'verify' : 'scan'}` : 'judged'})\nSpot it: ${i.identify}. Why it hurts: ${i.why}. Fine when: ${i.acceptable}. Instead: ${i.alternatives.join('; ')}. Fix: ${i.correction}.`),
  ]), '',
].join('\n').replace(/\.\./g, '.');
const generated = { 'technique-index': techniqueIndex, 'slop-catalogue': slopCatalogue };

// --- parts of the toolkit --------------------------------------------------------------------------------------
const PARTS = {
  design: ['design-engine', 'design-memory', 'motion-engine/data'],
  quality: ['quality-engine'],
  icons: ['icon-engine'],
};
const WHEN = {
  direction: 'choosing or judging a creative direction',
  typography: 'choosing typefaces, setting text, loading fonts, other scripts',
  'layout-and-colour': 'composition, grids, colour roles, images',
  motion: 'deciding what moves, how much, and with which tool',
  parallax: 'layered scenes and preparing their pictures',
  storytelling: 'scroll scenes, storyboards, pinning',
  interactions: 'controls, forms, feedback, page transitions',
  immersive: 'WebGL, shaders and 3D',
  icons: 'any interface icon',
  unslop: 'removing generic patterns, writing copy',
  responsive: 'phone and tablet layouts, large screens',
  accessibility: 'before building controls and before finishing',
  performance: 'loading, animation cost, measuring',
  frameworks: 'starting and stopping effects in React, Next.js, Vue, Svelte, Astro or HTML',
  'existing-projects': 'before the first edit in a project that already exists',
  quality: 'browser checks, looking at screenshots, scoring, the final report',
  modifiers: 'when the request contains --options',
  'technique-index': 'finding a technique and its function',
  'slop-catalogue': 'looking up one generic pattern',
};
const wrapper = `#!/usr/bin/env node
// Entry point for this skill's tools. Everything it needs is in ./lib, so the folder can be copied or symlinked anywhere.
import './lib/cli/unframe.mjs';
`;
const paths = (skill, spec) => `Paths in this file are relative to the folder that contains it. Commands in \`code\` such as \`${spec.parts.includes('design') ? 'concepts' : spec.parts.includes('quality') ? 'scan' : 'icons scan'}\` are run from the project root as \`node <skill-dir>/scripts/unframe.mjs <command>\`, where \`<skill-dir>\` is that folder (Node.js 20 or later, nothing to install). If Node.js is missing, follow the steps by hand and read the data in \`scripts/lib/\`.`;

for (const [skill, spec] of Object.entries(manifest)) {
  const base = `skills/${skill}`;
  const source = read(at(`skills-src/${skill}.md`));
  const [, front, body] = source.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  const meta = `${front}\nlicense: ${license}\ncompatibility: For coding agents that read Agent Skills. Node.js 20+ runs the bundled scripts. Browser checks also need Playwright in the project.\nmetadata:\n  version: "${version}"\n  collection: unframe`;
  add(`${base}/SKILL.md`, `---\n${meta}\n---\n${body.replace('{{paths}}', paths(skill, spec)).trimEnd()}\n\n## Reference files\n\nRead a file when you reach its subject, not before.\n\n${spec.references.map((name) => `- [references/${name}.md](references/${name}.md): ${WHEN[name]}`).join('\n')}\n`);
  // Codex reads this file for its skill picker; other agents ignore it
  add(`${base}/agents/openai.yaml`, `interface:\n  display_name: "Unframe ${skill}"\n  short_description: ${JSON.stringify(front.match(/description: (.*)/)[1].split(/(?<=\.) /)[0].slice(0, 160))}\npolicy:\n  allow_implicit_invocation: true\n`);
  for (const name of spec.references) {
    const text = generated[name] ?? read(at(`references/${name}.md`));
    // a link to a reference this skill does not carry becomes plain text
    add(`${base}/references/${name}.md`, text.replace(/\[([^\]]+)\]\(([\w-]+)\.md\)/g, (whole, label, file) => (spec.references.includes(file) ? whole : label.replace(/\.md$/, '').replace(/-/g, ' '))));
  }
  add(`${base}/scripts/unframe.mjs`, wrapper);
  addDir(at('packages/cli'), `${base}/scripts/lib/cli`);
  for (const file of ['brief.js', 'compat.js']) add(`${base}/scripts/lib/design-engine/src/${file}`, read(at(`packages/design-engine/src/${file}`)));
  add(`${base}/scripts/lib/package.json`, '{ "type": "module", "private": true }\n');
  for (const part of spec.parts) for (const dir of PARTS[part]) addDir(at('packages', dir), `${base}/scripts/lib/${dir}`);
  if (spec.motion) {
    addDir(at('packages/motion-engine/src'), `${base}/assets/motion`, (n) => spec.motion === true || spec.motion.includes(n));
    add(`${base}/assets/motion/package.json`, '{ "type": "module", "private": true }\n');
  }
  add(`${base}/LICENSE`, read(at('LICENSE')));
}

// --- write or compare ------------------------------------------------------------------------------------------
const existing = [];
const list = (dir) => {
  if (!fs.existsSync(dir)) return;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) e.isDirectory() ? list(path.join(dir, e.name)) : existing.push(path.relative(root, path.join(dir, e.name)));
};
list(at('skills'));
const stale = existing.filter((f) => !files.has(f) && !f.endsWith('.DS_Store'));
const changed = [...files].filter(([f, content]) => !fs.existsSync(at(f)) || read(at(f)) !== content).map(([f]) => f);
if (check) {
  if (stale.length || changed.length) {
    console.error(`skills/ is out of date (${changed.length} changed, ${stale.length} left over). Run npm run build.`);
    process.exit(1);
  }
  console.log('skills/ matches its sources.');
} else {
  for (const f of stale) fs.rmSync(at(f));
  for (const f of changed) {
    fs.mkdirSync(path.dirname(at(f)), { recursive: true });
    fs.writeFileSync(at(f), files.get(f));
  }
  const size = (skill) => [...files].filter(([f]) => f.startsWith(`skills/${skill}/`)).reduce((n, [, c]) => n + Buffer.byteLength(c), 0);
  for (const skill of Object.keys(manifest)) console.log(`${skill.padEnd(12)} ${String([...files.keys()].filter((f) => f.startsWith(`skills/${skill}/`)).length).padStart(3)} files  ${(size(skill) / 1024).toFixed(0).padStart(4)} kB`);
  console.log(`${changed.length} files written, ${stale.length} removed.`);
}
