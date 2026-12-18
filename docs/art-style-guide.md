# Holy Land covert ops: art style guide

This guide is for making the game's 2D and 3D art: concept images, sprites and 3D models. Give it to an image tool or a 3D generator, or to an artist, before asking for any asset. Every asset should follow it so they all look like one game.

## How to use this guide

1. Paste the whole guide into a chat with the image tool (ChatGPT, Midjourney, Flux), then ask for one asset at a time from the asset list in section 7. Use the prompt templates in section 8.
2. For 3D: take the best concept image into Meshy, Tripo or Rodin with **image to 3D**, using the 3D specs in section 6.
3. For 2D sprites: use PixelLab, Retro Diffusion or Scenario with the sprite specs in section 5, or render the 3D models to sprites.
4. Name each file as shown in section 7, and put it in `assets/` in the repository.

## 1. The game in one paragraph

A turn-based tactical game in the tradition of X-COM: UFO Defense (1994) and X-COM: Terror from the Deep (1995), set in British Mandate Palestine from 1945 to 1948. The player leads small squads of the Haganah, the Jewish underground, on night operations: raiding British arms depots, landing refugee ships on dark beaches, and breaking detainees out of camps. Seen from an isometric camera. Every mission happens at night, lit only by street lamps, lorry headlights and sweeping searchlights.

## 2. Mood and look

- **Grounded and realistic, not cartoonish.** Think a serious 1940s war film: worn, dusty and lived-in. Proportions are realistic, with no big heads or chunky toy shapes.
- **Night, low key.** Most of the frame is in deep blue-black shadow. Light comes from a few warm sodium-yellow lamps and cold white searchlights, with strong contrast between pools of light and darkness. Being in the light is dangerous, and the art should make that feel true.
- **Inspirations for mood only, not to copy:** the night missions of Terror from the Deep, the lighting of modern XCOM, film noir, and 1940s war photography. Never copy characters, designs, logos or art from any existing game.
- **Texture of the place:** pale limestone and stucco, sand, dust, corrugated iron, barbed wire, canvas, wooden crates, olive and eucalyptus trees, Mediterranean coast.

## 3. Colour palette

| Use | Colour | Hex |
|---|---|---|
| Night shadow (most of the frame) | deep blue-black | `#07080b`, `#15130f` |
| Moonlight on surfaces | cold desaturated blue | `#26324c` |
| Lamp light | warm sodium amber | `#ffcf80` |
| Searchlight | cold blue-white | `#dfe8ff` |
| Limestone, stucco walls | warm pale stone | `#c9bb9c`, `#958869` |
| Ground, dirt | dusty brown | `#5a5144`, `#61574a` |
| Sand | pale ochre | `#86775a`, `#8d7e60` |
| Sea at night | dark teal | `#223848`, `#2d4658` |
| British khaki | muted khaki brown | `#7d6c45` |
| Haganah clothing | faded khaki, olive, grey, off-white | `#a8976d`, `#8c9a6c` |
| Refugee and civilian clothing | dark wool, grey, navy, brown | `#4f5866`, `#3a3530` |

Interface colours, used for markers only and never baked into models: player teal `#7cc6b8`, enemy red `#e0502f`, gold highlight `#e8c66a`.

## 4. Camera and scale (applies to 2D and 3D)

- **Isometric view:** looking down at about 30° with a 2:1 diamond tile grid, the classic X-COM angle. The camera rotates in 90° steps, so every asset must look right from all four sides.
- **One tile is about 1.5 m by 1.5 m.** A person stands roughly 1.1 tiles tall (about 1.75 m). A wall is about 0.6 of a tile in the game, so it reads as a low compound wall and doesn't hide the action. Crates and sandbags are waist-high cover, about 0.35 of a tile.
- **Readability first:** at game zoom a soldier is about 40 to 60 pixels tall. Silhouettes must read instantly, so the British helmet or beret, the Haganah cap and the civilian coat should be told apart at a glance. Avoid fine detail that turns to noise.
- **Light the scene, not the asset.** Don't paint strong shadows or highlights into textures. The game supplies lamps, searchlights and moonlight. Use neutral, even lighting in concept images made for 3D conversion.

## 5. 2D sprite specs

- Transparent PNG with no background, no ground shadow (the game draws one) and no outline glow.
- **Characters:** 8 facing directions (N, NE, E, SE, S, SW, W, NW). Frame size 64×96 px, with the feet centred at x=32, y=88.
- **Animations per character:** idle (2 frames), walk (8), aim (2), fire (3, muzzle flash on a separate layer), hit (2), death (6), crouch/hunker (2), carry crate (8, Haganah only).
- **Props:** one image per camera rotation (4), sized to the tile grid: base diamond 64×32 px per tile, height as needed.
- **Style:** painted or detailed pixel art at the X-COM 1994 level of detail, but scaled up. Limited, muted palette from section 3. No anti-aliasing against transparent edges if using pixel art.
- **Sprite sheets:** one row per direction, one column per frame, in the order above.

## 6. 3D model specs

- **Format:** GLB (glTF binary). Y-up, metres, origin at the feet (characters) or the centre of the base (props). Characters face +Z.
- **Polygon budget:** characters 3,000 to 6,000 triangles, props 200 to 2,000, buildings and set pieces up to 8,000. Many units are on screen at once, so keep it low poly.
- **Textures:** PBR (base colour, roughness, normal; metallic only where needed), 1024×1024 for characters, 512×512 for props. Matte surfaces, nothing glossy or plastic. Base colour must be flat, with no baked shadows or ambient occlusion darker than 20%.
- **Characters:** rigged to a standard humanoid skeleton (Meshy auto-rig or Mixamo). Animations needed: idle, walk, run, aim rifle, fire, crouch, hit react, death, carry box. The weapon is a separate mesh attached to the right hand.
- **Weathering:** light dust and wear on everything. Nothing looks new.

## 7. Asset list

### Characters

| File name | Description |
|---|---|
| `char_haganah_rifleman` | Haganah fighter, 1946. Civilian work clothes: khaki shirt with rolled sleeves, khaki or grey trousers, worn boots, knitted wool cap or soft cloth hat. Webbing belt with ammunition pouches. Lee-Enfield rifle. Lean, outdoor look. |
| `char_haganah_raider` | Same style, with a dark sweater and a scarf over the lower face. Sten submachine gun. |
| `char_haganah_gunner` | Heavier build, khaki shirt, bandolier. Bren light machine gun. |
| `char_haganah_medic` | Woman or man, khaki shirt and trousers, canvas satchel with a plain white cloth armband. Pistol. |
| `char_british_private` | British Army infantry, 1946. Khaki serge battledress, Mk II "Brodie" steel helmet, 37 pattern webbing, boots and anklets. Lee-Enfield No. 4 rifle. |
| `char_british_airborne` | British 6th Airborne Division soldier: same battledress but a maroon beret instead of the helmet, Denison smock. Sten gun. |
| `char_british_sergeant` | British NCO in battledress with sergeant's stripes, helmet, Thompson submachine gun. |
| `char_civilian_refugee` | Jewish refugee from Europe, 1946. Long dark wool coat, worn suit or dress, cap or headscarf, small suitcase or bundle. Tired, thin. Men, women and older people. |
| `char_detainee` | Same as refugee but without luggage, plainer clothes, some in camp-issue grey. |

### Props and terrain

| File name | Description | Game tile |
|---|---|---|
| `prop_crate_arms` | Wooden ammunition crate with stencilled markings, rope handles | `c` |
| `prop_sandbags` | Low curved wall of hessian sandbags, waist high | `s` |
| `prop_dune` | Low sand dune with sparse beach grass | `s` on beaches |
| `prop_rock` | Pale sandstone rock outcrop (kurkar), waist high | `c` on beaches |
| `wall_stone` | Section of limestone block wall, one tile long, with a stucco variant | `#` |
| `wall_hut` | Corrugated-iron Nissen hut wall section | `#` in army camps |
| `fence_wire` | Barbed wire fence: wooden posts with strands and a concertina coil at the base | `f` |
| `gate_wire` | Wooden-framed wire gate between two posts, with a padlocked chain | `g` |
| `door_steel` | Locked steel door in a stone wall | `g` in buildings |
| `tower_searchlight` | Wooden or concrete watchtower with a searchlight on top | tower |
| `lamp_street` | Iron street lamp on a curved post, single bulb | lamp |
| `vehicle_lorry` | 1940s British Bedford-style three-ton army lorry with a canvas cover | target, set dressing |
| `vehicle_armoured_car` | 1940s British wheeled armoured car, small turret | sabotage target |
| `target_radio` | Radio cabinet with an antenna mast and cables | sabotage target |
| `target_locomotive` | Steam locomotive front section, dark and sooty | sabotage target |
| `ship_refugee` | Small battered wooden or steel coastal ship, rust, crowded deck, run aground | `b` |
| `ground_dirt`, `ground_sand`, `ground_floor`, `ground_road` | Tileable ground textures, 1.5 m square, seamless | floors |
| `water_sea` | Dark night sea surface, tileable | `w` |

## 8. Prompt templates

**Concept image for a 3D model (character):**

> Full-body character concept for a realistic 1940s tactical game. [DESCRIPTION FROM THE ASSET LIST]. Standing in a neutral A-pose, front view, plain light grey background, even neutral studio lighting, no shadows, realistic proportions, muted historical colours, weathered and dusty, highly detailed clothing folds, no text, no logos.

**Concept image for a 3D model (prop):**

> Game prop concept, realistic 1940s British Mandate Palestine. [DESCRIPTION]. Three-quarter view from above, plain light grey background, even neutral lighting, no shadows, weathered, muted colours, no text.

**Mood or key art (not for conversion):**

> Isometric night scene, 1946 British Mandate Palestine, [PLACE: arms depot on the edge of Haifa / dark beach with a refugee ship run aground / barbed-wire detention camp]. A small squad of Haganah fighters in civilian work clothes moves through deep shadow. Warm sodium street lamps make pools of light, and a cold white searchlight beam sweeps across limestone walls and sand. Realistic, grim, low-key lighting, high contrast, muted palette of blue-black, amber and khaki, in the spirit of 1990s tactical strategy games, painterly detail, no text.

**Sprite:**

> Isometric game sprite, 8-direction character, [DESCRIPTION], realistic proportions, 1940s, muted palette, transparent background, no ground shadow, consistent lighting from the top left, [ANIMATION] animation, sprite sheet, one row per direction.

## 9. Do and don't

**Do**
- Check every uniform, weapon and vehicle against period photographs from 1945 to 1948.
- Keep Haganah fighters looking like civilians who carry weapons. They were an underground militia, not a uniformed army.
- Show refugees and detainees with dignity, as people, not props.
- Keep every faction readable by silhouette at small size.

**Don't**
- No modern gear: no tactical vests, modern helmets, optics, camouflage patterns or plastic.
- No flags, insignia or text baked into textures unless asked for. Insignia will be added deliberately.
- No cartoon proportions, glossy materials or bright saturated colours.
- Don't copy characters, art or designs from X-COM or any other game. Take the mood, make our own things.
- No gore beyond what a 1990s strategy game showed: a fallen body and a dark stain, nothing graphic.

## 10. Historical reference searches

Useful phrases for finding period photographs: "Haganah 1947 photo", "Palmach fighters 1948", "6th Airborne Division Palestine 1946", "British Army battledress 1946", "Atlit detention camp", "Aliyah Bet ship", "Tegart fort", "Nissen hut", "Bedford QL lorry", "Haifa 1946 street".
