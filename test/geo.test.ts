import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { parseSweref, parseWgs84, read, write, type System } from '../src/geo/coordinates.ts';
import { formatMgrs, fromMgrs, parseMgrs, toMgrs } from '../src/geo/mgrs.ts';

type Point = { lat: number; lon: number; mgrs: string };
const fixtures = JSON.parse(readFileSync(new URL('./geo-fixtures.json', import.meta.url), 'utf8')) as {
  sweden: (Point & { north: number; east: number })[];
  world: Point[];
};
const compact = (s: string) => s.replace(/ /g, '');
const metres = (a: { lat: number; lon: number }, b: { lat: number; lon: number }) =>
  Math.hypot((a.lat - b.lat) * 111_200, (a.lon - b.lon) * 111_320 * Math.cos((a.lat * Math.PI) / 180));
const ok = (system: System, text: string) => {
  const r = read(system, text);
  assert.ok(r.ok, `${text} should be read`);
  return r.value;
};

test('SWEREF 99 TM matches PROJ within a millimetre', () => {
  for (const p of fixtures.sweden) {
    const { sweref } = ok('wgs84', `${p.lat}, ${p.lon}`);
    assert.ok(Math.abs(sweref!.north - p.north) < 0.001, JSON.stringify(p));
    assert.ok(Math.abs(sweref!.east - p.east) < 0.001, JSON.stringify(p));
    const back = ok('sweref99', `N ${p.north}, E ${p.east}`);
    assert.ok(metres(back.point, p) < 0.001);
  }
});

test('MGRS matches NGA GEOTRANS across the world', () => {
  for (const p of [...fixtures.sweden, ...fixtures.world]) {
    assert.equal(compact(formatMgrs(toMgrs(p)!)), p.mgrs.replace(/^0/, ''));
  }
});

test('reading an MGRS reference gives a point inside its one metre cell', () => {
  for (const p of [...fixtures.sweden, ...fixtures.world]) {
    const back = fromMgrs(parseMgrs(p.mgrs)!);
    assert.ok(back && metres(back, p) < 0.8, `${p.mgrs} ${JSON.stringify(back)}`);
    // The centre of a cell on a band border can fall in the next band, so compare without the band letter.
    const again = toMgrs(back)!;
    const parsed = parseMgrs(p.mgrs)!;
    assert.deepEqual({ ...again, band: '' }, { ...parsed, band: '' });
  }
});

test('precision follows the input', () => {
  const c = ok('mgrs', '34vcl3380');
  assert.equal(c.cell, 1000);
  assert.equal(write('mgrs', c), '34V CL 33 80');
  assert.match(write('wgs84', c)!, /^\d+\.\d\d° N, \d+\.\d\d° E$/);
  assert.match(write('sweref99', c)!, /^N \d{4}000, E \d{3}000$/);
  assert.equal(write('mgrs', ok('mgrs', '34V CL')), '34V CL');
});

test('invalid MGRS is refused', () => {
  for (const s of ['', '34V', '34V CL 330 80', '61V CL 1 1', '34I CL 1 1', '34V CO 1 1', '34V JL 1 1', '34W CL 33035 80767', '34V CL 330356 807671'])
    assert.equal(read('mgrs', s).ok, false, s);
});

test('WGS 84 in the ways people write it', () => {
  const want = { lat: 59.3326, lon: 18.0649 };
  for (const s of [
    '59.3326, 18.0649', '59.3326 18.0649', '59,3326 18,0649', '59,3326, 18,0649', 'N59.3326 E18.0649',
    '59.3326° N, 18.0649° E', '18.0649 E 59.3326 N', '59.3326N 18.0649Ö', `59° 19' 57.36" N, 18° 3' 53.64" E`,
    `59°19.956'N 18°3.894'E`, '59°19′57.36″N 18°03′53.64″E',
  ]) {
    const p = parseWgs84(s);
    assert.ok(p && metres(p, want) < 0.1, `${s} -> ${JSON.stringify(p)}`);
  }
  assert.deepEqual(parseWgs84('33.86 S 151.2 E'), { lat: -33.86, lon: 151.2 });
  for (const s of ['', '59.3', '91, 18', '59, 181', '59 N 18 N', 'hej', `59°61'N 18°0'E`, '59.3 18.0 12'])
    assert.equal(parseWgs84(s), null, s);
});

test('SWEREF 99 TM in the ways people write it', () => {
  for (const s of ['N 6581101, E 674345', '6581101 674345', '674345, 6581101', 'N 6 581 101, E 674 345', 'n6581101 e674345'])
    assert.deepEqual(parseSweref(s), { north: 6581101, east: 674345 }, s);
  assert.equal(read('sweref99', '1234 5678').ok, false);
  assert.equal(ok('wgs84', '48.85, 2.35').sweref, null);
});
