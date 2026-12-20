// September part 3, scene 8B (Sketchnote): the super owed, then the payment. Layout and timing code in quiz.js.
window.QUIZ = {
  plain: true, enter_at: 'k2',
  accts: [["ASSETS"], ["1010", "Transaction account"], ["1300", "GST receivable"], ["LIABILITIES"], ["2200", "Super payable"], ["2400", "Accrued expenses"], ["EXPENSES"], ["6010", "Super expense"], ["6110", "Sales bonus"]],
  blocks: [
    {"q": "k2", "table": true, "title": "SUPER OWED", "title_at": ["k2", 0], "cols": ["$"], "cx": [1560], "rh": 72, "fs": 38, "dy": 0, "rows": [["July: George", "60", "", "", ["k2", 1]], ["August: George", "60", "", "", ["k2", 2]], ["August: Sue", "36", "", "", ["k2", "Sue"]], ["August: Sue's bonus", "11", "", "", ["k2", "bonus"]], ["Total owed", "167", "", "", ["k2", "Together"], "hl"]]},
    {"q": "q2", "a": "a2", "ask": true, "title": "BANK TRANSFER", "kind": "BANK TRANSFER", "title_at": ["q2", 0], "acc_at": ["q2", 0], "from_at": ["q2", 0], "from": "Amazing Stools Ltd", "to": "Super fund", "date": "September", "lines_at": ["q2", 0], "lines": [["Super owed, July", "60.00"], ["Super owed, August", "107.00"]], "totalLabel": "Paid now", "total": "$167.00", "stamp": ["By bank transfer", ["q2", 0]], "entries": [{"code": "2200", "name": "Super payable", "side": "D", "amt": "167", "up": 0, "at": ["a2", 0]}, {"code": "1010", "name": "Transaction account", "side": "C", "amt": "167", "up": 0, "at": ["a2", 1]}], "tot": "167", "bal_at": ["a2", 2], "cash": ["37,138.60", "36,971.60"], "note": ["Debt paid, no new expense", ["n2", 0]]}
  ],
};
document.write('<script src="quiz.js"><\/script>');
