// Day Two, scene 3B (Sketchnote): the training invoice recorded. Blocks: invoice -> journal (new accounts) -> income statement -> equity -> balance sheet.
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
const BX = [100, 1180, 2260], BY = [90, 740];
function numRight(s, x, y, size, t, o = {}) { return TXT(s, x, y, size, { f: 'KB', align: 'right', ...o }, t, o.d); }
const cardTitle = (X, Y, label, t, w = 600) => ribbon(X(500), Y(50), w, 70, label, 46, t, { d: 0.5, td: 0.9 });

// ----- A: the invoice -----
function blockA(bx, by) {
  const X = x => bx + x, Y = y => by + y;
  const t0 = wt('i1', 'invoice') - 0.3;
  cardTitle(X, Y, 'INVOICE', t0 + 0.2, 480);
  box(X(30), Y(120), 940, 560, t0, 0.5);
  TXT('STOOL ACADEMY', X(70), Y(188), 50, { f: 'KB' }, t0 + 0.4, 1.0);
  TXT('Invoice no. 001', X(930), Y(182), 34, { f: 'PH', align: 'right', col: INK2 }, t0 + 1.2, 0.5);
  INK_(line(X(56), Y(212), X(944), Y(212)), { w: 2.4, amp: 0.9, passes: 1 }, t0 + 1.4, 0.3);
  TXT('To: Amazing Stools Limited', X(70), Y(262), 38, { f: 'PH', col: INK2 }, t0 + 1.7, 1.0);
  const t1 = wt('i1', 'One');
  TXT('Training:', X(70), Y(352), 46, { f: 'PH' }, t1 - 0.4, 0.5);
  TXT('operating the machine', X(70), Y(398), 34, { f: 'PH', col: INK2 }, t1 - 0.2, 0.9);
  numRight('$150', X(930), Y(364), 50, t1 + 0.3, { d: 0.6 });
  const t2 = wt('i1', 'plus');
  TXT('GST 10%', X(70), Y(468), 46, { f: 'PH' }, t2, 0.5);
  numRight('$15', X(930), Y(468), 50, wt('i1', 'GST', 0) + 0.2, { d: 0.5 });
  const t3 = wt('i1', 'one', 1);
  INK_(line(X(56), Y(498), X(944), Y(498)), { w: 2.6, amp: 0.9, passes: 1 }, t3 - 0.3, 0.4);
  TXT('Total due', X(70), Y(570), 50, { f: 'KB' }, t3, 0.6);
  numRight('$165', X(930), Y(570), 56, t3 + 0.5, { d: 0.6 });
  MST(bez([X(700), Y(594)], [X(790), Y(602)], [X(880), Y(588)], [X(950), Y(598)]), { w: 26, col: YEL, amp: 1.2 }, t3 + 1.4, 0.3);
  const tg = wt('i1', 'GST', 1);
  TXT('10% tax, claimed back', X(540), Y(630), 34, { f: 'PH', col: INK2 }, tg, 1.6);
}

// ----- B: new accounts and the journal entry -----
function blockB(bx, by) {
  const X = x => bx + x, Y = y => by + y;
  const tn = ls('c1');
  cardTitle(X, Y, 'THE ENTRY', tn, 560);
  box(X(30), Y(120), 940, 640, tn + 0.2, 0.5);
  TXT('NEW ACCOUNTS', X(60), Y(176), 36, { f: 'KB' }, wt('c1', 'new'), 0.7);
  [['6020 Training expense', 'EXPENSE', wt('c1', 'Training'), 0, 232], ['1300 GST receivable', 'ASSET', wt('c1', 'GST'), 1, 292]].forEach(([nm, ty, tt, eq, y]) => {
    TXT(nm, X(70), Y(y), 40, { f: 'PH' }, tt, 0.9);
    const chip = rrect(X(660), Y(y - 40), 200, 54, 14); FILL(chip, tt + 0.7); MRK([chip], { col: eq ? GRY2 : GRY2, w: 12 }, tt + 0.8, 0.25); INK_(chip, { closed: true, w: 2.4, amp: 0.7, passes: 1 }, tt + 0.7, 0.25);
    TXT(ty, X(760), Y(y - 4), 28, { f: 'KB', align: 'center' }, tt + 0.9, 0.35);
    TXT('NEW', X(900), Y(y - 6), 28, { f: 'KB', col: INK2 }, tt + 1.1, 0.25);
    MST(ell(X(922), Y(y - 14), 40, 22, -0.1, -0.1 + TAU * 1.05, 40), { w: 5, col: YELD, amp: 1.5 }, tt + 1.3, 0.3);
  });
  INK_(line(X(56), Y(332), X(944), Y(332)), { w: 2.4, amp: 0.9, passes: 1 }, tn + 3.0, 0.3);
  const tj = wt('j1', 'journal') - 0.2;
  TXT('JOURNAL ENTRY', X(60), Y(388), 36, { f: 'KB' }, tj, 0.8);
  TXT('day 2', X(940), Y(388), 34, { f: 'PH', align: 'right', col: INK2 }, tj + 0.9, 0.3);
  TXT('DEBIT', X(280), Y(446), 40, { f: 'KB', align: 'center' }, tj + 0.7, 0.5);
  TXT('CREDIT', X(750), Y(446), 40, { f: 'KB', align: 'center' }, tj + 1.0, 0.5);
  INK_(line(X(56), Y(466), X(944), Y(466)), { w: 2.4, amp: 0.9, passes: 1 }, tj + 1.1, 0.3);
  INK_(line(X(520), Y(410), X(520), Y(740)), { w: 2.6, amp: 0.8, passes: 1 }, tj + 1.2, 0.4);
  const t1 = wt('j1', 'Training', 0);
  TXT('6020 Training', X(60), Y(530), 38, { f: 'PH' }, t1, 0.8);
  numRight('150', X(490), Y(530), 46, wt('j1', 'one'), { d: 0.5 });
  const t2 = wt('j1', 'GST');
  TXT('1300 GST receivable', X(60), Y(596), 36, { f: 'PH' }, t2, 0.9);
  numRight('15', X(490), Y(596), 46, wt('j1', 'fifteen'), { d: 0.4 });
  const t3 = wt('j1', 'transaction');
  TXT('1010 Bank', X(556), Y(662), 38, { f: 'PH' }, t3, 0.6);
  numRight('165', X(940), Y(662), 46, wt('j1', 'sixty'), { d: 0.5 });
  const te = wt('j1', 'Debits');
  INK_(line(X(56), Y(690), X(944), Y(690)), { w: 2.6, amp: 0.9, passes: 1 }, te - 0.3, 0.4);
  numRight('165', X(490), Y(738), 46, te + 0.2, { d: 0.5 });
  numRight('165', X(940), Y(738), 46, wt('j1', 'Credits') + 0.2, { d: 0.5 });
  TXT('=', X(520), Y(736), 56, { f: 'KB', align: 'center' }, wt('j1', 'balances') - 0.3, 0.3);
  MST(ell(X(520), Y(722), 36, 30, 0, TAU * 1.05, 40), { w: 6, col: YELD, amp: 1.5 }, wt('j1', 'balances'), 0.45);
  sparks(X(900), Y(770), 22, 40, [-1.2, -0.7, -0.2], wt('j1', 'balances') + 0.4);
  // the invoice lines are translated to the entry (block A, to the left)
  [[BY[0] + 364, Y(520), 'Training', t1 + 0.1], [BY[0] + 468, Y(586), 'GST', t2 + 0.1], [BY[0] + 570, Y(652), 'Total', t3 + 0.1]].forEach(([ya, yb, , tt], i) => {
    const a = bez([BX[0] + 960, ya - 14], [BX[0] + 1030, ya - 14], [bx + 20, yb - 20], [bx + 54, yb - 12]);
    MST(a, { w: 16, col: YEL, amp: 1 }, tt, 0.5); inkArrow(a, { w: 3, amp: 1, head: 16 }, tt, 0.5);
  });
}

// ----- C: the income statement -----
function blockC(bx, by) {
  const X = x => bx + x, Y = y => by + y;
  const ti = wt('s1', 'income') - 0.2;
  cardTitle(X, Y, 'INCOME STATEMENT', wt('s1', 'income'), 700);
  box(X(30), Y(120), 940, 600, ti, 0.5);
  TXT('Amazing Stools Limited', X(500), Y(186), 44, { f: 'KB', align: 'center' }, ti + 0.5, 1.0);
  TXT('for day 2', X(500), Y(232), 36, { f: 'PH', align: 'center', col: INK2 }, ti + 1.3, 0.5);
  INK_(line(X(56), Y(256), X(944), Y(256)), { w: 2.4, amp: 0.9, passes: 1 }, ti + 1.6, 0.3);
  const tt = wt('s1', 'training', 0);
  const tw = wt('s1', 'Wages');
  TXT('Wages', X(70), Y(330), 46, { f: 'PH' }, tw, 0.5);
  numRight('500', X(930), Y(330), 48, tw + 0.3, { d: 0.5 });
  TXT('Superannuation', X(70), Y(402), 46, { f: 'PH' }, wt('s1', 'super'), 0.9);
  numRight('60', X(930), Y(402), 48, wt('s1', 'super') + 0.3, { d: 0.4 });
  TXT('Training', X(70), Y(474), 46, { f: 'KB' }, tt, 0.7);
  numRight('150', X(930), Y(474), 48, wt('s1', 'training', 1) + 0.3, { d: 0.5 });
  MST(bez([X(60), Y(498)], [X(200), Y(506)], [X(340), Y(494)], [X(440), Y(502)]), { w: 24, col: YEL, amp: 1.2 }, tt + 0.6, 0.35);
  TXT('NEW', X(480), Y(470), 28, { f: 'KB', col: INK2 }, tt + 0.9, 0.25);
  const tl = wt('s1', 'Total');
  INK_(line(X(56), Y(520), X(944), Y(520)), { w: 2.6, amp: 0.9, passes: 1 }, tl - 0.4, 0.4);
  TXT('Total expenses', X(70), Y(584), 46, { f: 'KB' }, tl, 0.8);
  numRight('710', X(930), Y(584), 50, tl + 0.6, { d: 0.6 });
  const tx = wt('s1', 'loss');
  TXT('Loss for the year', X(70), Y(670), 50, { f: 'KB' }, tx, 0.9);
  numRight('(710)', X(930), Y(670), 56, tx + 0.7, { d: 0.7 });
  MST(bez([X(560), Y(694)], [X(680), Y(704)], [X(820), Y(688)], [X(950), Y(700)]), { w: 28, col: YEL, amp: 1.2 }, tx + 1.5, 0.35);
}

// ----- D: equity -----
function blockD(bx, by) {
  const X = x => bx + x, Y = y => by + y;
  const te = ls('e1');
  cardTitle(X, Y, 'EQUITY', te, 420);
  box(X(30), Y(120), 940, 520, te + 0.1, 0.5);
  const tp = wt('e1', 'reduces');
  TXT('3100 Profit for the year', X(70), Y(400), 42, { f: 'PH' }, tp + 0.2, 1.0);
  numRight('(710)', X(930), Y(400), 50, tp + 1.0, { d: 0.6 });
  const ts = wt('e1', 'hundred');
  TXT('3000 Share capital', X(70), Y(300), 42, { f: 'PH' }, ts, 0.9);
  numRight('100,000', X(930), Y(300), 50, ts + 0.5, { d: 0.7 });
  const tl = wt('e1', 'leaves');
  INK_(line(X(56), Y(440), X(944), Y(440)), { w: 2.6, amp: 0.9, passes: 1 }, tl - 0.6, 0.4);
  TXT('Total equity', X(70), Y(520), 46, { f: 'KB' }, tl - 0.2, 0.8);
  numRight('99,290', X(930), Y(520), 54, tl + 0.5, { d: 0.7 });
  MST(bez([X(560), Y(544)], [X(680), Y(552)], [X(820), Y(536)], [X(950), Y(548)]), { w: 28, col: YEL, amp: 1.2 }, tl + 1.4, 0.35);
  const a = bez([BX[2] + 950, BY[0] + 700], [BX[2] + 1060, BY[0] + 830], [BX[2] + 1060, BY[1] + 330], [X(950), Y(404)]);
  MST(a, { w: 20, col: YEL, amp: 1 }, wt('e1', 'loss'), 0.9); inkArrow(a, { w: 3.4, amp: 1, head: 20 }, wt('e1', 'loss'), 0.9);
}

// ----- E: the balance sheet -----
function blockE(bx, by) {
  const X = x => bx + x, Y = y => by + y;
  const tb = wt('b1', 'balance');
  cardTitle(X, Y, 'BALANCE SHEET', tb, 640);
  box(X(30), Y(120), 940, 600, tb - 0.2, 0.5);
  TXT('Amazing Stools Limited', X(500), Y(184), 42, { f: 'KB', align: 'center' }, tb + 0.4, 1.0);
  TXT('at the end of day 2', X(500), Y(228), 34, { f: 'PH', align: 'center', col: INK2 }, tb + 1.2, 0.5);
  const tc = wt('b1', 'transaction');
  TXT('ASSETS', X(265), Y(296), 40, { f: 'KB', align: 'center' }, tc - 0.2, 0.5);
  TXT('LIABILITIES & EQUITY', X(735), Y(296), 32, { f: 'KB', align: 'center' }, wt('b1', 'owe') - 0.4, 0.9);
  INK_(line(X(56), Y(318), X(944), Y(318)), { w: 2.4, amp: 0.9, passes: 1 }, tc, 0.3);
  INK_(line(X(500), Y(260), X(500), Y(640)), { w: 2.6, amp: 0.8, passes: 1 }, tc + 0.3, 0.4);
  TXT('Transaction', X(60), Y(380), 40, { f: 'PH' }, tc, 0.7);
  numRight('39,335', X(480), Y(380), 46, tc + 0.7, { d: 0.6 });
  TXT('Deposit', X(60), Y(450), 40, { f: 'PH' }, tc + 0.9, 0.5);
  numRight('60,000', X(480), Y(450), 46, tc + 1.2, { d: 0.6 });
  const ta = wt('b1', 'asset');
  TXT('GST receivable', X(60), Y(520), 38, { f: 'PH' }, ta, 0.9);
  numRight('15', X(480), Y(520), 46, ta + 0.5, { d: 0.4 });
  MST(ell(X(300), Y(508), 260, 34, -0.05, -0.05 + TAU * 1.05, 70), { w: 6, col: YELD, amp: 1.6 }, ta + 1.0, 0.5);
  const tw = wt('b1', 'owe');
  TXT('Super payable', X(540), Y(380), 38, { f: 'PH' }, tw, 0.8);
  numRight('60', X(940), Y(380), 44, tw + 0.5, { d: 0.4 });
  const te = wt('b1', 'Equity');
  TXT('Equity', X(540), Y(450), 40, { f: 'PH' }, te, 0.5);
  numRight('99,290', X(940), Y(450), 46, te + 0.6, { d: 0.7 });
  const tm = wt('b1', 'Both');
  INK_(line(X(56), Y(574), X(944), Y(574)), { w: 2.6, amp: 0.9, passes: 1 }, tm - 0.5, 0.4);
  numRight('99,350', X(480), Y(640), 50, tm, { d: 0.7 });
  numRight('99,350', X(940), Y(640), 50, tm + 0.5, { d: 0.7 });
  TXT('=', X(520), Y(638), 62, { f: 'KB', align: 'center' }, tm + 1.2, 0.3);
  MST(ell(X(720), Y(626), 290, 56, -0.3, -0.3 + TAU * 1.05, 90), { w: 8, col: YELD, amp: 2.4 }, tm + 1.6, 0.7);
  const a = bez([BX[2] + 20, BY[1] + 540], [BX[2] - 60, BY[1] + 560], [BX[1] + 1010, BY[1] + 520], [X(950), Y(454)]);
  MST(a, { w: 18, col: YEL, amp: 1 }, te + 0.2, 0.6); inkArrow(a, { w: 3.2, amp: 1, head: 18 }, te + 0.2, 0.6);
}

function buildPage() { blockA(BX[0], BY[0]); blockB(BX[1], BY[0]); blockC(BX[2], BY[0]); blockD(BX[2], BY[1]); blockE(BX[1], BY[1]); }

// ---------- camera ----------
function camKeys() {
  const B = (c, r, dy = 60) => [BX[c] + 500, BY[r] + 320 + dy];
  const z = 1.32, a = B(0, 0), b = B(1, 0), c = B(2, 0), d = B(2, 1), e = B(1, 1);
  const end = TO + 5;
  return [
    [0, a[0], a[1], z * 0.95], [ls('i1') + 0.8, a[0], a[1], z], [wt('i1', 'GST', 1) + 2.0, a[0], a[1], z * 1.03],
    [ls('c1') - 0.3, a[0] + 220, a[1], z * 1.0], [ls('c1') + 1.0, b[0], b[1], z], [wt('j1', 'balances') + 1.0, b[0], b[1], z * 1.04],
    [ls('s1') - 0.2, b[0] + 260, b[1], z * 1.0, 'whip'], [ls('s1') + 1.0, c[0], c[1] - 20, z], [wt('s1', 'loss') + 2.0, c[0], c[1] - 20, z * 1.04],
    [ls('e1') - 0.2, c[0], c[1] - 20, z * 1.04], [wt('e1', 'reduces') + 0.2, c[0] + 140, (c[1] + d[1]) / 2, 0.95], [wt('e1', 'hundred') + 1.2, d[0], d[1] - 20, z],
    [wt('e1', 'leaves') + 2.0, d[0], d[1] - 20, z * 1.04],
    [ls('b1') - 0.2, d[0], d[1] - 20, z * 1.04], [ls('b1') + 1.2, e[0], e[1] - 20, z], [TO - 0.2, e[0], e[1] - 20, z * 1.05], [end, e[0], e[1] - 20, z * 1.05]];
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
