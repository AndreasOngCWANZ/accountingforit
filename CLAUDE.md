# Amazing Stools: how we work (read this first)

A series of short animated videos that teach accounting (and later audit) to **software engineers with no accounting background**, told as one running story about **Amazing Stools Limited**. Built slowly, one bite-sized episode at a time. The user decides the story and numbers; I propose, show the numbers first, then build.

Keep user and project details out of any outside request. Confirm before anything outward-facing or hard to reverse.

## Where things live

| Path | What |
|---|---|
| `SERIES.md` | Series bible: company, episode map, revised arc. Update it when a decision is made. |
| `debit-credit/` | Episode 0, Debit and Credit (done). |
| `day-one/` | Episode 1, Day one (done, `day-one.mp4`, about 230 s). The reference build for everything below. |
| `day-two/` | Episode 2, The first stool. `NUMBERS.md` (all figures), `SCRIPT.md` (scene list and status). Built scene by scene: scenes 1 and 2 (2A story, 2B books) approved, clips in `day-two/out/`. The dwarf carpenter **George** (cap, ginger beard, apron, hammer) is the `carpenter` outfit in `day-two/toon/engine/people.js`; the wood supplier is **Tom's Timber**, run by June's uncle Tom (`TOM` in `day-two/toon/film.js`). |
| `bright-rovers-opening/`, `bright-rovers-closing/` | The channel's **opening** and **closing** scenes (see "Final assembly"). Do not edit or re-render them; only use the finished `.mp4`. `logo.webp`, `opening-scene-mockup.html` and the loose `bright-rovers-opening*.mp4` copies are working files for those scenes. |

Film library: `C:\Users\andreas.ong\lemo-opuscar` (`$LIB`), used through the `lemo-opuscar` skill. Read `$LIB/AGENTS.md` and `$LIB/DIRECTOR.md` (section 11 lists the deliverables) before building.

## The story and cast (fixed)

- Company: **Amazing Stools Limited**. Founder: **June** (girl). Auditor: a man with glasses and a suit. Bank: **Bank of Promises**. Carpenter: **George**. Wood supplier: **Tom's Timber** (June's uncle Tom). Everyone and everything is fictional.
- Day 1 facts: $100,000 raised; $40,000 in a transaction account (account 1010) and $60,000 in a **3-month deposit** (1020); share capital 3000.
- Price of a stool: **$20 plus GST** ($22 on the shelf).

## Series arc ("Follow the money")

Day 2 money out (journal, general ledger, trial balance, income statement, statement of changes in equity) -> Day 3 money back in (sales, receivables and the **subledger**, cost of goods sold, GST collected) -> Day 4 profit is not cash (**cash flow statement**, GST and super paid, loan repaid) -> Day 5 the cycle (month 2 at 80 stools, holiday boost needs cash).

**Parked on purpose:** audit planning (materiality, risk, assertions, sampling) and subledgers. Do not bring them back until the user asks. Audit episodes, when they come, are separate from the "day" episodes.

## Accounting conventions (keep consistent every episode)

- GST 10% on purchases, except wages and interest. GST paid is an asset ("GST receivable").
- Super 12% of wages, accrued as a liability (super payable). No PAYG withholding (simplified).
- Wages $500 a month, training $150 one-off (expense, not an asset), rent $200, electricity $40, workshop supplies $10 (DIY King), all plus GST where it applies.
- Machine "Universal Stool Maker": $10,000 plus $1,000 GST, all funded by an $11,000 bank loan at 3% paid straight to the seller (no cash leaves; interest $27.50 a month, shown as $28 unless the user says otherwise). Capitalised, depreciated straight line over 5 years ($167 a month, from the month it is used).
- Deposit earns 4% a year, **capitalised monthly** into the deposit account (interest income, no GST).
- Wood: 1 tonne contract, $1 a kg, delivered 100 kg a month, paid $100 plus $10 GST per delivery. The undelivered balance is a **commitment (a note), not a liability**.
- Inventory has two accounts: **Raw materials** and **Finished goods**. Production is Debit Finished goods, Credit Raw materials. Only wood moves into stool cost (labour and overheads stay as expenses; flagged as a simplification). Wood used in test stools is an expense, **R&D expenses** (6060; user's name, Day 2 scene 8): research is always expensed.
- Month 1 (Day 2): 50 stools, 1 kg each; 10 kg in R&D test stools, 50 used, 40 left. Month 2: 80 stools; wood stock builds (fine, for the holiday boost).
- The deposit counts as cash because it is 3 months. Net loss on Day 2 is (965); balance sheet totals 110,095. Full figures in `day-two/NUMBERS.md`.
- Statements must reconcile and be shown reconciling: loss -> equity, closing cash = balance sheet cash, loss -> operating cash, trial balance debits = credits.
- Open wording checks: "true and fair view" is UK/AU; bank confirmation is stronger evidence than a client-supplied statement; "GST" and "super" are Australian terms.

## How I work with the user

1. **Show numbers before planning a video.** Give assumptions, a journal, then the statements, as tables. Say what you assumed and what the user can change. Check every total balances before sending.
2. **Keep numbers small and the company profitable;** realism is not required. The user adjusts by "dividing by 10" and similar; apply it everywhere it matters and re-derive the totals.
3. When the user changes an input, restate what else moves (loss, balance sheet, trial balance, cost per stool, break-even) and flag mistakes I made earlier, plainly.
4. One decision at a time; recommend one option instead of listing everything.
5. Update `SERIES.md` and the episode's `NUMBERS.md` when a decision lands.

## Film method (from Day 1; reuse it)

- **Structure:** story, page, story. Mid-century Cartoon (toon) for the story beats; Sketchnote on the page for ledgers, statements and notes. A coloured block wipe between scenes.
- **Pipeline:** `tools/spec.py` (narration lines) -> `tools/build_voice.py 0.88` (Kokoro voice `bm_george`, en-gb, speed 0.88; writes `voice/voice.wav` and `timeline.json`; copy the timeline into `page/` and `toon/`) -> render the three segments with `tools/render.sh` (toon act 1, sketchnote page, toon act 3) -> `tools/mix.py` (voice, foley, synthesised score; levels voice 0, music -8, foley -11 dB) -> `tools/make_srt.py` -> concat -> `$LIB/core/render/mux.sh` to -14 LUFS.
- Every picture and sound keys off the master timeline by word anchors (`wt(id, key, n)`, `ls(id)`); never hard-code seconds.
- Voice pace slow. Subtitles burned in (English). Narration timing is **estimated**, since Whisper cannot be downloaded here; say so in the report.
- Custom characters in `toon/engine/people.js` (June, auditor, investors; props doc, case, envelope) and a two-bone `ik()` for hand-overs. Reuse them.
- The page takes about 13 minutes to render; render in segments and re-render only the tail when fixing the end.

## The chosen video method: Lemo-Opuscar (do not switch styles)

- **Always use the `lemo-opuscar` skill** (Skill tool) for any film work. It clones or updates the library to `C:\Users\andreas.ong\lemo-opuscar` and prints `LIB=`. Run `setup.sh deps` early and `setup.sh deps voice` for narration. Work from the project folder, with tools run as `cd "$LIB" && node core/render/...` and absolute project paths.
- **Styles chosen by the user ("it seems to work"):** **Sketchnote** (Canvas 2D: fineliner ink, marker, hand lettering along glyph skeletons, paper dot grid, camera moves) for ledgers, statements and notes; **Mid-century Cartoon** (`toon.js`: flat shapes, off-register colour, ink lines, rays, twos animation) for story beats and characters. Episode 0 used a toon intro plus a whiteboard body; Day 1 used toon, page, toon.
- **Page contract** for every render target: `window.READY`, `window.render(t)`, `window.DUR`, `window.EV`. Use `--q "from=..&to=.."` to render a slice by film time. Tools: `core/render/still.mjs` (stills and contact sheets), `video.mjs`, `events.mjs`, `mux.sh`.
- Library files are linked by absolute URL in pages (`/core/lib.js`); in scripts use `$LIB/...`, never `../..`.

## Voice over

**Narrator voice decision (user, 2026-12-12): Kokoro `af_heart` (American female, `en-us`, speed 0.88) from Day 2 scene 4 onward**, chosen for a more conversational feel. `tools/build_scene.py` uses it by default (`VOICE=bm_george` gives the old voice). Day 2 scenes 1 to 3 were re-voiced with af_heart on 2026-12-12 (user's request), so all of Day 2 has one narrator; Day 1 is still `bm_george`. `day-two/tools/scene_any.sh s01 ...` voices, renders and muxes any Day 2 scene on any machine. ElevenLabs "Johnny" was tried and dropped when the credits ran out (takes kept in `day-two/voice/el_s04/`). `build_scene.py` finds the library and project by itself, so it runs on any machine with `setup.sh deps voice`. The `bm_george` notes below describe the earlier episodes.

- **Engine:** Kokoro TTS via `core/tts/tts.py`, voice **`bm_george`**, language **`en-gb`** (British male), built with `python tools/build_voice.py 0.88` (speed **0.88**: the user wants the pace slow, "not too fast"). Use the library's `.venv` Python.
- The script lives in `tools/spec.py` as lines (a1.. for act 1, p1.. for the page, b1.. for act 3) with a lead-in pause before each; `build_voice.py` writes `voice/voice.wav` and `timeline.json` with line starts and estimated word times. Pictures key off those words.
- Lead-in pauses are tuned by hand (for example a long lead so a poster title can finish drawing before a wipe).
- Subtitles come from the same timeline (`make_srt.py` -> `subtitles_en.srt`) and are also burned in as washi-slip captions on the page.
- **Not verified by speech-to-text** (Whisper cannot be downloaded here), so word timing is an estimate. Always say so, and do a listening check when possible.
- Mix: voice 0 dB, music -8, foley -11, final -14 LUFS. Sound is synthesised (`core/audio/sfx.py`, `sampler.py`, `tools/mix.py`), with silence before key moments such as the green tick stamp. No third-party recordings.
- Narration style: short plain sentences for engineers, one idea per line, numbers spelled the way they are heard, one narrator (af_heart) from Day 2 scene 4 on.

## Story and script craft

Use the **story-craft-studio** skill whenever we write or revise a script, a scene's story or narration (user's request). It is installed per machine in `.claude/skills/story-craft-studio/` and kept out of git, because it holds licensed Pip Decks text for personal use and this repo is public. Andreas keeps the `.skill` package.

## Final assembly (once an episode is finalised)

Every finished episode is wrapped with the channel opening and closing, plus a credits card:

1. **Opening:** `C:\Mono\anime\bright-rovers-opening\bright-rovers-opening.mp4` (17 s, 1920x1080, 24 fps).
2. **Main video:** the episode (for example `day-one/day-one.mp4`), with a **fade in from black at its start and a fade out to black at its end** so it joins the opening and closing cleanly (fade video and audio together; about 1 s each, tune by eye and ear).
3. **Closing:** `C:\Mono\anime\bright-rovers-closing\bright-rovers-closing.mp4` (16 s, 1920x1080, 24 fps).
4. **Credits:** a card built from the episode's `CREDITS.txt`, placed **after the closing and held for 3 seconds**. Same size and frame rate, readable type, no narration; fade it in and out of black.

Order: opening, main (faded), closing, credits (3 s). Notes:
- Both scene files are 24 fps H.264; the closing's audio is 96 kHz mono, so convert every part to 48 kHz stereo AAC before joining (the opening and main video are already 48 kHz stereo).
- Fades: `fade=t=in:st=0:d=1,fade=t=out:st=<dur-1>:d=1` for video, `afade` for audio. Re-encode the join once (`concat` filter), then mux.
- Keep the loudness of the final file at -14 LUFS (measure after joining; the opening and closing have their own mix).
- Name the finished file `<episode>-final.mp4`; keep `<episode>.mp4` as the bare episode.
- Check stills at each join (end of opening, start and end of main, start of closing, credits) before delivering.
- Add the assembly to the episode's `build.sh` so it is repeatable.

## Scenes and pacing (Day 2 onward)

- Each episode is broken into numbered **scenes**, one event or idea each (for example "Hiring a new carpenter", "Buying a new machine"). The user guides what happens in each scene; do not invent the picture without their steer.
- **A 2 second gap between scenes** (no narration, a held or quiet picture) so the viewer can process each one. Do not rush; slow voice.
- Scene list lives in the episode's `SCRIPT.md`; keep its numbering in `tools/spec.py` line ids.

## Checks before delivery

- Contact sheets of stills for the page, each toon scene, transitions and the last frames; look for overlap of text, cut-off text, headless characters, hands covering numbers.
- Loudness -14 LUFS, peak under -1 dBFS. Grep the project for stray tool or model names.
- Deliver in the project folder: the film `.mp4`, `poster.jpg`, `youtube-cover.jpg` (1280x720), `subtitles_en.srt`, `CREDITS.txt` (assets and licences), `youtube.txt` (SEO title, description with real chapter times from the SRT, tags, hashtags, settings), `TREATMENT.md`, `build.sh`. Tell the user where they are and that they are responsible for the materials they use.

## Gotchas hit so far

- A very long Bash command is rejected on Windows: write the file with the Write tool, then run short commands.
- Windows Python needs `C:/...` paths, not `/c/...`.
- `film.js` must not redeclare names that `engine.js` already declares (`GLY`).
- Regex-patching `chars.js` once dropped `drawHead(...)`, leaving characters headless; look at stills after any patch.
- Sign text and long labels overflow: set a font size and `maxW`.
- Pointing fingers and stamps cover numbers; place them by checking stills.
- Hold the poster and final title long enough that the end wipe does not cut them off.

## Per-scene build (Day 2 onward)
Each scene is built and validated on its own: `sh day-two/tools/scene.sh s01` voices the scene (`tools/spec.py`, `build_scene.py`), renders `toon/` with `scene=s01`, and muxes `out/s01.mp4` (about -14 LUFS, ends with the 2 s gap). No music per scene; music and the final join (with the opening, closing, fades and credits) come at the end.
