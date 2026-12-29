# Episode 6, November: numbers (APPROVED by Andreas 2026-12-28; workshop supplies added 2026-12-29)

Every figure is computed and checked by `november/tools/nov_numbers.py` (`python3 november/tools/nov_numbers.py`; it asserts each entry balances, the lease payments are worth the car's price, the trial balance and balance sheet balance, and the cash bridge holds).
Opening balances are the **October closing** in `october/NUMBERS.md`.

## Assumptions (change any and the totals move)

| Item | Value | Source |
|---|---|---|
| BAS refund | **$876** lands early in November, matched on the bank statement **before** the recap | Andreas, 2026-12-28 |
| The car | $10,000 if bought outright | Andreas, 2026-12-28 |
| Lease | 3 years (36 payments), interest **3.5%** a year (machine loan 3% + 0.5%) | Andreas, 2026-12-28 |
| Balloon | **$4,500** at the end | Andreas, 2026-12-28 |
| Lease start | 1 November, payments at month end, first on 30 November | Andreas, 2026-12-28 |
| GST on the lease | 10% on each payment: 174.29 + 17.43 = **191.72**, claimed as we pay | Andreas, 2026-12-28 |
| Car life | 8 years (96 months), because June plans to keep it | Andreas, 2026-12-28 |
| Cents | Lease entries keep their cents (the split is the lesson). Everything else follows the series rounding | Assumed |
| Machine loan | Interest only, $27.50 shown as $28. **Paydown starts in December** | Andreas, 2026-12-28 |
| Sales | O Mart, Kay Mart, Man Shop, 20 each: $1,800 + $180. The school order was one-off | As September |
| Production | 90 stools from 100 kg, $100 | As October |
| Stools | 100 + 90 - 60 = **130 left** | Derived |
| Cost of goods sold | 60 stools at $1.11 = 66.67, shown **$67**. Count: 111 + 100 - 144 | Series method |
| Bills | Wood 110, electricity 108.90, rent 220, loan interest 28, George 500, Sue 300 | As October |
| Workshop supplies | **$75.50** plus 7.55 GST = 83.05, DIY King, straight to expenses | Andreas, 2026-12-29 (taken as the price before GST) |
| Last month's debts | Sue's October bonus **$150** (school order included), October's super **$114** | `october/NUMBERS.md` |
| Shipping | 60 x $0.50 = $30 + $3 GST | Series |
| Sue's bonus | 5% x 1,800 = **$90**, super $11, accrued and paid in December | Series |
| Deposit interest | 60,804 x 4% / 12 = 202.68, shown **$203** | Series |

## The lease

Payment: the 36 payments plus the $4,500 balloon must be worth $10,000 today at 3.5% / 12 a month. That gives **$174.29**.

| Month | Interest | Principal | Still owed |
|---|---|---|---|
| Start | | | 10,000.00 |
| **1 (November)** | **29.17** | **145.12** | **9,854.88** |
| 2 | 28.74 | 145.55 | 9,709.33 |
| 3 | 28.32 | 145.97 | 9,563.36 |
| 12 | 24.44 | 149.85 | 8,230.32 |
| 24 | 19.11 | 155.18 | 6,397.69 |
| 36 | 13.59 | 160.70 | 4,499.88 |

The 12 cents missing at the end is rounding in the payment; show 4,500.

- Paid in total: 36 x 174.29 = 6,274.44, plus 4,500 = **10,774.44**. Interest over three years: **774.44**. (All before GST.)
- Without a balloon the payment would be **$293.02** a month.
- After three years the car's book value is 6,250 and the balloon is 4,500.
- If June planned to **hand the car back**, the balloon would leave the debt and the asset would be used up over 3 years, not 8. That is a different set of numbers (asset 5,947.92, $165.22 a month).

## Journal, November (24 entries)

| # | Scene | Event | Debit | Credit |
|---|---|---|---|---|
| 1 | 2 | **BAS refund lands** | Transaction 876 | BAS refund due 876 |
| 2 | 3 | Wood | Raw materials 100; GST receivable 10 | Transaction 110 |
| 3 | 3 | Electricity (October's power) | Electricity 99; GST receivable 9.90 | Transaction 108.90 |
| 4 | 3 | Rent | Rent 200; GST receivable 20 | Transaction 220 |
| 5 | 3 | Machine loan interest | Loan interest 28 | Transaction 28 |
| 6 | 3 | George's wages | Wages 500 | Transaction 500 |
| 7 | 3 | George's super | Super expense 60 | Super payable 60 |
| 8 | 3 | Sue's base salary | Wages 300 | Transaction 300 |
| 9 | 3 | Sue's super | Super expense 36 | Super payable 36 |
| 10 | 3 | Pay Sue's October bonus | Accrued expenses 150 | Transaction 150 |
| 11 | 3 | Pay October's super | Super payable 114 | Transaction 114 |
| 12 | 3 | **Workshop supplies, DIY King** (new this month) | Workshop supplies 75.50; GST receivable 7.55 | Transaction 83.05 |
| 13 | 4 | Production, 90 stools | Finished goods 100 | Raw materials 100 |
| 14 | 4 | Three stores, 60 stools | Transaction 1,980 | Sales 1,800; GST payable 180 |
| 15 | 4 | Shipping | Shipping 30; GST receivable 3 | Transaction 33 |
| 16 | 6 | **Sign the lease, 1 November** (no cash) | **Right-of-use asset 10,000** | **Lease liability 10,000** |
| 17 | 7 | **First lease payment, 30 November** | Lease interest 29.17; Lease liability 145.12; GST receivable 17.43 | Transaction 191.72 |
| 18 | 10 | Deposit interest | Deposit 203 | Interest income 203 |
| 19 | 10 | Depreciation, machine | Depreciation 167 | Accum. depr. machinery 167 |
| 20 | 10 | Depreciation, phones | Depreciation 22 | Accum. depr. telephones 22 |
| 21 | 10 | **Depreciation, car** | Depreciation 104.17 | Accum. depr. car 104.17 |
| 22 | 10 | Cost of goods sold | Cost of goods sold 67 | Finished goods 67 |
| 23 | 10 | Sue's bonus accrued | Sales bonus 90 | Accrued expenses 90 |
| 24 | 10 | Super on the bonus | Super expense 11 | Super payable 11 |

New accounts: **1640** Right-of-use asset - car, **1650** Accum. depreciation - car, **2500** Lease liability, **6120** Lease interest.
Finished goods: 111 + 100 made - 67 sold = **144** (130 stools). Raw materials: 45. Wood still to come under the contract: 500 kg.

## November bank statement

Transaction account: opening 40,699.70. In: refund 876; stores 1,980. Out: nine bills 1,613.95 (110 + 108.90 + 220 + 28 + 500 + 300 + 150 + 114 + 83.05); shipping 33; car 191.72 (total 1,838.67). Closing **41,717.03** (+1,017.33).
Deposit: 60,804 + 203 = **61,007**. Total cash **102,724.03** (+1,220.33; without the refund, +344.33).

## Income statement

| | Jul-Sep | October | November | Total |
|---|---|---|---|---|
| Sales | 3,600 | 3,000 | 1,800 | 8,400 |
| Cost of goods sold | (124) | (110) | (67) | (301) |
| **Gross profit** | **3,476** | **2,890** | **1,733** | **8,099** |
| Interest income | 602 | 202 | 203 | 1,007 |
| Wages | (2,100) | (800) | (800) | (3,700) |
| Super | (274) | (114) | (107) | (495) |
| Training | (150) | | | (150) |
| Rent | (600) | (200) | (200) | (1,000) |
| Electricity | (194) | (99) | (99) | (392) |
| Workshop supplies | (10) | | (75.50) | (85.50) |
| R&D expenses | (10) | | | (10) |
| Office furniture | (250) | | | (250) |
| Shipping | (60) | (50) | (30) | (140) |
| Sales bonus | (180) | (150) | (90) | (420) |
| Depreciation | (545) | (189) | (293.17) | (1,027.17) |
| Loan interest | (84) | (28) | (28) | (140) |
| **Lease interest** | | | **(29.17)** | **(29.17)** |
| Total expenses | (4,457) | (1,630) | (1,751.84) | (7,838.84) |
| **Profit (loss)** | **(379)** | **1,462** | **184.16** | **1,267.16** |

Without the car November would have made $317.50: the $393 of an ordinary month, less the $75.50 of workshop supplies. The car cost profit **133.34** (interest 29.17 + depreciation 104.17).

## Balance sheet

| | 31 October | November | 30 November |
|---|---|---|---|
| Cash (transaction + deposit) | 101,503.70 | 1,220.33 | 102,724.03 |
| GST receivable | 45.30 | 67.88 | 113.18 |
| BAS refund due | 876 | (876) | 0 |
| Inventories | 156 | 33 | 189 |
| Machine, net | 9,332 | (167) | 9,165 |
| Telephones, net | 734 | (22) | 712 |
| **Right-of-use car, net** | | **9,895.83** | **9,895.83** |
| **Total assets** | **112,647** | **10,152.04** | **122,799.04** |
| GST payable | 300 | 180 | 480 |
| Accrued expenses (Sue's bonus) | 150 | (60) | 90 |
| Super payable | 114 | (7) | 107 |
| Bank loan | 11,000 | 0 | 11,000 |
| **Lease liability** | | **9,854.88** | **9,854.88** |
| **Total liabilities** | **11,564** | **9,967.88** | **21,531.88** |
| **Net assets** | **101,083** | **184.16** | **101,267.16** |
| Share capital | 100,000 | | 100,000 |
| Profit, accumulated | 1,083 | 184.16 | 1,267.16 |
| **Total equity** | **101,083** | **184.16** | **101,267.16** |

## Trial balance at 30 November (33 accounts, each side 131,966.05)

Debits: Transaction 41,717.03; Deposit 61,007; GST receivable 113.18; Raw materials 45; Finished goods 144; Machinery 10,000; Telephones 800; Right-of-use asset 10,000; Cost of goods sold 301; Wages 3,700; Super 495; Training 150; Rent 1,000; Electricity 392; Workshop supplies 85.50; R&D 10; Loan interest 140; Depreciation 1,027.17; Office furniture 250; Shipping 140; Sales bonus 420; Lease interest 29.17.
Credits: Accum. depreciation machinery 835, telephones 88, car 104.17; GST payable 480; Super payable 107; Bank loan 11,000; Accrued expenses 90; Lease liability 9,854.88; Share capital 100,000; Sales 8,400; Interest income 1,007.

## Cash check (reference; no cash flow statement scene this month)

Refund 876 + customers 1,980 - suppliers 554.95 - staff 800 - bonus 150 - super 114 - loan interest 28 - car 191.72 + interest received 203 = **1,220.33**.
Profit 184.16 + depreciation 293.17 - more stock 33 + refund 876 + GST collected 180 - GST paid 67.88 - bonus owed 60 less - super owed 7 less - lease principal 145.12 = **1,220.33**.

## The true reveals

1. **$10,000 bigger, no cash moved.** On signing, assets and debts both rise by 10,000. Net assets do not change.
2. **The bank and the profit disagree about the car.** The bank pays 191.72. Profit takes 133.34. GST comes back, principal is not an expense, and depreciation is not a payment.
3. **Leasing is not cheaper.** It costs 774.44 more than paying cash. What it buys is $10,000 kept in the bank.
4. **One debt shrinks, the other does not.** Five months and $140 of interest later, the machine loan is still 11,000 (December's question).

## Why June does not simply pay cash (keep the script honest)

She could: the transaction account holds over $40,000 and earns nothing, so paying cash would save the full 774.44. Only if the $10,000 came out of the 4% deposit would leasing come out ahead, by about $118 over three years. So the script says June **pays for time and a safety cushion**, never that leasing is cheaper.

## Rules checked at the source (read 2026-12-28)

**AASB 16 Leases** ([standard, February 2016 text](https://www.aasb.gov.au/admin/file/content105/c9/AASB16_02-16.pdf)):
- Recognise a right-of-use asset and a lease liability at the start (paragraph 22); the asset at cost (23, 24); the liability at the present value of payments not yet paid (26).
- Those payments include the price of a purchase option the company is reasonably certain to use (27(d)). This is why the balloon is in the 10,000.
- Depreciate over the **asset's** life if the cost reflects using a purchase option; otherwise over the shorter of its life and the lease (32). This is why June's plan to keep the car gives 8 years.
- Interest raises the liability, payments lower it (36). Show lease assets and liabilities separately, or in the notes (47). Show lease interest separately from depreciation (49).
- Applies to years starting on or after 1 January 2019 (preface). Check the latest compiled version before quoting a paragraph on screen.

**Tax office**
- GST is in each lease payment and is claimed as the payments fall due or are paid. Under hire purchase it is all claimed up front. A final payment to take ownership is a separate purchase and may carry GST ([leasing and hire purchase](https://www.ato.gov.au/businesses-and-organisations/gst-excise-and-indirect-taxes/gst/in-detail/rules-for-specific-transactions/agent-consignment-and-progressive-transactions/gst-hire-purchase-and-leasing)). So the 4,500 may have $450 of GST on top.
- For fringe benefits tax, a car lease counts as genuine only if the final amount is not below a set minimum and there is **no agreement in advance to buy the car**. The page's own example uses **46.88%** for a 3-year lease of an asset with an 8-year life ([car leasing](https://www.ato.gov.au/Business/Fringe-benefits-tax/Types-of-fringe-benefits/FBT-on-cars,-other-vehicles,-parking-and-tolls/Cars-and-FBT/Car-leasing-and-FBT)). On $10,000 that is **$4,688**, so our $4,500 is slightly low. With $4,688 the payment would be about $169.33 and every lease figure would move a little.

## Simplifications to flag

- **The last $4,500.** The accounts treat June as almost sure to pay it. A real Australian lease would not promise the sale in advance. In the story: "June plans to keep it", never "June has agreed to buy it".
- **Private use.** If Sue uses the car privately, fringe benefits tax applies. We assume work trips only. The rule on cars kept at an employee's home was not checked.
- **Running costs.** Fuel, insurance and registration are left out of November. One line on screen says so.
- **Current and non-current** debts are not split, as in every episode so far.
- **Low-value leases** can skip these rules. Whether a cheap car could qualify was not confirmed from the standard, so the episode does not mention it.
- Super is still paid a month late (adjusted in January). Leave is not accounted for yet (December). Income tax is not modelled.
