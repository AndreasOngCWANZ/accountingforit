// Day One, the Sketchnote act: the 100,000 written into the books. One page, six blocks, one yellow thread.
// Film time is the master timeline (timeline.json); this page renders film seconds [FROM, TO).
let TL = null, GRAIN = null;
const QS = new URLSearchParams(location.search), NOSUB = !!QS.get('nosub');
const norm = s => s.toLowerCase().replace(/[^a-z0-9$]/g, '');
// word anchor: start time of the n-th word of line `id` that starts with `key`
function wt(id, key, n = 0) {
  const L = TL.lines.find(l => l.id === id); let k = 0;
  for (const [w, a] of L.words) if (norm(w).startsWith(norm(key))) { if (k++ === n) return a; }
  throw new Error('no word ' + key + ' in ' + id);
}
const ls = id => TL.lines.find(l => l.id === id).t0;
const le = id => TL.lines.find(l => l.id === id).t1;
let FROM, TO, T1;

const BX = [100, 1180, 2260], BY = [90, 740];
let BOX3 = null;

function numRight(s, x, y, size, t, o = {}) { return TXT(s, x, y, size, { f: 'KB', align: 'right', ...o }, t, o.d); }

// ----- block 1: where the money goes -----
function block1(bx, by) {
  const X = x => bx + x, Y = y => by + y;
  const t0 = T1 + 0.2;
  TXT('$100,000', X(330), Y(150), 120, { f: 'KB', align: 'center' }, t0, 1.5);
  MST(bez([X(110), Y(188)], [X(250), Y(206)], [X(420), Y(176)], [X(555), Y(194)]), { w: 34, col: YEL, amp: 1.5 }, t0 + 1.6, 0.35);
  // the bank
  const tb = wt('p1', 'June');
  const ped = [[X(60), Y(300)], [X(230), Y(226)], [X(400), Y(300)]];
  FILL(ped, tb); MRK([ped], { col: GRY, w: 14, ang: 0.4 }, tb + 0.35, 0.3); INK_(ped, { closed: true, w: 3.2, amp: 0.9 }, tb, 0.4);
  const eave = rrect(X(54), Y(300), 352, 18, 6); FILL(eave, tb + 0.4); MRK([eave], { col: GRY2, w: 10 }, tb + 0.6, 0.12); INK_(eave, { closed: true, w: 3, amp: 0.6 }, tb + 0.4, 0.2);
  const oc = ell(X(230), Y(272), 16, 16, 0, TAU, 24); INK_(oc, { closed: true, w: 2.4, amp: 0.4, passes: 1 }, tb + 0.55, 0.12);
  [110, 190, 270, 350].forEach((cx, i) => {
    const col = rrect(X(cx - 18), Y(320), 36, 104, 8); FILL(col, tb + 0.6 + i * 0.12);
    MRK([col, shift(col, -6, -4)], { col: GRY2, w: 9, ang: 1.2 }, tb + 0.8 + i * 0.12, 0.1); INK_(col, { closed: true, w: 3, amp: 0.6 }, tb + 0.6 + i * 0.12, 0.2);
  });
  const base = rrect(X(54), Y(424), 352, 24, 6); FILL(base, tb + 1.2); MRK([base], { col: GRY2, w: 10 }, tb + 1.3, 0.12); INK_(base, { closed: true, w: 3, amp: 0.6 }, tb + 1.2, 0.25);
  const step = rrect(X(30), Y(448), 400, 22, 6); FILL(step, tb + 1.4); MRK([step], { col: GRY, w: 10 }, tb + 1.5, 0.12); INK_(step, { closed: true, w: 3, amp: 0.6 }, tb + 1.4, 0.25);
  ribbon(X(230), Y(522), 380, 56, 'BANK OF PROMISES', 34, wt('p1', 'Bank'), { d: 0.45, td: 1.2 });

  // two accounts
  const cardA = (x, y, l1, l2, amt, note, t) => {
    box(x, y, 400, 250, t, 0.4);
    TXT(l1, x + 200, y + 66, 40, { f: 'KB', align: 'center' }, t + 0.3, 0.45);
    TXT(l2, x + 200, y + 110, 40, { f: 'KB', align: 'center' }, t + 0.55, 0.4);
    return t;
  };
  const ta = wt('p2', 'Forty') - 0.2;
  MST(bez([X(410), Y(330)], [X(480), Y(300)], [X(500), Y(170)], [X(588), Y(138)]), { w: 22, col: YEL, amp: 1 }, ta, 0.5);
  inkArrow(bez([X(410), Y(330)], [X(480), Y(300)], [X(500), Y(170)], [X(588), Y(138)]), { w: 3, amp: 1, head: 18 }, ta, 0.5);
  cardA(X(600), Y(10), 'TRANSACTION', 'ACCOUNT', '', '', ta + 0.5);
  const tam = wt('p2', 'Forty');
  TXT('$40,000', X(800), Y(194), 76, { f: 'KB', align: 'center' }, tam + 0.1, 0.8);
  MST(bez([X(650), Y(208)], [X(760), Y(214)], [X(860), Y(202)], [X(950), Y(210)]), { w: 16, col: YEL, amp: 1 }, tam + 0.95, 0.3);
  TXT('everyday spending', X(800), Y(246), 32, { f: 'PH', align: 'center', col: INK2 }, wt('p2', 'everyday'), 0.7);

  const tbb = wt('p3', 'Sixty') - 0.2;
  MST(bez([X(410), Y(390)], [X(480), Y(400)], [X(520), Y(410)], [X(588), Y(412)]), { w: 22, col: YEL, amp: 1 }, tbb, 0.5);
  inkArrow(bez([X(410), Y(390)], [X(480), Y(400)], [X(520), Y(410)], [X(588), Y(412)]), { w: 3, amp: 1, head: 18 }, tbb, 0.5);
  cardA(X(600), Y(290), '3-MONTH', 'DEPOSIT', '', '', tbb + 0.5);
  const tsm = wt('p3', 'Sixty');
  TXT('$60,000', X(800), Y(474), 76, { f: 'KB', align: 'center' }, tsm + 0.1, 0.8);
  MST(bez([X(650), Y(488)], [X(760), Y(494)], [X(860), Y(482)], [X(950), Y(490)]), { w: 16, col: YEL, amp: 1 }, tsm + 0.95, 0.3);
  TXT('earns interest', X(800), Y(526), 32, { f: 'PH', align: 'center', col: INK2 }, wt('p3', 'earns'), 0.6);
}

// ----- block 2: the chart of accounts -----
function block2(bx, by) {
  const X = x => bx + x, Y = y => by + y;
  const t0 = ls('p4') + 0.1;
  box(X(30), Y(130), 940, 420, t0, 0.5);
  ribbon(X(500), Y(50), 700, 70, 'CHART OF ACCOUNTS', 46, wt('p4', 'chart'), { d: 0.5, td: 1.1 });
  TXT('No.', X(70), Y(196), 34, { f: 'PH', col: INK2 }, t0 + 0.5, 0.2);
  TXT('Account name', X(260), Y(196), 34, { f: 'PH', col: INK2 }, t0 + 0.7, 0.35);
  TXT('Type', X(800), Y(196), 34, { f: 'PH', col: INK2 }, t0 + 0.9, 0.25);
  INK_(line(X(56), Y(214), X(944), Y(214)), { w: 2.4, amp: 0.9, passes: 1 }, t0 + 1.0, 0.3);
  const rows = [
    ['1010', 'Bank – transaction', 'ASSET', wt('p5', 'One', 0), wt('p5', 'transaction')],
    ['1020', 'Bank – deposit', 'ASSET', wt('p5', 'One', 1), wt('p5', 'deposit')],
    ['3000', 'Share capital', 'EQUITY', wt('p5', 'Three'), wt('p5', 'share')]];
  rows.forEach(([no, name, type, tn, tname], i) => {
    const y = 295 + i * 100;
    TXT(no, X(66), Y(y), 58, { f: 'KB' }, tn, 0.7);
    TXT(name, X(250), Y(y), 50, { f: 'PH' }, tname - 0.2, 0.9);
    const chip = rrect(X(700), Y(y - 48), 230, 66, 16); FILL(chip, tname + 0.6);
    MRK([chip], { col: type === 'EQUITY' ? YEL : GRY2, w: 14 }, tname + 0.7, 0.25); INK_(chip, { closed: true, w: 2.4, amp: 0.7, passes: 1 }, tname + 0.6, 0.25);
    TXT(type, X(815), Y(y - 4), 34, { f: 'KB', align: 'center' }, tname + 0.85, 0.35);
    if (i < 2) INK_(line(X(56), Y(y + 36), X(944), Y(y + 36)), { w: 1.8, amp: 0.8, passes: 1, dash: [10, 8], alpha: 0.7 }, tname + 1.0, 0.3);
  });
}

// ----- block 3: the journal entry -----
function block3(bx, by) {
  const X = x => bx + x, Y = y => by + y;
  const tt0 = wt('p6', 'transaction');
  ribbon(X(500), Y(50), 520, 70, 'TRANSACTION', 46, tt0, { d: 0.5, td: 0.9 });
  const tj = wt('p6', 'journal') - 0.3;
  box(X(30), Y(130), 940, 440, tj, 0.5);
  TXT('JOURNAL ENTRY', X(60), Y(192), 38, { f: 'KB' }, tj + 0.4, 0.8);
  TXT('day 1', X(940), Y(192), 36, { f: 'PH', align: 'right', col: INK2 }, tj + 1.3, 0.3);
  INK_(line(X(56), Y(212), X(944), Y(212)), { w: 2.4, amp: 0.9, passes: 1 }, tj + 1.2, 0.3);
  // debit side
  const td = wt('p7', 'left');
  TXT('DEBIT', X(280), Y(268), 48, { f: 'KB', align: 'center' }, td, 0.6);
  MST(bez([X(180), Y(284)], [X(250), Y(290)], [X(320), Y(280)], [X(385), Y(288)]), { w: 14, col: GRY2, amp: 1 }, td + 0.6, 0.25);
  INK_(line(X(520), Y(228), X(520), Y(458)), { w: 2.6, amp: 0.8, passes: 1 }, td + 0.2, 0.4);
  const tb = wt('p7', 'both');
  TXT('1010 Bank', X(60), Y(350), 46, { f: 'PH' }, tb, 0.6);
  numRight('40,000', X(490), Y(350), 48, wt('p7', 'forty'), { d: 0.6 }); 
  TXT('1020 Deposit', X(60), Y(425), 46, { f: 'PH' }, wt('p7', 'accounts'), 0.7);
  numRight('60,000', X(490), Y(425), 48, wt('p7', 'sixty'), { d: 0.6 });
  // credit side
  const tc = wt('p8', 'right');
  TXT('CREDIT', X(750), Y(268), 48, { f: 'KB', align: 'center' }, tc, 0.6);
  MST(bez([X(640), Y(284)], [X(710), Y(290)], [X(790), Y(280)], [X(860), Y(288)]), { w: 14, col: GRY2, amp: 1 }, tc + 0.6, 0.25);
  TXT('3000 Share capital', X(556), Y(350), 40, { f: 'PH' }, wt('p8', 'share'), 0.8);
  numRight('100,000', X(940), Y(425), 52, wt('p8', 'hundred'), { d: 0.8 });
  // totals
  const te = wt('p9', 'Debits');
  INK_(line(X(56), Y(458), X(944), Y(458)), { w: 2.6, amp: 0.9, passes: 1 }, te - 0.4, 0.4);
  numRight('100,000', X(490), Y(522), 52, te, { d: 0.7 });
  numRight('100,000', X(940), Y(522), 52, te + 0.5, { d: 0.7 });
  TXT('=', X(520), Y(520), 64, { f: 'KB', align: 'center' }, wt('p9', 'equal'), 0.3);
  MST(ell(X(520), Y(500), 40, 34, 0, TAU * 1.05, 40), { w: 6, col: YELD, amp: 1.5 }, wt('p9', 'equal') + 0.3, 0.45);
  TXT('debits = credits', X(500), Y(612), 44, { f: 'PH', align: 'center', col: INK2 }, wt('p9', 'balances') - 0.4, 0.8);
  sparks(X(880), Y(590), 22, 40, [-1.2, -0.7, -0.2], wt('p9', 'balances') + 0.5);
}

// ----- block 4: equity, drawn as a stool -----
function block4(bx, by) {
  const X = x => bx + x, Y = y => by + y;
  const tq = wt('p10', 'equity') - 1.2;
  ribbon(X(500), Y(50), 360, 70, 'EQUITY', 46, wt('p10', 'What'), { d: 0.45, td: 0.6 });
  // stool: seat, two legs, brace, floor
  const lL = [[X(116), Y(240)], [X(166), Y(240)], [X(150), Y(470)], [X(106), Y(470)]];
  const lR = [[X(374), Y(240)], [X(424), Y(240)], [X(444), Y(470)], [X(398), Y(470)]];
  const ts = wt('p10', 'share');
  [lL, lR].forEach((l, i) => { FILL(l, ts + i * 0.3); MRK([l], { col: i ? YEL : GRY, w: 14, ang: 1.3 }, ts + 0.35 + i * 0.3, 0.3); INK_(l, { closed: true, w: 3.2, amp: 0.8 }, ts + i * 0.3, 0.4); });
  INK_(line(X(140), Y(380), X(412), Y(384)), { w: 3, amp: 0.8 }, ts + 0.7, 0.3);
  const seat = rrect(X(50), Y(170), 440, 76, 22); dropShadow(seat, 9, 10, ts + 0.7);
  FILL(seat, ts + 0.5); MRK([seat], { col: GRY, w: 16 }, ts + 0.9, 0.3); INK_(seat, { closed: true, w: 3.4, amp: 1 }, ts + 0.5, 0.45);
  INK_(line(X(20), Y(472), X(520), Y(474)), { w: 2.4, amp: 1, passes: 1, dash: [14, 10] }, ts + 1.1, 0.4);
  // labels
  const to = wt('p11', 'has');
  TXT('ASSETS', X(270), Y(150), 40, { f: 'KB', align: 'center' }, to, 0.5);
  TXT('LIABILITIES', X(130), Y(530), 32, { f: 'KB', align: 'center' }, wt('p11', 'owes'), 0.6);
  TXT('EQUITY', X(420), Y(530), 36, { f: 'KB', align: 'center' }, wt('p11', 'owners'), 0.5);
  // equation
  TXT('equity =', X(580), Y(250), 62, { f: 'KB' }, wt('p11', 'Equity'), 0.6);
  TXT('assets', X(600), Y(325), 56, { f: 'PH' }, to + 0.3, 0.5);
  TXT('– liabilities', X(600), Y(395), 56, { f: 'PH' }, wt('p11', 'minus'), 0.7);
  INK_(line(X(590), Y(418), X(960), Y(418)), { w: 2.6, amp: 0.8, passes: 1 }, wt('p11', 'minus') + 0.7, 0.3);
  // the numbers (p12)
  TXT('$100,000', X(270), Y(228), 42, { f: 'KB', align: 'center' }, wt('p12', 'hundred'), 0.7);
  TXT('$0', X(130), Y(584), 46, { f: 'KB', align: 'center' }, wt('p12', 'nobody'), 0.3);
  const te = wt('p12', 'equity');
  TXT('= $100,000', X(596), Y(490), 68, { f: 'KB' }, te + 0.3, 1.1);
  MST(bez([X(600), Y(512)], [X(720), Y(520)], [X(850), Y(504)], [X(990), Y(516)]), { w: 28, col: YEL, amp: 1.2 }, te + 1.4, 0.35);
  TXT('$100,000', X(420), Y(584), 46, { f: 'KB', align: 'center' }, te + 0.2, 0.7);
}

// ----- block 5: the balance sheet -----
function block5(bx, by) {
  const X = x => bx + x, Y = y => by + y;
  const tp = wt('p13', 'photograph');
  ribbon(X(500), Y(50), 600, 70, 'BALANCE SHEET', 46, wt('p13', 'balance'), { d: 0.5, td: 0.9 });
  box(X(30), Y(120), 940, 460, tp - 0.4, 0.5);
  TXT('Amazing Stools Limited', X(500), Y(186), 44, { f: 'KB', align: 'center' }, tp + 0.1, 1.0);
  TXT('at the end of day 1', X(500), Y(232), 36, { f: 'PH', align: 'center', col: INK2 }, wt('p13', 'day') - 0.2, 0.6);
  const t1 = wt('p14', 'one');
  TXT('ASSETS', X(265), Y(304), 42, { f: 'KB', align: 'center' }, t1, 0.5);
  const t2 = wt('p14', 'other');
  TXT('LIABILITIES & EQUITY', X(735), Y(304), 34, { f: 'KB', align: 'center' }, t2, 0.9);
  INK_(line(X(56), Y(326), X(944), Y(326)), { w: 2.4, amp: 0.9, passes: 1 }, t1 + 0.4, 0.3);
  INK_(line(X(500), Y(268), X(500), Y(488)), { w: 2.6, amp: 0.8, passes: 1 }, t1 + 0.6, 0.4);
  const tc = wt('p15', 'Cash');
  TXT('Cash', X(60), Y(394), 48, { f: 'PH' }, tc, 0.4);
  numRight('100,000', X(480), Y(394), 48, tc + 0.4, { d: 0.7 });
  const tl = wt('p15', 'Liabilities');
  TXT('Liabilities', X(540), Y(394), 44, { f: 'PH' }, tl, 0.6);
  numRight('0', X(940), Y(394), 44, tl + 0.6, { d: 0.25 });
  const te = wt('p15', 'Equity');
  TXT('Equity', X(540), Y(462), 44, { f: 'PH' }, te, 0.5);
  numRight('100,000', X(940), Y(462), 44, te + 0.5, { d: 0.7 });
  const tm = wt('p15', 'match');
  INK_(line(X(56), Y(486), X(944), Y(486)), { w: 2.6, amp: 0.9, passes: 1 }, tm - 1.0, 0.4);
  numRight('100,000', X(480), Y(550), 50, tm - 0.6, { d: 0.7 });
  numRight('100,000', X(940), Y(550), 50, tm - 0.1, { d: 0.7 });
  TXT('=', X(520), Y(548), 62, { f: 'KB', align: 'center' }, tm, 0.3);
  // the note tag on Cash (links to block 6)
  const tn = wt('p16', 'note');
  const disc = ell(X(212), Y(374), 26, 26, 0, TAU, 30); FILL(disc, tn); MRK([disc], { col: YEL, w: 10 }, tn + 0.1, 0.15); INK_(disc, { closed: true, w: 2.6, amp: 0.5 }, tn, 0.2);
  TXT('1', X(212), Y(386), 34, { f: 'KB', align: 'center' }, tn + 0.15, 0.15);
}

// ----- block 6: note 1, cash -----
function block6(bx, by) {
  const X = x => bx + x, Y = y => by + y;
  const tn = wt('p16', 'note');
  ribbon(X(500), Y(50), 560, 70, 'NOTE 1: CASH', 46, tn, { d: 0.5, td: 0.9 });
  box(X(30), Y(120), 940, 460, tn + 0.3, 0.5);
  const disc = ell(X(80), Y(190), 26, 26, 0, TAU, 30); FILL(disc, tn + 0.6); MRK([disc], { col: YEL, w: 10 }, tn + 0.7, 0.15); INK_(disc, { closed: true, w: 2.6, amp: 0.5 }, tn + 0.6, 0.2);
  TXT('1', X(80), Y(202), 34, { f: 'KB', align: 'center' }, tn + 0.75, 0.15);
  TXT('Cash and cash equivalents', X(520), Y(200), 40, { f: 'KB', align: 'center' }, tn + 0.9, 1.1);
  INK_(line(X(56), Y(226), X(944), Y(226)), { w: 2.4, amp: 0.9, passes: 1 }, tn + 1.8, 0.3);
  const t1 = wt('p16', 'forty');
  TXT('Bank – transaction', X(60), Y(310), 46, { f: 'PH' }, t1 - 0.3, 0.8);
  numRight('40,000', X(940), Y(310), 48, t1 + 0.4, { d: 0.6 });
  const t2 = wt('p16', 'sixty');
  TXT('Bank – 3-month deposit', X(60), Y(395), 46, { f: 'PH' }, t2 - 0.5, 1.1);
  numRight('60,000', X(940), Y(395), 48, t2 + 0.6, { d: 0.6 });
  INK_(line(X(56), Y(425), X(944), Y(425)), { w: 2.6, amp: 0.9, passes: 1 }, t2 + 1.4, 0.3);
  TXT('Total', X(60), Y(500), 46, { f: 'PH' }, t2 + 1.6, 0.4);
  numRight('100,000', X(940), Y(500), 54, t2 + 1.9, { d: 0.7 });
  MST(bez([X(700), Y(522)], [X(790), Y(530)], [X(880), Y(516)], [X(950), Y(524)]), { w: 26, col: YEL, amp: 1.2 }, t2 + 2.7, 0.3);
}

function buildPage() {
  block1(BX[0], BY[0]); block2(BX[1], BY[0]); block3(BX[2], BY[0]);
  block4(BX[0], BY[1]); block5(BX[1], BY[1]); block6(BX[2], BY[1]);
  // the poster: title, and the last stroke is a yellow loop round the matching totals
  const tp = CAMK.pull;
  TXT('AMAZING STOOLS LIMITED  ·  DAY ONE', 1680, 64, 60, { f: 'KB', align: 'center' }, tp + 0.3, 1.3);
  INK_(bez([700, 82], [1100, 92], [1500, 80], [2660, 88]), { w: 2.4, amp: 1.2, passes: 1, dash: [14, 10], alpha: 0.7 }, tp + 1.2, 0.6);
  MST(ell(BX[1] + 720, BY[1] + 538, 290, 56, -0.3, -0.3 + TAU * 1.05, 90), { w: 8, col: YELD, amp: 2.4 }, tp + 1.7, 0.7);
}

// ---------- camera ----------
const CAMK = {};
function camKeys() {
  const B = (c, r, dy = 40) => [BX[c] + 500, BY[r] + 300 + dy];
  const z = 1.32;
  const b1 = B(0, 0), b2 = B(1, 0), b3 = B(2, 0), b4 = B(0, 1), b5 = B(1, 1), b6 = B(2, 1);
  CAMK.pull = wt('p16', 'sixty') + 2.6;
  const keys = [
    [T1, BX[0] + 330, BY[0] + 120, 2.2], [wt('p1', 'June') + 0.2, BX[0] + 330, BY[0] + 150, 2.0],
    [wt('p1', 'Bank') + 1.4, b1[0] - 40, b1[1], z], [wt('p3', 'where') + 0.6, b1[0] + 20, b1[1], z * 1.04],
    [ls('p4') - 0.2, b1[0] + 20, b1[1], z * 1.04],
    [ls('p4') + 0.9, b2[0], b2[1], z], [wt('p5', 'Three') + 1.0, b2[0], b2[1], z * 1.05],
    [ls('p6') - 0.1, b2[0], b2[1], z * 1.05],
    [ls('p6') + 1.0, b3[0], b3[1] + 20, z], [wt('p9', 'balances') + 0.5, b3[0], b3[1] + 20, z * 1.06],
    [ls('p10') - 0.2, b3[0], b3[1] + 20, z * 1.06, 'whip'],
    [ls('p10') + 0.8, b4[0], b4[1] + 20, z], [wt('p12', 'equity') + 1.8, b4[0], b4[1] + 20, z * 1.05],
    [ls('p13') - 0.2, b4[0], b4[1] + 20, z * 1.05],
    [ls('p13') + 1.0, b5[0], b5[1] + 20, z], [wt('p15', 'match') + 0.8, b5[0], b5[1] + 20, z * 1.05],
    [ls('p16') - 0.1, b5[0], b5[1] + 20, z * 1.05],
    [ls('p16') + 1.0, b6[0], b6[1] + 20, z], [wt('p16', 'sixty') + 1.3, b6[0], b6[1] + 20, z * 1.05],
    [CAMK.pull + 0.6, 1680, 700, 0.58 ], [TO + 5, 1680, 700, 0.58]];
  return keys;
}
let CAM2 = [];
const toScreen = (c, x, y) => [(x - c.x) * c.z + W / 2, (y - c.y) * c.z + H / 2];
function cam(t) {
  const K = CAM2;
  let i = 0; while (i < K.length - 2 && t >= K[i + 1][0]) i++;
  const a = K[i], b = K[i + 1];
  if (t <= a[0]) return { x: a[1], y: a[2], z: a[3] };
  let u = clamp((t - a[0]) / (b[0] - a[0]));
  u = b[4] === 'whip' ? (u < 0.5 ? 16 * u ** 5 : 1 - Math.pow(-2 * u + 2, 5) / 2) : eio(u);
  const z = Math.exp(lerp(Math.log(a[3]), Math.log(b[3]), u));
  const wa = 1 / a[3], wb = 1 / b[3], k = Math.abs(wa - wb) < 1e-6 ? u : (1 / z - wa) / (wb - wa);
  const kk = Math.abs(Math.log(a[3] / b[3])) > 0.5 ? k : u;
  return { x: lerp(a[1], b[1], kk), y: lerp(a[2], b[2], kk), z };
}

// ---------- paper ----------
const GX0 = -400, GY0 = -300, GS = 1.2;
function makeGrain() {
  GRAIN = document.createElement('canvas'); GRAIN.width = Math.round(4000 * GS); GRAIN.height = Math.round(1900 * GS);
  const g = GRAIN.getContext('2d'); SEED = 9;
  for (let i = 0; i < 120000; i++) { g.fillStyle = `rgba(90,80,60,${rr(0.015, 0.05)})`; g.fillRect(rr(0, GRAIN.width), rr(0, GRAIN.height), rr(0.8, 2.6), rr(0.8, 2.6)); }
}
function paper(c) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = PAPER; ctx.fillRect(0, 0, W, H);
  ctx.setTransform(c.z, 0, 0, c.z, W / 2 - c.x * c.z, H / 2 - c.y * c.z);
  ctx.drawImage(GRAIN, GX0, GY0, GRAIN.width / GS, GRAIN.height / GS);
  const x0 = c.x - W / 2 / c.z, x1 = c.x + W / 2 / c.z, y0 = c.y - H / 2 / c.z, y1 = c.y + H / 2 / c.z;
  ctx.fillStyle = DOT; const st = 26;
  for (let y = Math.floor((y0 - 13) / st) * st + 13; y < y1 + st; y += st) for (let x = Math.floor((x0 - 13) / st) * st + 13; x < x1 + st; x += st) { ctx.beginPath(); ctx.arc(x, y, 1.3, 0, TAU); ctx.fill(); }
}

// ---------- subtitles: a paper slip with washi tape (screen space), English only ----------
let CUES = [];
function mkCues() {
  const P = []; TL.lines.forEach(l => l.pieces.forEach(p => P.push(p)));
  CUES = P.map((p, i) => { const nx = P[i + 1]; let c1 = Math.max(p.t1 + 0.5, p.t0 - 0.05 + 1.8); if (nx && nx.t0 - 0.05 < c1) c1 = Math.max(p.t1 + 0.1, nx.t0 - 0.05); return { c0: p.t0 - 0.05, c1, en: p.disp }; });
}
function subtitles(t) {
  if (NOSUB) return;
  const L = CUES.find(l => t >= l.c0 && t < l.c1); if (!L) return;
  const a = clamp(Math.min((t - L.c0) / 0.2, (L.c1 - t) / 0.2)), rise = (1 - eo(clamp((t - L.c0) / 0.3))) * 6;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = a;
  ctx.font = '40px PH'; const we = ctx.measureText(L.en).width;
  const cw = we + 90, ch = 76, x0 = W / 2 - cw / 2, y0 = H - 30 - ch + rise;
  ctx.fillStyle = 'rgba(80,80,92,0.10)'; ctx.fill(pathOf(rrect(x0 + 4, y0 + 5, cw, ch, 10)));
  ctx.fillStyle = PAPER; ctx.globalAlpha = a * 0.96; ctx.fill(pathOf(rrect(x0, y0, cw, ch, 10)));
  ctx.globalAlpha = a; ctx.save(); ctx.translate(x0 + 30, y0 + 2); ctx.rotate(-0.16); ctx.globalCompositeOperation = 'multiply';
  ctx.fillStyle = rgba(PL.shd, 0.22); ctx.fillRect(-34, -11, 68, 22); ctx.restore();
  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = INK; ctx.font = '40px PH'; ctx.fillText(L.en, W / 2, y0 + 51);
  ctx.restore();
}
window.TEXTS = t => {
  t += FROM; const c = cam(t), out = [];
  PAGE_TEXTS.forEach(({ T, t0 }, i) => {
    if (t < t0) return;
    const x0 = T.x + T.chars[0].ox, x1 = x0 + T.tot, y0 = T.y - T.size * 0.85, y1 = T.y + T.size * 0.3;
    const [a0, b0] = toScreen(c, x0, y0), [a1, b1] = toScreen(c, x1, y1);
    out.push({ id: 'p' + i, text: T.s, x0: a0, y0: b0, x1: a1, y1: b1, pass: true });
  });
  return out;
};

function renderFilm(t) {
  const f = Math.round(t * FPS); BOIL = Math.floor(f / 2) % 3;
  const c = cam(t);
  paper(c);
  for (const e of EL) { if (t < e.t0) continue; SEED = e.seed; e.draw(clamp((t - e.t0) / e.d)); }
  coverWipe(t);
  subtitles(t);
}
function coverWipe(t) {
  const a = window.END - 1.9;
  for (const [c, a0] of [['#E8B43A', 0], ['#E4613F', 0.25], [PAPER, 0.5]]) { const k = eio(clamp((t - (a + a0)) / 1.1)); if (k > 0) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = c; ctx.fillRect(0, H * (1 - k), W, H * k + 2); } }
}

async function boot() {
  document.documentElement.style.background = document.body.style.background = PAPER;
  GLY = await (await fetch('glyphs.json')).json();
  TL = await (await fetch('timeline.json')).json();
  await Promise.all(['KB', 'PH'].map(f => document.fonts.load(`40px ${f}`, 'Ag$')));
  T1 = TL.acts['1'][1] + 1.5; const END = TL.acts['3'][0] - 2.2;
  FROM = +(QS.get('from') || T1); TO = +(QS.get('to') || END);
  window.DUR = TO - FROM;
  CAM2 = camKeys();
  makeGrain(); mkCues(); buildPage();
  window.EV = EL.filter(e => e.kind !== 'fill').map(e => { const c = cam(e.t0 + e.d / 2), x = toScreen(c, e.wx, 0)[0]; return { t: +e.t0.toFixed(4), type: e.kind, d: +e.d.toFixed(4), pan: +clamp((x / W) * 2 - 1, -1, 1).toFixed(3) }; });
  window.render = t => renderFilm(t + FROM);
  window.CAMAT = cam; window.T1 = T1; window.END = END;
  window.render(0);
  window.READY = true;
}
boot();
