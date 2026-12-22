import type { Phase } from './session.ts';

/**
 * `endsAt` and `since` are clock times while running, so the timer is right even after the phone has been locked.
 * `left` is what remains of a countdown, or how long an open step has gone on.
 */
export type Timer = {
  index: number;
  endsAt: number | null;
  since: number | null;
  left: number;
  /** How long each open step took, by its place in the session. */
  laps: { index: number; ms: number }[];
  finished: boolean;
};

export const begin = (phases: Phase[], now: number): Timer => enter(phases, 0, now, []);

function enter(phases: Phase[], index: number, now: number, laps: Timer['laps'], before = 0): Timer {
  const phase = phases[index];
  const still = { index, endsAt: null, since: null, left: 0, laps, finished: false };
  if (!phase) return { ...still, index: phases.length - 1, finished: true };
  if (phase.kind === 'reps') return still;
  if (phase.kind === 'open') return { ...still, since: now };
  const left = phase.half && before ? Math.max(15_000, before / 2) : phase.seconds * 1000;
  return { ...still, left, endsAt: now + left };
}

/** Moves past every timed step that has run out. Repetitions and open steps wait for the user. */
export function tick(phases: Phase[], t: Timer, now: number): Timer {
  let state = t;
  while (state.endsAt !== null && now >= state.endsAt) state = enter(phases, state.index + 1, state.endsAt, state.laps);
  if (state.since !== null) return { ...state, left: now - state.since };
  return state.endsAt === null ? state : { ...state, left: state.endsAt - now };
}
export function skip(phases: Phase[], t: Timer, now: number): Timer {
  const phase = phases[t.index];
  if (phase?.kind !== 'open') return enter(phases, t.index + 1, now, t.laps);
  const ms = t.since === null ? t.left : now - t.since;
  return enter(phases, t.index + 1, now, [...t.laps, { index: t.index, ms }], ms);
}
export const pause = (t: Timer, now: number): Timer => ({
  ...t,
  left: t.endsAt !== null ? t.endsAt - now : t.since !== null ? now - t.since : t.left,
  endsAt: null,
  since: null,
});
export const isRunning = (t: Timer) => t.endsAt !== null || t.since !== null;
export function resume(phases: Phase[], t: Timer, now: number): Timer {
  const kind = phases[t.index]?.kind;
  if (t.finished || isRunning(t) || kind === 'reps') return t;
  return kind === 'open' ? { ...t, since: now - t.left } : { ...t, endsAt: now + t.left };
}
