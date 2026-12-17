// August scene 7B (Sketchnote, plain journal): the first sales, GST collected, shipping; the debit/credit compass. Layout and timing code in quiz.js.
window.QUIZ = {
  plain: true, enter_at: 'q1',
  accts: [['ASSETS'], ['1010', 'Transaction account'], ['1300', 'GST receivable'], ['1410', 'Finished goods'],
    ['LIABILITIES'], ['2100', 'GST payable'], ['2200', 'Super payable'],
    ['INCOME'], ['4000', 'Sales'],
    ['EXPENSES'], ['6000', 'Wages'], ['6030', 'Rent'], ['6100', 'Shipping']],
  blocks: [
    { q: 'q1', a: 'a1', ask: true, title: 'THREE ORDERS', title_at: ['q1', 'Three'], acc_at: ['q1', 'Three'], from_at: ['q1', 'store'], from: 'Amazing Stools Ltd', to: 'O Mart, Kay Mart, Man Shop', date: 'August', lines_at: ['q1', 'Sixty'],
      lines: [['60 stools x $30', '1,800.00'], ['GST 10%', '180.00']], total: '$1,980.00', stamp: ['Paid on delivery', ['q1', 'Paid']],
      entries: [{ code: '1010', name: 'Transaction account', side: 'D', amt: '1,980', up: 1, at: ['a1', 'transaction'] }, { code: '4000', name: 'Sales', side: 'C', amt: '1,800', up: 1, at: ['a1', 'Sales'] }, { code: '2100', name: 'GST payable', side: 'C', amt: '180', up: 1, at: ['a1', 'GST'] }],
      tot: '1,980', bal_at: ['a1', 'That'], cash: ['36,548.50', '38,528.50'], note: ["GST payable: the tax office's money", ['a1', 'tax']] },
    { q: 'q2', a: 'a2', ask: true, title: 'SHIPPING', title_at: ['q2', 'Then'], acc_at: ['q2', 'Then'], from_at: ['q2', 'Postal'], from: 'Postal Service', date: 'August', lines_at: ['q2', 'Sixty'],
      lines: [['60 boxes x $0.50', '30.00'], ['GST 10%', '3.00']], total: '$33.00', stamp: ['Paid now', ['q2', 'GST']],
      entries: [{ code: '6100', name: 'Shipping', side: 'D', amt: '30', up: 1, at: ['a2', 'Shipping'] }, { code: '1300', name: 'GST receivable', side: 'D', amt: '3', up: 1, at: ['a2', 'GST'] }, { code: '1010', name: 'Transaction account', side: 'C', amt: '33', up: 0, at: ['a2', 'transaction'] }],
      tot: '33', bal_at: ['a2', 'credit'], cash: ['38,528.50', '38,495.50'] },
  ],
  recap: { id: 'r1', title: 'DEBIT / CREDIT COMPASS', cols: [['Increase', ['r1', 'Here']], ['Decrease', ['r1', 'Here']]],
    rows: [['Assets', 'Debit', 'Credit', ['r1', 'Assets']], ['Liabilities', 'Credit', 'Debit', ['r1', 'Liabilities']], ['Equity', 'Credit', 'Debit', ['r1', 'equity']], ['Income (sales)', 'Credit', 'Debit', ['r1', 'Income']], ['Expenses', 'Debit', 'Credit', ['r1', 'Expenses']]],
    last: ['This way, our accounts always balance', ['r1', 'balance']] },
};
document.write('<script src="quiz.js"><\/script>');
