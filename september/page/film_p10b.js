// September part 4, scene 10B (Sketchnote, plain journal): the same three orders, GST collected, shipping. Layout and timing code in quiz.js.
window.QUIZ = {
  plain: true, enter_at: 'q1',
  accts: [['ASSETS'], ['1010', 'Transaction account'], ['1300', 'GST receivable'], ['1410', 'Finished goods'],
    ['LIABILITIES'], ['2100', 'GST payable'], ['2200', 'Super payable'],
    ['INCOME'], ['4000', 'Sales'],
    ['EXPENSES'], ['6000', 'Wages'], ['6030', 'Rent'], ['6100', 'Shipping']],
  blocks: [
    { q: 'q1', a: 'a1', ask: true, title: 'THREE ORDERS', title_at: ['q1', 'Three'], acc_at: ['q1', 'Three'], from_at: ['q1', 'Three'], from: 'Amazing Stools Ltd', to: 'O Mart, Kay Mart, Man Shop', date: 'September', lines_at: ['q1', 'Sixty'],
      lines: [['60 stools x $30', '1,800.00'], ['GST 10%', '180.00']], total: '$1,980.00', stamp: ['Paid on delivery', ['q1', 'GST']],
      entries: [{ code: '1010', name: 'Transaction account', side: 'D', amt: '1,980', up: 1, at: ['a1', 'transaction'] }, { code: '4000', name: 'Sales', side: 'C', amt: '1,800', up: 1, at: ['a1', 'Sales'] }, { code: '2100', name: 'GST payable', side: 'C', amt: '180', up: 1, at: ['a1', 'GST'] }],
      tot: '1,980', bal_at: ['a1', 'That'], cash: ['36,971.60', '38,951.60'], note: ["GST payable: the tax office's money", ['a1', 'tax']] },
    { q: 'q2', a: 'a2', ask: true, title: 'SHIPPING', title_at: ['q2', 'Then'], acc_at: ['q2', 'Then'], from_at: ['q2', 'Postal'], from: 'Postal Service', date: 'September', lines_at: ['q2', 'Sixty'],
      lines: [['60 boxes x $0.50', '30.00'], ['GST 10%', '3.00']], total: '$33.00', stamp: ['Paid now', ['q2', 'GST']],
      entries: [{ code: '6100', name: 'Shipping', side: 'D', amt: '30', up: 1, at: ['a2', 'Shipping'] }, { code: '1300', name: 'GST receivable', side: 'D', amt: '3', up: 1, at: ['a2', 'GST'] }, { code: '1010', name: 'Transaction account', side: 'C', amt: '33', up: 0, at: ['a2', 'transaction'] }],
      tot: '33', bal_at: ['a2', 'credit'], cash: ['38,951.60', '38,918.60'] },
  ],
  recap: { id: 'r1', title: 'SEPTEMBER SO FAR', rows: [['Stools left on the shelf', '110', ['r1', 0]], ['Transaction account, 1 September', '$38,495.50', ['r1', 1]], ['Transaction account, now', '$38,918.60', ['r1', 2]], ['More cash than before', '+$423.10', ['r1', 3], true]],
    last: ['But did September make a profit?', ['r1', 4]] },
};
document.write('<script src="quiz.js"><\/script>');
