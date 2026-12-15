// July (Episode 2), scene 14C (Sketchnote): the July 2026 financial statements with line items (income statement, balance sheet, cash flow statement, changes in equity) and the checks.
// Film time = scene time (timeline.json). Rendered by core/render/video.mjs with window.render(t).
let TL = null, GRAIN = null;
const QS = new URLSearchParams(location.search), NOSUB = !!QS.get('nosub');
const norm = s => s.toLowerCase().replace(/[^a-z0-9$]/g, '');
function wt(id, key, n = 0) {
  const L = TL.lines.find(l => l.id === id); let k = 0;
  for (const [w, a] of L.words) if (norm(w).startsWith(norm(key))) { if (k++ === n) return a; }
  throw new Error('no word ' + key + ' in ' + id);
}
const ls = id => TL.lines.find(l => l.id === id).t0;
let FROM = 0, TO = 0;
const BX = [100, 1180, 2260], BY = [90, 1400];
function numRight(s, x, y, size, t, o = {}) { return TXT(s, x, y, size, { f: 'KB', align: 'right', ...o }, t, o.d); }
const cardTitle = (X, Y, label, t, w = 600) => ribbon(X(500), Y(50), w, 70, label, 46, t, { d: 0.5, td: 0.9 });

const tickAt = (x, y, t0) => INK_([[x, y], [x + 10, y + 12], [x + 30, y - 16]], { w: 4, amp: 0.6, passes: 1 }, t0, 0.2);

const doc = (x, y, t0) => INK_([[x, y], [x + 16, y], [x + 24, y + 8], [x + 24, y + 30], [x, y + 30], [x, y]], { w: 2, amp: 0.4, passes: 1 }, t0, 0.3);
function arr(x0, y0, x1, y1, t0, bend = 0, d = 0.8) {
  const mx = (x0 + x1) / 2, my = (y0 + y1) / 2 - bend;
  MST(bez([x0, y0], [mx, my], [mx, my], [x1, y1]), { w: 9, col: YELD, amp: 1.2 }, t0, d);
  const a = Math.atan2(y1 - my, x1 - mx), h = 26;
  INK_([[x1 - h * Math.cos(a - 0.45), y1 - h * Math.sin(a - 0.45)], [x1, y1], [x1 - h * Math.cos(a + 0.45), y1 - h * Math.sin(a + 0.45)]], { w: 4, amp: 0.5, passes: 1 }, t0 + d, 0.2);
}
const ROW = (X, Y, label, v, y, tl, tv, o = {}) => { TXT(label, X(o.ind ?? 90), Y(y), o.size ?? 34, { f: o.bold ? 'KB' : 'PH', col: o.col }, tl, 0.35); if (v) numRight(v, X(o.vx ?? 900), Y(y), o.size ?? 34, tv ?? tl + 0.2, { d: 0.3, col: o.vcol }); };
const NOTE = (X, Y, s, y, t0, x = 130) => TXT(s, X(x), Y(y), 24, { f: 'PH', col: INK2 }, t0, 0.5);

const SIDE = (X, Y, s, y, t0, x = 560) => TXT(s, X(x), Y(y), 24, { f: 'PH', col: INK2 }, t0, 0.5);
const HR = (X, Y, y, t0, x0 = 600) => INK_(line(X(x0), Y(y), X(944), Y(y)), { w: 2.4, amp: 0.9, passes: 1 }, t0, 0.3);
const HEAD = 'Amazing Stools Limited';

// ----- T: the title page -----
function blockT(bx, by) {
  const X = x => bx + x, Y = y => by + y;
  box(X(30), Y(120), 940, 860, 0.3, 0.6);
  TXT('AMAZING STOOLS LIMITED', X(500), Y(270), 54, { f: 'KB', align: 'center' }, 0.6, 1.0);
  TXT('Financial statements', X(500), Y(360), 46, { f: 'PH', align: 'center' }, wt('t1', 'financial') - 0.2, 0.8);
  TXT('for the month ended 31 July 2026', X(500), Y(420), 36, { f: 'PH', align: 'center', col: INK2 }, wt('t1', 'financial') + 0.6, 1.0);
  MST(bez([X(240), Y(436)], [X(400), Y(442)], [X(600), Y(432)], [X(770), Y(440)]), { w: 18, col: YEL, amp: 1.2 }, wt('t1', 'twenty') + 0.4, 0.5);
  ['1  Income statement', '2  Balance sheet', '3  Cash flow statement', '4  Changes in equity'].forEach((s, i) => TXT(s, X(260), Y(540 + i * 64), 38, { f: 'PH' }, wt('t1', 'Four') + i * 0.25, 0.5));
  TXT('Notes: next month', X(500), Y(860), 30, { f: 'PH', align: 'center', col: INK2 }, wt('t1', 'notes') - 0.1, 0.8);
}

// ----- A: income statement -----
function blockA(bx, by) {
  const X = x => bx + x, Y = y => by + y;
  const tn = ls('i1');
  cardTitle(X, Y, 'INCOME STATEMENT', tn - 0.3, 640);
  box(X(30), Y(120), 940, 760, tn - 0.1, 0.5);
  TXT(HEAD + ', month ended 31 July 2026', X(500), Y(180), 30, { f: 'PH', align: 'center', col: INK2 }, tn + 0.2, 0.8);
  TXT('$', X(900), Y(240), 30, { f: 'KB', align: 'right' }, tn + 0.5, 0.3);
  const tI = wt('i1', 'Interest'), tX = wt('i1', 'expenses');
  ROW(X, Y, 'Interest income', '200', 300, tI, tI + 0.4, { ind: 70 });
  [['Employee costs', '(710)'], ['Premises', '(240)'], ['Workshop', '(20)'], ['Depreciation', '(167)'], ['Finance costs', '(28)']].forEach(([a, v], i) => ROW(X, Y, a, v, 370 + i * 54, tX - 0.2 + i * 0.2, tX + i * 0.2, { ind: 70 }));
  HR(X, Y, 650, wt('i1', 'loss') - 0.3, 56);
  TXT('Loss for the month', X(70), Y(720), 42, { f: 'KB' }, wt('i1', 'loss') - 0.1, 0.5);
  numRight('(965)', X(900), Y(720), 44, wt('i1', 'nine') - 0.1, { d: 0.5 });
  MST(ell(X(840), Y(706), 100, 34, -0.2, -0.2 + TAU * 1.05, 60), { w: 6, col: YELD, amp: 1.6 }, wt('i1', 'nine') + 0.7, 0.5);
  tickAt(X(930), Y(690), wt('k1', 'loss') + 0.2);
}

// ----- B: balance sheet -----
function blockB(bx, by) {
  const X = x => bx + x, Y = y => by + y;
  const tb = ls('b1');
  cardTitle(X, Y, 'BALANCE SHEET', tb - 0.3, 600);
  box(X(30), Y(120), 940, 1160, tb - 0.1, 0.5);
  TXT(HEAD + ', at 31 July 2026', X(500), Y(180), 30, { f: 'PH', align: 'center', col: INK2 }, tb + 0.3, 0.8);
  TXT('$', X(900), Y(236), 30, { f: 'KB', align: 'right' }, tb + 0.6, 0.3);
  const tCur = wt('b1', 'Current'), tNon = wt('b1', 'Non');
  ROW(X, Y, 'Current assets', null, 280, tCur - 0.2, null, { bold: true, ind: 70 }); SIDE(X, Y, 'within 12 months', 280, tCur + 0.3, 420);
  const tC = wt('b2', 'Cash');
  ROW(X, Y, 'Cash', '99,122', 324, tC); ROW(X, Y, 'GST receivable', '1,050', 368, wt('b2', 'GST')); ROW(X, Y, 'Inventories', '90', 412, wt('b2', 'inventories'));
  HR(X, Y, 432, wt('b2', 'inventories') + 0.4); ROW(X, Y, '', '100,262', 470, wt('b2', 'inventories') + 0.6, wt('b2', 'inventories') + 0.7);
  ROW(X, Y, 'Non-current assets', null, 530, tNon - 0.2, null, { bold: true, ind: 70 }); SIDE(X, Y, 'longer', 530, tNon + 0.3, 470);
  ROW(X, Y, 'Machine', '9,833', 574, wt('b2', 'machine')); NOTE(X, Y, '10,000 less depreciation 167', 602, wt('b2', 'machine') + 0.4, 110);
  HR(X, Y, 624, wt('b2', 'Total') - 0.3);
  ROW(X, Y, 'Total assets', '110,095', 664, wt('b2', 'Total'), wt('b2', 'ninety') - 0.2, { bold: true, ind: 70 });
  ROW(X, Y, 'Current liabilities', null, 730, wt('b3', 'Super') - 0.3, null, { bold: true, ind: 70 });
  ROW(X, Y, 'Super payable', '60', 774, wt('b3', 'Super'), wt('b3', 'Super') + 0.6);
  ROW(X, Y, 'Non-current liabilities', null, 834, wt('b3', 'bank') - 0.3, null, { bold: true, ind: 70 });
  ROW(X, Y, 'Bank loan', '11,000', 878, wt('b3', 'bank'), wt('b3', 'bank') + 0.6);
  HR(X, Y, 898, wt('b3', 'Total') - 0.3);
  ROW(X, Y, 'Total liabilities', '11,060', 936, wt('b3', 'Total'), wt('b3', 'sixty') - 0.2, { bold: true, ind: 70 });
  HR(X, Y, 958, wt('b4', 'net') - 0.3, 56);
  TXT('Net assets', X(70), Y(1004), 42, { f: 'KB' }, wt('b4', 'net') - 0.1, 0.5); SIDE(X, Y, 'assets less liabilities', 1004, wt('b4', 'net') + 0.4, 330);
  numRight('99,035', X(900), Y(1004), 44, wt('b4', 'Ninety') - 0.1, { d: 0.5 });
  MST(ell(X(820), Y(990), 120, 34, -0.2, -0.2 + TAU * 1.05, 60), { w: 6, col: YELD, amp: 1.6 }, wt('b4', 'Ninety') + 0.6, 0.5);
  ROW(X, Y, 'Equity', null, 1066, wt('b4', 'equal') - 0.4, null, { bold: true, ind: 70 });
  ROW(X, Y, 'Share capital', '100,000', 1108, wt('b4', 'equal') - 0.2); ROW(X, Y, 'Accumulated losses', '(965)', 1150, wt('b4', 'equal'));
  HR(X, Y, 1170, wt('b4', 'equal') + 0.3);
  ROW(X, Y, 'Total equity', '99,035', 1214, wt('b4', 'equal') + 0.4, wt('b4', 'equal') + 0.6, { bold: true, ind: 70 });
  SIDE(X, Y, '= net assets', 1214, wt('b4', 'equal') + 0.9, 380);
  tickAt(X(930), Y(1196), wt('k1', 'Equity') + 0.2);
  tickAt(X(930), Y(308), wt('k1', 'Closing') + 0.2);
}

// ----- C: cash flow statement -----
function blockC(bx, by) {
  const X = x => bx + x, Y = y => by + y;
  const tf = ls('f1');
  cardTitle(X, Y, 'CASH FLOW STATEMENT', tf - 0.3, 700);
  box(X(30), Y(120), 940, 1000, tf - 0.1, 0.5);
  TXT(HEAD + ', month ended 31 July 2026', X(500), Y(180), 30, { f: 'PH', align: 'center', col: INK2 }, tf + 0.3, 0.8);
  TXT('$', X(900), Y(236), 30, { f: 'KB', align: 'right' }, tf + 0.6, 0.3);
  const tO = wt('f2', 'Operating'), tIv = wt('f3', 'Investing'), tF = wt('f4', 'Financing');
  ROW(X, Y, 'Operating', null, 284, tO - 0.1, null, { bold: true, ind: 70 }); SIDE(X, Y, 'running the business', 284, tO + 0.4, 330);
  ROW(X, Y, 'Paid to employees', '(500)', 328, wt('f2', 'George'), wt('f2', 'George') + 0.3);
  ROW(X, Y, 'Paid to suppliers, incl. GST', '(550)', 372, wt('f2', 'suppliers'), wt('f2', 'suppliers') + 0.3);
  HR(X, Y, 392, wt('f2', 'Minus') - 0.2); ROW(X, Y, '', '(1,050)', 430, wt('f2', 'Minus'), wt('f2', 'fifty') - 0.2);
  ROW(X, Y, 'Investing', null, 498, tIv - 0.1, null, { bold: true, ind: 70 }); SIDE(X, Y, 'long-term assets, investment returns', 498, tIv + 0.4, 300);
  ROW(X, Y, 'Interest received (deposit)', '200', 542, wt('f3', 'deposit'), wt('f3', 'plus') + 0.2);
  ROW(X, Y, 'Financing', null, 610, tF - 0.1, null, { bold: true, ind: 70 }); SIDE(X, Y, 'loans, shares, loan interest', 610, tF + 0.4, 330);
  ROW(X, Y, 'Interest paid (loan)', '(28)', 654, wt('f4', 'minus') - 0.4, wt('f4', 'twenty') - 0.1);
  HR(X, Y, 680, ls('f5') - 0.3, 56);
  ROW(X, Y, 'Net decrease in cash', '(878)', 724, wt('f5', 'fell') - 0.2, wt('f5', 'eight') - 0.1, { bold: true, ind: 70 });
  ROW(X, Y, 'Cash at 1 July', '100,000', 774, wt('f5', 'From'), wt('f5', 'From') + 0.5, { ind: 70 });
  HR(X, Y, 796, wt('f5', 'ninety') - 0.3);
  ROW(X, Y, 'Cash at 31 July', '99,122', 840, wt('f5', 'ninety') - 0.2, wt('f5', 'ninety') + 0.2, { bold: true, ind: 70, size: 38 });
  MST(ell(X(820), Y(826), 120, 34, -0.2, -0.2 + TAU * 1.05, 60), { w: 6, col: YELD, amp: 1.6 }, wt('f5', 'ninety') + 1.2, 0.5);
  INK_(line(X(56), Y(890), X(944), Y(890)), { w: 1.6, amp: 0.8, passes: 1 }, wt('f5', 'machine') - 0.3, 0.3);
  TXT('Non-cash: machine and GST, 11,000,', X(70), Y(940), 28, { f: 'PH', col: INK2 }, wt('f5', 'machine'), 0.8);
  TXT('paid by the bank loan straight to the seller', X(70), Y(980), 28, { f: 'PH', col: INK2 }, wt('f5', 'machine') + 0.6, 0.8);
  tickAt(X(930), Y(824), wt('k1', 'Closing') + 0.4);
}

// ----- D: statement of changes in equity -----
function blockD(bx, by) {
  const X = x => bx + x, Y = y => by + y;
  const te = ls('e1');
  cardTitle(X, Y, 'CHANGES IN EQUITY', te - 0.3, 640);
  box(X(30), Y(120), 940, 520, te - 0.1, 0.5);
  TXT(HEAD + ', month ended 31 July 2026', X(500), Y(180), 30, { f: 'PH', align: 'center', col: INK2 }, te + 0.3, 0.8);
  const tS = wt('e1', 'Share'), tA = wt('e1', 'Accumulated'), tT = wt('e1', 'Total');
  TXT('Share', X(560), Y(246), 28, { f: 'KB', align: 'right' }, tS - 0.2, 0.3); TXT('capital', X(560), Y(278), 28, { f: 'KB', align: 'right' }, tS - 0.1, 0.3);
  TXT('Accum.', X(740), Y(246), 28, { f: 'KB', align: 'right' }, tA - 0.2, 0.3); TXT('losses', X(740), Y(278), 28, { f: 'KB', align: 'right' }, tA - 0.1, 0.3);
  TXT('Total', X(920), Y(278), 28, { f: 'KB', align: 'right' }, tT - 0.2, 0.3);
  HR(X, Y, 296, tS, 56);
  const rows = [['At 1 July', ['100,000', '-', '100,000'], tS], ['Loss for the month', ['-', '(965)', '(965)'], tA]];
  rows.forEach(([a, vs, t0], i) => { const y = 350 + i * 60; TXT(a, X(70), Y(y), 32, { f: 'PH' }, t0, 0.4); vs.forEach((v, k) => numRight(v, X([560, 740, 920][k]), Y(y), 32, t0 + 0.3 + k * 0.2, { d: 0.3 })); });
  HR(X, Y, 432, tT - 0.3, 56);
  TXT('At 31 July', X(70), Y(486), 36, { f: 'KB' }, tT, 0.4);
  ['100,000', '(965)', '99,035'].forEach((v, k) => numRight(v, X([560, 740, 920][k]), Y(486), 36, tT + 0.3 + k * 0.3, { d: 0.4 }));
  MST(ell(X(850), Y(472), 100, 32, -0.2, -0.2 + TAU * 1.05, 60), { w: 6, col: YELD, amp: 1.6 }, wt('e1', 'ninety') + 0.6, 0.5);
  TXT('= balance sheet total equity', X(500), Y(580), 30, { f: 'PH', align: 'center', col: INK2 }, wt('k1', 'Equity'), 0.8);
}

// ----- E: the checks -----
function blockE(bx, by) {
  const X = x => bx + x, Y = y => by + y;
  const tk = ls('k1');
  cardTitle(X, Y, 'THE CHECKS', tk - 0.3, 520);
  box(X(30), Y(120), 940, 700, tk - 0.1, 0.5);
  [['loss (965) flows into equity', 'loss'], ['equity 99,035 = balance sheet', 'Equity'], ['cash 99,122 = balance sheet = bank', 'Closing'], ['trial balance: debits = credits', 'trial']].forEach(([s, w], i) => {
    const y = 240 + i * 90, t0 = wt('k1', w);
    TXT(s, X(130), Y(y), 36, { f: 'PH' }, t0, 0.6); tickAt(X(70), Y(y - 18), t0 + 0.5);
  });
  HR(X, Y, 610, wt('n1', 'balanced') - 0.3, 56);
  TXT('ALL BALANCED', X(500), Y(690), 60, { f: 'KB', align: 'center' }, wt('n1', 'balanced') - 0.1, 0.6);
  MST(bez([X(260), Y(706)], [X(420), Y(712)], [X(600), Y(702)], [X(740), Y(708)]), { w: 24, col: YEL, amp: 1.2 }, wt('n1', 'balanced') + 0.5, 0.4);
  TXT('July closed. Ready for August.', X(500), Y(770), 34, { f: 'PH', align: 'center', col: INK2 }, wt('n1', 'closed'), 1.0);
}

function buildPage() {
  blockT(BX[0], BY[0]); blockA(BX[1], BY[0]); blockB(BX[2], BY[0]);
  blockC(BX[0], BY[1]); blockD(BX[1], BY[1]); blockE(BX[2], BY[1]);
}

// ---------- camera ----------
function camKeys() {
  const z = 0.92, zb = 0.88, end = TO + 5;
  const T = [BX[0] + 500, BY[0] + 520], A = [BX[1] + 500, BY[0] + 480], B1 = [BX[2] + 500, BY[0] + 520], B2 = [BX[2] + 500, BY[0] + 800];
  const C1 = [BX[0] + 500, BY[1] + 480], C2 = [BX[0] + 500, BY[1] + 640], D = [BX[1] + 500, BY[1] + 360], E = [BX[2] + 500, BY[1] + 440];
  const all = [BX[1] + 500, (BY[0] + BY[1] + 1180) / 2], zall = 0.41;
  return [
    [0, T[0], T[1], z], [ls('i1') - 0.8, T[0], T[1], z], [ls('i1') - 0.1, A[0], A[1], z, 'whip'], [ls('b1') - 0.8, A[0], A[1], z],
    [ls('b1') - 0.1, B1[0], B1[1], zb, 'whip'], [ls('b3') - 0.6, B1[0], B1[1] + 40, zb], [ls('b3') + 0.6, B2[0], B2[1], zb], [ls('f1') - 0.8, B2[0], B2[1], zb],
    [ls('f1') - 0.1, C1[0], C1[1], zb, 'whip'], [ls('f5') - 0.4, C1[0], C1[1], zb], [ls('f5') + 0.8, C2[0], C2[1], zb], [ls('e1') - 0.8, C2[0], C2[1], zb],
    [ls('e1') - 0.1, D[0], D[1], z, 'whip'], [ls('k1') - 0.8, D[0], D[1], z],
    [ls('k1') - 0.1, E[0], E[1], z, 'whip'], [ls('n1') + 0.3, E[0], E[1], z], [ls('n1') + 2.6, all[0], all[1], zall], [TO - 0.2, all[0], all[1], zall], [end, all[0], all[1], zall]];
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
const GX0 = -1400, GY0 = -900, GS = 0.8;
function makeGrain() {
  GRAIN = document.createElement('canvas'); GRAIN.width = Math.round(6200 * GS); GRAIN.height = Math.round(4400 * GS);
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

// ---------- subtitles ----------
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
  subtitles(t);
}

async function boot() {
  document.documentElement.style.background = document.body.style.background = PAPER;
  GLY = await (await fetch('glyphs.json')).json();
  TL = await (await fetch('timeline.json')).json();
  await Promise.all(['KB', 'PH'].map(f => document.fonts.load(`40px ${f}`, 'Ag$')));
  FROM = +(QS.get('from') || 0); TO = +(QS.get('to') || TL.end);
  window.DUR = TO - FROM;
  CAM2 = camKeys();
  makeGrain(); mkCues(); buildPage();
  window.EV = EL.filter(e => e.kind !== 'fill').map(e => { const c = cam(e.t0 + e.d / 2), x = toScreen(c, e.wx, 0)[0]; return { t: +e.t0.toFixed(4), type: e.kind, d: +e.d.toFixed(4), pan: +clamp((x / W) * 2 - 1, -1, 1).toFixed(3) }; });
  window.render = t => renderFilm(t + FROM);
  window.CAMAT = cam;
  window.render(0);
  window.READY = true;
}
boot();
