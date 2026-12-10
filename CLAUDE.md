# WildLife: automated animal-facts video channel

The owner gives an order like "make a video about the octopus" and Claude does **everything**: research, script (English + Hindi), visuals, voice, captions, editing and upload text. The owner does not create anything manually.

## Channel strategy (agreed with the owner)
- **Content:** shocking or surprising animal facts ("B"), for a **global** audience. Indian animals are welcome, but videos must not be India-only.
- **Variety:** many different animals, plus wildlife sanctuaries and national parks around the world. Never build the channel around one animal.
- **Language (decided):** ONE video per topic with a **Hindi voice and English subtitles/on-screen text** (`wild.py` defaults: `--voice hi --text en`). Every scene still needs both `en` and `hi` text.
- **Format now:** YouTube Shorts, up to about 60 s. The owner disliked the plain fact-list look. Prefer **story-driven, cinematic** videos (`style`: captions `story`, grade `deep`/`warm`, transition `fade`, generated `music`, optional `counter`). Old topic files were deleted on 2026-12-09 (still in git history, e.g. `git show 6ee87ac:topics/serengeti_migration.json`); the next new topic becomes the template.
- **Monetization safety (YouTube inauthentic-content policy, July 2026):** every video needs its own story, facts and visuals. No near-identical template videos, no gore, nothing distressing.
- **Discuss before building:** when the owner asks for ideas or strategy, propose and wait for approval. Build only when given an order or a topic.

## Channels (2026-12-07)
The owner has **two YouTube channels: one Hindi, one English.** The owner says which channel when giving each story. **English channel: English voice + English subtitles/on-screen text.** **Hindi channel: Hindi Gemini Algenib voice + Hindi titles, and NO subtitles at all** (owner's order 2026-12-09, from ganga_dolphin_hi on; amur_falcon_hi was not redone): no caption box on screen, no subtitles.srt, no captions step in upload.md. `wildlib/anim.py` does this automatically for `lang: "hi"` (override with `style.captions`). The English channel keeps its bottom caption box and subtitles.srt. The mandatory rules below apply to both. **Voice for BOTH channels: Gemini Algenib** (owner decided 2026-12-08; other voices removed, don't offer samples).

## MANDATORY IN EVERY VIDEO (owner's standing order; the owner will not repeat these)
1. **Format 9:16, 1080x1920.** `wildlib/anim.py` checks the final file and fails otherwise.
2. **Voice: Gemini "Algenib" for both Hindi and English**, natural, frank and conversational, the whole script in one take, no long pauses (`MANDATORY_VOICE` in `wildlib/anim.py`, used automatically). Only change it if the owner asks.
3. **Length 30-40 s.** A long take is time-stretched automatically (pitch unchanged, at most x1.15). If it's still too long, shorten the script.
4. **On-screen text is never cut**, neither at the sides nor at the top or bottom (Hindi matras ि ी ं ँ and ु ू). Sizes are auto-fitted (`fitSize`, `paragraphSize`), and all gradient titles must use `gradientTitle()` in `Text.tsx` (its extra vertical room stops the matras being clipped). Text slightly smaller rather than bigger. **Phone safe zone (owner's order 2026-12-08):** text that sat right at the edges touched the phone border on mobile, because tall phones zoom a Short and cut ~110 px off each side, and YouTube's buttons and title bar cover the right side and the bottom. All text (titles, narration, captions, thumbnails **and scene labels in the visual components**) stays inside `SAFE_X`=170 px from each side, below `SAFE_TOP`=190 and above `SAFE_BOTTOM`=1490 (`Text.tsx`; same numbers in `wildlib/anim.py`). `text_check.png` and `review.png` draw this zone as red lines: no letter may cross them. **LOCKED:** the owner checked this layout on a phone and approved it (2026-12-08, wood_frog_en). Keep these numbers, the caption position and the text sizes exactly as they are; never widen or move them unless the owner asks.
5. **Before delivering, ALWAYS open `build/<slug>/text_check.png`** (full-size crops of every scene's title and narration and both thumbnails) and look at every word's top, bottom and sides. Fix any cut and re-render. Also look at `review.png`.
6. **Fonts (Google Fonts, in `Text.tsx`):** titles, big numbers and thumbnails in **Baloo 2** ExtraBold (rounded, friendly, with extra word spacing). Narration, captions and labels in **Mukta**. Both have Hindi and English letters, so they're used for both channels. Don't switch back to sharp fonts.
7. Never auto-play the video. Just give the path.
8. **Upload pack with every video** (owner's order 2026-12-08): every topic needs an `"upload"` block (3 titles, hashtags, tags, **no description** (owner 2026-12-09: Shorts don't need one; fact sources go to credits.md), location = where the story happened, playlist, pinned comment, thumbnail choice). `wildlib/upload.py` writes `output/<slug>/upload.md` in YouTube Studio's order with the channel's schedule time (Hindi 5:45 PM IST, English 10:00 PM IST) and checks YouTube's limits. **Tags are always in English letters, also on the Hindi channel** (Hindi words romanised: titli, jaanwar ke raaz); **titles are in English letters on both channels** (Hindi channel: Hinglish, e.g. "Lakhon Baaz Se Bhara Nagaland Ka Aasmaan"; owner's order 2026-12-09), and since Shorts only show hashtags from the title, `upload.py` packs each title with as many hashtags as fit in **100 characters** (emoji counted as 2), in order: `title_hashtags` (e.g. #shorts #topic #place) then `hashtags`. All hashtags in English letters, no spaces. Keep the title text short (about 40-60 chars) so 3-5 hashtags fit; `wild.py anim` refuses to start without it. Remake it alone with `wild.py upload topics/<slug>.json`. **Instagram (owner's order 2026-12-10, Hindi only):** the owner also runs a Hindi Instagram page; for `lang: "hi"` upload.md gets an "Instagram Reel" section (same mp4, post 1-2 h after YouTube, cover = thumbnail, caption = first title + comment question + 3-5 hashtags incl. #jaanwarkeraaz; override with `upload.instagram`). The English channel has no Instagram section. In the delivery message, give the recommended title, schedule time and the path to upload.md.

## HOOK RULES (from real results, 2026-12-09)
First upload results: the English wood-frog Short got 800 views but only **11.6% viewed vs 88.4% swiped away** (healthy is 60%+). Its first frame was dark, the frog small and static, with 4 text blocks. The Hindi channel's 784 subscribers came from old, different content, so YouTube barely tested the video in the Shorts feed. **Every new video must win the first second:**
- Scene 1 = the shock in **2-4 words** as the `title`, **no `sub`**, the animal **big** (filling much of the frame) and doing something, a **bright, colourful** mood (not night), and the voice says the claim from 0.0 s.
- The code does the rest automatically (`Story.tsx`): no scene has a narration paragraph at the top (owner's order 2026-12-09: the same words showed twice; only the caption box at the bottom shows the spoken words), the title is visible from frame 0 and slams in, the camera punches in from a close-up with a short shake, and a quick flash makes the first image pop. Text sizes, the safe zone and the caption position are unchanged (locked).
- Scene 1 must not look like any other video's (no reused hook visual).

## RETENTION + ENGAGEMENT RULES (owner's goal: views; set 2026-12-09, owner said "do what works")
The owner's only measure is views and YouTube success. Learned from a strong dramatic script a friend shared (2026-12-09). Use in every new script:
1. **Open loop in the hook.** Scene 1's spoken line = the shock + an unanswered question or promise ("...but that's not even the strangest part" / "...aakhir kaise?"). Pay it off only in the last 1-2 scenes, never in the middle.
2. **One re-hook at ~15-18 s.** A line that turns the story ("But here's where it gets crazy..." / "Lekin yahin kahani palat jaati hai...") so viewers don't swipe mid-video. Short direct-address words work: "Socho...", "Imagine...", "Aur phir?".
3. **Comment question = two options** the viewer can answer in one word ("Cheetah or pronghorn: who wins?" / "Aap kise chunoge, A ya B?"). Not open questions like "have you ever seen...".
4. **Series follow line** at the very end, after the question, in a few words: Hindi "Aise hi jaanwaron ke raaz ke liye follow karo", English "Follow for more wild animal secrets". The 30-40 s length still applies (about 5 words for this line).
5. **Myth vs truth twist** when it fits: "People think X... the truth is Y". It builds trust and gives a twist.
6. **Versus topics** now and then (animal vs animal, e.g. honey badger vs king cobra, mantis shrimp vs crab, cheetah vs pronghorn): a natural conflict, an easy two-option comment question, and the answer at the end. Each one still needs its own story and visuals (inauthentic-content policy). Useful visuals: split-screen face-off, power/stat bars that fill up.
7. **Visual change every 2-3 s.** Long scenes split into 2-3 visual beats inside one component (switch the drawing by `f / dur`), so the picture keeps moving.
8. **Voice tone per topic:** `style.tone` = `dramatic` (suspense, danger, battles), `wonder` (amazing abilities, migrations) or `funny` (silly, weird behaviour). Presets are in `TONES` in `wildlib/voice.py`. Without a tone, the old default style is used.

## Videos for other people (not our channels)
When the owner asks for a video for someone else (e.g. a friend's script): don't add it to `topics/` or commit it. Put the topic file in `output/<slug>/_source/`, set `"external": true` (no 30-40 s cap, no upload pack; all other mandatory rules still apply), and put temporary scene code in `anim/src/parts/`, then move it to `_source/` and undo the `Visuals.tsx` import after rendering. Example: `output/hanuman_vs_bali/_source/` (2:32, 24 scenes, reusable vanara/Ravan/Brahma characters with IK poses).

## HYBRID FORMAT (English channel test, 2026-12-10)
Both 2D-cartoon English Shorts stalled at ~15% viewed (wood frog 15.1%, pistol shrimp 14.3%) even with the stronger hook, so the English channel now tests **hybrid** videos: real free-licensed footage for the hook and the big moments, our own animation for the explainer parts. Template: `topics/bald_eagle_en.json`.
- Add `"queries"` (like the old footage format, with `"only": ["pixabay", "commons_video"]`), run `wild.py fetch topics/<slug>.json`, open `build/<slug>/candidates.png` and pick clips. A scene with `"clip": {"q", "pick", "start", "focus"}` plays that clip (cut, looped, cropped to 9:16 and muted by `_prep_clips` in `wildlib/anim.py`) under its `visual`, which is then a transparent overlay (e.g. `e_shade` = nothing, `e_count_*` = counter). `Footage.tsx` adds a dark band behind the title.
- Sources: Pixabay (key in `.env`) and Wikimedia Commons. Pexels has paused new API keys (2026-12-10). **Never use a clip tagged "ai generated"** (`_prep_clips` refuses it); YouTube would need the altered-content label for realistic AI footage. `upload.py` writes every clip's credit, licence and page into credits.md.
- Don't make a second video on an animal the channel already covered (e.g. pronghorn: `pronghorn_ghost_en`).

## CURRENT FORMAT (decided 2026-12-07): 2D animated Hindi Shorts
This replaces the footage-based format below for new videos.
- 2D flat-vector animation drawn in code (Remotion, `anim/`), style: dark warm backgrounds, glowing sun, particles, teal title card per scene, gold-border caption box (the only place the spoken words appear; no narration at the top) at the bottom. Original art only, so no copyright risk.
- **Hindi voice + Hindi on-screen text**, **30 to 40 s** (owner-approved range; about 70-100 words, 6-9 scenes, hook in the first 3 s, comment question at the end).
- Voice: Google Gemini TTS (key `GEMINI_API_KEY` in `.env`), owner wants a natural, frank, conversational voice. Set `style.voice.<lang>`: `engine: "gemini"`, `voice: "Algenib"` (owner chose Algenib for the monarch video; Achird and Charon also tested), optional `tempo` (e.g. 1.08) to speed speech without changing pitch when a take runs long, `max_gap` 0.4. The whole script is read in one take; `wildlib/align.py` (faster-whisper, run in a separate process because it crashes Remotion otherwise) gives word timings. Fallback without a key: edge-tts Madhur with `whole: true`, rate +8%. Write the script conversationally, few commas, never "...".
- On-screen text must never be cut: titles, narration and caption sizes are auto-fitted in `anim/src/parts/Text.tsx` (`fitSize`, `paragraphSize`). Still check `review.png` for any text touching the edges.
- Topic file: the newest file in `topics/` is the template (`format: "anim"`, per scene `hi`, `title`, `sub`, `visual`, `mood`, `highlight`, optional `counter`, `sfx`; `thumbs` for the 2 thumbnails).
- Visuals live in `anim/src/parts/Visuals.tsx` (`VISUALS` map). Animals in `Animal.tsx` (wildebeest, zebra, calf) and `Penguin.tsx`; Antarctic moods `ice`, `polar_night`, `polar_dusk`. A new animal or scene type means adding a component there; make each video's scenes different (inauthentic-content policy).
- Commands: `.venv\Scripts\python wild.py preview topics/<slug>.json` (fast half-size check, then look at `build/<slug>/review.png`), then `wild.py anim topics/<slug>.json`.
- Deliver `output/<slug>/`: `<slug>.mp4`, `subtitles.srt`, `thumbnail_1.png`, `thumbnail_2.png`, `upload.md` (everything for YouTube Studio, see rule 8), `credits.md`.

## How to fulfil an order ("make a video about X") — old footage format
1. **Research.** Use WebSearch. Each fact needs a reliable source (National Geographic, zoos, Wikipedia with citations, papers). Drop weak claims or soften them ("up to", "known to").
2. **Write `topics/<slug>.json`**, using `topics/king_cobra.json` as the template:
   - Scene 1 is the hook: the most surprising claim, under 3 s, with no intro.
   - Then one fact per scene. The last scene asks a comment question.
   - `head`: 1–3 word headline per language. `\n` makes a line break.
   - `queries`: name → `search` (Pexels/Pixabay), `commons_search` (scientific name works best on Wikimedia Commons), `must` (words that must appear in the file title or URL, to avoid wrong species).
   - `shots`: 1–2 per scene (2 for scenes over about 4 s). Optional per shot: `pick` (candidate index), `mode` (`cover`/`fit`), `focus` ([x,y] 0..1 crop point), `start` (seconds into a video clip).
   - Hindi must be natural spoken Hindi (Devanagari), not a word-for-word translation.
3. **Run `.venv\Scripts\python wild.py fetch topics/<slug>.json`**, then open `build/<slug>/candidates.png` and check every candidate is the right animal, good quality and not gory. Set `pick` to choose the best one for each shot.
4. **Run `.venv\Scripts\python wild.py render topics/<slug>.json`**, then look at `build/<slug>/review.png`. Check the subject is visible and not cropped badly, and the subtitles are readable and in sync. Fix the problem (`pick`/`focus`/`mode`) and re-render; cached work is reused.
5. **Deliver:** `output/<slug>/<slug>.mp4` and `metadata.md` (titles in both languages, description, hashtags, **required credits**, tags).

## Copyright rules for visuals
Only free-licence sources: Pexels, Pixabay, Wikimedia Commons (CC0, PD, CC BY, CC BY-SA). Prefer public-domain US government footage (NOAA, NPS, USFWS). `media.RISKY` filters out broadcaster/TV/archive material, which is the most likely to be in Content ID. Always keep the credits in the description. AI-generated clips need an API key (not set up yet) and YouTube's "altered or synthetic content" label.

## Pipeline facts
- `wild.py`: the command-line entry point. `wildlib/`: `media.py` (search and download), `voice.py` (edge-tts neural voice with word timings), `render.py` (photo camera motion, video crop, ASS captions, ffmpeg assembly).
- Visual sources: Wikimedia Commons photos (no key; CC/PD only, with attribution written to the metadata). Pexels and Pixabay **videos** need free keys in `.env` (`PEXELS_API_KEY`, `PIXABAY_API_KEY`); they are skipped when missing.
- Wikimedia rate-limits downloads (HTTP 429). `_download` backs off. Never reuse a downloaded file after the candidate list changes: delete `build/<slug>/media` instead.
- Background music: drop royalty-free tracks (for example from the YouTube Audio Library) into `music/`. One is picked per video, or set `"music": "<file>"` in the topic.
- Voices and fonts are set in `wildlib/config.py` (`LANGS`).
- Python is in `.venv`. ffmpeg comes from `imageio-ffmpeg` (with libass, so Hindi text shapes correctly).
