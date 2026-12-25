// September part 1, scene p02b: books (Sketchnote). Layout and timing code in quiz.js.
window.QUIZ = {
  plain: true, enter_at: 'n1',
  blocks: [
    { q: 'n1', table: true, title: 'BANK STATEMENT vs BILLS', title_at: ['n1', 0], cols: ['Bank', 'Bill', 'Match'], rh: 46, fs: 32, dy: -40,
      rows: [['Loan interest', '28.00', '28.00', 'yes', ['n1', 'Loan']], ['Rent', '220.00', '220.00', 'yes', ['n1', 'Rent']], ['Wood', '110.00', '110.00', 'yes', ['n1', 'Wood']],
        ['Electricity', '60.50', '60.50', 'yes', ['n1', 'Electricity']], ['George, wages', '500.00', '500.00', 'yes', ['n1', 'George']], ['Sue, wages', '300.00', '300.00', 'yes', ['n1', 'Sue']],
        ['Desk and chair', '275.00', '275.00', 'yes', ['n1', 'desk']], ['Phones', '880.00', '880.00', 'yes', ['n1', 'phones']], ['Shipping', '33.00', '33.00', 'yes', ['n1', 'shipping']],
        ['Three stores paid (in)', '1,980.00', '1,980.00', 'yes', ['n1', 'stores'], 'b']], last: ['Every line matches', ['n1', 'Every']] },
    { q: 'f1', table: true, title: 'CASH FLOW STATEMENT: AUGUST', title_at: ['f1', 1], cols: ['$'], cx: [1560], rh: 56, fs: 36, dy: 0,
      rows: [['OPERATING', '', '', '', ['f1', 1], 'h'], ['Received from customers', '1,980.00', '', '', ['f1', 2]], ['Paid to suppliers', '(698.50)', '', '', ['f1', 3]], ['Paid to staff', '(800.00)', '', '', ['f1', 4]],
        ['Interest paid', '(28.00)', '', '', ['f1', 5]], ['Interest received (deposit)', '201.00', '', '', ['f1', 6]], ['Cash from operations', '654.50', '', '', ['f1', 7], 'b'],
        ['INVESTING', '', '', '', ['f1', 8], 'h'], ['Phones (800 + GST 80)', '(880.00)', '', '', ['f1', 8]], ['Change in cash', '(225.50)', '', '', ['f1', 9], 'hl']] },
    { q: 'g1', table: true, title: 'SUPER: NOT IN THE BANK', title_at: ['g1', 0], cols: ['$'], cx: [1560], rh: 70, fs: 40, dy: 40,
      rows: [['Super expense, August', '107', '', '', ['g1', 1]], ['Paid out of the bank', '0', '', '', ['g1', 2]], ['Super owed, with July (60)', '167', '', '', ['g1', 3], 'hl'], ['Pay it, and cash falls further', '', '', '', ['g1', 4], 'b']],
      last: ['Profit $191, cash from work $654.50: why?', ['e1', 0]] },
  ],
};
document.write('<script src="quiz.js"><\/script>');
