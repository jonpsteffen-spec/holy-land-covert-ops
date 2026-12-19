# Holy Land covert ops

A turn-based, XCOM-style covert operations game set in Mandate Palestine, 1945 to 1948. The player runs the Haganah. Between missions, a command screen runs the political campaign. Missions are isometric night raids with lamps and a searchlight. Everything runs in the browser, and the game ships as one self-contained HTML file.

## Commands

- `npm run dev`: rebuilds on every change and serves the game with live reload at http://localhost:5173.
- `npm run build`: writes `dist/index.html`, the single file that gets shared and published.
- `npm test`: generator and smoke tests. They check that every template makes playable maps across 150 seeds, that every mission starts and ends, that tile picking is exact at all four camera angles, that the campaign launches each playable operation and moves on, and that phone taps work. Run it after every change.
- `npm run bots -- [mission,mission|all] [N]`: balance check. A naive bot plays N games of each mission and reports its win rate and the feel ledger. Run it after any change to combat numbers, AI, maps or missions.
- First time: `npm install`, then `npx playwright install chromium`. If a Chromium is already installed elsewhere, set `CHROMIUM_PATH` to it and the tests use that one.
- `python3 scripts/import-sprites.py <pack folder>`: copies the character sprite sheets the game uses from an art pack into `assets/sprites/` (needs Pillow). Add a sheet to its `SHEETS` list when a new unit needs one. Packs can be imported one after another (the main pack, then the civilians pack): sheets a pack doesn't have are kept.
- `python3 scripts/import-portraits.py <folder>`: copies the 36 painted operative portraits (`portraits/operative-NN.png`) into `assets/portraits/` at 128 px. Its `WOMEN` set says which faces are women's.
- `python3 scripts/import-music.py <files or folders>`: converts music downloads named after their tracks (`mus_stealth.mp3`, `sting_victory.wav`; names in `docs/suno-brief.md`) to loudness-matched MP3 in `assets/music/`. The build copies them to `dist/music/`.
- `python3 scripts/import-terrain.py <pack folder>`: copies a terrain pack (format in `docs/terrain-brief-astra.md`) into `assets/terrain/` as WebP plus `terrain.json`.

## How the code is laid out

`src/js/*.js` are classic scripts that share one scope, not ES modules. The build joins them in file-name order inside a single `{ }` block. Order matters: a file may use names from earlier files at load time, and names from any file inside functions.

| File | What it holds |
|---|---|
| `assets/sprites/` | Character sprite sheets (WebP) and `sprites.json` (frame size, clips, fall offsets). The build inlines them as `SPRITE_META` and `SPRITE_SRC` ahead of the scripts |
| `assets/terrain/` | Terrain pack: modular ground, wall and prop sheets (WebP) and `terrain.json`. The build inlines them as `TERRAIN_META` and `TERRAIN_SRC`. Empty until the pack arrives |
| `assets/portraits/` | Painted operative portraits (WebP) and `portraits.json` (which are women's). The build inlines them as `PORTRAITS` |
| `01-config.js` | Map size, tuning defaults (`DEF`, `TUNE`), weapons, classes (and the sprite each wears), perks, ranks, operative names |
| `02-missions.js` | Enemy sides (`SIDES`: British, Jaffa Volunteers), mission templates (`MISSIONS`), map blocks (`POOLS`, `SETS`), places, rewards by mission kind |
| `02a-mapgen.js` | Map generator: template + seed gives a map, sentries, patrols, lamps and objectives; rejects unplayable maps |
| `03-state.js` | Game state `S`, `newGame`, small helpers |
| `04-rules.js` | Line of sight, sentry sight, cover, pathfinding, hit chance, shooting |
| `05-turns.js` | Alarm, movement, civilians, mission end, turn flow, British AI |
| `06-actions.js` | Player actions: fire, overwatch, grenade, move, use |
| `07-light.js` | Lamps, searchlight and the light map that drives sentry sight |
| `07b-terrain.js` | Terrain art: picks the pack's piece for each map letter (by setting, variant, camera side and how fences join), and draws it lit by the light map. Letters with no piece fall back to the flat shapes in `08-render.js` |
| `08-render.js` | Isometric canvas drawing, character sprites lit by the light map, and camera rotation |
| `08a-portrait.js` | Operative portraits: each operative is given a painted face of their sex when recruited (`op.por`), unused in the roster if possible |
| `09-ui.js` | Side panel, input and keyboard handling |
| `10-campaign.js` | Command layer: quarters, leaders, operations, factions, events, ending |
| `11-feedback.js` | Playtest form, saved through the claude.ai artifact database when available |
| `12-music.js` | Music: moods (command, stealth, alarm, debrief, lament...) pick tracks from `music/`, cross-fade, skip missing files, start on the first tap; stings over the top; on/off and volume in the header |
| `99-boot.js` | Startup and the `window.__hl` hook the tests drive |

Names to know: `S` is the mission state, `G` is the campaign state (`H` is the map height), `M` is the current mission, and `T` holds the live tuning values. Enemy units have `side:'gb'` in the engine whoever they are; `sideOf(M)` gives the mission's side, with its names and unit kinds.

**Missions and sides.** A template may set `side` (default `british`), `foes` (unit kinds from that side), `places` (a key of `PLACES`), `from` (the first campaign quarter it can be offered in) and `tower:null, beam:null` for no searchlight.

**Sprites.** Sheets are 64×96 frames, one row per facing (N, NE, E, SE, S, SW, W, NW as the camera sees it), one column per frame. A unit's `sprite` names its sheet: the squad's comes from the class's `look` and rank (`STAGE`), the enemy's from the side's `look` list. Civilians wear the mission's `civLook` sheets (men `m`, women `f`; refugees by default, detainees at Atlit and the lockup) and cower when the alarm is up until the squad reaches them. Units without a sheet are drawn with the old canvas shapes.

## Design rules (from Jon)

- **Shooting must be an equal mix of satisfying and frustrating.** The feel ledger counts both kinds of moment. Across a bot run, aim for roughly 50/50. Mechanics that serve this: the graze band, "settling in" aim after misses, cover shredding, flank crits, overwatch, and suppression. Don't remove one without replacing what it does for the feel.
- **Keep the engine data-driven.** The same tactical engine will be reused for a Judean revolt game and for The Outlaws (Germany 1918 to 1923). Put missions, maps, units and numbers in data, not in special cases in the rules. A new mission should only need a new `MISSIONS` entry, plus a centrepiece in `SETS` if it needs one. Maps are built from 5x4 blocks with markers (see the top of `02-missions.js`), so new terrain means new blocks, not new code.
- **Art direction:** moody isometric night scenes with strong light and shadow, in the spirit of XCOM and Terror from the Deep. Light is a game mechanic too: lit tiles extend sentry sight, shadow shortens it, and the searchlight beam spots you.
- **Opponents.** The British are the main enemy. The Jaffa Volunteers (a fictional group standing in for Arab irregulars in Jaffa) appear only from the fighting after the partition vote, Jan 1948 on. The Herzl Free League from the art pack is an alternate-history add-on, not in the game yet.
- **Factions come in two tiers.** Umbrella bodies (Zionist Congress, Jewish Agency, Va'ad Leumi) are backdrop with no trade-offs. Haganah (the player), Irgun and Lehi are rivals, each with a cooperate, tolerate or suppress policy.
- **History should be right.** Real leaders and dated events are used. Check facts before writing them, for example: Begin led the Irgun from 1943, and after Stern's death Lehi was led by a trio that included Shamir.
- **It must work on phones.** At 760px and below the layout changes: tap once to preview, tap again to confirm, and the camera can be rotated with buttons, Q and E, or a two-finger twist.

## Working conventions

- Keep the shipped game a single self-contained HTML file with no runtime dependencies beyond Google Fonts. The one exception is music: tracks ship as separate files in a `music/` folder beside `index.html`, published with it in the artifact and loaded on demand. The game must still run, silently, when they're missing.
- Feedback in the playtest form goes to the artifact database collection `feedback`. Outside claude.ai the form falls back to a Copy button.
- The game is published as a claude.ai artifact built from `dist/index.html`.
