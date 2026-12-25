"""October (Episode 5) numbers: the July-September BAS, journal, trial balance, statements, cash.
Run: python3 october/tools/oct_numbers.py   (prints every figure and asserts each check)."""
from decimal import Decimal as D, ROUND_DOWN
from collections import defaultdict

NAMES = {
 "1010":"Bank - transaction","1020":"Bank - deposit","1300":"GST receivable","1310":"BAS refund due (new)",
 "1400":"Raw materials","1410":"Finished goods","1600":"Machinery","1610":"Accum. depreciation - machinery",
 "1620":"Telephones","1630":"Accum. depreciation - telephones","2100":"GST payable","2200":"Super payable",
 "2300":"Bank loan","2400":"Accrued expenses","3000":"Share capital","3200":"Accumulated losses (to 30 Sep)",
 "4000":"Sales","4100":"Interest income","5000":"Cost of goods sold","6000":"Wages","6010":"Super expense",
 "6020":"Training","6030":"Rent","6040":"Electricity","6050":"Workshop supplies","6060":"R&D expenses",
 "6070":"Interest expense","6080":"Depreciation","6090":"Office furniture","6100":"Shipping","6110":"Sales bonus",
}
# 1 October opening = September closing (september/NUMBERS.md); debit +, credit -
OPEN = {"1010":D("38918.60"),"1020":60602,"1300":D("1236.40"),"1400":45,"1410":121,"1600":10000,"1610":-501,
        "1620":800,"1630":-44,"2100":-360,"2200":-107,"2300":-11000,"2400":-90,"3000":-100000,"3200":379}
# July-September income statement (year to date in september/NUMBERS.md)
Q1 = {"4000":-3600,"4100":-602,"5000":124,"6000":2100,"6010":274,"6020":150,"6030":600,"6040":194,"6050":10,
      "6060":10,"6070":84,"6080":545,"6090":250,"6100":60,"6110":180}
assert sum(D(v) for v in OPEN.values())==0 and sum(Q1.values())==379

# ---------- the BAS, July to September ----------
GST_PAID = {
 "July":{"Machine":1000,"Rent":20,"Training":15,"Wood":10,"Electricity":4,"Workshop supplies":1},
 "August":{"Phones":80,"Desk and chair":25,"Rent":20,"Wood":10,"Electricity":D("5.50"),"Shipping":3},
 "September":{"Rent":20,"Wood":10,"Electricity":D("9.90"),"Shipping":3},
}
GST_COLL = {"July":0,"August":180,"September":180}
paid={m:sum(D(v) for v in d.values()) for m,d in GST_PAID.items()}
assert paid=={"July":1050,"August":D("143.50"),"September":D("42.90")}
ledger_1b=sum(paid.values()); ledger_1a=D(sum(GST_COLL.values()))
assert ledger_1b==OPEN["1300"] and ledger_1a==-OPEN["2100"]
down=lambda x: x.quantize(D(1),ROUND_DOWN)     # the form takes whole dollars, cents dropped
b1a,b1b=down(ledger_1a),down(ledger_1b); refund=b1b-b1a
g1=3960+602                                    # stores incl. GST + bank interest (input taxed, no GST)
assert D(3960)/11==b1a and (b1a,b1b,refund,g1)==(360,1236,876,4562)
no_machine=ledger_1a-(ledger_1b-1000)
assert no_machine==D("123.60") and b1a-(b1b-1000)==124
bytype=defaultdict(D)
for d in GST_PAID.values():
    for k,v in d.items(): bytype[k]+=D(v)
print("GST paid by month",paid,"\nGST paid by type",dict(bytype),"total",sum(bytype.values()))
print(f"BAS: G1 {g1}  1A {b1a}  1B {b1b}  refund {refund}  (books {ledger_1b-ledger_1a}, left in GST receivable {ledger_1b-b1b})")
print(f"Without the machine: we would OWE {no_machine} (form: 124). Machine share of credits {1000/ledger_1b:.0%}")

# ---------- stock ----------
aug_u,sep_u,oct_u=D(95)/90,D(100)/90,D(100)/90
SOLD=100; cogs=20*aug_u+80*sep_u; close_fg=10*sep_u+90*oct_u
assert round(cogs)==110 and round(close_fg)==111 and 121+100-111==110
assert 110+90-SOLD==100 and 45+100-100==45
sales=SOLD*30; bonus=sales*5//100; bsup=round(D(bonus)*12/100)
dep_int=D(60602)*4/100/12
assert (sales,bonus,bsup,round(dep_int))==(3000,150,18,202)

# ---------- journal ----------
J = [
 (1,"5","Lodge the BAS: clear both GST accounts",[("2100",360),("1310",876),("1300",-1236)]),
 (2,"6","Wood, Tom's Timber, 100 kg",[("1400",100),("1300",10),("1010",-110)]),
 (3,"6","Electricity for September's power (90 x $1 + 10%)",[("6040",99),("1300",D("9.90")),("1010",D("-108.90"))]),
 (4,"6","Rent, Mrs Lee",[("6030",200),("1300",20),("1010",-220)]),
 (5,"6","Loan interest",[("6070",28),("1010",-28)]),
 (6,"6","George's wages",[("6000",500),("1010",-500)]),
 (7,"6","George's super (owed)",[("6010",60),("2200",-60)]),
 (8,"6","Sue's base salary",[("6000",300),("1010",-300)]),
 (9,"6","Sue's super (owed)",[("6010",36),("2200",-36)]),
 (10,"6","Pay Sue's September bonus",[("2400",90),("1010",-90)]),
 (11,"6","Pay September's super",[("2200",107),("1010",-107)]),
 (12,"8","Production: 100 kg into 90 stools",[("1410",100),("1400",-100)]),
 (13,"8","Three stores, 60 stools",[("1010",1980),("4000",-1800),("2100",-180)]),
 (14,"8","NTE Primary School, 40 stools (one-off)",[("1010",1320),("4000",-1200),("2100",-120)]),
 (15,"8","Shipping, 100 x 0.50",[("6100",50),("1300",5),("1010",-55)]),
 (16,"9","Deposit interest 202.01, shown 202",[("1020",202),("4100",-202)]),
 (17,"9","Depreciation, machine",[("6080",167),("1610",-167)]),
 (18,"9","Depreciation, phones",[("6080",22),("1630",-22)]),
 (19,"9","Cost of goods sold, stock count 121 + 100 - 111",[("5000",110),("1410",-110)]),
 (20,"9","Sue's bonus accrued, 5% x 3,000",[("6110",150),("2400",-150)]),
 (21,"9","Super on the bonus, 12%",[("6010",18),("2200",-18)]),
]
bal=defaultdict(D); mv=defaultdict(D)
for k,v in OPEN.items(): bal[k]+=D(v)
print("\nJournal")
for n,sc,e,l in J:
    assert sum(D(a) for _,a in l)==0,(n,e)
    for k,a in l: bal[k]+=D(a); mv[k]+=D(a)
    print(f"  {n:2} s{sc} {e}: "+"; ".join(f"{'Dr' if a>0 else 'Cr'} {NAMES[k]} {abs(a)}" for k,a in l)+f"  | transaction {bal['1010']}")
    if n==1: assert bal["2100"]==0 and bal["1300"]==D("0.40") and bal["1310"]==876 and mv["1010"]==0

# ---------- income statement ----------
octo={k:v for k,v in mv.items() if k[0] in "456"}
tot=defaultdict(D)
for c in (Q1,octo):
    for k,v in c.items(): tot[k]+=D(v)
res={n:-sum(D(v) for v in c.values()) for n,c in (("Q1",Q1),("Oct",octo),("Total",tot))}
print("\nIncome statement: Jul-Sep, October, Total")
for k in sorted(tot): print(f"  {NAMES[k]:22}{D(Q1.get(k,0)):>9}{octo.get(k,D(0)):>9}{tot[k]:>9}")
opex={n:sum(D(v) for k,v in c.items() if k[0]=="6") for n,c in (("Q1",Q1),("Oct",octo),("Total",tot))}
print("  operating expenses",opex,"\n  result",res)
assert res=={"Q1":-379,"Oct":1462,"Total":1083}
# October without the school order (same method): 60 sold = 20 August + 40 September stools
wo_cogs=round(20*aug_u+40*sep_u); wo=1800-wo_cogs+202-(opex["Oct"]-20-60-7)
print(f"  October without the school order {wo}; the order added {res['Oct']-wo}; year to date would be {wo-379}")

# ---------- trial balance ----------
tb={k:v for k,v in bal.items() if k[0] in "123" and k!="3200"}; tb.update(tot)
dr=sum(v for v in tb.values() if v>0); cr=-sum(v for v in tb.values() if v<0); assert dr==cr
print(f"\nTrial balance 31 Oct: {dr} = {cr}")
for k in sorted(tb): print(f"  {k} {NAMES[k]:34}{tb[k]:>12}")

# ---------- balance sheet ----------
def bs(b):
    g=lambda *k: sum(D(b.get(x,0)) for x in k)
    A={"Cash":g("1010","1020"),"GST receivable":g("1300"),"BAS refund due":g("1310"),"Inventories":g("1400","1410"),
       "Machine, net":g("1600","1610"),"Telephones, net":g("1620","1630")}
    L={"GST payable":-g("2100"),"Accrued expenses":-g("2400"),"Super payable":-g("2200"),"Bank loan":-g("2300")}
    return A,L
A0,L0=bs(OPEN); A1,L1=bs(bal)
print("\nBalance sheet: 30 Sep, October movement, 31 Oct")
for a0,a1 in ((A0,A1),(L0,L1)):
    for k in a1: print(f"  {k:18}{a0[k]:>12}{a1[k]-a0[k]:>12}{a1[k]:>12}")
    print(f"  {'TOTAL':18}{sum(a0.values()):>12}{sum(a1.values())-sum(a0.values()):>12}{sum(a1.values()):>12}")
TA,TL=sum(A1.values()),sum(L1.values()); assert TA-TL==100000+res["Total"] and sum(A0.values())==111178
print("  net assets = equity",TA-TL)

# ---------- cash ----------
dcash=A1["Cash"]-A0["Cash"]
sup=D(110)+D("108.90")+220+55; op=3300-sup-800-90-107-28+202
print(f"\nCash flow: customers 3300, suppliers ({sup}), staff (800), bonus (90), super (107), interest paid (28), interest received 202 = {op}")
assert op==dcash
dg=lambda k:A1[k]-A0[k]; dl=lambda k:L1[k]-L0[k]
settled=mv["1310"]  # BAS entry: receivable -1236 +876, payable -360: no cash
bridge=res["Oct"]+189-dg("Inventories")-dg("GST receivable")-dg("BAS refund due")+dl("GST payable")+dl("Accrued expenses")+dl("Super payable")
assert bridge==dcash
newpaid=D("44.90"); assert bal["1300"]==newpaid+D("0.40") and -bal["2100"]==300
print(f"Bridge: profit {res['Oct']} + depreciation 189 - inventories {dg('Inventories')} + new GST collected 300 - new GST paid {newpaid} + bonus {dl('Accrued expenses')} + super {dl('Super payable')} = {bridge}")
assert res["Oct"]+189-dg("Inventories")+300-newpaid+60+dl("Super payable")==dcash
print(f"Cash {A0['Cash']} -> {A1['Cash']} ({dcash:+}); transaction {bal['1010']}, deposit {bal['1020']}; after the refund in November {A1['Cash']+876}")
print(f"October's own GST so far: collected 300, paid {newpaid}: we would owe {300-newpaid} (before the 0.40 left over)")
print("All checks pass.")
