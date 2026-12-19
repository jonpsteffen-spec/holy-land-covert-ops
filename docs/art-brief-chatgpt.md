# Art brief: civilians and operative portraits

Paste this whole brief into ChatGPT. Attach these from the *Holy Land Regional Factions* pack you already have:

- `concepts/haganah_progression.png` (the painted style to match)
- `sprites/char_haganah_rifleman_recruit.png` (the sprite sheet format to match)
- `manifest.json` (the format the new entries must follow)

Ask for part A first, then part B.

---

## Context

I'm making a turn-based tactical game set in British Mandate Palestine, 1945 to 1948. You play Haganah fighters on night operations, seen from an isometric camera. You already made me an art pack, *Holy Land Regional Factions*: 96 low-poly faceted GLB characters with sprite sheets rendered from them, a manifest, portraits and painted concept sheets. I need two additions in exactly the same formats and style.

Mood: grounded and realistic, like a serious 1940s war film. Worn, dusty, lived-in. Muted period colours. No cartoon proportions, no modern gear, no flags, insignia, logos or text. Don't copy any existing game. Show refugees and detainees with dignity, as people.

---

## Part A: civilian characters (extend the pack)

Make **6 new characters** as an extension of the pack, built the same way as the existing ones: same faceted low-poly modelling, same custom humanoid skeleton with Mixamo-style bone names, same scale and camera.

| File stem | Description |
|---|---|
| `char_civ_refugee_man` | Jewish refugee from Europe, 1946. Long dark wool overcoat, worn suit, flat cap, carrying a small battered suitcase. Thin and tired. |
| `char_civ_refugee_woman` | Refugee woman, 1946. Long dark coat over a plain dress, headscarf, carrying a cloth bundle. |
| `char_civ_refugee_elder` | Older refugee man, grey beard, black hat, long coat, slightly stooped, no luggage. |
| `char_civ_detainee_man` | Detainee from a British camp. Grey camp-issue shirt and trousers, no hat, no luggage. |
| `char_civ_detainee_woman` | Detainee woman, plain grey dress, hair tied back, no luggage. |
| `char_civ_villager` | Local civilian at night: white shirt, dark waistcoat, dark trousers, flat cap. |

For **each** one, deliver:

1. `models/<stem>.glb`: metres, Y up, +Z forward, origin at the feet, 3,000 to 6,000 triangles, vertex colours and embedded materials as in the pack. No weapon.
2. `sprites/<stem>.png`: a transparent sprite sheet in **exactly** the pack's layout:
   - Frames 64 × 96 px, feet at (32, 88).
   - 8 rows, one per facing, in this order: N, NE, E, SE, S, SW, W, NW (as the camera sees it: S faces the viewer). Same camera angle and lighting as the existing sheets.
   - Columns: idle 0–1 (2 frames), walk 2–9 (8), cower 10–11 (2, crouched with hands over head), hit 12–13 (2), death 14–19 (6), carry-luggage walk 20–27 (8; only for the two characters with luggage, the others leave these columns empty).
   - No ground shadow, no outline glow, no background.
3. `portraits/<stem>.png`: a full-body render like the pack's other portraits.
4. A `manifest.json` entry for each, in the same format as the existing items: `triangles`, `animations` (`idle`, `walk`, `cower`, `hit_react`, `death`, and `carry_box` where present, each with `first`, `frames`, `seconds`, `loop`) and `offsets` for the fallen frames.

Package them as a ZIP with the same folder layout as the pack (`assets/factions/models`, `sprites`, `portraits`, plus the new `manifest.json` entries in a file named `manifest-civilians.json`).

---

## Part B: operative portraits

Paint **36 head-and-shoulders portraits** of Haganah and Palmach fighters, for unit cards in the game. Each fighter gets one at random, so they must all look like one set.

**Style:** match `concepts/haganah_progression.png` exactly: painted, confident angular planes, the same weathered texture and the same muted palette. Lit as a night scene: a warm amber lamp from one side, cool blue moonlight on the other, a dark blue-black background with a soft amber glow behind the lit side. Shoulders to the top of the head, facing three-quarters toward the viewer, looking just off camera.

**Clothing:** khaki or sage work shirt with an open collar, sleeves rolled. Headgear varies: about half wear the green knitted wool cap (*kova gerev*), some a soft cloth cap, some bareheaded. Some wear a green scarf or a webbing strap. No insignia, badges, flags or text.

**People:** real variety, as in the 1940s Yishuv. About two in five are women. Ages from about 17 to 45. Ashkenazi, Mizrahi and Sephardi, and native-born *sabras*: a range of skin tones, from fair to olive to brown, and hair from black to brown to auburn and fair. Some men have moustaches or stubble, a few have beards. Some women have braids, some short hair, some hair tied back under a cap. Faces lean and outdoor-weathered, serious, some tired, a few with a slight smile. Nobody looks like a model or a celebrity, and none is a real, identifiable person.

**Layout, so I can cut them apart:** make **6 images**, each **1536 × 1024 px**, with a **3 × 2 grid** of portraits: six square cells of 512 × 512 px, edge to edge, each portrait centred in its cell with its head in the upper middle. Six portraits per image, 36 in all, all different people. Plain background only (no frames, borders, numbers or captions).

---

## Deliverables

- Part A: one ZIP with the 6 GLB models, 6 sprite sheets, 6 portraits and `manifest-civilians.json`.
- Part B: six 1536 × 1024 PNG images, 36 portraits in all.
