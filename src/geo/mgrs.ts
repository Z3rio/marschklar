import { project, unproject, type LatLon, type Projection } from './transverseMercator.ts';

const BANDS = 'CDEFGHJKLMNPQRSTUVWX';
const COLUMNS = ['ABCDEFGH', 'JKLMNPQR', 'STUVWXYZ'];
const ROWS = 'ABCDEFGHJKLMNPQRSTUV';
/** Lowest northing in each latitude band, rounded down to 100 km. */
const BAND_MIN_NORTHING = [
  1.1e6, 2.0e6, 2.8e6, 3.7e6, 4.6e6, 5.5e6, 6.4e6, 7.3e6, 8.2e6, 9.1e6,
  0, 0.8e6, 1.7e6, 2.6e6, 3.5e6, 4.4e6, 5.3e6, 6.2e6, 7.0e6, 7.9e6,
];

export type Mgrs = {
  zone: number;
  band: string;
  square: string;
  /** Metres inside the 100 km square: the south-west corner of the cell. */
  east: number;
  north: number;
  /** Size of the cell the reference describes, in metres: 1, 10, 100, 1 000, 10 000 or 100 000. */
  cell: number;
};

const utm = (zone: number, south: boolean): Projection => ({
  a: 6378137,
  f: 1 / 298.257223563,
  centralMeridian: zone * 6 - 183,
  scale: 0.9996,
  falseEasting: 500000,
  falseNorthing: south ? 10000000 : 0,
});

export function utmZone({ lat, lon }: LatLon): number {
  if (lat >= 56 && lat < 64 && lon >= 3 && lon < 12) return 32; // south-west Norway
  if (lat >= 72 && lon >= 0 && lon < 42) return lon < 9 ? 31 : lon < 21 ? 33 : lon < 33 ? 35 : 37; // Svalbard
  return (Math.floor((lon + 180) / 6) % 60) + 1;
}

export function toMgrs(point: LatLon): Mgrs | null {
  if (!(point.lat >= -80 && point.lat <= 84)) return null; // polar areas use UPS
  const zone = utmZone(point);
  const band = BANDS[Math.min(19, Math.floor((point.lat + 80) / 8))]!;
  const { east, north } = project(point, utm(zone, point.lat < 0));
  // Guard against 99 999.9999999 when a reference sits on a metre boundary.
  const e = Math.floor(east + 1e-6);
  const n = Math.floor(north + 1e-6);
  const column = COLUMNS[(zone - 1) % 3]![Math.floor(e / 100000) - 1]!;
  const row = ROWS[(Math.floor(n / 100000) + (zone % 2 === 0 ? 5 : 0)) % 20]!;
  return { zone, band, square: column + row, east: e % 100000, north: n % 100000, cell: 1 };
}

export function formatMgrs(m: Mgrs): string {
  const digits = 5 - Math.log10(m.cell);
  const part = (v: number) => String(Math.floor(v / m.cell)).padStart(digits, '0');
  const head = `${m.zone}${m.band} ${m.square}`;
  return digits ? `${head} ${part(m.east)} ${part(m.north)}` : head;
}

export function parseMgrs(text: string): Mgrs | null {
  const match = /^(\d{1,2})([C-HJ-NP-X])([A-HJ-NP-Z])([A-HJ-NP-V])(\d*)$/.exec(
    text.toUpperCase().replace(/\s+/g, ''),
  );
  if (!match) return null;
  const [, z, band, column, row, digits] = match as unknown as string[];
  const zone = Number(z);
  const half = digits!.length / 2;
  if (zone < 1 || zone > 60 || !Number.isInteger(half) || half > 5) return null;
  if (!COLUMNS[(zone - 1) % 3]!.includes(column!)) return null;
  const cell = 10 ** (5 - half);
  return {
    zone,
    band: band!,
    square: column! + row!,
    east: Number(digits!.slice(0, half) || 0) * cell,
    north: Number(digits!.slice(half) || 0) * cell,
    cell,
  };
}

/** The centre of the cell the reference describes, or null if the square is not in that band. */
export function fromMgrs(m: Mgrs): LatLon | null {
  const bandIndex = BANDS.indexOf(m.band);
  const rowBase = (ROWS.indexOf(m.square[1]!) - (m.zone % 2 === 0 ? 5 : 0) + 20) % 20;
  let north = rowBase * 100000;
  while (north < BAND_MIN_NORTHING[bandIndex]!) north += 2000000;
  const east = (COLUMNS[(m.zone - 1) % 3]!.indexOf(m.square[0]!) + 1) * 100000;
  const point = unproject(
    { east: east + m.east + m.cell / 2, north: north + m.north + m.cell / 2 },
    utm(m.zone, bandIndex < 10),
  );
  const bottom = -80 + bandIndex * 8;
  const top = m.band === 'X' ? 84 : bottom + 8;
  // A 100 km square may straddle two bands, so allow one square of overlap.
  return point.lat > bottom - 1 && point.lat < top + 1 ? point : null;
}
