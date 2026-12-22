import type { Random } from '../quiz/logic.ts';

/** Pointing out a target: a landmark, a direction, an angle in mils and what it is. */
export type Landmark = { kind: 'hus' | 'bjork' | 'kyrka' | 'sten' | 'lada' | 'mast'; name: string; at: number; width: number };
export type Range = { landmarks: Landmark[]; target: { name: string; at: number }; hills: number };
export const VIEW = 300;
const KINDS: Omit<Landmark, 'at'>[] = [
  { kind: 'hus', name: 'Huset', width: 32 }, { kind: 'bjork', name: 'Björken', width: 22 }, { kind: 'kyrka', name: 'Kyrkan', width: 40 },
  { kind: 'sten', name: 'Stenen', width: 20 }, { kind: 'lada', name: 'Ladan', width: 44 }, { kind: 'mast', name: 'Masten', width: 8 },
];
const TARGETS = ['Stridsvagn', 'Lastbil', 'Skyttar'];

/** The angle from the landmark's nearest edge to the middle of the target, as it is measured in the field. */
export function measure(l: Landmark, target: number): { side: 'Vänster' | 'Höger'; mils: number } {
  return target < l.at ? { side: 'Vänster', mils: l.at - target } : { side: 'Höger', mils: target - l.at - l.width };
}
export function range(r: Random): Range {
  for (;;) {
    const kinds = [...KINDS].sort(() => r() - 0.5).slice(0, 3);
    const slots = [10, 110, 210];
    const landmarks = kinds.map((k, i) => ({ ...k, at: Math.round(slots[i]! + r() * (72 - k.width)) }));
    const near = landmarks[Math.floor(r() * 3)]!;
    const mils = 20 + 10 * Math.floor(r() * 5);
    const at = r() < 0.5 ? near.at - mils : near.at + near.width + mils;
    if (at < 14 || at > VIEW - 14) continue;
    if (landmarks.some((l) => at > l.at - 14 && at < l.at + l.width + 14)) continue;
    return { landmarks, target: { name: TARGETS[Math.floor(r() * TARGETS.length)]!, at }, hills: r() };
  }
}
export type Verdict = { ok: boolean; text: string };
export function judge(scene: Range, pick: number, side: string, mils: number): Verdict {
  const l = scene.landmarks[pick]!;
  const right = measure(l, scene.target.at);
  if (side !== right.side) return { ok: false, text: `Målet ligger till ${right.side.toLowerCase()} om ${l.name.toLowerCase()}.` };
  const off = Math.abs(mils - right.mils);
  const best = scene.landmarks.reduce((a, b) => (measure(b, scene.target.at).mils < measure(a, scene.target.at).mils ? b : a));
  const closer = best !== l ? ` ${best.name} ligger närmare och hade gett en säkrare angivning.` : '';
  if (off <= 10) return { ok: true, text: `Rätt vinkel är ${right.mils} streck.${closer}` };
  return { ok: false, text: `Du är ${off} streck fel. Rätt vinkel är ${right.mils} streck.${closer}` };
}
/** Judging distance by eye: what fools you, and which way. */
export const EYE: [when: string, side: 'För kort' | 'För långt'][] = [
  ['Målet är solbelyst', 'För kort'], ['Målet syns skarpt mot bakgrunden', 'För kort'], ['En del av marken fram till målet är dold', 'För kort'], ['Du tittar över vatten', 'För kort'], ['Du är uppjagad eller rädd', 'För kort'],
  ['Du har solen i ögonen', 'För långt'], ['Målet är otydligt', 'För långt'], ['Du tittar längs en rak gata eller allé', 'För långt'], ['Du står högt ovanför marken', 'För långt'],
];
