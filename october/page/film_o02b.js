// October part 1, scene o02b: books (Sketchnote): the two GST accounts, what the BAS does, and the GST collected. Layout and timing code in quiz.js.
window.QUIZ = {
  plain: true, enter_at: 'j1',
  blocks: [
    { q: 'j1', title: 'TWO JARS, TWO ACCOUNTS', title_at: ['j1', 0], jars: [
      [480, 'GST collected', 'GST payable', 'LIABILITY', 'we owe it', 'rgba(230,110,90,0.6)', ['j1', 'payable'], ['j1', 'liability'], ['j1', 'we', 1]],
      [1320, 'GST paid', 'GST receivable', 'ASSET', 'we are owed it', 'rgba(90,175,105,0.6)', ['j1', 'receivable'], ['j1', 'asset'], ['j1', 'we', 3]]] },
    { q: 'k1', table: true, title: 'WHAT THE BAS DOES', title_at: ['k1', 0], cols: ['So'], cx: [1580], rh: 100, fs: 40, dy: 60,
      rows: [['Collected more than we paid', 'We pay', '', '', ['k1', 1]], ['Paid more than we collected', 'We get it back', '', '', ['k1', 2]], ['How often (small business)', 'Every 3 months', '', '', ['k1', 3]]] },
    { q: 'm1', table: true, title: 'GST WE COLLECTED', title_at: ['m1', 0], cols: ['$'], cx: [1560], rh: 90, fs: 42, dy: 50,
      rows: [['July (no sales yet)', '0', '', '', ['m1', 2]], ['August (60 stools)', '180', '', '', ['m1', 3]], ['September (60 stools)', '180', '', '', ['m1', 4]], ['GST collected', '360', '', '', ['m1', 5], 'hl']], last: ['And the other jar?', ['m1', 'other']] },
  ],
};
document.write('<script src="quiz.js"><\/script>');
