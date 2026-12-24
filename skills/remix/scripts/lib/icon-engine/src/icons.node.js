// Finds icon libraries in a project, maps their icons to Kubai Icons, checks that every target exists, and rewrites imports.

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';

const read = (name) => JSON.parse(fs.readFileSync(new URL(`../data/${name}.json`, import.meta.url), 'utf8'));
const aliases = read('aliases');
const bundled = read('kubai-names');

export const STYLES = ['layered', 'duotone', 'line'];
const SOURCE = new Set(['.js', '.jsx', '.ts', '.tsx', '.mjs', '.cjs', '.mts', '.cts', '.vue', '.svelte', '.astro', '.mdx']);
/** Never yours to edit or to count as usage. */
const FOREIGN = new Set(['node_modules', '.git', '.agents', '.claude', '.cursor', '.kiro', '.unframe']);
/** Usually written by a build. Never edited; searched by prune unless .gitignore says that a build writes them. */
const GENERATED = new Set(['dist', 'build', 'out', 'coverage', '.next', '.nuxt', '.output', '.svelte-kit', '.astro', '.vercel', '.netlify', '.turbo', '.cache', 'storybook-static']);
/** Files that are served or kept as they are. */
const VERBATIM = new Set(['public', 'static', 'vendor']);

/** Libraries understood. `component` imports render directly; the others need a hand because the icon is passed as data or a class name. */
const LIBRARIES = [
  { test: /^lucide-react-native$/, name: 'Lucide', component: false }, // Kubai draws to the DOM, not to React Native
  { test: /^lucide-react$/, name: 'Lucide', target: 'kubai-icons-react', component: true },
  { test: /^(lucide-vue-next|@lucide\/vue)$/, name: 'Lucide', target: 'kubai-icons-vue', component: true },
  { test: /^(lucide-svelte|@lucide\/svelte)$/, name: 'Lucide', target: 'kubai-icons-svelte', component: true },
  { test: /^lucide-solid$/, name: 'Lucide', target: 'kubai-icons-solid', component: true },
  { test: /^@heroicons\/react\//, name: 'Heroicons', target: 'kubai-icons-react', component: true, strip: /Icon$/ },
  { test: /^@heroicons\/vue\//, name: 'Heroicons', target: 'kubai-icons-vue', component: true, strip: /Icon$/ },
  { test: /^react-feather$/, name: 'Feather', target: 'kubai-icons-react', component: true },
  { test: /^react-icons\//, name: 'React Icons', target: 'kubai-icons-react', component: true, strip: /^(Fa|Fi|Md|Io|Ai|Bs|Hi|Ri|Tb|Lu|Go|Gr|Bi|Cg|Vsc|Rx|Pi|Ti|Si|Di|Wi|Im|Sl)(?=[A-Z])|(Outline|Fill|Line|Solid)$/g },
  { test: /^@tabler\/icons-react$/, name: 'Tabler', target: 'kubai-icons-react', component: true, strip: /^Icon/ },
  { test: /^@phosphor-icons\/react$|^phosphor-react$/, name: 'Phosphor', target: 'kubai-icons-react', component: true },
  { test: /^@radix-ui\/react-icons$/, name: 'Radix Icons', target: 'kubai-icons-react', component: true, strip: /Icon$/ },
  { test: /^@mui\/icons-material(\/.*)?$/, name: 'Material Icons', target: 'kubai-icons-react', component: true, strip: /(Outlined|Rounded|Sharp|TwoTone|Outline)$/ },
  { test: /^react-bootstrap-icons$/, name: 'Bootstrap Icons', target: 'kubai-icons-react', component: true },
  { test: /^@fortawesome\/(free|pro)-[\w-]+$/, name: 'Font Awesome', component: false, strip: /^fa(?=[A-Z])/ },
  { test: /^@iconify(-json)?\//, name: 'Iconify', component: false },
  { test: /^bootstrap-icons/, name: 'Bootstrap Icons', component: false },
];
const BRANDS = /^(github|gitlab|twitter|x-twitter|facebook|instagram|linkedin|youtube|google|apple-logo|figma|slack|discord|dribbble|tiktok|whatsapp|stripe|paypal|visa|mastercard|npm|react|vuejs|svelte)(-|$)/;

export const kebab = (name) => name.replace(/([a-z\d])([A-Z])/g, '$1-$2').replace(/([A-Z]+)([A-Z][a-z])/g, '$1-$2').replace(/([a-z])(\d)/gi, '$1-$2').toLowerCase();
export const pascal = (name) => name.split('-').map((p) => p[0].toUpperCase() + p.slice(1)).join('');

/** Names available in Kubai Icons. Prefers the version installed in the project over the bundled snapshot. */
export function kubaiCatalogue(project) {
  try {
    const require = createRequire(path.join(path.resolve(project), 'package.json'));
    const root = path.dirname(require.resolve('kubai-icons/package.json'));
    const names = (file) => new Set(JSON.parse(fs.readFileSync(path.join(root, 'dist', file), 'utf8')).map((i) => i.name));
    return { source: `kubai-icons ${require('kubai-icons/package.json').version} installed in this project`, verified: true, tags: JSON.parse(fs.readFileSync(path.join(root, 'dist', 'icons.json'), 'utf8')), layered: names('icons.json'), duotone: names('duotone/icons.json'), line: names('line/icons.json') };
  } catch {
    const names = (style) => new Set(bundled[style].split(' '));
    return { source: `bundled name list for kubai-icons ${bundled.version}; install the package to verify exports`, verified: false, tags: null, layered: names('layered'), duotone: names('duotone'), line: names('line') };
  }
}

/** Maps one foreign icon name to a Kubai name in the wanted style. */
export function match(name, catalogue, style = 'line') {
  const base = kebab(name);
  const trimmed = base.replace(/-(icon|\d)$/, '');
  const candidates = [base, aliases[base], trimmed, aliases[trimmed]].filter(Boolean);
  for (const c of candidates) if (catalogue[style].has(c)) return { icon: c, style, how: c === base ? 'same name' : 'known equivalent' };
  if (BRANDS.test(base)) return { icon: null, reason: 'brand mark: keep the official logo as an SVG file, it is not a UI icon' };
  const words = trimmed.split('-').filter((w) => w.length > 2);
  const near = [...catalogue[style]].filter((n) => words.some((w) => n.split('-').includes(w))).sort((a, b) => a.length - b.length || (a < b ? -1 : 1)).slice(0, 4);
  const tagged = near.length ? [] : (catalogue.tags ?? []).filter((i) => i.tags?.some((t) => words.includes(t)) && catalogue[style].has(i.name)).map((i) => i.name).slice(0, 4);
  const others = STYLES.filter((s) => s !== style && candidates.some((c) => catalogue[s].has(c)));
  return { icon: null, suggestions: [...near, ...tagged], otherStyles: others, reason: 'no verified equivalent in this style' };
}

function* walk(dir, skip) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!skip(entry.name)) yield* walk(full, skip);
    } else if (entry.isFile()) yield full;
  }
}
function* sources(dir) {
  for (const file of walk(dir, (n) => FOREIGN.has(n) || GENERATED.has(n) || VERBATIM.has(n))) if (SOURCE.has(path.extname(file)) && !/\.min\.\w+$/.test(file)) yield file;
}

/** Same length, same line breaks, but comments are spaces. Strings are respected, and a stray apostrophe in JSX text ends with its line. */
export function withoutComments(text, markup = false) {
  const blank = (t) => t.replace(/[^\n]/g, ' ');
  const pattern = /"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\[\s\S]|[^`\\])*`|\/\*[\s\S]*?\*\/|(?<![:\w])\/\/[^\n]*/g;
  const out = text.replace(pattern, (t) => (t.startsWith('/') ? blank(t) : t));
  return markup ? out.replace(/<!--[\s\S]*?-->/g, blank) : out;
}
const readable = (file, text) => withoutComments(text, /\.(vue|svelte|astro)$/.test(file));

const IMPORT = /\bimport\b\s*(type\s+(?!from\b))?([^'";()]+?)\s*\bfrom\s*(['"])([^'"\n]+)\3[ \t]*;?/g;
const libraryOf = (name) => LIBRARIES.find((l) => l.test.test(name));

/** `code` is the text without comments. Positions are valid in the original text too. */
function parseImports(code) {
  const found = [];
  for (const m of code.matchAll(IMPORT)) {
    const library = libraryOf(m[4]);
    if (!library) continue;
    const named = m[2].match(/\{([\s\S]*)\}/)?.[1] ?? '';
    const parts = named.split(',').map((p) => p.trim().replace(/\s+/g, ' ')).filter(Boolean);
    const types = m[1] ? parts : parts.filter((p) => p.startsWith('type '));
    const names = m[1] ? [] : parts.filter((p) => !p.startsWith('type ')).map((raw) => {
      const [imported, local] = raw.split(' as ');
      return { raw, imported, local: local ?? imported };
    });
    const first = m[1] ? '' : m[2].replace(/\{[\s\S]*\}/, '').replace(/,/g, '').trim();
    const namespace = first.includes('*');
    if (first && !namespace) names.push({ imported: m[4].split('/').pop().replace(/\.js$/, ''), local: first, isDefault: true });
    found.push({ start: m.index, end: m.index + m[0].length, from: m[4], library, names, types, namespace });
  }
  return found;
}

/** Ways of reaching an icon library that an import rewrite cannot follow. */
function otherReferences(code) {
  const found = [];
  const forms = [
    [/\bexport\b[^'";]*?\bfrom\s*(['"])([^'"\n]+)\1/g, 're-export'],
    [/\brequire\s*\(\s*(['"])([^'"\n]+)\1\s*\)/g, 'require()'],
    [/\bimport\s*\(\s*(['"])([^'"\n]+)\1\s*\)/g, 'dynamic import()'],
  ];
  for (const [pattern, form] of forms) for (const m of code.matchAll(pattern)) if (libraryOf(m[2])) found.push({ form, from: m[2] });
  return found;
}

/** Index just behind the `>` that closes the tag starting at `start`, looking past braces and strings. */
function tagEnd(code, start) {
  let depth = 0;
  for (let i = start; i < code.length; i++) {
    const c = code[i];
    if (c === '{') depth++;
    else if (c === '}') depth--;
    else if (depth === 0 && (c === '"' || c === "'")) {
      i = code.indexOf(c, i + 1);
      if (i < 0) return code.length;
    } else if (c === '>' && depth === 0) return i + 1;
  }
  return code.length;
}

/** Where `<Name` opens an element. `useState<Name>()` and `Props<Name>` are types: there the bracket follows a word directly. */
function* elements(code, name) {
  for (const m of code.matchAll(new RegExp(`(?<![\\w$)\\].])<${name.replace(/\$/g, '\\$')}(?=[\\s/>])`, 'g'))) yield { at: m.index + 1 + name.length, tag: code.slice(m.index, tagEnd(code, m.index)) };
}

/** Everything a migration needs to know, without touching a file. */
export function scanIcons(project, { style = 'line' } = {}) {
  if (!STYLES.includes(style)) throw new Error(`Unknown icon style "${style}". Use layered, duotone or line.`);
  const catalogue = kubaiCatalogue(project);
  const icons = new Map();
  const manual = [];
  for (const file of sources(path.resolve(project))) {
    const text = readable(file, fs.readFileSync(file, 'utf8'));
    const relative = path.relative(path.resolve(project), file);
    for (const { form, from } of otherReferences(text)) manual.push({ file: relative, reason: `${form} of ${from}: change it by hand` });
    for (const entry of parseImports(text)) {
      if (entry.namespace) manual.push({ file: relative, reason: `namespace import from ${entry.from}: list the icons used by name first` });
      if (entry.types.length) manual.push({ file: relative, reason: `types from ${entry.from} (${entry.types.map((t) => t.replace(/^type /, '')).join(', ')}): replace them, for example with ComponentType` });
      for (const { imported, local } of entry.names) {
        const clean = entry.library.strip ? imported.replace(entry.library.strip, '') : imported;
        if (!/^[A-Z]/.test(clean) || /^(Icon|FontAwesomeIcon|LucideIcon|LucideProps|IconContext)$/.test(imported)) {
          manual.push({ file: relative, reason: `${imported} from ${entry.from} is not an icon: change it by hand` });
          continue;
        }
        const key = `${entry.from}:${imported}`;
        const unnamed = [...text.matchAll(new RegExp(`<(button|a)\\b([^>]*)>\\s*<${local}\\b[^>]*/>\\s*</\\1>`, 'g'))].filter((m) => !/aria-label|title=/.test(m[2])).length;
        const known = icons.get(key) ?? { library: entry.library.name, package: entry.from, name: imported, component: entry.library.component, target: entry.library.target, files: [], unnamedControls: 0, ...match(clean, catalogue, style) };
        known.files.push(relative);
        known.unnamedControls += unnamed;
        icons.set(key, known);
      }
    }
    if (/<i\s+class(Name)?=["'][^"']*\b(fa-|bi-|material-icons)/.test(text)) manual.push({ file: relative, reason: 'icon font class names: replace each element with a Kubai component or <kubai-icon>' });
    for (const m of text.matchAll(/<(button|a)\b[^>]*>\s*(<svg\b(?![^>]*kubai)[\s\S]{0,600}?<\/svg>)/g)) if (!/<image|logo/i.test(m[2])) manual.push({ file: relative, reason: `inline SVG in a ${m[1]}: replace with a Kubai icon unless it is a brand mark` });
  }
  const list = [...icons.values()];
  return {
    style,
    catalogue: catalogue.source,
    verified: catalogue.verified,
    matched: list.filter((i) => i.icon),
    unmatched: list.filter((i) => !i.icon),
    manual: [...new Map(manual.map((m) => [m.file + m.reason, m])).values()],
  };
}

const subpath = (target, style) => (style === 'layered' ? target : `${target}/${style}`);

/**
 * Rewrites component imports. Local names stay the same, so JSX, props and accessible labels are left as they are.
 * Icons without an equivalent keep their old import and are reported.
 */
export function migrateIcons(project, { style = 'line', write = false } = {}) {
  const root = path.resolve(project);
  const report = scanIcons(root, { style });
  if (write && !report.verified) throw new Error('kubai-icons is not installed in this project, so exports cannot be verified. Install the package for your framework first, then run this again.');
  const target = new Map(report.matched.filter((i) => i.component).map((i) => [`${i.package}:${i.name}`, i]));
  const changes = [];
  for (const file of sources(root)) {
    const original = fs.readFileSync(file, 'utf8');
    const code = readable(file, original);
    const locals = [];
    const edits = []; // { start, end, text } in positions of the original
    for (const entry of parseImports(code)) {
      if (!entry.library.component || entry.namespace) continue;
      const moved = entry.names.filter((n) => target.has(`${entry.from}:${n.imported}`));
      if (!moved.length) continue;
      const specifiers = moved.map((n) => {
        const name = pascal(target.get(`${entry.from}:${n.imported}`).icon);
        locals.push(n.local);
        return name === n.local ? name : `${name} as ${n.local}`;
      });
      const kept = entry.names.filter((n) => !moved.includes(n));
      const keptDefault = kept.find((n) => n.isDefault)?.local;
      const keptNames = [...kept.filter((n) => !n.isDefault).map((n) => n.raw), ...entry.types];
      const comments = original.slice(entry.start, entry.end).match(/\/\*[\s\S]*?\*\/|(?<!:)\/\/[^\n]*/g) ?? [];
      const lines = [...comments, `import { ${specifiers.join(', ')} } from '${subpath(entry.library.target, style)}';`];
      if (keptDefault || keptNames.length) lines.push(`import ${[keptDefault, keptNames.length ? `{ ${keptNames.join(', ')} }` : null].filter(Boolean).join(', ')} from '${entry.from}';`);
      const indent = original.slice(original.lastIndexOf('\n', entry.start - 1) + 1, entry.start).match(/^\s*$/)?.[0] ?? '';
      edits.push({ start: entry.start, end: entry.end, text: lines.join(`\n${indent}`) });
    }
    // Icons inside controls should answer the control's hover and focus, not only their own 20 pixels.
    if (!/\.[cm]?ts$/.test(file)) for (const local of locals) for (const { at, tag } of elements(code, local)) if (!/\btrigger\s*=/.test(tag)) edits.push({ start: at, end: at, text: ' trigger="auto"' });
    let text = original;
    for (const e of edits.sort((a, b) => b.start - a.start)) text = text.slice(0, e.start) + e.text + text.slice(e.end);
    if (text !== original) {
      changes.push({ file: path.relative(root, file), icons: locals });
      if (write) fs.writeFileSync(file, text);
    }
  }
  return { ...report, changes, written: write, ...versionControl(root, changes.map((c) => c.file)) };
}

/** Which of these files hold work that is not committed yet. `null` when the project has no version control to go back to. */
function versionControl(root, files) {
  try {
    const run = (...args) => execFileSync('git', ['-C', root, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
    const dirty = new Set(run('status', '--porcelain=v1', '-z', '--no-renames', '--untracked-files=all', '--', '.').split('\0').filter(Boolean).map((l) => l.slice(3)));
    const prefix = run('rev-parse', '--show-prefix').trim();
    return { uncommitted: files.filter((f) => dirty.has(prefix + f.split(path.sep).join('/'))) };
  } catch {
    return { uncommitted: null };
  }
}

/** Icon packages that nothing references any more. Removes them from package.json only when asked. */
export function pruneIcons(project, { write = false } = {}) {
  const root = path.resolve(project);
  const file = path.join(root, 'package.json');
  if (!fs.existsSync(file)) throw new Error('No package.json here.');
  const manifest = JSON.parse(fs.readFileSync(file, 'utf8'));
  const installed = ['dependencies', 'devDependencies'].flatMap((group) => Object.keys(manifest[group] ?? {}).map((name) => ({ group, name })));
  const candidates = installed.filter(({ name }) => LIBRARIES.some((l) => l.test.test(name) || l.test.test(`${name}/x`)) || /^(@fortawesome\/|@iconify|@heroicons\/|bootstrap-icons|feather-icons|react-icons$)/.test(name));
  // Anything that mentions the package keeps it: styles, HTML, content, configuration, other workspaces. A wrong "unused" breaks the project.
  let ignored = '';
  try {
    ignored = fs.readFileSync(path.join(root, '.gitignore'), 'utf8');
  } catch {}
  const isIgnored = (name) => ignored.split('\n').some((l) => l.trim().replace(/^\/|\/$/g, '') === name);
  const usedIn = {};
  const note = (text, where) => {
    for (const { name } of candidates) if (!usedIn[name] && new RegExp(`${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\w-])`).test(text)) usedIn[name] = where;
  };
  const { dependencies, devDependencies, ...rest } = manifest;
  note(JSON.stringify(rest), 'package.json');
  for (const f of walk(root, (n) => FOREIGN.has(n) || (GENERATED.has(n) && isIgnored(n)))) {
    if (f === file || /^(package-lock\.json|npm-shrinkwrap\.json|yarn\.lock|pnpm-lock\.yaml|bun\.lockb?)$/.test(path.basename(f)) || fs.statSync(f).size > 4e6) continue;
    const text = fs.readFileSync(f, 'utf8');
    if (!text.slice(0, 1000).includes('\0')) note(text, path.relative(root, f));
  }
  const removable = candidates.filter(({ name }) => !usedIn[name]);
  if (write && removable.length) {
    for (const { group, name } of removable) delete manifest[group][name];
    fs.writeFileSync(file, `${JSON.stringify(manifest, null, 2)}\n`);
  }
  return { removable: removable.map((r) => r.name), stillUsed: candidates.filter((c) => !removable.includes(c)).map((c) => c.name), usedIn, written: write && removable.length > 0 };
}
