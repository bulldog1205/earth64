# Landmark research scripts

Run in a scratch copy of this folder (they write `wd_raw.json`, `pv.json`, `osm/`, `rel/`, `auto.json` next to themselves).

1. `cand.tsv`: id, English Wikipedia title, provisional tier.
2. `python3 wd.py`: titles -> Wikidata ids (via enwiki pageprops, redirects followed) -> claims, labels, sitelinks (`wd_raw.json`).
3. `python3 pv.py`: 2025 English Wikipedia page views per article (`pv.json`); back off on HTTP 429.
4. `python3 osm.py [id ...]`: one Overpass query per landmark, 3 s apart: elements tagged `wikidata=<qid>` in a small bbox
   (`out tags geom`) plus `building:part` ways within 250 m. Relations come back without members with `out tags`:
   fetch them again with `relation(id:...); out geom;` into `rel/` (10 ids per query).
5. `python3 analyze.py`: merges everything into `auto.json` (minimum-area rectangle of each outline: long side, short side,
   long-axis bearing).

The curated text (dimensions, colours, features, LOD plans) was written per landmark on top of `auto.json`;
`../landmarks.json` is the result.
