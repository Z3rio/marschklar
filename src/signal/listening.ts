import { from } from '../facts/sources.ts';

/** When a radio is listened to. The set times are the first minutes of each period. */
export const LISTENING = [
  { id: 1, name: 'Alternativ 1', text: 'Ständig passning', every: 60, minutes: 60 },
  { id: 2, name: 'Alternativ 2', text: 'De första 5 minuterna varje kvart', every: 15, minutes: 5 },
  { id: 3, name: 'Alternativ 3', text: 'De första 5 minuterna varje halvtimme', every: 30, minutes: 5 },
  { id: 4, name: 'Alternativ 4', text: 'De första 10 minuterna varje timme', every: 60, minutes: 10 },
] as const;
export type Listening = (typeof LISTENING)[number];
export const LISTENING_SOURCES = [from('tfn', 'Sidan 17, passningsalternativ'), from('stab', 'Sidan 36, tabell 13'), from('hv1', 'Sidan 57, exempel med annan starttid')];

/** Windows in one hour as start and end minutes. `start` is the minute that counting begins from. */
export const windows = (l: Listening, start = 0): [number, number][] =>
  Array.from({ length: 60 / l.every }, (_, i) => {
    const a = (start + i * l.every) % 60;
    return [a, a + l.minutes] as [number, number];
  }).sort((a, b) => a[0] - b[0]);

/** Whether to listen now, and the number of seconds until that changes. `second` is counted within the hour. */
export function listenAt(l: Listening, second: number, start = 0): { on: boolean; left: number } {
  if (l.minutes >= l.every) return { on: true, left: Infinity };
  const period = l.every * 60;
  const into = (((second - start * 60) % period) + period) % period;
  const open = l.minutes * 60;
  return into < open ? { on: true, left: open - into } : { on: false, left: period - into };
}
