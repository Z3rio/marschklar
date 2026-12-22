import type { GoalId } from '../train/tests.ts';
import { isLight, isWinter } from './daylight.ts';

export type SceneId = 'dusk' | 'ice' | 'fells' | 'abisko' | 'skerries' | 'river' | 'lake';

/** Each goal has its own country: by day, in winter, and after dark. */
const PLACES: Record<GoalId, { day: SceneId; winter: SceneId; dark: SceneId }> = {
  monstring: { day: 'river', winter: 'ice', dark: 'dusk' },
  jagare: { day: 'fells', winter: 'abisko', dark: 'dusk' },
  amfibie: { day: 'skerries', winter: 'skerries', dark: 'lake' },
  rojdyk: { day: 'river', winter: 'ice', dark: 'lake' },
  sog: { day: 'fells', winter: 'abisko', dark: 'dusk' },
};
/** A phone in dark mode always gets the dark picture. */
export function sceneFor(goal: GoalId, now: Date, darkMode: boolean): SceneId {
  const place = PLACES[goal];
  if (darkMode || !isLight(now)) return place.dark;
  return isWinter(now) ? place.winter : place.day;
}
export const isDarkScene = (id: SceneId) => id === 'dusk' || id === 'lake';
