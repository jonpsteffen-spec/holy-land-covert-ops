# Project plan: Holy Land covert ops

Last updated 19 December 2026. Work happens on the branch `claude/dazzling-lamport-shl2dd`, which is open as pull request #1 into `main`.

**To pick up tomorrow:** start a session on that branch and say "read `docs/project-plan.md` and let's continue". The plan, the briefs and the code are all in the repository.

## Start here tomorrow: the top five

| # | What | Who | Why it's first |
|---|---|---|---|
| 1 | Retest on iPhone Safari while logged in; send what you see, or a screenshot of the red box | You, then me | Phones are a must, and it's the only known bug |
| 2 | Pick the main theme in Suno | You | Everything musical builds on the theme. I can start the music system as soon as there's one track |
| 3 | Generate Stealth, Alarm and the chill tracks, and upload them | You, then me | These are heard most in play |
| 4 | ~~Make the ChatGPT civilians and portraits~~ Done 19 December: both are in the game | | |
| 5 | Decide on factions and daytime missions, then merge pull request #1 | You | Unblocks the next big round of game work |
| 6 | **Maps: real terrain** (section below). Send Astra the terrain brief | You, then me | The characters are now far better than the ground they stand on |

While you're in Suno and ChatGPT, I can get on with the music system (it needs only one track to test) and with balance on Depot and Lockup.

---

## Where things stand

### Done so far

- **Sprites.** Character sprite sheets from the art pack are in the game: Haganah, British and Jaffa Volunteers, each with idle, walk, aim, fire, hit, death and crouch animations. Every frame is lit by the light map. The British berets, helmet bands and shoulder flashes were recoloured to maroon.
- **Medic class.** Uses a pistol, carries 2 field dressings and heals 3 hp or revives a downed ally (key 7). The bots use it too.
- **Jaffa Volunteers.** A second enemy side with two missions, Rooftop Snipers and Jaffa Arms Run. These are daytime missions with no searchlight. They're offered only from January 1948 (quarter 9 of the campaign).
- **Portraits.** Each operative gets a procedural portrait, dressed by class and rank. They're a stand-in until the painted portraits arrive.
- **Phone fixes.** Sprites now draw faster on phones, and a red box shows any error on screen.
- **Briefs** (in `docs/`):
  - `art-brief-chatgpt.md`: civilian characters and 36 painted portraits, to make in ChatGPT.
  - `music-brief.md`: the music direction and background.
  - `suno-brief.md`: copy-and-paste Suno prompts for the whole soundtrack:
    - the main theme: three directions plus six variations of Song of the Underground;
    - six mission tracks, four chill tracks, five subdued tracks and four stings.
- **Tests and publishing.** `npm test` passes. The game artifact on claude.ai runs the latest build.

### Open now

| Item | State |
|---|---|
| Game on iPhone Safari | **Not confirmed working.** The cause hasn't been found yet |
| Pull request #1 | Open, no conflicts, waiting for your review |
| Music | Suno prompts ready; nothing generated yet |
| Painted art | **Done.** Civilian sprites and 36 painted portraits are in the game |
| Factions and daytime missions | Proposed; waiting for your go-ahead |
| Maps | **Not good yet.** The ground and buildings are flat coloured tiles and boxes |

---

## Tomorrow, in order

### 1. Phone check (15 minutes, you)

The game hasn't yet been confirmed working on your iPhone.

- Open the game link in Safari while logged in to claude.ai. The game is private, so the link doesn't work when logged out. You can also use the `index.html` file I sent you.
- If it goes wrong, tell me what you see: a blank screen, no response to taps, slowness, or a red error box. A screenshot of the red box is best.
- **Me:** fix it from that, then update the artifact.

### 2. Music, first batch (you in Suno, then me)

Follow `suno-brief.md`, in this order:

1. Main theme. Try 1A and its variations V1 to V6, then 1B and 1C, and pick a winner.
2. Stealth and Alarm, the two loops heard most.
3. Command, Techno Raid, Lament and Elegy.
4. The four chill tracks.

Keep to Pro's 20 downloads this month. The five subdued tracks and the stings can wait for next month. Upload the keepers here, named as the sheet says.

**Me:** build the music system. It isn't in the game yet. It needs:

- looping and cross-fading between tracks;
- a music volume and mute button;
- starting the sound on the first tap, because phones block audio before that;
- choosing which track plays where (stealth, alarm, command screen, debrief, events).

**File size.** The game ships as one HTML file. Twenty-odd tracks, even heavily compressed, would add roughly 15 to 30 MB, which makes it slow to load on phones. The choices are:

- **(a)** Ship a few core tracks inside the file (theme, stealth, alarm, one chill track) and leave the rest out.
- **(b)** Keep the music as separate files beside `index.html` in the artifact. They'd load on demand, at the cost of the "one file" rule.
- **(c)** Ship shorter loops at lower quality.

**Decided (19 December): (b), separate music files.** Tracks go in a `music/` folder beside `index.html` and load when needed. The game still runs, silently, without them.

### 3. Painted art (you in ChatGPT, then me)

Follow `art-brief-chatgpt.md`:

- Part A: six civilian characters in the sprite-sheet format.
- Part B: 36 portraits, made as six grid images.

**Done (19 December).** The six civilians are sprite sheets now: refugees on the landing, detainees at Atlit and the lockup, and they cower once the alarm is up. The 36 painted portraits replace the drawn faces. Each operative gets a face of their own sex when recruited, different from everyone else in the roster, and keeps it.

### 4. Review and merge pull request #1 (you)

Everything from today is on that pull request. Merge it when you're happy. After a merge I restart the branch from `main` so new work stays separate.

### 5. Maps: real terrain (you, then me)

**The problem:** the maps have no real terrain. The ground is flat coloured diamonds, and walls, crates and buildings are plain shaded boxes. Next to the painted portraits and the 3D-rendered characters, they look unfinished.

**What good looks like:** sand, scrub and rock on the coast; paving, cobbles and dirt lanes in town; whitewashed stone and plaster walls, tiled and flat roofs, doors and shuttered windows; barbed wire, sandbags, crates, palms, olive trees and lorries as props. All of it is lit by the same lamps and searchlight, so light stays a game mechanic.

**Steps:**
1. **Get the art made (you).** The Regional Factions pack has two painted map backgrounds, `locations/urban.png` (a Jaffa street corner) and `locations/rural.png` (an olive-grove crossing). Its own notes call them preview art, with no collision data. Each is one fixed scene from one angle, so it can't rotate with the camera or fit random maps. So the brief for Astra is ready: `docs/terrain-brief-astra.md`, a modular terrain and props pack. Every piece snaps to one tile, ground tiles join seamlessly, everything is rendered from all four camera sides, and the two paintings set the style. Send Astra the brief with `docs/terrain-reference-current.jpg` and the two paintings attached. Town pieces come first, so I can test early.
2. **Wire it in (me).** Swap the coloured tiles and boxes for that art while keeping the map generator and the 5×4 blocks, so maps stay data, not code. Each block marker maps to a tile or prop. Tiles are tinted by the light map, as the characters already are.
3. **Layouts.** While doing this, check the layouts too: varied buildings rather than repeated boxes, clear cover lines, and landmarks so each map reads at a glance. Then rerun the bots, because cover changes move win rates.

---

## Next up: design decisions for you

These change how the game plays, so they need your yes before I build them.

1. **Irgun and Lehi in play.** You set a policy towards each rival group (cooperate, tolerate or suppress). Ideas proposed for what that policy does:
   - joint operations with them;
   - them raiding on their own, which raises British pressure on you;
   - a hostility table that decides who shows up in a mission.
2. **More daytime and less dark missions.** A time of day for each mission template (night, dusk or day). Daylight makes sentries see farther, so stealth is harder and cover matters more. Candidate missions: convoy ambush and defence, a market meeting, a roadblock.
3. **Balance (done 19 December).** With 40 games each, Depot is fine at 13 of 40 (33%); the earlier 0 of 8 was a small sample. Lockup was 2 of 40. It now has a longer night (dawn on turn 17), three guards instead of four, and needs 3 of the 6 prisoners out instead of 4, which brings it to 14 of 40 (35%). Its ledger is 64% satisfying, above the 50/50 target. Motorpool was 2 of 40 too. Its open yard now has drums and crates by the vehicles for cover, and one lamp instead of two: 12 of 40 (30%), with the ledger at 51% satisfying.
4. **Suno copy page (optional).** A phone-friendly page with a Copy button for each Suno box and a checklist of finished tracks.
5. **The hunt for Nazi collaborators, 1946 (proposed).** Based on Ronen Bergman, *Rise and Kill First* (2018), chapter 1. Check the details against the book before writing them in; secondary sources disagree on the place, the unit and the size of the squad.
   - **A road ambush mission (new mission type).** Stop an escorted car on the road between an internment camp and the coast, deal with the British police escort, take or kill the passenger, and get away before the alarm spreads. The target is **fictional**: a former Nazi official among the interned German Templers. As with the Jaffa Volunteers standing in for real groups, the game doesn't stage the killing of a real person. Built from data: one new `MISSIONS` entry with a new kind (a moving target that ends the mission when taken), a road centrepiece in `SETS`, and the escort as British units. Offered in 1946.
   - **A dated campaign event.** On 22 March 1946 a Haganah squad killed Gotthilf Wagner, the former mayor of Sarona and a Nazi Party member, on the road near Tel Aviv. By Bergman's account, Rafi Eitan was in the squad. It appears as the news it was, in the January to March 1946 quarter, perhaps with a cost in British pressure.
   - **Jewish Brigade veterans as recruits.** From mid-1946, demobilised Jewish Brigade soldiers join the roster as trained fighters, with a perk (for example, better aim or a rank to start). Their unit card can mention the Brigade's revenge squads in Europe in 1945 (*Gmul* and *Tilhas Tizig Gesheften*, led by Israel Carmi), which the Haganah ordered stopped. That stays backstory, since it happened in Europe.

## Later

- **Herzl Free League.** The alternate-history add-on with its own art, kept separate from the main campaign.
- **Reusing the engine.** The same engine is meant for the Judean revolt game and for The Outlaws (Germany 1918 to 1923). Keep missions, maps and units in data.
- **Sound effects.** Shots, footsteps, alarm bells and radio chatter, once the music system exists.
- **A 2D sprite version (separate build).** An alternative look for the game built from flat 2D sprites, instead of sprites rendered from the 3D models. Interesting enough to try, but as its own project beside the main game, not in place of it.

---

## Checklist

**You:**
- [ ] Retest on iPhone Safari while logged in, and send the result
- [ ] Generate the main theme options and pick a winner
- [ ] Generate and upload the first batch of tracks
- [x] Choose how to ship the music: separate files
- [x] Generate the ChatGPT civilians and portraits, and upload them
- [ ] Review and merge pull request #1
- [ ] Say yes, no or change to each of design decisions 1 to 5
- [ ] Send Astra the terrain brief, then upload the pack it makes (town pieces first)

**Me:**
- [ ] Fix the phone issue from your report
- [ ] Build the music system and add the tracks
- [x] Import the civilian sprites and the painted portraits
- [x] Write the terrain-pack brief for Astra
- [ ] Put the terrain pack into the maps
- [ ] Build the approved design changes, then rerun the tests and bots
- [ ] Update the game artifact after each step
