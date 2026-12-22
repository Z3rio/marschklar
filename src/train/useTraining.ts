import { latestValues } from '../store/state';
import { useStore } from '../store/store';
import { currentWeek, week, type Days, type Session } from './programme';
import { GOALS, type GoalId } from './tests';

/** What to train now, worked out from the goal and the sessions already done. */
export function useTraining() {
  const state = useStore();
  const goal = GOALS[state.goal ?? 'monstring'];
  const hard = goal.id !== 'monstring';
  const index = currentWeek(state.done, state.days, hard);
  const sessions = week(index, state.days, hard, latestValues(state));
  const next = sessions.find((s) => !state.done.includes(s.key))!;
  return { state, goal, index, sessions, next };
}
export const findSession = (key: string, goal: GoalId | null, days: Days, best: ReturnType<typeof latestValues>): Session | undefined =>
  week(Number(key.split('-')[0]), days, (goal ?? 'monstring') !== 'monstring', best).find((s) => s.key === key);
