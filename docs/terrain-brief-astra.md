# Brief for Astra: modular terrain and props pack

For *Holy Land covert ops*: a turn-based isometric tactics game set at night in Mandate Palestine, 1945 to 1948. You made our character pack (*Holy Land Regional Factions* and *Holy Land Civilians*). This pack does the same for the maps: ground, walls, roofs and props, in the same format.

Please read the whole brief before starting. **Section 1 has hard rules.** If a piece breaks one of them, the game can't use it.

---

## 1. Hard rules

1. **Modular, one piece per map tile.** The game builds every map at random from small blocks of tiles, so we can't use painted scenes. Each piece covers exactly one tile, or a stated block of tiles for the few large pieces in 3.6. Any piece must be able to sit next to any other.
2. **Ground tiles tile seamlessly** in every direction and in any order, with no visible repeat, seams or edges. Give 4 or more variants of each ground type so the game can mix them.
3. **Four camera sides.** Players can rotate the camera in 90° steps. Render every piece from all four sides (camera turned 0°, 90°, 180° and 270° around the tile's vertical axis), in that order. For pieces that look the same from every side, render them anyway.
4. **The same camera as the characters.** Use exactly the orthographic camera of the character sprite sheets: the same tilt and the same 2:1 isometric projection. A tile's top surface is a diamond twice as wide as it is tall.
5. **Neutral, even light.** Don't bake in night, moonlight, lamps, coloured light or cast shadows. The game lights everything itself: it darkens the scene, adds lamp pools and the searchlight, and that light is a game mechanic. Deliver plain albedo under soft, even ambient light, with gentle ambient occlusion in the corners. It's the same as the character sheets, which the game also tints.
6. **No people, animals, text, signs, flags, logos or insignia** on any piece.
7. **Transparent background (PNG with alpha),** with clean edges and no halo.

## 2. Size and layout

The game draws a character sprite frame (64×96 px) at the size where one map tile's diamond is 50 px wide. The terrain should be **rendered at twice that and a bit** so it stays sharp on big screens:

| Measure | Pixels |
|---|---|
| Ground tile diamond | **128 × 64** |
| A standing adult on that tile, for scale | about 195 tall |
| Wall height (one storey, cut away so players can see inside) | **80** above the tile surface |
| Full-height wall, for the searchlight tower | 256 |

**Sheets.** One PNG per piece type. One **column per variant**, and one **row per camera side** (0°, 90°, 180°, 270°).

**Cells** are 128 px wide, with the tile diamond's centre at a fixed pivot:

| Cell size | Pivot (the tile diamond's centre) | Use |
|---|---|---|
| 128 × 64 | (64, 32) | Ground tiles |
| 128 × 192 | (64, 160) | Walls, props, gates, lamps |
| 128 × 320 | (64, 288) | The tower, and tall trees |
| Larger | Stated in the manifest | Multi-tile pieces (3.6) |

Please add one **check render**: a 3×3 patch of town ground with a wall corner, a crate and the Haganah rifleman from the character pack standing on the middle tile. It shows that the scale and camera match.

## 3. The pieces

The game's maps use these letters. Each letter needs the pieces listed. There are three settings, with their own look, plus a rural one for coming missions:

- **Town:** Jaffa, Haifa, the Petah Tikva road.
- **Coast:** beaches north of Caesarea.
- **Camp:** British army bases and detention camps.
- **Rural:** hill country, olive groves.

### 3.1 Ground (`.` outdoors, `,` indoors): 4+ variants each

| Setting | Outdoor ground `.` | Indoor floor `,` |
|---|---|---|
| Town | Worn limestone cobbles and ashlar paving; packed dirt lanes | Patterned cement floor tiles; plain stone flags |
| Coast | Dry sand with tufts of beach grass; firm wet sand | Plank boardwalk or hut floor |
| Camp | Packed dirt and gravel with tyre ruts | Concrete; wooden barracks floor |
| Rural | Dusty ochre track; dry grass and scrub | Beaten earth floor |
| All | The road along the bottom of every map: worn tarmac with dusty edges | — |

Optional, if time allows: transition tiles between two ground types (for example paving into dirt), as the 4 edges and 4 corners.

### 3.2 Walls (`#`)

Walls are whole tiles: each is a solid block filling the tile's footprint, 80 px tall, with a flat stone cap on top. Because each block fills its tile, any wall layout (lines, corners, T-junctions, rooms) joins up by itself when blocks sit side by side. Buildings are **cut away at one storey** so players can see the fighters inside.

For each material, give 6+ variants of the block, mixing plain faces with windows, doors and so on:

| Material | Where | Face variants |
|---|---|---|
| Pale limestone stucco, weathered | Town | Plain; arched shuttered window (turquoise or green shutters); door; cracked, with patches of bare stone |
| Whitewashed plaster | Town, coast | Plain; small window; stained |
| Rough dry-stone | Rural, coast | Plain; crumbling top |
| Concrete and brick | Camp (British) | Plain; barred window; painted lower band |
| Corrugated iron | Camp huts | Plain; rusty |

Also needed:

- **The searchlight tower:** a 256 px stone or concrete block, with the lamp housing on top as a separate piece so the game can turn the beam.
- **Roofs (optional, wanted):** flat stone roofs with a low parapet, and red tile roofs, one tile each. The game draws them over indoor tiles and fades them out when the squad goes inside. Tiles for edges and corners, so a roof of any rectangle can be built from them.

### 3.3 Cover props (`c`, `s`)

- **`c`, crate or rock:** half-height cover, about 45 px tall. 6+ variants per setting:
  - Town: wooden crates, oil drums, clay jars, a handcart, stacked baskets.
  - Coast: rocks, a beached rowing boat, nets on crates.
  - Camp: ammunition boxes, jerrycans, stacked tyres, oil drums.
  - Rural: boulders, a fallen olive trunk, prickly pear.
- **`s`, sandbags or dune:** waist-high cover, about 40 px.
  - Sandbag walls: straight pieces in both directions, plus a corner. Each piece fits one tile and joins its neighbour.
  - For the coast, 4+ variants of sand dune with grass.
- **The arms cache (`A`):** a stack of wooden crates under a tarpaulin, plus the same stack carried away (two crates).

### 3.4 Wire, gates and fences (`f`, `g`)

These join to their neighbours, so give every connection:

- **`f`, barbed-wire fence on wooden or iron posts:** 4 pieces, each from all four sides:
  - a straight run along each tile axis;
  - a corner;
  - a post alone.
- **`r`, a cut fence:** the same wire after the squad has cut through it: posts leaning, wire slack on the ground. Straight pieces in both directions.
- **`g`, gate or locked door:** a wire gate (camp) and a wooden double door (town). Each in both axis directions, **closed and open.**

### 3.5 Lamps, targets and objectives

- **`L`, a street lamp:** a curved iron lamp post (town) and a pole lamp on a wooden post (camp). The game needs to know where the bulb is: give its pixel position in the manifest. Draw the bulb unlit; the game adds the glow.
- **`X`, a sabotage target:** 4+ things a raid would blow up, each on one tile:
  - a British radio mast base;
  - a fuel drum dump;
  - a generator;
  - a parked armoured car's front end;
  - a railway signal box.
  Also give a **damaged version** of each, shown once the charge is set or has gone off.

### 3.6 Multi-tile pieces

Give each one's footprint in tiles, and the tile its pivot is on, in the manifest:

- **The lorry:** a 1940s canvas-backed lorry, 2×1 tiles, from all four sides. It's where the squad escapes.
- **The refugee ship:** a small, worn steamer run aground, about 4×2 tiles. It's seen at the shore edge, so the sea side matters most.
- **Water (`w`):** seamless sea tiles, 4 frames of gentle movement for a looping animation, plus a shoreline edge where sand meets water (edges and corners).

### 3.7 Scenery for map edges (no gameplay, look only)

Placed around the outside of the map so maps don't end at a flat edge. Give 4+ of each, 128 × 320 cells:

- palm trees;
- olive trees;
- bougainvillea on a wall stub;
- clumps of prickly pear;
- a well;
- a parked handcart.

## 4. Look

Use the two location paintings from your *Regional Factions* pack, `locations/urban.png` and `locations/rural.png`, as the **style reference for materials and brushwork**:

- hand-painted historical realism;
- confident, angular gouache planes;
- weathered surfaces, with stone that looks old and sun-worn;
- muted colour: pale limestone, ochre dust, faded turquoise and green shutters, olive greens.

Use them for their materials, colours and painterly finish only, **not their light**: the pieces must be evenly lit (rule 5). They should look right next to the characters from your packs.

The attached `terrain-reference-current.jpg` shows the game today: flat coloured tiles and plain shaded boxes. This pack replaces all of that.

## 5. Manifest

Include `manifest-terrain.json`, in the spirit of the character manifest:

```json
{
  "tile": [128, 64],
  "sides": ["0", "90", "180", "270"],
  "pieces": {
    "ground_town_cobble":   {"sheet": "sprites/ground_town_cobble.png", "cell": [128, 64],  "pivot": [64, 32],  "variants": 6, "footprint": [1, 1], "map": ".", "setting": "town"},
    "wall_town_stucco":     {"sheet": "sprites/wall_town_stucco.png",   "cell": [128, 192], "pivot": [64, 160], "variants": 6, "footprint": [1, 1], "map": "#", "setting": "town", "height": 80},
    "fence_wire_straight":  {"sheet": "sprites/fence_wire_straight.png","cell": [128, 192], "pivot": [64, 160], "variants": 1, "footprint": [1, 1], "map": "f", "joins": "straight"},
    "lamp_town":            {"sheet": "sprites/lamp_town.png",          "cell": [128, 192], "pivot": [64, 160], "variants": 2, "footprint": [1, 1], "map": "L", "bulb": [[70, 52], [58, 52], [58, 52], [70, 52]]},
    "lorry":                {"sheet": "sprites/lorry.png",              "cell": [320, 256], "pivot": [96, 200], "variants": 1, "footprint": [2, 1]},
    "water_sea":            {"sheet": "sprites/water_sea.png",          "cell": [128, 64],  "pivot": [64, 32],  "variants": 4, "footprint": [1, 1], "map": "w", "frames": 4, "seconds": 2.4}
  }
}
```

- `map` is the map letter the piece draws. Use exactly these values:

  | `map` | Piece |
  |---|---|
  | `.` | Outdoor ground |
  | `,` | Indoor floor |
  | `road` | The road along the bottom of the map |
  | `w` | Water |
  | `#` | Wall block |
  | `tower` | The searchlight tower |
  | `c` | Crate, drum or rock |
  | `s` | Sandbags or dune |
  | `f` | Wire fence |
  | `r` | A cut wire fence: posts and wire lying on the ground |
  | `g` | Gate or locked door |
  | `L` | Lamp |
  | `A` | The arms cache |
  | `t` | Sabotage target |
  | `t!` | The same target after the charge is set |

- `setting` (`town`, `coast`, `camp` or `rural`) limits a piece to one setting. Leave it out for a piece that fits all.
- `joins` says which connection a fence, sandbag or gate piece is: `straight`, `corner`, `t`, `end` or `post`. Draw each turned this way in its first row (side 0): a straight piece runs along the grid's x axis, a corner joins +x and +y, a t joins +x, +y and −x, and an end piece joins +x only. The game turns them to fit their neighbours.
- `bulb` is per camera side.
- Pixel positions are in cell coordinates, top-left origin.

## 6. Delivery and order

One ZIP, laid out like the character packs:

```
assets/terrain/manifest-terrain.json
assets/terrain/sprites/*.png
assets/terrain/check-render.png
assets/terrain/models/*.glb      (optional, if you build them in 3D as before)
```

**If you can only do part, deliver in this order:**

1. Town ground and indoor floors, limestone walls, crates, the lamp, and the check render. That's enough to test in the game.
2. Camp ground and walls, wire and gates, sandbags, the tower.
3. Coast sand, water, shoreline, dunes, the ship.
4. Targets, the cache, the lorry, roofs, rural pieces and edge scenery.

Keep sheets reasonably sized: the game ships as one web page and has to load on phones, so there's no need for more variants than listed.
