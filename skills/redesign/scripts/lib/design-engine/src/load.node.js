import { readFileSync } from 'node:fs';
import { createEngine } from './generate.js';
import { SLOTS } from './compat.js';

const json = (relative) => JSON.parse(readFileSync(new URL(relative, import.meta.url), 'utf8'));

export function loadData() {
  const data = { rules: json('../data/rules.json'), techniques: json('../../motion-engine/data/techniques.json') };
  for (const [, file] of SLOTS) data[file] = json(`../data/${file}.json`);
  return data;
}

export const loadEngine = () => createEngine(loadData());
