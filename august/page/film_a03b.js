// August scene 3B (Sketchnote quiz): electricity for July's power, George's wages and super. Layout and timing code in quiz.js.
window.QUIZ = {
  enter_at: 'q4',
  blocks: [
    { q: 'q4', c: 'c4', a: 'a4', title: 'INVOICE 4', title_at: ['i0', 'Two'], acc_at: ['i0', 'Two'], from_at: ['q4', 'Invoice'], from: 'Sparky Power', date: 'for July', lines_at: ['q4', 1],
      lines: [['Power, 50 stools x $1', '50.00'], ['Office, 10%', '5.00'], ['GST 10%', '5.50']], total: '$60.50', stamp: ["July's power", ['q4', 'July']],
      entries: [{ code: '6040', name: 'Electricity', side: 'D', amt: '55.00', up: 1, chg_at: ['c4', 'Electricity'], at: ['a4', 'Electricity'] }, { code: '1300', name: 'GST receivable', side: 'D', amt: '5.50', up: 1, chg_at: ['c4', 'GST'], at: ['a4', 'GST'] }, { code: '1010', name: 'Transaction account', side: 'C', amt: '60.50', up: 0, chg_at: ['c4', 'transaction'], at: ['a4', 'transaction'] }],
      tot: '60.50', bal_at: ['a4', 'credit'], cash: ['38,564', '38,503.50'], note: ["July's power, booked when paid", ['a4', 'July']] },
    { q: 'q5', c: 'c5', a: 'a5', title: 'NUMBER 5', kind: 'PAYSLIP', title_at: ['q5', 'Number'], acc_at: ['q5', 'Number'], from_at: ['q5', 'Number'], from: 'Amazing Stools Ltd', to: 'George, carpenter', lines_at: ['q5', 1],
      lines: [['Wages, August', '500.00'], ['Super 12%, owed', '60.00']], totalLabel: 'Paid now', total: '$500.00', stamp: ['No GST on wages', ['q5', 'process']],
      entries: [{ code: '6000', name: 'Wages', side: 'D', amt: '500', up: 1, chg_at: ['c5', 'Wages'], at: ['a5', 'Wages'] }, { code: '1010', name: 'Transaction account', side: 'C', amt: '500', up: 0, chg_at: ['c5', 'transaction'], at: ['a5', 'transaction'] },
                { code: '6010', name: 'Super expense', side: 'D', amt: '60', up: 1, chg_at: ['c5', 'Super'], at: ['a5', 'super'] }, { code: '2200', name: 'Super payable', side: 'C', amt: '60', up: 1, chg_at: ['c5', 'Super', 1], at: ['a5', 'Super', 1] }],
      tot: '560', bal_at: ['a5', 'No'], cash: ['38,503.50', '38,003.50'] },
  ],
  recap: { id: 'r1', title: 'THE PATTERN', rows: [['An expense goes up', 'DEBIT', ['r1', 'Every']], ['Cash goes down', 'CREDIT', ['r1', 'Cash']], ['Five bills, out of the bank', '918.50', ['r1', 'Five'], true], ['Transaction account', '38,922 -> 38,003.50', ['r1', 'out']]],
    last: ['Expenses: debit = up.  Cash: credit = down.', ['r1', 'out']] },
};
document.write('<script src="quiz.js"><\/script>');
