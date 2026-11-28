(async () => {
  const D = await (await fetch("data/ferries.json")).json(), LAND = await (await fetch("data/land.json")).json();
  const S = D.stats, R = D.routes, P = D.piers;
  const fmt = n => Math.round(n).toLocaleString("en-US");
  document.getElementById("kp").innerHTML = `<div><b>${S.routes}</b><span>ferry lines in OpenStreetMap</span></div><div><b>${S.cross}</b><span>of them cross between Europe and Asia</span></div>
    <div><b>${S.piers_eu} · ${S.piers_as}</b><span>piers in Europe · in Asia</span></div><div><b>${S.short.km.toFixed(1)} km</b><span>the shortest crossing: ${S.short.name.replace(" - ", " → ")}</span></div>`;
  const prot = new pmtiles.Protocol(); maplibregl.addProtocol("pmtiles", prot.tile);
  const FILM = /film=1/.test(location.search);
  const map = new maplibregl.Map({ container: "map", bounds: [[28.85, 40.85], [29.15, 41.2]], fitBoundsOptions: { padding: 30 }, pitch: 52, bearing: -18, maxPitch: 75, antialias: true, attributionControl: { compact: true, customAttribution: "© OpenStreetMap contributors" },
    style: { version: 8, glyphs: "https://protomaps.github.io/basemaps-assets/fonts/{fontstack}/{range}.pbf", sources: {}, layers: [{ id: "sea", type: "background", paint: { "background-color": "#0b1016" } }] } });
  window.APP = { map, D };
  const rf = R.map((r, i) => ({ type: "Feature", id: i, properties: { i, x: r.x ? 1 : 0, name: r.name }, geometry: { type: "MultiLineString", coordinates: r.g } }));
  const pf = P.map(p => ({ type: "Feature", id: p.i, properties: { i: p.i, n: p.n, a: p.asia ? 1 : 0, k: p.r.length }, geometry: { type: "Point", coordinates: p.c } }));
  // boats
  const paths = [];
  R.forEach((r, i) => { if (r.dup) return; r.g.forEach(s => { if (s.length < 2) return; const cum = [0]; for (let k = 1; k < s.length; k++) { const dx = (s[k][0] - s[k - 1][0]) * Math.cos(0.716), dy = s[k][1] - s[k - 1][1]; cum.push(cum[k - 1] + Math.hypot(dx, dy)); }
    const L = cum[cum.length - 1]; if (L < 0.004) return; const n = Math.max(1, Math.round(L / 0.05)); for (let j = 0; j < n; j++) paths.push({ s, cum, L, off: (j / n + i * 0.137) % 1, x: r.x, i }); }); });
  const at = (p, u) => { const d = u * p.L; let k = 1; while (k < p.cum.length - 1 && p.cum[k] < d) k++; const t = (d - p.cum[k - 1]) / ((p.cum[k] - p.cum[k - 1]) || 1); return [p.s[k - 1][0] + (p.s[k][0] - p.s[k - 1][0]) * t, p.s[k - 1][1] + (p.s[k][1] - p.s[k - 1][1]) * t]; };
  let sel = null;
  const boats = t => ({ type: "FeatureCollection", features: paths.map(p => { const u = ((t * 0.018 / Math.max(0.3, p.L * 20)) + p.off) % 1; const pp = (u < .5 ? u * 2 : 2 - u * 2); return { type: "Feature", properties: { x: p.x ? 1 : 0, on: sel === null || P[sel].r.includes(p.i) ? 1 : 0 }, geometry: { type: "Point", coordinates: at(p, pp) } }; }) });
  map.on("load", () => {
    map.addSource("land", { type: "geojson", data: LAND });
    map.addLayer({ id: "land", type: "fill", source: "land", paint: { "fill-color": "#19212b" } });
    map.addLayer({ id: "coast", type: "line", source: "land", paint: { "line-color": "#2b3542", "line-width": 0.8 } });
    map.addSource("p", { type: "geojson", data: { type: "FeatureCollection", features: pf } });
    map.addLayer({ id: "pglow", type: "circle", source: "p", paint: { "circle-radius": ["interpolate", ["exponential", 2], ["zoom"], 10, 18, 14, 140, 16, 420], "circle-color": "#f2b84b", "circle-blur": 1, "circle-opacity": ["interpolate", ["linear"], ["zoom"], 10, 0.14, 14, 0.2] } });
    map.addSource("b", { type: "vector", url: "pmtiles://" + new URL("data/buildings.pmtiles", location.href).href });
    map.addLayer({ id: "b3", type: "fill-extrusion", source: "b", "source-layer": "b", minzoom: 12,
      paint: { "fill-extrusion-color": "#262f3a", "fill-extrusion-height": ["coalesce", ["get", "h"], 9], "fill-extrusion-opacity": ["interpolate", ["linear"], ["zoom"], 12, 0, 13, 0.85] } });
    map.addSource("r", { type: "geojson", data: { type: "FeatureCollection", features: rf } });
    map.addLayer({ id: "rs", type: "line", source: "r", filter: ["==", ["get", "x"], 0], layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": "#6f7f92", "line-width": 1.6, "line-opacity": ["case", ["boolean", ["feature-state", "dim"], false], 0.12, 0.75], "line-dasharray": [2, 1.5] } });
    map.addLayer({ id: "rglow", type: "line", source: "r", filter: ["==", ["get", "x"], 1], layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": "#f2b84b", "line-width": ["interpolate", ["linear"], ["zoom"], 10, 6, 14, 14], "line-blur": 6, "line-opacity": ["case", ["boolean", ["feature-state", "dim"], false], 0.03, ["boolean", ["feature-state", "hi"], false], 0.6, 0.28] } });
    map.addLayer({ id: "rx", type: "line", source: "r", filter: ["==", ["get", "x"], 1], layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": "#f6c867", "line-width": ["interpolate", ["linear"], ["zoom"], 10, 1.6, 14, 3.2], "line-opacity": ["case", ["boolean", ["feature-state", "dim"], false], 0.15, 1] } });
    map.addSource("boats", { type: "geojson", data: boats(0) });
    map.addLayer({ id: "bglow", type: "circle", source: "boats", paint: { "circle-radius": ["interpolate", ["linear"], ["zoom"], 10, 6, 14, 14], "circle-color": "#f2b84b", "circle-blur": 1, "circle-opacity": ["case", ["==", ["get", "on"], 1], 0.55, 0.05] } });
    map.addLayer({ id: "bdot", type: "circle", source: "boats", paint: { "circle-radius": ["interpolate", ["linear"], ["zoom"], 10, 2.2, 14, 4.5], "circle-color": "#fff6dc", "circle-opacity": ["case", ["==", ["get", "on"], 1], 1, 0.15] } });
    map.addLayer({ id: "pc", type: "circle", source: "p", paint: { "circle-radius": ["interpolate", ["linear"], ["zoom"], 10, 3.5, 14, 7], "circle-color": "#0b1016", "circle-stroke-color": ["case", ["boolean", ["feature-state", "sel"], false], "#ffffff", ["boolean", ["feature-state", "hi"], false], "#f6c867", "#c9a25a"], "circle-stroke-width": ["case", ["boolean", ["feature-state", "sel"], false], 3, 2] } });
    map.addLayer({ id: "pl", type: "symbol", source: "p", minzoom: 11.6, layout: { "text-field": ["get", "n"], "text-size": 12, "text-offset": [0, 1.1], "text-anchor": "top", "text-font": ["Noto Sans Regular"] }, paint: { "text-color": "#d9d2c3", "text-halo-color": "#0b1016", "text-halo-width": 1.4 } });
    const tick = () => { if (!window.__manual) { map.getSource("boats").setData(boats(performance.now() / 1000)); requestAnimationFrame(tick); } }; tick();
    window.APP.setT = t => map.getSource("boats").setData(boats(t));
    window.APP.select = i => { if (sel !== null) { map.setFeatureState({ source: "p", id: sel }, { sel: false }); P[sel].reach?.forEach(j => map.setFeatureState({ source: "p", id: j }, { hi: false })); }
      sel = i; R.forEach((r, k) => map.setFeatureState({ source: "r", id: k }, { dim: i !== null && !P[i].r.includes(k), hi: i !== null && P[i].r.includes(k) }));
      const card = document.getElementById("card");
      if (i === null) { card.innerHTML = ""; return; }
      const p = P[i]; map.setFeatureState({ source: "p", id: i }, { sel: true });
      const reach = P.filter(q => q.i !== i && q.r.some(k => p.r.includes(k))); p.reach = reach.map(q => q.i); p.reach.forEach(j => map.setFeatureState({ source: "p", id: j }, { hi: true }));
      const other = reach.filter(q => q.asia !== p.asia);
      const lines = [...new Set(p.r.filter(k => !R[k].dup).map(k => R[k].name))];
      card.innerHTML = `<div class="c"><div class="k">${p.asia ? "Asia" : "Europe"} · pier</div><h3>${p.n || "Unnamed pier"}</h3>
        <ul><li><b>${lines.length}</b> line${lines.length === 1 ? "" : "s"} call here</li><li><b>${other.length}</b> pier${other.length === 1 ? "" : "s"} on the ${p.asia ? "European" : "Asian"} side, directly across the water${other.length ? ": " + other.map(q => q.n || "unnamed").slice(0, 6).join(", ") : ""}</li></ul></div>`; };
    map.on("click", e => { const f = map.queryRenderedFeatures([[e.point.x - 6, e.point.y - 6], [e.point.x + 6, e.point.y + 6]], { layers: ["pc"] })[0]; APP.select(f ? f.properties.i : null); });
    map.on("mouseenter", "pc", () => map.getCanvas().style.cursor = "pointer"); map.on("mouseleave", "pc", () => map.getCanvas().style.cursor = "");
    window.__ready = true;
  });
})();
