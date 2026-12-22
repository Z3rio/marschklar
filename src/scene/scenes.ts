import type { GoalId } from '../train/tests.ts';
import { isLight, isWinter } from './daylight.ts';

export type SceneId = 'dusk' | 'ice' | 'river' | 'ranger' | 'ranger-night' | 'combatboat' | 'combatboat-night' | 'divers' | 'raft' | 'hercules';

/** Mönstring gets the country, by day, in winter and after dark. The other goals show the people who do the work. */
const PLACES: Record<GoalId, { day: SceneId; winter: SceneId; dark: SceneId }> = {
  monstring: { day: 'river', winter: 'ice', dark: 'dusk' },
  jagare: { day: 'ranger', winter: 'ranger', dark: 'ranger-night' },
  amfibie: { day: 'combatboat', winter: 'combatboat', dark: 'combatboat-night' },
  rojdyk: { day: 'divers', winter: 'divers', dark: 'divers' },
  sog: { day: 'raft', winter: 'raft', dark: 'hercules' },
};
/** A phone in dark mode always gets the dark picture. */
export function sceneFor(goal: GoalId, now: Date, darkMode: boolean): SceneId {
  const place = PLACES[goal];
  if (darkMode || !isLight(now)) return place.dark;
  return isWinter(now) ? place.winter : place.day;
}
const DARK: readonly SceneId[] = ['dusk', 'ranger-night', 'combatboat-night', 'divers', 'hercules'];
export const isDarkScene = (id: SceneId) => DARK.includes(id);
