import type { Phase } from './programme.ts';

/** `endsAt` is a clock time while running, so the timer is right even after the phone has been locked. */
export type Timer = { index: number; endsAt: number | null; left: number; finished: boolean };

const length = (p: Phase | undefined) => (p?.kind === 'time' ? p.seconds * 1000 : 0);

export const begin = (phases: Phase[], now: number): Timer => enter(phases, 0, now, true);

function enter(phases: Phase[], index: number, now: number, running: boolean): Timer {
  const phase = phases[index];
  if (!phase) return { index: phases.length - 1, endsAt: null, left: 0, finished: true };
  const left = length(phase);
  return { index, endsAt: running && phase.kind === 'time' ? now + left : null, left, finished: false };
}

/** Moves past every timed phase that has run out. Repetitions wait for the user. */
export function tick(phases: Phase[], t: Timer, now: number): Timer {
  let state = t;
  while (state.endsAt !== null && now >= state.endsAt) state = enter(phases, state.index + 1, state.endsAt, true);
  return state.endsAt === null ? state : { ...state, left: state.endsAt - now };
}
export const skip = (phases: Phase[], t: Timer, now: number) => enter(phases, t.index + 1, now, true);
export const pause = (t: Timer, now: number): Timer => (t.endsAt === null ? t : { ...t, left: t.endsAt - now, endsAt: null });
export const resume = (phases: Phase[], t: Timer, now: number): Timer =>
  t.finished || phases[t.index]?.kind !== 'time' ? t : { ...t, endsAt: now + t.left };
