// August scene 5B (Sketchnote, plain journal): desk and chair expensed under the $300 policy; phones capitalised. Layout and timing code in quiz.js.
window.QUIZ = {
  plain: true, enter_at: 'q1',
  accts: [['ASSETS'], ['1010', 'Transaction account'], ['1300', 'GST receivable'], ['1600', 'Machinery'], ['1620', 'Telephones'],
    ['LIABILITIES'], ['2200', 'Super payable'], ['2300', 'Bank loan'],
    ['EXPENSES'], ['6000', 'Wages'], ['6030', 'Rent'], ['6040', 'Electricity'], ['6070', 'Interest expense'], ['6090', 'Office furniture']],
  blocks: [
    { q: 'q1', a: 'a1', ask: true, title: 'RECEIPT 1', title_at: ['q1', 'Receipt'], acc_at: ['q1', 'Receipt'], from_at: ['q1', 'desk'], from: 'Allen Key Office Stuff', date: 'August', lines_at: ['q1', 'desk'],
      lines: [['Desk', '150.00'], ['Chair', '100.00'], ['GST 10%', '25.00']], total: '$275.00', stamp: ['Each under $300', ['q1', 'Each']],
      entries: [{ code: '6090', name: 'Office furniture', side: 'D', amt: '250', up: 1, at: ['a1', 'Office'] }, { code: '1300', name: 'GST receivable', side: 'D', amt: '25', up: 1, at: ['a1', 'GST'] }, { code: '1010', name: 'Transaction account', side: 'C', amt: '275', up: 0, at: ['a1', 'transaction'] }],
      tot: '275', bal_at: ['a1', 'credit'], cash: ['37,703.50', '37,428.50'], note: ['Under $300 each: expense', ['a1', 'credit']] },
    { q: 'q2', a: 'a2', ask: true, title: 'RECEIPT 2', title_at: ['q2', 'Receipt'], acc_at: ['q2', 'Receipt'], from_at: ['q2', 'phones'], from: 'Allen Key Office Stuff', date: 'August', lines_at: ['q2', 'phones'],
      lines: [['Phone x 2, $400 each', '800.00'], ['GST 10%', '80.00']], total: '$880.00', stamp: ['Each over $300', ['q2', 'Each']],
      entries: [{ code: '1620', name: 'Telephones', side: 'D', amt: '800', up: 1, at: ['a2', 'Telephones'] }, { code: '1300', name: 'GST receivable', side: 'D', amt: '80', up: 1, at: ['a2', 'GST'] }, { code: '1010', name: 'Transaction account', side: 'C', amt: '880', up: 0, at: ['a2', 'transaction'] }],
      tot: '880', bal_at: ['a2', 'credit'], cash: ['37,428.50', '36,548.50'], note: ['Over $300 and lasts years: asset', ['a2', 'credit']] },
  ],
  recap: { id: 'r1', title: 'EXPENSE OR ASSET?', rows: [['Phones, out of the bank today', '$880', ['r1', 'Eight']], ['Useful life', '36 months', ['r1', 'last']], ['Expense each month (800 / 36)', '$22', ['r1', 'only'], true]],
    last: ["Booked at month end, in June's worksheet", ['r1', 'June']] },
};
document.write('<script src="quiz.js"><\/script>');
