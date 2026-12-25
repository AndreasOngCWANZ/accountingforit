// September part 1, scene p03b: books (Sketchnote). Layout and timing code in quiz.js.
window.QUIZ = {
  plain: true, enter_at: 'b1',
  blocks: [
    { q: 'b1', table: true, title: 'FROM PROFIT TO CASH: AUGUST', title_at: ['b1', 0], cols: ['$'], cx: [1560], rh: 62, fs: 38, dy: 0,
      rows: [['Profit', '191', '', '', ['b1', 0], 'b'], ['+ Depreciation (not cash)', '189', '', '', ['b1', 1]], ['+ Super and bonus owed, not paid', '197', '', '', ['b1', 2]], ['+ GST collected, not paid over', '180', '', '', ['b1', 3]],
        ['- GST paid on bills, to claim', '(63.50)', '', '', ['b1', 4]], ['- More stock', '(39)', '', '', ['b1', 5]], ['Cash from operations', '654.50', '', '', ['b1', 6], 'hl']] },
    { q: 'd1', table: true, title: 'PAID vs EXPENSE', title_at: ['d1', 0], cols: ['Paid', 'Expense', 'Gap'], rh: 80, fs: 40, dy: 50,
      rows: [['Desk and chair', '275', '250', '25', ['d1', 1]], ['Phones', '880', '22', '858', ['d1', 3], 'hl']], last: ['The gap is GST: reconciled.  The phones: where did $858 go?', ['d1', 4]] },
  ],
};
document.write('<script src="quiz.js"><\/script>');
