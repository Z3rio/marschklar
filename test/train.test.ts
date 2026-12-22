import assert from 'node:assert/strict';
import { test } from 'node:test';
import { currentWeek, week, WEEKS, type Days } from '../src/train/programme.ts';
import { GOALS, reached, TESTS } from '../src/train/tests.ts';
import { begin, pause, resume, skip, tick } from '../src/train/timer.ts';
import { addResult, EMPTY, latest, learn, parseState } from '../src/store/state.ts';

const phases = [
  { kind: 'time', title: 'a', seconds: 10, hint: '' },
  { kind: 'time', title: 'b', seconds: 5, hint: '' },
  { kind: 'reps', title: 'c', reps: 8, hint: '' },
  { kind: 'time', title: 'd', seconds: 5, hint: '' },
] as const;
const list = [...phases];

test('the timer follows the clock, even after a long sleep', () => {
  let t = begin(list, 0);
  assert.equal(tick(list, t, 4000).left, 6000);
  assert.deepEqual([tick(list, t, 12000).index, tick(list, t, 12000).left], [1, 3000]);
  t = tick(list, t, 999_999);
  assert.equal(t.index, 2, 'repetitions wait for the user');
  t = skip(list, t, 1_000_000);
  assert.equal(tick(list, t, 1_005_000).finished, true);
});
test('a pause keeps the time that was left', () => {
  const paused = pause(begin(list, 0), 4000);
  assert.equal(tick(list, paused, 900_000).left, 6000);
  assert.equal(tick(list, resume(list, paused, 900_000), 901_000).left, 5000);
});
test('every week has the chosen number of sessions with unique keys, and finite lengths', () => {
  for (const days of [3, 4, 5] as Days[])
    for (const hard of [false, true])
      for (let w = 0; w < WEEKS * 2; w++) {
        const s = week(w, days, hard);
        assert.equal(s.length, days);
        assert.equal(new Set(s.map((x) => x.key)).size, days);
        for (const x of s) assert.ok(x.minutes >= 10 && x.minutes <= 110, `${x.title} ${x.minutes}`);
      }
});
test('the week moves on when every session is done', () => {
  const done = week(0, 4, false).map((s) => s.key);
  assert.equal(currentWeek(done.slice(1), 4, false), 0);
  assert.equal(currentWeek(done, 4, false), 1);
});
test('strength work follows the best result', () => {
  const chins = week(0, 5, true, { chins: 10 }).flatMap((s) => s.phases).find((p) => p.title === 'Chins')!;
  assert.equal(chins.kind === 'reps' && chins.reps, 6);
});
test('goals point at tests that exist, and every number has a source', () => {
  for (const g of Object.values(GOALS)) {
    for (const t of g.targets) assert.ok(TESTS[t.test]);
    if (g.targets.some((t) => t.value !== null)) assert.ok(g.sources.length);
  }
  assert.ok(reached(TESTS.lopning3, 800, 825) && !reached(TESTS.lopning3, 830, 825));
  assert.ok(reached(TESTS.chins, 5, 5) && !reached(TESTS.chins, 4, 5));
});
test('saved data survives a round trip, and broken data never crashes', () => {
  const s = learn(addResult(EMPTY, 'chins', 4, '2026-12-22'), 'sv:A', true);
  assert.deepEqual(parseState(JSON.stringify(s)), s);
  for (const bad of [null, '', '{', 'null', '[]', '7', '{"results":{"chins":7}}', '{"results":{"chins":[null]},"known":5,"done":[1]}'])
    assert.deepEqual(parseState(bad), EMPTY, String(bad));
});
test('one result for each day, newest last', () => {
  const s = addResult(addResult(EMPTY, 'chins', 4, '2026-12-22'), 'chins', 5, '2026-12-22');
  assert.equal(s.results.chins!.length, 1);
  assert.equal(latest(s, 'chins')!.v, 5);
});
