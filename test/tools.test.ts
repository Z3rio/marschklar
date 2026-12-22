import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { between } from '../src/geo/distance.ts';
import { distanceFromMils, marchSeconds, roughMetres } from '../src/tools/field.ts';

test('distance and bearing agree with PROJ', () => {
  for (const f of JSON.parse(readFileSync(new URL('distance-fixtures.json', import.meta.url), 'utf8'))) {
    const got = between(f.from, f.to)!;
    assert.ok(Math.abs(got.metres - f.metres) < 0.001, `${got.metres} != ${f.metres}`);
    assert.ok(Math.abs(got.degrees - f.degrees) < 0.0001, `${got.degrees} != ${f.degrees}`);
  }
  assert.deepEqual(between({ lat: 59, lon: 18 }, { lat: 59, lon: 18 }), { metres: 0, degrees: 0 });
});
test('distance from mils', () => {
  assert.equal(roughMetres(distanceFromMils(1.8, 6)), 310); // the 1000 rule gives 300
  assert.equal(roughMetres(distanceFromMils(2, 2)), 1000);
  assert.equal(roughMetres(47.4), 47);
});
test('march time rests after each full hour, but not after arriving', () => {
  assert.equal(marchSeconds(10, 600, 10), 6000 + 600);
  assert.equal(marchSeconds(6, 600, 10), 3600);
  assert.equal(marchSeconds(12.5, 600, 10), 7500 + 1200);
});
