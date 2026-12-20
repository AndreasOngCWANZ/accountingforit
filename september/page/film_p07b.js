// September part 3, scene 7B (Sketchnote): Sue's bonus: the calculation, then the payment. Layout and timing code in quiz.js.
window.QUIZ = {
  plain: true, enter_at: 'k1',
  accts: [["ASSETS"], ["1010", "Transaction account"], ["1300", "GST receivable"], ["LIABILITIES"], ["2200", "Super payable"], ["2400", "Accrued expenses"], ["EXPENSES"], ["6010", "Super expense"], ["6110", "Sales bonus"]],
  blocks: [
    {"q": "k1", "table": true, "title": "SUE'S BONUS: THE CALCULATION", "title_at": ["k1", 0], "cols": ["$"], "cx": [1560], "rh": 80, "fs": 40, "dy": 40, "rows": [["Sales in August (before GST)", "1,800", "", "", ["k1", 1]], ["Bonus rate", "5%", "", "", ["k1", 2]], ["Bonus to pay", "90", "", "", ["k1", 3], "hl"]]},
    {"q": "q1", "a": "a1", "ask": true, "title": "BONUS CARD", "kind": "BONUS CARD", "title_at": ["q1", 0], "acc_at": ["q1", 0], "from_at": ["q1", 0], "from": "Amazing Stools Ltd", "to": "Sue Perdeal, sales", "date": "September", "lines_at": ["q1", 0], "lines": [["Sales, August", "1,800.00"], ["Bonus 5%", "90.00"]], "totalLabel": "Paid now", "total": "$90.00", "stamp": ["Earned in August", ["q1", 0]], "entries": [{"code": "2400", "name": "Accrued expenses", "side": "D", "amt": "90", "up": 0, "at": ["a1", 0]}, {"code": "1010", "name": "Transaction account", "side": "C", "amt": "90", "up": 0, "at": ["a1", 1]}], "tot": "90", "bal_at": ["a1", 2], "cash": ["37,228.60", "37,138.60"], "note": ["No new expense: August carried it", ["n1", 0]]}
  ],
};
document.write('<script src="quiz.js"><\/script>');
