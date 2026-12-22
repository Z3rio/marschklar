/**
 * When the sun is up, for a point in the middle of Sweden. The app never knows where you are, so this only sets the
 * mood of the pictures and a hint about running before dark. It is never shown as a time.
 */
const LATITUDE = (60 * Math.PI) / 180;
const LONGITUDE = 16;

/** Sunrise and sunset as milliseconds since 1970, for the UTC day of `now`. */
export function sun(now: Date): { up: number; down: number } {
  const midnight = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const day = (midnight - Date.UTC(now.getUTCFullYear(), 0, 0)) / 86_400_000;
  const tilt = -0.4093 * Math.cos((2 * Math.PI * (day + 10)) / 365.25);
  const cos = (Math.sin(-0.0145) - Math.sin(LATITUDE) * Math.sin(tilt)) / (Math.cos(LATITUDE) * Math.cos(tilt));
  const half = (Math.acos(Math.max(-1, Math.min(1, cos))) * 12) / Math.PI;
  const noon = 12 - LONGITUDE / 15;
  return { up: midnight + (noon - half) * 3_600_000, down: midnight + (noon + half) * 3_600_000 };
}
export const isLight = (now: Date) => {
  const { up, down } = sun(now);
  return +now >= up && +now < down;
};
/** Hours of daylight left, or 0 when it is dark. */
export const lightLeft = (now: Date) => (isLight(now) ? (sun(now).down - +now) / 3_600_000 : 0);
/** Snow on the ground, near enough: December to March. */
export const isWinter = (now: Date) => now.getMonth() === 11 || now.getMonth() < 3;
