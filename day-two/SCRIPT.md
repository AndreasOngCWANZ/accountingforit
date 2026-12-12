# Day 2 - The first stool (scene by scene)

Theme: **money out.** Each dollar that leaves becomes an expense, an asset, or a claim.
Rules: slow voice (bm_george, 0.88); **2 second gap between scenes** (no narration, held picture). The user guides each scene; status below.
Styles: Mid-century Cartoon for story beats, Sketchnote for ledgers and statements.
Possible split: Part A = scenes 1-10 (money out), Part B = scenes 11-15 (the books). Undecided.

## Scene list
| # | Scene | Status |
|---|---|---|
| 1 | Where will the money go? | **APPROVED** (out/scene01.mp4) |
| 2 | Hiring a new carpenter. **2A story** (title page, vacancy sign, handshake outside the office, $500 paid up front): built, out/scene02a.mp4. **2B books** (new accounts, journal entry, income statement, profit for the year in equity, balance sheet): built, out/scene02b.mp4 | **APPROVED** |
| 3 | Sending him to training ($150 + GST 15, expense). **3A story** (Stool Academy, Universal Stool Maker, stool comes out, he sits and smiles, $150 paid with ka-ching): out/scene03a.mp4. **3B books** (invoice, new accounts 6020 and 1300, journal, income statement loss 710, equity 99,290, balance sheet 99,350): out/scene03b.mp4 | **APPROVED** (user will supply the clip) |
| 4 | Buying the machine with a bank loan. **4A story**, **4B books** (see below) | **PROPOSED**, awaiting the user's steer |
| 5 | The first wood delivery ($100 + GST 10; 9 deliveries to come = note) | to guide |
| 6 | Rent ($200) and electricity ($40), plus GST | to guide |
| 7 | Workshop supplies at DIY King ($10 + GST 1) | to guide |
| 8 | Making the first stools (50 stools, 10 kg wasted, 40 kg left) | to guide |
| 9 | Interest in and out ($25 loan interest, $200 deposit interest added to deposit) | to guide |
| 10 | The machine starts to wear (depreciation $167) | to guide |
| 11 | From journal to general ledger (13 entries, 20 accounts) | to guide. **Money tracker appears here**, showing the running total as entries post |
| 12 | The trial balance (110,427 each side) | to guide |
| 13 | The loss and equity (loss $962, equity $99,038) | to guide |
| 14 | The balance sheet (total $109,098) | to guide |
| 15 | Where did the money go? ($2,075 = 935 expenses, 90 inventory, 1,050 GST claim) | to guide |

## Scene 1 - Where will the money go? (LOCKED)
- **Style:** Mid-century Cartoon, the Day 1 office. Goes straight in: no Day 1 recap.
- **Picture:** June sits at her desk **planning** (pen and paper, plan on the desk). A "$100,000" badge floats above the bank card; a question mark appears over the money. The "Amazing Stools Limited" sign shows through the window.
- **Narration:** "It is day two. June has a hundred thousand dollars, and a stool to build. Where will the money go?"
- **Numbers on screen:** $100,000 ($40,000 transaction account, $60,000 deposit).
- **Length:** about 15 s, then a 2 s gap.
- **Not in this scene:** no money tracker yet; it is introduced when the journal is posted (scene 11).

## Open items
- Cash flow statement is held for Day 4.
- Wording check: "GST" and "super" are Australian terms.
- Decide the Part A / Part B split after timing the voice.

## Scene 2 decisions (from the user)
- Starts with a title page "Let's hire a new staff". Then a Vacancy sign: Carpenter, $500 per month, + $60 superannuation, catchphrase "Work till you drop... onto a stool!".
- Carpenter has a big moustache and beard like a dwarf blacksmith (outfit `carpenter` in toon/engine/people.js).
- Handshake outside the office; June pays $500 up front. Keep it simple: $500 per month.
- Books (2B): new accounts (6000 Wages, 6010 Super expense, 2200 Super payable, 3100 Profit for the year), journal entry (Dr wages 500 / Cr bank 500; Dr super expense 60 / Cr super payable 60), income statement (loss 560), flow into equity as profit for the year (100,000 - 560 = 99,440), balance sheet (39,500 + 60,000 = 99,500 = 60 + 99,440).

## Scene 4 - Buying the machine (PROPOSED, not approved)
User steer: the machine costs a lot, so borrow from the bank instead of spending our own money for now.

**4A story (toon), about 30 s**
1. Title page "Time to buy the machine".
2. The Universal Stool Maker (scene 3 design) with a price tag: $10,000 + $1,000 GST. June checks her bank card and frowns.
3. Bank of Promises counter: a banker slides over a loan paper "Loan $10,000, 3% a year". June signs.
4. The bank pays the seller $10,000 (arrow from the bank, not from June). June pays the $1,000 GST herself (ka-ching).
5. The machine is wheeled into the workshop; the carpenter pats it.

Narration: "Time to buy the machine." / "The Universal Stool Maker costs ten thousand dollars, plus one thousand dollars GST. That is a lot to spend at once." / "So June borrows from the Bank of Promises. Ten thousand dollars, at three percent a year. She signs the loan." / "The bank pays the ten thousand. June pays the one thousand dollars GST herself." / "The machine arrives at the workshop."

**4B books (sketchnote), about 60 s**
- New accounts: 1600 Machinery (asset), 2300 Bank loan (liability).
- Journal: Dr Machinery 10,000; Dr GST receivable 1,000; Cr Bank loan 10,000; Cr Transaction account 1,000. Debits 11,000 = credits 11,000.
- Income statement unchanged, loss stays (710): the machine is an asset, not an expense. It wears out later (depreciation, scene 10); interest ($25 a month) comes in scene 9.
- Equity unchanged 99,290.
- Balance sheet: transaction 38,335 + deposit 60,000 + GST receivable 1,015 + machinery 10,000 = 109,350; loan 10,000 + super payable 60 + equity 99,290 = 109,350.
