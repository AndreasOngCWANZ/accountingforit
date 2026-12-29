// Books pages (Sketchnote), copied from September; October adds the jars and bars cards. Was: August quiz pages: one block per invoice: invoice on the left, chart of accounts on the right,
// "So, how should we process this invoice?", a "Pause the video" card for about 2 s of silence, then the journal entry.
// Config comes from film_<scene>.js as window.QUIZ = { blocks: [...], recap: {...} }. Film time = scene time (timeline.json).
let TL = null, GRAIN = null;
const QS = new URLSearchParams(location.search), NOSUB = !!QS.get('nosub');
const norm = s => s.toLowerCase().replace(/[^a-z0-9$]/g, '');
function wt(id, key, n = 0) {
  const L = TL.lines.find(l => l.id === id); let k = 0;
  for (const [w, a] of L.words) if (norm(w).startsWith(norm(key))) { if (k++ === n) return a; }
  throw new Error('no word ' + key + ' in ' + id);
}
const ls = id => TL.lines.find(l => l.id === id).t0;
const le = id => TL.lines.find(l => l.id === id).t1;
const pc = (id, i) => TL.lines.find(l => l.id === id).pieces[i].t0;
const at = a => typeof a === 'number' ? a : a && a.end ? le(a.end) + 0.15 : Array.isArray(a) ? (a.length === 2 && typeof a[1] === 'number' ? pc(a[0], a[1]) : wt(a[0], a[1], a[2] || 0)) : ls(a);
let FROM = 0, TO = 0;
const Q = window.QUIZ, BW = 2000, PLAIN = !!Q.plain;   // plain: no quiz (no intro card, no pause card, no 'what changed' step), just the paper and its journal entry
const BX = i => i * BW;
function numRight(s, x, y, size, t, o = {}) { return TXT(s, x, y, size, { f: 'KB', align: 'right', ...o }, t, o.d); }
const ACCTS = Q.accts || [['ASSETS'], ['1010', 'Transaction account'], ['1020', 'Deposit'], ['1300', 'GST receivable'], ['1400', 'Raw materials'], ['1600', 'Machinery'],
  ['LIABILITIES'], ['2200', 'Super payable'], ['2300', 'Bank loan'],
  ['EXPENSES'], ['6000', 'Wages'], ['6010', 'Super expense'], ['6030', 'Rent'], ['6040', 'Electricity'], ['6070', 'Interest expense']];
const ROW0 = 236, ROWH = 44;
function accountsCard(X, Y, t0, fast) {
  const k = fast ? 0.35 : 1;
  ribbon(X(1340), Y(110), 600, 66, 'CHART OF ACCOUNTS', 40, t0, { d: 0.4 * k, td: 0.7 * k });
  box(X(930), Y(150), 820, 740, t0 + 0.1, 0.4 * k);
  ACCTS.forEach((a, i) => {
    const y = ROW0 + 18 + i * ROWH, tt = t0 + 0.4 * k + i * 0.12 * k;
    if (a.length === 1) TXT(a[0], X(960), Y(y), 30, { f: 'KB', col: INK2 }, tt, 0.3 * k);
    else { TXT(a[0], X(990), Y(y), 32, { f: 'KB' }, tt, 0.25 * k); TXT(a[1], X(1100), Y(y), 34, { f: 'PH' }, tt + 0.05, 0.35 * k); }
  });
}
function rowY(code) { const i = ACCTS.findIndex(a => a[0] === code); return ROW0 + 18 + i * ROWH; }
function invoiceCard(X, Y, B) {
  const t0 = at(B.from_at), k = B.fast ? 0.4 : 1;
  ribbon(X(390), Y(110), 420, 66, B.title, 42, at(B.title_at), { d: 0.4, td: 0.6 });
  const p = rrect(X(60), Y(150), 660, 740, 18);
  dropShadow(p, 9, 10, at(B.title_at) + 0.4); INK_(p, { closed: true, w: 3.2, amp: 1.6 }, at(B.title_at) + 0.1, 0.4);
  const hb = rrect(X(60), Y(150), 660, 90, 18); MRK([hb], { col: YEL, w: 18 }, t0, 0.35);
  TXT(B.kind || 'TAX INVOICE', X(390), Y(210), 44, { f: 'KB', align: 'center' }, t0, 0.5);
  TXT('From: ' + B.from, X(100), Y(300), 36, { f: 'PH' }, t0 + 0.4, 0.6);
  TXT('To: ' + (B.to || 'Amazing Stools Ltd'), X(100), Y(350), 36, { f: 'PH', col: INK2 }, t0 + 0.7, 0.6);
  TXT(B.date || 'August', X(680), Y(300), 32, { f: 'PH', align: 'right', col: INK2 }, t0 + 0.9, 0.3);
  INK_(line(X(90), Y(390), X(690), Y(390)), { w: 2.2, amp: 0.8, passes: 1 }, t0 + 1.0, 0.3);
  const tl = at(B.lines_at);
  B.lines.forEach(([a, b], i) => { TXT(a, X(100), Y(460 + i * 66), 40, { f: 'PH' }, tl + i * 0.5, 0.5); numRight(b, X(680), Y(460 + i * 66), 42, tl + i * 0.5 + 0.3, { d: 0.4 }); });
  const yt = 460 + B.lines.length * 66 + 10;
  INK_(line(X(90), Y(yt - 34), X(690), Y(yt - 34)), { w: 2.6, amp: 0.8, passes: 1 }, tl + B.lines.length * 0.5, 0.3);
  TXT(B.totalLabel || 'Total', X(100), Y(yt + 20), 46, { f: 'KB' }, tl + B.lines.length * 0.5 + 0.2, 0.4);
  numRight(B.total, X(680), Y(yt + 20), 50, tl + B.lines.length * 0.5 + 0.4, { d: 0.5 });
  if (B.stamp) { const ts = at(B.stamp[1]); TXT(B.stamp[0], X(390), Y(800), 40, { f: 'KB', align: 'center', col: INK2, rot: -0.04 }, ts, 0.6); MST(ell(X(390), Y(786), 240, 40, 0, TAU * 1.04, 60), { w: 5, col: YELD, amp: 1.4 }, ts + 0.5, 0.4); }
}
const UPC = 'rgba(46,160,70,0.9)', DNC = 'rgba(214,52,40,0.9)';
function changeMarks(X, Y, B) {   // "What changed?": the account lights up, with its amount and a green up or red down arrow
  B.entries.forEach(e => {
    const tc = at(e.chg_at || e.at) + (e.chg_at ? 0 : 0.15), ry = rowY(e.code), up = e.up;
    const hp = [[X(975), Y(ry - 32)], [X(1655), Y(ry - 32)], [X(1655), Y(ry + 10)], [X(975), Y(ry + 10)]];
    MRK([hp], { col: YEL, w: 16 }, tc - 0.1, 0.4);
    TXT((up ? '+' : '-') + e.amt, X(1590), Y(ry), 34, { f: 'KB', align: 'right', col: up ? '#1f7a35' : '#b3281e' }, tc + 0.2, 0.35);
    const ax = X(1625), ay = Y(ry - 11), s = 17;
    const pts = up ? [[ax, ay - s - 4], [ax + s, ay], [ax + 6, ay], [ax + 6, ay + s + 2], [ax - 6, ay + s + 2], [ax - 6, ay], [ax - s, ay]]
                   : [[ax, ay + s + 4], [ax + s, ay], [ax + 6, ay], [ax + 6, ay - s - 2], [ax - 6, ay - s - 2], [ax - 6, ay], [ax - s, ay]];
    FILL(pts, tc + 0.3); MRK([pts], { col: up ? UPC : DNC, w: 10, edge: false, op: 'source-over' }, tc + 0.35, 0.2);
    INK_(pts, { closed: true, w: 2.4, amp: 0.4, passes: 1 }, tc + 0.3, 0.2);
  });
}
function journalCard(X, Y, B) {   // a fresh card laid over the invoice: account | debit | credit
  const ta = ls(B.a) - 0.2, card = rrect(X(80), Y(196), 800, 700, 18);
  FILL(card, ta); dropShadow(card, 9, 10, ta + 0.2); INK_(card, { closed: true, w: 3.2, amp: 1.6 }, ta, 0.35);
  ribbon(X(480), Y(196), 460, 64, 'JOURNAL ENTRY', 40, ta + 0.1, { d: 0.35, td: 0.5 });
  TXT('Account', X(110), Y(300), 34, { f: 'KB' }, ta + 0.4, 0.3);
  TXT('Debit', X(700), Y(300), 34, { f: 'KB', align: 'right' }, ta + 0.5, 0.3);
  TXT('Credit', X(850), Y(300), 34, { f: 'KB', align: 'right' }, ta + 0.6, 0.3);
  INK_(line(X(100), Y(318), X(860), Y(318)), { w: 2.4, amp: 0.9, passes: 1 }, ta + 0.6, 0.3);
  INK_(line(X(720), Y(270), X(720), Y(330 + B.entries.length * 56 + 70)), { w: 2, amp: 0.8, passes: 1 }, ta + 0.7, 0.3);
  B.entries.forEach((e, i) => {
    const y = 372 + i * 56, te = at(e.at), dr = e.side === 'D';
    TXT(e.code + ' ' + e.name, X(dr ? 110 : 160), Y(y), 34, { f: 'PH' }, te, 0.6);
    numRight(e.amt, X(dr ? 700 : 850), Y(y), 40, te + 0.4, { d: 0.4 });
    const ry = rowY(e.code);
    TXT(dr ? 'Dr' : 'Cr', X(1735), Y(ry), 30, { f: 'KB', align: 'right' }, te + 0.2, 0.25);
    MST(ell(X(1712), Y(ry - 10), 30, 22, 0, TAU * 1.05, 30), { w: 4, col: YELD, amp: 1 }, te + 0.4, 0.3);
  });
  const tb = at(B.bal_at), yb = 372 + B.entries.length * 56;
  INK_(line(X(100), Y(yb - 30), X(860), Y(yb - 30)), { w: 2.2, amp: 0.9, passes: 1 }, tb - 0.3, 0.3);
  TXT('Total', X(110), Y(yb + 14), 36, { f: 'KB' }, tb - 0.2, 0.3);
  numRight(B.tot, X(700), Y(yb + 14), 40, tb, { d: 0.4 }); numRight(B.tot, X(850), Y(yb + 14), 40, tb + 0.3, { d: 0.4 });
  MST(ell(X(780), Y(yb), 150, 34, -0.1, -0.1 + TAU * 1.04, 60), { w: 5, col: YELD, amp: 1.5 }, tb + 0.7, 0.4);
  if (B.cash) { TXT('Transaction account', X(110), Y(800), 32, { f: 'PH', col: INK2 }, tb + 0.6, 0.6); TXT(B.cash[0] + '  ->  ' + B.cash[1], X(850), Y(800), 38, { f: 'KB', align: 'right' }, tb + 1.0, 0.8); }
  if (B.note) { const tn = at(B.note[1]); TXT(B.note[0], X(480), Y(860), 34, { f: 'KB', align: 'center' }, tn, 1.0); MST(bez([X(140), Y(870)], [X(360), Y(876)], [X(600), Y(866)], [X(820), Y(872)]), { w: 18, col: YEL, amp: 1.2 }, tn + 0.9, 0.4); }
}
function introCard() {
  const X = x => -BW + x, Y = y => y, t0 = 0.3;
  ribbon(X(900), Y(330), 760, 110, 'QUIZ TIME', 80, t0, { d: 0.5, td: 0.8 });
  TXT('Read the invoice.', X(900), Y(520), 56, { f: 'PH', align: 'center' }, t0 + 1.2, 0.8);
  TXT('Pick the accounts.', X(900), Y(600), 56, { f: 'PH', align: 'center' }, t0 + 1.8, 0.8);
  TXT('Debit or credit?', X(900), Y(680), 56, { f: 'KB', align: 'center' }, t0 + 2.4, 0.8);
  MST(bez([X(700), Y(694)], [X(820), Y(700)], [X(980), Y(688)], [X(1100), Y(696)]), { w: 22, col: YEL, amp: 1.2 }, t0 + 3.1, 0.4);
}
function recapCard(i) {
  const R = Q.recap, X = x => BX(i) + x, Y = y => y, t0 = ls(R.id) - 0.2;
  ribbon(X(900), Y(110), 640, 70, R.title, 44, t0, { d: 0.4, td: 0.7 });
  box(X(300), Y(150), 1200, 120 + R.rows.length * 70 + 120 + (R.cols ? 60 : 0), t0 + 0.1, 0.4);
  if (R.cols) {   // a table: label | column 1 | column 2, with a header row
    R.cols.forEach(([h, an], c) => TXT(h, X(c ? 1460 : 1120), Y(240), 40, { f: 'KB', align: 'right', col: INK2 }, at(an) + 0.3 + c * 0.2, 0.4));
    INK_(line(X(330), Y(262), X(1470), Y(262)), { w: 2.4, amp: 0.9, passes: 1 }, at(R.cols[0][1]) + 0.6, 0.3);
    R.rows.forEach(([a, b, c, an], k) => { const y = 320 + k * 66, tt = at(an); TXT(a, X(340), Y(y), 44, { f: 'PH' }, tt, 0.5); TXT(b, X(1120), Y(y), 44, { f: 'KB', align: 'right', col: b === 'Debit' ? '#1f5fa8' : '#b3281e' }, tt + 0.3, 0.4); TXT(c, X(1460), Y(y), 44, { f: 'KB', align: 'right', col: c === 'Debit' ? '#1f5fa8' : '#b3281e' }, tt + 0.5, 0.4); });
    if (R.last) { const tt = at(R.last[1]), y = 320 + R.rows.length * 66 + 40; TXT(R.last[0], X(900), Y(y), 44, { f: 'KB', align: 'center' }, tt, 0.9); MST(bez([X(560), Y(y + 14)], [X(760), Y(y + 20)], [X(1040), Y(y + 8)], [X(1240), Y(y + 16)]), { w: 20, col: YEL, amp: 1.2 }, tt + 0.8, 0.4); }
    return;
  }
  R.rows.forEach(([a, b, an, strong], k) => {
    const y = 240 + k * 70, tt = at(an);
    TXT(a, X(340), Y(y), strong ? 46 : 42, { f: strong ? 'KB' : 'PH' }, tt, 0.6);
    if (b) numRight(b, X(1460), Y(y), strong ? 50 : 44, tt + 0.3, { d: 0.5 });
    if (strong) INK_(line(X(330), Y(y - 46), X(1470), Y(y - 46)), { w: 2.4, amp: 0.9, passes: 1 }, tt - 0.2, 0.3);
  });
  if (R.last) { const tt = at(R.last[1]), y = 240 + R.rows.length * 70 + 40; TXT(R.last[0], X(900), Y(y), 44, { f: 'KB', align: 'center' }, tt, 0.9); MST(bez([X(560), Y(y + 14)], [X(760), Y(y + 20)], [X(1040), Y(y + 8)], [X(1240), Y(y + 16)]), { w: 20, col: YEL, amp: 1.2 }, tt + 0.8, 0.4); }
}
function tableCard(X, Y, B) {   // a note table (e.g. property, plant and equipment): label | columns, with section headers and totals
  const Y0 = Y, dy = B.dy || 0; Y = y => Y0(y + dy);
  const t0 = at(B.title_at || B.q), cx = B.cx || [1060, 1330, 1600];
  ribbon(X(900), Y(110), 760, 70, B.title, 44, t0, { d: 0.4, td: 0.7 });
  const RH = B.rh || 52, FS = B.fs || 34;
  box(X(140), Y(150), 1540, 110 + B.rows.length * RH + 30, t0 + 0.1, 0.4);
  B.cols.forEach((h, c) => TXT(h, X(cx[c]), Y(222), 36, { f: 'KB', align: 'right', col: INK2 }, t0 + 0.6 + c * 0.2, 0.4));
  INK_(line(X(180), Y(240), X(1640), Y(240)), { w: 2.4, amp: 0.9, passes: 1 }, t0 + 1.2, 0.3);
  B.rows.forEach((r, k) => {
    const nv = Math.max(3, B.cols.length), lab = r[0], an = r[nv + 1], st = r[nv + 2], y = 296 + k * RH, tt = at(an);
    if (st === 'h') { TXT(lab, X(180), Y(y), 32, { f: 'KB', col: INK2 }, tt, 0.4); return; }
    if (st === 'hl') MRK([[[X(190), Y(y - FS)], [X(1630), Y(y - FS)], [X(1630), Y(y + 10)], [X(190), Y(y + 10)]]], { col: YEL, w: 16 }, tt - 0.1, 0.5);
    if (st === 'b' || st === 'hl') INK_(line(X(820), Y(y - FS - 4), X(1640), Y(y - FS - 4)), { w: 2.2, amp: 0.8, passes: 1 }, tt - 0.2, 0.3);
    TXT(lab, X(210), Y(y), FS, { f: st === 'b' ? 'KB' : 'PH' }, tt, 0.4);
    r.slice(1, 1 + B.cols.length).forEach((v, j) => { const own = Array.isArray(v); numRight(own ? v[0] : v, X(cx[j]), Y(y), FS + (st === 'b' ? 4 : 2), own ? at(v[1]) : tt + 0.2 + j * 0.15, { d: 0.35, ...(own && v[2] ? { col: v[2] } : {}) }); });   // a value can be [text, anchor, colour]
  });
  if (B.last) { const tt = at(B.last[1]), y = 296 + B.rows.length * RH + 70; TXT(B.last[0], X(910), Y(y), 36, { f: 'KB', align: 'center' }, tt, 0.8); }
}
function tilesCard(X, Y, B) {   // 36 month tiles: one goes into the income statement, the rest wait on the balance sheet
  const t0 = at(B.title_at);
  ribbon(X(900), Y(110), 760, 70, B.title, 44, t0, { d: 0.4, td: 0.7 });
  box(X(140), Y(150), 1540, 700, t0 + 0.1, 0.4);
  const tg = at(B.grid_at);
  for (let i = 0; i < 36; i++) box(X(250 + (i % 12) * 118), Y(260 + Math.floor(i / 12) * 118), 104, 104, tg + i * 0.035, 0.18);
  const t1 = at(B.one_at), t2 = at(B.rest_at);
  MRK([[[X(250), Y(260)], [X(354), Y(260)], [X(354), Y(364)], [X(250), Y(364)]]], { col: YEL, w: 24 }, t1, 0.4);
  TXT('$22', X(302), Y(326), 38, { f: 'KB', align: 'center' }, t1 + 0.2, 0.4);
  TXT('1 tile: $22 into the income statement', X(250), Y(680), 40, { f: 'KB' }, t1 + 0.3, 1.0);
  [[0, 1, 11], [1, 0, 12], [2, 0, 12]].forEach(([r, c0, n], k) => MRK([[[X(250 + c0 * 118), Y(260 + r * 118)], [X(250 + (c0 + n) * 118 - 14), Y(260 + r * 118)], [X(250 + (c0 + n) * 118 - 14), Y(364 + r * 118)], [X(250 + c0 * 118), Y(364 + r * 118)]]], { col: 'rgba(110,165,230,0.5)', w: 22 }, t2 + k * 0.2, 0.4));
  TXT('35 tiles: $778 wait on the balance sheet', X(250), Y(750), 40, { f: 'KB', col: '#1f5fa8' }, t2 + 0.3, 1.0);
}
function jarsCard(X, Y, B) {   // October: the two GST jars, each one an account
  const t0 = at(B.title_at);
  ribbon(X(900), Y(110), 860, 70, B.title, 44, t0, { d: 0.4, td: 0.7 });
  B.jars.forEach(([cx, name, code, kind, why, col, a1, a2, a3], j) => {
    const tj = t0 + 0.7 + j * 0.5, y0 = 210, h = 380;
    INK_(rrect(X(cx - 170), Y(y0 + 40), 340, h, 50), { closed: true, w: 3.4, amp: 1.6 }, tj, 0.5); INK_(rrect(X(cx - 130), Y(y0), 260, 44, 10), { closed: true, w: 3.2, amp: 1.2 }, tj + 0.3, 0.3);
    MRK([rrect(X(cx - 130), Y(y0), 260, 44, 10)], { col, w: 16 }, tj + 0.5, 0.3);
    for (let i = 0; i < 12; i++) { const r = Math.floor(i / 4), c = i % 4, e = ell(X(cx - 105 + c * 70), Y(y0 + h + 6 - r * 40), 30, 15, 0, TAU, 30); MRK([e], { col: YEL, w: 14 }, tj + 0.7 + i * 0.05, 0.12); INK_(e, { closed: true, w: 2.4, amp: 0.6, passes: 1 }, tj + 0.7 + i * 0.05, 0.12); }
    TXT(name, X(cx), Y(y0 + 130), 42, { f: 'KB', align: 'center' }, tj + 0.5, 0.5);
    TXT(code, X(cx), Y(700), 54, { f: 'KB', align: 'center' }, at(a1), 0.7);
    TXT(kind, X(cx), Y(766), 42, { f: 'KB', align: 'center', col: j ? '#1f7a35' : '#b3281e' }, at(a2), 0.5);
    TXT(why, X(cx), Y(820), 38, { f: 'PH', align: 'center' }, at(a3), 0.6);
  });
}
function barsCard(X, Y, B) {   // October: bills sorted by size; bar length is true to the amount
  const t0 = at(B.title_at), x0 = 640, full = 860, max = B.max;
  ribbon(X(900), Y(110), 860, 70, B.title, 44, t0, { d: 0.4, td: 0.7 });
  box(X(140), Y(150), 1540, 130 + B.bars.length * 74, t0 + 0.1, 0.4);
  B.bars.forEach(([lab, v, s, an, big], i) => {
    const y = 236 + i * 74, tt = at(an), w = Math.max(4, full * v / max), r = [[X(x0), Y(y - 34)], [X(x0 + w), Y(y - 34)], [X(x0 + w), Y(y + 14)], [X(x0), Y(y + 14)]], dd = big ? 1.2 : 0.4;
    TXT(lab, X(x0 - 24), Y(y + 2), big ? 40 : 36, { f: big ? 'KB' : 'PH', align: 'right' }, tt, 0.4);
    MRK([r], { col: big ? YEL : 'rgba(110,165,230,0.55)', w: 18 }, tt + 0.2, dd); INK_(r, { closed: true, w: 2.8, amp: 0.7, passes: 1 }, tt + 0.2, dd);
    TXT(s, X(big ? x0 + w - 24 : x0 + w + 22), Y(y + 4), big ? 46 : 38, { f: 'KB', align: big ? 'right' : 'left' }, tt + 0.2 + dd, 0.35);
  });
  (B.notes || []).forEach(([s, an], i) => TXT(s, X(910), Y(236 + B.bars.length * 74 + 14 + i * 0), 40, { f: 'KB', align: 'center' }, at(an), 0.8));
  if (B.last) TXT(B.last[0], X(910), Y(236 + B.bars.length * 74 + 110), 38, { f: 'PH', align: 'center' }, at(B.last[1]), 0.9);
}
function basCard(X, Y, B) {   // October: our own simple BAS form on the left, how each box was worked out on the right
  const t0 = at(B.title_at), GR = '#1f7a35', cy = i => 300 + i * 150;
  ribbon(X(900), Y(100), 980, 70, B.title, 44, t0, { d: 0.4, td: 0.7 });
  box(X(140), Y(140), 1540, 740, t0 + 0.1, 0.4);
  B.boxes.forEach(([code, lab, val, tb, tv, notes], i) => {
    const y = cy(i), t1 = at(tb), r = rrect(X(700), Y(y - 62), 270, 92, 12);
    TXT(code, X(180), Y(y), 54, { f: 'KB' }, t0 + 0.7 + i * 0.25, 0.4); TXT(lab, X(290), Y(y), 42, { f: 'PH' }, t0 + 0.8 + i * 0.25, 0.5);
    INK_(r, { closed: true, w: 3.2, amp: 1.2 }, t0 + 0.9 + i * 0.25, 0.4);
    MST(ell(X(208), Y(y - 18), 56, 42, 0, TAU * 1.04, 40), { w: 5, col: YELD, amp: 1.4 }, t1, 0.5);
    numRight(val, X(945), Y(y + 2), 54, at(tv), { d: 0.5 });
    notes.forEach(([s, an, o], j) => { const ty = y - 34 + j * 52, tt = at(an); TXT(s, X(1020), Y(ty), 42, { f: o ? 'KB' : 'PH', col: o ? INK : INK2 }, tt, 0.7); });
  });
  const y = cy(B.boxes.length) + 20, ta = at(B.res_at), tv = at(B.resv_at);
  INK_(line(X(180), Y(y - 90), X(1640), Y(y - 90)), { w: 2.6, amp: 0.9, passes: 1 }, t0 + 1.8, 0.4);
  TXT(B.res[0], X(180), Y(y), 50, { f: 'KB' }, ta, 0.6);
  MRK([[[X(704), Y(y - 56)], [X(966), Y(y - 56)], [X(966), Y(y + 26)], [X(704), Y(y + 26)]]], { col: YEL, w: 20 }, tv - 0.1, 0.5);
  INK_(rrect(X(700), Y(y - 62), 270, 92, 12), { closed: true, w: 3.6, amp: 1.2 }, ta + 0.3, 0.4);
  numRight(B.res[1], X(945), Y(y + 4), 60, tv, { d: 0.6 });
  TXT(B.res[2], X(1030), Y(y), 40, { f: 'KB', col: GR }, tv + 0.5, 0.8);
  TXT(B.foot, X(910), Y(850), 30, { f: 'PH', align: 'center', col: INK2 }, t0 + 2.2, 0.9);
}
function matchCard(X, Y, B) {   // November: a bank reconciliation in one look: the bank's line on the left, the line waiting in our books on the right
  const t0 = at(B.title_at), GR = 'rgba(46,160,70,0.9)', tk = at(B.ticks), hit = [];
  ribbon(X(900), Y(104), 760, 70, B.title, 44, t0, { d: 0.4, td: 0.7 });
  [[B.left, 60], [B.right, 940]].forEach(([S, x0], j) => {
    const ts = at(S.at) + (j ? 0 : 0.5), p = rrect(X(x0), Y(180), 800, 480, 18), h = rrect(X(x0), Y(180), 800, 92, 18);
    dropShadow(p, 9, 10, ts + 0.3); INK_(p, { closed: true, w: 3.2, amp: 1.6 }, ts, 0.4);
    MRK([h], { col: j ? 'rgba(110,165,230,0.5)' : YEL, w: 18 }, ts + 0.2, 0.35);
    TXT(S.name, X(x0 + 400), Y(242), 48, { f: 'KB', align: 'center' }, ts + 0.3, 0.5); TXT(S.sub, X(x0 + 40), Y(334), 38, { f: 'PH', col: INK2 }, ts + 0.6, 0.6);
    INK_(line(X(x0 + 30), Y(362), X(x0 + 770), Y(362)), { w: 2.2, amp: 0.8, passes: 1 }, ts + 0.8, 0.3);
    S.rows.forEach(([lab, v, an, key], i) => {
      const y = 450 + i * 110, tt = Math.max(at(an), ts + 1.0);
      TXT(lab, X(x0 + 40), Y(y), 44, { f: key ? 'KB' : 'PH' }, tt, 0.5); numRight(v, X(x0 + 680), Y(y), 50, tt + 0.3, { d: 0.4 });
      if (key) { MST(ell(X(x0 + 590), Y(y - 16), 122, 44, 0, TAU * 1.04, 60), { w: 6, col: YELD, amp: 1.4 }, tk - 0.7 + j * 0.25, 0.4); MST([[X(x0 + 718), Y(y - 16)], [X(x0 + 736), Y(y + 6)], [X(x0 + 772), Y(y - 48)]], { w: 11, col: GR, amp: 0.6 }, tk + j * 0.35, 0.3); }
    });
  });
  const tl = at(B.last[1]); TXT(B.last[0], X(900), Y(790), 50, { f: 'KB', align: 'center' }, tl, 1.2);
  MST(bez([X(480), Y(806)], [X(740), Y(814)], [X(1060), Y(800)], [X(1320), Y(808)]), { w: 22, col: YEL, amp: 1.2 }, tl + 1.1, 0.4);
}
function cutCard(X, Y, B) {   // November: the lease payment as one bar, then cut in three; bar lengths are true to the amounts
  const t0 = at(B.title_at), sum = B.pieces.reduce((a, p) => a + p[1], 0), k = 1420 / sum, tc = at(B.cut_at), cols = ['rgba(46,160,70,0.45)', 'rgba(214,52,40,0.45)', 'rgba(110,165,230,0.6)'], tw = at(B.whole_at);
  const bar = (x, y, w, h) => [[X(x), Y(y)], [X(x + w), Y(y)], [X(x + w), Y(y + h)], [X(x), Y(y + h)]];
  ribbon(X(900), Y(110), 900, 70, B.title, 44, t0, { d: 0.4, td: 0.8 });
  TXT('Leaves the bank', X(190), Y(216), 40, { f: 'PH' }, t0 + 0.9, 0.6);
  const whole = bar(190, 246, 1420, 100); INK_(whole, { closed: true, w: 3.4, amp: 1 }, t0 + 1.1, 0.6); MRK([whole], { col: YEL, w: 22 }, t0 + 1.5, 0.8);
  TXT(B.total, X(900), Y(316), 60, { f: 'KB', align: 'center' }, tw, 0.6);
  let x = 160, u = 190;
  B.pieces.forEach(([name, v, what, an], i) => {
    const w = v * k, t = at(an), r = bar(x, 440, w, 100), cx = x + w / 2;
    if (i) INK_(line(X(u), Y(236), X(u), Y(362)), { w: 5, amp: 0.6, col: '#b3281e' }, tc + 0.1 + i * 0.35, 0.3);
    INK_(r, { closed: true, w: 3.2, amp: 0.9 }, tc + 1.0 + i * 0.2, 0.4);
    MRK([r], { col: cols[i], w: 20 }, t, 0.5);
    TXT(name, X(cx), Y(596), 42, { f: 'KB', align: 'center' }, t + 0.1, 0.4); TXT('$' + v.toFixed(2), X(cx), Y(650), 44, { f: 'KB', align: 'center' }, t + 0.3, 0.4);
    TXT(what, X(cx), Y(698), 34, { f: 'PH', align: 'center', col: INK2 }, t + 0.7, 0.6);
    x += w + 30; u += w;
  });
  TXT(B.why[0], X(900), Y(780), 42, { f: 'KB', align: 'center' }, at(B.why[1]), 1.2);
  TXT(B.foot[0], X(900), Y(850), 32, { f: 'PH', align: 'center', col: INK2 }, at(B.foot[1]), 1.0);
}
function monthsCard(X, Y, B) {   // November: what is still owed after each of the 36 payments; bar heights are true to the debt
  const t0 = at(B.title_at), tg = at(B.go_at), ti = at(B.int_at), tl = at(B.left_at), tb = at(B.bal_at2), base = 700, k = 470 / 10000, x0 = 230, st = 38;
  ribbon(X(900), Y(110), 900, 70, B.title, 44, t0, { d: 0.4, td: 0.8 });
  TXT('What we still owe, month by month', X(640), Y(216), 42, { f: 'KB' }, t0 + 0.8, 0.6);
  INK_(line(X(200), Y(base), X(1640), Y(base)), { w: 3.2, amp: 0.8 }, t0 + 1.0, 0.5);
  let b = 10000; const ints = [];
  for (let i = 0; i < 36; i++) {
    const it = Math.round(b * 3.5 / 12) / 100; b = Math.round((b + it - 174.29) * 100) / 100; ints.push(it);
    const h = (i === 35 ? 4500 : b) * k, x = x0 + i * st, r = [[X(x), Y(base - h)], [X(x + 28), Y(base - h)], [X(x + 28), Y(base)], [X(x), Y(base)]], t = tg + i * 0.1;
    INK_(r, { closed: true, w: 2.2, amp: 0.5, passes: 1 }, t, 0.15); if (i < 35) MRK([r], { col: 'rgba(110,165,230,0.6)', w: 14 }, t + 0.05, 0.15);
    if (i === 35) MRK([r], { col: YEL, w: 14 }, tl + 0.3, 0.5);
  }
  if (ints[0] !== 29.17 || ints[35] !== 13.59 || b !== 4499.88) throw new Error('lease schedule does not match NUMBERS.md');
  TXT('$9,854.88', X(x0 - 6), Y(base - 9854.88 * k - 14), 36, { f: 'KB' }, tg + 0.3, 0.5);
  [1, 12, 24, 36].forEach((m, j) => { const cx = x0 + (m - 1) * st + 14; TXT('month ' + m, X(cx), Y(742), 34, { f: 'PH', align: 'center', col: INK2 }, tg + (m - 1) * 0.1, 0.3); TXT('$' + ints[m - 1].toFixed(2), X(cx), Y(800), 42, { f: 'KB', align: 'center', col: '#b3281e' }, ti + 1.4 + j * 0.5, 0.4); });
  TXT('Interest inside each payment', X(900), Y(860), 34, { f: 'PH', align: 'center', col: INK2 }, ti + 0.6, 0.8);
  INK_(line(X(210), Y(base - 4500 * k), X(1640), Y(base - 4500 * k)), { w: 4, amp: 0.8, col: '#b3281e' }, tl + 0.8, 0.8);
  TXT('$4,500', X(1590), Y(base - 4500 * k - 22), 50, { f: 'KB', align: 'center' }, tl + 1.4, 0.5);
  TXT('the balloon', X(1560), Y(base - 4500 * k - 84), 48, { f: 'KB', align: 'center' }, tb, 0.6);
  MST(ell(X(1580), Y(base - 4500 * k - 68), 150, 78, 0, TAU * 1.04, 60), { w: 6, col: YELD, amp: 1.5 }, tb + 0.6, 0.5);
}
function listsCard(X, Y, B) {   // November: two short lists side by side
  ribbon(X(900), Y(104), 760, 70, B.title, 44, at(B.title_at), { d: 0.4, td: 0.7 });
  B.lists.forEach(([name, x0, an, rows], j) => {
    const ts = at(an) + (j ? 0 : 0.5), p = rrect(X(x0), Y(200), 800, 540, 18), h = rrect(X(x0), Y(200), 800, 100, 18);
    dropShadow(p, 9, 10, ts + 0.3); INK_(p, { closed: true, w: 3.2, amp: 1.6 }, ts, 0.4); MRK([h], { col: j ? 'rgba(110,165,230,0.5)' : YEL, w: 18 }, ts + 0.2, 0.35);
    TXT(name, X(x0 + 400), Y(268), 52, { f: 'KB', align: 'center' }, ts + 0.3, 0.5);
    rows.forEach(([s, a], i) => { const y = 410 + i * 120, t = at(a); MST([[X(x0 + 46), Y(y - 18)], [X(x0 + 62), Y(y + 4)], [X(x0 + 94), Y(y - 44)]], { w: 10, col: 'rgba(46,160,70,0.9)', amp: 0.6 }, t, 0.3); TXT(s, X(x0 + 124), Y(y), 48, { f: 'PH' }, t + 0.1, 0.9); });
  });
}
function buildPage() {
  if (!PLAIN) introCard();
  Q.blocks.forEach((B, i) => {
    const X = x => BX(i) + x, Y = y => y;
    if (B.jars || B.bars || B.boxes) { const e0 = EL.length; (B.jars ? jarsCard : B.bars ? barsCard : basCard)(X, Y, B); B._els = [e0, EL.length]; return; }
    if (B.lists) { const e0 = EL.length; listsCard(X, Y, B); B._els = [e0, EL.length]; return; }
    if (B.cut || B.months) { const e0 = EL.length; (B.cut ? cutCard : monthsCard)(X, Y, B); B._els = [e0, EL.length]; return; }
    if (B.match) { const e0 = EL.length; matchCard(X, Y, B); B._els = [e0, EL.length]; return; }
    if (B.tiles) { const e0 = EL.length; tilesCard(X, Y, B); B._els = [e0, EL.length]; return; }
    if (B.table) { const e0 = EL.length; tableCard(X, Y, B); B._els = [e0, EL.length]; return; }
    const e0 = EL.length;
    accountsCard(X, Y, at(B.acc_at), i > 0);
    invoiceCard(X, Y, B);
    changeMarks(X, Y, B);
    journalCard(X, Y, B);
    B._els = [e0, EL.length];
  });
  if (Q.recap) { const e0 = EL.length; recapCard(Q.blocks.length); Q.recap._els = [e0, EL.length]; }
}
// "Pause the video" card in screen space, held through the silence before each answer
function pauseCard(t) {
  for (const B of Q.blocks) {
    if (PLAIN && !B.ask) continue;
    const a = le(B.q) + 0.25, b = ls(PLAIN ? B.a : B.c) - 0.2; if (t < a || t > b) continue;
    const k = clamp(Math.min((t - a) / 0.25, (b - t) / 0.25)), pulse = 1 + 0.03 * Math.sin((t - a) * 6);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = k; ctx.translate(W / 2, H - 78); ctx.scale(pulse, pulse);
    const w = 640, h = 92;
    ctx.fillStyle = 'rgba(80,80,92,0.14)'; ctx.fill(pathOf(rrect(-w / 2 + 5, -h / 2 + 6, w, h, 14)));
    ctx.fillStyle = rgba(PL.acc, 0.95); ctx.fill(pathOf(rrect(-w / 2, -h / 2, w, h, 14)));
    ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke(pathOf(rrect(-w / 2, -h / 2, w, h, 14)));
    ctx.fillStyle = INK; ctx.fillRect(-w / 2 + 40, -24, 14, 48); ctx.fillRect(-w / 2 + 64, -24, 14, 48);
    ctx.font = '52px KB'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(B.askText || (PLAIN ? 'Where will it go?' : 'Pause the video'), 0, 4);
    const n = Math.max(1, Math.min(3, Math.ceil(b - t - 1e-6))), fr = (b - t) - (n - 1);   // 3, 2, 1
    ctx.fillStyle = PAPER; ctx.beginPath(); ctx.arc(w / 2 - 52, 0, 34, 0, TAU); ctx.fill(); ctx.lineWidth = 4; ctx.stroke();
    ctx.strokeStyle = rgba(PL.accS, 0.9); ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(w / 2 - 52, 0, 26, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(fr)); ctx.stroke();
    ctx.fillStyle = INK; ctx.font = '46px KB'; ctx.fillText(String(n), w / 2 - 52, 4);
    ctx.restore();
  }
}
// ---------- camera ----------
// The camera leaves a page LEAVE s before the next line and takes MOVE s to get there. checkHolds() stops the build unless every page
// is completely written HOLD s before the camera leaves it (Andreas, 2026-12-29).
const LEAVE = 1.7, MOVE = 1.6, HOLD = 1.0;
function checkHolds() {
  const pages = [...Q.blocks, ...(Q.recap ? [Q.recap] : [])];
  window.HOLDS = pages.map((B, i) => {
    const done = Math.max(...EL.slice(B._els[0], B._els[1]).map(e => e.t0 + e.d)), nx = pages[i + 1], leave = nx ? ls(nx.q || nx.id) - LEAVE : TL.end;
    if (leave - done < HOLD) throw new Error(`page ${i + 1}: written at ${done.toFixed(2)}, camera leaves at ${leave.toFixed(2)}`);
    return +(leave - done).toFixed(2);
  });
  console.log('holds ' + window.HOLDS.join(' '));
}
function camKeys() {
  const K = [[0, (PLAIN ? 0 : -BW) + 900, 515, PLAIN ? 1.02 : 1.0]];
  Q.blocks.forEach((B, i) => {
    const cx = BX(i) + 900, tq = i === 0 ? at(Q.enter_at) : ls(B.q);
    if (PLAIN && i === 0) { K.push([le(B.a || B.q) + 0.5, cx, 515, 1.03]); return; }
    K.push([tq - LEAVE, (i === 0 ? -BW : BX(i - 1)) + 900, 515, i === 0 ? 1.02 : 1.0]);
    K.push([tq - LEAVE + MOVE, cx, 515, 1.0, 'whip']);
    K.push([le(B.a || B.q) + 0.5, cx, 515, 1.03]);
  });
  if (Q.recap) {
    const n = Q.blocks.length, tr = ls(Q.recap.id);
    K.push([tr - LEAVE, BX(n - 1) + 900, 515, 1.03]);
    K.push([tr - LEAVE + MOVE, BX(n) + 900, 470, 1.0, 'whip']);
    K.push([TO + 5, BX(n) + 900, 470, 1.03]);
  } else K.push([TO + 5, BX(Q.blocks.length - 1) + 900, 515, 1.04]);
  K.sort((a, b) => a[0] - b[0]);
  return K;
}
let CAM2 = [];
const toScreen = (c, x, y) => [(x - c.x) * c.z + W / 2, (y - c.y) * c.z + H / 2];
function cam(t) {
  const K = CAM2;
  let i = 0; while (i < K.length - 2 && t >= K[i + 1][0]) i++;
  const a = K[i], b = K[i + 1];
  if (t <= a[0]) return { x: a[1], y: a[2], z: a[3] };
  let u = clamp((t - a[0]) / (b[0] - a[0]));
  u = b[4] === 'whip' ? (u < 0.5 ? 4 * u ** 3 : 1 - Math.pow(-2 * u + 2, 3) / 2) : eio(u);
  const z = Math.exp(lerp(Math.log(a[3]), Math.log(b[3]), u));
  const wa = 1 / a[3], wb = 1 / b[3], k = Math.abs(wa - wb) < 1e-6 ? u : (1 / z - wa) / (wb - wa);
  const kk = Math.abs(Math.log(a[3] / b[3])) > 0.5 ? k : u;
  return { x: lerp(a[1], b[1], kk), y: lerp(a[2], b[2], kk), z };
}

// ---------- paper ----------
const GX0 = -2400, GY0 = -300, GS = 1.0; let GWX = 4000;
function makeGrain() {
  GRAIN = document.createElement('canvas'); GRAIN.width = Math.round(GWX * GS); GRAIN.height = Math.round(1900 * GS);
  const g = GRAIN.getContext('2d'); SEED = 9;
  for (let i = 0; i < 30 * GWX; i++) { g.fillStyle = `rgba(90,80,60,${rr(0.015, 0.05)})`; g.fillRect(rr(0, GRAIN.width), rr(0, GRAIN.height), rr(0.8, 2.6), rr(0.8, 2.6)); }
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

function overviewK(t) {
  const O = Q.overview; if (!O) return 0;
  const a = le(O.from) + 1.0, b = O.to ? ls(O.to) - 0.45 : ls(Q.recap.id) + 0.35; if (t < a || t > b) return 0;   // fade in, hold until the camera has landed on the recap underneath, then a quick cut away (no step back)
  return clamp(Math.min((t - a) / 0.5, (b - t) / 0.2));
}
function overview(t, k) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.save(); ctx.globalAlpha = k; ctx.fillStyle = PAPER; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = DOT; for (let y = 13; y < H; y += 26) for (let x = 13; x < W; x += 26) { ctx.beginPath(); ctx.arc(x, y, 1.1, 0, TAU); ctx.fill(); }
  const wx0 = 120, wy0 = 20, ww = 1600, wh = 960, cw = W / 2, ch = H / 2, s = Math.min(cw * 0.96 / ww, ch * 0.96 / wh);
  Q.overview.blocks.forEach((bi, j) => {
    const B = Q.blocks[bi]; if (!B._els) return;
    const cx = (j % 2) * cw + (cw - ww * s) / 2, cy = Math.floor(j / 2) * ch + (ch - wh * s) / 2;
    ctx.setTransform(s, 0, 0, s, cx - (BX(bi) + wx0) * s, cy - wy0 * s);
    for (let e = B._els[0]; e < B._els[1]; e++) { const E = EL[e]; if (t < E.t0) continue; SEED = E.seed; ctx.globalAlpha = k; E.draw(clamp((t - E.t0) / E.d)); }
  });
  ctx.restore(); ctx.setTransform(1, 0, 0, 1, 0, 0);
}
function renderFilm(t) {
  const f = Math.round(t * FPS); BOIL = Math.floor(f / 2) % 3;
  const c = cam(t);
  paper(c);
  const off = new Uint8Array(EL.length), hw = W / 2 / c.z + 1250;   // blocks the camera cannot see are not drawn (long quick-fire pages render several times faster)
  [...Q.blocks, ...(Q.recap ? [Q.recap] : [])].forEach((B, i) => { if (B._els && Math.abs(BX(i) + 900 - c.x) > hw) off.fill(1, B._els[0], B._els[1]); });
  for (let i = 0; i < EL.length; i++) { const e = EL[i]; if (off[i] || t < e.t0) continue; SEED = e.seed; e.draw(clamp((t - e.t0) / e.d)); }
  const ok = overviewK(t); if (ok > 0) overview(t, ok);
  subtitles(t);
  pauseCard(t);
}

async function boot() {
  document.documentElement.style.background = document.body.style.background = PAPER;
  GLY = await (await fetch('glyphs.json')).json();
  TL = await (await fetch('timeline.json')).json();
  await Promise.all(['KB', 'PH'].map(f => document.fonts.load(`40px ${f}`, 'Ag$')));
  FROM = +(QS.get('from') || 0); TO = +(QS.get('to') || TL.end);
  window.DUR = TO - FROM;
  GWX = (Q.blocks.length + (Q.recap ? 1 : 0)) * BW + 2800; CAM2 = camKeys();
  makeGrain(); mkCues(); buildPage(); checkHolds();
  window.EV = EL.filter(e => e.kind !== 'fill').map(e => { const c = cam(e.t0 + e.d / 2), x = toScreen(c, e.wx, 0)[0]; return { t: +e.t0.toFixed(4), type: e.kind, d: +e.d.toFixed(4), pan: +clamp((x / W) * 2 - 1, -1, 1).toFixed(3) }; });
  window.render = t => renderFilm(t + FROM);
  window.CAMAT = cam;
  window.render(0);
  window.READY = true;
}
boot();
