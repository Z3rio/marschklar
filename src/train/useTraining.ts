import { useMemo } from 'react';
import { useStore } from '../store/store';
import { now } from './progress';
import { GOALS } from './tests';

/** What to train now, worked out from the programme, the week and the sessions already done. */
export function useTraining() {
  const state = useStore();
  const plan = useMemo(() => now(state), [state]);
  return { state, goal: GOALS[state.goal ?? 'monstring'], ...plan };
}
