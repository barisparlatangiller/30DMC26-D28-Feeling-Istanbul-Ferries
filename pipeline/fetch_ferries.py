#!/usr/bin/env python3
"""Day 28: download Istanbul ferry routes + piers from OpenStreetMap (Overpass). stdlib only.
Run:  python3 fetch_ferries.py   -> ferries_istanbul.geojson (next to this script)"""
import json, os, urllib.request, urllib.parse
BB = "40.78,28.55,41.28,29.45"
Q = f"""[out:json][timeout:120];
( relation["route"="ferry"]({BB}); way["route"="ferry"]({BB}); )->.r;
( node["amenity"="ferry_terminal"]({BB}); node["public_transport"]["ferry"="yes"]({BB}); way["amenity"="ferry_terminal"]({BB}); )->.p;
.r out geom tags; .p out center tags;"""
URLS = ["https://overpass-api.de/api/interpreter", "https://overpass.kumi.systems/api/interpreter", "https://maps.mail.ru/osm/tools/overpass/api/interpreter"]
data = None
for u in URLS:
    try:
        print("asking", u)
        req = urllib.request.Request(u, data=urllib.parse.urlencode({"data": Q}).encode(), headers={"User-Agent": "30DayMapChallenge-Day28"})
        data = json.load(urllib.request.urlopen(req, timeout=180)); break
    except Exception as e: print("  failed:", e)
if not data: raise SystemExit("All Overpass servers failed, try again in a minute.")
F = []
for e in data["elements"]:
    t = e.get("tags", {})
    if e["type"] == "relation":
        lines = [[[p["lon"], p["lat"]] for p in m["geometry"]] for m in e.get("members", []) if m["type"] == "way" and m.get("geometry")]
        if lines: F.append({"type": "Feature", "properties": {"osm": f"r{e['id']}", **t}, "geometry": {"type": "MultiLineString", "coordinates": lines}})
    elif e["type"] == "way" and t.get("route") == "ferry" and e.get("geometry"):
        F.append({"type": "Feature", "properties": {"osm": f"w{e['id']}", **t}, "geometry": {"type": "LineString", "coordinates": [[p["lon"], p["lat"]] for p in e["geometry"]]}})
    else:
        c = (e.get("lon"), e.get("lat")) if e["type"] == "node" else (e.get("center", {}).get("lon"), e.get("center", {}).get("lat"))
        if c[0]: F.append({"type": "Feature", "properties": {"osm": f"{e['type'][0]}{e['id']}", "pier": 1, **t}, "geometry": {"type": "Point", "coordinates": list(c)}})
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "ferries_istanbul.geojson")
json.dump({"type": "FeatureCollection", "osm_timestamp": data.get("osm3s", {}).get("timestamp_osm_base"), "features": F}, open(out, "w"), ensure_ascii=False)
print("done:", sum(1 for f in F if "pier" not in f["properties"]), "routes,", sum(1 for f in F if "pier" in f["properties"]), "piers ->", out)
