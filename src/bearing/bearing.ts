/** Units for a compass bearing, by how many make a full turn. */
export const UNITS = [
  { id: 'deg', turn: 360, label: 'Grader', short: '°' },
  { id: 'mil6400', turn: 6400, label: 'Streck, 6400 per varv', short: 'streck' },
  { id: 'mil6300', turn: 6300, label: 'Streck, 6300 per varv', short: 'streck' },
  { id: 'gon', turn: 400, label: 'Gon', short: 'gon' },
] as const;
export type UnitId = (typeof UNITS)[number]['id'];

const turnOf = (id: UnitId) => UNITS.find((u) => u.id === id)!.turn;

export function parseBearing(text: string, unit: UnitId): number | null {
  const s = text.trim().replace(',', '.');
  if (!/^\d+(\.\d*)?$/.test(s)) return null;
  const value = Number(s);
  return value <= turnOf(unit) ? value : null;
}

export const convertBearing = (value: number, from: UnitId, to: UnitId) =>
  ((value / turnOf(from)) * turnOf(to)) % turnOf(to);

export const backBearing = (value: number, unit: UnitId) => (value + turnOf(unit) / 2) % turnOf(unit);

/** Degrees and gon get one decimal; mils are already finer than a compass can be read. */
export function formatBearing(value: number, unit: UnitId): string {
  const turn = turnOf(unit);
  const step = turn > 400 ? 1 : 10;
  const rounded = (Math.round(value * step) / step) % turn;
  return String(rounded).replace('.', ',');
}
