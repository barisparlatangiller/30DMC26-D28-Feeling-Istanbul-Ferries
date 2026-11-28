"""Day 28: Istanbul ferries -> docs/data/ferries.json (routes, piers, stats)."""
import json, sys, math
from shapely.geometry import LineString, MultiLineString, Point, shape
from shapely.ops import unary_union, linemerge
SRC = sys.argv[1]
G = json.load(open(SRC))
DIV = LineString([(29.14,41.26),(29.10,41.20),(29.075,41.17),(29.06,41.12),(29.045,41.09),(29.03,41.06),(29.02,41.04),(29.008,41.02),(28.995,41.0),(28.985,40.97),(28.97,40.90),(28.95,40.70)])
def km(ls):
    c = list(ls.coords); s = 0
    for (a, b), (x, y) in zip(c, c[1:]):
        s += 6371 * math.hypot(math.radians(x - a) * math.cos(math.radians((b + y) / 2)), math.radians(y - b))
    return s
def side(p): # >0 Asia
    pt = Point(p); d = DIV.project(pt); q = DIV.interpolate(d); q2 = DIV.interpolate(min(DIV.length, d + 1e-3)); q1 = DIV.interpolate(max(0, d - 1e-3))
    return (q2.x - q1.x) * (pt.y - q1.y) - (q2.y - q1.y) * (pt.x - q1.x) < 0
LAND = unary_union([shape(f["geometry"]) for f in json.load(open("/tmp/claude-0/districts.geojson"))["features"]])
routes, piers = [], []
for f in G["features"]:
    t = f["properties"]; g = f["geometry"]
    if g["type"] == "Point":
        piers.append({"n": t.get("name") or t.get("name:tr") or "", "c": [round(v, 5) for v in g["coordinates"]], "op": t.get("operator", "")}); continue
    if t.get("route") != "ferry": continue
    geom = shape(g)
    m = linemerge(geom) if geom.geom_type == "MultiLineString" else geom
    parts = list(m.geoms) if m.geom_type == "MultiLineString" else [m]
    L = sum(km(p) for p in parts)
    if L < 0.3: continue
    routes.append({"name": t.get("name") or t.get("ref") or "Ferry", "op": t.get("operator") or t.get("network") or "", "ref": t.get("ref", ""),
        "x": bool(geom.intersects(DIV)), "km": round(L, 2), "veh": t.get("motor_vehicle") == "yes",
        "g": [[[round(x, 5), round(y, 5)] for x, y in p.coords] for p in parts]})
# dedupe opposite directions: same rounded endpoints set and similar length
seen = {}; uniq = []
for r in sorted(routes, key=lambda r: -r["km"]):
    a, b = r["g"][0][0], r["g"][-1][-1]
    k = tuple(sorted([(round(a[0], 2), round(a[1], 2)), (round(b[0], 2), round(b[1], 2))])) + (round(r["km"]),)
    if k in seen: r["dup"] = 1
    else: seen[k] = 1; uniq.append(r)
# piers: snap to routes, side, which routes serve
for p in piers:
    pt = Point(p["c"]); p["asia"] = side(p["c"])
    p["r"] = [i for i, r in enumerate(routes) if min(LineString(s).distance(pt) for s in r["g"] if len(s) > 1) < 0.0025]
piers = [p for p in piers if p["r"]]
for i, p in enumerate(piers): p["i"] = i
xr = [r for r in uniq if r["x"]]
longest = max(xr, key=lambda r: r["km"]) if xr else None
S = {"routes": len(uniq), "routes_all": len(routes), "cross": len(xr), "km": round(sum(r["km"] for r in uniq)), "km_cross": round(sum(r["km"] for r in xr)),
     "piers": len(piers), "piers_eu": sum(1 for p in piers if not p["asia"]), "piers_as": sum(1 for p in piers if p["asia"]),
     "longest": {"name": longest["name"], "km": longest["km"]} if longest else None, "osm": G.get("osm_timestamp")}
json.dump({"routes": routes, "piers": piers, "stats": S, "div": [list(c) for c in DIV.coords]}, open("docs/data/ferries.json", "w"), ensure_ascii=False, separators=(",", ":"))
land = LAND.simplify(0.0004)
json.dump({"type": "Feature", "properties": {}, "geometry": json.loads(json.dumps(land.__geo_interface__))}, open("docs/data/land.json", "w"), separators=(",", ":"))
print(json.dumps(S, ensure_ascii=False)); print("unnamed piers", sum(1 for p in piers if not p["n"]))
