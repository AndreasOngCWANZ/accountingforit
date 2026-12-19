// September part 1, scene p04b: books (Sketchnote). Layout and timing code in quiz.js.
window.QUIZ = {
  plain: true, enter_at: 'a1',
  blocks: [
    { q: 'a1', table: true, title: 'RULE 1: OUR $300 RULE', title_at: ['a1', 0], cols: ['Booked as'], cx: [1560], rh: 80, fs: 40, dy: 20,
      rows: [['Under $300', 'Expense', '', '', ['a1', 1]], ['Over $300', 'Asset', '', '', ['a1', 2]], ['Desk $150, chair $100', 'Expense', '', '', ['a1', 3]], ['Phone $400 each', 'Asset', '', '', ['a1', 4], 'hl']] },
    { q: 'a2', table: true, title: 'RULE 2: AASB 116 (PP&E)', title_at: ['a2', 0], cols: ['Where'], cx: [1560], rh: 80, fs: 36, dy: 20,
      rows: [['Used for more than one period', 'Para 6', '', '', ['a2', 1]], ['Probable benefit, known cost: an asset', 'Para 7', '', '', ['a2', 2]], ['Small items: use judgement (our $300)', 'Para 9', '', '', ['a2', 3]], ['Spread the cost over its useful life', 'Para 50', '', '', ['a2', 4], 'hl']] },
    { q: 'a3', tiles: true, title: 'SPREAD THE COST: 36 MONTHS', title_at: ['a3', 0], grid_at: ['a3', 2], one_at: ['a3', 3], rest_at: ['a3', 4] },
  ],
};
document.write('<script src="quiz.js"><\/script>');
