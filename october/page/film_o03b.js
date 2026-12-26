// October part 1, scene o03b: books (Sketchnote): the GST paid by month, then by size of bill, then the two totals. Layout and timing code in quiz.js.
window.QUIZ = {
  plain: true, enter_at: 't1',
  blocks: [
    { q: 't1', table: true, title: 'GST WE PAID, BY MONTH', title_at: ['t1', 0], cols: ['$'], cx: [1560], rh: 90, fs: 42, dy: 50,
      rows: [['July', '1,050.00', '', '', ['t1', 1]], ['August', '143.50', '', '', ['t1', 2]], ['September', '42.90', '', '', ['t1', 3]], ['GST paid', '1,236.40', '', '', ['t1', 4], 'hl']], last: ['Why is July so big?', ['t1', 5]] },
    { q: 'b1', a: 'c1', title: 'THE SAME BILLS, BY SIZE', title_at: ['b1', 0], max: 1000,
      bars: [['Electricity', 19.4, '19.40', ['b1', 1]], ['Shipping, training, supplies', 22, '22', ['b1', 2]], ['Desk and chair', 25, '25', ['b1', 'desk']], ['Wood', 30, '30', ['b1', 3]], ['Rent', 60, '60', ['b1', 'Rent']], ['Phones', 80, '80', ['b1', 'phones']], ['The machine', 1000, '1,000', ['b1', 4], true]],
      notes: [['One bill: about four fifths of the claim', ['b1', 5]]], last: ['The bank paid the seller. But our machine + our loan = our claim.', ['c1', 1]] },
    { q: 'e1', table: true, title: 'READY FOR THE FORM', title_at: ['e1', 0], cols: ['$'], cx: [1560], rh: 110, fs: 48, dy: 110,
      rows: [['GST collected', '360.00', '', '', ['e1', 0]], ['GST paid', '1,236.40', '', '', ['e1', 'One']]], last: ['Next: the form', ['e1', 1]] },
  ],
};
document.write('<script src="quiz.js"><\/script>');
