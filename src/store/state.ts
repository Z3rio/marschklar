import { forGoal, PROGRAMMES, type ProgrammeId } from '../train/programmes.ts';
import { PARTS, type PartId } from '../iprov/iprov.ts';
import { addLog, isLog, type Log, type Logs } from '../train/loads.ts';
import { isMove, type MoveId } from '../train/moves.ts';
import { GOALS, TESTS, type GoalId, type TestId } from '../train/tests.ts';

export type Entry = { v: number; d: string };
export type State = {
  goal: GoalId | null;
  programme: ProgrammeId | null;
  week: number;
  /** The day you muster, join up or are selected. */
  date: string | null;
  done: { k: string; d: string }[];
  results: Partial<Record<TestId, Entry[]>>;
  /** Percent right in the latest rounds of each part of the I-prov practice. */
  iprov: Partial<Record<PartId, Entry[]>>;
  /** Rounds of the dual-task practice: lines cleared and percent of the questions right. */
  dual: { n: number; v: number; d: string }[];
  /** Codes of the trainings you have saved. */
  roles: string[];
  /** The best set of the day in each exercise. */
  logs: Logs;
  /** Weekdays to train, Monday is 0. Empty when none are chosen. */
  days: number[];
  /** How well each quiz item is known, 0 to 3. */
  known: Record<string, number>;
  /** The last day the daily questions were answered. */
  daily: string | null;
  /** What is packed and done before joining up. */
  ticks: string[];
  sound: boolean;
};
export const EMPTY: State = { goal: null, programme: null, week: 1, date: null, done: [], results: {}, iprov: {}, dual: [], roles: [], logs: {}, days: [], known: {}, daily: null, ticks: [], sound: true };

const DAY = /^\d{4}-\d\d-\d\d$/;
const day = (x: unknown) => (typeof x === 'string' && DAY.test(x) ? x : null);

/** Reads saved text, also from older versions. Anything unreadable is dropped rather than crashing the app. */
export function parseState(text: string | null): State {
  if (!text) return EMPTY;
  try {
    const s = JSON.parse(text) as Partial<State>;
    const results: State['results'] = {};
    for (const id of Object.keys(TESTS) as TestId[]) {
      const list = s.results?.[id]?.filter((e) => Number.isFinite(e?.v) && DAY.test(e?.d));
      if (list?.length) results[id] = list;
    }
    const iprov: State['iprov'] = {};
    for (const { id } of PARTS) {
      const list = s.iprov?.[id]?.filter((e) => e?.v >= 0 && e.v <= 100 && DAY.test(e?.d));
      if (list?.length) iprov[id] = list;
    }
    const logs: Logs = {};
    for (const [id, list] of Object.entries(s.logs ?? {})) {
      const good = isMove(id) && Array.isArray(list) ? list.filter((l) => isLog(l) && DAY.test(l.d)) : [];
      if (good.length) logs[id as MoveId] = good;
    }
    const programme = s.programme && s.programme in PROGRAMMES ? s.programme : null;
    const week = Number.isInteger(s.week) && s.week! >= 1 ? s.week! : 1;
    return {
      goal: s.goal && s.goal in GOALS ? s.goal : null,
      programme,
      week: programme && PROGRAMMES[programme].weeks ? Math.min(week, PROGRAMMES[programme].weeks) : week,
      date: day(s.date),
      done: Array.isArray(s.done) ? s.done.filter((x) => typeof x?.k === 'string' && day(x.d)) : [],
      results,
      iprov,
      dual: Array.isArray(s.dual) ? s.dual.filter((e) => Number.isInteger(e?.n) && e.n >= 0 && e.v >= 0 && e.v <= 100 && DAY.test(e.d)).slice(-12) : [],
      roles: Array.isArray(s.roles) ? [...new Set(s.roles)].filter((c) => typeof c === 'string' && /^[A-ZÅÄÖ0-9]{5}$/.test(c)).slice(0, 30) : [],
      logs,
      days: Array.isArray(s.days) ? [...new Set(s.days)].filter((d) => Number.isInteger(d) && d >= 0 && d < 7).sort() : [],
      known: Object.fromEntries(Object.entries(s.known ?? {}).filter(([, v]) => v === 1 || v === 2 || v === 3)),
      daily: day(s.daily),
      ticks: Array.isArray(s.ticks) ? s.ticks.filter((x) => typeof x === 'string') : [],
      sound: s.sound !== false,
    };
  } catch {
    return EMPTY;
  }
}

/** A new goal brings its own programme, unless the one you follow leads there too. */
export function chooseGoal(s: State, goal: GoalId): State {
  if (s.programme && PROGRAMMES[s.programme].goals.includes(goal)) return { ...s, goal };
  return { ...s, goal, programme: forGoal(goal)[0]!.id, week: 1 };
}
export const follow = (s: State, programme: ProgrammeId, week = 1): State => ({ ...s, programme, week, goal: s.goal ?? PROGRAMMES[programme].goals[0]! });

export const isDone = (s: State, key: string) => s.done.some((x) => x.k === key);
/** Four hundred sessions is more than two years of training, and keeps the saved text small. */
export const markDone = (s: State, k: string, d: string): State => ({ ...s, done: [...s.done.filter((x) => x.k !== k), { k, d }].slice(-400) });
export const unmark = (s: State, k: string): State => ({ ...s, done: s.done.filter((x) => x.k !== k) });
export const toggleTick = (s: State, id: string): State => ({ ...s, ticks: s.ticks.includes(id) ? s.ticks.filter((x) => x !== id) : [...s.ticks, id] });

export const addResult = (s: State, id: TestId, v: number, d: string): State => ({
  ...s,
  results: { ...s.results, [id]: [...(s.results[id] ?? []).filter((e) => e.d !== d), { v, d }].slice(-12) },
});
export const addRound = (s: State, id: PartId, right: number, of: number, d: string): State => ({
  ...s,
  iprov: { ...s.iprov, [id]: [...(s.iprov[id] ?? []), { v: Math.round((right / of) * 100), d }].slice(-12) },
});
export const addDual = (s: State, n: number, v: number, d: string): State => ({ ...s, dual: [...s.dual, { n, v, d }].slice(-12) });
export const toggleRole = (s: State, code: string): State => ({ ...s, roles: s.roles.includes(code) ? s.roles.filter((c) => c !== code) : [...s.roles, code].slice(-30) });
export const logSet = (s: State, move: MoveId, log: Log): State => ({ ...s, logs: addLog(s.logs, move, log) });
export function removeLog(s: State, move: MoveId, d: string): State {
  const { [move]: list, ...rest } = s.logs;
  const left = list?.filter((l) => l.d !== d) ?? [];
  return { ...s, logs: left.length ? { ...rest, [move]: left } : rest };
}
export const toggleDay = (s: State, day: number): State => ({ ...s, days: s.days.includes(day) ? s.days.filter((d) => d !== day) : [...s.days, day].sort() });
/** The part that has gone worst lately, once at least three have been tried. */
export function weakest(s: State): PartId | null {
  const tried = PARTS.flatMap(({ id }) => {
    const last = s.iprov[id]?.slice(-3);
    return last ? [{ id, mean: last.reduce((t, e) => t + e.v, 0) / last.length }] : [];
  }).sort((a, b) => a.mean - b.mean);
  return tried.length >= 3 && tried[0]!.mean < 85 ? tried[0]!.id : null;
}
export const latest = (s: State, id: TestId) => s.results[id]?.at(-1);
export const learn = (s: State, key: string, right: boolean): State => ({
  ...s,
  known: { ...s.known, [key]: right ? Math.min(3, (s.known[key] ?? 0) + 1) : 0 },
});
