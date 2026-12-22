import type { HandShape } from './hand.ts';

/** Hands point up from the wrist at 0,0. Fingers and thumbs are strokes, the palm is a filled shape. */
const PALM = 'M-6.5 1C-7.5 -4 -7.5 -8 -6.5 -11H6.5C7.5 -8 7.5 -4 6.5 1Z';
const FIST = 'M-7 1C-8.5 -4 -8.5 -10 -5.5 -12.5C-2 -14.5 3 -14.5 6 -12.5C8.5 -10 8.5 -4 7 1Z';
export const FINGERS: Record<HandShape, { fill: string; lines?: string; width?: number }> = {
  open: { fill: PALM, lines: 'M-5 -10V-19M-1.7 -10V-21.5M1.7 -10V-21M5 -10V-18M6 -3L10.5 -10' },
  spread: { fill: PALM, lines: 'M-5 -9L-12 -18M-2 -10L-4.5 -22M2 -10L4 -22M5 -9L11.5 -18M6 -2L14 -7' },
  flat: { fill: 'M-4 1C-4.6 -7 -3.6 -17 -1.6 -22C-.6 -24 1 -24 1.8 -22C3.4 -16 4.6 -7 4 1Z' },
  cup: { fill: 'M-4.5 1C-8 -6 -8 -15 -1 -20C1.5 -21.5 3.5 -19.5 2 -17.5C-.5 -13 1 -8 5 -4L4.5 1Z' },
  fist: { fill: FIST },
  side: { fill: 'M-4.5 1C-5.5 -4 -5.5 -10 -3.5 -12.5C-1.5 -14.5 2 -14.5 4 -12.5C5.5 -10 5.5 -4 4.5 1Z' },
  point: { fill: FIST, lines: 'M-4 -11V-23' },
  two: { fill: FIST, lines: 'M-4.5 -10L-7 -23M3.5 -10L6 -23' },
  thumb: { fill: 'M-8 1V-9.5C-8 -12 -6 -13 -4 -13H5C7.5 -13 8.5 -11 8.5 -9V1Z', lines: 'M5 -11V-22' },
  cloth: { fill: FIST },
};
/** A scarf held at one end. */
export const CLOTH = 'M-5 -11C-9 -22 -2 -30 -7 -42C-9 -48 -6 -54 -8 -58C-1 -56 6 -60 13 -57C11 -50 15 -44 11 -36C7 -27 9 -19 5 -11Z';
