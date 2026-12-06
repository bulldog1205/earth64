# Vegetation: trees, plants, forests, ground dressing

Code: `web/js/n64/vegetation.js` (the tree builders, LOD tiers, impostors), `species.js` (species looks + which grow
where; notes in `docs/knowledge/regions/vegetation_species.md`), `leafatlas.js` (all vegetation textures, drawn
procedurally), `forest.js` (the canopy blanket over closed forest), `dressing.js` (grass, flowers, weeds, ferns,
reeds, tropical leaves, agaves; boulders). Level glue: `level.js` (trees / forest / dressing sections).

Tools: `node tools/treegallery.mjs [--scene DIR] [--all | --species a,b] out.png` (software render of every species:
close, 35 m, and its far impostor, next to a Mario-sized marker; no ROM needed) and
`python3 tests/world/tree_shots.py ROM out/world/<id>/trees.json OUT [--n 12] [--far]` (in-game close-ups, one per
species first; the world suite's gen step writes `trees.json`, each tree with the most open view direction).

## The look (2026-11-30 rewrite)

The old trees were 3-4 jittered icosahedra with a tiled leaf texture: from the street they read as dark faceted blobs
("boxy green cubes", Mumbai). The new ones are built the N64 way:

- **One leaf atlas** (64 x 64 CI4, a transparent index): broad-leaf clump, fine-leaf spray, conifer bough, pinnate
  palm frond, fan-palm leaf, hanging strands, and a full-height bark column (furrowed | smooth with lenticels) that
  can wrap in t. Drawn at 4x and box-filtered down: soft leaf shapes, no 1-texel lines (they speckle in game).
  Near-neutral intensities with a slight hue ramp (dark gaps blue-green, lit leaves yellow-green): the vertex colour
  carries species, photo and light. Every tree of a chunk costs one texture load per layer.
- **Crowns = dark opaque core + cut-out leaf cards.** The core is a jittered icosahedron (an octahedron in the mid
  tier) with a tileable canopy texture (`vg_canopy`, wraps, ~2.5 m a repeat, skew planar mapping: shared vertices).
  Around it 7-28 alpha cards (two-sided) on a Fibonacci sphere at 0.8 of the radius, random yaw, upper ones tilted up,
  each ~0.9 of the crown radius: a broken, fluffy silhouette. Per vertex light from the *crown's* outward normal
  (sun side bright, underside dark) and AO by height and depth.
- **Wood you can see:** tapered 4/6-sided trunks with root flare and a bend, 3-sided limbs forked into the crown
  (vase species fork low), twin olive trunks, banyan prop roots, palm trunks that lean and curve (coconut).
  Even side counts: the bark strip mirrors from side to side, so rings share vertices and show no seam.
- **Forms:** dome (most broadleaves; params: clear trunk, crown width / height, flat bottom, egg, vase, lumps, tiers,
  droop strands, blossom share), cone (spruce, fir, larch, arolla: tiers of drooping radial bough cards round 6-sided
  cone cores), pine (Scots / umbrella / Japanese black: bare trunk, needle clumps on limbs), column (cypress, poplar),
  palm (coconut, royal, date, Canary, fan with a dead-leaf skirt), banyan, plants (banana, bamboo, saguaro, agave,
  prickly pear, flowering shrubs).
- **Per tree:** size from the photo's crown radius and the species' proportions (OSM `height` wins), colour = species
  colour leaned 30 % to the photo's hue at the tree and 15 % to the place's mean vegetation hue, +-7 % hue and
  +-9 % brightness per tree, random lean.

## LOD tiers (level.js)

| tier | chunks | drawn | what |
|---|---|---|---|
| near | `t_`, `ta_` | to `treeNearLod` 6 (1536 units, ~15 m) | full model |
| mid | `t_m…`, `ta_m…` | 6 .. `treeLod` 12 (~30 m) | one lump, ~6 cards, no limbs, 4-sided trunk, octahedron core |
| far | `tf_`, `tfa_` | beyond 12 | crossed quads with an impostor texture; wide flat crowns also get a horizontal cap |

Impostors are **rendered at generation time from the species' own near model** (`rasterImpostor` in leafatlas.js:
orthographic, 3x supersampled, alpha >= ~40 % coverage, colours dilated into the empty texels) from a 3/4 sun-lit
side, 32 x 64 RGBA16 (64 x 32 for wide crowns). So near and far are the same tree: same atlas, colours, light. At most
3 impostor textures per level (each is a load per far chunk); later species borrow the nearest one of the same form
and keep their own colour through the vertex colour.

The mid tier uses the same chunk kinds (`t` / `ta`: blob.js CHUNK_KINDS unchanged); level.js sets its lodNear.

## Forest blanket (forest.js)

Closed forest (photo + ESA / OSM land cover) is one solid canopy heightfield (Mario runs across the treetops). Added:
leaf cards along the rim (the blanket's edge reads as the edge trees' crowns, not a green wall) and crossed card tufts
on the canopy top every few cells (a broken skyline), both in `ta_f…` chunks with the shared atlas; the blanket's
texture mapping is skewed (x + 0.45 z, z - 0.9 y) so the steep rim gets leaves instead of vertical streaks.

## Ground dressing (dressing.js)

One 64 x 32 RGBA16 plant atlas per level painted in the place's colours (`plantAtlas`): grass tuft, grass with
wildflowers (colours per biome: white / yellow / purple / pink in temperate meadows, red poppies in the
Mediterranean, red / orange in the tropics), weeds or ferns (temperate / boreal / rainforest floors), and the
climate's special (reeds and dry grass; big tropical leaves; agave rosettes in American deserts). Placement is a
2.2 m jittered grid over the ground materials modulated by a smooth noise (drifts, not an even sprinkle), with a few
small weeds in pavement cracks. 2 crossed cards per tuft, 3 for the big plants.

## Costs and measurements

(ares RSP ms, `tests/world/ares_prof.py`; static `tests/world/cam_cost.mjs --table --ms`)

- Triangles per tree, near: ~80-200 for the canonical sizes (gallery), ~110 on average in Hallstatt (320 trees:
  34.6k near, 9.5k mid, 1.3k far); the old trees ~77 near + 4 far.
- Hallstatt (the tightest place): master roof 32.65 / overview 29.2 ms; with the first version (no mid tier, caps on
  every far tree, 4 impostor textures) roof 35.3 / 27.5 fps. Mid tier + caps only on wide flat crowns + 3 impostor
  textures + 3-sided limbs: roof 32.8 ms (29.8 fps), overview 30.9, street1 31.8.
- Final run (20 places, ares street0 + overview + the model's near-budget cameras, RSP ms): every place 29.4-30.3 fps;
  RSP within +-0.5 ms of master except Hallstatt overview 29.2 -> 30.9 (a hillside camera inside near trees),
  Kyoto street0 21.8 -> 23.6, Rocinha street0 23.2 -> 24.1 (all under the 31 ms budget). Hallstatt roof 32.9 ms
  (29.4 / 29.9 fps in two runs; master 32.6 / 30.0) is the one at the edge. Play tests (ground, roof, wall, kick,
  border, car, star) identical to master on all 20.
- Shrubs and the undergrowth / tufts: `dt` ~0.7 ms in a camera standing in a meadow; 0 in street views.
- What the costs are made of (Hallstatt roof, cam_cost): far impostors ~1.1 ms (244 tris, 30 loads), near + mid
  ~1.3 ms. Loads matter: each far chunk loads one texture per impostor species in it.

## 2026-11-30

- **Blossoms** are real flower clusters now: a 32 x 32 CI4 texture of five-petalled florets in panicles with gaps
  (`bloomTexture`, a neutral ramp: the vertex colour is the flower colour), as extra smaller cards just outside the
  leaf cards (`b` material, one more load only in chunks with flowering species). Gulmohar, jacaranda, rowan,
  orange tree, oleander, bougainvillea; cherry stays neutral green (the bloom is a two-week April event).
- **Caps** for wide flat crowns (rain tree, acacia, umbrella pine, banyan) sample a *rendered top view*: their
  impostor is 32 x 64 with the side view in the top half and the crown from straight above in the bottom half (the
  old cap stretched the side view: a smudge in foggy overviews). Coconut impostors are rendered with 1.4x the fronds,
  2.2x wider: they no longer thin out.
- **Far cutoff by size**: far impostor chunks of trees under 10 m end at 30 x 256 units (77 m), the others at 48
  (123 m): deep in the fog. The forest's rim / top cards end at 12 x 256 (30 m, like the mid trees), the far forest
  canopy has an eighth of the near one's triangles. Hallstatt roof (ares) master 33.0 -> 31.4 ms, 29.5 -> 30.1 fps.
- **One chunk per tier**: every tree part is in the alpha layer (see perf.md: each chunk costs ~5 us of CPU a frame);
  cone, pine-clump and column cores moved from the atlas' needle region to the tileable canopy textures (`vg_canopyn`)
  so they stay solid under the alpha compare.
- **Forest blanket** vertices shared (smooth node normals, one uv origin per 4 x 4 cells, a triangle of its own where a cliff spans more than s10.5 holds): it had 3 vertices per
  triangle (1211 vertices for 378 triangles in Hallstatt's overview).
- **Hedges** (`hedges.js`): OSM `barrier=hedge` (queried with the single trees: `treeQuery`, `osm.js`), clipped to
  the area: bevelled leafy walls 0.5-1.8 m (canopy texture planar along the hedge), two leaf cards per 3 m piece on
  the crest, solid (walls + top floor). Left out in buildings, on carriageways / kerbs / water and by the spawn and car
  spots. Kyoto 16 hedges (1830 triangles), Reykjavik 4.
- **Flower beds** (`landuse=flowerbed`): soil ground (ground.js LC_MAT) and knee-high flowering tufts on a 0.8 m grid.
- **Climbers** (`wallplants.js`): ivy (Europe, the British Isles, North America, Russia; temperate / boreal) or
  bougainvillea (Mediterranean, MENA, South / South-East Asia, Latin America, Africa, Australia; warm) as leaf-card
  patches flat on walls, bougainvillea with florets. Only on wall stretches with no sign board within 1.4 m and no
  prop kit wall item within 1.8 m (signs.js `plan.placed`, propkit `plan.items` with `wall` / `roof` / `span`), facing
  a yard or garden, or (bougainvillea) a pavement in front of a low wall (<= 5 m: compound / garden walls, sheds)
  with no sign within 6 m: never on a shop front (a shuttered ground floor with no sign got one in Mumbai before). <= 40 per level.
- Window boxes are the facades' own (buildings / facade textures already paint flower boxes, e.g. Zermatt); balcony
  plants and potted plants are the prop kit's (`pots`).
- **Scenes and altitude**: `tests/world/fetch.sh` now passes `--tree-wait 60000` (the single-tree / hedge query is
  waited for: repeatable scenes); without it a changed query that missed the 1.5 s grace dropped every OSM tree of
  a refetched scene (Bergen 65 -> 0). Refetched with altitude: Zermatt 1603 m (alpine), Mexico City 2235, Nairobi
  1692, Grand Canyon 1952 (ponderosa / juniper uplands), Hallstatt 507, Bergen, Rocinha, Longyearbyen, Reykjavik,
  Cape Town, Kyoto, Lima, Amsterdam, Iowa, Phoenix, Moscow; names, POIs and addresses kept.
- Small fix: trees and hedges stand on the lower of the terrain model and the drawn mesh (a shrub floated on a
  simplified slope in Reykjavik).

## Gotchas

- **Atlas gutters.** A card mapped right up to its region's edge samples the neighbour region under bilinear
  filtering: a fine-leaf card next to the bark column drew thin opaque lines along every edge-on card ("whiskers" in
  the sky round Moscow's birches). Every leaf region has a transparent 1-texel rim and cards map 1 texel inside.
- Impostor quads must keep s / t inside the texture (0.5 .. w - 0.5): `t = 64` on a clamped 64-texel texture is a
  validator warning (the synthetic level test fails on warnings).
- The scene's altitude (`meta.elevation.base`) is missing in scenes fetched before 2026-11-28: such scenes see every
  mountain town at sea level (Zermatt was "temperate" with lindens). Refetch (`tools/fetch_scene.mjs`) to get it.
- Town vs wild needs buildings near the tree, not the place's building count: Hallstatt's slopes are forest, its
  lake front town.
- Thin features in a cut-out texture vanish below 50 % coverage when filtered down: draw leaflets >= 1.2 texels wide.
