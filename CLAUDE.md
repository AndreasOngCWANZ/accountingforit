# Amazing Stools: how we work (read this first)

A series of short animated videos that teach accounting (and later audit) to **software engineers with no accounting background**, told as one running story about **Amazing Stools Limited**. Built slowly, one bite-sized scene at a time, one episode per month of the company's life. The user decides the story and numbers; I propose, show the numbers first, then build.

Keep user and project details out of any outside request. Confirm before anything outward-facing or hard to reverse.

## Where things live

| Path | What |
|---|---|
| `SERIES.md` | Series bible: company, calendar, episode map, arc. Update it when a decision is made. |
| `debit-credit/` | Episode 0, Debit and Credit (done, re-voiced with af_heart). `build.sh` does voice, intro, render, mix and the full cut. |
| `day-one/` | Episode 1, Day one (done, re-voiced with af_heart, about 192 s). Wrapped by `episode-1-assembly/assemble.sh` (`MAIN=...`). |
| `day-two/` | Episode 2, **July** (done, 14 scenes; final cut 32:13). `NUMBERS.md` (all figures), `SCRIPT.md` (scene list and status), `CREDITS.txt`. Scenes build with `tools/scene_any.sh`; the final cut with `assembly/assemble.sh`; zoom-outs with `assembly/flow_shots.sh` and `page/flow.js`. The carpenter **George** is the `carpenter` outfit in `day-two/toon/engine/people.js`; uncle Tom is `TOM` in `day-two/toon/film.js`. |
| `august/` | Episode 3, **August** (planned, not built): `NUMBERS.md` (checked by `tools/aug_numbers.py`), `SCRIPT.md` (scenes, hook sheet, open questions). |
| `october/` | Episode 5, **October** (all 11 scenes built and assembled; `assembly/assemble.sh`): `NUMBERS.md` (checked by `tools/oct_numbers.py`), `SCRIPT.md` (scenes, hook sheet, decisions). |
| `november/` | Episode 6, **November** (plan approved, part 1 built): `NUMBERS.md` (checked by `tools/nov_numbers.py`), `SCRIPT.md` (scenes, hook sheet, lease explainers, decisions). |
| `bright-rovers-opening-v2/` | **Channel opening** (17 s): `audio-opening.mp4` (used) and `silent-opening.mp4`, kept in git. |
| `neon-opening/` | **"Made with Claude" neon credit card** (9.5 s), `neon-opening-audio.mp4`, kept in git. **Not used from Episode 6 on** (Andreas, 2026-12-30); it is only in Episodes 0 to 5. |
| `closing-toon/` | **Channel closing** (toon June clicking subscribe, bell, like, share; af_heart voice): `closing-audio.mp4`, kept in git. |
| `episode-1-assembly/` | `assemble.sh` for Day One and `credits_card.py` (the credits card for every episode). |
| `tools/listen.py` | Listens to a clip with Whisper and compares it with the script (`tools/LISTEN.md`). |
| `tools/score.py` | The series background music (approved v3). |
| `youtube/` | YouTube packages per episode (`epN-*.md`), covers (`make_cover.py`, `covers/`), and the steps in `youtube/README.md`. |
| `bright-rovers-opening/`, `bright-rovers-closing/`, `bright-rovers-closing-v2/` | **Old** opening and closings, kept for history. Do not use: the Art Deco closing v2 was rejected. |
| `HANDOVER.md` | Handover note from 2026-12-12 (moving to a new PC); older than this file. Where they differ, this file wins. |

Film library: Lemo-Opuscar, cloned by the `lemo-opuscar` skill to `~/lemo-opuscar` (`$LIB`; on Andreas's PC `C:\Users\andreas.ong\lemo-opuscar`). Read `$LIB/AGENTS.md` and `$LIB/DIRECTOR.md` (section 11 lists the deliverables) before building.

## Calendar and episodes

- The company was set up in **June**; its year ends on **30 June** (hence the Day 1 audit). Day 1 sits in June.
- Episodes are **monthly** from Episode 2: Episode 2 = **July** (first month of the financial year), Episode 3 = **August** (first sales), and so on. Say "July", "at 31 July", "next month", not "day 2".
- Episode numbers: 0 Debit and Credit, 1 Day One, 2 July, 3 August.

## The story and cast (fixed)

- Company: **Amazing Stools Limited**. Founder: **June** (girl). Auditor: a man with glasses and a suit. Bank: **Bank of Promises**. Carpenter: **George**. Wood supplier: **Tom's Timber** (June's uncle Tom). Everyone and everything is fictional.
- Day 1 facts: $100,000 raised; $40,000 in a transaction account (account 1010) and $60,000 in a **3-month deposit** (1020); share capital (account 3000).
- Price of a stool: **$30 plus GST** ($33 on the shelf) from August, the first sales month (was $20 + GST). No price is shown in July.

## Series arc ("Follow the money")

July money out (journal, general ledger, trial balance, income statement, balance sheet, changes in equity, a first look at the cash flow statement) -> August money back in (sales, receivables, cost of goods sold, GST collected) -> later months: profit is not cash (full **cash flow statement**, GST and super paid, loan repaid), then the cycle (80 stools a month, the holiday boost needs cash).

**Quizzes dropped from part 2 on (Andreas 2026-12-17: "No need for quiz anymore. Just show the journal allocations as per normal"); part 1 stays as approved.** Old quiz rules, for part 1 only: (August onward, Andreas 2026-12-16): readable quiz title hold, a 3 s "Pause the video" card with a 3-2-1 countdown, 3 s between invoices, and every answer shows "what changed" first (account, amount, green up or red down arrow) before the debit/credit talk. Details in `august/SCRIPT.md`.

For August, explore **debit/credit and increase/decrease** further: for assets on the balance sheet, debit = increase and credit = decrease; on the income statement, debit = decrease in profit and credit = increase.

**Parked on purpose:** audit planning (materiality, risk, assertions, sampling) and subledgers. Do not bring them back until the user asks. Audit episodes, when they come, are separate from the monthly episodes.

## Accounting conventions (keep consistent every episode)

- GST 10% on purchases, except wages and interest. GST paid is an asset ("GST receivable").
- Super 12% of wages, accrued as a liability (super payable). No PAYG withholding (simplified).
- Wages $500 a month, training $150 one-off (expense, not an asset), rent $200, electricity $40, workshop supplies $10 (DIY King), all plus GST where it applies.
- Machine "Universal Stool Maker": $10,000 plus $1,000 GST, all funded by an $11,000 bank loan at 3% paid straight to the seller (no cash leaves; interest $27.50 a month, shown as $28 unless the user says otherwise). Capitalised, depreciated straight line over 5 years ($167 a month, from the month it is used).
- Deposit earns 4% a year, **capitalised monthly** into the deposit account (interest income, no GST).
- Wood: 1 tonne contract, $1 a kg, delivered 100 kg a month, paid $100 plus $10 GST per delivery. The undelivered balance is a **commitment (a note), not a liability**.
- Inventory has two accounts: **Raw materials** and **Finished goods**. Production is Debit Finished goods, Credit Raw materials. Only wood moves into stool cost (labour and overheads stay as expenses; flagged as a simplification). Wood used in test stools is an expense, **R&D expenses** (6060; user's name, July scene 8): research is always expensed.
- Month 1 (July): 50 stools, 1 kg each; 10 kg in R&D test stools, 50 used, 40 left. Month 2: 80 stools; wood stock builds (fine, for the holiday boost).
- The deposit counts as cash because it is 3 months. Net loss for July is (965); balance sheet totals 110,095. Full figures in `day-two/NUMBERS.md`.
- July starts from **opening balances** (transaction 40,000, deposit 60,000, share capital 100,000), not a "Shares" entry: the share issue belongs to June.
- Credit balances show in brackets in the general ledger.
- Statements must reconcile and be shown reconciling: loss -> equity, closing cash = balance sheet cash, loss -> operating cash, trial balance debits = credits.
- Open wording checks: "true and fair view" is UK/AU; bank confirmation is stronger evidence than a client-supplied statement; "GST" and "super" are Australian terms.

## How I work with the user

1. **Show numbers before planning a video.** Give assumptions, a journal, then the statements, as tables. Say what you assumed and what the user can change. Check every total balances before sending.
2. **Keep numbers small and the company profitable;** realism is not required. The user adjusts by "dividing by 10" and similar; apply it everywhere it matters and re-derive the totals.
3. When the user changes an input, restate what else moves (loss, balance sheet, trial balance, cost per stool, break-even) and flag mistakes I made earlier, plainly.
4. One decision at a time; recommend one option instead of listing everything.
5. Update `SERIES.md` and the episode's `NUMBERS.md` when a decision lands.
6. **Lock the month's bible before the first scene** (from the July review): the whole month's numbers, the scene list, voice, price, names and teaching points, signed off by Andreas. Story-wide changes after building cost re-renders of every clip.
7. Andreas often reviews in **feedback mode**: batch video changes and wait for his go before re-rendering.

## Story and script craft

Use the **story-craft-studio** skill whenever we write or revise a script, a scene's story, narration or YouTube text (user's request). It is installed per machine in `.claude/skills/story-craft-studio/` and **kept out of git** (it is in `.gitignore`), because it holds licensed Pip Decks text for personal use and this repo is public. Andreas keeps the `.skill` package; re-install it from his upload on each machine. Never quote deck text in commits.

### Hook rules (Andreas, 2026-12-16: "desire hook" and "dopamine loop")

Every episode and every scene must pass these four rules:

1. **Someone to root for, what they could lose, and how much time they have.** June and Amazing Stools; the stake is the cash; the clock is the month-end review (at 31 August, and so on).
2. **Make them wonder what happens next.** Each scene leaves a question the viewer wants answered.
3. **A real detail that changes what they expect.** Take it from the month's `NUMBERS.md`, never invented; for example profit and cash moving opposite ways.
4. **As soon as one question is answered, open the next.** Each scene answers the question the last scene opened and opens one for the next.

How they work with the story skill: the four rules are the **pass/fail test**; the story skill is the **toolbox** for passing it, and its own checks (show it on screen, one peak and a deliberate end, few ideas at once, facts grounded) still apply. They overlap with the skill's stakes and tension tactics (rule 1), its hooks and mysteries (rule 2), its one vivid true detail and data stories (rule 3) and its open loops and re-hooks for longer video (rule 4). Where they pull apart:
- **Correct numbers and a clear lesson win over a hook.** A reveal must be true to `NUMBERS.md` and teach the scene's one idea.
- **Close every question you open, and do not stack teasers.** Rule 4 means one honest next question per scene, paid off soon, not a cliffhanger every line.
- **The hook rules decide the shape of the story** (what each scene opens and closes); the skill decides how each scene is told.
- The skill's sales-shorts hook method shares the name "desire hook" but is for selling; do not use it for episodes.

How to use both when scripting a month: after the numbers are locked, write a one-page **hook sheet** for the episode (who to root for, the stake, the clock, the two or three true reveals from `NUMBERS.md`, and a question chain: for each scene, the question it answers and the one it opens). Then script each scene with the story skill and check it against the four rules. Keep the whole episode **under 30 minutes including opening and closing** (from August).

## The chosen video method: Lemo-Opuscar (do not switch styles)

- **Always use the `lemo-opuscar` skill** (Skill tool) for any film work. It clones or updates the library to `~/lemo-opuscar` and prints `LIB=`. Run `setup.sh deps` early and `setup.sh deps voice` for narration. Tools run as `cd "$LIB" && node core/render/...` with absolute project paths. Everything below runs in the cloud container; `mux.sh` needs ffmpeg 7 or later on PATH (imageio-ffmpeg works).
- **Styles chosen by the user:** **Sketchnote** (Canvas 2D: fineliner ink, marker, hand lettering, paper dot grid, camera moves) for ledgers, statements and notes; **Mid-century Cartoon** (`toon.js`: flat shapes, off-register colour, ink lines, rays, twos animation) for story beats and characters.
- **Page contract** for every render target: `window.READY`, `window.render(t)`, `window.DUR`, `window.EV`. Use `--q "from=..&to=.."` to render a slice by film time. Tools: `core/render/still.mjs` (stills and contact sheets), `video.mjs`, `events.mjs`, `mux.sh`.
- Library files are linked by absolute URL in pages (`/core/lib.js`); in scripts use `$LIB/...`, never `../..`.
- Every picture and sound keys off the timeline by word anchors (`wt(id, key, n)`, `ls(id)`); never hard-code seconds.
- Reuse the custom characters in `toon/engine/people.js` (June, auditor, investors, carpenter; props doc, case, envelope) and the two-bone `ik()` for hand-overs. The machine has infeed and outfeed conveyor belts.

## Scenes and pacing (monthly episodes)

- Each episode is numbered **scenes**, one event or idea each. Each scene has an **A clip (toon story)** and a **B clip (Sketchnote books)**; the user steers what happens in each, so do not invent the picture without their steer.
- **A 2 second gap at the end of each scene** (no narration) so the viewer can process it. Slow voice; do not rush.
- **A whole-flow zoom-out after every books scene** (about 7 s, music only, no narrator, like Episode 1 at 2:12), built at assembly.
- Scene list lives in the episode's `SCRIPT.md`; keep its numbering in `tools/spec.py` scene ids (`s01`, `s02a`, `s02b`...).
- Build any scene anywhere: `sh day-two/tools/scene_any.sh s01 s02a s02b` (voice with `build_scene.py`, timeline, picture, mux to `out/<scene>.mp4` at about -14 LUFS). Copy it for a new month's folder. The old `scene.sh` and `scene_page.sh` hard-code Windows paths; do not use them.

## Voice over

- **Narrator: Kokoro `af_heart`** (American female, `en-us`, speed **0.88**), Andreas's choice for every episode from now on (Episodes 0, 1 and 2 were all re-voiced with it). Do not switch voices. `bm_george` and ElevenLabs "Johnny" were tried and dropped.
- `tools/spec.py` holds the lines per scene, the end gap and the sound effects; `build_scene.py <scene> 0.88` writes `voice/<scene>.wav` and the timeline with estimated word times. Use the library's `.venv` Python.
- **Check the voice with `tools/listen.py`** (Whisper, runs in the cloud; how-to and limits in `tools/LISTEN.md`): after `build_scene.py`, before the picture is rendered. It finds missing, wrong or doubled words, dropped or quiet lines and long silences. The word times in the timeline are still estimates, and how a line sounds (tone, stress) still needs a listening check, so say so.
- Narration style: short plain sentences for engineers, one idea per line, numbers spelled the way they are heard.

## Sound and music

- **Series music: `tools/score.py`** (approved v3, 2026-12-15): Day One's groove, 84 bpm, D major, D-Bm-Em-A; jazz combo under story scenes, marimba with pizzicato, kalimba and glock under page scenes. Page music 10 dB below story music; high pitches tamed. Ducks 8 dB under speech: story music about 15 dB and page music about 31 dB below the narration. Andreas rejected the slow ambient "study" bed; keep this sound.
- Music goes in at **final assembly only** (`day-two/assembly/mix_story.py`), never per scene.
- All sound is synthesised (`core/audio/sfx.py`, `sampler.py`, `tools/score.py`), with silence before key moments. No third-party recordings.

## Final assembly

Order: **opening (17 s) -> the episode (1 s fade in and out, video and audio) -> closing -> credits card (3 s)**. No neon "made with Claude" card after the opening from Episode 6 on (Andreas, 2026-12-30). YouTube chapter and caption times are episode times **+ 17 s** (Episodes 0 to 5 have the card, so theirs are + 26.5 s). When copying the October assembly scripts, take the neon input out of `assemble.sh` and `join_cmd.py`, and set `LEAD = 17` in `make_srt.py`.

- July: `sh day-two/assembly/assemble.sh` (runs the music mix, the credits card from `CREDITS.txt`, the join and loudness). Episode 1: `sh episode-1-assembly/assemble.sh`. Episode 0: `debit-credit/build.sh`. Copy the July scripts for each new month.
- Every part to 1920x1080, 24 fps, yuv420p, 48 kHz stereo AAC; one join with the `concat` filter; whole film to **-14 LUFS, true peak -1.5 dB** (two-pass `loudnorm`, linear).
- Name the finished file `<episode>-final.mp4`; keep the bare episode too. Check stills at every join before delivering.

## Files and git

- **Never commit `.mp4` files** (public repo; `*.mp4` is git-ignored). The only exceptions are the six channel clips negated in `.gitignore` (opening v2, neon card, toon closing). Clips go to the project files folder (`/mnt/project-files/<episode>/`) only.
- The project files folder holds **about 500 MB per file**. Deliver full-quality episodes as **split parts under 500 MB** (Andreas joins them on his desktop) plus, if needed for upload, one file under 500 MB. Do not re-encode the master small.
- Code, scripts, numbers and docs go to GitHub on a branch with a PR; merge finished work to `main` so new threads start from current rules.

## YouTube

- Package per episode in `youtube/epN-<name>.md` (title, description, tags, chapters, settings) and a cover from `youtube/make_cover.py`, following `youtube/README.md`. Use the `yt-package`, `yt-seo` and `yt-chapters` skills, polished with the story skill. Credits go in the description.
- Upload **private only**, through Composio YouTube (channel Bright Rovers): `YOUTUBE_UPLOAD_VIDEO` (the multipart tool fails over about 150 MB), then the caption track (SRT shifted +17 s; +26.5 s for Episodes 0 to 5), the cover, and the playlist "Accounting for IT People".
- Left to Andreas in YouTube Studio: playlist order, publish time and a final watch. Nothing goes public without him.

## Checklist for each episode

**Plan**
- [ ] Read this file, `SERIES.md` and the project memory; carry forward decisions (voice, price, calendar).
- [ ] `NUMBERS.md` for the whole month: assumptions, journal, trial balance, statements; every total checked.
- [ ] Scene list in `SCRIPT.md` (one idea per scene, title cards, a flow shot after each books scene).
- [ ] Hook sheet in `SCRIPT.md`: who to root for, the stake, the clock, the true reveals, and the question chain scene by scene (hook rules above). Runtime under 30 minutes in total.
- [ ] Andreas signs off the numbers and scene list. Start `CREDITS.txt`.

**Build (per scene)**
- [ ] Bullet script with the story skill; check it against the four hook rules (answers the last question, opens the next, any reveal true to `NUMBERS.md`); Andreas's steer; then build A and B.
- [ ] `tools/listen.py` on every new voice; fix or explain each difference before rendering.
- [ ] Contact sheet: overlapping or cut-off text, hands or stamps over numbers, headless characters.
- [ ] Clips to `/mnt/project-files/<episode>/`; code only to GitHub.
- [ ] Every 3-4 scenes: a 720p combined cut Andreas can watch on his phone.

**Assemble**
- [ ] Flow shots, music, opening, closing, credits card; -14 LUFS, true peak under -1 dBFS.
- [ ] Joined SRT and chapters from the same timeline; stills at every join.
- [ ] Full quality split into parts under 500 MB.
- [ ] Commit the build scripts and merge to `main`.

**Package and upload**
- [ ] `youtube/epN.md` and cover, checked at 320 px. Andreas approves the package.
- [ ] Upload private via Composio: video, captions, cover, playlist.
- [ ] Andreas in Studio: playlist order, publish time, final watch.
- [ ] Update memory (video id, what changed in the process).

## Checks before delivery

- Contact sheets of stills for each scene, transitions and the last frames.
- Loudness -14 LUFS, peak under -1 dBFS. Grep the project for stray tool or model names.
- Deliver `CREDITS.txt` (assets and licences) with every episode; tell Andreas he is responsible for the materials he uses.

## Gotchas hit so far

- `film.js` must not redeclare names that `engine.js` already declares (`GLY`).
- Regex-patching `chars.js` once dropped `drawHead(...)`, leaving characters headless; look at stills after any patch.
- Sign text and long labels overflow: set a font size and `maxW`.
- Pointing fingers and stamps cover numbers; place them by checking stills.
- Hold the poster and final title long enough that the end wipe does not cut them off.
- Scene clips are full-range video and the zoom-outs limited-range: convert all to limited-range yuv420p before joining.
- Git tags cannot be pushed from the cloud (the proxy refuses).
- On Windows: very long Bash commands are rejected (write a file first), and Python needs `C:/...` paths. Old tools with Windows paths: `day-one/tools/render.sh`, `day-two/tools/scene.sh`, `scene_page.sh`.
