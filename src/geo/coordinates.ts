import { formatMgrs, fromMgrs, parseMgrs, toMgrs, type Mgrs } from './mgrs.ts';
import { project, unproject, type LatLon, type Projection } from './transverseMercator.ts';

export type System = 'mgrs' | 'wgs84' | 'sweref99';

export type Converted = {
  point: LatLon;
  /** Null near the poles, where MGRS uses a different grid. */
  mgrs: Mgrs | null;
  /** Null outside Sweden, where SWEREF 99 TM is not meant to be used. */
  sweref: { north: number; east: number } | null;
  /** Side of the area the input describes, in metres. */
  cell: number;
};
export type Result = { ok: true; value: Converted } | { ok: false; error: string };

const SWEREF_99_TM: Projection = {
  a: 6378137,
  f: 1 / 298.257222101,
  centralMeridian: 15,
  scale: 0.9996,
  falseEasting: 500000,
  falseNorthing: 0,
};

const inSwedishGrid = (north: number, east: number) =>
  north >= 6_100_000 && north <= 7_700_000 && east >= 200_000 && east <= 1_000_000;

function convert(point: LatLon, cell = 1): Converted {
  const { north, east } = project(point, SWEREF_99_TM);
  return {
    point,
    mgrs: toMgrs(point),
    sweref: inSwedishGrid(north, east) ? { north, east } : null,
    cell,
  };
}

const fail = (error: string): Result => ({ ok: false, error });

export function parseWgs84(text: string): LatLon | null {
  let s = text.trim().toUpperCase().replace(/[′’´]/g, "'").replace(/[″”“]|''/g, '"').replace(/−/g, '-');
  // Swedish decimal comma: "59,3326 18,0649" or "59,3326; 18,0649"
  if (!s.includes('.')) s = s.replace(/(\d),(\d)/g, '$1.$2');
  const part =
    /([NSEWÖOV])?\s*(-?\d+(?:\.\d+)?)\s*°?\s*(?:(\d+(?:\.\d+)?)\s*'\s*)?(?:(\d+(?:\.\d+)?)\s*"\s*)?([NSEWÖOV](?![A-ZÅÄÖ]))?/g;
  const found = [...s.matchAll(part)];
  if (found.length !== 2) return null;
  if (s.replace(part, '').replace(/[\s,;]/g, '') !== '') return null;
  const values = found.map((m) => {
    const minutes = Number(m[3] ?? 0);
    const seconds = Number(m[4] ?? 0);
    const letter = m[1] ?? m[5];
    const size = Math.abs(Number(m[2])) + minutes / 60 + seconds / 3600;
    const negative = m[2]!.startsWith('-') || letter === 'S' || letter === 'W' || letter === 'V';
    const axis = !letter ? null : 'NS'.includes(letter) ? 'lat' : 'lon';
    return { value: negative ? -size : size, axis, valid: minutes < 60 && seconds < 60 };
  });
  let [first, second] = values as [(typeof values)[0], (typeof values)[0]];
  if (!first.valid || !second.valid) return null;
  if (first.axis && first.axis === second.axis) return null;
  if (first.axis === 'lon' || second.axis === 'lat') [first, second] = [second, first];
  if (Math.abs(first.value) > 90 || Math.abs(second.value) > 180) return null;
  return { lat: first.value, lon: second.value };
}

export function parseSweref(text: string): { north: number; east: number } | null {
  const s = text.toUpperCase().trim();
  if (/[^\d\s.,;NEÖX Y]/.test(s)) return null;
  // Labelled values may contain thousands spaces: "N 6 581 101, E 674 345"
  const labelled = /^N\s*([\d ]+(?:\.\d+)?)[\s,;]*[EÖ]\s*([\d ]+(?:\.\d+)?)$/.exec(s);
  let pair = labelled
    ? [labelled[1]!, labelled[2]!].map((v) => Number(v.replace(/ /g, '')))
    : (s.match(/\d+(?:\.\d+)?/g) ?? []).map(Number);
  if (pair.length !== 2) return null;
  let [north, east] = pair as [number, number];
  if (north < east) [north, east] = [east, north]; // north is always the larger number in Sweden
  return { north, east };
}

/** Converts what the user typed. Error texts are shown as they are. */
export function read(system: System, text: string): Result {
  if (system === 'mgrs') {
    const parsed = parseMgrs(text);
    if (!parsed) return fail('Skriv zon, ruta och lika många siffror åt öster och norr, till exempel 34V CL 33035 80767.');
    const point = fromMgrs(parsed);
    if (!point) return fail('Rutan finns inte i den zonen. Kontrollera bokstäverna.');
    return { ok: true, value: { ...convert(point, parsed.cell), mgrs: parsed } };
  }
  if (system === 'wgs84') {
    const point = parseWgs84(text);
    if (!point) return fail('Skriv latitud och longitud, till exempel 59.3326, 18.0649.');
    return { ok: true, value: convert(point) };
  }
  const grid = parseSweref(text);
  if (!grid) return fail('Skriv nord och öst i meter, till exempel N 6581101, E 674345.');
  if (!inSwedishGrid(grid.north, grid.east)) return fail('Punkten ligger utanför Sverige. SWEREF 99 TM gäller bara här.');
  return { ok: true, value: { ...convert(unproject(grid, SWEREF_99_TM)), sweref: grid } };
}

/** Writes the point with no more decimals than the input supports. */
export function write(system: System, c: Converted): string | null {
  if (system === 'mgrs') return c.mgrs && formatMgrs({ ...c.mgrs, cell: Math.max(c.cell, c.mgrs.cell) });
  if (system === 'wgs84') {
    const decimals = Math.max(0, 5 - Math.round(Math.log10(c.cell)));
    const { lat, lon } = c.point;
    return `${Math.abs(lat).toFixed(decimals)}° ${lat < 0 ? 'S' : 'N'}, ${Math.abs(lon).toFixed(decimals)}° ${lon < 0 ? 'V' : 'E'}`;
  }
  if (!c.sweref) return null;
  const r = (v: number) => Math.round(v / c.cell) * c.cell;
  return `N ${r(c.sweref.north)}, E ${r(c.sweref.east)}`;
}
