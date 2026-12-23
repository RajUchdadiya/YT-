# Long video plan: "Samundar Ki Gehraai Mein Kya Hai?" (Hindi channel)

**Owner ke liye, short mein:** ye hamari pehli long video hai (16:9, ~7 min, poora cartoon). Ek peeli pandubbi "Peelu" samundar ki satah se 11 km neeche Mariana Trench tak jaati hai, aur kone mein depth meter chalta rehta hai. Har zone mein naye ajeeb janwar aate hain. Poori Hindi script ready hai: `topics/samundar_gehraai_hi.json`. Antigravity ko bolo: **"Read plans/samundar_gehraai_plan.md and CLAUDE.md, then build it step by step."** Har step ke baad jo check likha hai, wo zaroor karwana.

---

## 0. For the agent building this (read first)
- Repo: `D:\Raj\Project\WildLife`. Python: `.venv\Scripts\python`. Remotion project: `anim/`. Read `CLAUDE.md` first. Its rules still apply unless this file says otherwise for long video.
- The script, labels, depths, sfx and upload text are **done and approved in direction**: `topics/samundar_gehraai_hi.json`. Don't rewrite the story. Fix only a fact that turns out wrong (section 6), and keep the spoken style.
- What you build: (a) the 16:9 long-video pipeline, (b) the cartoon scene art, (c) the render, the thumbnail and the upload pack.
- Never auto-play the video, just give the path. Never commit `.env`. Don't push to GitHub unless the owner asks.

## 1. Decisions already made (don't change them)
| Item | Decision | Why |
|---|---|---|
| Channel | Hindi (@JaanwarKeRaaz) | Hindi Shorts do better than English |
| Topic | Deep-sea journey to the Mariana Trench | Highest search demand among long-video ideas (*samundar ki gehrai mein kya hai, samundar ke andar ki duniya, mariana trench in hindi, deep sea creatures*). The journey format keeps the question "what's further down?" open the whole time |
| Look | **100% original 2D cartoon**, bright flat vector, thick dark outline (`INK` #1b1a2b), same style as our current Shorts | Owner: "real footage hamara content hi nahi hai". **No real footage, no stock clips, no AI images.** |
| Format | 16:9, **1920x1080, 30 fps**, ~6.5-7.5 min | YouTube long video |
| Voice | Gemini **Algenib**, one narrator, warm "wonder" documentary tone, Hindi. **Only 3 TTS requests**: the 8 sections are grouped into 3 `voice_parts` (~2:10, ~2:03, ~2:42, one take each) | Mandatory voice; the free quota is ~10 requests/day per model, so 3 leaves room for 1-2 redos + the daily Short |
| On-screen text | **Hinglish only** (English letters), Baloo 2 for labels/numbers, Mukta for small text. The voice script stays Devanagari | Owner's Hinglish order |
| Subtitles | **None.** No caption box, no .srt (Hindi channel rule) | Owner's order |
| Mascot | "Peelu": a yellow submarine with 3 round windows and a headlight (see `plans/samundar_test_stills/long_0.png`). It has no voice and no face text | Ties every scene together, and the headlight is our "camera light" in the dark |
| Ending | Two-option comment question ("200 ya 11,000?") + subscribe line | Real split of opinion = comments |

## 2. Files
- `topics/samundar_gehraai_hi.json`: 8 sections, 46 scenes, ~1,380 Hindi words (~6.9 min at ~200 wpm). **All facts were web-checked on 2026-12-23 and the script already contains the corrections** (section 6). Each scene has `hi` (voice), `label` (Hinglish on-screen pill), `visual` (component id), `depth` (metres for the depth meter), optional `sfx` (`"@word"` timing as in the Shorts pipeline), `in` (transition).
- `plans/samundar_test_stills/long_0.png`: the first art test (Peelu, anglerfish, jellyfish, depth meter). **Use it as the style reference.** Its code is `anim/src/parts/LongTest.tsx` (components `Sub`, `Angler`, `Jelly`, `Badge`). It is a temporary test registered in `anim/src/Root.tsx` as `LongTest`: move the art you need into the new files, then delete `LongTest.tsx` and its two lines in `Root.tsx`.
- `long_1.png`, `long_2.png`: rejected ideas. Ignore them.

## 3. Story flow (what the viewer feels, minute by minute)
| Time (approx) | Section | Beats | Retention device |
|---|---|---|---|
| 0:00-0:31 | Hook | Everest dropped into the trench → sinks, still 2 km of water above → globe pin "Mariana Trench" → Peelu intro → "what we found at the bottom, I'll tell you at the end" | Picture of a shock at frame 0 + **open loop** (paid off at ~6:00, `xeno_reveal`) |
| 0:31-1:09 | Dhoop wala samundar 0-200 m | splash, reef, blue whale = 3 buses, colours vanish (red first), red = invisible | Fast, bright, easy wow facts |
| 1:09-2:09 | Twilight 200-1000 m | blue dusk, lanternfish, biggest migration every night, barreleye (the "eyes" are its nose!), vampire squid cloak, marine snow | "Ye aankhein hain hi nahi" twist |
| 2:09-3:05 | Andhere ki ladai 1000-2000 m | last light gone, "**yahin se kahani palatti hai**" (re-hook, `in: light`), sperm whale dives, sonar clicks, giant squid with a football-size eye, the fight nobody has seen, proof = sucker scars | Mid-video re-hook + mystery "then how do we know?" |
| 3:05-4:10 | Midnight 2000-4000 m | lights off → everything glows (3/4 of animals), anglerfish lure + snap, inward teeth, **the tiny husband stuck forever** (comedy), gulper eel | Funniest beat of the video, a "rishton wala drama" angle |
| 4:10-4:54 | Abyss 4000-6000 m | ice-cold floor, Dumbo octopus (ear fins), deepest octopus ~7,000 m, whale fall = a little city, sea pig | Cute beat after the scary ones |
| 4:54-5:44 | Hadal 6000-11000 m | trench = "paatal lok" (Hades), snailfish record 8,336 m, jelly body, 1000x pressure crushes a bottle, giant amphipods | Danger + records |
| 5:44-6:40 | Sabse neeche 10,935 m | Challenger Deep, 1960 Trieste with the cracked window, **payoff: a single cell as big as a palm (xenophyophore)**, Moon 12 people vs 1/4 of the seafloor mapped, question, outro | Payoff of the hook's open loop + comment question |

Keep the order. The open loop must stay unanswered until `xeno_reveal`.

## 4. Art direction
**General**
- Side-view **cutaway ocean**. Peelu goes down left-to-right or top-to-bottom; creatures are big (fill 40-60% of the frame height when they are the subject), whole body inside the frame, never cropped.
- **Background colour follows the depth** (one shared `<Ocean depth>` component, interpolate between these stops):
  - 0 m `#2fb6ff` → 200 m `#1478c8` → 1000 m `#0b3a66` → 2000 m `#06193a` → 4000 m `#040f26` → 6000 m+ `#030a1c` (almost black).
  - Floating particles (marine snow) everywhere below 200 m; light rays only above 200 m.
- Below 1000 m the only light is Peelu's headlight cone (soft, rounded end, not a hard-edged triangle: the test still's cone was too sharp) and the creatures' own glow (cyan `#7dffe6`, blue `#5ee0ff`, pink `#ff6fd8`). Glow = 2-3 stacked circles with low opacity, as in `LongTest.tsx`.
- Every creature gets the shared cartoon eye (`Eye` from `anim/src/parts/ElephantRig.tsx`) and an idle motion (breathing, fin wave, tentacle sway, blink). Cute-funny, never gory: no blood, no wounds, no dead-body detail (the whale fall is a clean white skeleton covered in colourful little creatures, like a small city).
- **Visual change every 5-8 s.** Scenes longer than ~8 s get 2-3 beats inside one component (switch by `f / dur`, or on a spoken word with `at(sc, 'word')`, as in the Shorts scene files).
- Slow camera move on every scene (push / pan / pull, ~6-8%), 0.5 s crossfade between scenes, `light` burst transition at scene `light_gone` (the re-hook).

**Persistent overlays (drawn by the composition, not by each scene)**
- **Depth meter** on the right: rounded dark panel (like `long_0.png`), a vertical bar that fills with depth, and a big number counting smoothly from the previous scene's `depth` to this scene's (numbers count up quickly at scene start, ~1 s). Hide it on `globe_trench`, `question`, `outro_surface` and any scene with `"meter": false`.
- **Label pill** at the top centre (`Badge` style: dark pill, yellow Baloo 2 text). It slides in at scene start and stays. Auto-fit width; max ~31 characters.
- **16:9 safe area:** keep all text 96 px from the left/right edges and 60 px from the top, and **keep the bottom 130 px free of text** (YouTube's player controls and progress bar). In the last 20 s (`outro_surface`), leave the right half empty for YouTube end-screen cards.

**Scene visuals (ids used in the topic file)**
| visual | What to draw |
|---|---|
| everest_drop | **FRAME 0 (hook):** bright sky, a cartoon cutaway of the sea with the deep V-shaped trench below; a big Everest (grey rock, white snow cap) hangs above the trench, starting to drop. Everest and the trench are both visible at 0.0 s |
| everest_sunk | Everest sits inside the trench, fully under water; an arrow from its peak to the surface labelled "2 Km" |
| globe_trench | Reuse `anim/src/parts/Globe.tsx` (built for 9:16, so centre it in 16:9 or adapt its width), pin on the Mariana Trench (lat 11.35, lon 142.2) |
| sub_intro | Peelu big in the centre near the surface, bubbles, friendly bob |
| teaser_dark | Peelu's light shines down into black; one mysterious pair of glowing dots far below (don't show what it is) |
| dive_splash | Peelu dives from the surface, splash + bubbles, 0 m |
| reef_life | Coral reef, colourful fish, a sea turtle, 2 dolphins |
| blue_whale | Huge blue whale passing; beat 2: 3 cartoon buses lined up next to it for scale |
| colors_fade | A rainbow strip; red, then orange, then yellow fade to grey as the meter goes down |
| red_fish_dark | A red shrimp/fish that turns almost invisible in blue water; beat 2: Peelu's light hits it and it's red again |
| twilight_enter | Dim blue dusk water, faint light from above |
| lanternfish | School of small fish with glowing dots along their bodies |
| night_migration | Beat 1: moon icon, millions of tiny dots rising up; beat 2: sun icon, they sink back down |
| barreleye | Fish with a transparent dome head; two "eye-like" dots on the front with a label pointing "Naak!" |
| barreleye_eyes | Zoom into the dome: two green barrel eyes inside rotating upward; a shadow of food above |
| vampire_squid | Dark red squid with big blue eyes and webbing between its arms; beat 2: it lifts the webbing up over its body like a cloak (`wobble` sfx) |
| marine_snow | Soft white flakes falling; the vampire squid catches some with a thin filament |
| light_gone | The last blue fades to black; only Peelu's headlight remains (`in: light`) |
| sperm_whale_dive | Giant square-headed whale silhouette diving past Peelu; a "1 Ghanta+" timer badge |
| sonar_click | Concentric sound rings from the whale's head, synced to the `click` sfx |
| giant_squid | Long red squid with a HUGE eye; a football icon next to the eye for scale |
| whale_vs_squid | Swirl of shadows, tentacles and bubbles in the dark: dramatic, no injury shown |
| sucker_scars | Close-up of the whale's skin with round ring marks; a magnifier |
| midnight_dark | Pitch black; Peelu's light switches OFF (`click`) |
| glow_show | Everything lights up: jellyfish, glowing dots, a siphonophore chain; "3/4" badge |
| angler_lure | Anglerfish (reuse/improve `Angler` from `LongTest.tsx`; attach the lure stalk to the top of its head, not its back), a small fish approaches the light → SNAP (`gulp`) |
| angler_teeth | Open mouth, inward-pointing teeth highlighted with arrows |
| angler_male | Magnifier finds the tiny male stuck on the female's belly (`boing`) |
| angler_fused | The tiny male stuck on her side, a little heart; beat 2: "Hamesha" with a lock icon (comedy) |
| gulper_eel | Thin eel whose mouth opens like a huge bag |
| abyss_floor | Flat muddy sea floor, cold blue, a fridge icon + thermometer "< 4°C" |
| dumbo | Pink Dumbo octopus flapping ear-fins (cute), slow hover |
| dumbo_record | The Dumbo next to a depth sign "~7,000 m" |
| whale_fall | Clean white whale skeleton on the floor, covered with colourful crabs, worms, fish: "a small city" |
| sea_pig | Round pink sea cucumbers walking on little legs (`boing`) |
| trench_edge | The floor ends at a cliff; Peelu peeks over into a black canyon; "Paatal Lok" sign |
| snailfish | Pale pink, soft tadpole-shaped fish swimming calmly; "8,336 m" record badge |
| snailfish_body | Wobbly jelly body; beat 2: an air-filled balloon gets squashed flat while the fish (no air bag inside) stays the same |
| pressure | A big white foam (thermocol) cup goes down on a line and comes back small (`crunch`); then a "1000x" badge at the trench floor |
| amphipod | Many small shrimp-like amphipods on the mud; beat 2: one giant one next to a 1-foot ruler |
| bottom | Peelu lands softly in the mud, dust puff (`stone`), meter shows 10,935 |
| trieste_1960 | Old grey bathyscaphe (Trieste) with two tiny people in the window; a crack appears (`glass`) |
| xeno_reveal | **Payoff:** Peelu's light reveals a lumpy, sponge-like blob as big as a palm; a hand icon for size; "Sirf 1 Cell!". `meter: false` = hide the depth meter here (it was found at 10,641 m in the nearby Sirena Deep, not at 10,935 m) |
| moon_vs_sea | Split: Moon with 12 tiny footprints vs a seafloor map ~30% lit, ~70% dark |
| question | Peelu in the middle, two big buttons "200 m" vs "11,000 m" |
| outro_surface | Peelu pops back to the sunny surface; left half only (end screen on the right) |

**Thumbnail** (`thumb` in the topic): 1280x720, Peelu small on the left, its headlight hitting a HUGE anglerfish face on the right, glowing lure circled in red, big yellow "11 KM NEECHE" + small white "Samundar Ki Gehraai" top-left. Must read on a phone at tiny size.

## 5. Build steps (code)
Work in this order; check each step before going on.

1. **Restore the long-video base from git** (read-only reference, don't restore the mythology files):
   `git show c2ed767:wildlib/epic.py`, `git show c2ed767:anim/src/epic/Epic.tsx`, `git show c2ed767:wild.py` (the `epic` command).
2. **`wildlib/long.py`** (new, based on `epic.py`):
   - Keep `narrate()`, but read **one Gemini take per voice part**, not per section: the topic's `voice_parts` = `[[0,1,2],[3,4],[5,6,7]]` (section indexes). Join all scenes of a part into one `_narrate_gemini` call; the scene splits/word timings come back per scene as usual, so the sections still drive chapters, music and scene timing. Join the 3 parts with a 0.7 s breath. A part may override the model with `"voice_parts_model": {"2": "gemini-3.8-flash-lite-tts"}`. Raise the HTTP timeout in `wildlib/gemini_tts.py` `synth()` from 180 s to 400 s for these long takes. Word timing of long takes already works in 30 s pieces (`align.CHUNK`).
   - **Don't waste requests:** keep the per-part cache (a re-run must not call Gemini again for a part whose text didn't change). On HTTP 429, stop at once (no retry loop): retrying burns nothing useful and the quota only resets after ~22 h. `make_music()` (procedural "deep" score, one per section, 2 s crossfades), `review()`, the render, and the final ffmpeg mux with `loudnorm=I=-14:TP=-1.5`.
   - Replace the mythology `STYLE` with: *"Read the following Hindi script aloud as a warm, curious Indian male storyteller narrating a cartoon ocean documentary for YouTube: full of wonder, friendly and conversational, a little playful on the funny lines, smooth continuous flow with only short natural pauses. Speak only the script."*
   - Remove `ranks`/`honours`/`SET_SFX`. Build each scene's sfx from the topic's `sfx` list with the same `"@word"`, `"@word:2"`, `"@word+0.3"` timing as `_sfx_times` in `wildlib/anim.py` (import and reuse it).
   - **No .srt** (Hindi channel). Run `hinglish_check` from `wildlib/anim.py` on all labels (flatten the sections into `{"scenes": [...], "lang": "hi"}` first) and refuse to render if any label has Devanagari.
   - Check the final file is 1920x1080 and fail otherwise. Print the total length, s/word per section and a warning if a section reads >20% slower than the others (lite model).
   - Write `build/<slug>/review.png` (one frame per scene) and `build/<slug>/hook.png` (frames at 0 / 0.25 / 0.5 / 1.0 s).
   - CPU: 1/4 of the cores at below-normal priority (same as `wild.py anim`); `--fast` only if the owner asks.
3. **`wild.py`**: add a `long` command: `wild.py long topics/<slug>.json [--prep] [--frames 0-300] [--scale 0.5] [--sections N]`.
4. **Remotion composition `anim/src/long/Long.tsx`** (new): 1920x1080, 30 fps, duration from props. Per scene: `<Sequence>` with a 0.5 s crossfade, slow camera move, the scene component from a `LONG_VISUALS` map, then the persistent **depth meter** and **label pill** (section 4), voice + music (volume ~0.16) + sfx `<Audio>` (as in the old `Epic.tsx`). Register `Long` and a `LongThumb` still (1280x720) in `anim/src/Root.tsx`.
5. **Scene art `anim/src/long/SeaScenes.tsx`** (new; split into 2-3 files if it grows past ~600 lines): the shared `Ocean` background (depth colours), `Peelu`, creature rigs, and the 46 scene components listed in section 4. Reuse helpers: `Eye`, `ip`, `lerp`, `tube` (`ElephantRig.tsx`), `Txt`, `INK` (`RaccoonRig.tsx`), `Globe` (`Globe.tsx`).
6. **Sound effects:** existing ones in `wildlib/sfx.py` cover the topic (whoosh, impact, click, pop, wobble, gulp, boing, chime, crunch, stone, glass). Optional: add a soft `bubbles` and a `sonar` ping in `sfx.py` (procedural, like the others) for dives and `sonar_click`.
7. Delete `anim/src/parts/LongTest.tsx` and its 2 lines in `anim/src/Root.tsx` once the art is moved.

## 6. Facts: all checked on the web (2026-12-23), corrections already in the script
Don't change these lines. If you edit any spoken line, keep it inside what this table allows.
| Line in script | Checked fact | Source |
|---|---|---|
| Everest in the trench, ~2 km of water above | Challenger Deep ≈ 10,935 m (NOAA 2021); Everest's summit would be under >2 km of water | [NOAA NCEI](https://www.ncei.noaa.gov/node/239), [Live Science](https://www.livescience.com/how-deep-is-the-mariana-trench) |
| Blue whale ~30 m, largest animal | "Largest animals ever to live"; up to ~110 ft (≈33 m) | [NOAA Fisheries](https://www.fisheries.noaa.gov/species/blue-whale) |
| Red disappears first, then orange, yellow; red animals look black | Correct order; red is camouflage in the deep | [NOAA red color](https://oceanexplorer.noaa.gov/facts/red-color.html), [NOAA animal color](https://oceanexplorer.noaa.gov/facts/animal-color.html) |
| "Arabon jeev" go up every night, biggest migration on Earth | Diel vertical migration, "billions and billions", largest migration | [NOAA](https://oceanexplorer.noaa.gov/facts/vertical-migration.html), [Scientific American](https://www.scientificamerican.com/article/greatest-migration-on-earth-happens-under-darkness-every-day/) |
| Lanternfish "arabon mein" | Very abundant (we do NOT claim "most numerous vertebrate", that wasn't confirmed) | [NWF](https://nwf.org/Magazines/National-Wildlife/2018/Dec-Jan/Animals/Vertical-Migration) |
| Barreleye: the "eyes" are its nose, real green eyes inside rotate up | MBARI 2009, depth ~460-800 m | [MBARI](https://www.mbari.org/animal/barreleye/) |
| Vampire squid: not vampire, not squid; covers itself with its arm webbing like a cloak; eats marine snow | Fixed: removed "ulta ho jaata hai" (not confirmed) | [Smithsonian Ocean](https://ocean.si.edu/node/109203), [MBARI](https://www.mbari.org/news/mbari-researchers-discover-what-vampire-squids-eat-its-not-what-you-think/) |
| Sperm whale: 2 km dive, breath-hold over an hour, among the loudest animal sounds | ~2,250 m record, up to ~90 min, clicks ~230 dB | [DOSITS](https://dosits.org/galleries/audio-gallery/marine-mammals/toothed-whales/sperm-whale/) |
| Giant squid up to 12 m, eye as big as a football | 12-13 m females; eye at least 27 cm | [NPR](https://www.npr.org/2012/03/15/148694025/just-how-big-are-the-eyes-of-a-giant-squid) |
| Whale vs squid fight never seen, proof = sucker scars | Scars from suckers on sperm whales are documented | [Smithsonian (Roper 1982)](https://repository.si.edu/bitstream/handle/10088/11334/iz_roper_1982.pdf) |
| ~3/4 of animals make light | Fixed: "76% of animals seen from the surface to 4,000 m" (Martini & Haddock 2017) | [Sci. Reports](https://pmc.ncbi.nlm.nih.gov/articles/PMC5379559/) |
| Anglerfish: tiny male fuses for life, shares blood (some species) | Confirmed | [UW / Science 2020](https://www.washington.edu/news/2020/07/30/deep-sea-anglerfishes-have-evolved-a-new-type-of-immune-system/), [NHM](https://www.nhm.ac.uk/discover/bizarre-love-life-of-the-anglerfish.html) |
| Gulper eel: mouth bigger than the rest of the body | Mouth ~11x the eel's volume; lives ~1,000-2,100 m (depth fixed to 2,100) | [WHOI](https://www.whoi.edu/ocean-learning-hub/ocean-facts/pelican-eel/) |
| Abyss water "fridge jitna, 4 °C se bhi kam" | Fixed: was "2-4 °C" (no exact source found), now a safe wording | general oceanography |
| Dumbo octopus: deepest octopus seen, ~7,000 m | 6,957 m, Java Trench (Jamieson & Vecchione 2020) | [Guinness](https://www.guinnessworldrecords.com/world-records/83167-deepest-octopus) |
| Whale fall = years-long feast | "Years" is safe (we don't say decades) | [Scientific American](https://www.scientificamerican.com/article/life-at-the-bottom-the-prolific-afterlife-of-whales/) |
| Sea pigs walk on leg-like tubes, gather at whale falls | Confirmed (1,000-6,000 m) | [MBARI](https://www.mbari.org/animal/sea-pig/) |
| Hadal = Hades, god of the underworld | Confirmed | [WHOI](https://whoi.edu/know-your-ocean/ocean-topics/how-the-ocean-works/ocean-zones/hadal-zone) |
| Snailfish at 8,336 m, deepest fish on camera | Fixed: filmed Aug 2022 (announced 2023), so no year is said; it was a small juvenile, near Japan | [UWA](https://uwa.edu.au/news/article/2023/april/scientists-break-new-record-after-finding-worlds-deepest-fish), [NHM](https://nhm.ac.uk/discover/news/2023/april/deepest-ever-fish-filmed-depth-8336-metres.html) |
| Snailfish: soft jelly body, no air bag inside | Fixed: replaced the made-up "hard breaks, soft bends" logic with the no-air explanation | (hadal snailfish have no swim bladder) |
| Thermocol cups shrink in the deep; ~1000x pressure at the bottom | Fixed: replaced the "plastic bottle becomes a ball" line with NOAA's real cup demo | [NOAA cups](https://oceanexplorer.noaa.gov/explorations/deepeast01/logs/sep14/media/cups.html), [NASA](https://science.nasa.gov/earth/earth-observatory/new-view-of-the-deepest-trench-77640) |
| Amphipods at Challenger Deep; one deep species ~1 foot long | Fixed: was "palm size at the bottom". *Alicella gigantea* up to ~34 cm (lives deep, not at Challenger Deep), small amphipods are common at Challenger Deep | [Frontiers 2021](https://www.frontiersin.org/journals/marine-science/articles/10.3389/fmars.2021.743663/full) |
| 1960: 2 people, 20 min at the bottom, a window cracked and the sub shook | Fixed wording: a Plexiglas window (entrance tunnel) cracked on the way down; crew safe | [US Navy History](https://history.navy.mil/about-us/leadership/director/directors-corner/h-grams/h-gram-041/h-041-6.html), [USNI](https://www.usni.org/magazines/naval-history/2020/february/triestes-deepest-dive) |
| Xenophyophore: one cell, over 10 cm, found "paas ki ek aur gehri jagah, saadhe das km se neeche" | Fixed: found at 10,641 m in the Sirena Deep (2011), not at Challenger Deep; cells often >10 cm | [Scripps](https://scripps.ucsd.edu/news/scientists-id-giant-amoebas-extreme-deep) |
| 12 people on the Moon; under 30% of the seafloor mapped | Fixed: was "1/4"; Seabed 2030 now says 28.7% | [Seabed 2030 / IHO](https://iho.int/en/global-seabed-mapping-reaches-new-milestone-as-five-million-square-kilometres-added-in-a-year) |
| Hook: "sabse neeche kya mila" | Fixed: no longer says "11 km par" (the payoff animal was found at 10.6 km) | |

Numbers in the voice script stay written as Hindi words.

## 7. Run order + checks
0. Facts are already checked (section 6). **Don't change any spoken line after the voice is made**: that costs one more request for the whole part.
1. `.venv\Scripts\python wild.py long topics/samundar_gehraai_hi.json --prep` → voice (3 requests) + music + props only. Do this first thing in the day, and don't make any other voice that day except the daily Short.
   - **Check:** total length ~6.5-7.5 min; listen to the start of each section (Gemini sometimes reads the instructions aloud; `align.hear` should cut them, but verify). If a section is cut, garbled or has a long pause, delete the cache of that part only and redo it (1 request). Expect ~2:10 + ~2:03 + ~2:42 ≈ 6.9 min. Part 3 is longer than any take we tested (2:26); if it fails, use 4 parts `[[0,1,2],[3,4],[5,6],[7]]`.
   - Quota: 3 requests normally, worst case ~5. On HTTP 429, put that part on another model (`voice_parts_model`, e.g. `gemini-3.8-flash-lite-tts`, which has its own quota) or wait for the reset; if the lite model reads >20% slower, add `"tempo"` (max 1.15) for that part only.
   - If a 2-2.5 min take keeps failing (cut off, timeout, garbled), fall back to smaller parts, e.g. `[[0,1],[2],[3,4],[5],[6,7]]` (5 requests).
2. Build the art scene by scene. Preview quickly: `wild.py long ... --frames 0-300 --scale 0.5`, and look at stills often.
3. **Frame-0 test:** open `build/samundar_gehraai_hi/hook.png`. A stranger must be able to say "Mount Everest being dropped into a giant ocean trench" from frame 0. It must be bright and colourful, Everest and the trench both big.
4. Full render: `wild.py long topics/samundar_gehraai_hi.json` (several hours in normal CPU mode; let it run).
5. **Before delivering, open `build/samundar_gehraai_hi/review.png` and the thumbnail and check:**
   - No text is cut at any edge, all text is inside the 16:9 safe area (section 4), and there is no Devanagari on screen.
   - Every creature is whole, recognisable and big enough, with nothing gory.
   - The depth meter number matches the story, and the label is readable on a phone.
   - The picture changes every 5-8 s, there are no frozen stretches, and the music isn't louder than the voice.
6. Delivery = `output/samundar_gehraai_hi/samundar_gehraai_hi.mp4` + `upload.md` + `thumbnail.png` only.

## 8. Upload pack (`upload.md`)
Use the topic's `upload` block. Long video, so it differs from Shorts:
- **Title:** no hashtags needed in the title (≤100 chars). Recommended: *Samundar Ki Gehraai Mein Kya Hai? 11 Km Neeche Ka Safar*.
- **Description:** the 2-3 lines from the topic + **chapters** (timestamps of each section start, first one `0:00`, at least 3 chapters, each ≥10 s) + the question + 3-4 hashtags. No list of tags in it.
- **Tags:** English letters only (in the topic). Category Education. Location: Mariana Trench. Playlist: "Samundar Ke Raaz". Audience: **Not made for kids**. Pinned comment: the question only.
- **Thumbnail:** the custom `thumbnail.png`.
- **End screen:** last 20 s → subscribe + best video. **Cards:** none needed.
- **Schedule (a first guess, not yet tested):** Sunday 12:00 PM IST; the daily Short stays at 2:00 PM IST. One long video a week.
- **Shorts link:** later, cut 1-2 vertical Shorts from this story (the anglerfish "pati chipak gaya" beat is the best one) and set this long video as their **Related video**, so Shorts viewers flow into it.
- Instagram: skip for the long video (Reels are vertical); use the Shorts cut instead.

## 9. After upload
Note at 48 h and 7 days: views, impressions CTR, average view duration and % viewed, the retention drop points (which second), traffic sources (search vs browse vs suggested vs Shorts), subs gained, comments. Give these to Claude when it's back, to log in `channel-performance-log` and decide the next "safar" (ideas: Amazon jungle ka rahasya, Antarctica, Sundarbans).
