# Episode 3, August: numbers (revised 2026-12-16 with Andreas's answers; awaiting final sign-off)

Every figure here is computed and checked by `august/tools/aug_numbers.py` (run `python3 august/tools/aug_numbers.py`; it asserts each entry balances, the trial balance agrees, the balance sheet balances and cash reconciles).

## Assumptions (change any of these and the totals below move)

| Item | Value | Source |
|---|---|---|
| Opening balances 1 August | July closing: transaction 38,922; deposit 60,200; GST receivable 1,050; raw materials 40 (40 kg); finished goods 50 (50 stools); machinery 10,000 less 167; loan 11,000; super payable 60; share capital 100,000; July loss (965) | `day-two/NUMBERS.md` |
| Booking style | **Cash style** for the recap bills: invoice arrives, pay it, straight to expense. No accounts payable. The one accrual is Sue's bonus, at month end. | Andreas, 2026-12-16 |
| GST | 10% on purchases and sales; not on wages, super or interest. GST paid goes to **GST receivable** (asset, 1300); GST collected goes to **GST payable** (liability, 2100, new). Nothing is paid to or claimed from the tax office in August. | Series convention |
| Loan interest | $28 a month ($27.50 shown as $28), interest only | July |
| Rent | $200 + $20 GST, Mrs Lee | July |
| Wood | 100 kg delivered, $100 + $10 GST; one contract price ($1/kg) for all deliveries, no FIFO for wood | Andreas |
| Electricity | Sparky Power bill for **July's** power: $1 x 50 stools + 10% office = **$55 + $5.50 GST = $60.50**, paid and booked in August (cash style) | Andreas |
| George | $500 wages paid; super 12% = $60 owed | July |
| Sue Perdeal | Starts 1 August. $300 base paid; super 12% = $36 owed. Bonus 5% of sales before GST = $90, **accrued at 31 August** in June's worksheet (earned in August, paid in September), plus super 12% = $10.80, shown as **$11** | Andreas, 2026-12-16 (accrual) |
| Desk and chair | $150 + $100 = $250 + $25 GST, Allen Key Office Stuff. Each item under the **$300 capitalisation policy**, so expensed (6090) | Andreas |
| Phones | 2 x $400 = $800 + $80 GST (assumed pre-GST). Each over $300, so an asset (1620 Telephones). Straight line over **3 years** from August, as the machine was depreciated from the month it was first used: $800 / 36 = $22.22, shown as **$22** | Andreas; method matches July |
| Production | 40 kg left from July + 100 kg delivered = 140 kg. 90 stools use 90 kg, plus 5 kg offcuts (wastage) absorbed into the stool cost: **95 kg used, 45 kg left**. Cost of an August stool = 95 / 90 = $1.06 | Andreas |
| Stools on the shelf | **50 July stools + 90 August stools = 140** | July closing (see open question 1) |
| Sales | 3 orders x 20 stools (O Mart, Kay Mart, Man Shop) at $30 + GST, paid on delivery: $1,800 + $180 GST = **$1,980** in | Andreas |
| Shipping | Postal Service, **$0.50 a stool** (Andreas's offer) x 60 = $30 + $3 GST, expensed (6100) | open question 6 |
| Cost of goods sold | **First made, first shipped** (FIFO, a queue): the 50 July stools at $1.00 go first, then 10 August stools at $1.06 = $60.56, shown as **$61**. Booked from the month-end **stock count**: opening 50 + made 95 - left 84 = 61. 80 stools stay on the shelf ($84). | open question 2 |
| Deposit interest | 60,200 x 4% / 12 = $200.67, shown as **$201**, added to the deposit | July method |
| Depreciation | Machine $167 + phones $22 = **$189** | |
| Rounding | Whole dollars as in July (bonus super 10.80 shown as 11), except the electricity GST ($5.50), so cash carries 50 cents | |

## New accounts (9)

| No. | Account | Type | Scene |
|---|---|---|---|
| 1620 | Telephones | Asset | 5 |
| 1630 | Accumulated depreciation - telephones | Minus asset | 8 |
| 2100 | GST payable | Liability | 7 |
| 4000 | Sales | Income | 7 |
| 5000 | Cost of goods sold | Expense | 8 |
| 6090 | Office furniture (under $300) | Expense | 5 |
| 6100 | Shipping | Expense | 7 |
| 2400 | Accrued expenses | Liability | 8 |
| 6110 | Sales bonus | Expense | 8 |

Sue's base pay goes to the existing 6000 Wages and 6010 Super expense; her bonus to 6110 Sales bonus. The general ledger grows from 20 to 29 accounts.

## Journal, August (19 entries)

| # | Scene | Event | Debit | Credit |
|---|---|---|---|---|
| 1 | 2 | Loan interest, Bank of Promises (no GST) | Interest expense 28 | Transaction 28 |
| 2 | 2 | Rent, Mrs Lee | Rent 200; GST receivable 20 | Transaction 220 |
| 3 | 2 | Wood delivery, Tom's Timber, 100 kg | Raw materials 100; GST receivable 10 | Transaction 110 |
| 4 | 3 | Electricity for July's power, Sparky Power | Electricity 55; GST receivable 5.50 | Transaction 60.50 |
| 5 | 3 | George's wages | Wages 500 | Transaction 500 |
| 6 | 3 | George's super 12% | Super expense 60 | Super payable 60 |
| 7 | 4 | Sue's base salary | Wages 300 | Transaction 300 |
| 8 | 4 | Sue's super 12% | Super expense 36 | Super payable 36 |
| 9 | 5 | Desk and chair (each under $300) | Office furniture 250; GST receivable 25 | Transaction 275 |
| 10 | 5 | Two phones (each over $300) | Telephones 800; GST receivable 80 | Transaction 880 |
| 11 | 6 | Production: 95 kg into 90 stools | Finished goods 95 | Raw materials 95 |
| 12 | 7 | Three orders, 60 stools, paid on delivery | Transaction 1,980 | Sales 1,800; GST payable 180 |
| 13 | 7 | Shipping, 60 x $0.50 | Shipping 30; GST receivable 3 | Transaction 33 |
| 14 | 8 | Deposit interest, capitalised | Deposit 201 | Interest income 201 |
| 15 | 8 | Depreciation, machine | Depreciation 167 | Accum. depr. machinery 167 |
| 16 | 8 | Depreciation, phones | Depreciation 22 | Accum. depr. telephones 22 |
| 17 | 8 | Cost of goods sold, from the stock count | Cost of goods sold 61 | Finished goods 61 |
| 18 | 8 | Sue's bonus, 5% x 1,800, earned in August, paid in September | Sales bonus 90 | Accrued expenses 90 |
| 19 | 8 | Super on the bonus, 12% x 90 = 10.80 | Super expense 11 | Super payable 11 |

Entries 1 to 13 are transactions (each has a paper from outside: invoice, payslip, receipt, order). Entries 14 to 19 are June's month-end worksheet adjustments (no paper from outside; June's working paper is the evidence).

## Inventory

| | Raw materials (kg = $) | Finished goods (stools) | Finished goods ($) |
|---|---|---|---|
| 1 August | 40 | 50 | 50 |
| Delivered | +100 | | |
| Made (90 stools, 5 kg offcuts) | -95 | +90 | +95 |
| Sold (first made, first shipped) | | -60 | -61 |
| **31 August** | **45** | **80** | **84** |

Wood commitment note: 800 kg still to come from Tom's Timber, 8 deliveries, $800 + GST (a commitment, not a liability).

## Trial balance at 31 August (29 accounts; income and expenses year to date; each side 113,994)

| Account | Debit | Credit |
|---|---|---|
| 1010 Bank - transaction | 38,495.50 | |
| 1020 Bank - deposit | 60,401 | |
| 1300 GST receivable | 1,193.50 | |
| 1400 Raw materials | 45 | |
| 1410 Finished goods | 84 | |
| 1600 Machinery | 10,000 | |
| 1610 Accum. depreciation - machinery | | 334 |
| 1620 Telephones | 800 | |
| 1630 Accum. depreciation - telephones | | 22 |
| 2100 GST payable | | 180 |
| 2200 Super payable | | 167 |
| 2300 Bank loan | | 11,000 |
| 2400 Accrued expenses | | 90 |
| 3000 Share capital | | 100,000 |
| 4000 Sales | | 1,800 |
| 4100 Interest income | | 401 |
| 5000 Cost of goods sold | 61 | |
| 6000 Wages | 1,300 | |
| 6010 Super expense | 167 | |
| 6020 Training | 150 | |
| 6030 Rent | 400 | |
| 6040 Electricity | 95 | |
| 6050 Workshop supplies | 10 | |
| 6060 R&D expenses | 10 | |
| 6070 Interest expense | 56 | |
| 6080 Depreciation | 356 | |
| 6090 Office furniture | 250 | |
| 6100 Shipping | 30 | |
| 6110 Sales bonus | 90 | |
| **Total** | **113,994** | **113,994** |

## Management accounts: income statement

| | August | Year to date (July + August) |
|---|---|---|
| Sales | 1,800 | 1,800 |
| Cost of goods sold | (61) | (61) |
| **Gross profit** | **1,739** | **1,739** |
| Interest income | 201 | 401 |
| Wages (George 500, Sue 300) | (800) | (1,300) |
| Super (George 60, Sue 36, on bonus 11) | (107) | (167) |
| Training | | (150) |
| Rent | (200) | (400) |
| Electricity | (55) | (95) |
| Workshop supplies | | (10) |
| R&D expenses | | (10) |
| Office furniture | (250) | (250) |
| Shipping | (30) | (30) |
| Sales bonus (Sue, 5%) | (90) | (90) |
| Depreciation (machine 167, phones 22) | (189) | (356) |
| Loan interest | (28) | (56) |
| Total expenses | (1,749) | (2,914) |
| **Profit (loss)** | **191** | **(774)** |

Check: July (965) + August 191 = YTD (774).

## Management accounts: balance sheet

Three columns (Andreas, 2026-12-16): **July** (the balance at 31 July, which includes the opening balances brought in from June), **August** (the movement during August) and **Total** (the balance at 31 August). On every line July + August = Total.

| | July | August | Total (31 August) |
|---|---|---|---|
| Cash (transaction + deposit) | 99,122 | (225.50) | 98,896.50 |
| GST receivable | 1,050 | 143.50 | 1,193.50 |
| Inventories (raw materials + finished goods) | 90 | 39 | 129 |
| **Current assets** | 100,262 | (43) | 100,219 |
| Machine, net (10,000 less depreciation) | 9,833 | (167) | 9,666 |
| Telephones, net (800 less 22) | | 778 | 778 |
| **Total assets** | **110,095** | **568** | **110,663** |
| GST payable | | 180 | 180 |
| Accrued expenses (Sue's bonus) | | 90 | 90 |
| Super payable | 60 | 107 | 167 |
| **Current liabilities** | 60 | 377 | 437 |
| Bank loan (non-current) | 11,000 | 0 | 11,000 |
| **Total liabilities** | 11,060 | 377 | 11,437 |
| **Net assets** | **99,035** | **191** | **99,226** |
| Share capital | 100,000 | 0 | 100,000 |
| Profit (loss), accumulated | (965) | 191 | (774) |
| **Total equity** | **99,035** | **191** | **99,226** |

Checks: each column balances (110,095 = 11,060 + 99,035; 568 = 377 + 191; 110,663 = 11,437 + 99,226). Each column's equity change is that month's result: July (965), August 191, matching the income statement. Cash in the Total column = bank statements (38,495.50 + 60,401).

## The true reveals (from these numbers only)

1. **First profit, less cash.** August made a profit of $191, yet cash fell $225.50 (99,122 to 98,896.50). The gap, for the hook only (the full cash flow statement is a later month): profit 191 + depreciation 189 + super still owed 107 + bonus owed 90 + GST collected and not yet paid 180 - extra GST to claim 143.50 - phones 800 - more stock 39 = -225.50.
2. **$880 left the bank for phones; only $22 became an expense** this month. The desk and chair, $275 out, were all expense.
3. **60 stools sold for $1,800; the wood in them cost $61.** Yet profit is only $191, because wages, rent and the rest are expenses here (the series simplification: only wood goes into stool cost).
4. **The year is still in the red:** year to date (774), even after August's profit.
5. **The stools Sue sold were July's stools first** (first made, first shipped), and 80 stools are still on the shelf.

## Debit and credit: increase and decrease (Andreas's August note)

| Where | Debit | Credit | August example |
|---|---|---|---|
| Asset (balance sheet) | increase | decrease | Dr Transaction 1,980 (cash up); Cr Finished goods 61 (stools leave) |
| Liability or equity (balance sheet) | decrease | increase | Cr GST payable 180, Cr Accrued expenses 90 (we owe more) |
| Income (income statement) | decrease profit | **increase profit** | Cr Sales 1,800: the first credit that makes profit go up |
| Expense (income statement) | **decrease profit** | increase profit | Dr Cost of goods sold 61 |

## Carried to September

Sue's bonus is paid in September: Dr Accrued expenses 90 / Cr Transaction 90 (no new expense; it was booked in August). Super payable 167 and the GST position (receivable 1,193.50, payable 180, net 1,013.50 to claim) wait for the quarter.
