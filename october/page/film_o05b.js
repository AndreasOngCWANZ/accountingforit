// October part 2, scene o05b: books (Sketchnote): lodging the BAS: the journal, then what moved and what did not. Layout and timing code in quiz.js.
window.QUIZ = {
  plain: true, enter_at: 'q1',
  accts: [['ASSETS'], ['1010', 'Transaction account'], ['1300', 'GST receivable'], ['1310', 'BAS refund due'], ['LIABILITIES'], ['2100', 'GST payable'], ['INCOME'], ['4000', 'Sales'], ['4100', 'Interest income']],
  blocks: [
    { q: 'q1', a: 'a1', ask: true, title: 'THE BAS, LODGED', kind: 'BAS', title_at: ['q1', 0], acc_at: ['q1', 0], from_at: ['q1', 0], from: 'Amazing Stools Ltd', to: 'Tax office', date: 'October',
      lines_at: ['q1', 0], lines: [['1A  GST collected', '360'], ['1B  GST paid', '1,236']], totalLabel: 'Refund', total: '$876', stamp: ['No cash yet', ['q1', 0]],
      entries: [{ code: '2100', name: 'GST payable', side: 'D', amt: '360', up: 0, at: ['a1', 0] }, { code: '1310', name: 'BAS refund due', side: 'D', amt: '876', up: 1, at: ['a1', 1] }, { code: '1300', name: 'GST receivable', side: 'C', amt: '1,236', up: 0, at: ['a1', 2] }],
      tot: '1,236', bal_at: ['a1', 3], note: ['No cash moved, no profit or loss', ['a1', 3]] },
    { q: 'k1', a: 'n1', table: true, title: 'WHAT MOVED?', title_at: ['k1', 0], cols: ['Before', 'After'], cx: [1200, 1580], rh: 84, fs: 40, dy: 10,
      rows: [['GST payable (we owe)', '360.00', ['0.00', ['k1', 'empty']], '', ['k1', 0]], ['GST receivable (we are owed)', '1,236.40', ['0.40', ['k1', 'forty']], '', ['k1', 0]], ['BAS refund due (we are owed)', '0.00', ['876.00', ['k1', 'refund'], '#1f7a35'], '', ['k1', 0]],
        ['Cash in the transaction account', '38,918.60', '38,918.60', '', ['n1', 0], 'b'], ['Profit (loss), year to date', '(379)', '(379)', '', ['n1', 1]]], last: ['The refund is not income', ['n1', 'refund']] },
    { q: 'e1', table: true, title: 'WHEN DOES IT ARRIVE?', title_at: ['e1', 0], cols: [''], cx: [1580], rh: 110, fs: 46, dy: 120,
      rows: [['Lodged', 'October', '', '', ['e1', 0]], ['Refund expected', 'November', '', '', ['e1', 'November'], 'hl']], last: ["Next: October's bills", ['e1', 'Now']] },
  ],
};
document.write('<script src="quiz.js"><\/script>');
