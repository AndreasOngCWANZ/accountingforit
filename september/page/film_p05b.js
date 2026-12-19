// September part 1, scene p05b: books (Sketchnote). Layout and timing code in quiz.js.
window.QUIZ = {
  plain: true, enter_at: 'p1',
  blocks: [
    { q: 'p1', table: true, title: 'ONE PHONE, THREE STATEMENTS', title_at: ['p1', 0], cols: ['$'], cx: [1560], rh: 76, fs: 38, dy: 20,
      rows: [['Balance sheet: telephones, net', '778', '', '', ['p1', 0]], ['Income statement: depreciation', '22', '', '', ['p1', 1]], ['Cash flow: investing, paid', '(880)', '', '', ['p1', 2]],
        ['Cost 800 = 22 expensed + 778 to come', '800', '', '', ['p1', 3], 'hl'], ['GST 80 sits in GST receivable', '80', '', '', ['p1', 4]]], last: ['One phone, three statements, one story', ['p1', 5]] },
  ],
};
document.write('<script src="quiz.js"><\/script>');
