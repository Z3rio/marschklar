import type { GoalId } from '../train/tests';
import type { Tone } from './theme';

/** Each goal has its own picture, and the ground the words on it need. */
export const GOAL_PHOTO: Record<GoalId, { photo: number; tone: Tone }> = {
  monstring: { photo: require('../../assets/images/foton/mal-monstring.webp'), tone: 'natt' },
  jagare: { photo: require('../../assets/images/foton/mal-jagare.webp'), tone: 'natt' },
  amfibie: { photo: require('../../assets/images/foton/mal-amfibie.webp'), tone: 'natt' },
  rojdyk: { photo: require('../../assets/images/foton/mal-rojdyk.webp'), tone: 'natt' },
  sog: { photo: require('../../assets/images/foton/mal-sog.webp'), tone: 'natt' },
};
