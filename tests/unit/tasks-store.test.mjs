import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CAPACITY, KEY, addDays, load, monday, parse, reducer, relief, samples, save } from '../../examples/productivity-dashboard/src/store.js';

const today = '2026-12-24'; // a Thursday
const memory = (value = null) => ({ value, getItem: () => value, setItem(_, v) { value = v; this.value = v; } });
const job = (id, day, minutes, done = false) => ({ id, day, title: id, minutes, who: '', note: '', done });

test('the capture line reads person, time and day and keeps the rest as title', () => {
  assert.deepEqual(parse('Oil the oak top tomorrow 40m @Mina', today), { day: '2026-12-25', minutes: 40, who: 'Mina', title: 'Oil the oak top' });
  assert.deepEqual(parse('Fit runners 1h 30 on monday', today), { day: '2026-12-28', minutes: 90, who: '', title: 'Fit runners' });
  assert.equal(parse('Glue 1,5h', today).minutes, 90);
  assert.equal(parse('Sand to 180 grit', today).title, 'Sand to 180 grit');
  assert.equal(parse('Rest thursday', today).day, '2026-12-31', 'the weekday of today means next week');
});

test('dates cross months, years and clock changes', () => {
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(addDays('2026-03-28', 2), '2026-03-30');
  assert.equal(monday('2026-12-27'), '2026-12-21');
});

test('saved work survives, damaged work is reported and nothing throws', () => {
  const store = memory();
  const { tasks, fresh } = load(store, today);
  assert.ok(fresh && tasks.length > 5);
  assert.ok(save(store, tasks));
  assert.deepEqual(load(store, today).tasks, tasks);
  assert.equal(JSON.parse(store.value).version, 1);
  assert.ok(load(memory('{oops'), today).trouble);
  assert.equal(load(memory(JSON.stringify({ tasks: [null, { title: 'x', day: 'soon' }, job('a', today, 20)] })), today).tasks.length, 1);
  assert.equal(save({ setItem() { throw new Error('full'); } }, tasks), false);
  assert.equal(KEY, 'benchday-v1');
});

test('reordering moves only the named jobs', () => {
  const list = ['a', 'x', 'b', 'c'].map((id) => job(id, today, 10));
  assert.deepEqual(reducer(list, { type: 'order', ids: ['c', 'a', 'b'] }).map((t) => t.id), ['c', 'x', 'a', 'b']);
  assert.throws(() => reducer(list, { type: 'nonsense' }));
});

test('an overfull day offers a job and the next working day with room', () => {
  assert.equal(relief([job('a', today, CAPACITY)], today), null);
  const friday = '2026-12-25';
  const help = relief([job('a', friday, 400), job('b', friday, 60)], friday);
  assert.deepEqual([help.over, help.job.id, help.to], [40, 'b', '2026-12-28']);
  assert.ok(samples('2026-12-26').some((t) => relief(samples('2026-12-26'), t.day)), 'the samples show the feature');
});
