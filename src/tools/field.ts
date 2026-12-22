/** 6400 mils in a full turn: the angle a target covers gives its distance when its size is known. */
export const distanceFromMils = (sizeMetres: number, mils: number) =>
  sizeMetres / (2 * Math.tan((mils * Math.PI) / 6400));

/** Rounded to what a reading by eye can support. */
export const roughMetres = (m: number) => (m < 100 ? Math.round(m) : m < 1000 ? Math.round(m / 10) * 10 : Math.round(m / 50) * 50);

export const marchSeconds = (km: number, secondsPerKm: number, restMinutesPerHour: number) => {
  const moving = km * secondsPerKm;
  // A rest after every full hour on the move, but none after arriving.
  const rests = Math.max(0, Math.ceil(moving / 3600) - 1);
  return Math.round(moving + rests * restMinutesPerHour * 60);
};
