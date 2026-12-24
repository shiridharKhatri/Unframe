// Everything the tool library can do. Both interfaces use this file and neither adds a rule of its own.
import { useMemo, useState } from 'react';

export const LIMIT = 3;
export const days = ['Friday', 'Saturday', 'Sunday'];
export const kinds = ['All', 'Hand', 'Power', 'Garden', 'Decorating'];

export const tools = [
  { id: 'hammer', name: 'Claw hammer', kind: 'Hand', note: '450 grams, wooden handle' },
  { id: 'spanner', name: 'Spanner', kind: 'Hand', note: '19 mm, open and ring' },
  { id: 'saw', name: 'Hand saw', kind: 'Hand', note: 'Sharpened every spring' },
  { id: 'clamp', name: 'G clamp', kind: 'Hand', note: 'Opens to 150 mm', out: 'Thursday' },
  { id: 'level', name: 'Spirit level', kind: 'Hand', note: '1.2 metres, three vials' },
  { id: 'drill', name: 'Cordless drill', kind: 'Power', note: 'Two batteries, box of bits' },
  { id: 'jigsaw', name: 'Jigsaw', kind: 'Power', note: 'Wood and thin metal', out: 'Tuesday' },
  { id: 'spade', name: 'Spade', kind: 'Garden', note: 'Tall, for people over 1.75 m' },
  { id: 'rake', name: 'Rake', kind: 'Garden', note: 'Fourteen teeth, all present' },
  { id: 'axe', name: 'Splitting axe', kind: 'Garden', note: 'Comes with gloves' },
  { id: 'roller', name: 'Paint roller', kind: 'Decorating', note: 'New sleeve each time' },
  { id: 'ladder', name: 'Ladder', kind: 'Decorating', note: 'Six steps, 14 kilos' },
];

export function useLibrary() {
  const [mine, setMine] = useState([]);
  const [query, setQuery] = useState('');
  const [kind, setKind] = useState('All');
  const [freeOnly, setFreeOnly] = useState(false);
  const [day, setDay] = useState('Saturday');
  const [message, setMessage] = useState('');

  const status = (tool) => (mine.includes(tool.id) ? 'mine' : tool.out ? 'out' : 'free');
  const found = useMemo(() => {
    const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return tools.filter((t) => (kind === 'All' || t.kind === kind) && (!freeOnly || (!t.out && !mine.includes(t.id))) && words.every((w) => `${t.name} ${t.kind} ${t.note}`.toLowerCase().includes(w)));
  }, [query, kind, freeOnly, mine]);

  return {
    found, mine: mine.map((id) => tools.find((t) => t.id === id)), full: mine.length >= LIMIT, query, kind, freeOnly, day, message, status,
    setQuery, setKind, setFreeOnly, setDay,
    clear: () => (setQuery(''), setKind('All'), setFreeOnly(false)),
    reserve(tool) {
      if (status(tool) !== 'free') return false;
      if (mine.length >= LIMIT) {
        setMessage(`Three tools at a time. Give one back to take the ${tool.name.toLowerCase()}.`);
        return false;
      }
      setMine([...mine, tool.id]);
      setMessage(`${tool.name} is yours for a week, from ${day}.`);
      return true;
    },
    giveBack(tool) {
      setMine(mine.filter((id) => id !== tool.id));
      setMessage(`${tool.name} is free again.`);
    },
  };
}
