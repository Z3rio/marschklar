/** Seconds between beats at 50 a minute. One beat down and one up is a repetition, so 25 a minute. */
export const BEAT = 1.2;
/** More repetitions than anyone asks for. */
export const LONGEST = 100;
/** Where you are after `ms`: whole repetitions done, and whether you should be on the way down. */
export function atBeat(ms: number): { reps: number; down: boolean } {
  const beats = Math.floor(ms / (BEAT * 1000));
  return { reps: Math.min(LONGEST, Math.floor(beats / 2)), down: beats % 2 === 0 };
}
