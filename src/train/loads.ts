import type { MoveId } from './moves.ts';

/** What was done in one exercise on one day: the heaviest set, or the most repetitions. */
export type Log = { kg?: number; n: number; d: string };
export type Logs = Partial<Record<MoveId, Log[]>>;

/** Exercises where the weight is what grows, with a light place to begin and how much one step adds. */
export const WEIGHTED: Partial<Record<MoveId, [start: number, step: number]>> = {
  'knaboj-stang': [40, 2.5], frontboj: [30, 2.5], marklyft: [50, 2.5], 'marklyft-ett-ben': [12, 1], 'marklyft-ett-arm': [16, 2], frivandning: [30, 2.5], swing: [12, 2],
  bankpress: [40, 2.5], hantelpress: [12, 1], 'hantelpress-boll': [8, 1], axelpress: [20, 2.5], rodd: [14, 1], 'rodd-stang': [30, 2.5], renegade: [8, 1],
  bulgariska: [10, 1], 'utfall-gang': [10, 1], 'utfall-rotation': [6, 1], stepup: [10, 1], joystick: [10, 2.5], woodchop: [10, 2.5], rotationsdrag: [10, 2.5],
};
const better = (a: Log, b: Log) => (a.kg ?? 0) - (b.kg ?? 0) || a.n - b.n;

/** Keeps the best set of the day. */
export function addLog(logs: Logs, move: MoveId, log: Log): Logs {
  const list = logs[move] ?? [];
  const today = list.find((l) => l.d === log.d);
  const best = today && better(today, log) >= 0 ? today : log;
  return { ...logs, [move]: [...list.filter((l) => l.d !== log.d), best].sort((a, b) => a.d.localeCompare(b.d)).slice(-150) };
}
/** The last time before today, so that the comparison does not change while you train. */
export const before = (logs: Logs, move: MoveId, today: string) => logs[move]?.filter((l) => l.d < today).at(-1);
export const isLog = (l: Log) =>
  !!l && Number.isFinite(l.n) && l.n > 0 && l.n < 1000 && (l.kg === undefined || (Number.isFinite(l.kg) && l.kg > 0 && l.kg <= 500));
export const kilos = (kg: number) => `${String(kg).replace('.', ',')} kg`;
export const showLog = (l: Log) => (l.kg ? `${kilos(l.kg)} × ${l.n}` : `${l.n} st`);
