import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import { DRILLS, drillFor, drillKey, mixed } from '../src/drills/drills.ts';
import { TOPICS } from '../src/facts/topics.ts';
import { CHECKLISTS, FORMS } from '../src/forms/forms.ts';
import { RULE, RULES } from '../src/memory/rules.ts';
import { listenAt, LISTENING, windows } from '../src/signal/listening.ts';
import { ends, HAND_GROUPS, HAND_SIGNS, poseAt, signLength } from '../src/signs/hand.ts';
import { MAP_SIGNS } from '../src/signs/symbols.ts';
import { judge, measure, range } from '../src/tools/target.ts';
import { dots, UNITS } from '../src/units/units.ts';

const seeded = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const unique = (ids: string[]) => assert.equal(new Set(ids).size, ids.length);

test('every situation has one right answer per step, and says why for all of them', () => {
  unique(DRILLS.map((d) => d.id));
  for (const d of DRILLS) {
    assert.ok(TOPICS.some((t) => t.id === d.topic), d.id);
    assert.ok(d.source.url.startsWith('https://'));
    for (const s of d.steps) {
      assert.equal(s.options.filter((o) => o.right).length, 1, `${d.id}: ${s.ask}`);
      assert.ok(s.options.length >= 2 && s.options.every((o) => o.why.length > 10));
      unique(s.options.map((o) => o.text));
    }
  }
});
test('the right answer is not always in the same place', () => {
  const at = new Set(DRILLS.flatMap((d) => d.steps.map((s, i) => mixed(s.options, i + 3).findIndex((o) => o.right))));
  assert.equal(at.size, 3);
});
test('the daily situation is one that is left to do', () => {
  const known = Object.fromEntries(DRILLS.slice(1).map((d) => [drillKey(d.id), 1]));
  assert.equal(drillFor('2026-12-22', known).id, DRILLS[0]!.id);
  assert.ok(drillFor('2026-12-22', Object.fromEntries(DRILLS.map((d) => [drillKey(d.id), 1]))));
});
test('forms and rules agree, and every topic has a page', () => {
  unique([...FORMS.map((f) => f.id)]);
  unique(CHECKLISTS.map((l) => l.id));
  unique(RULES.map((r) => r.id));
  for (const f of FORMS) if (f.rule) assert.ok(RULE[f.rule], f.id);
  const pages = 'src/app/(tabs)';
  for (const t of TOPICS) assert.ok(existsSync(`${pages}${t.href}.tsx`) || t.href.startsWith('/lar/amne/') || ['sv', 'nato', 'morse', 'grader', 'logik'].includes(t.id), t.href);
});
test('listening windows', () => {
  const [one, two, , four] = LISTENING;
  assert.equal(listenAt(one, 100).left, Infinity);
  assert.deepEqual(windows(two), [[0, 5], [15, 20], [30, 35], [45, 50]]);
  assert.deepEqual(listenAt(two, 299), { on: true, left: 1 });
  assert.deepEqual(listenAt(two, 300), { on: false, left: 600 });
  assert.deepEqual(listenAt(four, 0, 55), { on: true, left: 300 });
  assert.deepEqual(listenAt(four, 3590, 0), { on: false, left: 10 });
});
test('a target can always be pointed out from its nearest landmark', () => {
  const r = seeded(9);
  for (let i = 0; i < 2000; i++) {
    const s = range(r);
    const pick = s.landmarks.reduce((best, l, n) => (measure(l, s.target.at).mils < measure(s.landmarks[best]!, s.target.at).mils ? n : best), 0);
    const right = measure(s.landmarks[pick]!, s.target.at);
    assert.ok(right.mils >= 10 && right.mils <= 100, String(right.mils));
    assert.ok(judge(s, pick, right.side, Math.round(right.mils / 10) * 10).ok);
    assert.ok(!judge(s, pick, right.side === 'Höger' ? 'Vänster' : 'Höger', right.mils).ok);
    assert.ok(!judge(s, pick, right.side, right.mils + 20).ok);
  }
});
test('hand signs move within the picture and belong to a group', () => {
  unique(HAND_SIGNS.map((h) => h.id));
  unique(MAP_SIGNS.map((m) => m.id));
  for (const h of HAND_SIGNS) {
    assert.ok(HAND_GROUPS.includes(h.group));
    assert.ok(ends(h)[0]);
    for (let t = 0; t <= signLength(h); t += 40) {
      const { a, b } = poseAt(h, t);
      for (const arm of [a, b]) assert.ok(!arm || (Number.isFinite(arm.x) && Number.isFinite(arm.y)), h.id);
    }
  }
});
test('units grow, and their dots add up', () => {
  UNITS.forEach((u, i) => {
    if (i) assert.ok(u.people[1] > UNITS[i - 1]!.people[1]);
    const d = dots(u.people);
    assert.ok(d.sure + d.extra <= 60);
    assert.ok(Math.abs((d.sure + d.extra) * d.each - u.people[1]) <= d.each);
  });
});
