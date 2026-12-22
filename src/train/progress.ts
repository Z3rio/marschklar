import type { State } from '../store/state.ts';
import { findSession, forGoal, periodOf, PROGRAMMES, weekOf, type Programme } from './programmes.ts';

/** Which programme, week and session come next. */
export function now(s: State) {
  const programme = PROGRAMMES[s.programme ?? forGoal(s.goal ?? 'monstring')[0]!.id];
  const sessions = weekOf(programme, s.week);
  const next = sessions.find((x) => !s.done.some((d) => d.k === x.key)) ?? null;
  const last = programme.weeks > 0 && s.week >= programme.weeks;
  return { programme, week: s.week, period: periodOf(programme, s.week), sessions, next, last };
}
/** What all the sessions add up to. */
export function totals(s: State) {
  let km = 0;
  let kg = 0;
  let minutes = 0;
  for (const { k } of s.done) {
    const session = findSession(k)?.session;
    if (!session) continue;
    minutes += session.minutes;
    km += session.march?.km ?? 0;
    kg = Math.max(kg, session.march?.kg ?? 0);
  }
  return { sessions: s.done.length, km, kg, hours: Math.round(minutes / 60) };
}
export const daysUntil = (date: string, today: string) => Math.round((Date.parse(date) - Date.parse(today)) / 86_400_000);

/** Whether the rest of the programme fits before the day, in a sentence. */
export function fits(p: Programme, week: number, days: number): string {
  if (days < 0) return 'Dagen har varit.';
  if (!p.weeks) return 'Veckan upprepas, så du kan hålla på ända fram.';
  const left = p.weeks - week + 1;
  const have = Math.floor(days / 7);
  const weeks = (n: number) => (n === 1 ? 'en vecka' : `${n} veckor`);
  if (have < left) return `Programmet har ${weeks(left)} kvar. Det hinns inte helt, så hoppa inte fram: gör det du hinner och vila sista veckan.`;
  if (have === left) return 'Programmet slutar precis i tid.';
  return `Programmet blir klart med ${weeks(have - left)} till godo.`;
}
