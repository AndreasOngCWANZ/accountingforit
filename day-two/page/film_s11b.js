// Day Two, scene 11B (Sketchnote): journal posted to the general ledger; cash (transaction + deposit) 99,122; a first look at the cash flow statement.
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
const BX = [100, 1180, 2260], BY = [90, 1100];
function numRight(s, x, y, size, t, o = {}) { return TXT(s, x, y, size, { f: 'KB', align: 'right', ...o }, t, o.d); }
const cardTitle = (X, Y, label, t, w = 600) => ribbon(X(500), Y(50), w, 70, label, 46, t, { d: 0.5, td: 0.9 });

const tickAt = (x, y, t0) => INK_([[x, y], [x + 10, y + 12], [x + 30, y - 16]], { w: 4, amp: 0.6, passes: 1 }, t0, 0.2);

// ----- A: the journal, 13 entries -----
function blockA(bx, by) {
  const X = x => bx + x, Y = y => by + y;
  const tn = ls('c1');
  cardTitle(X, Y, 'THE JOURNAL', tn, 560);
  box(X(30), Y(120), 940, 780, tn + 0.2, 0.5);
  TXT('in date order: 13 entries', X(500), Y(180), 34, { f: 'PH', align: 'center', col: INK2 }, wt('c1', 'journal'), 0.8);
  const rows = [['Shares issued', '100,000'], ['Wages', '500'], ['Super', '60'], ['Training + GST', '165'], ['Machine (loan)', '11,000'], ['Wood + GST', '110'], ['Electricity + GST', '44'], ['Rent + GST', '220'], ['Supplies + GST', '11'], ['Loan interest', '28'], ['Deposit interest', '200'], ['Production', '60'], ['Depreciation', '167']];
  const tp = wt('c1', 'posted');
  rows.forEach(([a, b], i) => {
    const y = 240 + i * 50, t0 = tn + 0.6 + i * 0.18;
    TXT(String(i + 1), X(90), Y(y), 30, { f: 'KB', align: 'right', col: INK2 }, t0, 0.2);
    TXT(a, X(120), Y(y), 32, { f: 'PH' }, t0 + 0.05, 0.3); numRight(b, X(800), Y(y), 34, t0 + 0.1, { d: 0.25 });
    tickAt(X(860), Y(y - 10), tp + i * 0.22);
  });
  TXT('Debits on the left, credits on the right', X(500), Y(880), 32, { f: 'KB', align: 'center' }, wt('c1', 'Debits'), 1.0);
}

// ----- B: the two cash accounts as T-accounts -----
function blockB(bx, by) {
  const X = x => bx + x, Y = y => by + y;
  const tt = wt('t1', 'transaction');
  cardTitle(X, Y, 'THE CASH ACCOUNTS', tt - 0.3, 640);
  box(X(30), Y(120), 940, 840, tt - 0.1, 0.5);
  TXT('1010 Transaction', X(500), Y(186), 42, { f: 'KB', align: 'center' }, tt, 0.6);
  INK_(line(X(60), Y(206), X(940), Y(206)), { w: 3, amp: 0.8, passes: 1 }, tt + 0.4, 0.3);
  INK_(line(X(500), Y(206), X(500), Y(530)), { w: 3, amp: 0.8, passes: 1 }, tt + 0.5, 0.3);
  TXT('Shares', X(70), Y(252), 32, { f: 'PH' }, wt('t1', 'forty') - 0.3, 0.3); numRight('40,000', X(470), Y(252), 38, wt('t1', 'forty'), { d: 0.4 });
  const ts = wt('t1', 'payments');
  [['Wages', '500'], ['Training', '165'], ['Wood', '110'], ['Power', '44'], ['Rent', '220'], ['Supplies', '11'], ['Interest', '28']].forEach(([a, b], i) => {
    const y = 252 + i * 36, t0 = ts - 0.6 + i * 0.22; TXT(a, X(530), Y(y), 30, { f: 'PH' }, t0, 0.25); numRight(b, X(930), Y(y), 32, t0 + 0.08, { d: 0.2 });
  });
  INK_(line(X(530), Y(520), X(930), Y(520)), { w: 2, amp: 0.8, passes: 1 }, ts + 1.4, 0.2);
  numRight('1,078', X(930), Y(560), 36, ts + 1.5, { d: 0.3 });
  const tb = wt('t1', 'difference');
  INK_(line(X(70), Y(520), X(470), Y(520)), { w: 2, amp: 0.8, passes: 1 }, tb - 0.2, 0.2);
  TXT('Balance', X(70), Y(560), 34, { f: 'KB' }, tb, 0.4); numRight('38,922', X(470), Y(560), 42, wt('t1', 'thirty'), { d: 0.5 });
  MST(ell(X(370), Y(546), 120, 38, -0.2, -0.2 + TAU * 1.05, 50), { w: 6, col: YELD, amp: 1.6 }, wt('t1', 'twenty') + 0.4, 0.4);
  const td = wt('d1', 'deposit');
  TXT('1020 Deposit', X(500), Y(650), 42, { f: 'KB', align: 'center' }, td, 0.6);
  INK_(line(X(60), Y(670), X(940), Y(670)), { w: 3, amp: 0.8, passes: 1 }, td + 0.4, 0.3);
  INK_(line(X(500), Y(670), X(500), Y(840)), { w: 3, amp: 0.8, passes: 1 }, td + 0.5, 0.3);
  TXT('Shares', X(70), Y(714), 32, { f: 'PH' }, wt('d1', 'Sixty') - 0.2, 0.3); numRight('60,000', X(470), Y(714), 38, wt('d1', 'Sixty'), { d: 0.4 });
  TXT('Interest', X(70), Y(752), 32, { f: 'PH' }, wt('d1', 'two') - 0.2, 0.3); numRight('200', X(470), Y(752), 38, wt('d1', 'two'), { d: 0.3 });
  TXT('nothing out', X(715), Y(714), 28, { f: 'PH', align: 'center', col: INK2 }, wt('d1', 'two') + 0.5, 0.4);
  INK_(line(X(70), Y(770), X(470), Y(770)), { w: 2, amp: 0.8, passes: 1 }, wt('d1', 'Sixty', 1) - 0.2, 0.2);
  TXT('Balance', X(70), Y(810), 34, { f: 'KB' }, wt('d1', 'Sixty', 1), 0.4); numRight('60,200', X(470), Y(810), 42, wt('d1', 'Sixty', 1) + 0.2, { d: 0.5 });
  const tg = wt('d1', 'Together');
  TXT('CASH = 38,922 + 60,200 = 99,122', X(500), Y(910), 44, { f: 'KB', align: 'center' }, tg, 1.4);
  MST(ell(X(810), Y(896), 110, 40, -0.2, -0.2 + TAU * 1.05, 50), { w: 7, col: YELD, amp: 2 }, wt('d1', 'ninety') + 0.6, 0.5);
}

// ----- C: the general ledger, 20 balances -----
function blockC(bx, by) {
  const X = x => bx + x, Y = y => by + y;
  const tw = wt('w1', 'Every');
  cardTitle(X, Y, 'THE GENERAL LEDGER', tw - 0.3, 680);
  const L = [['Transaction', '38,922'], ['Deposit', '60,200'], ['GST receivable', '1,050'], ['Raw materials', '40'], ['Finished goods', '50'], ['Machinery', '10,000'], ['Accum. depr.', '(167)'], ['Bank loan', '11,000'], ['Super payable', '60'], ['Share capital', '100,000'], ['Interest income', '200'], ['Wages', '500'], ['Super', '60'], ['Training', '150'], ['Rent', '200'], ['Electricity', '40'], ['Supplies', '10'], ['R&D expenses', '10'], ['Interest exp.', '28'], ['Depreciation', '167']];
  L.forEach(([a, b], i) => {
    const c = i % 4, r = Math.floor(i / 4), x = 40 + c * 232, y = 140 + r * 150, t0 = tw + i * 0.16;
    box(X(x), Y(y), 216, 132, t0, 0.25);
    TXT(a, X(x + 108), Y(y + 50), 26, { f: 'PH', align: 'center' }, t0 + 0.1, 0.3);
    TXT(b, X(x + 108), Y(y + 106), 38, { f: 'KB', align: 'center' }, t0 + 0.2, 0.3);
  });
  MST(ell(X(272), Y(206), 250, 90, -0.1, -0.1 + TAU * 1.05, 60), { w: 6, col: YELD, amp: 1.6 }, tw + 3.6, 0.5);
  TXT('cash', X(520), Y(110), 30, { f: 'PH', col: INK2 }, tw + 3.9, 0.3);
  TXT('20 accounts, 20 balances', X(500), Y(930), 40, { f: 'KB', align: 'center' }, wt('w1', 'Twenty'), 0.9);
}

// ----- D: the cash flow statement, a first look -----
function blockD(bx, by) {
  const X = x => bx + x, Y = y => by + y;
  const tf = wt('f1', 'first');
  cardTitle(X, Y, 'CASH FLOW STATEMENT', tf - 0.3, 720);
  box(X(30), Y(120), 940, 640, tf - 0.1, 0.5);
  TXT('Where did the cash go?', X(500), Y(200), 46, { f: 'KB', align: 'center' }, wt('f1', 'question'), 1.0);
  INK_(line(X(56), Y(230), X(944), Y(230)), { w: 2.4, amp: 0.9, passes: 1 }, wt('f1', 'question') + 1.0, 0.3);
  TXT('Opening cash', X(70), Y(300), 38, { f: 'PH' }, wt('f1', 'started'), 0.4); numRight('100,000', X(930), Y(300), 42, wt('f1', 'hundred'), { d: 0.5 });
  TXT('Cash in: deposit interest', X(70), Y(366), 38, { f: 'PH' }, wt('f1', 'Two') - 0.3, 0.5); numRight('200', X(930), Y(366), 42, wt('f1', 'Two'), { d: 0.3 });
  TXT('Cash out: payments', X(70), Y(432), 38, { f: 'PH' }, wt('f1', 'one', 1) - 0.3, 0.5); numRight('(1,078)', X(930), Y(432), 42, wt('f1', 'seventy'), { d: 0.4 });
  INK_(line(X(56), Y(462), X(944), Y(462)), { w: 2.6, amp: 0.9, passes: 1 }, wt('f1', 'end') - 0.3, 0.3);
  TXT('Closing cash', X(70), Y(524), 46, { f: 'KB' }, wt('f1', 'end'), 0.5); numRight('99,122', X(930), Y(524), 50, wt('f1', 'ninety'), { d: 0.5 });
  MST(ell(X(830), Y(508), 120, 44, -0.2, -0.2 + TAU * 1.05, 60), { w: 7, col: YELD, amp: 2 }, wt('f1', 'tracker') - 0.2, 0.5);
  TXT('= the cash tracker', X(640), Y(600), 36, { f: 'PH' }, wt('f1', 'tracker') - 0.1, 0.6); tickAt(X(900), Y(588), wt('f1', 'tracker') + 0.5);
  TXT('a first look: the full statement comes on Day 4', X(500), Y(700), 28, { f: 'PH', align: 'center', col: INK2 }, wt('f1', 'tracker') + 0.9, 1.0);
}

// ----- E: three boxes, and the puzzle -----
function blockE(bx, by) {
  const X = x => bx + x, Y = y => by + y;
  const tg = wt('g1', 'boxes');
  cardTitle(X, Y, 'THREE BOXES', tg - 0.3, 560);
  box(X(30), Y(120), 940, 820, tg - 0.1, 0.5);
  [['OPERATING', 'running the business', '(878)', 'Operating', 160], ['INVESTING', 'long-lived things, like the machine', '0', 'Investing', 320], ['FINANCING', 'money from owners and lenders', '0', 'Financing', 480]].forEach(([a, d, v, w, y]) => {
    const t0 = wt('g1', w);
    box(X(60), Y(y), 880, 136, t0 - 0.2, 0.3);
    TXT(a, X(90), Y(y + 56), 42, { f: 'KB' }, t0, 0.5);
    TXT(d, X(90), Y(y + 108), 30, { f: 'PH', col: INK2 }, t0 + 0.3, 0.7);
    numRight(v, X(910), Y(y + 84), 48, v === '0' ? wt('g1', 'machine', 1) + 0.6 : wt('g1', 'all'), { d: 0.4 });
  });
  MST(ell(X(830), Y(228), 100, 44, -0.2, -0.2 + TAU * 1.05, 60), { w: 6, col: YELD, amp: 1.8 }, wt('g1', 'all') + 0.4, 0.4);
  TXT('machine and loan: no cash moved (the bank paid the seller)', X(500), Y(660), 28, { f: 'PH', align: 'center', col: INK2 }, wt('g1', 'machine', 1), 1.4);
  const tz = wt('z1', 'puzzle');
  INK_(line(X(56), Y(690), X(944), Y(690)), { w: 2.4, amp: 0.9, passes: 1 }, tz, 0.3);
  TXT('Loss', X(150), Y(760), 40, { f: 'KB', align: 'center' }, wt('z1', 'loss'), 0.4); numRight('(965)', X(400), Y(760), 48, wt('z1', 'nine'), { d: 0.4 });
  TXT('is not', X(500), Y(756), 32, { f: 'PH', align: 'center', col: INK2 }, wt('z1', 'cash') - 0.2, 0.4);
  TXT('Cash fell', X(680), Y(760), 40, { f: 'KB', align: 'center' }, wt('z1', 'cash'), 0.4); numRight('(878)', X(930), Y(760), 48, wt('z1', 'eight'), { d: 0.4 });
  TXT('Profit is not cash: Day 4', X(500), Y(860), 46, { f: 'KB', align: 'center' }, wt('z1', 'Profit'), 0.9);
  MST(bez([X(220), Y(876)], [X(420), Y(882)], [X(620), Y(870)], [X(790), Y(878)]), { w: 20, col: YEL, amp: 1.2 }, wt('z1', 'four') + 0.2, 0.4);
}

function buildPage() { blockA(BX[0], BY[0]); blockB(BX[1], BY[0]); blockC(BX[2], BY[0]); blockD(BX[2], BY[1]); blockE(BX[1], BY[1]); }

// ---------- camera ----------
function camKeys() {
  const B = (c, r, dy = 0) => [BX[c] + 500, BY[r] + 500 + dy];
  const z = 1.04, a = B(0, 0), b = B(1, 0), c = B(2, 0, 50), d = B(2, 1, -80), e = B(1, 1, -20);
  const end = TO + 5;
  return [
    [0, a[0], a[1] - 20, z * 0.97], [ls('c1') + 1.0, a[0], a[1], z], [ls('t1') - 1.0, a[0], a[1], z],
    [ls('t1') - 0.2, a[0] + 260, a[1], z * 0.98, 'whip'], [ls('t1') + 0.8, b[0], b[1] - 80, z * 1.02], [ls('d1') - 0.4, b[0], b[1] - 80, z * 1.02], [ls('d1') + 1.0, b[0], b[1] + 30, z * 1.02], [ls('w1') - 1.0, b[0], b[1] + 30, z * 1.02],
    [ls('w1') - 0.2, b[0] + 260, b[1], z * 0.98, 'whip'], [ls('w1') + 0.8, c[0], c[1], z * 0.98], [ls('f1') - 1.0, c[0], c[1], z * 0.98],
    [ls('f1') - 0.1, c[0], c[1] + 300, z * 0.98, 'whip'], [ls('f1') + 0.9, d[0], d[1], z * 1.04], [ls('g1') - 1.0, d[0], d[1], z * 1.04],
    [ls('g1') - 0.2, d[0] - 260, d[1], z * 0.98, 'whip'], [ls('g1') + 0.8, e[0], e[1] - 60, z * 1.0], [ls('z1') + 0.2, e[0], e[1] + 40, z * 1.0], [TO - 0.2, e[0], e[1] + 40, z * 1.0], [end, e[0], e[1] + 40, z * 1.0]];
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
  GRAIN = document.createElement('canvas'); GRAIN.width = Math.round(4000 * GS); GRAIN.height = Math.round(2100 * GS);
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
