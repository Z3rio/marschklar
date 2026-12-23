export const channels = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
/** `part` of a over b, as an opaque colour. */
export function mix(a: string, b: string, part: number): string {
  const [x, y] = [channels(a), channels(b)];
  return `#${x.map((v, i) => Math.round(v * part + y[i]! * (1 - part)).toString(16).padStart(2, '0')).join('')}`;
}
