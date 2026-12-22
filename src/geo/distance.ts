import type { LatLon } from './transverseMercator.ts';

const A = 6378137;
const F = 1 / 298.257223563;
const rad = Math.PI / 180;

/** Distance in metres and true bearing between two points on the WGS 84 ellipsoid (Vincenty's inverse method). */
export function between(from: LatLon, to: LatLon): { metres: number; degrees: number } | null {
  const b = A * (1 - F);
  const L = (to.lon - from.lon) * rad;
  const U1 = Math.atan((1 - F) * Math.tan(from.lat * rad));
  const U2 = Math.atan((1 - F) * Math.tan(to.lat * rad));
  const [s1, c1, s2, c2] = [Math.sin(U1), Math.cos(U1), Math.sin(U2), Math.cos(U2)];
  let lambda = L;
  for (let i = 0; i < 100; i++) {
    const sinL = Math.sin(lambda);
    const cosL = Math.cos(lambda);
    const sinS = Math.hypot(c2 * sinL, c1 * s2 - s1 * c2 * cosL);
    if (sinS === 0) return { metres: 0, degrees: 0 };
    const cosS = s1 * s2 + c1 * c2 * cosL;
    const sigma = Math.atan2(sinS, cosS);
    const sinA = (c1 * c2 * sinL) / sinS;
    const cos2A = 1 - sinA * sinA;
    const cos2M = cos2A ? cosS - (2 * s1 * s2) / cos2A : 0;
    const C = (F / 16) * cos2A * (4 + F * (4 - 3 * cos2A));
    const next = L + (1 - C) * F * sinA * (sigma + C * sinS * (cos2M + C * cosS * (2 * cos2M ** 2 - 1)));
    if (Math.abs(next - lambda) < 1e-12) {
      const u2 = (cos2A * (A * A - b * b)) / (b * b);
      const P = 1 + (u2 / 16384) * (4096 + u2 * (-768 + u2 * (320 - 175 * u2)));
      const Q = (u2 / 1024) * (256 + u2 * (-128 + u2 * (74 - 47 * u2)));
      const d = Q * sinS * (cos2M + (Q / 4) * (cosS * (2 * cos2M ** 2 - 1) - (Q / 6) * cos2M * (4 * sinS ** 2 - 3) * (4 * cos2M ** 2 - 3)));
      const degrees = Math.atan2(c2 * Math.sin(next), c1 * s2 - s1 * c2 * Math.cos(next)) / rad;
      return { metres: b * P * (sigma - d), degrees: (degrees + 360) % 360 };
    }
    lambda = next;
  }
  return null; // nearly opposite sides of the earth
}
