# Debit and Credit: treatment

**Format:** 1920x1080 landscape, 24 fps, about 75 s. English narration (Kokoro), burned English subtitles.
**Audience:** software engineers with no accounting background.
**Styles:** Whiteboard Explainer for the body; Mid-century Cartoon for the intro only (about 8 s); the board is revealed by a colour-block wipe from the toon intro.
**Sketchnote:** the user said they like it. Open question for the storyboard review: borrow only its "whole page pulled back into one poster" ending, or switch the body to Sketchnote.

## 1. Three candidate structures

A. **Definitions first.** Define debit, define credit, give rules per account type, show an example. Accurate but it is a glossary, and it never answers "why".
B. **One bug, three fixes (chosen).** Start from a problem engineers already know (a list of +/- numbers you cannot verify), fix it with double entry (a checksum), name the two sides (left/right), then show why signed numbers make the checksum a plain sum. The "why" is the structure, and each step answers the viewer's last question.
C. **A day in a shop.** Follow one sale through the books. Warm, but 75 s only holds one example and the sign convention gets squeezed out.

**Choice: B.** The audience thinks in invariants and checksums, so double entry is explained as one, and "debit positive, credit negative" lands as a design decision, not a rule to memorise.

Opening image: not a title card. A toon clerk holds a ledger split in two columns; a colour wipe reveals a board. Ending: the board's sum, written as `0`, circled twice, pen capped (not the cliché "wipe the board").

## 2. Logline and arc

Accounting writes every event twice, once on the left and once on the right, so the books check themselves; calling left "positive" and right "negative" is the convention that turns that check into a sum.

- Setup (0-25 s): the problem and double entry.
- Turn (25-48 s): debit and credit are just left and right, shown on one example.
- Ending (48-75 s): why debit is positive, and the convention itself.

## 3. Benchmark

Learn from minutephysics / RSA-style board explainers: one sentence = one drawing, the pen leads the camera. Do not copy their drawings.

## 4. Beat sheet and narration

| t (s) | Style | Picture | Narration |
|---|---|---|---|
| 0-8 | Toon | Cream ground, coral wall plane. Clerk at a desk with a big two-column ledger. "DEBIT / CREDIT" slab title pops in on a sunburst. Colour-block wipe (bottom-up) reveals the board. | "Debit and credit. Two words every accountant lives by, and every engineer misreads." |
| 8-19 | Board | Left region: a plain list `+500 +200 -80 ...` with a `?` over a wrong total. Pen circles a number: "typo?". Magnet pins a "?" on it. | "Start with the problem. Merchants in Renaissance Italy kept one list of money in and money out. A mistake hid in plain sight." |
| 19-31 | Board | Camera rides the pen to a new region: every event drawn as two arrows (cash in / source of cash). Two boxes, left and right, with equal numbers. Caption "double entry = a checksum for money". Ghost of the old list stays faint. | "So they wrote every event twice: where the value went, and where it came from. If the two sides disagree, something is wrong. Double entry is a checksum for money." |
| 31-41 | Board | A T drawn large. "DEBIT" written left, "CREDIT" right, in the accent colour. Small note: "left / right. not good / bad." Eraser removes a drawn thumbs-up and thumbs-down. | "That is all the words mean. Debit is the left column. Credit is the right. Not good, not bad. Just left and right." |
| 41-52 | Board | Example: "Pay $100 for hosting." Two T-accounts: Hosting expense, debit 100 on the left; Cash, credit 100 on the right. Magnet "100" slides from left to right as the totals match. | "Pay a hundred for hosting. The expense goes up on the left. Cash goes down on the right. Debits equal credits." |
| 52-63 | Board | Camera pulls to the equation `Assets = Liabilities + Equity`. Pen moves terms across: `Assets - Liabilities - Equity = 0`. Left-side items marked `+`, right-side items marked `-`. | "Why left and right? The books follow one equation: assets equal liabilities plus equity. Move everything to one side and it sums to zero." |
| 63-70 | Board | The T from before gains signs: `+100` on the debit side, `-100` on the credit side, a Σ line below them: `0`. Faint ledger rows scroll as a column of signed numbers, total `0`. | "So software stores debits as positive and credits as negative. Every entry nets to zero, and so does the whole ledger." |
| 70-77 | Board | Pen writes "just a convention", with a small endian-bytes sketch beside it. Final `0` circled twice; marker capped. | "It is a convention, like endianness. Pick a side, agree on it, and the sums check themselves." |

Facts I am using (to be checked by the user): double entry was described in print by Luca Pacioli in 1494; debit and credit as left and right is convention; assets and expenses are normally debits, liabilities, equity and revenue normally credits; reports sometimes flip the sign (for example revenue shown positive on a profit and loss statement). The film says "a convention" and does not claim a deep reason.

## 5. Shot list

| # | Framing | Move | Duration | Why |
|---|---|---|---|---|
| 1 | Wide, toon room | slow push | 0-6 s | collects the eye on the ledger before the title |
| 2 | Colour-block wipe | bottom-up | 6-8 s | the toon page turns into the board |
| 3 | Medium, left region | hold, then pen-led pan | 8-19 s | the problem sits alone so the viewer reads it |
| 4 | Pen-led pan to centre | ride the line | 19-31 s | one idea leads to the next |
| 5 | Close on the T | slow push | 31-41 s | "this term is the point" |
| 6 | Medium, two T-accounts | hold | 41-52 s | the magnet needs both accounts in frame |
| 7 | Wide to equation | pull back | 52-63 s | scale: the whole system in one equation |
| 8 | Medium, signed T | hold | 63-70 s | let the sums be read |
| 9 | Full board | pull back | 70-77 s | whole lesson as one picture, ends on the circled 0 |

## 6. Cue map and sound

- Voice ~2.4 words/s, split at commas. Subtitles hold at least max(1.8 s, speech + 0.6 s).
- Tempo 92 BPM, 4/4, about 2.6 s per bar. Intro: cool-jazz combo (brushes, upright bass, vibraphone) per the Mid-century style. Board: solo piano figure plus a soft marimba; one instrument added per step (list, double entry, T, example, equation). Full stop into silence before "0" at 70 s; one glockenspiel note on the circled 0.
- Foley: every marker stroke sounds (felt on gloss, dry-erase squeak on long strokes), magnet click, eraser rub. Room tone under the board.
- Mix: voice on top, music about 10 dB under and ducked further under speech, foley about 11 dB under voice, -14 LUFS.

## 7. Colour and type

- Board: black `#23262c` for things and structure, blue `#2a5cb3` for process and signals (the arrows, the sum), orange `#d97757` for the thing that matters (debit/credit labels and the final `0`).
- Toon intro: cream ground, coral wall plane, mustard and turquoise accents; slab serif title with an offset colour plate.
- Subtitles: Whiteboard style (off-white rounded label, handwriting face, dark text) on the board; the Mid-century caption card in the intro.
