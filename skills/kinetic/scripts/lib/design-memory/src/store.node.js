// Local design memory. Two files, never uploaded, ignored by git:
//   project: <project>/.unframe/design.json     the identity this project has settled on, plus its history
//   user:    <home>/.unframe/history.json       fingerprints only, so new projects differ from recent ones

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const VERSION = 1;
const LIMIT = 60;
const FIELDS = ['artDirection', 'personality', 'colour', 'hero', 'scrollStructure', 'layout', 'typography', 'navigation', 'image', 'interaction', 'transition', 'footer', 'kind'];
const ID = /^[a-z0-9-]{1,64}$/;

/** Accepts only known, well-formed fields. Anything else (names, briefs, code) is dropped on the floor. */
export function sanitise(input) {
  if (!input || typeof input !== 'object') return null;
  const clean = {};
  for (const field of FIELDS) {
    const value = input[field];
    if (value === undefined || value === null) continue;
    if (typeof value !== 'string' || !ID.test(value)) return null;
    clean[field] = value;
  }
  if (!clean.hero || !clean.layout || !clean.artDirection) return null;
  clean.sections = Array.isArray(input.sections) ? input.sections.filter((s) => typeof s === 'string' && ID.test(s)).slice(0, 24) : [];
  if (!Number.isInteger(input.seed) || input.seed < 0 || input.seed > 0xffffffff) return null;
  clean.seed = input.seed;
  clean.intensity = Number.isInteger(input.intensity) ? Math.min(6, Math.max(0, input.intensity)) : 0;
  const time = new Date(input.timestamp ?? Date.now());
  clean.timestamp = Number.isNaN(time.getTime()) ? new Date().toISOString() : time.toISOString();
  return clean;
}

const empty = () => ({ version: VERSION, current: null, history: [] });

export function createStore({ project = process.cwd(), home = process.env.UNFRAME_HOME ?? path.join(os.homedir(), '.unframe') } = {}) {
  const files = { project: path.join(project, '.unframe', 'design.json'), user: path.join(home, 'history.json') };
  const notes = [];

  function read(scope) {
    const file = files[scope];
    let text;
    try {
      text = fs.readFileSync(file, 'utf8');
    } catch (error) {
      if (error.code !== 'ENOENT') notes.push(`Could not read ${scope} memory (${error.code}). Continuing without it.`);
      return empty();
    }
    try {
      const parsed = JSON.parse(text);
      if (!parsed || !Array.isArray(parsed.history)) throw new Error('unexpected shape');
      const history = parsed.history.map(sanitise).filter(Boolean);
      const dropped = parsed.history.length - history.length;
      if (dropped) notes.push(`Skipped ${dropped} unreadable ${scope} memory ${dropped === 1 ? 'entry' : 'entries'}.`);
      return { version: VERSION, current: sanitise(parsed.current), history, context: safeContext(parsed.context) };
    } catch {
      const backup = `${file}.corrupt-${Date.now()}`;
      try {
        fs.renameSync(file, backup);
        notes.push(`The ${scope} memory file was damaged. It was kept as ${path.basename(backup)} and a new one will be started.`);
      } catch {
        notes.push(`The ${scope} memory file is damaged and could not be moved. Continuing without it.`);
      }
      return empty();
    }
  }

  function write(scope, state) {
    const file = files[scope];
    try {
      fs.mkdirSync(path.dirname(file), { recursive: true });
      const ignore = path.join(path.dirname(file), '.gitignore');
      if (scope === 'project' && !fs.existsSync(ignore)) fs.writeFileSync(ignore, '*\n');
      const temporary = `${file}.${process.pid}.tmp`;
      fs.writeFileSync(temporary, `${JSON.stringify(state, null, 2)}\n`);
      fs.renameSync(temporary, file); // atomic, so an interrupted write cannot corrupt history
      return true;
    } catch (error) {
      notes.push(`Could not write ${scope} memory (${error.code ?? error.message}). Keep this fingerprint in the conversation instead.`);
      return false;
    }
  }

  return {
    files,
    notes,
    read,
    /** Recent fingerprints from both scopes, oldest first, without duplicates. */
    history() {
      const all = [...read('user').history, ...read('project').history].sort((a, b) => a.timestamp.localeCompare(b.timestamp));
      const seen = new Set();
      return all.filter((f) => {
        const key = `${f.seed}:${f.hero}:${f.layout}:${f.artDirection}`;
        return seen.has(key) ? false : seen.add(key);
      });
    },
    current: () => read('project'),
    save(fingerprint, context) {
      const clean = sanitise({ ...fingerprint, timestamp: new Date().toISOString() });
      if (!clean) throw new Error('This fingerprint is not valid and was not saved.');
      const saved = {};
      for (const scope of ['project', 'user']) {
        const state = read(scope);
        state.history = [...state.history.filter((f) => f.seed !== clean.seed || f.hero !== clean.hero), clean].slice(-LIMIT);
        if (scope === 'project') {
          state.current = clean;
          state.context = safeContext(context);
        } else delete state.context;
        saved[scope] = write(scope, state);
      }
      return { fingerprint: clean, saved };
    },
    export: (scope = 'project') => read(scope),
    import(payload, scope = 'project') {
      const incoming = Array.isArray(payload) ? payload : payload?.history;
      if (!Array.isArray(incoming)) throw new Error('Import expects an exported Unframe memory file.');
      const clean = incoming.map(sanitise).filter(Boolean);
      const state = read(scope);
      const known = new Set(state.history.map((f) => `${f.seed}:${f.hero}`));
      const added = clean.filter((f) => !known.has(`${f.seed}:${f.hero}`));
      state.history = [...state.history, ...added].sort((a, b) => a.timestamp.localeCompare(b.timestamp)).slice(-LIMIT);
      if (scope === 'project' && !state.current && payload?.current) {
        state.current = sanitise(payload.current);
        state.context = safeContext(payload.context);
      }
      if (!write(scope, state)) throw new Error(notes.at(-1));
      return { added: added.length, rejected: incoming.length - clean.length };
    },
    reset(scope = 'project') {
      if (!fs.existsSync(files[scope])) return false;
      fs.rmSync(files[scope]);
      return true;
    },
  };
}

/** Context without anything typed by the user: industries, kind and switches only. */
function safeContext(context) {
  if (!context || typeof context !== 'object') return undefined;
  const words = (list) => (Array.isArray(list) ? list.filter((v) => typeof v === 'string' && /^[a-z0-9-]{1,40}$/.test(v)).slice(0, 24) : []);
  const locks = Object.fromEntries(Object.entries(context.locks ?? {}).filter(([k, v]) => /^[a-zA-Z]{1,24}$/.test(k) && ID.test(v)));
  return {
    kind: ID.test(context.kind ?? '') ? context.kind : 'marketing',
    industries: words(context.industries),
    audience: /^[a-z ]{1,40}$/.test(context.audience ?? '') ? context.audience : 'general',
    assets: words(context.assets),
    prefer: words(context.prefer),
    avoid: words(context.avoid),
    locks,
    intensity: Number.isInteger(context.intensity) ? context.intensity : null,
    modes: words(context.modes),
  };
}
