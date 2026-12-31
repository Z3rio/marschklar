import { WEIGHTED } from './loads.ts';
import { isMove, MOVES, type MoveId } from './moves.ts';
import type { TestId } from './tests.ts';

/**
 * One step of a session. `time` counts down, `reps` waits, and `open` counts up until you say that you are done,
 * because only you know when 400 metres are behind you.
 */
export type Phase =
  | { kind: 'time'; title: string; seconds: number; hint: string; hard?: boolean; rest?: boolean; /** Rest for half as long as the step before took. */ half?: boolean }
  | { kind: 'reps'; title: string; reps: string; hint: string; hard?: boolean; /** What is worth writing down: the weight, or how many you managed. */ log?: { move: MoveId; what: 'kg' | 'antal' } }
  | { kind: 'open'; title: string; goal: string; seconds: number; hint: string; hard?: boolean };
export type Kind = 'lopning' | 'styrka' | 'marsch' | 'vatten' | 'vila';
export type Row = { title: string; dose: string; how?: string; move?: MoveId };
export type Session = {
  key: string;
  kind: Kind;
  title: string;
  /** What it is, in a few words. */
  line: string;
  /** What it is for, and how it should feel. */
  why: string;
  groups: { title?: string; rows: Row[] }[];
  phases: Phase[];
  minutes: number;
  march?: { km: number; kg: number };
  /** The time of this session is itself a result. */
  test?: TestId;
  warning?: string;
};
export type Draft = Omit<Session, 'key'>;

const secondsOf = (p: Phase) => (p.kind === 'reps' ? 40 : p.seconds);
export const minutesOf = (phases: Phase[]) => Math.round(phases.reduce((t, p) => t + secondsOf(p), 0) / 60);
const dash = (text: string) => text.replace('-', '–');
export const count = (seconds: number) => (seconds < 120 ? `${seconds} s` : seconds % 60 ? `${Math.floor(seconds / 60)} min ${seconds % 60} s` : `${seconds / 60} min`);
const long = (metres: number) => (metres < 1000 ? `${metres} m` : `${String(metres / 1000).replace('.', ',')} km`);

type Part = { id: MoveId; pair: boolean; sets: number; name: string; how: string; dose: string; seconds?: number; side: boolean; note: string };
/** "*chins 3xmax" or "sidoplanka 1x120s/ I band": pair, exercise, sets, repetitions or seconds, per side, note. */
function part(text: string): Part {
  const m = /^(\*)?(\S+) (?:(\d+)x)?(\d+(?:-\d+)?|max)(s|min)?(\/)?(?: (.+))?$/.exec(text);
  if (!m || !isMove(m[2]!)) throw new Error(`Unknown exercise: ${text}`);
  const top = Number(m[4]!.split('-').at(-1));
  return {
    pair: !!m[1],
    sets: Number(m[3] ?? 1),
    id: m[2],
    ...MOVES[m[2]],
    dose: m[4] === 'max' ? 'max' : m[5] ? (m[4]!.includes('-') ? `${dash(m[4]!)} ${m[5]}` : count(top * (m[5] === 'min' ? 60 : 1))) : dash(m[4]!),
    seconds: m[5] ? top * (m[5] === 'min' ? 60 : 1) : undefined,
    side: !!m[6],
    note: m[7] ?? '',
  };
}
const row = (p: Part): Row => ({
  title: p.name,
  move: p.id,
  dose: `${p.sets > 1 ? `${p.sets} × ` : ''}${p.dose}${p.side ? ' per sida' : ''}`,
  how: [p.note && `${p.note}.`, p.how].filter(Boolean).join(' '),
});
const steps = (p: Part, hint: string): Phase[] => {
  const full = [hint, p.note && `${p.note}.`, p.how].filter(Boolean).join(' ');
  if (!p.seconds) return [{ kind: 'reps', title: p.name, reps: p.dose === 'max' ? 'Max' : p.dose, hint: p.side ? `Per sida. ${full}` : full, hard: true, log: WEIGHTED[p.id] ? { move: p.id, what: 'kg' } : p.dose === 'max' ? { move: p.id, what: 'antal' } : undefined }];
  const hold = (side: string): Phase => ({ kind: 'time', title: p.name, seconds: p.seconds!, hint: side + full, hard: true });
  return p.side ? [hold('Vänster sida. '), hold('Höger sida. ')] : [hold('')];
};
const rest = (seconds: number, next: string): Phase => ({ kind: 'time', title: 'Vila', seconds, rest: true, hint: `Härnäst: ${next.toLowerCase()}.` });

type Extra = { why: string; line?: string; minutes?: number; before?: Phase[]; warm?: [minutes: number, hint: string]; after?: [minutes: number, hint: string] };
const wrap = (x: Extra, phases: Phase[]): Phase[] => [
  ...(x.before ?? []),
  ...(x.warm ? [{ kind: 'time' as const, title: 'Värm upp', seconds: x.warm[0] * 60, hint: x.warm[1] }] : []),
  ...phases,
  ...(x.after ? [{ kind: 'time' as const, title: 'Varva ner', seconds: x.after[0] * 60, hint: x.after[1] }] : []),
];

/** Set after set with rest between. Neighbours marked with a star take turns, with a shorter rest. */
export function strength(title: string, list: string[], x: Extra & { rest?: number }): Draft {
  const parts = list.map(part);
  const order: { p: Part; set: number }[] = [];
  for (let i = 0; i < parts.length; ) {
    const together = [parts[i]!];
    if (parts[i]!.pair) while (parts[i + together.length]?.pair) together.push(parts[i + together.length]!);
    const most = Math.max(...together.map((p) => p.sets));
    for (let set = 1; set <= most; set++) for (const p of together) if (set <= p.sets) order.push({ p, set });
    i += together.length;
  }
  const phases = order.flatMap(({ p, set }, i) => {
    const next = order[i + 1];
    const work = steps(p, p.sets > 1 ? `Set ${set} av ${p.sets}.` : '');
    return next ? [...work, rest(p.pair && next.p.pair ? 45 : (x.rest ?? 60), next.p.name)] : work;
  });
  const all = wrap(x, phases);
  return { kind: 'styrka', title, line: x.line ?? `${parts.length} övningar`, why: x.why, groups: [{ rows: parts.map(row) }], phases: all, minutes: x.minutes ?? minutesOf(all) };
}

const PACE = { lugnt: 390, tempo: 340, hårt: 280, gå: 660 } as const;
const FEEL = {
  lugnt: ['Spring lugnt', 'Du ska kunna prata hela vägen.'],
  tempo: ['Spring i tempo', 'Andfådd, men i en fart du kan hålla.'],
  hårt: ['Spring hårt', 'Fort, men inte fortare än att den sista går lika bra.'],
  gå: ['Gå', 'Rask gång. Låt andningen lugna sig.'],
} as const;
type Pace = keyof typeof PACE;
type Leg = string | [laps: number, ...string[]];

const isLeg = (text: string) => /^(lugnt|tempo|hårt|gå|vila) /.test(text);
/** One leg as a step and a row: "lugnt 2000m", "hårt 4min", "lugnt 60-75min", "vila 60s" or "vila halva". */
function leg(text: string, n: string): { row: Row; phase: Phase } {
  const m = /^(lugnt|tempo|hårt|gå|vila) (?:(\d+)(?:-(\d+))?(m|min|s)|halva)(?: (.+))?$/.exec(text);
  if (!m) throw new Error(`Unknown leg: ${text}`);
  const [, what, from, to, unit, note] = m;
  const seconds = Number(to ?? from) * (unit === 'min' ? 60 : 1);
  if (what === 'vila')
    return {
      phase: { kind: 'time', title: 'Vila', seconds: from ? seconds : 60, rest: true, half: !from || undefined, hint: from ? 'Gå eller jogga sakta.' : 'Gå eller jogga sakta, hälften så länge som du sprang.' },
      row: { title: 'Aktiv vila', dose: from ? count(seconds) : 'halva löptiden' },
    };
  const [name, feel] = FEEL[what as Pace];
  const hint = [n, note && `${note}.`, feel].filter(Boolean).join(' ');
  const hard = what === 'hårt' || what === 'tempo' || undefined;
  const goal = unit === 'm' ? long(Number(from)) : to ? `${from}–${to} min` : count(seconds);
  return {
    phase:
      unit === 'm' ? { kind: 'open', title: name, goal, seconds: Math.round((Number(from) / 1000) * PACE[what as Pace]), hint, hard }
      : to ? { kind: 'open', title: name, goal, seconds: ((Number(from) + Number(to)) / 2) * 60, hint, hard }
      : { kind: 'time', title: name, seconds, hint, hard },
    row: { title: name, dose: goal, how: note && `${note}.` },
  };
}

/**
 * Rounds: every exercise once, then from the top. A round can also hold a rest or a run, written as in `run`.
 * A part with nothing but rest is a longer pause between the others.
 */
export function circuits(title: string, rounds: [laps: number, ...string[]][], x: Extra & { kind?: Kind }): Draft {
  type Item = { row: Row; move: boolean; steps: (n: string) => Phase[] };
  const item = (text: string): Item => {
    if (isLeg(text)) {
      const pause = text.startsWith('vila');
      const { row } = leg(text, '');
      return { move: false, row: pause ? { ...row, title: 'Vila' } : row, steps: (n) => [pause ? { ...leg(text, n).phase, hint: 'Andas ut och hämta dig.' } : leg(text, n).phase] };
    }
    const p = part(text);
    return { move: true, row: row(p), steps: (n) => steps(p, n) };
  };
  const blocks = rounds.map(([laps, ...list]) => ({ laps, items: list.map(item), pause: list.every((t) => t.startsWith('vila')) }));
  const work = blocks.filter((b) => !b.pause);
  const phases = blocks.flatMap((b) =>
    Array.from({ length: b.laps }, (_, lap) => b.items.flatMap((i) => i.steps(`${work.length > 1 ? `Del ${work.indexOf(b) + 1}, varv` : 'Varv'} ${lap + 1} av ${b.laps}.`))).flat(),
  );
  const all = wrap(x, phases);
  return {
    kind: x.kind ?? 'styrka', title, why: x.why, phases: all, minutes: x.minutes ?? minutesOf(all),
    line: x.line ?? `${work.reduce((n, b) => n + b.items.filter((i) => i.move).length, 0)} övningar i cirkel`,
    groups: blocks.map((b) => ({ title: b.pause ? 'Paus' : `${b.laps} varv`, rows: b.items.map((i) => i.row) })),
  };
}

/** "lugnt 2000m", "hårt 4min", "lugnt 60-75min", "vila 60s" or "vila halva", and [10, …] for repeats. */
export function run(title: string, legs: Leg[], x: Extra & { line: string }): Draft {
  const phases: Phase[] = [];
  const rows: Row[] = [];
  const add = (text: string, n: string) => {
    const { row, phase } = leg(text, n);
    phases.push(phase);
    return row;
  };
  for (const l of legs) {
    if (typeof l === 'string') {
      rows.push(add(l, ''));
      continue;
    }
    const [laps, ...list] = l;
    for (let i = 1; i <= laps; i++) list.forEach((t) => { const r = add(t, `${i} av ${laps}.`); if (i === 1) rows.push({ ...r, dose: `${laps} × ${r.dose}` }); });
  }
  while (phases.at(-1)?.kind === 'time' && (phases.at(-1) as { rest?: boolean }).rest) phases.pop();
  const all = wrap(x, phases);
  return { kind: 'lopning', title, line: x.line, why: x.why, groups: [{ rows }], phases: all, minutes: x.minutes ?? minutesOf(all) };
}

/** A march at 10 minutes per kilometre, the pace the selection programmes ask for. */
export function march(km: number, kg: number, x: { why: string; ground?: string; boots?: boolean }): Draft {
  const pack = kg ? `${kg} kg i ryggsäcken` : 'utan packning';
  const minutes = Math.round(km * 10);
  const breaks = Math.ceil(minutes / 50) - 1;
  const rows: Row[] = [
    { title: 'Sträcka', dose: long(km * 1000) },
    { title: 'Packning', dose: kg ? `${kg} kg` : 'ingen' },
    { title: 'Tempo', dose: '10 min per km', how: `Då är du framme på ${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, '0')}, pauserna oräknade.` },
    ...(x.ground ? [{ title: 'Underlag', dose: x.ground }] : []),
    ...(breaks > 0 ? [{ title: 'Rast', dose: '10 min efter 50 min gång', how: 'Byt strumpor och drick.' }] : []),
  ];
  return {
    kind: 'marsch', title: `Marsch ${long(km * 1000)}`, line: `${kg ? pack : 'Utan packning'}${x.ground ? `, ${x.ground}` : ''}`, why: x.why, groups: [{ rows }], march: { km, kg }, minutes: minutes + breaks * 10,
    phases: [{ kind: 'open', title: 'Gå', goal: long(km * 1000), seconds: minutes * 60, hint: `${pack.charAt(0).toUpperCase()}${pack.slice(1)}. 10 minuter per kilometer. Känner du skav, stanna direkt.`, hard: true }],
  };
}

export const WATER = 'Träna aldrig ensam i vatten, och hyperventilera aldrig. Du kan bli medvetslös utan förvarning och drunkna.';
/** Something that simply goes on for a while: swimming, cycling or mobility. */
export function steady(kind: Kind, title: string, minutes: [number, number], line: string, why: string, rows: Row[] = [], hint = 'Lugnt och jämnt.'): Draft {
  const [from, to] = minutes;
  const goal = from === to ? `${from} min` : `${from}–${to} min`;
  return {
    kind, title, line, why, minutes: Math.round((from + to) / 2), groups: rows.length ? [{ rows }] : [],
    phases: [{ kind: 'open', title, goal, seconds: ((from + to) / 2) * 60, hint, hard: kind !== 'vila' || undefined }],
    ...(kind === 'vatten' && { warning: WATER }),
  };
}
