"""November (Episode 6) numbers: the BAS refund, the car lease, journal, trial balance, statements, cash.
Run: python3 november/tools/nov_numbers.py   (prints every figure and asserts each check)."""
from decimal import Decimal as D, ROUND_HALF_UP, getcontext
from collections import defaultdict
getcontext().prec = 28
c2 = lambda x: D(x).quantize(D("0.01"), ROUND_HALF_UP)

NAMES = {
 "1010":"Bank - transaction","1020":"Bank - deposit","1300":"GST receivable","1310":"BAS refund due",
 "1400":"Raw materials","1410":"Finished goods","1600":"Machinery","1610":"Accum. depreciation - machinery",
 "1620":"Telephones","1630":"Accum. depreciation - telephones","1640":"Right-of-use asset - car (new)",
 "1650":"Accum. depreciation - car (new)","2100":"GST payable","2200":"Super payable","2300":"Bank loan",
 "2400":"Accrued expenses","2500":"Lease liability (new)","3000":"Share capital","3200":"Accumulated profit (to 31 Oct)",
 "4000":"Sales","4100":"Interest income","5000":"Cost of goods sold","6000":"Wages","6010":"Super expense",
 "6020":"Training","6030":"Rent","6040":"Electricity","6050":"Workshop supplies","6060":"R&D expenses",
 "6070":"Loan interest","6080":"Depreciation","6090":"Office furniture","6100":"Shipping","6110":"Sales bonus",
 "6120":"Lease interest (new)",
}
# 1 November opening = October closing (october/NUMBERS.md); debit +, credit -
OPEN = {"1010":D("40699.70"),"1020":60804,"1300":D("45.30"),"1310":876,"1400":45,"1410":111,"1600":10000,"1610":-668,
        "1620":800,"1630":-66,"2100":-300,"2200":-114,"2300":-11000,"2400":-150,"3000":-100000,"3200":-1083}
# income statement columns already published in october/NUMBERS.md
Q1 = {"4000":-3600,"4100":-602,"5000":124,"6000":2100,"6010":274,"6020":150,"6030":600,"6040":194,"6050":10,
      "6060":10,"6070":84,"6080":545,"6090":250,"6100":60,"6110":180}
OCT = {"4000":-3000,"4100":-202,"5000":110,"6000":800,"6010":114,"6030":200,"6040":99,"6070":28,"6080":189,"6100":50,"6110":150}
assert sum(D(v) for v in OPEN.values())==0 and sum(Q1.values())==379 and sum(OCT.values())==-1462

# ---------- the lease ----------
CAR, BALLOON, N, RATE, LIFE = D(10000), D(4500), 36, D("0.035"), 96
r = RATE/12; disc = (1+r)**-N
pay = c2((CAR-BALLOON*disc)*r/(1-disc)); gst_pay = c2(pay/10)
pv = sum(pay*(1+r)**-k for k in range(1,N+1))+BALLOON*disc
assert abs(pv-CAR)<D("0.20")                                  # payments + balloon are worth the car today
sched=[]; b=CAR
for k in range(1,N+1):
    i=c2(b*r); p=pay-i; b=b-p; sched.append((k,i,p,b))
last_adj=b-BALLOON                                            # cents left by rounding the payment
assert abs(last_adj)<D("0.25")
i1,p1,b1=sched[0][1:]
dep_car=c2(CAR/LIFE)
paid36=pay*N; total=paid36+BALLOON; tot_int=total-CAR
assert (pay,gst_pay,i1,p1,b1,dep_car)==tuple(map(D,("174.29","17.43","29.17","145.12","9854.88","104.17")))
print(f"Lease: payment {pay} + GST {gst_pay} = {pay+gst_pay}; 36 payments {paid36} + balloon {BALLOON} = {total}; interest over 3 years {tot_int}")
print("  month  interest  principal  still owed")
for k,i,p,bb in sched:
    if k in (1,2,3,12,24,35,36): print(f"  {k:5}{i:>10}{p:>11}{bb:>12}")
print(f"  rounding left on the last payment {last_adj}; first 12 months of principal {sum(s[2] for s in sched[:12])}")
print(f"  car after 3 years: book value {CAR-c2(CAR/LIFE*36)}, balloon {BALLOON}")
print(f"  payment with no balloon would be {c2(CAR*r/(1-disc))}")
print(f"  if the car were handed back (depreciate over the 3 years, liability without the balloon): asset {c2(CAR-BALLOON*disc)}, a month {c2((CAR-BALLOON*disc)/36)}")
# keep $10,000 on deposit at 4% and meet the lease from it, month by month (option for the 'lease or buy' talk)
f=CAR
for k in range(N): f=f*(1+D("0.04")/12)-pay
print(f"  if the $10,000 came out of the 4% deposit instead: leasing leaves {c2(f-BALLOON)} more after 3 years; from the transaction account (earns nothing) paying cash saves {tot_int}")

# ---------- stock ----------
unit=D(100)/90                                                # September and October stools cost the same
SOLD=60; made=90; opening=100
cogs=round(SOLD*unit); close_u=opening+made-SOLD; close_fg=round(close_u*unit)
assert (cogs,close_u,close_fg)==(67,130,144) and 111+100-close_fg==cogs
sales=SOLD*30; bonus=sales*5//100; bsup=round(D(bonus)*12/100); dep_int=D(60804)*4/100/12
assert (sales,bonus,bsup,round(dep_int))==(1800,90,11,203)

# ---------- journal ----------
J = [
 (1,"2","The BAS refund lands",[("1010",876),("1310",-876)]),
 (2,"3","Wood, Tom's Timber, 100 kg",[("1400",100),("1300",10),("1010",-110)]),
 (3,"3","Electricity for October's power (90 x $1 + 10%)",[("6040",99),("1300",D("9.90")),("1010",D("-108.90"))]),
 (4,"3","Rent, Mrs Lee",[("6030",200),("1300",20),("1010",-220)]),
 (5,"3","Machine loan interest (interest only)",[("6070",28),("1010",-28)]),
 (6,"3","George's wages",[("6000",500),("1010",-500)]),
 (7,"3","George's super (owed)",[("6010",60),("2200",-60)]),
 (8,"3","Sue's base salary",[("6000",300),("1010",-300)]),
 (9,"3","Sue's super (owed)",[("6010",36),("2200",-36)]),
 (10,"3","Pay Sue's October bonus (school order included)",[("2400",150),("1010",-150)]),
 (11,"3","Pay October's super",[("2200",114),("1010",-114)]),
 (12,"3","Workshop supplies, DIY King (expensed, under the $300 rule)",[("6050",D("75.50")),("1300",D("7.55")),("1010",D("-83.05"))]),
 (13,"4","Production: 100 kg into 90 stools",[("1410",100),("1400",-100)]),
 (14,"4","Three stores, 60 stools",[("1010",1980),("4000",-1800),("2100",-180)]),
 (15,"4","Shipping, 60 x 0.50",[("6100",30),("1300",3),("1010",-33)]),
 (16,"6","Sign the lease, 1 November (no cash)",[("1640",CAR),("2500",-CAR)]),
 (17,"7","First lease payment, 30 November",[("6120",i1),("2500",p1),("1300",gst_pay),("1010",-(pay+gst_pay))]),
 (18,"10","Deposit interest 202.68, shown 203",[("1020",203),("4100",-203)]),
 (19,"10","Depreciation, machine",[("6080",167),("1610",-167)]),
 (20,"10","Depreciation, phones",[("6080",22),("1630",-22)]),
 (21,"10","Depreciation, car, 10,000 / 96",[("6080",dep_car),("1650",-dep_car)]),
 (22,"10","Cost of the 60 stools sold, count 111 + 100 - 144",[("5000",67),("1410",-67)]),
 (23,"10","Sue's bonus accrued, 5% x 1,800",[("6110",90),("2400",-90)]),
 (24,"10","Super on the bonus, 12%",[("6010",11),("2200",-11)]),
]
bal=defaultdict(D); mv=defaultdict(D); out=D(0); inn=D(0)
for k,v in OPEN.items(): bal[k]+=D(v)
print("\nJournal")
for n,sc,e,l in J:
    assert sum(D(a) for _,a in l)==0,(n,e)
    for k,a in l:
        bal[k]+=D(a); mv[k]+=D(a)
        if k=="1010": out,inn=(out-a,inn) if a<0 else (out,inn+a)
    print(f"  {n:2} s{sc} {e}: "+"; ".join(f"{'Dr' if a>0 else 'Cr'} {NAMES[k]} {abs(a)}" for k,a in l)+f"  | transaction {bal['1010']}")
assert bal["1310"]==0 and bal["2500"]==-b1 and bal["1400"]==45 and bal["1410"]==144
print(f"Bank: in {inn}, out {out}, move {inn-out}")

# ---------- income statement ----------
nov={k:v for k,v in mv.items() if k[0] in "456"}
tot=defaultdict(D)
for c in (Q1,OCT,nov):
    for k,v in c.items(): tot[k]+=D(v)
cols=(("Jul-Sep",Q1),("Oct",OCT),("Nov",nov),("Total",tot))
res={n:-sum(D(v) for v in c.values()) for n,c in cols}
opex={n:sum(D(v) for k,v in c.items() if k[0]=="6") for n,c in cols}
print("\nIncome statement: "+", ".join(n for n,_ in cols))
for k in sorted(tot): print(f"  {NAMES[k]:24}"+"".join(f"{D(c.get(k,0)):>10}" for _,c in cols))
print("  operating expenses",opex,"\n  result",res)
car_cost=i1+dep_car
assert res["Jul-Sep"]==-379 and res["Oct"]==1462 and res["Total"]==1083+res["Nov"]
assert res["Nov"]+car_cost+D("75.50")==393                 # without the car and the supplies: same as October without the school order
print(f"  the car cost profit {car_cost} (interest {i1} + depreciation {dep_car}) and the bank {pay+gst_pay}; without the car {res['Nov']+car_cost}")

# ---------- trial balance ----------
tb={k:v for k,v in bal.items() if k[0] in "123" and k!="3200" and v!=0}; tb.update(tot)
dr=sum(v for v in tb.values() if v>0); cr=-sum(v for v in tb.values() if v<0); assert dr==cr
print(f"\nTrial balance 30 Nov: {dr} = {cr} ({len(tb)} accounts)")
for k in sorted(tb): print(f"  {k} {NAMES[k]:34}{tb[k]:>12}")

# ---------- balance sheet ----------
def bs(b):
    g=lambda *k: sum(D(b.get(x,0)) for x in k)
    A={"Cash":g("1010","1020"),"GST receivable":g("1300"),"BAS refund due":g("1310"),"Inventories":g("1400","1410"),
       "Machine, net":g("1600","1610"),"Telephones, net":g("1620","1630"),"Right-of-use car, net":g("1640","1650")}
    L={"GST payable":-g("2100"),"Accrued expenses":-g("2400"),"Super payable":-g("2200"),"Bank loan":-g("2300"),"Lease liability":-g("2500")}
    return A,L
A0,L0=bs(OPEN); A1,L1=bs(bal)
print("\nBalance sheet: 31 Oct, November movement, 30 Nov")
for a0,a1 in ((A0,A1),(L0,L1)):
    for k in a1: print(f"  {k:22}{a0[k]:>12}{a1[k]-a0[k]:>12}{a1[k]:>12}")
    print(f"  {'TOTAL':22}{sum(a0.values()):>12}{sum(a1.values())-sum(a0.values()):>12}{sum(a1.values()):>12}")
TA,TL=sum(A1.values()),sum(L1.values())
assert TA-TL==100000+res["Total"] and sum(A0.values())==112647 and sum(L0.values())==11564
print("  net assets = equity",TA-TL)

# ---------- cash ----------
dcash=A1["Cash"]-A0["Cash"]
sup=D(110)+D("108.90")+220+33+D("83.05")
flow=dict(refund=876,customers=1980,suppliers=-sup,staff=-800,bonus=-150,super_=-114,loan_interest=-28,lease_interest=-i1,lease_gst=-gst_pay,lease_principal=-p1,interest_received=203)
assert sum(map(D,flow.values()))==dcash
print("\nCash flow",{k:str(v) for k,v in flow.items()},"=",dcash)
newpaid=D(10)+D("9.90")+20+3+D("7.55")+gst_pay
sd=L1["Super payable"]-L0["Super payable"]; ad=L1["Accrued expenses"]-L0["Accrued expenses"]
bridge=res["Nov"]+189+dep_car-(A1["Inventories"]-A0["Inventories"])+876-newpaid+180+ad+sd-p1
assert bridge==dcash
print(f"Bridge: profit {res['Nov']} + depreciation {189+dep_car} - stock {A1['Inventories']-A0['Inventories']} + refund 876 + GST collected 180 - GST paid {newpaid} + bonus owed {ad} + super owed {sd} - lease principal {p1} = {bridge}")
print(f"Cash {A0['Cash']} -> {A1['Cash']} ({dcash:+}); transaction {bal['1010']}, deposit {bal['1020']}; without the refund {dcash-876:+}")
assert bal["1300"]==D("45.30")+newpaid
print(f"October + November GST so far: collected {-bal['2100']}, paid {bal['1300']-D('0.40')}: we would owe {-bal['2100']-bal['1300']+D('0.40')} (before the 0.40 left over)")
before=D("40699.70")+876-D("1613.95")+1980-33                  # scene 9: the bank just before paying for the car
assert before==D("41908.75") and before-(pay+gst_pay)==D("41717.03") and before-11000==D("30908.75")
print(f"If bought for cash (10,000 + 1,000 GST): transaction account {before-11000} instead of {before-pay-gst_pay}")
print("All checks pass.")
