// August scene 4B (Sketchnote quiz): Sue's first payslip, and why her bonus is not booked yet. Layout and timing code in quiz.js.
window.QUIZ = {
  enter_at: 'q6',
  blocks: [
    { q: 'q6', c: 'c6', a: 'a6', title: 'NUMBER 6', kind: 'PAYSLIP', title_at: ['i0', 'Sue'], acc_at: ['i0', 'Sue'], from_at: ['q6', 'Number'], from: 'Amazing Stools Ltd', to: 'Sue Perdeal, sales', lines_at: ['q6', 1],
      lines: [['Wages, August', '300.00'], ['Super 12%, owed', '36.00']], totalLabel: 'Paid now', total: '$300.00', stamp: ['Bonus: see 31 Aug', ['q6', 'process']],
      entries: [{ code: '6000', name: 'Wages', side: 'D', amt: '300', up: 1, chg_at: ['c6', 'Wages'], at: ['a6', 'Wages'] }, { code: '1010', name: 'Transaction account', side: 'C', amt: '300', up: 0, chg_at: ['c6', 'transaction'], at: ['a6', 'transaction'] },
                { code: '6010', name: 'Super expense', side: 'D', amt: '36', up: 1, chg_at: ['c6', 'Super'], at: ['a6', 'super'] }, { code: '2200', name: 'Super payable', side: 'C', amt: '36', up: 1, chg_at: ['c6', 'Super', 1], at: ['a6', 'Super', 1] }],
      tot: '336', bal_at: ['a6', 'liability'], cash: ['38,003.50', '37,703.50'] },
  ],
  recap: { id: 'r1', title: 'AND THE BONUS?', rows: [['Bonus rate', '5% of sales', ['r1', 'Five']], ['Sales so far', '$0', ['r1', 'Sue']], ['Bonus to book today', 'nothing', ['r1', 'nothing'], true]],
    last: ['Worked out on 31 August', ['r1', 'June']] },
};
document.write('<script src="quiz.js"><\/script>');
