import { from } from '../facts/sources.ts';
/**
 * Hand signals as movement, so that one drawing serves every size, the still pictures and the animation.
 * The figure faces you. Positions are where the hand is: `x` is distance outwards from the middle of the body
 * (negative is across it), `y` is down from the top of the helmet at 14.
 */
export const HAND_SOURCE = from('soldf', 'Sidorna 441–445');
export type HandShape = 'open' | 'flat' | 'fist' | 'side' | 'point' | 'two' | 'thumb' | 'cup' | 'spread' | 'cloth';
/** `turn` is where the fingers point: 0 up, 90 outwards, 180 down, -90 inwards. Without it they follow the forearm. */
export type Arm = { x: number; y: number; hand: HandShape; turn?: number };
export type Pose = { a?: Arm; b?: Arm };
/** `ms` is the time to reach this pose from the one before, `hold` how long it stays. */
export type Frame = Pose & { ms?: number; hold?: number };
export type HandSign = { id: string; name: string; how: string; group: string; frames: Frame[]; linear?: boolean; twist?: boolean };

export const SHOULDER = { x: 30, y: 78 };
const UPPER = 45;
const FORE = 41;
const REACH = UPPER + FORE - 0.5;
export const REST: Arm = { x: 45, y: 158, hand: 'flat' };

const arm = (x: number, y: number, hand: HandShape = 'open', turn?: number): Arm => (turn === undefined ? { x, y, hand } : { x, y, hand, turn });
const still = (a: Arm, b?: Arm): Frame[] => [b ? { a, b } : { a }];
const swing = (one: Pose, two: Pose, ms = 420, hold = 0): Frame[] => [{ ...one, ms, hold }, { ...two, ms, hold }];
/** Eight points around an ellipse, for signals that go round. */
const around = (x: number, y: number, rx: number, ry: number, ms: number, make: (x: number, y: number) => Pose): Frame[] =>
  Array.from({ length: 12 }, (_, i) => ({ ...make(x + rx * Math.cos((i * Math.PI) / 6), y + ry * Math.sin((i * Math.PI) / 6)), ms: ms / 12 }));

const ALL = 'Vid all verksamhet';
const MOVE = 'Förflyttning';
const FORM = 'Formering';
const FIRE = 'Strid och eld';
const SEEN = 'Det du ser';
const WHO = 'Chefer';
const ALARM = 'Larmtecken';
export const HAND_GROUPS = [ALL, MOVE, FORM, SEEN, FIRE, WHO, ALARM];

export const HAND_SIGNS: HandSign[] = [
  { id: 'uppfattat', name: 'Uppfattat, allt klart', how: 'Håll upp en öppen hand i höjd med huvudet.', group: ALL, frames: still(arm(64, 42, 'open', 0)) },
  { id: 'samband', name: 'Samband sökes', how: 'Vinka från sida till sida med öppen hand bredvid huvudet.', group: ALL, frames: swing({ a: arm(48, 32, 'open', -24) }, { a: arm(76, 38, 'open', 26) }, 380) },
  { id: 'samling', name: 'Samling', how: 'Snurra båda händerna i cirklar ovanför huvudet.', group: ALL, linear: true, frames: around(48, 6, 15, 6, 1100, (x, y) => ({ a: arm(x, y, 'open', 0), b: arm(x, y, 'open', 0) })) },
  { id: 'fardiga', name: 'Färdiga till strid', how: 'Snurra en hand i en vid cirkel ovanför huvudet.', group: FIRE, linear: true, frames: around(14, 0, 28, 6, 1100, (x, y) => ({ a: arm(x, y, 'open', 0) })) },
  { id: 'riktning', name: 'Förflyttning i utpekad riktning', how: 'Sträck ut armen åt det håll ni ska.', group: MOVE, frames: still(arm(112, 62, 'flat')) },
  { id: 'framat', name: 'Framåt, öka hastigheten', how: 'Sträck fram armen och sväng den upp och ner.', group: MOVE, frames: swing({ a: arm(88, 26, 'flat') }, { a: arm(94, 124, 'flat') }, 430) },
  { id: 'halt', name: 'Halt, avsaktning', how: 'Sträck armen rakt upp med öppen handflata.', group: MOVE, frames: still(arm(44, -4, 'open', 0)) },
  { id: 'forsiktig', name: 'Var försiktig', how: 'Rör en öppen hand upp och ner med handflatan mot marken.', group: MOVE, frames: swing({ a: arm(78, 104, 'flat', 92) }, { a: arm(74, 132, 'flat', 92) }, 430) },
  { id: 'ansatsvis', name: 'Ansatsvis framåt eller bakåt', how: 'Håll en knuten hand sträckt uppåt. För den andra upp och ner.', group: MOVE, frames: swing({ a: arm(46, 0, 'fist', 0), b: arm(46, 2, 'fist', 0) }, { a: arm(46, 0, 'fist', 0), b: arm(58, 44, 'fist', 0) }, 430) },
  { id: 'vaxelvis', name: 'Växelvis framåt eller bakåt', how: 'För båda knutna händerna växelvis upp och ner över huvudet.', group: MOVE, frames: swing({ a: arm(46, 0, 'fist', 0), b: arm(58, 44, 'fist', 0) }, { a: arm(58, 44, 'fist', 0), b: arm(46, 0, 'fist', 0) }, 430) },
  { id: 'skyttekolonn', name: 'Skyttekolonn', how: 'Håll upp en knuten hand.', group: FORM, frames: still(arm(62, 36, 'fist', 0)) },
  { id: 'skytteled', name: 'Skytteled', how: 'Håll upp en knuten hand och sträck den andra armen rakt ut.', group: FORM, frames: still(arm(62, 36, 'fist', 0), arm(114, 82, 'fist')) },
  { id: 'skyttelinje', name: 'Skyttelinje', how: 'Sträck båda armarna rakt ut åt sidorna.', group: FORM, frames: still(arm(114, 82, 'flat'), arm(114, 82, 'flat')) },
  { id: 'skytteplog', name: 'Skytteplog', how: 'Håll en knuten hand mot huvudet och sträck den andra armen rakt ut.', group: FORM, frames: still(arm(27, 38, 'fist', -40), arm(114, 82, 'fist')) },
  { id: 'runtom', name: 'Runtomkringförsvar', how: 'Sätt en knuten hand mitt uppe på huvudet.', group: FIRE, frames: still(arm(2, 14, 'fist', -90)) },
  { id: 'cheferna', name: 'Cheferna till mig', how: 'Håll båda knutna händerna mot huvudet, en på var sida.', group: WHO, frames: still(arm(24, 26, 'fist', -60), arm(24, 26, 'fist', -60)) },
  { id: 'plutonchef', name: 'Plutonchef hitåt', how: 'Lägg handen på den andra axeln.', group: WHO, frames: still(arm(-25, 82, 'flat', -80)) },
  { id: 'gruppchef', name: 'Gruppchef hitåt', how: 'Lägg handen på den andra överarmen.', group: WHO, frames: still(arm(-30, 108, 'flat', -88)) },
  { id: 'observation', name: 'Observation i utpekad riktning', how: 'Skugga ögonen med handen och peka sedan ut riktningen.', group: SEEN, frames: [{ a: arm(16, 38, 'flat', -90), ms: 480, hold: 750 }, { a: arm(114, 74, 'flat'), ms: 480, hold: 750 }] },
  { id: 'lyssna', name: 'Lyssna', how: 'Kupa handen bakom örat och peka sedan i riktningen.', group: SEEN, frames: [{ a: arm(31, 50, 'cup', -8), ms: 480, hold: 750 }, { a: arm(114, 74, 'flat'), ms: 480, hold: 750 }] },
  { id: 'egen', name: 'Egen trupp', how: 'Tummen upp. Inget fientligt.', group: SEEN, frames: still(arm(26, 96, 'thumb', 0)) },
  { id: 'fottrupp', name: 'Fientlig fottrupp', how: 'Rikta två fingrar neråt och låt dem gå.', group: SEEN, twist: true, frames: swing({ a: arm(34, 100, 'two', 172) }, { a: arm(34, 100, 'two', 188) }, 260) },
  { id: 'pskfordon', name: 'Fientligt pansarskyttefordon', how: 'Vrid en knuten hand fram och tillbaka.', group: SEEN, twist: true, frames: [{ a: arm(72, 50, 'fist', 0), ms: 60, hold: 240 }, { a: arm(72, 50, 'side', 0), ms: 60, hold: 240 }] },
  { id: 'stridsvagn', name: 'Fientlig stridsvagn', how: 'Forma händerna till ett T.', group: SEEN, frames: still(arm(16, 92, 'flat', -90), arm(1, 118, 'flat', 0)) },
  { id: 'mina', name: 'Mina i spåret', how: 'Håll en hand med spretande fingrar mot ansiktet.', group: SEEN, frames: still(arm(8, 60, 'spread', -12)) },
  { id: 'hinder', name: 'Hinder', how: 'Korsa underarmarna, men inte över vapnet.', group: SEEN, frames: still(arm(-26, 98, 'fist'), arm(-20, 116, 'fist')) },
  { id: 'byggnad', name: 'Byggnad', how: 'Kupa handen och peka sedan ut riktningen.', group: SEEN, frames: [{ a: arm(74, 84, 'cup', 90), ms: 420, hold: 700 }, { a: arm(114, 74, 'point'), ms: 420, hold: 700 }] },
  { id: 'vind', name: 'Vindmarkering', how: 'Peka på näsan och sedan i riktningen.', group: SEEN, frames: [{ a: arm(15, 66, 'point', -52), ms: 420, hold: 700 }, { a: arm(114, 74, 'point'), ms: 420, hold: 700 }] },
  { id: 'eldmot', name: 'Eld mot mål i utpekad riktning', how: 'Sträck och böj armen flera gånger mot målet.', group: FIRE, frames: swing({ a: arm(114, 80, 'flat', 90) }, { a: arm(66, 92, 'flat', 90) }, 360) },
  { id: 'laggom', name: 'Lägg om elden', how: 'Sträck armen uppåt tre gånger i snabb följd.', group: FIRE, frames: [1, 2, 3].flatMap((i): Frame[] => [{ a: arm(42, -6, 'open', 0), ms: 230 }, { a: arm(60, 40, 'open', 0), ms: 230, hold: i === 3 ? 900 : 0 }]) },
  { id: 'upphor', name: 'Avbryt, eld upphör', how: 'Sväng sträckta armar fram och åter, från höfterna till över huvudet.', group: FIRE, frames: swing({ a: arm(46, -6, 'open'), b: arm(46, -6, 'open') }, { a: arm(100, 126, 'open'), b: arm(100, 126, 'open') }, 620) },
  { id: 'skydd', name: 'Skyddsställning', how: 'För handen fram och tillbaka över huvudet.', group: FIRE, frames: swing({ a: arm(30, 2, 'flat', -90) }, { a: arm(-6, 4, 'flat', -90) }, 420) },
  { id: 'tak', name: 'Takgruppera', how: 'Klappa med vänster hand ovanpå knuten högerhand.', group: FIRE, frames: swing({ a: arm(6, 108, 'fist', -90), b: arm(14, 78, 'flat', -90) }, { a: arm(6, 108, 'fist', -90), b: arm(14, 97, 'flat', -90) }, 300) },
  { id: 'mark', name: 'Markgruppera', how: 'Klappa med vänster hand underifrån mot knuten högerhand.', group: FIRE, frames: swing({ a: arm(6, 90, 'fist', -90), b: arm(14, 122, 'flat', -90) }, { a: arm(6, 90, 'fist', -90), b: arm(14, 102, 'flat', -90) }, 300) },
  { id: 'flyglarm', name: 'Flyglarm', how: 'Sväng en halsduk eller handduk snabbt från sida till sida över huvudet.', group: ALARM, frames: swing({ a: arm(-14, 6, 'cloth') }, { a: arm(98, 26, 'cloth') }, 330) },
  { id: 'flygvarning', name: 'Flygvarning', how: 'Två svängningar upp och ner med ett tygstycke. Vänta 2–3 sekunder och upprepa i 30 sekunder.', group: ALARM, frames: [{ a: arm(88, 22, 'cloth'), ms: 420 }, { a: arm(84, 132, 'cloth'), ms: 420 }, { a: arm(88, 22, 'cloth'), ms: 420 }, { a: arm(84, 132, 'cloth'), ms: 420, hold: 2200 }] },
  { id: 'faran', name: 'Faran över', how: 'Sväng ett tygstycke långsamt i en stor cirkel.', group: ALARM, linear: true, frames: around(SHOULDER.x + 4, SHOULDER.y, 82, 82, 3400, (x, y) => ({ a: arm(x, y, 'cloth') })) },
];
export const HANDS = Object.fromEntries(HAND_SIGNS.map((s) => [s.id, s]));

type Point = { x: number; y: number };
const DEG = 180 / Math.PI;

/** Where the elbow goes, for a hand that may be out of reach. Both points are in the arm's own outward coordinates. */
export function bend(hand: Point): { elbow: Point; hand: Point } {
  const dx = hand.x - SHOULDER.x;
  const dy = hand.y - SHOULDER.y;
  const far = Math.hypot(dx, dy) || 1;
  const d = Math.min(REACH, Math.max(8, far));
  const [ux, uy] = [dx / far, dy / far];
  const along = (UPPER * UPPER - FORE * FORE + d * d) / (2 * d);
  const off = Math.sqrt(Math.max(0, UPPER * UPPER - along * along));
  const at = (side: number): Point => ({ x: SHOULDER.x + ux * along - uy * off * side, y: SHOULDER.y + uy * along + ux * off * side });
  const [p, q] = [at(1), at(-1)];
  // Elbows point outwards and down.
  const elbow = p.x + p.y * 0.8 > q.x + q.y * 0.8 ? p : q;
  return { elbow, hand: { x: SHOULDER.x + ux * d, y: SHOULDER.y + uy * d } };
}
export const handTurn = (a: Arm) => {
  if (a.turn !== undefined) return a.turn;
  const { elbow, hand } = bend(a);
  return Math.atan2(hand.x - elbow.x, -(hand.y - elbow.y)) * DEG;
};

/** Arms swing around the shoulder instead of moving in a straight line through it. */
function between(from: Arm, to: Arm, t: number): Arm {
  const polar = (p: Point) => ({ r: Math.hypot(p.x - SHOULDER.x, p.y - SHOULDER.y), v: Math.atan2(p.y - SHOULDER.y, p.x - SHOULDER.x) });
  const [p, q] = [polar(from), polar(to)];
  let turn = q.v - p.v;
  if (turn > Math.PI) turn -= 2 * Math.PI;
  if (turn < -Math.PI) turn += 2 * Math.PI;
  const [r, v] = [p.r + (q.r - p.r) * t, p.v + turn * t];
  const near = t < 0.5 ? from : to;
  const out: Arm = { x: SHOULDER.x + r * Math.cos(v), y: SHOULDER.y + r * Math.sin(v), hand: near.hand };
  if (from.turn !== undefined && to.turn !== undefined) out.turn = from.turn + (to.turn - from.turn) * t;
  else if (near.turn !== undefined) out.turn = near.turn;
  return out;
}
const smooth = (t: number) => t * t * (3 - 2 * t);
export const moves = (s: HandSign) => s.frames.length > 1;
export const signLength = (s: HandSign) => s.frames.reduce((t, f) => t + (f.ms ?? 0) + (f.hold ?? 0), 0);

/** The pose a number of milliseconds into the signal, which repeats. */
export function poseAt(s: HandSign, ms: number): Pose {
  if (!moves(s)) return s.frames[0]!;
  let left = ms % signLength(s);
  for (let i = 0; i < s.frames.length; i++) {
    const f = s.frames[i]!;
    const before = s.frames[(i + s.frames.length - 1) % s.frames.length]!;
    const time = f.ms ?? 0;
    if (left < time) {
      const t = s.linear ? left / time : smooth(left / time);
      return { a: between(before.a ?? REST, f.a ?? REST, t), ...(f.b && { b: between(before.b ?? REST, f.b, t) }) };
    }
    left -= time + (f.hold ?? 0);
    if (left < 0) return f;
  }
  return s.frames.at(-1)!;
}
/** The two ends of the movement, for a still picture. */
export function ends(s: HandSign): [Pose, Pose | null] {
  if (!moves(s) || s.twist) return [s.frames[0]!, null];
  return [s.frames[0]!, s.frames[s.linear ? s.frames.length / 2 : 1]!];
}
