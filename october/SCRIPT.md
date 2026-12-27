# Episode 5, October: scene list and hook sheet (PLAN, APPROVED by Andreas 2026-12-25)

Theme: **GST is money passing through. The BAS is where it gets settled.** Numbers: `october/NUMBERS.md` (lock them first). Build status is in the "build" sections below.
The BAS gets about half the running time; everything else is a recap or a quick run (Andreas, 2026-12-25). Build rules are in `CLAUDE.md`.

## Hook sheet

- **Who we root for:** June, facing her first tax form.
- **What she could lose:** $876. A missing invoice or a wrong box and the claim is wrong.
- **The clock:** the BAS is due on **28 October**.
- **Big question:** *The tax office collects money. So why is it paying us?*
- **True reveals:** (1) the machine is $1,000 of the $1,236 claimed; without it we would pay $124; (2) the refund is not income: profit and cash do not move; (3) the next BAS already flips to $255.10 owed; (4) forty stools take the year from a loss to +$1,083.

### Question chain

| # | Scene | Answers | Opens |
|---|---|---|---|
| 1 | A letter from the tax office | The form is due on 28 October | What is a BAS? |
| 2 | Money passing through | GST in, GST out, settle the difference | Which GST counts as ours to claim? |
| 3 | Three months of invoices | $1,236.40 of credits, $1,000 of it one machine | What goes on the form? |
| 4 | Filling in the form | 360 in, 1,236 out: a refund of $876 | Is that $876 profit? |
| 5 | Lodge it | No: two accounts close, one asset opens. Expected in November | Clean slate. Now, October's bills? |
| 6 | Quick-fire bills | Eight payments; last month's debts cleared | Who will pay for all this? |
| 7 | The school calls | A one-off order, 40 stools | Do we have enough stools? |
| 8 | Speed round: make, sell, post | Yes: 200 in stock, 100 sold | What did October earn? |
| 9 | Worksheet, quick run | The month-end entries | Has the year turned? |
| 10 | The accounts | Profit $1,462; year to date +$1,083; next BAS flips | What will success cost? |
| 11 | Sue wants a car | (seed) | If we rent a car, is it ours? (November) |

Only the refund landing and Sue's car are carried past the episode.

## Scenes and runtime

| # | Scene | A: story (toon) | B: books (sketchnote) | Est. |
|---|---|---|---|---|
| 1 | **A letter from the tax office** | Title "OCTOBER". June opens an envelope: "BUSINESS ACTIVITY STATEMENT, due 28 October". Calendar circled. "They collect money. Why would they pay *me*?" | none | 0:45 |
| 2 | **What is a BAS?** | A store hands June $33; $3 drops into a jar marked "not ours". June pays Tom $110; $10 goes into a second jar marked "claim back". | The two jars become the two accounts: GST payable (collected) and GST receivable (paid). BAS = the form that nets them, once a quarter. Collected more: pay. Paid more: get it back. | 1:50 |
| 3 | **Three months of invoices** | June empties the SUPPORTING DOCUMENTS folder and sorts: GST / no GST (wages, super, loan interest). George carries in the machine's invoice, bigger than the rest. | Credits by month, 1,050 + 143.50 + 42.90 = 1,236.40, then sorted by size: the machine dwarfs everything. Rule card: over $82.50, keep the tax invoice. | 2:00 |
| 4 | **Filling in the form** | none | A simplified form fills in: G1 4,562 (with the small note on bank interest), 1A 360 (check: 3,960 / 11), 1B 1,236 (cents dropped, "the form truncates"). Card "Pay or refund?" 3 s. **Refund 876.** Then lift the machine out: 1B becomes 236 and the answer flips to **pay 124**. | 2:15 |
| 5 | **Lodge it** | June presses LODGE. Nothing happens. She checks the bank: no change. "So where is it?" | "Where do you think this will go?" 3 s. Dr GST payable 360, Dr BAS refund due 876, Cr GST receivable 1,236. Both GST accounts empty out (40 cents stays). Profit: no change. Cash: no change. "We expect it in November." Whole-flow zoom-out. | 2:15 |
| 6 | **Quick-fire bills** | "Are you ready?" 3, 2, 1. Ends with "Did you get it all correct?" and a short celebration. | Eight journals, 2 s hold between each: wood, electricity, rent, loan interest, George + super, Sue + super, then last month's debts: Sue's bonus 90, super 107. | 3:00 |
| 7 | **The school calls** | Phone rings (one of the two phones). NTE Primary School needs 40 stools, just this once. Children on the floor. Sue counts the shelf: 110. | none | 0:45 |
| 8 | **Speed round: make, sell, post** | George's machine, four deliveries, the van; children sit down. | Four journals: finished goods 100; stores 1,980; school 1,320; shipping 55. Stool count 110 + 90 - 100 = 100. | 1:45 |
| 9 | **Worksheet, quick run** | none (June's worksheet header only) | Interest 202; depreciation 189; cost of goods sold 110 with the finished goods account 121 + 100 - 110 = 111 (kept here, as in September); Sue's bonus 150 + super 18. | 1:40 |
| 10 | **The accounts** | Scoreboard: October $1,462; year to date turns from red to green, +$1,083. | Income statement and balance sheet, columns Jul-Sep / October / Total. Pointers: BAS refund due 876; GST payable 300 against 44.90 paid: "next time, we pay". Wide shot and zoom-out. | 2:15 |
| 11 | **Sue wants a car** | Sue, penguin doll under her arm: "Forty stools, on the bus?" She slides over a brochure. June: "We can't buy a car." Sue: "Who said buy?" June: "If we only rent it... is it ours?" | none | 0:45 |
| | **Body, with two zoom-outs** | | | **19:15** |
| | Opening, neon card, closing, credits | | | 0:41 |
| | **Total** | | | **about 20 minutes** |

## Building notes

- Reuse: June, George, Sue, the machine, the documents folder, the van, the stores, countdown and celebration, `page/quiz.js`, `page/flow.js`, PPE table, "Where do you think this will go?" card. Copy `september/` tools, page, toon and assembly.
- New: two GST jars, the BAS form (invented layout, no tax office logo or crest), credits-by-size bars, the school and children, car brochure.
- Say "tax office", not a real agency's name, on screen. No quizzes; prompts stay (August practice).
- "NTE = Not Too Early" is a private joke: the sign says only "NTE Primary School".
- `tools/listen.py` on every new voice before rendering.
- Build in four parts for review: 1 = scenes 1-3, 2 = scenes 4-5, 3 = scenes 6-8, 4 = scenes 9-11.
- November will need: the refund landing (Dr Transaction 876 / Cr BAS refund due 876) and AASB 16 paragraphs, checked from the standard before they are used.

## Decisions from Andreas (2026-12-25): plan approved

1. The refund gets its own account, **1310 BAS refund due**.
2. Sue's 5% bonus includes the school order: $150, paid in November.
3. The accounts show **Jul-Sep / October / Total**.
4. Super keeps the one-month delay in October, with an on-screen note: "simplified: real super is due within days of payday". The timing is adjusted in **January**.

For later months: annual leave and long service leave are not accounted for yet; they come in **December**, when June hires an accountant.

## Part 1 build (2026-12-26): scenes 1 to 3, LOCKED by Andreas 2026-12-26
Clip ids `o01` (toon: the letter, the form, due 28 October, "why would it pay us?"), `o02a` (toon: a store pays $33 and $3 goes into the "not ours" jar; June pays Tom $110 and $10 goes into the "claim back" jar), `o02b` (books: the jars are GST payable and GST receivable; what the BAS does; GST collected 0 + 180 + 180 = 360), `o03a` (toon: bills sorted into no GST and has GST; over $82.50 needs a tax invoice; George brings the machine's invoice), `o03b` (books: GST paid 1,050 + 143.50 + 42.90 = 1,236.40; the same bills by size, the machine about four fifths; 360 against 1,236.40, ready for the form). Delivered as `scene01`, `scene02a/b`, `scene03a/b` and `october-part1-720p.mp4` in `/mnt/project-files/episode-5/`.
- The voice says "bazz" for BAS (spelled that way in `tools/spec.py` only). Checked with `tools/listen.py`: no wrong or missing words.
- The form on screen is our own layout, not the tax office's. The "without the machine we would pay $124" reveal is kept for scene 4.
- New blocks in `page/quiz.js`: `jars` and `bars` (bar lengths are to scale). `tools/render.sh` renders each scene from its own copy, so two can run at once.

## Part 2 build (2026-12-26): scenes 4 and 5, LOCKED by Andreas 2026-12-26
Clip ids `o04b` (books: the form fills in, G1 4,562, 1A 360, 1B 1,236, "Pay or refund?", refund 876; then without the machine: pay 124), `o05a` (toon: June presses LODGE, the bank balance stays at 38,918.60, "so where is it?"), `o05b` (books: "Where do you think this will go?", Dr GST payable 360, Dr BAS refund due 876, Cr GST receivable 1,236; before and after; cash and profit do not move; refund expected in November). Delivered as `scene04b`, `scene05a`, `scene05b` and `october-part2-720p.mp4` in `/mnt/project-files/episode-5/`.
- New block in `page/quiz.js`: `boxes` (the BAS form, our own layout, with a note that a real BAS has more boxes). A table value can now be `[text, anchor, colour]`, so columns can fill in separately.
- `build_scene.py` now also writes `voice/timeline_<scene>.json`, which the render, contact sheet and listening check read.
- The zoom-out after scene 5 is added at final assembly.

## Part 3 build (2026-12-26): scenes 6 to 8, LOCKED by Andreas 2026-12-26
Clip ids `o06a` (toon: "Are you ready?" 3, 2, 1), `o06b` (books: eight payments, one journal each, 1,463.90 out), `o06c` (toon: congratulations; the bank falls to 37,454.70 and nothing has come in), `o07a` (toon: NTE Primary School phones; 110 stools, less 60 and 40, leaves 10), `o08a` (toon: 90 stools made, four deliveries, the children sit down), `o08b` (books: four journals for making, selling to the stores, selling to the school, posting; 100 stools left, transaction account 40,699.70). Delivered as `scene06a/b/c`, `scene07a`, `scene08a/b` and `october-part3-720p.mp4` in `/mnt/project-files/episode-5/`.
- About 2 seconds of hold after each finished journal. To keep the pace, "Debits equal credits" is shown (the circled totals) but not spoken.
- The super payment carries the on-screen note "Simplified: real super is due days after payday" (decision 4).
- The cost of the 100 stools sold is not booked here: it comes in the scene 9 worksheet, as in September.
- New toon blocks: `classroom`, `kid`, `TEACHER`, `ringing`. A time in a page config can be `{end: 'a1'}`, meaning when that line has been spoken.

## Part 4 build (2026-12-26): scenes 9 to 11, LOCKED by Andreas 2026-12-27
Clip ids `o09b` (books: interest 202, depreciation 189, cost of goods sold 110, the finished goods account 121 + 100 - 110 = 111, Sue's bonus 150 + super 18, trial balance 119,702), `o10a` (toon: scoreboard 1,462; the year-so-far bar climbs from (379) to 1,083; without the school October makes 393, about the same as September's 395), `o10b` (books: income statement and balance sheet in Jul to Sep, October, Total; wide shot; October's GST so far, 300 collected less 44.90 paid, so 255.10 owed on the next BAS), `o11a` (toon: Sue's bus, the car brochure, "Who said buy?", "If we only rent it, is it ours?", next: November). Delivered as `scene09b`, `scene10a/b`, `scene11a` and `october-part4-720p.mp4` in `/mnt/project-files/episode-5/`.
- No "Where will it go?" stops in the worksheet: it is a quick run, as Andreas asked. The finished goods account check stays.
- The year-so-far and monthly profit bars are drawn to scale.
- The zoom-out after scene 10 is added at final assembly.
- New toon blocks: `octBoard`, `carPic`, `busPic`, `brochure`, `say` (speech bubble), `thought` (thought bubble).
- Changed on Andreas's note (2026-12-27): the finished goods account now shows a Stools column beside the dollars (110 + 90 - 100 = 100 stools; 121 + 100 - 110 = 111 at cost), and the narration says what the stools cost, so "sold $110" no longer sounds like sales. No totals moved.

## Full episode (2026-12-27), approved by Andreas 2026-12-27
`sh october/assembly/flow_shots.sh`, then `sh october/assembly/assemble.sh` (CLIPS, PY, LIB; ffmpeg 7+ on PATH): `october-final.mp4`, 18:46, -14.0 LUFS, true peak -1.9 dBFS. Zoom-outs (7 s, music only) after scenes 5 and 10; the one after scene 5 covers every card of scenes 2 to 5 (`tools/flow_part1.js`). Delivered in `/mnt/project-files/episode-5/final/` as two parts (split at scene 7, 10:34), a 720p copy, SRT, chapters and CREDITS.
