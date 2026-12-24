import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { reorderList, toastStack } from '@motion/micro.js';
import { directional, flip } from '@motion/transitions.js';
import { useMotion } from '@motion/react.js';
import { Armchair, CalendarCheck, Download, Keyboard, Timer, Trash } from 'kubai-icons-react';
import { ChevronDown, ChevronLeft, ChevronRight, Grip, Plus, X } from 'kubai-icons-react/line';
import Tick from './Tick.jsx';
import { CAPACITY, addDays, duration, fromIso, iso, load, monday, newId, parse, reducer, relief, save } from './store.js';

const today = iso(new Date());
const long = new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
const short = new Intl.DateTimeFormat('en-GB', { weekday: 'short' });
const name = (d) => (d === today ? 'Today' : d === addDays(today, 1) ? 'Tomorrow' : long.format(fromIso(d)));
const inline = (d) => (d === today ? 'today' : d === addDays(today, 1) ? 'tomorrow' : `on ${long.format(fromIso(d))}`);
const first = load(localStorage, today);

export default function App() {
  const [tasks, send] = useReducer(reducer, first.tasks);
  const [sample, setSample] = useState(first.fresh);
  const [day, setDay] = useState(today);
  const [who, setWho] = useState('');
  const [chosen, setChosen] = useState(null);
  const [text, setText] = useState('');
  const capture = useRef(null);
  const latest = useRef(tasks);
  latest.current = tasks;

  const toasts = useRef(null);
  const toastHost = useMotion((node) => (toasts.current = toastStack(node, { life: 6000 })));
  const say = useCallback((message, before) => {
    toasts.current?.show(message, before ? { action: 'Undo', onAction: () => send({ type: 'set', tasks: before }) } : {});
  }, []);

  useEffect(() => {
    if (first.trouble) say(first.trouble);
  }, [say]);
  useEffect(() => {
    if (!save(localStorage, tasks)) say('This browser does not let the page save. Your jobs last until you close the tab.');
  }, [tasks, say]);

  const inDay = tasks.filter((t) => t.day === day && (!who || t.who === who));
  const open = inDay.filter((t) => !t.done);
  const done = inDay.filter((t) => t.done);
  const people = useMemo(() => [...new Set(tasks.map((t) => t.who).filter(Boolean))].sort(), [tasks]);
  const minutes = open.reduce((s, t) => s + t.minutes, 0);
  const help = who ? null : relief(tasks, day);
  const task = tasks.find((t) => t.id === chosen);

  const goTo = useCallback((to) => {
    setChosen(null);
    if (to === day) return;
    directional(() => flushSync(() => setDay(to)), { direction: to > day ? 1 : -1, distance: 24, duration: 260 });
  }, [day]);

  // N or / starts a new job, the arrows change the day, as long as nobody is typing.
  useEffect(() => {
    const key = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'Escape' && !e.defaultPrevented) return setChosen(null);
      if (e.target.closest('input, textarea, select, button, [contenteditable]')) return;
      if (e.key === 'n' || e.key === '/') {
        e.preventDefault();
        capture.current.focus();
      } else if (e.key === 'ArrowRight') goTo(addDays(day, 1));
      else if (e.key === 'ArrowLeft') goTo(addDays(day, -1));
      else if (e.key === 't') goTo(today);
    };
    addEventListener('keydown', key);
    return () => removeEventListener('keydown', key);
  }, [day, goTo]);

  const rows = () => document.querySelectorAll('[data-key]');
  const complete = (t) => {
    const before = latest.current;
    flip(rows, () => flushSync(() => send({ type: 'edit', id: t.id, change: { done: !t.done } })), { duration: 320 });
    say(t.done ? `“${t.title}” is open again.` : `“${t.title}” is done.`, before);
  };
  const remove = (t) => {
    const before = latest.current;
    setChosen(null);
    flip(rows, () => flushSync(() => send({ type: 'remove', id: t.id })), { duration: 280 });
    say(`“${t.title}” is deleted.`, before);
  };
  const move = (t, to) => {
    const before = latest.current;
    setChosen(null);
    flip(rows, () => flushSync(() => send({ type: 'edit', id: t.id, change: { day: to } })), { duration: 280 });
    say(`“${t.title}” is planned for ${inline(to).replace(/^on /, '')}.`, before);
  };
  const add = (e) => {
    e.preventDefault();
    const p = parse(text, today, day);
    if (!p.title) return capture.current.focus();
    flip(rows, () => flushSync(() => {
      send({ type: 'add', task: { id: newId(), note: '', done: false, ...p } });
      setText('');
      setWho('');
    }), { duration: 280 });
    if (p.day !== day) say(`Added for ${inline(p.day).replace(/^on /, '')}.`);
  };
  const exportJobs = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify({ version: 1, tasks }, null, 2)], { type: 'application/json' }));
    Object.assign(document.createElement('a'), { href: url, download: `benchday-${today}.json` }).click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const list = useMotion((node) => reorderList(node, { onChange: (nodes) => send({ type: 'order', ids: nodes.map((n) => n.dataset.key) }) }));
  const reading = text.trim() ? parse(text, today, day) : null;

  return (
    <div className="app" data-panel={task ? 'open' : undefined}>
      <header className="top">
        <h1><Armchair size={26} trigger="parent" /> Benchday</h1>
        <div className="top-tools">
          <button type="button" className="quiet" onClick={() => goTo(today)} disabled={day === today}><CalendarCheck size={22} trigger="parent" /> Today</button>
          <button type="button" className="quiet" onClick={exportJobs} aria-label="Save a copy of all jobs"><Download size={22} trigger="parent" /> <span>Save a copy</span></button>
        </div>
      </header>

      <Days tasks={tasks} day={day} onPick={goTo} />

      <main className="bench">
        <section className="list" aria-labelledby="day-title">
          <div className="list-head">
            <h2 id="day-title">{name(day)}</h2>
            <p className="load" data-over={minutes > CAPACITY || undefined}>
              {open.length === 0 ? 'Nothing open' : `${open.length} ${open.length === 1 ? 'job' : 'jobs'}, ${duration(minutes)}`}
            </p>
          </div>

          {people.length > 1 && (
            <div className="people" role="group" aria-label="Show jobs for">
              {['', ...people].map((p) => (
                <button key={p || 'all'} type="button" aria-pressed={who === p} onClick={() => setWho(p)}>{p || 'Everyone'}</button>
              ))}
            </div>
          )}

          {help && (
            <div className="relief">
              <p><Timer size={24} /> <span>{duration(help.over)} more than the day holds.{help.to ? ` “${help.job.title}” would fit ${inline(help.to)}.` : ' The next two weeks are full as well.'}</span></p>
              {help.to && <button type="button" onClick={() => move(help.job, help.to)}>Move it</button>}
            </div>
          )}

          <ul className="rows" ref={list}>
            {open.map((t) => (
              <Row key={t.id} t={t} chosen={t.id === chosen} onTick={() => complete(t)} onOpen={() => setChosen((c) => (c === t.id ? null : t.id))} />
            ))}
          </ul>
          {open.length === 0 && (
            <p className="empty">{done.length ? 'Everything for this day is done.' : 'Nothing planned. Write the first job in the bar below.'}</p>
          )}

          {done.length > 0 && (
            <details className="done">
              <summary><ChevronDown size={20} trigger="none" /> {done.length} done</summary>
              <ul className="rows">
                {done.map((t) => (
                  <Row key={t.id} t={t} chosen={t.id === chosen} onTick={() => complete(t)} onOpen={() => setChosen((c) => (c === t.id ? null : t.id))} />
                ))}
              </ul>
            </details>
          )}

          {sample && (
            <p className="sample">
              These are sample jobs.{' '}
              <button type="button" onClick={() => { const before = latest.current; setChosen(null); send({ type: 'set', tasks: [] }); setSample(false); say('The sample jobs are gone.', before); }}>Clear them</button>
            </p>
          )}
        </section>

        <aside className="panel" aria-label="Job details" inert={!task}>
          <div className="panel-inner">{task && <Details key={task.id} t={task} onChange={(change) => send({ type: 'edit', id: task.id, change })} onMove={(to) => move(task, to)} onDelete={() => remove(task)} onClose={() => setChosen(null)} />}</div>
        </aside>
      </main>

      <form className="capture" onSubmit={add}>
        <label htmlFor="new-job" className="sr-only">New job</label>
        <input id="new-job" ref={capture} value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === 'Escape' && (setText(''), e.currentTarget.blur())} placeholder="Oil the oak top tomorrow 40m @Mina" autoComplete="off" enterKeyHint="done" aria-describedby="reading" />
        <p id="reading" className="reading">
          {reading ? [name(reading.day), duration(reading.minutes), reading.who].filter(Boolean).join(', ') : <span className="hint"><Keyboard size={20} /> Press N to write a job</span>}
        </p>
        <button type="submit" aria-label="Add job"><Plus size={24} trigger="parent" /></button>
      </form>
      <div className="toasts" ref={toastHost} />
    </div>
  );
}

function Days({ tasks, day, onPick }) {
  const start = monday(day);
  const days = Array.from({ length: 14 }, (_, i) => addDays(start, i));
  const strip = useRef(null);
  useEffect(() => {
    const node = strip.current.querySelector('[aria-current]');
    strip.current.scrollTo({ left: node.offsetLeft - strip.current.clientWidth / 2 + node.clientWidth / 2 });
  }, [day]);
  return (
    <nav className="days" aria-label="Days">
      <button type="button" className="week" onClick={() => onPick(addDays(day, -7))} aria-label="One week back"><ChevronLeft size={22} trigger="parent" /></button>
      <ol ref={strip}>
        {days.map((d) => {
          const minutes = tasks.filter((t) => t.day === d && !t.done).reduce((s, t) => s + t.minutes, 0);
          const weekend = [0, 6].includes(fromIso(d).getDay());
          return (
            <li key={d} data-weekend={weekend || undefined}>
              <button type="button" onClick={() => onPick(d)} aria-current={d === day ? 'date' : undefined} aria-label={`${long.format(fromIso(d))}, ${minutes ? `${duration(minutes)} planned` : 'nothing planned'}`}>
                <span className="days-name">{d === today ? 'Today' : short.format(fromIso(d))}</span>
                <span className="days-number">{fromIso(d).getDate()}</span>
                <span className="days-load" data-over={minutes > CAPACITY || undefined}><i style={{ transform: `scaleY(${Math.min(1.15, minutes / CAPACITY)})` }} /></span>
              </button>
            </li>
          );
        })}
      </ol>
      <button type="button" className="week" onClick={() => onPick(addDays(day, 7))} aria-label="One week ahead"><ChevronRight size={22} trigger="parent" /></button>
    </nav>
  );
}

function Row({ t, chosen, onTick, onOpen }) {
  return (
    <li className="row" data-key={t.id} data-name={t.title} data-done={t.done || undefined} data-chosen={chosen || undefined}>
      <Tick done={t.done} title={t.title} onClick={onTick} />
      <button type="button" className="row-main" aria-expanded={chosen} onClick={onOpen}>
        <span className="row-title">{t.title}</span>
        <span className="row-who">{t.who}</span>
        <span className="row-time">{duration(t.minutes)}</span>
      </button>
      {!t.done && <button type="button" className="row-grip" data-handle aria-label={`Reorder ${t.title}`}><Grip size={20} trigger="none" /></button>}
    </li>
  );
}

function Details({ t, onChange, onMove, onDelete, onClose }) {
  const [title, setTitle] = useState(t.title);
  const box = useRef(null);
  useEffect(() => {
    if (matchMedia('(max-width: 60rem)').matches) box.current.querySelector('button').focus();
  }, []);
  return (
    <div ref={box}>
      <div className="panel-top">
        <p>{name(t.day)}</p>
        <button type="button" className="quiet square" onClick={onClose} aria-label="Close details"><X size={22} trigger="parent" /></button>
      </div>
      <label htmlFor="d-title">Job</label>
      <textarea id="d-title" rows="2" value={title} aria-invalid={!title.trim()} aria-describedby="d-title-help" onChange={(e) => { const v = e.target.value.replace(/\n/g, ' '); setTitle(v); if (v.trim()) onChange({ title: v }); }} />
      <p id="d-title-help" className="problem">{title.trim() ? '' : 'A job needs a name. The old one is kept until you write a new one.'}</p>
      <div className="panel-pair">
        <div><label htmlFor="d-who">Who</label><input id="d-who" value={t.who} autoComplete="off" onChange={(e) => onChange({ who: e.target.value })} /></div>
        <div>
          <label htmlFor="d-min">Time</label>
          <select id="d-min" value={t.minutes} onChange={(e) => onChange({ minutes: Number(e.target.value) })}>
            {[...new Set([5, 10, 15, 20, 30, 45, 60, 90, 120, 150, 180, 240, 300, 420, t.minutes])].sort((a, b) => a - b).map((m) => <option key={m} value={m}>{duration(m)}</option>)}
          </select>
        </div>
      </div>
      <label htmlFor="d-day">Day</label>
      <input id="d-day" type="date" value={t.day} onChange={(e) => e.target.value && e.target.value !== t.day && onMove(e.target.value)} />
      <label htmlFor="d-note">Note</label>
      <textarea id="d-note" rows="6" value={t.note} onChange={(e) => onChange({ note: e.target.value })} />
      <button type="button" className="quiet danger" onClick={onDelete}><Trash size={22} trigger="parent" /> Delete this job</button>
    </div>
  );
}
