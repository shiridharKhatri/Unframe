#!/usr/bin/env node
// The Unframe command line. Runs on Node alone. Works from the repository and from inside any installed skill.

import fs from 'node:fs';
import path from 'node:path';

const HELP = `Unframe: creative direction, memory and checks for frontend work

Direction
  generate "<brief>"          one direction                 --seed n --intensity 1-6 --format md|json|css
  concepts "<brief>"          three different directions    --seed n
  remix ["<brief>"]           move away from the saved one  --seed n
  storyboard ["<brief>"]      scenes for the saved design, or for "<brief>" --seed n
  list [category]             curated entries               --kind app --industry travel
  show <id>                   full guidance for one entry or technique

Memory (local files only)
  save "<brief>" --seed n     keep a direction as this project's identity. Repeat the brief and modifiers it was made with
  inspect                     what this project has settled on
  history                     recent fingerprints           --scope project|user
  compare <seed|file> <seed|file> ["<brief>"]
  export [--out file]  import <file>  reset [--scope project|user] --force

Quality
  detect [dir]                stack, protected areas, uncommitted work
  scan [dir]                  anti-slop findings in source
  slop [id]                   the catalogue, or one issue
  verify <url>                browser checks with Playwright  --out dir --full
  score <review.json>         weighted review rubric          --against report.json

Icons (Kubai Icons)
  icons scan|migrate|prune [dir]   --style is set with --format layered|duotone|line; add --force to write

Modifiers for any brief
  --cinematic --experimental --surprise --minimal --performance --mobile-first --no-webgl --no-animation
  --intensity 1-6 --seed value --kind marketing|commerce|editorial|portfolio|app|docs|experience
  --industry a,b --assets photo,video,three-d --prefer trait --avoid trait-or-id --lock slot:id
  --json prints machine-readable output. --no-history ignores earlier work.
`;

const out = (value) => process.stdout.write(`${typeof value === 'string' ? value : JSON.stringify(value, null, 2)}\n`);
const fail = (message, code = 1) => {
  process.stderr.write(`${message}\n`);
  process.exitCode = code;
};

async function part(file, name) {
  try {
    return await import(new URL(file, import.meta.url));
  } catch (error) {
    if (error.code === 'ERR_MODULE_NOT_FOUND' && error.message.includes(path.basename(file))) {
      throw new Error(`This command needs the ${name}, which is not part of this skill. Install the "everything" skill to use it.`);
    }
    throw error;
  }
}

const design = async () => {
  const [{ loadEngine }, { buildContext, extendContext }, { freshSeed, normaliseSeed }, { toCss }] = await Promise.all([
    part('../design-engine/src/load.node.js', 'design engine'),
    part('../design-engine/src/brief.js', 'design engine'),
    part('../design-engine/src/rng.js', 'design engine'),
    part('../design-engine/src/tokens.js', 'design engine'),
  ]);
  return { engine: loadEngine(), buildContext, extendContext, freshSeed, normaliseSeed, toCss };
};
const memory = async (flags) => {
  const { createStore } = await part('../design-memory/src/store.node.js', 'design memory');
  return createStore({ project: flags.project ?? process.cwd(), ...(flags['state-dir'] ? { home: path.resolve(flags['state-dir']) } : {}) });
};

function describe(d, engine) {
  const detail = engine.expand(d);
  const lines = [
    `# Direction ${d.seed}`,
    '',
    `${d.concept}.`,
    '',
    `Kind: ${d.context.kind}. Industries: ${d.context.industries.join(', ') || 'none detected'}. Intensity: ${d.intensity.level} (${d.intensity.name}). Icons: Kubai, ${d.icons.style}.`,
    `Coherence ${d.quality.coherence}, fit ${d.quality.fit}, compatibility clashes ${d.quality.violations.length}.`,
  ];
  for (const v of d.quality.violations) lines.push(`- Clash (${v.slots.join(' and ')}): ${v.reason}`);
  lines.push('', '## Decisions', '');
  const label = { artDirection: 'Art direction', personality: 'Motion personality', colour: 'Colour', hero: 'Opening', scrollStructure: 'Story structure', layout: 'Layout', typography: 'Typography', navigation: 'Navigation', image: 'Image treatment', interaction: 'Interaction', transition: 'Page transition', footer: 'Footer' };
  for (const [slot, e] of Object.entries(detail)) lines.push(`- **${label[slot]}: ${e.name}** (\`${e.id}\`). ${e.description} Build: ${e.implementation} Phones: ${/^(same|unchanged)$/i.test(e.responsive) ? 'no change needed' : e.responsive}. Access: ${e.accessibility}.`);
  lines.push('', '## Sections', '');
  d.sections.forEach((s, i) => lines.push(`${i + 1}. ${s.beat.replace(/-/g, ' ')}${s.role === 'signature' ? ' (signature moment)' : s.role === 'still' ? ' (deliberate stillness)' : ''}${s.height ? `, about ${s.height}svh` : ''}`));
  lines.push('', '## Motion', '');
  for (const id of d.techniques.signature) lines.push(`- Signature: \`${id}\`. ${engine.find(id).purpose}.${engine.find(id).implementation ? ` Ready-made: ${engine.find(id).implementation}.` : ''}`);
  for (const id of d.techniques.support) lines.push(`- Support: \`${id}\`. ${engine.find(id).purpose}.`);
  if (!d.techniques.signature.length) lines.push('- No animation. State changes are instant.');
  lines.push('', '## Colour and type', '');
  lines.push(`- ${d.palette.mode} ground ${d.palette.roles.ground.hex}, ink ${d.palette.roles.ink.hex}, accent ${d.palette.roles.accent.hex}, field ${d.palette.roles.field.hex}`);
  lines.push(`- Contrast: ${Object.entries(d.palette.checks).map(([k, v]) => `${k} ${v}`).join(', ')}`);
  lines.push(`- ${d.type.display} with ${d.type.text} (${d.type.license}). Packages: ${[...new Set(Object.values(d.type.packages))].join(', ')}`);
  if (d.novelty) lines.push('', `Closest earlier design: ${Math.round(d.novelty.nearest * 100)}% similar (seed ${d.novelty.seed}), ${d.novelty.changed.length} dimensions differ.`);
  if (d.remix) lines.push('', `Changed from the saved design: ${d.remix.changed.join(', ')}. Kept: ${d.remix.kept.join(', ') || 'nothing'}. Similarity ${Math.round(d.remix.similarity * 100)}%.`);
  return lines.join('\n');
}

/** A folder inside .unframe is private working material. Keep it out of version control even before anything was saved. */
function keepPrivate(folder) {
  const parts = folder.split(path.sep);
  const at = parts.lastIndexOf('.unframe');
  if (at < 0) return;
  const ignore = path.join(parts.slice(0, at + 1).join(path.sep), '.gitignore');
  fs.mkdirSync(path.dirname(ignore), { recursive: true });
  if (!fs.existsSync(ignore)) fs.writeFileSync(ignore, '*\n');
}

const summaryLine = (f) => `${f.timestamp?.slice(0, 10) ?? '          '}  seed ${String(f.seed).padEnd(8)} ${f.artDirection}, ${f.hero}, ${f.layout}, ${f.typography}`;

async function main(argv) {
  const [command, ...rest] = argv;
  if (!command || ['help', '--help', '-h'].includes(command)) return out(HELP);
  const { parseArgs } = await import(new URL('../design-engine/src/brief.js', import.meta.url));
  const { text, flags } = parseArgs(rest);
  const words = text.split(/\s+/).filter(Boolean);
  const allowed = (name, list) => {
    if (flags[name] !== undefined && !list.includes(flags[name])) throw new Error(`--${name} takes ${list.join(', ')}, not "${flags[name]}".`);
  };
  allowed('scope', ['project', 'user']);
  allowed('format', command === 'icons' ? ['layered', 'duotone', 'line'] : ['md', 'json', 'css']);

  switch (command) {
    case 'parse':
      return out({ text, flags });

    case 'generate':
    case 'concepts':
    case 'remix':
    case 'storyboard':
    case 'save': {
      const { engine, buildContext, extendContext, freshSeed, normaliseSeed, toCss } = await design();
      engine.check(flags);
      const store = await memory(flags);
      const seed = normaliseSeed(flags.seed);
      const saved = store.current();
      const useSaved = !text && !flags.industry && !flags.kind && saved.context;
      // a seed only means something together with the brief and modifiers it was made with
      const guessing = seed !== null && !text && !flags.industry && !flags.kind && !saved.context;
      if (guessing && ['save', 'storyboard'].includes(command)) throw new Error(`${command} needs the brief as well: ${command} "<the same brief and modifiers>" --seed ${seed}. A seed alone gives a different design.`);
      if (seed !== null && useSaved && seed !== saved.current?.seed) store.notes.push(`No brief given, so seed ${seed} was read with this project's saved context. If it was made from another brief, repeat that brief.`);
      else if (guessing) store.notes.push(`Seed ${seed} was read without a brief. With one it gives a different design.`);
      const context = useSaved ? extendContext(saved.context, flags) : buildContext(text, flags);
      const history = flags['no-history'] ? [] : store.history();
      let result;
      if (command === 'concepts') result = engine.concepts(context, { seed: seed ?? freshSeed(), history: seed ? [] : history });
      else if (command === 'remix' || (command === 'generate' && flags.remix)) {
        if (!saved.current) throw new Error('Nothing to remix yet: this project has no saved direction. Run generate, then save.');
        result = engine.remix(context, saved.current, { seed: seed ?? freshSeed(), history: seed ? [] : history });
      } else if (command === 'save' || command === 'storyboard') {
        if (command === 'save' && seed === null) throw new Error('save needs --seed, the seed printed by generate or concepts.');
        // a storyboard without a seed belongs to the saved design, or starts a new direction when there is a brief
        const chosen = seed ?? (useSaved ? saved.current?.seed : null);
        if (chosen === null && !text) throw new Error('storyboard needs a brief or --seed, because this project has no saved design.');
        result = chosen !== null && chosen !== undefined ? engine.generate(context, chosen) : engine.explore(context, history);
      } else result = seed !== null ? engine.generate(context, seed) : engine.explore(context, history);

      const written = command === 'save' ? store.save(result.fingerprint, context) : null;
      for (const note of store.notes) process.stderr.write(`Note: ${note}\n`);
      if (written) {
        const { saved: where, fingerprint } = written;
        if (!where.project) {
          process.exitCode = 1;
          out(`Not saved: this project's memory could not be written.${where.user ? ' Your personal history has it, so later projects will differ from it.' : ''} Keep this fingerprint in the conversation:`);
          return out(fingerprint);
        }
        return out(`Saved seed ${fingerprint.seed} as this project's design identity: ${result.concept}.${where.user ? '' : ' User history was not writable, so other projects will not avoid it.'}`);
      }
      if (command === 'storyboard') {
        const { storyboard } = await part('../design-engine/src/storyboard.js', 'design engine');
        const scenes = storyboard(result, engine);
        if (flags.json) return out(scenes);
        return out(`Seed ${result.seed}. ${result.concept}.\n\n${scenes.map((s) => [`## Scene ${s.scene}: ${s.beat.replace(/-/g, ' ')} (${s.role}, ${s.height})`, ...Object.entries(s).filter(([k, v]) => !['scene', 'beat', 'role', 'height'].includes(k) && v).map(([k, v]) => `- ${k}: ${v}`)].join('\n')).join('\n\n')}`);
      }
      const list = Array.isArray(result) ? result : [result];
      const format = flags.json ? 'json' : flags.format ?? 'md';
      const body = format === 'json' ? JSON.stringify(result, null, 2) : format === 'css' ? toCss(list[0]) : list.map((d) => describe(d, engine)).join('\n\n---\n\n');
      if (flags.out) {
        fs.writeFileSync(path.resolve(flags.out), `${body}\n`);
        return out(`Wrote ${flags.out}`);
      }
      return out(body);
    }

    case 'list': {
      const { engine } = await design();
      const { KINDS } = await import(new URL('../design-engine/src/brief.js', import.meta.url));
      allowed('kind', Object.keys(KINDS));
      const files = [...engine.slots.map(([slot, file]) => [slot, file]), ['technique', 'techniques']];
      if (!words[0]) return out(files.map(([slot, file]) => `${file.padEnd(22)} ${String(engine.data[file].length).padStart(3)} entries   slot: ${slot}`).join('\n'));
      const file = files.find(([slot, f]) => [slot, f].includes(words[0]))?.[1];
      if (!file) throw new Error(`Unknown category "${words[0]}". Try: ${files.map(([, f]) => f).join(', ')}.`);
      const entries = engine.data[file].filter((e) => (!flags.kind || !e.kinds || e.kinds.includes('all') || e.kinds.includes(flags.kind)) && (!flags.industry || !e.industries || e.industries.includes('any') || e.industries.some((i) => flags.industry.includes(i))) && (!flags.category || e.category === flags.category));
      return out(flags.json ? entries : entries.map((e) => `${e.id.padEnd(30)} ${e.description ?? e.purpose}`).join('\n'));
    }

    case 'show': {
      const { engine } = await design();
      const entry = engine.find(words[0]);
      if (!entry) throw new Error(`Nothing is called "${words[0] ?? ''}". Use list to see ids.`);
      return out(flags.json ? entry : Object.entries(entry).map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(', ') : typeof v === 'object' && v ? JSON.stringify(v) : v}`).join('\n'));
    }

    case 'inspect': {
      const store = await memory(flags);
      const state = store.current();
      store.notes.forEach((n) => process.stderr.write(`Note: ${n}\n`));
      if (!state.current) return out('No design identity saved for this project.');
      return out(state);
    }
    case 'history': {
      const store = await memory(flags);
      const list = flags.scope ? store.read(flags.scope).history : store.history();
      store.notes.forEach((n) => process.stderr.write(`Note: ${n}\n`));
      if (flags.json) return out(list);
      return out(list.length ? list.slice(-(Number(flags.limit) || 20)).map(summaryLine).join('\n') : 'No designs remembered yet.');
    }
    case 'compare': {
      const { engine, buildContext, normaliseSeed } = await design();
      const { compare } = await part('../design-memory/src/similarity.js', 'design memory');
      const store = await memory(flags);
      const [a, b, ...brief] = words;
      if (!a || !b) throw new Error('compare needs two seeds or exported files.');
      const context = brief.length ? buildContext(brief.join(' '), flags) : store.current().context ?? buildContext('', flags);
      const load = (ref) => {
        if (/\.json$/.test(ref)) {
          const parsed = JSON.parse(fs.readFileSync(ref, 'utf8'));
          return parsed.fingerprint ?? parsed.current ?? parsed;
        }
        const seed = normaliseSeed(ref);
        return store.history().find((f) => f.seed === seed) ?? engine.generate(context, seed).fingerprint;
      };
      const result = compare(load(a), load(b), engine.traitsOf);
      return out(flags.json ? result : `Similarity ${Math.round(result.score * 100)}%\nDifferent: ${result.changed.join(', ') || 'nothing'}\nSame: ${result.same.join(', ') || 'nothing'}`);
    }
    case 'export': {
      const store = await memory(flags);
      const state = store.export(flags.scope ?? 'project');
      store.notes.forEach((n) => process.stderr.write(`Note: ${n}\n`));
      if (!state.current && !state.history.length) throw new Error(`There is no ${flags.scope ?? 'project'} memory to export here.`);
      if (!flags.out) return out(state);
      fs.writeFileSync(path.resolve(flags.out), `${JSON.stringify(state, null, 2)}\n`);
      return out(`Wrote ${state.history.length} fingerprints to ${flags.out}`);
    }
    case 'import': {
      const store = await memory(flags);
      const file = flags.in ?? words[0];
      if (!file) throw new Error('import needs a file.');
      let payload;
      try {
        payload = JSON.parse(fs.readFileSync(path.resolve(file), 'utf8'));
      } catch {
        throw new Error(`${file} is not a readable JSON file.`);
      }
      const { added, rejected } = store.import(payload, flags.scope ?? 'project');
      return out(`Imported ${added} fingerprints${rejected ? `, rejected ${rejected} malformed` : ''}.`);
    }
    case 'reset': {
      const store = await memory(flags);
      const scope = flags.scope ?? 'project';
      const { history } = store.read(scope);
      if (!flags.force) {
        process.exitCode = 2;
        return out(`This would delete ${history.length} fingerprints in ${store.files[scope]}. Run again with --force to do it. Export first if you may want them back.`);
      }
      return out(store.reset(scope) ? `Deleted ${scope} memory (${history.length} fingerprints).` : `There was no ${scope} memory.`);
    }

    case 'detect': {
      const { detect } = await part('../quality-engine/src/detect.node.js', 'quality engine');
      return out(detect(words[0] ?? flags.project ?? '.'));
    }
    case 'scan': {
      const { scan } = await part('../quality-engine/src/scan.node.js', 'quality engine');
      const result = scan(path.resolve(words[0] ?? '.'));
      if (flags.json) return out(result);
      const lines = [`Scanned ${result.scanned.files} files, ${result.scanned.rules} CSS rules.`, ''];
      if (!result.measured.length) lines.push('No measurable patterns found in source.');
      for (const m of result.measured) {
        lines.push(`${m.title} (${m.count})`, ...m.evidence.map((e) => `  ${e.file}:${e.line}  ${e.evidence}`), `  Fine when: ${m.acceptable}`, `  Fix: ${m.correction}`, '');
      }
      lines.push(`${result.browserOnly} more checks need the rendered page: use verify <url>.`, `${result.questions.length} issues are matters of judgement: use slop to read them while looking at the page.`);
      return out(lines.join('\n'));
    }
    case 'slop': {
      const { catalogue } = await part('../quality-engine/src/scan.node.js', 'quality engine');
      if (words[0]) {
        const issue = catalogue.find((i) => i.id === words[0]);
        if (!issue) throw new Error(`No issue called "${words[0]}".`);
        return out(flags.json ? issue : Object.entries(issue).filter(([, v]) => v).map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join('; ') : v}`).join('\n'));
      }
      const list = catalogue.filter((i) => !flags.category || i.category === flags.category);
      return out(flags.json ? list : list.map((i) => `${i.id.padEnd(26)} ${i.kind.padEnd(10)} ${i.title}`).join('\n'));
    }
    case 'verify': {
      const url = words[0];
      if (!/^(https?|file):\/\//.test(url ?? '')) throw new Error('verify needs a full URL, for example http://localhost:5173.');
      const { verify, summarise } = await part('../quality-engine/src/browser.node.js', 'quality engine');
      const folder = flags.out ? path.resolve(flags.out) : null;
      if (folder) keepPrivate(folder);
      const run = await verify(url, { project: flags.project ?? process.cwd(), out: folder, full: Boolean(flags.full) });
      const summary = summarise(run);
      if (folder && run.available) fs.writeFileSync(path.join(folder, 'report.json'), JSON.stringify({ summary, run }, null, 2));
      if (flags.json) out(summary);
      else if (!summary.ran) out(summary.message);
      else {
        out(`${summary.failures.length} failures, ${summary.slop.length} patterns to decide on, ${summary.notes.length} notes`);
        for (const f of summary.failures) out(`FAIL ${f.check} at ${f.where}: ${f.detail}`);
        for (const s of summary.slop) out(`LOOK ${s.title} at ${[...new Set(s.where)].join(', ')}: ${s.evidence.join('; ')}\n     Fix: ${s.correction ?? ''}`);
        for (const n of summary.notes) out(`NOTE ${n.check} at ${n.where}: ${n.detail}`);
        for (const p of summary.performance) out(`LAB  ${String(p.width).padStart(4)}px  LCP ${p.lcpMs === null ? 'not reported by the browser' : `${p.lcpMs}ms`}, CLS ${p.cls}, blocking ${p.blockingMs}ms, ${p.transferKB}kB, ${p.domNodes} elements`);
        out(`LAB  fast scroll at 1280px: median frame ${summary.frames.medianMs}ms, 95th percentile ${summary.frames.p95Ms}ms`);
        if (summary.screenshots.length) out(`${summary.screenshots.length} screenshots in ${folder}. Look at them before judging the design.`);
      }
      process.exitCode = !summary.ran ? 3 : summary.failures.length ? 1 : 0;
      return;
    }
    case 'score': {
      const { score } = await part('../quality-engine/src/score.js', 'quality engine');
      if (!words[0]) throw new Error('score needs a review file: { "originality": { "score": 8, "evidence": "..." }, ... }');
      const review = JSON.parse(fs.readFileSync(path.resolve(words[0]), 'utf8'));
      const measured = flags.against ? JSON.parse(fs.readFileSync(path.resolve(flags.against), 'utf8')).summary : null;
      const result = score(review, measured);
      if (!result.complete) process.exitCode = 1;
      return out(result);
    }

    case 'icons': {
      const { scanIcons, migrateIcons, pruneIcons } = await part('../icon-engine/src/icons.node.js', 'icon engine');
      const [action = 'scan', dir = '.'] = words;
      const style = flags.format ?? 'line';
      if (action === 'prune') {
        const r = pruneIcons(dir, { write: Boolean(flags.force) });
        if (flags.json) return out(r);
        for (const n of r.removable) out(`UNUSED  ${n}`);
        for (const n of r.stillUsed) out(`USED    ${n}: ${r.usedIn[n]}`);
        if (!r.removable.length) return out('Nothing to remove.');
        return out(r.written ? 'Removed the unused packages from package.json. Run your package manager to update the lock file.' : 'Add --force to remove the unused packages from package.json.');
      }
      if (!['scan', 'migrate'].includes(action)) throw new Error('Use icons scan, icons migrate or icons prune.');
      const r = action === 'migrate' ? migrateIcons(dir, { style, write: Boolean(flags.force) }) : scanIcons(dir, { style });
      if (flags.json) return out(r);
      out(`Names checked against ${r.catalogue}.`);
      for (const i of r.matched) out(`OK    ${i.library} ${i.name} -> ${i.icon} (${i.how}) in ${i.files.length} file${i.files.length === 1 ? '' : 's'}${i.unnamedControls ? `, ${i.unnamedControls} control(s) without an accessible name` : ''}`);
      for (const i of r.unmatched) out(`NONE  ${i.library} ${i.name}: ${i.reason}${i.suggestions?.length ? `. Look at: ${i.suggestions.join(', ')}` : ''}${i.otherStyles?.length ? `. Exists in: ${i.otherStyles.join(', ')}` : ''}`);
      for (const m of r.manual) out(`HAND  ${m.file}: ${m.reason}`);
      if (action === 'migrate') out(r.written ? `Rewrote ${r.changes.length} files.` : `Would rewrite ${r.changes.length} files: ${r.changes.map((c) => c.file).join(', ') || 'none'}. Add --force to write.`);
      if (r.changes?.length && r.uncommitted === null) out('This folder has no git history. Keep a copy if you may want to go back.');
      if (r.uncommitted?.length) out(`${r.written ? 'These files had' : 'Commit first if you want to be able to go back. These files have'} uncommitted work: ${r.uncommitted.join(', ')}`);
      return;
    }

    default:
      throw new Error(`Unknown command "${command}". Run "unframe help".`);
  }
}

main(process.argv.slice(2)).catch((error) => fail(`unframe: ${error.message}`));
