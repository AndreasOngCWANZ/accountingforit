# Narration spec for "Day One". Each line: (id, act, lead_seconds_before, [(spoken, pause_after, display_or_None), ...])
# `display` is what the subtitle shows when it differs from what is spoken (digits).
SPEC = [
 ("a1", 1, 1.6, [("Let's start a company.", 0, None)]),
 ("a2", 1, 1.4, [("June is going to build stools.", .45, None), ("Amazing stools.", .5, None), ("So she calls her company,", .2, None), ("Amazing Stools Limited.", 0, None)]),
 ("a3", 1, 1.7, [("Investors believe in her.", .6, None), ("They put in one hundred thousand dollars.", 0, "They put in $100,000.")]),

 ("p1", 2, 2.0, [("Where does the money go?", .7, None), ("June opens two accounts at the Bank of Promises.", 0, None)]),
 ("p2", 2, 1.0, [("Forty thousand dollars goes into a transaction account,", .25, "$40,000 goes into a transaction account,"), ("for everyday spending.", 0, None)]),
 ("p3", 2, 1.0, [("Sixty thousand goes into a three month deposit,", .25, "$60,000 goes into a 3-month deposit,"), ("where it earns interest.", 0, None)]),
 ("p4", 2, 1.5, [("To keep books, every account gets a number and a name.", .7, None), ("This list is the chart of accounts.", 0, None)]),
 ("p5", 2, 1.0, [("One zero one zero is the transaction account.", .7, "1010 is the transaction account."), ("One zero two zero is the deposit.", .7, "1020 is the deposit."), ("Three thousand is share capital:", .25, "3000 is share capital:"), ("the money the investors put in.", 0, None)]),
 ("p6", 2, 1.6, [("This event is a transaction,", .25, None), ("and we record it as a journal entry.", 0, None)]),
 ("p7", 2, 1.0, [("On the left, the debits:", .5, None), ("both bank accounts go up,", .3, None), ("forty thousand, and sixty thousand.", 0, "$40,000, and $60,000.")]),
 ("p8", 2, 1.2, [("On the right, the credit:", .5, None), ("share capital goes up by one hundred thousand.", 0, "share capital goes up by $100,000.")]),
 ("p9", 2, 1.0, [("Debits equal credits.", .7, None), ("The entry balances.", 0, None)]),
 ("p10", 2, 1.8, [("What is share capital?", .5, None), ("It is equity.", 0, None)]),
 ("p11", 2, 1.0, [("Equity is what belongs to the owners:", .35, None), ("everything the company has,", .25, None), ("minus everything it owes.", 0, None)]),
 ("p12", 2, 1.1, [("Amazing Stools has a hundred thousand,", .25, "Amazing Stools has $100,000,"), ("and owes nobody.", .55, None), ("So equity is one hundred thousand.", 0, "So equity is $100,000.")]),
 ("p13", 2, 1.8, [("Now the balance sheet.", .6, None), ("It is a photograph of the company, on one day.", 0, None)]),
 ("p14", 2, 1.0, [("On one side, what the company has.", .6, None), ("On the other, who has a claim on it.", 0, None)]),
 ("p15", 2, 1.2, [("Cash, one hundred thousand.", .45, "Cash, $100,000."), ("Liabilities, nothing.", .45, None), ("Equity, one hundred thousand.", .7, "Equity, $100,000."), ("Both sides match.", 0, None)]),
 ("p16", 2, 1.6, [("A note explains the cash:", .45, None), ("forty thousand in the transaction account,", .25, "$40,000 in the transaction account,"), ("and sixty thousand in the three month deposit.", 0, "and $60,000 in the 3-month deposit.")]),

 ("b1", 3, 6.5, [("A few months later,", .35, None), ("an auditor visits the office.", .7, None), ("His job is to check that these numbers are right.", 0, None)]),
 ("b2", 3, 1.4, [("Cash is easy to check, because the bank holds the evidence.", .7, None), ("So June hands him her statement from the Bank of Promises.", 0, None)]),
 ("b3", 3, 1.6, [("He reads it carefully.", .8, None), ("Forty thousand in the transaction account.", .6, "$40,000 in the transaction account."), ("Sixty thousand in the deposit.", .6, "$60,000 in the deposit."), ("Both agree with the books.", 0, None)]),
 ("b4", 3, 1.6, [("A green tick.", .6, None), ("The cash is supported.", 0, None)]),
 ("b5", 3, 1.8, [("He will also ask the bank directly,", .25, None), ("because evidence that comes straight from the bank,", .25, None), ("is stronger than a copy held by the company.", 0, None)]),
 ("b6", 3, 2.0, [("When every check is done, the auditor writes his report.", .7, None), ("In his opinion, the accounts give a true and fair view.", .8, None), ("He hands it to June.", 0, None)]),
]
