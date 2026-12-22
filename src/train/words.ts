import { latest, type State } from '../store/state.ts';
import { reached, TESTS, type Goal, type Target, type TestId } from './tests.ts';

const NUMBERS = 'noll en två tre fyra fem sex sju åtta nio tio elva tolv'.split(' ');
const number = (n: number, neuter = false) => (n === 1 ? (neuter ? 'ett' : 'en') : (NUMBERS[n] ?? String(n)));
const upper = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
const list = (words: string[]) => (words.length < 2 ? (words[0] ?? '') : `${words.slice(0, -1).join(', ')} och ${words.at(-1)}`);

/** How each test is spoken about: "tre <noun> kvar <where>", and its name inside a sentence. */
const SPOKEN: Record<TestId, { noun?: string; neuter?: boolean; where?: string; name: string }> = {
  lopning10: { where: 'på milen', name: 'milen' },
  lopning3: { where: 'på tre kilometer', name: 'tre kilometer' },
  marklyft: { noun: 'marklyft', neuter: true, name: 'marklyft' },
  rygg: { where: 'i statisk rygg', name: 'statisk rygg' },
  step: { noun: 'kliv', neuter: true, where: 'på steptestet', name: 'steptestet' },
  dips: { noun: 'dips', name: 'dips' },
  chins: { noun: 'chins', name: 'chins' },
  armhavningar: { noun: 'armhävningar', name: 'armhävningar' },
  plankan: { where: 'i plankan', name: 'plankan' },
  situps: { noun: 'situps', name: 'situps' },
  ryggres: { noun: 'ryggresningar', name: 'ryggresningar' },
  simning: { where: 'i vattnet', name: 'simningen' },
};
const ONE: Partial<Record<TestId, string>> = { armhavningar: 'armhävning', ryggres: 'ryggresning', situps: 'situp', dips: 'dip', chins: 'chin' };

/** A length of time the way people say it, to the nearest half minute. The exact figure is shown beside it. */
export function sayTime(seconds: number): string {
  if (seconds < 45) return `${number(Math.max(1, Math.round(seconds)))} ${Math.round(seconds) <= 1 ? 'sekund' : 'sekunder'}`;
  const halves = Math.round(seconds / 30);
  const whole = Math.floor(halves / 2);
  if (halves % 2 === 0) return `${number(whole)} ${whole === 1 ? 'minut' : 'minuter'}`;
  return `${number(whole)} och en halv minut`;
}
function amount(id: TestId, gap: number): string {
  const { unit } = TESTS[id];
  const { noun, neuter } = SPOKEN[id];
  if (unit === 'tid') return sayTime(gap);
  if (unit === 'sekunder') return `${number(gap)} ${gap === 1 ? 'sekund' : 'sekunder'}`;
  if (unit === 'meter') return `${gap} meter`;
  return `${number(gap, neuter)} ${gap === 1 ? (ONE[id] ?? noun) : noun}`;
}

type Standing = Target & { own: number; part: number; value: number };
/** How far along a result is, where 1 is there. */
const partOf = (id: TestId, own: number, value: number) => (TESTS[id].lowerIsBetter ? value / own : own / value);

export type Report = { headline: string; body: string; focus: Target };
/** What the home screen says: the one thing that matters most now, then the rest in a sentence or two. */
export function report(state: State, goal: Goal): Report {
  const own = (t: Target) => latest(state, t.test)?.v;
  const aims = goal.targets.filter((t): t is Target & { value: number } => t.value !== null);
  const first = goal.targets[0]!;
  const tested = goal.targets.filter((t) => own(t) !== undefined);
  if (!tested.length) return { headline: 'Var står du i dag?', body: 'Gör ett av testen så vet du var du börjar. Det behöver inte vara bra.', focus: first };

  const standing: Standing[] = aims.flatMap((t) => {
    const v = own(t);
    return v === undefined ? [] : [{ ...t, own: v, part: partOf(t.test, v, t.value) }];
  });
  const missing = goal.targets.filter((t) => own(t) === undefined);
  const untested = missing.length ? `Du har inte testat ${list(missing.slice(0, 2).map((t) => SPOKEN[t.test].name))} än.` : '';
  const open = standing.filter((t) => !reached(TESTS[t.test], t.own, t.value)).sort((a, b) => a.part - b.part);

  if (!open.length) {
    if (aims.length && !missing.length) return { headline: 'Du når alla målen.', body: 'Håll nivån och var rädd om kroppen. Du ska vara hel när det börjar.', focus: first };
    const grown = progress(state, goal);
    const focus = grown?.focus ?? tested[0]!;
    return { headline: grown?.headline ?? 'Nu vet du var du börjar.', body: untested || 'Gör om testen var fjärde vecka så ser du vad som händer.', focus };
  }
  // The goal's main test leads until it is done. After that, whatever is furthest away.
  const lead = open.find((t) => t.test === first.test) ?? open[0]!;
  const gap = Math.abs(lead.value - lead.own);
  const { where } = SPOKEN[lead.test];
  const headline = `${upper(amount(lead.test, gap))} kvar${where ? ` ${where}` : ''}.`;

  const rest = standing.filter((t) => t.test !== lead.test);
  const names = (ts: Standing[]) => upper(list(ts.map((t) => SPOKEN[t.test].name)));
  const met = rest.filter((t) => reached(TESTS[t.test], t.own, t.value));
  const near = rest.filter((t) => !met.includes(t) && t.part >= 0.8);
  const far = open.filter((t) => t.test !== lead.test && t.part < 0.8);
  const body = [
    met.length && `${names(met)} sitter redan.`,
    near.length && `${names(near)} är nära.`,
    far.length && `${names(far.slice(0, 1))} är det som återstår mest av.`,
    untested,
  ].filter(Boolean).slice(0, 3).join(' ');
  return { headline, body: body || 'Ett pass i taget.', focus: lead };
}

/** For goals without published levels: how much better than the first result. */
function progress(state: State, goal: Goal): { headline: string; focus: Target } | null {
  for (const focus of goal.targets) {
    const all = state.results[focus.test] ?? [];
    const from = all[0]?.v;
    const to = all.at(-1)?.v;
    if (from === undefined || to === undefined) continue;
    const test = TESTS[focus.test];
    const gain = test.lowerIsBetter ? from - to : to - from;
    if (gain <= 0) continue;
    const { where } = SPOKEN[focus.test];
    const more = test.unit === 'tid' ? `${sayTime(gain)} snabbare` : test.unit === 'antal' ? `${number(gain, SPOKEN[focus.test].neuter)} fler ${SPOKEN[focus.test].noun}` : `${amount(focus.test, gain)} längre`;
    return { headline: `${upper(more)}${where ? ` ${where}` : ''} än när du började.`, focus };
  }
  return null;
}
