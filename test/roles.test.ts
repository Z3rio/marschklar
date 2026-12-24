import assert from 'node:assert/strict';
import { test } from 'node:test';
import { AFTER, find, hasMore, lengthOf, roleOf, ROLES } from '../src/roles/roles.ts';
import { parseState, toggleRole, EMPTY as START } from '../src/store/state.ts';

test('every training has a code, a name and a place', () => {
  assert.ok(ROLES.length > 280);
  assert.equal(new Set(ROLES.map((r) => r.code)).size, ROLES.length);
  for (const r of ROLES) {
    assert.match(r.code, /^[A-ZÅÄÖ0-9]{5}$/, r.name);
    assert.ok(r.name && !r.name.includes('('), r.name);
    assert.ok(r.places.length, r.name);
  }
});

test('the level follows the name', () => {
  assert.equal(roleOf('GA91X')!.level, 'soldat');
  assert.equal(roleOf('GA81X')!.level, 'grupp');
  assert.equal(roleOf('JB70X')!.level, 'pluton');
});

test("a soldier's page is not put on the one who leads the group", () => {
  for (const r of ROLES) if (r.guide && r.level !== 'soldat') assert.match(r.guide.name, /chef|befäl/i, `${r.name} got ${r.guide.name}`);
  assert.equal(roleOf('HY87Y')!.guide, null);
});

test('ratings are marks from one to five and tests are only on roles that have them', () => {
  for (const r of ROLES) if (r.guide) for (const n of r.guide.ratings) assert.ok(n >= 1 && n <= 5, r.name);
  const hunter = roleOf('FH91X')!;
  assert.deepEqual(hunter.guide!.ratings, [5, 2, 2, 4]);
  assert.equal(hunter.guide!.tests.length, 7);
  assert.ok(hasMore(hunter));
  assert.ok(hasMore(roleOf('HK97X')!));
  assert.ok(!hasMore(roleOf('GA91X')!));
  assert.ok(roleOf('GA91X')!.guide!.fur);
});

test('search needs every word, and reads places and units', () => {
  assert.ok(find('jägar', 'alla', 'alla').length >= 5);
  assert.ok(find('skytte visby', 'alla', 'alla').some((r) => r.code === 'GA91X'));
  assert.equal(find('skytte visby zzz', 'alla', 'alla').length, 0);
  assert.ok(find('', 'M', 'alla').every((r) => r.branches.includes('M')));
  assert.ok(find('', 'alla', 'pluton').every((r) => r.level === 'pluton'));
  assert.equal(find('', 'alla', 'alla').length, ROLES.length);
  assert.ok(find('k 3', 'alla', 'alla').length > 0);
});

test('length reads as one number or a span', () => {
  assert.equal(lengthOf(roleOf('HY87Y')!), '10 månader');
  assert.match(lengthOf(roleOf('GA91X')!), /^\d+–\d+ månader$/);
});

test('roles after basic training name where their demands come from', () => {
  for (const a of AFTER) {
    assert.ok(a.needs.length >= 5, a.name);
    assert.match(a.source.url, /^https:\/\/web\.archive\.org\/web\/\d{14}\//);
  }
});

test('saving a training twice removes it, and unknown shapes are dropped on reading', () => {
  const one = toggleRole(START, 'FH91X');
  assert.deepEqual(one.roles, ['FH91X']);
  assert.deepEqual(toggleRole(one, 'FH91X').roles, []);
  assert.deepEqual(parseState(JSON.stringify({ ...START, roles: ['FH91X', 'FH91X', 'x', 5, 'drop table'] })).roles, ['FH91X']);
  assert.deepEqual(parseState(JSON.stringify({ ...START, roles: 'FH91X' })).roles, []);
});
