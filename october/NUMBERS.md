# Episode 5, October: numbers (APPROVED by Andreas 2026-12-25)

Every figure is computed and checked by `october/tools/oct_numbers.py` (`python3 october/tools/oct_numbers.py`; it asserts each entry balances, the BAS agrees with the books, the trial balance and balance sheet balance, and the cash bridge holds).
Opening balances are the **September closing** in `september/NUMBERS.md`.

## Assumptions (change any and the totals move)

| Item | Value | Source |
|---|---|---|
| BAS | **One** BAS for July to September, lodged early in October, **before** any October bill. Refund **$876** arrives in November | Andreas, 2026-12-24 and 25 |
| Whole dollars | The form takes whole dollars, cents dropped (ATO rule): 1,236.40 becomes 1,236. The $0.40 stays in GST receivable and rolls into the next claim (simplification) | Plan approved 2026-12-25 |
| New account | **1310 BAS refund due**, so GST receivable starts October clean and the $876 has its own line to match in November | Andreas, 2026-12-25 |
| NTE Primary School | One-off, 40 stools at $30 + GST: $1,200 + $120 = **$1,320**, paid on delivery like the stores. (Private note: NTE = "Not Too Early") | Andreas; paid on delivery assumed |
| Regular sales | O Mart, Kay Mart, Man Shop, 20 each: $1,800 + $180 = $1,980 | Andreas |
| Production | Same as September: 90 stools from 100 kg (10 kg offcuts), $100 | Andreas |
| Stools | 110 + 90 - 100 = **100 left** | Derived |
| Cost of goods sold | First made, first shipped: 20 August stools ($21.11) + 80 September stools ($88.89) = **$110**. Count: 121 + 100 - 111 | Series method |
| Bills | Wood 110, rent 220, loan interest 28, George 500, Sue 300: as September. Electricity for September's power (90 stools) $99 + $9.90 = $108.90 | Series |
| Last month's debts | Sue's September bonus **$90** and September's super **$107**, both paid | As September |
| Shipping | 100 x $0.50 = $50 + $5 GST = $55 | As September |
| Sue's bonus | 5% x **3,000** (school order included) = **$150**, super $18, accrued and paid in November | Andreas, 2026-12-25 |
| Deposit interest | 60,602 x 4% / 12 = 202.01, shown **$202** | Series |
| Depreciation | 167 + 22 = **$189** | Series |

## The BAS, July to September

**GST we paid (credits, box 1B).** Every figure ties to an invoice already shown in an episode.

| Invoice | July | August | September | Total |
|---|---|---|---|---|
| **Universal Stool Maker** | **1,000** | | | **1,000** |
| Phones | | 80 | | 80 |
| Rent | 20 | 20 | 20 | 60 |
| Wood | 10 | 10 | 10 | 30 |
| Desk and chair | | 25 | | 25 |
| Electricity | 4 | 5.50 | 9.90 | 19.40 |
| Training | 15 | | | 15 |
| Shipping | | 3 | 3 | 6 |
| Workshop supplies | 1 | | | 1 |
| **Total** | **1,050** | **143.50** | **42.90** | **1,236.40** |

No GST, so not in 1B: wages, super, loan interest.

| Box | Meaning | Amount | Check |
|---|---|---|---|
| G1 | Total sales | 4,562 | stores 3,960 including GST + bank interest 602 (reported, but carries no GST) |
| 1A | GST we collected | 360 | 3,960 / 11 = 360 |
| 1B | GST we paid | 1,236 | table above, cents dropped |
| | **Refund (1B - 1A)** | **876** | books say 876.40 |

**Without the machine the answer flips:** 360 - 236 = **$124 to pay**.

## Journal, October (21 entries)

| # | Scene | Event | Debit | Credit |
|---|---|---|---|---|
| 1 | 5 | **Lodge the BAS** (no cash, no profit) | GST payable 360; BAS refund due 876 | GST receivable 1,236 |
| 2 | 6 | Wood | Raw materials 100; GST receivable 10 | Transaction 110 |
| 3 | 6 | Electricity (September's power) | Electricity 99; GST receivable 9.90 | Transaction 108.90 |
| 4 | 6 | Rent | Rent 200; GST receivable 20 | Transaction 220 |
| 5 | 6 | Loan interest | Interest expense 28 | Transaction 28 |
| 6 | 6 | George's wages | Wages 500 | Transaction 500 |
| 7 | 6 | George's super | Super expense 60 | Super payable 60 |
| 8 | 6 | Sue's base salary | Wages 300 | Transaction 300 |
| 9 | 6 | Sue's super | Super expense 36 | Super payable 36 |
| 10 | 6 | Pay Sue's September bonus | Accrued expenses 90 | Transaction 90 |
| 11 | 6 | Pay September's super | Super payable 107 | Transaction 107 |
| 12 | 8 | Production, 90 stools | Finished goods 100 | Raw materials 100 |
| 13 | 8 | Three stores, 60 stools | Transaction 1,980 | Sales 1,800; GST payable 180 |
| 14 | 8 | **NTE Primary School, 40 stools** | Transaction 1,320 | Sales 1,200; GST payable 120 |
| 15 | 8 | Shipping, 100 stools | Shipping 50; GST receivable 5 | Transaction 55 |
| 16 | 9 | Deposit interest | Deposit 202 | Interest income 202 |
| 17 | 9 | Depreciation, machine | Depreciation 167 | Accum. depr. machinery 167 |
| 18 | 9 | Depreciation, phones | Depreciation 22 | Accum. depr. telephones 22 |
| 19 | 9 | Cost of goods sold | Cost of goods sold 110 | Finished goods 110 |
| 20 | 9 | Sue's bonus accrued | Sales bonus 150 | Accrued expenses 150 |
| 21 | 9 | Super on the bonus | Super expense 18 | Super payable 18 |

November, for reference: Dr Transaction 876 / Cr BAS refund due 876.

Finished goods account: 121 + 100 made - 110 sold = **111** (100 stools). Raw materials: 45 + 100 - 100 = **45**. Wood still to come under the contract: 600 kg.

## October bank statement

Transaction account: opening 38,918.60. Out: wood 110; electricity 108.90; rent 220; loan interest 28; George 500; Sue 300; Sue's bonus 90; super 107; shipping 55 (total 1,518.90). In: three stores 1,980; school 1,320. Closing **40,699.70** (+1,781.10). **No tax office line yet.**
Deposit: 60,602 + 202 = **60,804**. Total cash **101,503.70** (+1,983.10).

## Income statement (first quarter = the BAS quarter)

| | Jul-Sep | October | Total |
|---|---|---|---|
| Sales | 3,600 | 3,000 | 6,600 |
| Cost of goods sold | (124) | (110) | (234) |
| **Gross profit** | **3,476** | **2,890** | **6,366** |
| Interest income | 602 | 202 | 804 |
| Wages | (2,100) | (800) | (2,900) |
| Super | (274) | (114) | (388) |
| Training | (150) | | (150) |
| Rent | (600) | (200) | (800) |
| Electricity | (194) | (99) | (293) |
| Workshop supplies | (10) | | (10) |
| R&D expenses | (10) | | (10) |
| Office furniture | (250) | | (250) |
| Shipping | (60) | (50) | (110) |
| Sales bonus | (180) | (150) | (330) |
| Depreciation | (545) | (189) | (734) |
| Loan interest | (84) | (28) | (112) |
| Total expenses | (4,457) | (1,630) | (6,087) |
| **Profit (loss)** | **(379)** | **1,462** | **1,083** |

Without the school order October would have made $393; the order added $1,069.

## Balance sheet

| | 30 September | October | 31 October |
|---|---|---|---|
| Cash (transaction + deposit) | 99,520.60 | 1,983.10 | 101,503.70 |
| GST receivable | 1,236.40 | (1,191.10) | 45.30 |
| **BAS refund due** | | **876** | **876** |
| Inventories | 166 | (10) | 156 |
| Machine, net | 9,499 | (167) | 9,332 |
| Telephones, net | 756 | (22) | 734 |
| **Total assets** | **111,178** | **1,469** | **112,647** |
| GST payable | 360 | (60) | 300 |
| Accrued expenses (Sue's bonus) | 90 | 60 | 150 |
| Super payable | 107 | 7 | 114 |
| Bank loan | 11,000 | 0 | 11,000 |
| **Total liabilities** | **11,557** | **7** | **11,564** |
| **Net assets** | **99,621** | **1,462** | **101,083** |
| Share capital | 100,000 | | 100,000 |
| Profit (loss), accumulated | (379) | 1,462 | 1,083 |
| **Total equity** | **99,621** | **1,462** | **101,083** |

GST receivable moves by (1,236) claimed + 44.90 new; GST payable by (360) cleared + 300 new.

## Trial balance at 31 October (30 accounts, each side 119,702)

Debits: Transaction 40,699.70; Deposit 60,804; GST receivable 45.30; BAS refund due 876; Raw materials 45; Finished goods 111; Machinery 10,000; Telephones 800; Cost of goods sold 234; Wages 2,900; Super 388; Training 150; Rent 800; Electricity 293; Workshop supplies 10; R&D 10; Loan interest 112; Depreciation 734; Office furniture 250; Shipping 110; Sales bonus 330.
Credits: Accum. depreciation machinery 668, telephones 66; GST payable 300; Super payable 114; Bank loan 11,000; Accrued expenses 150; Share capital 100,000; Sales 6,600; Interest income 804.

## Cash check (reference; no cash flow statement scene this month)

Customers 3,300 - suppliers 493.90 - staff 800 - bonus 90 - super 107 - interest paid 28 + interest received 202 = **1,983.10**.
Profit 1,462 + depreciation 189 + less stock 10 + GST collected 300 - GST paid 44.90 + bonus owed 60 more + super owed 7 more = **1,983.10**.

## The true reveals

1. **The machine is the whole refund.** It is $1,000 of the $1,236 claimed (81%). Without it, the same quarter would mean **paying $124**.
2. **The refund is not income.** Lodging changes profit by nothing and cash by nothing: two GST accounts close and one new asset opens.
3. **The next BAS flips.** October alone collected $300 and paid $44.90, so the company already owes **$255.10** for the new quarter.
4. **Forty stools changed the year.** The school order added $1,069, and the year to date moves from (379) to **+1,083**, the first time it is above zero.

## Rules checked against the tax office (ato.gov.au, read 2026-12-25)

- July to September quarter: BAS due **28 October** ([due dates](https://www.ato.gov.au/businesses-and-organisations/preparing-lodging-and-paying/business-activity-statements-bas/due-dates-for-lodging-and-paying-your-bas)).
- Whole dollars, round down, no cents ([complete your BAS](https://www.ato.gov.au/businesses-and-organisations/gst-excise-and-indirect-taxes/gst/completing-your-bas-for-gst/complete-your-bas)).
- Bank interest is reported in G1 ([step 1: sales](https://www.ato.gov.au/businesses-and-organisations/gst-excise-and-indirect-taxes/gst/in-detail/managing-gst-in-your-business/reporting-paying-and-activity-statements/completing-your-bas-for-gst/complete-your-bas/step-1-sales)). The simpler form asks for G1, 1A and 1B ([guide](https://www.ato.gov.au/businesses-and-organisations/preparing-lodging-and-paying/business-activity-statements-bas/goods-and-services-tax-gst/simpler-bas-gst-bookkeeping-guide)).
- A tax invoice is needed to claim on purchases over **$82.50** including GST ([GST credits](https://www.ato.gov.au/businesses-and-organisations/gst-excise-and-indirect-taxes/gst/claiming-gst-credits/when-you-can-claim-a-gst-credit)).
- A refund can be held for checks, and "a small business claiming a large refund for the first time" is a listed reason; the business is told within 30 days ([checking refunds](https://www.ato.gov.au/businesses-and-organisations/preparing-lodging-and-paying/business-activity-statements-bas/bas-and-gst-tips/bas-refund/checking-refunds)). This makes a November refund believable. Say "we expect", not "it always takes".

## Simplifications to flag

- A real BAS can also carry wages, tax withheld and income tax instalments. We show only the GST boxes.
- Income tax on the year-to-date profit is not booked. It has not been modelled in the series and needs its own episode.
- **Super timing:** the series pays super the month after it is earned. Since 1 July 2026 the real rule is "Payday Super": the fund must receive it within 7 business days of payday ([source](https://www.ato.gov.au/businesses-and-organisations/super-for-employers/about-payday-super)). The "real super is quarterly" note in `september/NUMBERS.md` is out of date. October keeps the series timing with a small on-screen note; the timing is **adjusted in January** (Andreas, 2026-12-25).
- **Annual leave and long service leave** are not accounted for yet. They come in **December**, when June hires an accountant (Andreas, 2026-12-25).
