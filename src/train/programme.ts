import type { TestId } from './tests.ts';

export type Phase =
  | { kind: 'time'; title: string; seconds: number; hint: string; hard?: boolean; rest?: boolean }
  | { kind: 'reps'; title: string; reps: number; hint: string; hard?: boolean };
export type Session = { key: string; title: string; summary: string; phases: Phase[]; minutes: number };
export type Days = 3 | 4 | 5;
export const WEEKS = 8;

/** Our own careful progression: weeks 4 and 8 are lighter, and load is added late. Not professionally reviewed. */
const EASY = [25, 30, 35, 25, 35, 40, 45, 25];
const INTERVALS = [[3, 3], [4, 3], [4, 4], [3, 3], [4, 4], [4, 4], [5, 4], [3, 3]] as const;
const SETS = [2, 3, 3, 2, 3, 3, 4, 2];
const MARCH = [[45, 0], [60, 0], [60, 5], [45, 5], [75, 8], [90, 8], [105, 10], [45, 5]] as const;

const time = (title: string, minutes: number, hint: string, hard = false): Phase => ({ kind: 'time', title, seconds: minutes * 60, hint, hard });

type Move = { title: string; reps: number; test?: TestId; hint: string; seconds?: boolean; perSide?: boolean };
const MOVES: Record<'a' | 'b' | 'jagarA' | 'jagarB', Move[]> = {
  a: [
    { title: 'Knäböj', reps: 12, hint: 'Hela foten i golvet' },
    { title: 'Armhävningar', reps: 8, hint: 'På knä om det behövs' },
    { title: 'Utfall', reps: 8, hint: 'Åtta per ben', perSide: true },
    { title: 'Plankan', reps: 30, seconds: true, hint: 'Rak från hälar till huvud' },
  ],
  b: [
    { title: 'Step-up', reps: 10, hint: 'Tio per ben, på en stadig låda', perSide: true },
    { title: 'Armhävningar', reps: 8, hint: 'Lugnt ner, kraft upp' },
    { title: 'Rygglyft', reps: 12, hint: 'Lyft lågt, håll en sekund' },
    { title: 'Sidoplanka', reps: 40, seconds: true, hint: 'Byt sida halvvägs' },
  ],
  jagarA: [
    { title: 'Marklyft', reps: 8, test: 'marklyft', hint: 'Lättare än testvikten. Rak rygg' },
    { title: 'Dips', reps: 5, test: 'dips', hint: 'Lägg fötterna i golvet om det behövs' },
    { title: 'Chins', reps: 3, test: 'chins', hint: 'Använd gummiband om det behövs' },
    { title: 'Statisk rygg', reps: 40, test: 'rygg', seconds: true, hint: 'Håll kroppen rak' },
  ],
  jagarB: [
    { title: 'Step-up', reps: 20, test: 'step', hint: 'Per ben. Utan packning de första veckorna', perSide: true },
    { title: 'Chins', reps: 3, test: 'chins', hint: 'Kontrollerat hela vägen ner' },
    { title: 'Armhävningar', reps: 10, hint: 'Lugnt ner, kraft upp' },
    { title: 'Plankan', reps: 40, seconds: true, hint: 'Andas hela tiden' },
  ],
};

const secondsOf = (p: Phase) => (p.kind === 'time' ? p.seconds : p.reps * 4);

function session(key: string, title: string, summary: string, phases: Phase[]): Session {
  return { key, title, summary, phases, minutes: Math.round(phases.reduce((t, p) => t + secondsOf(p), 0) / 60) };
}

function strength(key: string, title: string, moves: Move[], sets: number, best: Partial<Record<TestId, number>>): Session {
  const phases: Phase[] = [time('Värm upp', 5, 'Gå, jogga eller hoppa rep. Rör axlar och höfter')];
  const all = moves.flatMap((m) => Array.from({ length: sets }, (_, i) => ({ m, i })));
  all.forEach(({ m, i }, n) => {
    // Work at about 60 percent of the best result, so there is always something left.
    const own = m.test && best[m.test] !== undefined ? Math.max(1, Math.round(best[m.test]! * 0.6)) : m.reps;
    const hint = `Set ${i + 1} av ${sets}. ${m.hint}.`;
    phases.push(
      m.seconds
        ? { kind: 'time', title: m.title, seconds: Math.max(10, own), hint, hard: true }
        : { kind: 'reps', title: m.title, reps: own, hint, hard: true },
    );
    if (n < all.length - 1) phases.push({ kind: 'time', title: 'Vila', seconds: 90, rest: true, hint: `Härnäst: ${all[n + 1]!.m.title.toLowerCase()}.` });
  });
  return session(key, title, `${moves.length} övningar, ${sets} set`, phases);
}

/** The sessions of one week, counted from 0. After week 8 the programme starts over. */
export function week(index: number, days: Days, jagar: boolean, best: Partial<Record<TestId, number>> = {}): Session[] {
  const w = index % WEEKS;
  const [reps, minutes] = INTERVALS[w]!;
  const [marchMinutes, load] = MARCH[w]!;
  const sets = SETS[w]!;
  const key = (id: string) => `${index}-${id}`;

  const run: Phase[] = [time('Värm upp', 10, 'Lugn jogg. Du ska kunna prata')];
  for (let i = 1; i <= reps; i++) {
    run.push(time('Spring hårt', minutes, `Intervall ${i} av ${reps}. Andfådd, 8 av 10.`, true));
    if (i < reps) run.push({ kind: 'time', title: 'Gå', seconds: 180, hint: 'Låt andningen lugna sig', rest: true });
  }
  run.push(time('Varva ner', 8, 'Lugn jogg eller gång'));

  const intervals = session(key('int'), 'Löpintervaller', `${reps} × ${minutes} min hårt, 3 min gångvila`, run);
  const easy = session(key('lugn'), 'Lugn löpning', 'Hela vägen i prattempo', [
    time('Spring lugnt', EASY[w]!, 'Kan du inte prata går det för fort. Gå gärna ibland.'),
  ]);
  const a = strength(key('sa'), 'Styrka', jagar ? MOVES.jagarA : MOVES.a, sets, best);
  const b = strength(key('sb'), 'Styrka, ben och bål', jagar ? MOVES.jagarB : MOVES.b, sets, best);
  const march = session(key('marsch'), 'Marsch', load ? `${load} kg packning` : 'Utan packning', [
    time('Gå', marchMinutes, load ? `Rask gång med ${load} kg. Sluta om det gör ont.` : 'Rask gång i kängor eller stadiga skor.'),
  ]);
  if (days === 3) return [intervals, a, march];
  if (days === 4) return [intervals, a, easy, march];
  return [intervals, a, easy, b, march];
}

/** The first week with a session left to do. */
export function currentWeek(done: string[], days: Days, jagar: boolean): number {
  for (let w = 0; ; w++) if (week(w, days, jagar).some((s) => !done.includes(s.key))) return w;
}
