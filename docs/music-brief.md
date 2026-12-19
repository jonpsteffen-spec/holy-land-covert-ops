# Music brief: Holy Land covert ops

Prompts for testing in Suno, Stable Audio and similar tools. For Suno, `suno-brief.md` has every track as ready-to-paste blocks. Each track has a Suno version (style box, plus structure tags for the lyrics box) and a short version for tools that take one prompt with a length and tempo.

## The sound

A modern war-film score built from Middle Eastern ingredients: driving percussion, oud, ney, qanun and wordless vocal laments, over distorted guitars, pulsing electronics and a heavy low end. Fast and relentless in combat, mournful and dignified in loss. A few tracks lean into dark Middle Eastern techno. The game is set at night in 1940s Mandate Palestine, so the mood is tense, dusty and lamp-lit.

## Rules for every track

- **Key: D minor** for everything, so any track can cross-fade into any other. Stings may resolve to D major.
- **Instrumental**, or **wordless** vocals only (vowels, humming, chant-like sounds). No words in any language: generated Arabic or Hebrew lyrics come out garbled.
- **Loops:** seamless, with no fade-in, fade-out, intro swell or ending. Same tempo throughout.
- **No names:** don't put composers, films or artists in a prompt. Describe the instruments and mood.
- **Commercial use:** generate on a paid plan whose terms allow use in a game you may sell.

## Track list

| # | File name | Used for | Tempo | Length |
|---|---|---|---|---|
| 1 | `mus_stealth` | Mission, while the squad is hidden | 90 BPM | 90–120 s loop |
| 2 | `mus_alarm` | Mission, after the alarm (layered over 1) | 90 BPM, double-time feel | 90–120 s loop |
| 3 | `mus_command` | Command screen between missions | 124 BPM | 120 s loop |
| 4 | `mus_techno_raid` | Late-war missions, 1948 | 128 BPM | 120 s loop |
| 5 | `mus_lament` | A fighter falls, the debrief after losses | free, slow | 45–60 s |
| 6 | `mus_lament_long` | The campaign ending | free, slow | 90–150 s |
| 7 | `sting_victory` | Mission won | — | 4–6 s |
| 8 | `sting_defeat` | Mission failed | — | 4–6 s |
| 9 | `sting_promotion` | A fighter is promoted | — | 2–3 s |
| 10 | `sting_alarm` | The alarm goes up | — | 2–3 s |
| 11 | `mus_theme` | Title screen: the main theme | 120 BPM | 2–3 min, with an ending |
| 12–15 | `mus_chill_kibbutz`, `mus_chill_lofi`, `mus_chill_downtempo`, `mus_chill_nigun` | Downtime: command screen, debrief, quiet moments (prompts in `suno-brief.md`) | 78–100 BPM | 90–120 s loops |

Tracks 1 and 2 must share a tempo, key and bar length, so the game can fade the alarm layer in on top of the stealth layer. Make 1 first, then reuse its style text for 2 and add the energy.

---

## 1. `mus_stealth`: hidden in the dark

**Suno style box:**
> instrumental, cinematic tension, Middle Eastern, 90 BPM, D minor, low sustained drone, sparse frame drum and darbuka, soft heartbeat kick, distant solo ney flute, muted oud plucks, night ambience, slow build, suspense, seamless loop, no vocals

**Suno lyrics box (with Instrumental on):**
```
[Instrumental]
[Low drone, distant ney]
[Sparse darbuka enters]
[Tension holds, no drop]
[Loop]
```

**Other tools:**
> Tense Middle Eastern cinematic loop, 90 BPM, D minor, low drone, sparse darbuka, distant ney flute, muted oud, night suspense, no vocals, 120 seconds, seamless loop

## 2. `mus_alarm`: the raid goes loud

**Suno style box:**
> instrumental, high-tempo Middle Eastern war score, 90 BPM half-time feel driving double-time percussion, D minor, pounding taiko and darbuka, distorted guitar riffs, fast oud ostinato, urgent low strings, pulsing synth bass, relentless, battle, seamless loop

**Suno lyrics box:**
```
[Instrumental]
[Percussion hits hard from bar one]
[Distorted guitar and oud riff]
[Strings surge]
[Relentless, no breakdown]
[Loop]
```

**Other tools:**
> Relentless Middle Eastern battle music, 90 BPM with double-time drums, D minor, taiko and darbuka, distorted guitar, fast oud riff, urgent strings, synth bass, no vocals, 120 seconds, seamless loop

## 3. `mus_command`: planning by lamplight

**Suno style box:**
> instrumental, dark Middle Eastern electronica, 124 BPM, D minor, hypnotic four-on-the-floor kick, warm analogue bass pulse, oud and qanun motifs, soft wordless male chant pad, cinematic, brooding, focused, seamless loop

**Suno lyrics box:**
```
[Instrumental]
[Kick and bass pulse]
[Oud motif]
[Qanun answers]
[Wordless chant pad, low in the mix]
[Loop]
```

**Other tools:**
> Brooding Middle Eastern electronica, 124 BPM, D minor, steady kick, analogue bass pulse, oud and qanun motifs, wordless chant pad, cinematic, 120 seconds, seamless loop

## 4. `mus_techno_raid`: 1948, the war in the streets

**Suno style box:**
> instrumental, dark Middle Eastern techno, 128 BPM, D minor, driving four-on-the-floor kick, rolling acid bass, darbuka and riq layered over the beat, distorted oud stabs, wordless female vocal chops, industrial textures, war-film intensity, seamless loop

**Suno lyrics box:**
```
[Instrumental]
[Kick and rolling bass]
[Darbuka groove locks in]
[Oud stabs, vocal chops]
[Build]
[Drop]
[Loop]
```

**Other tools:**
> Dark Middle Eastern techno, 128 BPM, D minor, driving kick, rolling acid bass, darbuka and riq, distorted oud stabs, wordless vocal chops, industrial, no lyrics, 120 seconds, seamless loop

## 5. `mus_lament`: a fighter falls

**Suno style box:**
> mournful lament, slow, free tempo, D minor, solo wordless female vocal with Middle Eastern ornamentation and melisma, low sustained strings, soft drone, distant frame drum, grief, dignity, sparse, intimate

**Suno lyrics box (Instrumental off, so it sings):**
```
[Intro: low strings]
[Wordless vocal]
Aaah, ah, ah, aaah
Ooh, ooh, aaah
[Strings swell]
Aaah, ah, aaah
[Outro: drone fades]
```

**Other tools:**
> Mournful lament, slow, D minor, solo wordless female vocal with Middle Eastern ornamentation, low strings, soft drone, grief and dignity, 60 seconds, gentle ending

## 6. `mus_lament_long`: the end of the campaign

**Suno style box:**
> elegy, cinematic, slow, D minor resolving to D major at the end, wordless female and male vocals in call and response, Middle Eastern ornamentation, full low strings, oud, ney, slow frame drum, grief turning to hope, dignified

**Suno lyrics box:**
```
[Intro: ney alone]
[Wordless female vocal]
Aaah, ah, aaah
[Male vocal answers]
Ooh, ooh, ooh
[Strings and frame drum build]
[Both voices together]
Aaah, aaah
[Resolve to major, quiet ending]
```

**Other tools:**
> Cinematic elegy, slow, D minor resolving to major, wordless call-and-response vocals, Middle Eastern ornamentation, strings, oud, ney, frame drum, grief to hope, 120 seconds, quiet ending

## Main theme: "Song of the Underground (Havdalah)"

The title-screen theme. A 1940s campfire anthem that begins as Havdalah, the short ceremony at the end of the Sabbath on Saturday night, which separates the holy from the everyday and light from darkness. The fighters go out as the Sabbath ends.

- **Scale:** D Hijaz, which Jewish prayer and klezmer know as Ahava Rabbah (freygish). It shares D with the other tracks.
- **Words:** only from songs traditionally sung at Havdalah, all in the public domain: *Eliyahu HaNavi*, *Shavua Tov* and the first line of the hymn *HaMavdil*. Not the blessings themselves, which contain God's name, and not any modern copyrighted Havdalah melody.
- **Hebrew in Suno:** short, repeated transliterated lines have the best chance of coming out clearly. If they still come out garbled, use the wordless fallback below.

**Suno style box:**
> 1940s Jewish folk anthem, Havdalah, Saturday night, D freygish Hijaz mode, opens with a lone unaccompanied male voice singing softly like at a family table, then hora rhythm with accordion, clarinet, hand claps and stomps, male chorus with shouts, campfire warmth growing into full cinematic orchestra and taiko, 120 BPM, catchy singalong melody, defiant, hopeful, Hebrew vocals

**Suno lyrics box:**
```
[Intro: solo male voice, unaccompanied, gentle]
Eliyahu hanavi
Eliyahu hatishbi
Eliyahu, Eliyahu
Eliyahu hagiladi

[Accordion and clarinet enter, hora rhythm, hand claps]

[Chorus: male choir]
Hey! Shavua tov! Shavua tov!
Lai-lai-lai, lai-lai-lai
Hey! Shavua tov! Shavua tov!
Lai-lai, lai-lai-lai

[Verse: solo voice over stomps]
Hamavdil bein kodesh l'chol
Hamavdil bein kodesh l'chol

[Clarinet solo, building]

[Final chorus: orchestra, taiko, choir and accordion together]
Hey! Shavua tov! Shavua tov!
Lai-lai-lai, lai-lai-lai
Eliyahu, Eliyahu
Eliyahu hagiladi

[Outro: solo voice alone, a single held note, like a candle put out]
```

**Wordless fallback** (keep the same style box, change "Hebrew vocals" to "wordless vocals"):
```
[Intro: solo male voice humming a gentle melody]
Mmm, mm-mm, mmm
[Accordion and clarinet, hora rhythm, hand claps]
[Chorus: male choir]
Hey! Lai-lai-lai, lai-lai-lai
Hey! Lai-lai, lai-lai-lai
[Clarinet solo, building]
[Final chorus: orchestra, taiko, choir and accordion]
Hey! Lai-lai-lai, lai-lai-lai
[Outro: humming alone, a single held note]
```

**Other tools:**
> 1940s Jewish folk anthem, D freygish mode, opens with a lone gentle male voice, then hora rhythm with accordion, clarinet, hand claps and stomps, wordless male chorus with shouts, grows into full cinematic orchestra, 120 BPM, catchy, defiant and hopeful, 150 seconds

## 7–10. Stings

Most tools make songs, not 3-second clips. Generate a short track, then cut the best few seconds (or send me the full track and I'll cut it).

| File | Prompt |
|---|---|
| `sting_victory` | Short triumphant sting, D minor resolving to D major, brass and darbuka hit, oud flourish, 5 seconds |
| `sting_defeat` | Short sombre sting, D minor, low strings and a single ney note fading, 5 seconds |
| `sting_promotion` | Short bright sting, D major, qanun run and a frame drum hit, 2 seconds |
| `sting_alarm` | Short alarm sting, D minor, sharp taiko hit, distorted guitar stab, rising siren-like strings, 2 seconds |

---

## Delivering the tracks

- Export at the highest quality the tool offers (WAV if available, otherwise MP3 at 320 kbps). I'll compress them for the game.
- Name each file as in the track list, with a letter for alternates: `mus_alarm_a.mp3`, `mus_alarm_b.mp3`.
- Keep a note of which tool and plan made each track, for licensing.
- Total music in the game should stay around 3–4 minutes, so pick the best take of each.
