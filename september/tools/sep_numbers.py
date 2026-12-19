"""September (Episode 4) numbers: journal, trial balance, statements, cash flow, bridges.
Run: python3 september/tools/sep_numbers.py   (prints every figure and asserts each check)."""
from decimal import Decimal as D
from collections import defaultdict

NAMES = {
 "1010":"Bank - transaction","1020":"Bank - deposit","1300":"GST receivable","1400":"Raw materials",
 "1410":"Finished goods","1600":"Machinery","1610":"Accum. depreciation - machinery","1620":"Telephones",
 "1630":"Accum. depreciation - telephones","2100":"GST payable","2200":"Super payable","2300":"Bank loan",
 "2400":"Accrued expenses","3000":"Share capital","3200":"Accumulated losses (to 31 Aug)",
 "4000":"Sales","4100":"Interest income","5000":"Cost of goods sold","6000":"Wages","6010":"Super expense",
 "6020":"Training","6030":"Rent","6040":"Electricity","6050":"Workshop supplies","6060":"R&D expenses",
 "6070":"Interest expense","6080":"Depreciation","6090":"Office furniture (under $300)","6100":"Shipping","6110":"Sales bonus",
}
# 1 September opening = August closing (debit +, credit -). Equity: share capital and the loss to 31 Aug (774).
OPEN = {"1010":D("38495.50"),"1020":60401,"1300":D("1193.50"),"1400":45,"1410":84,"1600":10000,"1610":-334,
        "1620":800,"1630":-22,"2100":-180,"2200":-167,"2300":-11000,"2400":-90,"3000":-100000,"3200":774}
# Income statement lines already booked in July and August (for the YTD column)
JULY = {"4100":-200,"6000":500,"6010":60,"6020":150,"6030":200,"6040":40,"6050":10,"6060":10,"6070":28,"6080":167}
AUG  = {"4000":-1800,"4100":-201,"5000":61,"6000":800,"6010":107,"6030":200,"6040":55,"6070":28,"6080":189,
        "6090":250,"6100":30,"6110":90}

J = [  # (no, scene, event, [(acct, debit+/credit-)])
 (1,"6","Loan interest, Bank of Promises (no GST)",[("6070",28),("1010",-28)]),
 (2,"6","Wood, Tom's Timber, 100 kg, 100 + GST 10",[("1400",100),("1300",10),("1010",-110)]),
 (3,"6","Electricity for AUGUST's power, Sparky Power: 90 stools x $1 + 10% = 99 + GST 9.90 (cash style)",[("6040",99),("1300",D("9.90")),("1010",D("-108.90"))]),
 (4,"6","Rent, Mrs Lee, 200 + GST 20",[("6030",200),("1300",20),("1010",-220)]),
 (5,"6","George's wages",[("6000",500),("1010",-500)]),
 (6,"6","George's super 12% (owed)",[("6010",60),("2200",-60)]),
 (7,"6","Sue's base salary",[("6000",300),("1010",-300)]),
 (8,"6","Sue's super 12% (owed)",[("6010",36),("2200",-36)]),
 (9,"7","PAY Sue's August bonus (already an expense in August)",[("2400",90),("1010",-90)]),
 (10,"8","PAY the super owed from August (167 = George 60 + Sue 36 + 60... see check)",[("2200",167),("1010",-167)]),
 (11,"9","Production: 100 kg (90 kg in stools + 10 kg offcuts) into 90 stools",[("1410",100),("1400",-100)]),
 (12,"10","Sales: 3 orders x 20 stools x $30, + GST 180, paid on delivery",[("1010",1980),("4000",-1800),("2100",-180)]),
 (13,"10","Shipping, Postal Service, 60 x 0.50 + GST 3",[("6100",30),("1300",3),("1010",-33)]),
 (14,"11","Deposit interest 60,401 x 4% / 12 = 201.34, capitalised",[("1020",201),("4100",-201)]),
 (15,"11","Depreciation, machine 10,000 / 60",[("6080",167),("1610",-167)]),
 (16,"11","Depreciation, phones 800 / 36 = 22.22",[("6080",22),("1630",-22)]),
 (17,"11","Cost of goods sold by stock count: 84 + 100 - 121",[("5000",63),("1410",-63)]),
 (18,"11","Sue's bonus accrued: 5% x 1,800 (paid in October)",[("6110",90),("2400",-90)]),
 (19,"11","Super on the bonus: 12% x 90 = 10.80, shown as 11 (owed)",[("6010",11),("2200",-11)]),
]
J[9] = (10,"8","PAY the super owed from August (George 60, Sue 36, bonus 11, plus July's 60)",[("2200",167),("1010",-167)])
for n,_,e,lines in J:
    assert sum(D(str(a)) for _,a in lines)==0,(n,e)

bal=defaultdict(D); sep=defaultdict(D)
for k,v in OPEN.items(): bal[k]+=D(str(v))
for _,_,_,l in J:
    for k,a in l: bal[k]+=D(str(a)); sep[k]+=D(str(a))

# stock: FIFO, the 80 August stools ($95/90 each) ship first, then September's ($100/90)
aug_u=D(95)/90; sep_u=D(100)/90
cogs=60*aug_u; close_fg=20*aug_u+90*sep_u
assert round(cogs)==63 and round(close_fg)==121 and 84+100-121==63
stools_end=80+90-60; assert stools_end==110
wood_end=45+100-100; assert wood_end==45

def isstate(src):
    sales=-src.get("4000",D(0)); cg=src.get("5000",D(0)); gp=sales-cg; ii=-src.get("4100",D(0))
    ex={k:D(str(src[k])) for k in NAMES if k[0]=="6" and src.get(k)}
    return sales,cg,gp,ii,ex,gp+ii-sum(ex.values())
cols={"July":{k:D(v) for k,v in JULY.items()},"August":{k:D(v) for k,v in AUG.items()},
      "September":{k:v for k,v in sep.items() if k[0] in "456"}}
tot=defaultdict(D)
for c in cols.values():
    for k,v in c.items(): tot[k]+=v
res={}
for n,c in list(cols.items())+[("Total",tot)]:
    res[n]=isstate(c); s,cg,gp,ii,ex,np=res[n]
    print(f"IS {n}: sales {s} cogs {cg} GP {gp} int.income {ii} expenses {sum(ex.values())} result {np}")
    print("    ",{NAMES[k]:v for k,v in ex.items()})
assert [res[x][5] for x in ("July","August","September","Total")]==[-965,191,395,-379]

# trial balance 30 Sep (P&L YTD)
tb={k:v for k,v in bal.items() if k[0] in "123" and k!="3200"}
for k,v in tot.items(): tb[k]=v
dr=sum(v for v in tb.values() if v>0); cr=-sum(v for v in tb.values() if v<0)
print(f"\nTB 30 Sep: debits {dr} credits {cr}"); assert dr==cr
for k in sorted(tb): print(f"   {k} {NAMES[k]:34} {tb[k]:>12}")

# balance sheet
cash=bal["1010"]+bal["1020"]
inv=bal["1400"]+bal["1410"]; mach=bal["1600"]+bal["1610"]; ph=bal["1620"]+bal["1630"]
A=cash+bal["1300"]+inv+mach+ph
L=-bal["2100"]-bal["2400"]-bal["2200"]-bal["2300"]
E=-bal["3000"]+res["Total"][5]
print(f"\nBS 30 Sep: cash {cash} GSTrec {bal['1300']} inv {inv} machine {mach} phones {ph} = assets {A}")
print(f"  GST payable {-bal['2100']} accrued {-bal['2400']} super {-bal['2200']} loan {-bal['2300']} = liabilities {L}; equity {E}")
assert A==L+E==D("111178"), (A,L,E)
sepmove={ "cash":cash-D("98896.50"),"gst_rec":bal["1300"]-D("1193.50"),"inv":inv-129,"mach":mach-D(9666),"ph":ph-778,
          "gst_pay":-bal["2100"]-180,"accrued":-bal["2400"]-90,"super":-bal["2200"]-167}
print("September movement:",sepmove)
dA=sepmove["cash"]+sepmove["gst_rec"]+sepmove["inv"]+sepmove["mach"]+sepmove["ph"]
dL=sepmove["gst_pay"]+sepmove["accrued"]+sepmove["super"]
assert dA==dL+395==515
print("Cash 31 Aug 98,896.50 -> 30 Sep",cash,"change",cash-D("98896.50"),"| transaction",bal["1010"],"deposit",bal["1020"])

# September cash flow (direct), cash = transaction + deposit
t=sep["1010"]
rec=D(1980); sup=D(110)+D("108.90")+D(220)+D(33); emp=D(500)+D(300); bon=D(90); supr=D(167); intr=D(28); intinc=D(201)
op=rec-sup-emp-bon-supr-intr+intinc
print(f"\nSEP cash flow direct: customers {rec}, suppliers ({sup}), staff ({emp}), bonus ({bon}), super ({supr}), interest paid ({intr}), interest received {intinc} => operating {op}")
assert op==cash-D("98896.50")==D("624.10")
# bridge: profit 395 -> 624.10
bridge=D(395)+189-(bal["1300"]-D("1193.50"))+180-(inv-129)+(-60)+0
print("bridge profit->cash:",bridge); assert bridge==D("624.10")
print("  paid in Sept for AUGUST costs: bonus 90 + super 167 (167 includes July's 60) = 257")

# AUGUST cash flow (direct) for scene 2, cash 99,122 -> 98,896.50
a_rec=D(1980); a_sup=D(220)+D(110)+D("60.50")+D(275)+D(33); a_emp=D(800); a_int=D(28)
a_op=a_rec-a_sup-a_emp-a_int+D(201); a_inv=D(-880)
print(f"AUG cash flow: customers {a_rec}, suppliers ({a_sup}), staff ({a_emp}), interest paid ({a_int}), interest received 201 => operating {a_op}; phones {a_inv}; net {a_op+a_inv}")
assert a_op==D("654.50") and a_op+a_inv==D("-225.50")
# August profit -> operating cash (phones' GST 80 treated as part of the 880 investing outflow)
a_bridge=D(191)+189+107+90+180-(D("143.50")-80)-39
print("AUG profit 191 -> operating cash:",a_bridge); assert a_bridge==a_op
# desk and chair vs phones
print("Desk+chair: cash 275 = expense 250 + GST 25 (GST receivable). Phones: cash 880 = asset 800 + GST 80; this month's expense only 22; asset left 778")
print("All checks pass.")
