# Long video 4 plan: "Ice Age Ke Daitya" (Hindi, 16:9 cartoon)

**Upload:** Sunday 2027-01-03, 12:00 PM IST. Playlist "Peelu Ka Safar". Sequel to `dinosaur_hi` (27 Dec): put this video in the dino video's end screen and the dino video in this one's.
**Script:** `topics/ice_age_hi.json` is DONE (8 sections, 42 scenes, ~880 words like the dino video, so ~5:30). Facts web-checked 2026-12-25, sources in the topic. Owner has NOT approved the script yet: show it first.
**Open loop:** hook = "pyramid ban chuke the, tab bhi mammoth zinda the" + "scientists unhe wapas laane ki koshish kar rahe hain"; paid off in "Kaise Khatam Hue?" (Wrangel island, ~4,000 years ago) and "Aaj Ki Duniya" (woolly mouse). Ending = real split question "mammoth wapas aaye: Haan ya Na?".

## Cheap build order (saves credits)
1. Owner OKs the script (read aloud the Hinglish summary, change lines if asked).
2. Write `anim/src/long/IceRigs.tsx` (new rigs + snow background) and `anim/src/long/IceScenes.tsx` (42 scenes), register `ICE_VISUALS` + `IceThumb` in `Long.tsx` exactly like `DINO_VISUALS` / `DinoThumb` (lines 6-7, 65, 328).
3. Stills before voice: a scratch script like the dino one (`lstill.cjs`, not kept: bundle `anim/src/index.ts`, render the `Long` composition with fake word timings ~0.3 s/word). ~12 stills, owner's yes.
4. Voice = ONE Gemini request (`voice_parts: [[0..7]]`, Algenib). Expect the ~20-30 s read-aloud of the English style line at the start: check `align.hear` cut it and NOT the hook (`<take>.wav.orig.wav` keeps the uncut take). Whisper with 1 worker (7.8 GB RAM).
5. `.venv/Scripts/python wild.py long topics/ice_age_hi.json` (owner asked for all cores this time: add `--fast` only for this video if they say so again). Check hook.png, review.png, thumbnail, per-section s/word.

## Rigs: reuse vs new
| Need | Source | Work |
|---|---|---|
| Peelu time machine | `PeeluTM` (DinoRigs) | reuse |
| Clock / route badge | `DinoClock`, `DinoRoute` pattern, `route` in topic | copy, new labels |
| Mammoth | `ElephantSide` (DinoRigs) | NEW `Mammoth`: ElephantSide + brown shaggy fur fringe, small ears, hump, long curved tusks, short tail |
| Asian elephant (cousin) | `Elephant` (parts/ElephantRig) / `ElephantSide` | reuse |
| Narmada maha haathi | `ElephantSide` with straight tusks, s x1.6, grey | small tweak |
| Sabertooth (Smilodon) | `Tiger` (parts/ElephantRig) | NEW `Smilodon`: tan, no stripes, bobtail, 2 long fangs, jaw that opens to 120° |
| Giant sloth | none | NEW `GroundSloth`: bear-like body, long claws, standing on hind legs |
| Modern sloth (hanging, snoring) | none | small, reuse GroundSloth colours |
| Glyptodon | `Turtle` (DinoRigs) | NEW `Glypto`: dome shell with hex pattern, tail club |
| Woolly rhino | none | NEW `WoollyRhino`: Mammoth fur trick + 1 m horn |
| Humans with spears | `Human` (parts/RaccoonRig) | reuse, fur clothes colour |
| Woolly mouse | `Shrew` (DinoRigs) | add fluffy fur |
| Bones / fossil | `Bone`, `Skeleton` | reuse |
| Asteroid (callback) | `Asteroid` | reuse |
| Backgrounds | `Prehist` (jungle) | NEW `IceLand`: pale blue sky, snow ground, ice sheet wall, tundra grass; tones `snow`, `steppe`, `melt`; plus `Desert` + pyramid for the hook/ending, `TarPit`, Narmada river bank (warm India) |

## Scene notes (visual = what the eye sees; action on the spoken word)
**Hook (stop 0)**
- `ice_hook`: FRAME 0 = big woolly mammoth walking past an Egyptian pyramid under a hot sun, snow still on its fur, a confused camel watching. Impact on "मैमथ" (mammoth trumpets, sand puffs). Frame-0 test: "a hairy elephant next to a pyramid".
- `ice_back`: lab bench, a test tube glows, a small mammoth silhouette inside, "?" pops.
- `ice_peelu`: PeeluTM lands in snow, kid peeks out shivering, scarf appears.
- `ice_route`: route badge with 5 stops lighting up one by one.
**Barf Ki Duniya**
- `ice_clock`: Peelu's clock dial spins back (rewind sfx), counter "66,000,000 -> 20,000".
- `ice_shrew`: Shrew pops out of a burrow, grows into a big mammal silhouette (morph by f/dur).
- `ice_sheet`: wide shot, a 3 km ice wall with a tiny Peelu at its foot, height arrow "3 KM".
- `ice_sea`: side cut of the sea; water level drops 120 m, a beach appears.
- `ice_bridge`: small globe-like map, Asia and America joined by a land strip; animals + humans walk across.
**Mammoth (stop 0)**
- `ice_herd`: herd of 3-4 mammoths on a snowy steppe, a baby in the middle.
- `ice_size`: mammoth beside a modern elephant outline + a man, height bar "3 M", weight pill "6 TON".
- `ice_tusks`: tusks highlighted, a small car slides under them, ruler "4 M".
- `ice_coat`: X-ray-style cutaway: fur, fat layer, small ear vs big African ear (cartoon labels "Baal", "Charbi", "Chhote Kaan").
- `ice_snow`: mammoth sweeps snow with tusks, grass shows (crunch on "हटाता").
- `ice_lyuba`: a reindeer herder in fur finds a sleeping baby mammoth in the ice; name tag "Lyuba" + "40,000 Saal". Keep it gentle (looks asleep).
**Sabertooth (stop 1)**
- `ice_saber`: bushes shake, Smilodon head pops out, fangs gleam (sting on "सेबरटूथ").
- `ice_fangs`: magnifier on the fangs, a pencil beside them, "18 CM".
- `ice_gape`: protractor arc: Smilodon jaw 120° vs lion 65° side by side (creak).
- `ice_nottiger`: Smilodon next to a tiger, red X on a "Tiger" label (buzz), family tree branch ends.
- `ice_hunt`: Smilodon waits behind a rock, pounces on a bison: dust cloud only, cut away before contact. NO blood.
- `ice_tar`: black bubbling tar pit, a mammoth leg stuck, bones in a museum case "Hazaaron Haddiyan".
**Ajeeb Daitya (stop 2)**
- `ice_sloth`: giant ground sloth standing on hind legs pulling a tree branch, Peelu tiny below.
- `ice_slothnow`: split: tiny modern sloth hanging upside down snoring (snore) vs giant one, weight pill "4 TON".
- `ice_glypto`: Glyptodon walks in beside a car outline of the same size.
- `ice_shelter`: two cartoon cave people sit under an empty Glyptodon shell in the rain ("Kehte Hain..." tag).
- `ice_rhino`: woolly rhino charges through snow, horn ruler "1 M" (impact).
**Bharat Ka Maha Haathi (stop 3)**
- `ice_india`: map of India warm green, a mammoth tries to enter and sweats, turns back.
- `ice_narmada`: Narmada river bank, the maha haathi walks in, huge (stone).
- `ice_scale`: scale: 1 Narmada haathi = 3-4 modern elephants on the other pan, "20 TON?" with the "?".
- `ice_bone`: one broken thigh bone with a magnifier, "Sirf Ek Haddi" + a "?".
- `ice_valley`: fossil dig on the river bank, labels "Narmada", "Godavari".
**Kaise Khatam Hue?**
- `ice_melt`: sun grows, snow melts, icicles drip (wobble).
- `ice_grass`: grassland turns to forest/swamp, mammoth looks for grass, empty belly.
- `ice_humans`: humans in fur with spears walking over a hill (no hunting shown).
- `ice_debate`: two cards "Garmi" vs "Insaan", gavel on "दोनों", both light up.
- `ice_island`: small snowy island alone in the sea, a few mammoths on it.
- `ice_pyramid`: CALLBACK to the hook frame: the island mammoth on the left, pyramids on the right with a timeline "4,000 Saal Pehle" (chime).
**Aaj Ki Duniya (stop 4)**
- `ice_today`: Peelu warps back to a modern Indian street (whoosh).
- `ice_cousins`: Asian elephant + mammoth ghost outline side by side; small sloth + armadillo.
- `ice_mouse`: a fluffy long-haired mouse pops in a lab (pop), "Mammoth Ke Jeen" label.
- `ice_lab`: elephant mom + a "?" baby mammoth silhouette, calendar "Kuch Saal?" with a "?".
- `ice_end`: mammoth on the left, two big buttons HAAN / NA, Peelu between them.

## Thumbnail (`ice_thumb`, 1280x720)
Huge woolly mammoth on the right next to a small pyramid, Peelu time machine on the left with the kid peeking, sabertooth peeking from a snow bank at the bottom. Text: top "Pyramid Ke Zamane Mein", big "MAMMOTH?". Ring the pyramid + mammoth pair. Test & compare: also make an asteroid-to-ice variant later if wanted.

## Shorts that can feed it (optional, later)
"Kya Mammoth Wapas Aayega?" (woolly mouse) or "Pyramid Ke Time Bhi Mammoth Zinda The" with Related video = this long video.
