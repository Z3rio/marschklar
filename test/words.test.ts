import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isLight, lightLeft, sun } from '../src/scene/daylight.ts';
import { sceneFor } from '../src/scene/scenes.ts';
import { EMPTY, type State } from '../src/store/state.ts';
import { GOALS, type TestId } from '../src/train/tests.ts';
import { report, sayTime } from '../src/train/words.ts';

const having = (results: Partial<Record<TestId, number[]>>): State => ({
  ...EMPTY,
  results: Object.fromEntries(Object.entries(results).map(([k, v]) => [k, v.map((x, i) => ({ v: x, d: `2026-12-0${i + 1}` }))])),
});
test('time is said the way people say it', () => {
  assert.deepEqual([1, 40, 60, 90, 150, 185, 900].map(sayTime), ['en sekund', '40 sekunder', 'en minut', 'en och en halv minut', 'två och en halv minut', 'tre minuter', '15 minuter']);
});
test('the main test leads until it is reached', () => {
  const r = report(having({ lopning10: [3030], rygg: [90], dips: [8], chins: [4], step: [52], marklyft: [11] }), GOALS.jagare);
  assert.equal(r.headline, 'Två och en halv minut kvar på milen.');
  assert.equal(r.body, 'Statisk rygg sitter redan. Dips och chins är nära. Steptestet är det som återstår mest av.');
  const next = report(having({ lopning10: [2800], rygg: [90], dips: [9], chins: [5], step: [74], marklyft: [15] }), GOALS.jagare);
  assert.equal(next.headline, 'En dip kvar.');
});
test('no results, all reached, and goals without levels', () => {
  assert.equal(report(EMPTY, GOALS.monstring).headline, 'Var står du i dag?');
  assert.equal(report(having({ lopning10: [2800], rygg: [90], dips: [10], chins: [5], step: [75], marklyft: [15] }), GOALS.jagare).headline, 'Du når alla målen.');
  assert.equal(report(having({ armhavningar: [10] }), GOALS.monstring).headline, 'Nu vet du var du börjar.');
  assert.equal(report(having({ armhavningar: [10, 14] }), GOALS.monstring).headline, 'Fyra fler armhävningar än när du började.');
  assert.equal(report(having({ simning: [300] }), GOALS.amfibie).headline, '100 meter kvar i vattnet.');
  // Reaching one published level says nothing about tests not yet taken.
  assert.notEqual(report(having({ rygg: [95] }), GOALS.jagare).headline, 'Du når alla målen.');
});
test('the sentences never break, whatever the results', () => {
  for (const goal of Object.values(GOALS))
    for (let n = 0; n < 60; n++) {
      const some = Object.fromEntries(goal.targets.filter((_, i) => (n >> i % 5) & 1).map((t, i) => [t.test, [((n * 37 + i * 91) % 1500) + 1]]));
      const { headline, body } = report(having(some), goal);
      assert.doesNotMatch(headline + body, /undefined|NaN|null|\s\s| \./);
      assert.match(headline, /^[A-ZÅÄÖ\d].*[.?]$/);
    }
});
test('daylight is roughly right for the middle of Sweden', () => {
  const hour = (ms: number) => new Date(ms).getUTCHours() + new Date(ms).getUTCMinutes() / 60;
  const winter = sun(new Date('2026-12-22T10:00Z'));
  const summer = sun(new Date('2026-06-21T10:00Z'));
  // Almanac times for Stockholm: 08:44 to 14:49 and 03:31 to 22:08, local time.
  assert.ok(Math.abs(hour(winter.up) - 7.9) < 0.5 && Math.abs(hour(winter.down) - 13.9) < 0.5);
  assert.ok(Math.abs(hour(summer.up) - 1.6) < 0.6 && Math.abs(hour(summer.down) - 20.2) < 0.6);
  assert.equal(isLight(new Date('2026-12-22T17:00Z')), false);
  assert.equal(lightLeft(new Date('2026-12-22T17:00Z')), 0);
});
test('pictures follow the goal, the season and the light', () => {
  const at = (d: string) => new Date(d);
  assert.equal(sceneFor('jagare', at('2026-12-22T11:00Z'), false), 'abisko');
  assert.equal(sceneFor('jagare', at('2026-12-22T18:00Z'), false), 'dusk');
  assert.equal(sceneFor('jagare', at('2026-07-01T11:00Z'), false), 'fells');
  assert.equal(sceneFor('jagare', at('2026-07-01T11:00Z'), true), 'dusk');
});
