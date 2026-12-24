// Everything the app knows, without React and without the page, so it can be tested on its own.
export const KEY = 'benchday-v1';
export const CAPACITY = 420; // seven hours of bench time

export const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const fromIso = (s) => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
};
export const addDays = (s, n) => {
  const d = fromIso(s);
  d.setDate(d.getDate() + n);
  return iso(d);
};
export const monday = (s) => addDays(s, -((fromIso(s).getDay() + 6) % 7));
export const duration = (m) => (m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60}` : ''}`);

const WEEKDAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];

/** Reads "Oil the oak top tomorrow 40m @Mina". Whatever it does not understand stays in the title. */
export function parse(text, today, day = today) {
  let rest = ` ${text} `;
  const take = (pattern, use) => {
    const m = rest.match(pattern);
    if (!m) return;
    const value = use(m);
    if (value !== undefined) rest = rest.replace(m[0], ' ');
  };
  const out = { day, minutes: 30, who: '' };
  take(/\s@([\p{L}][\p{L}\p{N}_-]*)(?=\s)/u, (m) => (out.who = m[1]));
  take(/\s(\d+(?:[.,]\d+)?)\s?(h|hours?|m|min|minutes?)(?:\s?(\d{1,2})\s?(?:m|min)?)?(?=\s)/i, (m) => {
    const n = Number(m[1].replace(',', '.'));
    const minutes = Math.round(/^h/i.test(m[2]) ? n * 60 + Number(m[3] ?? 0) : n);
    return minutes > 0 && minutes <= 1440 ? (out.minutes = minutes) : undefined;
  });
  take(/\s(?:on\s)?(today|tomorrow|(?:next\s)?(?:sunday|monday|tuesday|wednesday|thursday|friday|saturday))(?=\s)/i, (m) => {
    const word = m[1].toLowerCase();
    if (word === 'today') return (out.day = today);
    if (word === 'tomorrow') return (out.day = addDays(today, 1));
    const target = WEEKDAYS.indexOf(word.replace('next ', ''));
    const ahead = (target - fromIso(today).getDay() + 7) % 7 || 7;
    return (out.day = addDays(today, ahead));
  });
  return { ...out, title: rest.replace(/\s+/g, ' ').trim() };
}

let count = 0;
export const newId = () => `${Date.now().toString(36)}${(count++).toString(36)}`;

export function samples(today) {
  // sample days are working days, whatever day it is now
  const workday = (n) => {
    let d = today;
    while (n > 0) if (![0, 6].includes(fromIso((d = addDays(d, 1))).getDay())) n--;
    return d;
  };
  const job = (offset, title, minutes, who, note = '', done = false) => ({ id: newId(), day: workday(offset), title, minutes, who, note, done });
  return [
    job(0, 'Glue up the second table top', 90, 'Mina', 'Boards are stacked in order, number side up. Clamp every 25 cm and check it is flat before the glue takes.'),
    job(0, 'Sharpen the long plane', 30, 'Joren'),
    job(0, 'Cut legs for the Okafor table', 120, 'Joren', 'Four legs, 72 cm, from the ash by the door.'),
    job(0, 'Second coat of oil on the bench', 45, 'Mina', 'Thin. Wipe off after ten minutes.'),
    job(0, 'Call about the cracked hinge', 15, 'Sefa'),
    job(0, 'Sweep and empty the extractor', 25, 'Sefa', '', true),
    job(1, 'Dry fit the Okafor table', 150, 'Joren'),
    job(1, 'Photograph the finished stools', 40, 'Sefa'),
    job(2, 'Sand the table top, 120 then 180', 110, 'Mina'),
    job(2, 'Order beech dowels', 10, 'Sefa'),
    job(2, 'Fit drawer runners', 200, 'Joren'),
    job(2, 'Plane the shelf boards', 140, 'Mina', 'This day is over seven hours on purpose, so you can see what the app suggests.'),
    job(5, 'Deliver the stools', 90, 'Sefa'),
  ];
}

const okDay = (s) => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s);
export const clean = (t) =>
  t && typeof t.title === 'string' && okDay(t.day)
    ? { id: String(t.id ?? newId()), day: t.day, title: t.title.slice(0, 200), minutes: Math.min(1440, Math.max(5, Math.round(Number(t.minutes)) || 30)), who: String(t.who ?? '').slice(0, 40), note: String(t.note ?? '').slice(0, 2000), done: Boolean(t.done) }
    : null;

export function load(storage, today) {
  try {
    const raw = storage.getItem(KEY);
    if (raw === null) return { tasks: samples(today), fresh: true };
    const tasks = JSON.parse(raw).tasks.map(clean).filter(Boolean);
    return { tasks, fresh: false };
  } catch {
    return { tasks: [], fresh: false, trouble: 'Your saved jobs could not be read, so the list starts empty.' };
  }
}
export function save(storage, tasks) {
  try {
    storage.setItem(KEY, JSON.stringify({ version: 1, tasks }));
    return true;
  } catch {
    return false; // private mode or full: the app keeps working for this visit
  }
}

export function reducer(tasks, a) {
  switch (a.type) {
    case 'add':
      return [...tasks, a.task];
    case 'edit':
      return tasks.map((t) => (t.id === a.id ? clean({ ...t, ...a.change }) ?? t : t));
    case 'remove':
      return tasks.filter((t) => t.id !== a.id);
    case 'order': {
      // the given ids take the places they already hold, in their new order
      const queue = a.ids.map((id) => tasks.find((t) => t.id === id)).filter(Boolean);
      const set = new Set(queue.map((t) => t.id));
      return tasks.map((t) => (set.has(t.id) ? queue.shift() : t));
    }
    case 'set':
      return a.tasks;
    default:
      throw new Error(`Unknown action ${a.type}`);
  }
}

/** The last open job that brings an overfull day back under seven hours, and the next day with room for it. */
export function relief(tasks, day) {
  const open = tasks.filter((t) => t.day === day && !t.done);
  const load_ = (d) => tasks.filter((t) => t.day === d && !t.done).reduce((s, t) => s + t.minutes, 0);
  const over = load_(day) - CAPACITY;
  if (over <= 0) return null;
  const job = [...open].reverse().find((t) => t.minutes >= over) ?? open.at(-1);
  for (let i = 1; i < 15; i++) {
    const to = addDays(day, i);
    if ([0, 6].includes(fromIso(to).getDay())) continue;
    if (load_(to) + job.minutes <= CAPACITY) return { over, job, to };
  }
  return { over, job, to: null };
}
