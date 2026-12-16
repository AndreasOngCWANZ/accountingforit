// August scene 2B (Sketchnote quiz): loan interest, rent, wood. Layout and timing code in quiz.js.
window.QUIZ = {
  enter_at: ['i0', 'left'],
  blocks: [
    { q: 'q1', c: 'c1', a: 'a1', title: 'INVOICE 1', title_at: ['i0', 'invoice'], acc_at: ['i0', 'right'], from_at: ['q1', 'Invoice'], from: 'Bank of Promises', lines_at: ['q1', 1],
      lines: [['Loan interest', '28.00'], ['GST', '0.00']], total: '$28.00', stamp: ['No GST on interest', ['q1', 'GST']],
      entries: [{ code: '6070', name: 'Interest expense', side: 'D', amt: '28', up: 1, chg_at: ['c1', 'Interest'], at: ['a1', 'interest'] }, { code: '1010', name: 'Transaction account', side: 'C', amt: '28', up: 0, chg_at: ['c1', 'transaction'], at: ['a1', 'transaction'] }],
      tot: '28', bal_at: ['a1', 'credit'], cash: ['38,922', '38,894'] },
    { q: 'q2', c: 'c2', a: 'a2', title: 'INVOICE 2', title_at: ['q2', 'Invoice'], acc_at: ['q2', 'Invoice'], from_at: ['q2', 'Invoice'], from: 'Mrs Lee', lines_at: ['q2', 1],
      lines: [['Rent, August', '200.00'], ['GST 10%', '20.00']], total: '$220.00',
      entries: [{ code: '6030', name: 'Rent', side: 'D', amt: '200', up: 1, chg_at: ['c2', 'Rent'], at: ['a2', 'Rent'] }, { code: '1300', name: 'GST receivable', side: 'D', amt: '20', up: 1, chg_at: ['c2', 'GST'], at: ['a2', 'GST'] }, { code: '1010', name: 'Transaction account', side: 'C', amt: '220', up: 0, chg_at: ['c2', 'transaction'], at: ['a2', 'transaction'] }],
      tot: '220', bal_at: ['a2', 'credit'], cash: ['38,894', '38,674'] },
    { q: 'q3', c: 'c3', a: 'a3', title: 'INVOICE 3', title_at: ['q3', 'Invoice'], acc_at: ['q3', 'Invoice'], from_at: ['q3', 'Invoice'], from: "Tom's Timber", lines_at: ['q3', 1],
      lines: [['Wood, 100 kg', '100.00'], ['GST 10%', '10.00']], total: '$110.00', stamp: ['Expense... or asset?', ['q3', 'Careful']],
      entries: [{ code: '1400', name: 'Raw materials', side: 'D', amt: '100', up: 1, chg_at: ['c3', 'Raw'], at: ['a3', 'Raw'] }, { code: '1300', name: 'GST receivable', side: 'D', amt: '10', up: 1, chg_at: ['c3', 'GST'], at: ['a3', 'GST'] }, { code: '1010', name: 'Transaction account', side: 'C', amt: '110', up: 0, chg_at: ['c3', 'transaction'], at: ['a3', 'transaction'] }],
      tot: '110', bal_at: ['a3', 'credit'], cash: ['38,674', '38,564'], note: ['an ASSET until the stools are sold', ['a3', 'stays']] },
  ],
  recap: { id: 'r1', title: 'THREE BILLS PAID', rows: [['Loan interest', '28', ['r1', 'Three']], ['Rent + GST', '220', ['r1', 'Three']], ['Wood + GST', '110', ['r1', 'Three']], ['Out of the transaction account', '358', ['r1', 'hundred'], true], ['Transaction account', '38,922 -> 38,564', ['r1', 'out']]],
    last: ['Two more bills are on the way...', ['r1', 'Two']] },
};
document.write('<script src="quiz.js"><\/script>');
