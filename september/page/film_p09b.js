// September part 4, scene 9B (Sketchnote, plain journal): production moves wood into stools, asset to asset. Layout and timing code in quiz.js.
window.QUIZ = {
  plain: true, enter_at: 'q1',
  accts: [['ASSETS'], ['1010', 'Transaction account'], ['1300', 'GST receivable'], ['1400', 'Raw materials'], ['1410', 'Finished goods'], ['1600', 'Machinery'], ['1620', 'Telephones'],
    ['LIABILITIES'], ['2200', 'Super payable'], ['2300', 'Bank loan'],
    ['EXPENSES'], ['6000', 'Wages'], ['6030', 'Rent'], ['6040', 'Electricity'], ['6090', 'Office furniture']],
  blocks: [
    { q: 'q1', a: 'a1', ask: true, title: 'SEPTEMBER RUN', kind: 'PRODUCTION SHEET', title_at: ['q1', 'George'], acc_at: ['q1', 'George'], from_at: ['q1', 'production'], from: 'George, workshop', to: 'June', date: 'September', lines_at: ['q1', 'Ninety'],
      lines: [['Wood into 90 stools', '90 kg'], ['Offcuts', '10 kg']], totalLabel: 'Wood used', total: '100 kg = $100', stamp: ['No cash moves', ['q1', 'cost']],
      entries: [{ code: '1410', name: 'Finished goods', side: 'D', amt: '100', up: 1, at: ['a1', 'Finished'] }, { code: '1400', name: 'Raw materials', side: 'C', amt: '100', up: 0, at: ['a1', 'Raw'] }],
      tot: '100', bal_at: ['a1', 'credit'], note: ['Asset to asset: no expense yet', ['a1', 'Wood']] },
  ],
  recap: { id: 'r1', title: 'WHAT DOES A STOOL COST?', rows: [['August stool ($95 / 90)', '$1.06', ['r1', 'August']], ['September stool ($100 / 90)', '$1.11', ['r1', 'September']], ['Raw materials', '$145 -> $45', ['r1', 'Raw']], ['Finished goods', '$84 -> $184', ['r1', 'Finished']], ['On the shelf', '170 stools', ['r1', 'shelf'], true]],
    last: ['More offcuts, dearer stools', ['r1', 'Sue']] },
};
document.write('<script src="quiz.js"><\/script>');
