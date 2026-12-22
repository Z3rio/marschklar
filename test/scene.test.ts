import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isLight, lightLeft, sun } from '../src/scene/daylight.ts';
import { sceneFor } from '../src/scene/scenes.ts';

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
  assert.equal(sceneFor('monstring', at('2026-12-22T11:00Z'), false), 'ice');
  assert.equal(sceneFor('monstring', at('2026-07-01T11:00Z'), false), 'river');
  assert.equal(sceneFor('jagare', at('2026-07-01T11:00Z'), false), 'ranger');
  assert.equal(sceneFor('jagare', at('2026-12-22T18:00Z'), false), 'ranger-night');
  assert.equal(sceneFor('jagare', at('2026-07-01T11:00Z'), true), 'ranger-night');
});
