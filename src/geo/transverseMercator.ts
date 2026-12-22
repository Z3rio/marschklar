/**
 * Transverse Mercator projection (Krüger series, fourth order in n).
 * Error is below a millimetre inside a UTM zone and for all of Sweden in SWEREF 99 TM.
 */
export type LatLon = { lat: number; lon: number };
export type EastNorth = { east: number; north: number };
export type Projection = {
  a: number;
  f: number;
  centralMeridian: number;
  scale: number;
  falseEasting: number;
  falseNorthing: number;
};

const rad = (deg: number) => (deg * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;

function constants({ a, f }: Projection) {
  const n = f / (2 - f);
  const n2 = n * n;
  const n3 = n2 * n;
  const n4 = n3 * n;
  return {
    e: Math.sqrt(f * (2 - f)),
    radius: (a / (1 + n)) * (1 + n2 / 4 + n4 / 64),
    alpha: [
      n / 2 - (2 / 3) * n2 + (5 / 16) * n3 + (41 / 180) * n4,
      (13 / 48) * n2 - (3 / 5) * n3 + (557 / 1440) * n4,
      (61 / 240) * n3 - (103 / 140) * n4,
      (49561 / 161280) * n4,
    ],
    beta: [
      n / 2 - (2 / 3) * n2 + (37 / 96) * n3 - (1 / 360) * n4,
      (1 / 48) * n2 + (1 / 15) * n3 - (437 / 1440) * n4,
      (17 / 480) * n3 - (37 / 840) * n4,
      (4397 / 161280) * n4,
    ],
  };
}

export function project({ lat, lon }: LatLon, p: Projection): EastNorth {
  const { e, radius, alpha } = constants(p);
  const sinLat = Math.sin(rad(lat));
  const dLon = rad(lon - p.centralMeridian);
  const t = Math.sinh(Math.atanh(sinLat) - e * Math.atanh(e * sinLat));
  const xi = Math.atan2(t, Math.cos(dLon));
  const eta = Math.atanh(Math.sin(dLon) / Math.sqrt(1 + t * t));
  let north = xi;
  let east = eta;
  alpha.forEach((c, i) => {
    const k = 2 * (i + 1);
    north += c * Math.sin(k * xi) * Math.cosh(k * eta);
    east += c * Math.cos(k * xi) * Math.sinh(k * eta);
  });
  return {
    east: p.falseEasting + p.scale * radius * east,
    north: p.falseNorthing + p.scale * radius * north,
  };
}

export function unproject({ east, north }: EastNorth, p: Projection): LatLon {
  const { e, radius, beta } = constants(p);
  const xi0 = (north - p.falseNorthing) / (p.scale * radius);
  const eta0 = (east - p.falseEasting) / (p.scale * radius);
  let xi = xi0;
  let eta = eta0;
  beta.forEach((c, i) => {
    const k = 2 * (i + 1);
    xi -= c * Math.sin(k * xi0) * Math.cosh(k * eta0);
    eta -= c * Math.cos(k * xi0) * Math.sinh(k * eta0);
  });
  // Conformal latitude back to geodetic latitude, by fixed-point iteration.
  const conformal = Math.asin(Math.sin(xi) / Math.cosh(eta));
  const psi = Math.atanh(Math.sin(conformal));
  let sinLat = Math.sin(conformal);
  for (let i = 0; i < 8; i++) sinLat = Math.tanh(psi + e * Math.atanh(e * sinLat));
  return {
    lat: deg(Math.asin(sinLat)),
    lon: p.centralMeridian + deg(Math.atan2(Math.sinh(eta), Math.cos(xi))),
  };
}
