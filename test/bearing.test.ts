import assert from 'node:assert/strict';
import { test } from 'node:test';
import { backBearing, convertBearing, formatBearing, parseBearing } from '../src/bearing/bearing.ts';

test('a right angle in every unit', () => {
  assert.equal(convertBearing(90, 'deg', 'mil6400'), 1600);
  assert.equal(convertBearing(90, 'deg', 'mil6300'), 1575);
  assert.equal(convertBearing(90, 'deg', 'gon'), 100);
  assert.equal(convertBearing(1600, 'mil6400', 'deg'), 90);
});

test('north is always written as zero', () => {
  assert.equal(formatBearing(convertBearing(360, 'deg', 'mil6400'), 'mil6400'), '0');
  assert.equal(formatBearing(359.97, 'deg'), '0');
});

test('back bearing', () => {
  assert.equal(backBearing(90, 'deg'), 270);
  assert.equal(backBearing(4800, 'mil6400'), 1600);
});

test('reading what the user typed', () => {
  assert.equal(parseBearing('12,5', 'deg'), 12.5);
  assert.equal(parseBearing('361', 'deg'), null);
  assert.equal(parseBearing('-5', 'deg'), null);
  assert.equal(parseBearing('', 'deg'), null);
});
