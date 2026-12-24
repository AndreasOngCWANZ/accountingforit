# Episode 4, September: numbers (APPROVED by Andreas 2026-12-19; super paid by bank transfer)

Every figure is computed and checked by `september/tools/sep_numbers.py` (`python3 september/tools/sep_numbers.py`; it asserts each entry balances, the trial balance agrees, the balance sheet balances, both cash flow statements reconcile and both profit-to-cash bridges hold).
Opening balances are the **August closing** in `august/NUMBERS.md` (PR for August: branch `claude/project-thread-ezposv`).

## Assumptions (change any and the totals move)

| Item | Value | Source |
|---|---|---|
| Opening 1 September | transaction 38,495.50; deposit 60,401; GST receivable 1,193.50; raw materials 45 (45 kg); finished goods 84 (80 stools); machinery 10,000 less 334; telephones 800 less 22; GST payable 180; super payable 167; accrued expenses 90; loan 11,000; share capital 100,000; losses to date (774) | August closing |
| Booking style | Cash style for bills, as in July and August: invoice arrives, pay it, straight to expense. The only accruals are Sue's bonus and its super, at month end | Andreas |
| BAS | **Not in September** (moved to October). GST receivable and payable carry forward unpaid | Andreas, 2026-12-19 |
| Wood delivery | 100 kg, $100 + $10 GST, one contract price | Series |
| Electricity | Bill for **August's** power: 90 stools x $1 + 10% office = **$99 + $9.90 GST = $108.90** (same rule as July's $55) | Derived, confirm |
| Rent | $200 + $20 GST | Series |
| Loan interest | $28 (27.50 shown as 28), no GST | Series |
| George | $500 paid; super 12% = $60 owed | Series |
| Sue | $300 paid; super 12% = $36 owed | August |
| Paying last month's bills | **Sue's bonus $90** paid (Dr Accrued expenses, no new expense). **Super $167** paid in full: July 60 + August 107 (George 60 + Sue 36 + 11 on the bonus). Real super is quarterly; paying monthly is a simplification | Andreas: super paid in September |
| Production | 45 kg left + 100 kg delivered = 145 kg. 90 stools use **100 kg** (90 kg in stools + 10 kg offcuts, 10% wastage) absorbed into cost: **$100 / 90 = $1.11 a stool**. 45 kg left | Andreas (about 100 kg); confirm |
| Stools | 80 (August, $1.056 each) + 90 new = 170; sell 60; **110 left** (Andreas's note said 60 left, written from the old "30 in stock"; August actually closed on 80) | Corrected, confirm |
| Sales | Same as August: 3 orders (O Mart, Kay Mart, Man Shop) x 20 stools at $30 + GST: $1,800 + $180 = **$1,980** paid on delivery | Andreas |
| Shipping | Same as August: $0.50 x 60 = $30 + $3 GST | Assumed |
| Cost of goods sold | First made, first shipped: 60 of the 80 August stools = 60 x 95/90 = $63.33, shown **$63**. Stock count: 84 + 100 - 121 = 63 (20 August stools $21 + 90 September stools $100 = $121) | August method |
| Deposit interest | 60,401 x 4% / 12 = 201.34, shown **$201**, added to the deposit | Series |
| Depreciation | Machine 167 + phones 22 = **$189** | Series |
| Bonus at 30 September | 5% x 1,800 = $90 accrued, paid in October; super 12% = 10.80, shown **$11** | August method |

No new accounts: all 29 from August are enough.

## Journal, September (19 entries)

| # | Scene | Event | Debit | Credit |
|---|---|---|---|---|
| 1 | 6 | Loan interest (no GST) | Interest expense 28 | Transaction 28 |
| 2 | 6 | Wood, Tom's Timber, 100 kg | Raw materials 100; GST receivable 10 | Transaction 110 |
| 3 | 6 | Electricity for August's power | Electricity 99; GST receivable 9.90 | Transaction 108.90 |
| 4 | 6 | Rent, Mrs Lee | Rent 200; GST receivable 20 | Transaction 220 |
| 5 | 6 | George's wages | Wages 500 | Transaction 500 |
| 6 | 6 | George's super 12% | Super expense 60 | Super payable 60 |
| 7 | 6 | Sue's base salary | Wages 300 | Transaction 300 |
| 8 | 6 | Sue's super 12% | Super expense 36 | Super payable 36 |
| 9 | 7 | **Pay Sue's August bonus** | Accrued expenses 90 | Transaction 90 |
| 10 | 8 | **Pay the super owed** | Super payable 167 | Transaction 167 |
| 11 | 9 | Production: 100 kg into 90 stools | Finished goods 100 | Raw materials 100 |
| 12 | 10 | Three orders, 60 stools | Transaction 1,980 | Sales 1,800; GST payable 180 |
| 13 | 10 | Shipping, 60 x $0.50 | Shipping 30; GST receivable 3 | Transaction 33 |
| 14 | 11 | Deposit interest | Deposit 201 | Interest income 201 |
| 15 | 11 | Depreciation, machine | Depreciation 167 | Accum. depr. machinery 167 |
| 16 | 11 | Depreciation, phones | Depreciation 22 | Accum. depr. telephones 22 |
| 17 | 11 | Cost of goods sold, stock count | Cost of goods sold 63 | Finished goods 63 |
| 18 | 11 | Sue's bonus accrued | Sales bonus 90 | Accrued expenses 90 |
| 19 | 11 | Super on the bonus | Super expense 11 | Super payable 11 |

Entries 9 and 10 are the first payments of earlier expenses: no new expense, only a liability falling and cash going out.

## September bank statement (every transaction appears; dates set at build)

Transaction account: opening 38,495.50. Out: loan interest 28; rent 220; wood 110; electricity 108.90; Sue's bonus 90; super 167; shipping 33; George 500; Sue 300. In: three store payments 3 x 660 = 1,980. Closing **38,918.60** (net +423.10).
Deposit account: opening 60,401, interest +201, closing **60,602**. Total cash 99,520.60 (+624.10).

## Inventory

| | Raw materials (kg = $) | Finished goods (stools) | Finished goods ($) |
|---|---|---|---|
| 1 September | 45 | 80 | 84 |
| Delivered | +100 | | |
| Made (90 stools, 10 kg offcuts) | -100 | +90 | +100 |
| Sold (first made, first shipped) | | -60 | -63 |
| **30 September** | **45** | **110** | **121** |

## August cash flow statement (scene 2; direct method, cash = transaction + deposit)

| | |
|---|---|
| Received from customers | 1,980.00 |
| Paid to suppliers (rent 220, wood 110, electricity 60.50, desk and chair 275, shipping 33) | (698.50) |
| Paid to staff (George 500, Sue 300) | (800.00) |
| Interest paid | (28.00) |
| Interest received (deposit) | 201.00 |
| **Net cash from operating activities** | **654.50** |
| Phones (800 + GST 80) | (880.00) |
| **Net cash from investing activities** | **(880.00)** |
| **Change in cash** | **(225.50)** |
| Cash 1 August 99,122; **31 August 98,896.50** | |

Simplification to flag on screen: the phones' $80 GST is shown with the $800 (the whole $880 is one payment). Super owed (107 + July's 60) and the bonus (90) are **not** cash flows in August: that is the "spotted" item.

## Profit to cash, August (scene 3: the reconciliation)

| | |
|---|---|
| Profit | 191 |
| + Depreciation (not cash) | 189 |
| + Super owed, not paid | 107 |
| + Bonus owed, not paid | 90 |
| + GST collected, not yet paid over | 180 |
| - GST paid on purchases, to claim back (143.50 less the 80 shown with the phones) | (63.50) |
| - More stock | (39) |
| **Net cash from operating activities** | **654.50** |

| Item | Cash out | Expense this month | Why the gap |
|---|---|---|---|
| Desk and chair | 275 | 250 | the other 25 is GST, an asset (GST receivable) |
| Phones | 880 | **22** | 800 became an **asset** (778 after one month); 80 is GST receivable |

The desk and chair reconcile with one line (GST). The phones do not: 880 out, 22 expense. That gap is the episode's first mystery.

## The phone across the three statements, August (scene 5)

| Statement | What it shows |
|---|---|
| Balance sheet, 31 Aug | Telephones 800 less 22 = **778** asset |
| Income statement, August | Depreciation on phones **22** |
| Cash flow, August | Investing: **(880)** (800 + 80 GST) |
| Link | 800 cost = 22 expensed + 778 still to expense over the next 35 months; the GST 80 sits in GST receivable |

## Trial balance at 30 September (29 accounts, income and expenses year to date, each side 116,304)

| Account | Debit | Credit |
|---|---|---|
| 1010 Bank - transaction | 38,918.60 | |
| 1020 Bank - deposit | 60,602 | |
| 1300 GST receivable | 1,236.40 | |
| 1400 Raw materials | 45 | |
| 1410 Finished goods | 121 | |
| 1600 Machinery | 10,000 | |
| 1610 Accum. depreciation - machinery | | 501 |
| 1620 Telephones | 800 | |
| 1630 Accum. depreciation - telephones | | 44 |
| 2100 GST payable | | 360 |
| 2200 Super payable | | 107 |
| 2300 Bank loan | | 11,000 |
| 2400 Accrued expenses | | 90 |
| 3000 Share capital | | 100,000 |
| 4000 Sales | | 3,600 |
| 4100 Interest income | | 602 |
| 5000 Cost of goods sold | 124 | |
| 6000 Wages | 2,100 | |
| 6010 Super expense | 274 | |
| 6020 Training | 150 | |
| 6030 Rent | 600 | |
| 6040 Electricity | 194 | |
| 6050 Workshop supplies | 10 | |
| 6060 R&D expenses | 10 | |
| 6070 Interest expense | 84 | |
| 6080 Depreciation | 545 | |
| 6090 Office furniture | 250 | |
| 6100 Shipping | 60 | |
| 6110 Sales bonus | 180 | |
| **Total** | **116,304** | **116,304** |

## Management accounts: income statement (columns July, August, September, Total = year to date)

| | July | August | September | Total |
|---|---|---|---|---|
| Sales | | 1,800 | 1,800 | 3,600 |
| Cost of goods sold | | (61) | (63) | (124) |
| **Gross profit** | | **1,739** | **1,737** | **3,476** |
| Interest income | 200 | 201 | 201 | 602 |
| Wages | (500) | (800) | (800) | (2,100) |
| Super | (60) | (107) | (107) | (274) |
| Training | (150) | | | (150) |
| Rent | (200) | (200) | (200) | (600) |
| Electricity | (40) | (55) | (99) | (194) |
| Workshop supplies | (10) | | | (10) |
| R&D expenses | (10) | | | (10) |
| Office furniture | | (250) | | (250) |
| Shipping | | (30) | (30) | (60) |
| Sales bonus | | (90) | (90) | (180) |
| Depreciation | (167) | (189) | (189) | (545) |
| Loan interest | (28) | (28) | (28) | (84) |
| Total expenses | (1,165) | (1,749) | (1,543) | (4,457) |
| **Profit (loss)** | **(965)** | **191** | **395** | **(379)** |

## Management accounts: balance sheet (July balance, August movement, September movement, Total at 30 September)

| | July | August | September | Total |
|---|---|---|---|---|
| Cash (transaction + deposit) | 99,122 | (225.50) | 624.10 | 99,520.60 |
| GST receivable | 1,050 | 143.50 | 42.90 | 1,236.40 |
| Inventories | 90 | 39 | 37 | 166 |
| Machine, net | 9,833 | (167) | (167) | 9,499 |
| Telephones, net | | 778 | (22) | 756 |
| **Total assets** | **110,095** | **568** | **515** | **111,178** |
| GST payable | | 180 | 180 | 360 |
| Accrued expenses: Sue's August bonus | | 90 | (90) | 0 |
| Accrued expenses: Sue's September bonus | | | 90 | 90 |
| Super payable | 60 | 107 | (60) | 107 |
| Bank loan | 11,000 | 0 | 0 | 11,000 |
| **Total liabilities** | **11,060** | **377** | **120** | **11,557** |
| **Net assets** | **99,035** | **191** | **395** | **99,621** |
| Share capital | 100,000 | | | 100,000 |
| Profit (loss), accumulated | (965) | 191 | 395 | (379) |
| **Total equity** | **99,035** | **191** | **395** | **99,621** |

Checks: 110,095 = 11,060 + 99,035; 568 = 377 + 191; 515 = 120 + 395; 111,178 = 11,557 + 99,621. Each month's equity change equals that month's result.

## September cash flow statement (finale; direct method)

| | |
|---|---|
| Received from customers | 1,980.00 |
| Paid to suppliers (rent 220, wood 110, electricity 108.90, shipping 33) | (471.90) |
| Paid to staff (George 500, Sue 300) | (800.00) |
| Paid to staff: Sue's August bonus | (90.00) |
| Paid to super fund (July and August) | (167.00) |
| Interest paid | (28.00) |
| Interest received (deposit) | 201.00 |
| **Net cash from operating activities** | **624.10** |
| Investing, financing | 0 |
| **Change in cash** | **624.10** |
| Cash 1 September 98,896.50; **30 September 99,520.60** | |

Profit to cash, September: profit 395 + depreciation 189 - GST to claim 42.90 + GST collected, not paid 180 - more stock 37 - super paid down 60 = **624.10**.

## The true reveals (from these numbers only)

1. **August's cash fell $225.50 although the business made $654.50 from operations.** The phones ($880 in one payment) did it. (scenes 2 and 3)
2. **Phones: $880 left the bank, $22 became an expense, $778 is still an asset.** The desk and chair were $275 out, $250 expense, 25 GST: they reconcile, the phones do not. (scenes 3 to 5)
3. **September paid $257 of earlier costs** (Sue's $90 bonus and $167 super) and **still cash rose $624.10 on a $395 profit.** (scenes 7, 8, 12)
4. **$180 of September's cash is not ours:** it is GST collected, owed to the tax office; the tax office owes us $1,236.40. Net, they owe us $876.40: October's BAS. (scene 12, seed only)
5. **Year to date still (379):** one more profitable month and the first year's loss is almost gone.

## Debit and credit note (Andreas's thread from August)

Paying a liability is the **opposite side** of the day you created it: Dr Accrued expenses 90 and Dr Super payable 167 (liability down = debit), Cr Transaction (asset down = credit). Scenes 7 and 8 use the six rules from August on screen, then ask "Where do you think this will go?".
