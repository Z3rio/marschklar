/** Training days, with Monday as 0. */
export const WEEKDAYS = ['Måndag', 'Tisdag', 'Onsdag', 'Torsdag', 'Fredag', 'Lördag', 'Söndag'] as const;
export const weekday = (d: Date) => (d.getDay() + 6) % 7;

/** How many days until the next training day: 0 when it is today, null when no days are chosen. */
export function daysToNext(days: readonly number[], today: number, doneToday: boolean): number | null {
  if (!days.length) return null;
  for (let i = doneToday ? 1 : 0; i <= 7; i++) if (days.includes((today + i) % 7)) return i;
  return null;
}
/** "i morgon" or "på torsdag". */
export const whenIs = (inDays: number, today: number) => (inDays === 1 ? 'i morgon' : inDays === 7 ? 'om en vecka' : `på ${WEEKDAYS[(today + inDays) % 7]!.toLowerCase()}`);

/** Spreads a number of sessions over the week, with the rest between as even as it can be. */
export const spread = (n: number): number[] => ({ 1: [0], 2: [0, 3], 3: [0, 2, 4], 4: [0, 1, 3, 5], 5: [0, 1, 3, 4, 5], 6: [0, 1, 2, 3, 4, 5] })[Math.min(6, Math.max(1, n))]!;
