"""Writes test/geo-fixtures.json from PROJ and NGA GEOTRANS (pip install pyproj mgrs)."""
import json, random, pathlib
from mgrs import MGRS
from pyproj import Transformer

random.seed(1)
sweref = Transformer.from_crs("EPSG:4619", "EPSG:3006", always_xy=True)
nga = MGRS()
sweden = [(59.3326, 18.0649), (55.34, 13.36), (69.05, 20.55), (65.83, 24.14), (58.9, 11.2), (63.999999, 14.0), (64.000001, 14.0), (57.6, 18.0), (57.6, 17.999999)]
sweden += [(random.uniform(55.4, 65), random.uniform(11, 19.5)) for _ in range(120)]
sweden += [(random.uniform(65, 69), random.uniform(14, 24.1)) for _ in range(80)]
world = [(60.4, 5.3), (78.2, 15.6), (83.9, 41.9), (-33.86, 151.2), (-79.9, -179.9), (0.0001, 0.0001), (-0.0001, 0.0001), (71.99, 8.0)]
world += [(random.uniform(-79.9, 83.9), random.uniform(-180, 179.99)) for _ in range(300)]


def ambiguous(lat, lon):
    """True within 1 mm of a whole metre, where GEOTRANS may round instead of truncate."""
    ref = nga.toMGRS(lat, lon)
    epsg = (32600 if lat >= 0 else 32700) + int(ref[:-13])
    grid = Transformer.from_crs("EPSG:4326", f"EPSG:{epsg}", always_xy=True).transform(lon, lat)
    return any(abs(v - round(v)) < 0.001 for v in grid)


sweden = [p for p in sweden if not ambiguous(*p)]
world = [p for p in world if not ambiguous(*p)]
out = {"sweden": [], "world": []}
for lat, lon in sweden:
    e, n = sweref.transform(lon, lat)
    out["sweden"].append({"lat": lat, "lon": lon, "north": round(n, 4), "east": round(e, 4), "mgrs": nga.toMGRS(lat, lon)})
for lat, lon in world:
    out["world"].append({"lat": lat, "lon": lon, "mgrs": nga.toMGRS(lat, lon)})
pathlib.Path(__file__).parent.parent.joinpath("test/geo-fixtures.json").write_text(json.dumps(out, indent=0))
