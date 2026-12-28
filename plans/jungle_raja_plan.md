# Long video 5 plan: "Jungle Ka Asli Raja Kaun?" (Hindi, 16:9, first long one in 3D)

**Upload:** Sunday 2027-01-03, 12:00 PM IST. Script: `topics/jungle_raja_hi.json` (8 sections, rewritten 2026-12-28 so round 1 starts at ~0:30). Facts web-checked 2026-12-28 (sources in the topic). Script approved 2026-12-28; 20 of 43 scenes and all rigs built, stills waiting for approval.
**What it tests:** the 3D look on a long video (dino avg view 2:38, amazon 2:24, both CTR 2.8% with thumbnails made elsewhere).

## Order
1. Owner OKs the script.
2. `anim/src/three/JungleRaja3D.tsx`: one shared 1920x1080 world, `jr_*` visuals, posed per frame like `Haathi3D.tsx`. Keep the locked v4 light, colours and fur.
3. `wildlib/long.py` + `Long.tsx`: pass `three` and `--gl=angle` (only `anim.py` does this so far); register `jr_*` and `jr_thumb`.
4. About 12 stills with fake word times, every character fully in frame -> owner's yes.
5. Voice: ONE Gemini request. Check the cut at the start and that the hook survived.
6. Render at normal CPU, check hook/review/thumbnail, write upload.md by hand (chapters, 3 `thumb_prompts`, end screen -> Ice Age).

## Rigs
- Ready: lion, lioness, elephant, bee, mouse, farmer, hive fence, speaker, savanna, `Pill`.
- New: hyena (gang by instancing one body), crocodile, hippo, rhino, river with a bank, crown.
- Small and far away: giraffe, zebra, leopard for `jr_run`.

## Staging notes
- Frame 0: the lion runs at the camera hugging the crown, five animals right behind him. A new picture every 2-3 s for the first 30 s (`jr_enemies` = one hard cut per enemy on its word).
- The crown is always visible and lands on the new head on the word "ताज".
- Bhinnu is somewhere in every round (whistle, scorecard), so her win over the elephant pays off.
- No blood and no bites: rivals step back, the crown changes hands.
