// August scene 9B (Sketchnote): the August management accounts: income statement and balance sheet in three columns (July, August, Total), then the debit/credit compass. Layout and timing code in quiz.js.
const C3 = ['July', 'August', 'Total'];
window.QUIZ = {
  plain: true, enter_at: 'i1',
  blocks: [
    { q: 'i1', table: true, title: 'INCOME STATEMENT', title_at: ['i1', 'income'], cols: C3, rh: 43, fs: 31, dy: -50,
      rows: [['Sales', '-', '1,800', '1,800', ['i1', 'Sales']], ['Cost of goods sold', '-', '(61)', '(61)', ['i1', 'Less']], ['Gross profit', '-', '1,739', '1,739', ['i1', 'Gross'], 'b'],
        ['Interest income', '200', '201', '401', ['i1', 'Plus']], ['EXPENSES', '', '', '', ['i1', 'Then'], 'h'],
        ['Wages and super', '(560)', '(907)', '(1,467)', ['i1', 'wages']], ['Rent and electricity', '(240)', '(255)', '(495)', ['i1', 'rent']], ['Training, supplies, R&D', '(170)', '-', '(170)', ['i1', 'training']],
        ['Office furniture', '-', '(250)', '(250)', ['i1', 'desk']], ['Shipping', '-', '(30)', '(30)', ['i1', 'shipping']], ['Sales bonus', '-', '(90)', '(90)', ['i1', 'bonus']],
        ['Depreciation', '(167)', '(189)', '(356)', ['i1', 'depreciation']], ['Loan interest', '(28)', '(28)', '(56)', ['i1', 'loan']],
        ['Total expenses', '(1,165)', '(1,749)', '(2,914)', ['i1', 'forty'], 'b'], ['Profit (loss)', '(965)', '191', '(774)', ['i1', 'profit', 1], 'hl']] },
    { q: 'b1', table: true, title: 'BALANCE SHEET: ASSETS', title_at: ['b1', 'balance'], cols: C3, rh: 52, fs: 34, dy: 0,
      rows: [['CURRENT ASSETS', '', '', '', ['b1', 'Cash'], 'h'], ['Cash (bank and deposit)', '99,122', '(225.50)', '98,896.50', ['b1', 'Cash']], ['GST receivable', '1,050', '143.50', '1,193.50', ['b1', 'GST']],
        ['Inventories', '90', '39', '129', ['b1', 'Stock']], ['Total current assets', '100,262', '(43)', '100,219', ['b1', 'thirty'], 'b'],
        ['NON-CURRENT ASSETS', '', '', '', ['b1', 'machine'], 'h'], ['Machine, net', '9,833', '(167)', '9,666', ['b1', 'machine']], ['Telephones, net', '-', '778', '778', ['b1', 'phones']], ['Total non-current assets', '9,833', '611', '10,444', ['b1', 'seventy'], 'b'],
        ['Total assets', '110,095', '568', '110,663', ['b1', 'total', 1], 'hl']] },
    { q: 'b2', table: true, title: 'LIABILITIES', title_at: ['b2', 'What'], cols: C3, rh: 54, fs: 34, dy: 30,
      rows: [['CURRENT LIABILITIES', '', '', '', ['b2', 'What'], 'h'], ['GST payable', '-', '180', '180', ['b2', 'GST']], ['Accrued expenses (bonus)', '-', '90', '90', ['b2', 'bonus']], ['Super payable', '60', '107', '167', ['b2', 'super']],
        ['Total current liabilities', '60', '377', '437', ['b2', 'Four'], 'b'],
        ['NON-CURRENT LIABILITIES', '', '', '', ['b2', 'Plus'], 'h'], ['Bank loan', '11,000', '-', '11,000', ['b2', 'loan']], ['Total non-current liabilities', '11,000', '-', '11,000', ['b2', 'later'], 'b'],
        ['Total liabilities', '11,060', '377', '11,437', ['b2', 'eleven', 1], 'hl']] },
    { q: 'b3', table: true, title: 'NET ASSETS AND EQUITY', title_at: ['b3', 'Take'], cols: C3, rh: 54, fs: 34, dy: 10,
      rows: [['NET ASSETS', '', '', '', ['b3', 'Take'], 'h'], ['Total assets', '110,095', '568', '110,663', ['b3', 'Total']], ['Less: total liabilities', '(11,060)', '(377)', '(11,437)', ['b3', 'less']],
        ['Net assets', '99,035', '191', '99,226', ['b3', 'net'], 'b'],
        ['EQUITY', '', '', '', ['b3', 'equity'], 'h'], ['Share capital', '100,000', '-', '100,000', ['b3', 'Share']], ['Profit (loss) so far', '(965)', '191', '(774)', ['b3', 'profit']],
        ['Total equity', '99,035', '191', '99,226', ['b3', 'Total', 2], 'hl']],
      last: ['Equity = net assets', ['b3', 'Exactly']] },
  ],
  recap: { id: 'r1', title: 'DEBIT / CREDIT COMPASS', cols: [['Increase', ['r1', 'Five']], ['Decrease', ['r1', 'Five']]],
    rows: [['Assets', 'Debit', 'Credit', ['r1', 'Assets']], ['Liabilities', 'Credit', 'Debit', ['r1', 'Liabilities']], ['Equity', 'Credit', 'Debit', ['r1', 'equity']], ['Income (sales)', 'Credit', 'Debit', ['r1', 'Income']], ['Expenses', 'Debit', 'Credit', ['r1', 'Expenses']]],
    last: ['This way, our accounts always balance', ['r1', 'balance']] },
};
document.write('<script src="quiz.js"><\/script>');
