# Where the continents meet · Kavuşmanın Coğrafyası

**#30DayMapChallenge 2026 · Day 28 · Feeling · İstanbul**
Live: https://barisparlatangiller.github.io/30dmc26-d28-feeling-istanbul-ferries/

İstanbul's ferry network from OpenStreetMap (route=ferry, ferry piers), drawn in gold over a dark 3D city. Lines that connect Europe and Asia glow; ferries are animated along the lines (not live positions). Click a pier to see every line that calls there and the piers it reaches on the other continent.

* Data: © OpenStreetMap contributors (ODbL), Overpass download (`pipeline/fetch_ferries.py`); buildings from OSM via Day 18.
* Europe/Asia: a hand-drawn line along the Bosphorus axis and across the Sea of Marmara. A line "crosses" when it has stops on both sides. Piers within ~300 m are merged.
* `python3 pipeline/process.py ferries_istanbul.geojson` → `docs/data/ferries.json`; `film/film.mjs` renders the 18 s video.

Map by Barış Parlatangiller.
