"""August (Episode 3) numbers: journal, trial balance, statements.
Run: python3 august/tools/aug_numbers.py   (prints every figure and asserts each check)."""
from decimal import Decimal as D
from collections import defaultdict

NAMES = {
 "1010":"Bank - transaction","1020":"Bank - deposit","1300":"GST receivable",
 "1400":"Raw materials","1410":"Finished goods","1600":"Machinery","1610":"Accum. depreciation - machinery",
 "1620":"Telephones","1630":"Accum. depreciation - telephones",
 "2100":"GST payable","2400":"Accrued expenses","2200":"Super payable","2300":"Bank loan","3000":"Share capital",
 "3200":"Accumulated losses (July)",
 "4000":"Sales","4100":"Interest income","5000":"Cost of goods sold",
 "6000":"Wages","6010":"Super expense","6020":"Training","6030":"Rent","6040":"Electricity",
 "6050":"Workshop supplies","6060":"R&D expenses","6070":"Interest expense","6080":"Depreciation",
 "6090":"Office furniture (under $300)","6100":"Shipping","6110":"Sales bonus",
}
# Opening balances at 1 August = July closing (debit +, credit -). July P&L closed into 3200 for the BS;
# the YTD income statement adds July's figures from NUMBERS (July) below.
OPEN = {"1010":38922,"1020":60200,"1300":1050,"1400":40,"1410":50,"1600":10000,"1610":-167,
        "2300":-11000,"2200":-60,"3000":-100000,"3200":965}
JULY_IS = {"4100":-200,"6000":500,"6010":60,"6020":150,"6030":200,"6040":40,"6050":10,"6060":10,"6070":28,"6080":167}

J = [  # (no, scene, event, [(acct, debit+/credit-)])
 (1,"2","Loan interest, Bank of Promises (no GST)",[("6070",28),("1010",-28)]),
 (2,"2","Rent, Mrs Lee, 200 + GST 20",[("6030",200),("1300",20),("1010",-220)]),
 (3,"2","Wood, Tom's Timber, 100 kg, 100 + GST 10",[("1400",100),("1300",10),("1010",-110)]),
 (4,"3","Electricity for July's power, Sparky Power, 55 + GST 5.50 (cash style)",[("6040",D("55")),("1300",D("5.50")),("1010",D("-60.50"))]),
 (5,"3","George's wages",[("6000",500),("1010",-500)]),
 (6,"3","George's super 12% (owed)",[("6010",60),("2200",-60)]),
 (7,"4","Sue's base salary",[("6000",300),("1010",-300)]),
 (8,"4","Sue's super 12% (owed)",[("6010",36),("2200",-36)]),
 (9,"5","Desk 150 + chair 100, Allen Key Office Stuff, + GST 25 (each under $300: expense)",[("6090",250),("1300",25),("1010",-275)]),
 (10,"5","Two phones 2 x 400 + GST 80 (each over $300: asset)",[("1620",800),("1300",80),("1010",-880)]),
 (11,"6","Production: 95 kg (90 kg in stools + 5 kg offcuts) into 90 stools",[("1410",95),("1400",-95)]),
 (12,"7","Sales: 3 orders x 20 stools x $30, + GST 180, paid on delivery",[("1010",1980),("4000",-1800),("2100",-180)]),
 (13,"7","Shipping, Postal Service, 60 x 0.50 + GST 3",[("6100",30),("1300",3),("1010",-33)]),
 (14,"8","Deposit interest 60,200 x 4% / 12 = 200.67, capitalised",[("1020",201),("4100",-201)]),
 (15,"8","Depreciation, machine 10,000 / 60",[("6080",167),("1610",-167)]),
 (16,"8","Depreciation, phones 800 / 36 = 22.22",[("6080",22),("1630",-22)]),
 (17,"8","Cost of goods sold by stock count: 50 + 95 - 84",[("5000",61),("1410",-61)]),
 (18,"8","Sue's bonus accrued: 5% x 1,800 (paid in September)",[("6110",90),("2400",-90)]),
 (19,"8","Super on the bonus: 12% x 90 = 10.80, shown as 11 (owed)",[("6010",11),("2200",-11)]),
]
for n,_,e,lines in J:
    assert sum(D(str(a)) for _,a in lines)==0, (n,e)

bal = defaultdict(D); aug = defaultdict(D)
for k,v in OPEN.items(): bal[k]+=D(v)
for _,_,_,lines in J:
    for k,a in lines: bal[k]+=D(str(a)); aug[k]+=D(str(a))

# stock check (FIFO: 50 July stools at $1.00 ship first, then 10 August stools at 95/90)
aug_cost = D(95)/D(90)
cogs = D(50) + 10*aug_cost; closing_fg = 80*aug_cost
assert round(cogs)==61 and round(closing_fg)==84 and 61+84==50+95

def pl(src, acct): return -src.get(acct,D(0))
inc = ["4000","4100"]; exp = [k for k in NAMES if k[0] in "56"]
def statement(src):
    sales=pl(src,"4000"); cg=src.get("5000",D(0)); gp=sales-cg; ii=pl(src,"4100")
    ex={k:src.get(k,D(0)) for k in exp if k!="5000" and src.get(k,0)}
    return sales,cg,gp,ii,ex,gp+ii-sum(ex.values())
ytd = defaultdict(D)
for k,v in JULY_IS.items(): ytd[k]+=D(v)
for k,v in aug.items():
    if k[0] in "456": ytd[k]+=v
s_aug=statement(aug); s_ytd=statement(ytd)
print("JOURNAL"); [print(f" {n:>2} s{sc:<2} {e}: "+", ".join(f"{'Dr' if a>0 else 'Cr'} {NAMES[k]} {abs(D(str(a)))}" for k,a in l)) for n,sc,e,l in J]
for lab,s in (("AUGUST",s_aug),("YEAR TO DATE",s_ytd)):
    sales,cg,gp,ii,ex,np=s
    print(f"\nIS {lab}: sales {sales} cogs ({cg}) GP {gp} interest income {ii} expenses {sum(ex.values())} result {np}")
    print("   ", {NAMES[k]:v for k,v in ex.items()})
assert s_aug[5]==191 and s_ytd[5]==-774 and D(-965)+191==-774

# Trial balance at 31 August (P&L accounts hold YTD; July result shown as P&L, so drop 3200)
tb = {k:v for k,v in bal.items() if k[0] in "123" and k!="3200"}
for k,v in ytd.items(): tb[k]=v
dr=sum(v for v in tb.values() if v>0); cr=-sum(v for v in tb.values() if v<0)
print(f"\nTB 31 Aug: debits {dr} credits {cr}"); assert dr==cr
for k in sorted(tb): print(f"   {k} {NAMES[k]:34} {tb[k]:>12}")

# Balance sheet
cash=bal["1010"]+bal["1020"]
assets={"Cash (1010+1020)":cash,"GST receivable":bal["1300"],"Raw materials":bal["1400"],"Finished goods":bal["1410"],
        "Machinery net":bal["1600"]+bal["1610"],"Telephones net":bal["1620"]+bal["1630"]}
liabs={"GST payable":-bal["2100"],"Accrued expenses":-bal["2400"],"Super payable":-bal["2200"],"Bank loan":-bal["2300"]}
eq={"Share capital":-bal["3000"],"Accumulated losses YTD":s_ytd[5]}
A=sum(assets.values()); L=sum(liabs.values()); E=sum(eq.values())
print(f"\nBS 31 Aug: assets {A} {assets}\n   liabilities {L} {liabs}\n   equity {E} {eq}\n   L+E {L+E}")
assert A==L+E==110663
mv={k:bal[k]-D(OPEN.get(k,0)) for k in bal}
print("BS movement in August (debit +):",{NAMES[k]:v for k,v in mv.items() if v and k[0] in "123"})
print(f"\nCash 31 Jul 99122 -> 31 Aug {cash} (change {cash-99122}); transaction {bal['1010']}, deposit {bal['1020']}")
# why profit and cash moved apart (preview only; full cash flow statement later)
bridge = s_aug[5] + 189 + 107 + 90 + 180 - (bal["1300"]-1050) - 800 - ((bal["1400"]+bal["1410"])-90)
print("profit-to-cash bridge", bridge); assert bridge==cash-99122
print("Net GST position (receivable - payable):", bal["1300"]+bal["2100"])
print("All checks pass.")
