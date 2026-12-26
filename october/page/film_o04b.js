// October part 2, scene o04b: books (Sketchnote): the BAS form fills in, box by box, then the same form without the machine. Layout and timing code in quiz.js.
window.QUIZ = {
  plain: true, enter_at: 'f1',
  blocks: [
    { q: 'q1', a: 'r1', ask: true, askText: 'Pay or refund?', title: 'THE BAS: JULY, AUGUST, SEPTEMBER', title_at: ['f1', 0],
      boxes: [
        ['G1', 'Total sales', '4,562', ['g1', 0], ['g1', 3], [['Stores, with GST: 3,960', ['g1', 1]], ['Bank interest: 602 (no GST)', ['g1', 2]]]],
        ['1A', 'GST we collected', '360', ['a1', 0], ['a1', 'Three'], [['$30 + $3 GST = $33, so 1 in 11', ['a1', 1]], ['3,960 / 11 = 360', ['a1', 2], true]]],
        ['1B', 'GST we paid', '1,236', ['b1', 0], ['b1', 2], [['Our books: 1,236.40', ['b1', 1]], ['Cents dropped, not rounded', ['b1', 2], true]]]],
      res: ['The difference', '876', 'Refund: they pay us'], res_at: ['q1', 0], resv_at: ['r1', 1], foot: 'Our own simple version. A real BAS has more boxes.' },
    { q: 'm1', a: 'e1', table: true, title: 'TAKE THE MACHINE AWAY', title_at: ['m1', 0], cols: ['With the machine', 'Without it'], cx: [1180, 1580], rh: 110, fs: 44, dy: 80,
      rows: [['GST collected', '360', ['360', ['m1', 1]], '', ['m1', 0]], ['GST paid', '1,236', ['236', ['m1', 'thirty']], '', ['m1', 0]], ['The answer', 'Refund 876', ['Pay 124', ['m1', 'pay'], '#b3281e'], '', ['m1', 0], 'hl']], last: ['Is the $876 profit?', ['e1', 0]] },
  ],
};
document.write('<script src="quiz.js"><\/script>');
