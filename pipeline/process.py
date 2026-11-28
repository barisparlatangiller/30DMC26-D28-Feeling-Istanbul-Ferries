"""Day 28: Istanbul ferries -> docs/data/ferries.json (routes, piers, stats)."""
import json, sys, math
from shapely.geometry import LineString, MultiLineString, Point, shape
from shapely.ops import unary_union, linemerge
SRC = sys.argv[1]
G = json.load(open(SRC))
DIV = LineString([(29.14,41.26),(29.11,41.21),(29.085,41.18),(29.082,41.15),(29.085,41.125),(29.062,41.105),(29.058,41.085),(29.053,41.072),(29.045,41.06),(29.034,41.045),(29.008,41.03),(28.998,41.01),(28.99,40.99),(28.975,40.95),(28.97,40.91),(28.75,40.80),(28.3,40.72),(27.6,40.65),(26.9,40.5),(26.5,40.3)])
from shapely.geometry import Polygon
ASIA = Polygon(list(DIV.coords) + [(26.5,39.0),(31.5,39.0),(31.5,41.8),(29.14,41.8)])
def km(ls):
    c = list(ls.coords); s = 0
    for (a, b), (x, y) in zip(c, c[1:]):
        s += 6371 * math.hypot(math.radians(x - a) * math.cos(math.radians((b + y) / 2)), math.radians(y - b))
    return s
def side(p): return ASIA.contains(Point(p))
LAND = unary_union([shape(f["geometry"]) for f in json.load(open("/tmp/claude-0/districts.geojson"))["features"]])
routes, piers = [], []
for f in G["features"]:
    t = f["properties"]; g = f["geometry"]
    if g["type"] == "Point":
        piers.append({"n": (t.get("name") or t.get("name:tr") or "").replace("Kadiköy", "Kadıköy"), "c": [round(v, 5) for v in g["coordinates"]], "op": t.get("operator", "")}); continue
    if t.get("route") != "ferry": continue
    geom = shape(g)
    m = linemerge(geom) if geom.geom_type == "MultiLineString" else geom
    parts = list(m.geoms) if m.geom_type == "MultiLineString" else [m]
    L = sum(km(p) for p in parts)
    if L < 0.3: continue
    routes.append({"name": t.get("name") or t.get("ref") or "Ferry", "op": t.get("operator") or t.get("network") or "", "ref": t.get("ref", ""),
        "x": (lambda pts: any(ASIA.buffer(-0.002).contains(Point(q)) for q in pts) and any(not ASIA.buffer(0.002).contains(Point(q)) for q in pts))([c for p in parts for c in p.coords]), "km": round(L, 2), "veh": t.get("motor_vehicle") == "yes",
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
m = []
for p in sorted(piers, key=lambda p: (not p["n"], -len(p["r"]))):
    q = next((q for q in m if math.hypot((q["c"][0] - p["c"][0]) * 0.75, q["c"][1] - p["c"][1]) < 0.0028), None)
    if q: q["r"] = sorted(set(q["r"]) | set(p["r"])); q["n"] = q["n"] or p["n"]
    else: m.append(p)
piers = m
for i, p in enumerate(piers): p["i"] = i
for r in routes:
    if "Kız Kulesi" in r["name"]: r["x"] = False
xr = [r for r in uniq if r["x"]]
short = min(xr, key=lambda r: r["km"])
longest = max(xr, key=lambda r: r["km"]) if xr else None
S = {"routes": len(uniq), "routes_all": len(routes), "cross": len(xr), "km": round(sum(r["km"] for r in uniq)), "km_cross": round(sum(r["km"] for r in xr)),
     "piers": len(piers), "piers_eu": sum(1 for p in piers if not p["asia"]), "piers_as": sum(1 for p in piers if p["asia"]),
     "longest": {"name": longest["name"], "km": longest["km"]} if longest else None, "short": {"name": short["name"], "km": short["km"]}, "osm": G.get("osm_timestamp")}
json.dump({"routes": routes, "piers": piers, "stats": S, "div": [list(c) for c in DIV.coords]}, open("docs/data/ferries.json", "w"), ensure_ascii=False, separators=(",", ":"))
land = LAND.simplify(0.0004)
json.dump({"type": "Feature", "properties": {}, "geometry": json.loads(json.dumps(land.__geo_interface__))}, open("docs/data/land.json", "w"), separators=(",", ":"))
print(json.dumps(S, ensure_ascii=False)); print("unnamed piers", sum(1 for p in piers if not p["n"]))
