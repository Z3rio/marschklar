import assert from 'node:assert/strict';
import { test } from 'node:test';
import { addResult, chooseGoal, EMPTY, follow, latest, learn, logSet, markDone, parseState, removeLog, toggleTick, unmark } from '../src/store/state.ts';
import { atlet } from '../src/train/atlet.ts';
import { atBeat, LONGEST } from '../src/train/beat.ts';
import { MOMENTS, POOLS, type Pool } from '../src/train/bogdan.ts';
import { daysToNext, spread, whenIs } from '../src/train/days.ts';
import { before, showLog } from '../src/train/loads.ts';
import { LISTS } from '../src/train/inryck.ts';
import { aimsNow, ALL, finalAims, findSession, forGoal, PROGRAMMES, weekOf } from '../src/train/programmes.ts';
import { daysUntil, fits, now, totals } from '../src/train/progress.ts';
import type { Phase } from '../src/train/session.ts';
import { GOALS, reached, TESTS } from '../src/train/tests.ts';
import { begin, isRunning, pause, resume, skip, tick } from '../src/train/timer.ts';
import { tipFor, TIPS } from '../src/train/tips.ts';

const list: Phase[] = [
  { kind: 'time', title: 'a', seconds: 10, hint: '' },
  { kind: 'time', title: 'b', seconds: 5, hint: '' },
  { kind: 'reps', title: 'c', reps: '8', hint: '' },
  { kind: 'open', title: 'd', goal: '400 m', seconds: 100, hint: '' },
  { kind: 'time', title: 'e', seconds: 60, half: true, rest: true, hint: '' },
];

test('the timer follows the clock, even after a long sleep', () => {
  let t = begin(list, 0);
  assert.equal(tick(list, t, 4000).left, 6000);
  assert.deepEqual([tick(list, t, 12000).index, tick(list, t, 12000).left], [1, 3000]);
  t = tick(list, t, 999_999);
  assert.equal(t.index, 2, 'repetitions wait for the user');
});
test('an open step counts up until you say so, and the rest is half as long', () => {
  let t = skip(list, { ...begin(list, 0), index: 2 }, 1000);
  assert.equal(tick(list, t, 81_000).left, 80_000);
  t = pause(tick(list, t, 81_000), 81_000);
  assert.equal(isRunning(t), false);
  assert.equal(tick(list, t, 500_000).left, 80_000, 'a pause does not count');
  t = resume(list, t, 500_000);
  t = skip(list, t, 510_000);
  assert.deepEqual(t.laps, [{ index: 3, ms: 90_000 }]);
  assert.equal(t.left, 45_000);
  assert.equal(tick(list, t, 555_000).finished, true);
});
test('a pause keeps the time that was left', () => {
  const paused = pause(begin(list, 0), 4000);
  assert.equal(tick(list, paused, 900_000).left, 6000);
  assert.equal(tick(list, resume(list, paused, 900_000), 901_000).left, 5000);
});

test('every week of every programme has sessions that can be found again and run to the end', () => {
  for (const p of ALL)
    for (let w = 1; w <= (p.weeks || 3); w++) {
      const week = weekOf(p, w);
      assert.ok(week.length >= 2, `${p.id} ${w}`);
      assert.equal(new Set(week.map((x) => x.key)).size, week.length);
      for (const x of week) {
        assert.equal(findSession(x.key)!.session.title, x.title);
        assert.ok(x.minutes >= 2 && x.minutes <= 260, `${x.key} ${x.minutes}`);
        assert.ok(x.phases.length && x.groups.every((g) => g.rows.length), x.key);
        assert.doesNotMatch(JSON.stringify(x), /undefined|NaN|null/, x.key);
        let t = begin(x.phases, 0);
        for (let i = 0; !t.finished; i++) t = skip(x.phases, t, i * 60_000);
      }
    }
  for (const bad of ['', 'fjs', 'fjs:0:p1', 'fjs:17:p1', 'fjs:x:p1', 'fjs:1:p9', '0-int', 'nope:1:p1']) assert.equal(findSession(bad), null, bad);
});
test('the programmes say what the documents say', () => {
  const s = (key: string) => findSession(key)!.session;
  assert.deepEqual(s('fjs:14:p5').march, { km: 15, kg: 20 });
  assert.deepEqual(s('sog:21:p5').march, { km: 18, kg: 20 });
  assert.deepEqual(s('amf4:6:m2').march, { km: 20, kg: 20 });
  assert.deepEqual(s('infor-gu:9:m1').march, { km: 10, kg: 15 });
  assert.equal(s('fjs:10:p1').title, 'Distans 20 km');
  assert.equal(s('fjs:12:p3').phases.filter((p) => p.kind === 'open' && p.hard).length, 15);
  // Chins and dips take turns with 45 seconds of rest, everything else has a minute.
  const strength = s('fjs:1:p2').phases;
  const at = strength.findIndex((p) => p.title === 'Chins');
  assert.deepEqual([strength[at + 1], strength[at + 2]].map((p) => [p!.title, p!.kind === 'time' && p!.seconds]), [['Vila', 45], ['Dips', false]]);
  assert.equal(PROGRAMMES.fjs.periods.length, 6);
  for (const p of ALL.filter((x) => x.weeks)) {
    assert.equal(p.periods[0]!.from, 1);
    assert.equal(p.periods.at(-1)!.to, p.weeks);
    p.periods.slice(1).forEach((x, i) => assert.equal(x.from, p.periods[i]!.to + 1, p.id));
  }
});
test('every goal has a programme that starts at the beginning, and no lowest level is ever an aim', () => {
  for (const g of Object.values(GOALS)) {
    assert.ok(forGoal(g.id).length && g.sources.length);
    for (const f of g.floor) {
      const aims = forGoal(g.id).filter((p) => p.goals[0] === g.id).flatMap((p) => finalAims(p)).filter((a) => a.test === f.test);
      for (const a of aims) if (f.test !== 'step') assert.ok(reached(TESTS[f.test], a.n!, f.value) && a.n !== f.value, `${g.id} ${f.test}`);
    }
  }
  assert.equal(forGoal('jagare')[0]!.id, 'fjs');
  assert.equal(aimsNow(PROGRAMMES.fjs, 5)!.to, 10, 'a week of rest looks ahead');
  for (const p of ALL) for (const a of p.periods.flatMap((x) => x.aims ?? [])) assert.equal(!!a.test, a.n !== undefined, a.label);
});

test('the next session, the end of a week and the end of the programme', () => {
  let s = follow(EMPTY, 'fjs', 16);
  assert.equal(s.goal, 'jagare');
  assert.equal(now(s).next!.key, 'fjs:16:p1');
  for (const x of now(s).sessions) s = markDone(s, x.key, '2026-12-22');
  assert.equal(now(s).next, null);
  assert.equal(now(s).last, true);
  assert.equal(now(unmark(s, 'fjs:16:p2')).next!.key, 'fjs:16:p2');
  assert.equal(now(follow(EMPTY, 'trana1', 40)).last, false);
});
test('a new goal keeps a programme that leads there and replaces one that does not', () => {
  const base = follow(EMPTY, 'infor-gu', 4);
  assert.deepEqual([chooseGoal(base, 'jagare').programme, chooseGoal(base, 'jagare').week], ['infor-gu', 4]);
  assert.deepEqual([chooseGoal(base, 'sog').programme, chooseGoal(base, 'sog').week], ['sog', 1]);
  assert.equal(chooseGoal(EMPTY, 'monstring').programme, 'infor-gu');
});
test('totals add up, and unknown sessions are ignored', () => {
  const s = ['fjs:14:p5', 'infor-gu:1:m1', 'gone:1:x'].reduce((a, k) => markDone(a, k, '2026-12-22'), EMPTY);
  assert.deepEqual([totals(s).km, totals(s).kg], [21, 20]);
});
test('whether the programme fits before the day', () => {
  assert.equal(daysUntil('2027-03-29', '2027-03-27'), 2);
  assert.match(fits(PROGRAMMES.fjs, 1, 16 * 7), /precis/);
  assert.match(fits(PROGRAMMES.fjs, 1, 16 * 7 - 1), /hinns inte/);
  assert.match(fits(PROGRAMMES.fjs, 10, 100), /till godo/);
});

test('FM-Atlet counts as in the published examples', () => {
  assert.deepEqual(atlet('herr', 47 * 60 + 59, 180, 22), { points: 11, grade: 1 });
  assert.deepEqual(atlet('herr', 40 * 60, 75, 10), { points: 105, grade: 3 });
  assert.deepEqual(atlet('dam', 48 * 60, 45, 1), { points: 82, grade: 3 });
  assert.equal(atlet('herr', 60 * 60, 40, 1).grade, null);
});
test('the times of Bogdan only grow, and the aim is between good and required', () => {
  for (const pool of ['16', '12'] as Pool[]) {
    const splits = MOMENTS.flatMap((m) => (m.split[pool] ? [m.split[pool]] : []));
    splits.slice(1).forEach(([good, need], i) => assert.ok(good > splits[i]![0] && need > splits[i]![1] && good < need));
    const [good, need] = splits.at(-1)!;
    assert.ok(POOLS[pool].aim > good && POOLS[pool].aim < need);
  }
  assert.equal(MOMENTS.at(-1)!.split[16]![1], GOALS.rojdyk.floor.find((f) => f.test === 'bogdan')!.value);
});
test('fifty beats a minute is twenty-five repetitions', () => {
  assert.deepEqual(atBeat(0), { reps: 0, down: true });
  assert.equal(atBeat(60_000).reps, 25);
  assert.equal(atBeat(9e9).reps, LONGEST);
});
test('one tip a day, and a checklist without duplicates', () => {
  assert.equal(new Set(TIPS.map((_, i) => tipFor(`2027-01-${String(i + 1).padStart(2, '0')}`))).size, TIPS.length);
  const ids = LISTS.flatMap((l) => l.items.map(([id]) => id));
  assert.equal(new Set(ids).size, ids.length);
});

test('saved data survives a round trip, and broken data never crashes', () => {
  let s = learn(addResult(follow(EMPTY, 'fjs', 7), 'chins', 4, '2026-12-22'), 'sv:A', true);
  s = { ...toggleTick(markDone(s, 'fjs:7:p1', '2026-12-22'), 'p-id'), date: '2027-05-01', daily: '2026-12-22' };
  assert.deepEqual(parseState(JSON.stringify(s)), s);
  for (const bad of [null, '', '{', 'null', '[]', '7', '{"results":{"chins":7}}', '{"results":{"chins":[null]},"known":5,"done":[1,null]}', '{"week":-3,"date":"igår","ticks":[7],"programme":"x"}'])
    assert.deepEqual(parseState(bad), EMPTY, String(bad));
  assert.equal(parseState('{"programme":"fjs","week":99}').week, 16);
});
test('data from the first version keeps goal, results and what you know', () => {
  const old = parseState('{"goal":"jagare","days":4,"done":["0-int","0-s1"],"results":{"lopning10":[{"v":3030,"d":"2026-12-10"}]},"known":{"sv:A":2},"sound":false}');
  assert.deepEqual([old.goal, old.done, old.results.lopning10![0]!.v, old.known['sv:A'], old.sound], ['jagare', [], 3030, 2, false]);
  assert.equal(now(old).programme.id, 'fjs');
});
test('one result for each day, newest last', () => {
  const s = addResult(addResult(EMPTY, 'chins', 4, '2026-12-22'), 'chins', 5, '2026-12-22');
  assert.equal(s.results.chins!.length, 1);
  assert.equal(latest(s, 'chins')!.v, 5);
});

test('the best set of the day is kept, and last time does not change while you train', () => {
  let s = logSet(EMPTY, 'marklyft', { kg: 60, n: 5, d: '2026-12-01' });
  s = logSet(s, 'marklyft', { kg: 65, n: 5, d: '2026-12-08' });
  s = logSet(s, 'marklyft', { kg: 62.5, n: 8, d: '2026-12-08' });
  assert.deepEqual(s.logs.marklyft, [{ kg: 60, n: 5, d: '2026-12-01' }, { kg: 65, n: 5, d: '2026-12-08' }]);
  assert.equal(before(s.logs, 'marklyft', '2026-12-08')?.kg, 60);
  assert.equal(showLog({ kg: 62.5, n: 8, d: '' }), '62,5 kg × 8');
  assert.deepEqual(parseState(JSON.stringify(s)).logs, s.logs);
  assert.deepEqual(removeLog(removeLog(s, 'marklyft', '2026-12-01'), 'marklyft', '2026-12-08').logs, {});
  const bad = { ...EMPTY, days: [0, 9, 'x', 0, 3], logs: { marklyft: [{ kg: -1, n: 5, d: '2026-12-01' }, null], hittepa: [{ n: 1, d: '2026-12-01' }], chins: 3 } };
  assert.deepEqual([parseState(JSON.stringify(bad)).logs, parseState(JSON.stringify(bad)).days], [{}, [0, 3]]);
});
test('training days say when the next session is', () => {
  assert.equal(daysToNext([], 0, false), null);
  assert.equal(daysToNext([0, 3], 0, false), 0);
  assert.equal(daysToNext([0, 3], 0, true), 3);
  assert.equal(daysToNext([0], 0, true), 7);
  assert.equal(whenIs(3, 0), 'på torsdag');
  assert.equal(whenIs(1, 6), 'i morgon');
  for (let n = 1; n <= 7; n++) assert.equal(spread(n).length, Math.min(n, 6));
});
test('every repetition of a weighted exercise can be logged', () => {
  const logged = ALL.flatMap((p) => weekOf(p, 1)).flatMap((x) => x.phases).flatMap((p) => (p.kind === 'reps' && p.log ? [p.log.what] : []));
  assert.ok(logged.includes('kg') && logged.includes('antal'));
});

test('no programme is named after the place that published it', () => {
  for (const p of ALL) assert.doesNotMatch(p.name, /göteborg|karlskrona|garnison|bergslagen/i, p.id);
});

test('three sessions a week follows the archived programme', () => {
  const p = PROGRAMMES['tre-pass'];
  for (let w = 1; w <= 8; w++) assert.equal(weekOf(p, w).length, 3, `week ${w}`);
  assert.deepEqual(weekOf(p, 5).map((x) => x.title), ['Vargen kommer', 'Ben och bål', 'Fem plus mage']);
  const wolf = weekOf(p, 5)[0]!;
  assert.equal(wolf.phases.filter((x) => x.hard).length, 5);
  assert.equal(weekOf(p, 5)[2]!.groups.at(-1)!.rows.length, 4);
});

test('Utmanaren follows the archived programme', () => {
  const p = PROGRAMMES.utmanaren;
  const weeks = Array.from({ length: 12 }, (_, i) => weekOf(p, i + 1));
  assert.deepEqual(weeks.map((w) => w.length), [4, 5, 5, 6, 4, 6, 5, 5, 4, 6, 5, 4]);
  assert.equal(new Set(weeks.flat().map((x) => x.title)).size, 51);
  assert.equal(p.archived, true);
  const find = (week: number, title: string) => weeks[week - 1]!.find((x) => x.title === title)!;
  const reps = (x: { phases: Phase[] }) => x.phases.flatMap((f) => (f.kind === 'reps' ? [Number(f.reps)] : []));
  assert.equal(reps(find(12, '600 repetitioner')).reduce((a, b) => a + b), 600);
  assert.deepEqual(reps(find(1, 'Alienpyramiden')).slice(0, 9), [10, 20, 30, 40, 50, 40, 30, 20, 10]);
  assert.deepEqual(reps(find(10, 'Starka armar')), [20, 20, 20, 20, 15, 15, 15, 15, 10, 10, 10, 10]);
  assert.equal(find(6, 'Femton kilometer').phases.filter((f) => f.kind === 'open' && f.goal === '15 km').length, 1);
  assert.deepEqual([weeks[0]!, weeks[11]!].map((w) => w.filter((x) => x.test === 'lopning3').length), [1, 1], 'the same test first and last');
  // Its press is done with the hands on the floor, so there is no weight to write down.
  assert.ok(weeks.flat().every((x) => x.phases.every((f) => f.kind !== 'reps' || f.log?.what !== 'kg')));
});
test('where Utmanaren contradicts itself, the session says so', () => {
  const said = [1, 2, 8, 10, 11].flatMap((w) => weekOf(PROGRAMMES.utmanaren, w)).filter((x) => /dokumentet/i.test(x.why)).map((x) => x.title);
  assert.deepEqual(said, ['Alienpyramiden', 'Lilla backpasset', 'Runt arenan', 'Starka armar', 'Tio varv']);
});
test('a circuit can hold runs and rests, and a longer pause is not a round', () => {
  const x = weekOf(PROGRAMMES.utmanaren, 8)[0]!;
  assert.deepEqual(x.groups.map((g) => g.title), ['4 varv', 'Paus', '4 varv']);
  const middle = x.phases.findIndex((f) => f.kind === 'time' && f.seconds === 80);
  assert.deepEqual(x.phases.slice(middle - 1, middle + 2).map((f) => f.title), ['Vila', 'Vila', 'Spring hårt']);
  assert.match(x.phases[middle + 1]!.hint, /^Del 2, varv 1 av 4\./);
  assert.equal(x.phases.filter((f) => f.kind === 'open' && f.goal === '400 m').length, 8);
});
