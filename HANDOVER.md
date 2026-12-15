# Handover: Amazing Stools (Accounting for IT)

> Historical note (2026-12-12). `CLAUDE.md` is now the current guide (af_heart voice, cloud tools, monthly episodes, assembly, YouTube); where this note differs, `CLAUDE.md` wins.

Date: 2026-12-12. Read `CLAUDE.md` first (the working rules, accounting conventions, film method), then `SERIES.md` (series bible), then `day-two/NUMBERS.md` and `day-two/SCRIPT.md`.

## What this is
A series of short animated videos teaching accounting (later audit) to software engineers with no accounting background, told as one story about **Amazing Stools Limited** (founder June, an auditor, Bank of Promises). Built slowly, one bite-sized scene at a time. The user decides the story and numbers; propose, show numbers first, then build.

## Status
| Item | State |
|---|---|
| Episode 0 `debit-credit/` | Done |
| Episode 1 `day-one/` | Done (230 s, -14 LUFS, poster, cover, SRT, CREDITS.txt, youtube.txt, build.sh) |
| Episode 2 `day-two/` | In progress, scene by scene |
| Day 2 scene 1 (where will the money go) | Approved |
| Day 2 scene 2 (hire a carpenter: 2A story, 2B books) | Approved |
| Day 2 scene 3 (training: 3A story, 3B books) | Approved (user will supply the clip) |
| Day 2 scene 4 (machine on an $11,000 loan: 4A story, 4B books) | Built 2026-12-12 in a cloud session (Kokoro af_heart, the new narrator; conveyor belts added). **Approved and locked** 2026-12-12 |
| Day 2 scenes 5 to 15 | Not started. The user steers each scene |
| Music, opening/closing join, credits, deliverables | Not started (done once the episode is finalised) |

Scenes 1 to 3 were re-voiced with af_heart on 2026-12-12 (clips in `day-two/out/s01.mp4` .. `s03b.mp4`, awaiting a listen). Scene 5 (first wood delivery from Tom's Timber, June's uncle; carpenter named George; commitment note) built 2026-12-12, awaiting review. Scene 6 (rent to Mrs Lee, power from Sparky Power; loss (950), balance sheet 110,110) built 2026-12-12, awaiting review; 5B also still awaits review. Scene 7 (DIY King supplies, sausage sizzle as a personal expense; loss (960), balance sheet 110,100) built 2026-12-12, awaiting review; 5B and 6B also await review. Scene 8 (George's test stools as R&D expenses, then 50 stools; loss (970), balance sheet 110,090) built 2026-12-12, awaiting review. Scene 9 (interest in and out: deposit +200 capitalised, loan interest $28 paid, loan interest-only for now; loss (798), balance sheet 110,262) built 2026-12-12, awaiting review. Scene 10 (depreciation as a month-end adjustment; straight line vs accelerated; loss (965), balance sheet 110,095) built 2026-12-13, awaiting review. Scene 11 (general ledger, all-cash tracker 99,122, first look at the cash flow statement) built 2026-12-14, awaiting review. Scene 12 (trial balance, all 20 accounts, 111,427 each side; a checksum that cannot catch a missing entry) built 2026-12-14, awaiting review. Episode 2 is now July (calendar decision 2026-12-14); all clips re-rendered. Scene 13 (income statement grouped, balance sheet with the loss flowing in, changes in equity reconciling) built 2026-12-14, awaiting review; the balance sheet moved into scene 13. Scene 14 (where did the money go?, the July finale) built 2026-12-14, awaiting review. Stools sell for $30 + GST from August; no price shown in July. Scene 14C (the July 2026 financial statements) built 2026-12-15. Next step: Andreas's review of July, then the final assembly (opening, fades, closing, credits) and deliverables. Never push .mp4 files; deliver clips through the project files folder. Remaining scenes are listed in `day-two/SCRIPT.md`.

## IMPORTANT: videos are not in git
`*.mp4` is git-ignored. The repo has the sources, voice wavs, timelines and stills, but **not** the rendered clips (`day-one.mp4`, `day-two/out/scene0*.mp4`, the Bright Rovers opening and closing mp4s). Copy those by hand to the new machine, or re-render:
- Opening and closing scenes: `bright-rovers-opening/` and `bright-rovers-closing/` hold their sources, but CLAUDE.md says do not edit or re-render them. Copy the two finished mp4s across: `bright-rovers-opening/bright-rovers-opening.mp4` and `bright-rovers-closing/bright-rovers-closing.mp4`. Final assembly needs them at those paths.
- Day 2 clips re-render with the commands below (3B takes 15 to 20 minutes).
- `day-one/day-one.mp4` rebuilds with `day-one/build.sh`.

## Setting up the new computer
1. Install Node, ffmpeg, Python, git (the setup script lists what is missing).
2. Clone this repo. The project was at `C:\Mono\anime`.
3. Get the film library **Lemo-Opuscar** (github.com/lemomo-ai/lemo-opuscar) through the `lemo-opuscar` skill (kept in `.claude/skills/`): `sh .claude/skills/lemo-opuscar/scripts/setup.sh`, then `... deps` and `... deps voice`. It clones to `~/lemo-opuscar` and prints `LIB=`.
4. **Paths are hard-coded** in `day-two/tools/scene.sh`, `scene_page.sh`, `build_scene.py`, `day-one/build.sh` and others: `C:/Users/andreas.ong/lemo-opuscar` (library) and `C:/Mono/anime` (project). Change them to the new locations (search for `andreas.ong` and `C:/Mono`). Easiest is to keep the project at `C:\Mono\anime` and set the library path once.
5. Run tools with the library's `.venv` Python; Windows Python needs `C:/...` paths.

## How to build a Day 2 scene
Per scene, from `day-two/`:
- Toon scene (story): `sh tools/scene.sh s03a`
- Page scene (ledgers): `sh tools/scene_page.sh s03b` (slow; run in the background)
- Voice and timing: `tools/spec.py` holds the narration lines per scene (SCENES), the end gap (GAPS, default 2.0 s) and sound effects (SFX). `tools/build_scene.py <scene> 0.88` writes `voice/<scene>.wav` and the timeline, copying it to `toon/` and `page/`.
- **Re-run `build_scene.py` for the right scene before any page re-render**: page renders read `page/timeline.json`, and a background build for another scene overwrites it.
- Toon scenes live in `toon/film.js` (a `SCENES` registry; helpers shared). Characters are in `toon/engine/people.js` (June, auditor, carpenter, investors, `ik()` hand-overs). Page scenes are `page/film_<scene>.js` on top of `page/engine.js`.
- Check stills before and after rendering: `cd $LIB && node core/render/still.mjs <project>/page <times> --q "scene=s03b" --out <dir> --prefix p_`, then make a contact sheet with `core/render/sheet.py`. Look for overlapping text, cut-off text, headless characters, hands over numbers.
- Output clips go to `day-two/out/sceneNN?.mp4`, about -14 LUFS, ending with the 2 s gap. No music per scene.

## Decisions the user has made (beyond CLAUDE.md)
- Styles stay Sketchnote (page) and Mid-century Cartoon (story); do not switch.
- Voice: Kokoro `af_heart` (en-us, speed 0.88) from Day 2 scene 4 on; earlier scenes used `bm_george`, en-gb, speed 0.88.
- The carpenter is a stocky dwarf (cap, ginger beard, apron, hammer). Approved.
- Scene 3 machine: "Universal Stool Maker", conveyor belt in on the left, tall box with a Star Trek style panel, belt out on the right; he loads wood, a stool comes out, he sits on it and smiles, then the camera zooms in and cuts to the books.
- The money tracker appears at scene 11 (journal to general ledger), not before.
- No visible marker or pen is drawn on the page scenes (Day 1 and Day 2 pages draw themselves). The user does not mind; keep consistent.
- Audit planning (materiality, risk, sampling) and subledgers are parked until the user asks.
- Day 2 theme "money out"; the cash flow statement is held for Day 4.

## Known minor points
- Narration timing is **estimated** (Whisper is not available); always say so and suggest a listening check. None of the Day 2 clips has been listened to.
- Scene 3B: the "The entry balances" caption sits over the journal's total row, and the balance sheet ribbon overlaps the edge of the box above. Accepted for now; a re-render fixes it.
- Scene 3A: the seated carpenter's lap looks slightly odd; accepted.
- 2A and 2B each include their own 2 s end gap, so the join inside scene 2 may need trimming at assembly.
- Day 2 totals to check at the end: net loss (965), balance sheet 110,095, trial balance 111,427 each side (after the $11,000 loan). Scene 3 running numbers: loss (710), equity 99,290, balance sheet 99,350.

## Final assembly (when Day 2 is finalised)
Opening (17 s), main video with 1 s fade in and out, closing (16 s, convert audio to 48 kHz stereo), credits card (3 s, from `CREDITS.txt`), output `day-two-final.mp4` at -14 LUFS. Details in CLAUDE.md. Deliverables list: film, `poster.jpg`, `youtube-cover.jpg` (1280x720), `subtitles_en.srt`, `CREDITS.txt`, `youtube.txt`, `TREATMENT.md`, `build.sh`.

## Repo layout
`CLAUDE.md`, `SERIES.md`, `HANDOVER.md`; `debit-credit/` (ep 0); `day-one/` (ep 1); `day-two/` (`NUMBERS.md`, `SCRIPT.md`, `tools/`, `toon/`, `page/`, `voice/`, `out/` with `chk/` review stills); `bright-rovers-opening/`, `bright-rovers-closing/` (channel scenes); `.claude/skills/lemo-opuscar` (the skill).
