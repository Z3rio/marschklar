import { GOALS, TESTS, type GoalId, type TestId } from '../train/tests.ts';
import type { Days } from '../train/programme.ts';

export type Entry = { v: number; d: string };
export type State = {
  goal: GoalId | null;
  days: Days;
  done: string[];
  results: Partial<Record<TestId, Entry[]>>;
  /** How well each quiz item is known, 0 to 3. */
  known: Record<string, number>;
  sound: boolean;
};
export const EMPTY: State = { goal: null, days: 4, done: [], results: {}, known: {}, sound: true };

/** Reads saved text. Anything unreadable is dropped rather than crashing the app. */
export function parseState(text: string | null): State {
  if (!text) return EMPTY;
  try {
    const s = JSON.parse(text) as Partial<State>;
    const results: State['results'] = {};
    for (const id of Object.keys(TESTS) as TestId[]) {
      const list = s.results?.[id]?.filter((e) => Number.isFinite(e?.v) && /^\d{4}-\d\d-\d\d$/.test(e?.d));
      if (list?.length) results[id] = list;
    }
    return {
      goal: s.goal && s.goal in GOALS ? s.goal : null,
      days: s.days === 3 || s.days === 5 ? s.days : 4,
      done: Array.isArray(s.done) ? s.done.filter((k) => typeof k === 'string') : [],
      results,
      known: Object.fromEntries(Object.entries(s.known ?? {}).filter(([, v]) => v === 1 || v === 2 || v === 3)),
      sound: s.sound !== false,
    };
  } catch {
    return EMPTY;
  }
}

export const addResult = (s: State, id: TestId, v: number, d: string): State => ({
  ...s,
  results: { ...s.results, [id]: [...(s.results[id] ?? []).filter((e) => e.d !== d), { v, d }].slice(-12) },
});
export const latest = (s: State, id: TestId) => s.results[id]?.at(-1);
export const latestValues = (s: State) =>
  Object.fromEntries(Object.entries(s.results).map(([id, list]) => [id, list.at(-1)!.v])) as Partial<Record<TestId, number>>;
export const learn = (s: State, key: string, right: boolean): State => ({
  ...s,
  known: { ...s.known, [key]: right ? Math.min(3, (s.known[key] ?? 0) + 1) : 0 },
});
