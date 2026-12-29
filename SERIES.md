# Amazing Stools Limited: learn accounting and audit through one small company

**Format:** bite-sized episodes, 60-90 s each. Styles: **Sketchnote** for the body, **Mid-century Cartoon** for the story beats and intro (same pairing that worked in Episode 0). Kokoro voice, burned subtitles.
**Audience:** software engineers with no accounting background.
**Rule:** one episode = one idea = one picture. Each episode ends by handing a problem to the next.

## The company

- **Amazing Stools Limited**: makes and sells stools. Raised $100,000 from investors in exchange for shares.
- Cast: founders and the auditor are new characters (June and Pip from Episode 0 can be the founders if you like).
- Currency: plain dollars.

## Episode map

| # | Title | Idea | Handed to next |
|---|---|---|---|
| 0 | Debit and Credit (done) | Double entry is a checksum for money | "Which accounts?" |
| 1 | Day one | Raise cash, chart of accounts, journal entry, equity, balance sheet and cash note, first audit tick | "Now we buy wood." |
| 2 | Buying wood | General ledger, more transactions, trial balance | "Who owes us what?" |
| 3 | A hundred customers | Subledgers (receivables, payables) and the control account | "Is the business healthy?" |
| 4 | A film | Income statement, how profit flows into equity | "Why believe it?" |
| 5+ | The audit | Assertions, risk and materiality, controls vs substantive tests, evidence, opinion | |

## Episode 1: Day one (draft, about 80 s)

Accounting facts used (check before release): shares issued for cash = debit cash, credit share capital; equity is what is left for owners after liabilities (assets minus liabilities); a bank confirmation is the standard audit evidence for a cash balance.

| # | Style | Picture | Narration |
|---|---|---|---|
| 1 | Cartoon | Workshop with a wobbly three-legged stool; sign "Amazing Stools Limited" goes up. | "Let's start a company. We are going to build amazing stools, so we call it Amazing Stools Limited." |
| 2 | Cartoon | Investors hand over a big envelope marked 100,000. Two arrows to two banks: 40,000 to a transaction account, 60,000 to a deposit. | "We have raised a hundred thousand dollars. Forty thousand goes into a transaction account, and sixty thousand into a deposit." |
| 3 | Sketchnote | Chart of accounts card: 1010 Bank - transaction, 1020 Bank - deposit, 3000 Share capital. | "To record it, we first need accounts. Each one has a number and a name. This list is the chart of accounts." |
| 4 | Sketchnote | The journal entry as a ruled box: left 40,000 and 60,000, right 100,000 (callback to Episode 0: debits equal credits). | "Two accounts go up on the left, 40 and 60. One account goes up on the right, 100. Debits equal credits." |
| 5 | Sketchnote | Equity explained: a stool with legs (assets) balanced on liabilities + equity; owners' slice highlighted. "Equity = what is left for owners". | "Where did the right side come from? Investors. Equity is what the company owes its owners: everything it has, minus everything it owes others. Today it owes no one, so equity is the full hundred thousand." |
| 6 | Sketchnote | A balance sheet page: Assets 100,000 / Liabilities 0 / Equity 100,000, with a "Note: Cash" tag pulling out a mini-table (transaction 40,000, deposit 60,000, total 100,000). | "This feeds the balance sheet, one page showing what we own and who has a claim on it. A note breaks the cash down by bank account." |
| 7 | Cartoon | Auditor with a magnifying glass; bank letter confirms 40,000 and 60,000; a big green tick stamps the page. | "Then an auditor arrives. They ask the bank, not us, what is in the accounts. The numbers agree, and the page gets a green tick." |

### Can we cover general ledger, transactions and subledger here?

- **Transaction:** yes, one. The raise is a single journal entry (beat 4). That is enough to show what a transaction is.
- **General ledger:** only a glimpse. Beat 4's entry posts into accounts 1010, 1020 and 3000; one line, "these accounts together are the general ledger". A real ledger needs several entries, so it gets its own episode (2).
- **Subledger:** not yet. A subledger needs many similar items (customers, suppliers). The only seed here is that Cash is two bank accounts, which beat 6 shows in the cash note; Episode 3 builds it properly with customers.

Open point: a term deposit counts as "cash and cash equivalents" only if it matures within about 3 months; otherwise it shows as a separate line. Easiest: say it is a 3-month deposit.


## Episode 1 - Day one (DONE, day-one/day-one.mp4, 230 s)
Final decisions: founder June; Bank of Promises; 3-month deposit ($60,000) + transaction account ($40,000); skipped GL/subledger (Episode 2); story-page-story structure; ends with auditor handing the report to June.
Open accounting checks: 'true and fair view' wording (UK/AU), bank confirmation vs client-supplied statement, 3-month deposit as cash equivalent.


## Revised arc: "Follow the money" (agreed)
Audit planning (materiality, risk, sampling) is parked for a later arc. Goal for the next days: understand how money flows and how the statements reconcile.

| Day | Theme | Content |
|---|---|---|
| 2 | Money out | Transactions, general ledger, trial balance, income statement, statement of changes in equity. Files: day-two/NUMBERS.md, SCRIPT.md |
| 3 | Money back in (August) | Selling at $30 + GST ($33; Andreas 2026-12-14), receivables and subledger, cost of goods sold, GST collected |
| 4 | Profit isn't cash | Cash flow statement beside the income statement; GST and super paid; loan repaid |
| 5 | The cycle | Cash -> wood -> stools -> customers -> cash; month 2 at 80 stools; holiday boost needs cash |

## Calendar decision (Andreas, 2026-12-14; recorded, videos not yet changed)
- Amazing Stools Limited was set up in **June**, with a **30 June year end**. Day 1 (Episode 1) happens in June: shares issued, and that first short period is what gets audited.
- Episode 2 is the **first month of the new financial year: July**. Episodes are monthly from now on (July, August, ...), not "Day 2, Day 3".
- On 1 July the cash accounts start from an **opening balance** (Transaction 40,000, Deposit 60,000, share capital 100,000), not a "Shares" entry. The July journal therefore has 12 entries (the share issue belongs to June).
- Wording to change when the clips are next regenerated: "DAY 2" title tags -> "JULY"; "for day 2" -> "for July"; "at the end of day 2" -> "at 31 July"; T-accounts "Shares" -> "Opening balance"; narration "day two/three/four" -> "July / August / September" (or "next month").

## Episode 3: August (PLANNED 2026-12-16, awaiting Andreas's sign-off)
- Plan in `august/NUMBERS.md` (19 entries, 29 accounts, checked by `august/tools/aug_numbers.py`) and `august/SCRIPT.md` (9 scenes, about 23.5 minutes in total, hook sheet, open questions).
- Story: the bills are back (quiz recap, cash style) -> hiring Sue Perdeal ($300 + super + 5% bonus paid next month) -> Allen Key Office Stuff (desk and chair expensed under the $300 policy; two phones capitalised, 3 years) -> George makes 90 stools (5 kg offcuts in the cost) -> Sue's three orders (60 stools, $1,800 + GST) -> June's month-end worksheet (incl. Sue's bonus accrual) -> management accounts.
- Proposed results: August profit 191 after Sue's bonus accrued in the worksheet, year to date (774); balance sheet 110,663 at 31 August; cash fell 225.50 despite the profit (opens September).

## Episode 5: October (DONE, 18:46, approved by Andreas 2026-12-27)
- Plan in `october/NUMBERS.md` (21 entries, 30 accounts, checked by `october/tools/oct_numbers.py`) and `october/SCRIPT.md` (11 scenes, about 20 minutes in total).
- Focus: the **BAS** for July to September (collected 360, paid 1,236, refund 876 expected in November). Everything else is a recap or quick run.
- One-off order from NTE Primary School (40 stools). Results: October profit 1,462, year to date +1,083, cash 101,503.70, balance sheet 112,647.
- Ends with Sue asking for a company car (seed for leases and right-of-use assets in November).

## Episode 6: November (PLAN APPROVED by Andreas 2026-12-28)
- Plan in `november/NUMBERS.md` (24 entries, 33 accounts, checked by `november/tools/nov_numbers.py`) and `november/SCRIPT.md` (12 scenes; the length is not capped at 20 minutes).
- Focus: **Sue's car lease** (right-of-use asset 10,000, lease liability 10,000, 36 payments of 174.29 plus GST, balloon 4,500), how it differs from the machine, and when leasing beats buying. The $876 refund is matched first, then a quick recap.
- Results: November profit 184.16, year to date 1,267.16, cash 102,724.03, balance sheet 122,799.04.

## Coming months (Andreas, 2026-12-25 and 28)
- **December:** June hires an accountant, who brings in annual, sick and long service leave (not accounted for until then). The machine loan paydown starts, to compare with the car lease. **Car running costs** (fuel, insurance, registration) go in too (Andreas, 2026-12-29; amounts to be agreed); November left them out.
- **January:** super timing is adjusted (real rule since 1 July 2026: the fund must receive it within 7 business days of payday).
