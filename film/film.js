(() => {
  document.body.classList.add("film"); window.__manual = true; if (APP.map.getLayer("pl")) APP.map.removeLayer("pl");
  const map = APP.map, D = APP.D, S = D.stats, P = D.piers, R = D.routes; map.resize();
  const cl = (x, a, b) => Math.max(0, Math.min(1, (x - a) / (b - a))), ease = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  const named = P.filter(p => p.n && p.asia).sort((a, b) => b.r.length - a.r.length);
  const pier = named.find(p => p.n === "Kadıköy") || named[0] || P.filter(p => p.asia).sort((a, b) => b.r.length - a.r.length)[0];
  const other = P.filter(q => q.i !== pier.i && q.asia !== pier.asia && q.r.some(k => pier.r.includes(k)));
  const fo = document.createElement("div"); fo.id = "fo"; document.body.appendChild(fo);
  fo.innerHTML = `<div class="top"><div class="eb">#30DayMapChallenge · Day 28 · Feeling · İstanbul</div><h1>Where the <em>continents</em> meet</h1><div class="tr">Kavuşmanın Coğrafyası</div></div>
   <div class="cap" id="c1"><div class="k">Europe ⇄ Asia</div><b class="n">${S.cross}</b><span>of İstanbul's ${S.routes} ferry lines cross from one continent to the other</span></div>
   <div class="cap" id="c2"><div class="k">${pier.n} · Asia</div><b class="n">${other.length}</b><span>piers in Europe, one ferry ride away</span></div>
   <div class="out" id="out"><h2>Every day the city <em>meets itself</em> on the water.</h2><p>${S.cross} lines, ${S.piers_eu} piers in Europe, ${S.piers_as} in Asia. The shortest crossing: ${S.short.km.toFixed(1)} km. Click any pier: link in the post.</p></div>
   <div class="ft">Data: © OpenStreetMap contributors (ODbL) · route=ferry · buildings OSM · ferries animated along the lines, not live positions · Barış Parlatangiller</div>`;
  const W = map.cameraForBounds([[28.86, 40.86], [29.16, 41.2]], { padding: { top: 330, bottom: 300, left: 40, right: 40 } });
  const C0 = { c: [W.center.lng, W.center.lat], z: W.zoom, p: 20, b: 0 };
  const C1 = { c: [29.0, 41.022], z: 13.2, p: 60, b: -28 };
  const C2 = { c: [pier.c[0] - 0.012, pier.c[1] + 0.004], z: 13.0, p: 55, b: -40 };
  const C3 = { c: [C0.c[0], C0.c[1] + 0.03], z: C0.z - 0.25, p: 35, b: 12 };
  const K = [[0, C0], [3.6, { ...C0, b: 4 }], [5.2, C1], [8.6, { ...C1, b: -18 }], [9.6, C2], [13.2, { ...C2, b: -30 }], [14.6, C3], [18, { ...C3, b: 20 }]];
  const L = (a, b, k) => ({ c: [a.c[0] + (b.c[0] - a.c[0]) * k, a.c[1] + (b.c[1] - a.c[1]) * k], z: a.z + (b.z - a.z) * k, p: a.p + (b.p - a.p) * k, b: a.b + (b.b - a.b) * k });
  const cam = t => { for (let i = 0; i < K.length - 1; i++) if (t <= K[i + 1][0]) return L(K[i][1], K[i + 1][1], ease(cl(t, K[i][0], K[i + 1][0]))); return K[K.length - 1][1]; };
  let last = null;
  window.FILM = t => { window.__idle = false;
    const s = t >= 9.8 && t < 13.6 ? pier.i : null; if (s !== last) { APP.select(s); last = s; }
    APP.setT(t * 2.2);
    const c = cam(t); map.jumpTo({ center: c.c, zoom: c.z, pitch: c.p, bearing: c.b });
    const f = (a, b, c2, d) => cl(t, a, b) * (1 - cl(t, c2, d));
    const set = (id, k) => { const e = document.getElementById(id); e.style.opacity = k; e.style.transform = `translateY(${(1 - k) * 20}px)`; };
    set("c1", f(5.4, 6.0, 8.6, 9.0)); set("c2", f(10.2, 10.8, 13.2, 13.6)); set("out", cl(t, 14.8, 15.6));
    map.once("idle", () => { window.__idle = true; }); map.triggerRepaint(); };
})();
