// July (Episode 2), scene 13B (Sketchnote): the income statement (grouped), the loss flowing into the balance sheet, and the statement of changes in equity reconciling to balance sheet equity.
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

const doc = (x, y, t0) => INK_([[x, y], [x + 16, y], [x + 24, y + 8], [x + 24, y + 30], [x, y + 30], [x, y]], { w: 2, amp: 0.4, passes: 1 }, t0, 0.3);
function arr(x0, y0, x1, y1, t0, bend = 0, d = 0.8) {
  const mx = (x0 + x1) / 2, my = (y0 + y1) / 2 - bend;
  MST(bez([x0, y0], [mx, my], [mx, my], [x1, y1]), { w: 9, col: YELD, amp: 1.2 }, t0, d);
  const a = Math.atan2(y1 - my, x1 - mx), h = 26;
  INK_([[x1 - h * Math.cos(a - 0.45), y1 - h * Math.sin(a - 0.45)], [x1, y1], [x1 - h * Math.cos(a + 0.45), y1 - h * Math.sin(a + 0.45)]], { w: 4, amp: 0.5, passes: 1 }, t0 + d, 0.2);
}
const ROW = (X, Y, label, v, y, tl, tv, o = {}) => { TXT(label, X(o.ind ?? 90), Y(y), o.size ?? 34, { f: o.bold ? 'KB' : 'PH', col: o.col }, tl, 0.35); if (v) numRight(v, X(o.vx ?? 900), Y(y), o.size ?? 34, tv ?? tl + 0.2, { d: 0.3, col: o.vcol }); };
const NOTE = (X, Y, s, y, t0, x = 130) => TXT(s, X(x), Y(y), 24, { f: 'PH', col: INK2 }, t0, 0.5);

// ----- A: the income statement, grouped -----
const A_LOSS_Y = 905;
function blockA(bx, by) {
  const X = x => bx + x, Y = y => by + y;
  const tn = ls('i1');
  cardTitle(X, Y, 'INCOME STATEMENT', tn, 640);
  box(X(30), Y(120), 940, 860, tn + 0.2, 0.5);
  TXT('Amazing Stools Limited, July', X(500), Y(180), 34, { f: 'PH', align: 'center', col: INK2 }, wt('i1', 'income') + 0.2, 0.8);
  TXT('10 trial balance rows, grouped into 6 lines', X(500), Y(222), 26, { f: 'PH', align: 'center', col: INK2 }, wt('i1', 'groups') - 0.2, 0.8);
  TXT('$', X(900), Y(268), 30, { f: 'KB', align: 'right' }, wt('i1', 'groups'), 0.3);
  const tI = wt('i1', 'trial');
  ROW(X, Y, 'Income', null, 300, tI - 0.4, null, { bold: true, ind: 70 });
  ROW(X, Y, 'Interest income', '200', 346, tI, tI + 0.3); doc(X(56), Y(322), tI + 0.2);
  ROW(X, Y, 'Expenses', null, 410, wt('g1', 'Wages') - 0.5, null, { bold: true, ind: 70 });
  const G = [['Employee costs', '(710)', 'wages 500, super 60, training 150', wt('g1', 'Wages'), wt('g1', 'employee')],
    ['Premises', '(240)', 'rent 200, electricity 40', wt('g1', 'Rent'), wt('g1', 'premises')],
    ['Workshop', '(20)', 'supplies 10, R&D 10', wt('g1', 'Supplies'), wt('g1', 'workshop')],
    ['Depreciation', '(167)', 'the machine, one month', wt('g1', 'depreciation'), wt('g1', 'depreciation') + 0.3],
    ['Finance costs', '(28)', 'loan interest', wt('g1', 'interest'), wt('g1', 'finance')]];
  G.forEach(([a, v, n, tN, tL], i) => {
    const y = 458 + i * 70;
    NOTE(X, Y, n, y + 24, tN - 0.2); doc(X(56), Y(y - 24), tN);
    ROW(X, Y, a, v, y, tL - 0.1, tL + 0.2);
  });
  INK_(line(X(56), Y(822), X(944), Y(822)), { w: 2.4, amp: 0.9, passes: 1 }, ls('l1') - 0.2, 0.3);
  ROW(X, Y, 'Total expenses', '(1,165)', 860, wt('l1', 'eleven') - 0.3, wt('l1', 'eleven'), { ind: 70 });
  TXT('Loss for July', X(70), Y(A_LOSS_Y + 40), 42, { f: 'KB' }, wt('l1', 'loss') - 0.2, 0.5);
  numRight('(965)', X(900), Y(A_LOSS_Y + 40), 44, wt('l1', 'nine') - 0.1, { d: 0.5 });
  MST(ell(X(830), Y(A_LOSS_Y + 26), 120, 36, -0.2, -0.2 + TAU * 1.05, 60), { w: 6, col: YELD, amp: 1.6 }, wt('l1', 'nine') + 0.6, 0.5);
}

// ----- B: the balance sheet -----
const B_LOSS_Y = 840, B_EQ_Y = 892;
function blockB(bx, by) {
  const X = x => bx + x, Y = y => by + y;
  const tb = ls('b1');
  cardTitle(X, Y, 'BALANCE SHEET', tb - 0.3, 600);
  box(X(30), Y(120), 940, 960, tb - 0.1, 0.5);
  TXT('Amazing Stools Limited, at 31 July', X(500), Y(180), 34, { f: 'PH', align: 'center', col: INK2 }, wt('b1', 'balance') + 0.2, 0.8);
  TXT('$', X(900), Y(226), 30, { f: 'KB', align: 'right' }, wt('b1', 'Assets') - 0.2, 0.3);
  ROW(X, Y, 'Assets', null, 262, wt('b1', 'Assets') - 0.1, null, { bold: true, ind: 70 });
  ROW(X, Y, 'Cash', '99,122', 308, wt('b1', 'cash')); NOTE(X, Y, 'transaction 38,922 + deposit 60,200', 336, wt('b1', 'cash') + 0.3, 110);
  ROW(X, Y, 'GST receivable', '1,050', 380, wt('b1', 'GST'));
  ROW(X, Y, 'Inventory', '90', 426, wt('b1', 'inventory')); NOTE(X, Y, 'wood 40 + stools 50', 454, wt('b1', 'inventory') + 0.3, 110);
  ROW(X, Y, 'Machine', '9,833', 498, wt('b1', 'machine')); NOTE(X, Y, '10,000 less depreciation 167', 526, wt('b1', 'machine') + 0.3, 110);
  INK_(line(X(600), Y(546), X(944), Y(546)), { w: 2.2, amp: 0.9, passes: 1 }, wt('b1', 'Total') - 0.3, 0.3);
  ROW(X, Y, 'Total assets', '110,095', 586, wt('b1', 'Total'), wt('b1', 'ninety') - 0.2, { bold: true, ind: 70 });
  ROW(X, Y, 'Liabilities', null, 648, ls('q1') - 0.2, null, { bold: true, ind: 70 });
  ROW(X, Y, 'Bank loan', '11,000', 692, wt('q1', 'bank'));
  ROW(X, Y, 'Super payable', '60', 736, wt('q1', 'super'));
  ROW(X, Y, 'Equity', null, 796 - 0, wt('q1', 'equity') - 0.1, null, { bold: true, ind: 70 });
  ROW(X, Y, 'Share capital (opening balance)', '100,000', B_LOSS_Y - 0, wt('q1', 'Share'), null, { size: 32 });
  // the loss arrives from the income statement
  ROW(X, Y, 'Loss for July', '(965)', B_LOSS_Y + 44, wt('q1', 'flows') + 0.9, wt('q1', 'into') + 0.2);
  INK_(line(X(600), Y(B_LOSS_Y + 64), X(944), Y(B_LOSS_Y + 64)), { w: 2.2, amp: 0.9, passes: 1 }, wt('q1', 'into') + 0.5, 0.3);
  ROW(X, Y, 'Total equity', '99,035', B_LOSS_Y + 102, wt('q1', 'into') + 0.6, wt('q1', 'into') + 0.9, { bold: true, ind: 70 });
  INK_(line(X(600), Y(B_LOSS_Y + 126), X(944), Y(B_LOSS_Y + 126)), { w: 2.6, amp: 0.9, passes: 1 }, ls('k1') - 0.3, 0.3);
  ROW(X, Y, 'Total liabilities and equity', '110,095', B_LOSS_Y + 170, ls('k1'), wt('k1', 'ninety') - 0.2, { bold: true, ind: 70, size: 34 });
  tickAt(X(930), Y(B_LOSS_Y + 154), wt('k1', 'balances'));
  tickAt(X(930), Y(570), wt('k1', 'balances') + 0.2);
  MST(ell(X(820), Y(B_LOSS_Y + 88), 130, 34, -0.2, -0.2 + TAU * 1.05, 60), { w: 6, col: YELD, amp: 1.6 }, wt('r1', 'Ninety') - 0.2, 0.5);
}

// ----- C: the statement of changes in equity, and the counters idea -----
function blockC(bx, by) {
  const X = x => bx + x, Y = y => by + y;
  const te = ls('e1');
  cardTitle(X, Y, 'CHANGES IN EQUITY', te - 0.3, 640);
  box(X(30), Y(120), 940, 500, te - 0.1, 0.5);
  TXT('Amazing Stools Limited, July', X(500), Y(180), 34, { f: 'PH', align: 'center', col: INK2 }, wt('e1', 'statement') + 0.2, 0.8);
  TXT('$', X(900), Y(232), 30, { f: 'KB', align: 'right' }, wt('e1', 'Opening') - 0.2, 0.3);
  ROW(X, Y, 'Opening balance, 1 July', '100,000', 290, wt('e1', 'Opening'), wt('e1', 'hundred') - 0.1);
  ROW(X, Y, 'Loss for July', '(965)', 350, wt('e1', 'Less'), wt('e1', 'loss') + 0.1);
  INK_(line(X(600), Y(376), X(944), Y(376)), { w: 2.4, amp: 0.9, passes: 1 }, wt('e1', 'Equity', 1) - 0.2, 0.3);
  ROW(X, Y, 'Equity at 31 July', '99,035', 426, wt('e1', 'Equity', 1), wt('e1', 'ninety') - 0.1, { bold: true, ind: 70, size: 38 });
  MST(ell(X(820), Y(412), 130, 38, -0.2, -0.2 + TAU * 1.05, 60), { w: 6, col: YELD, amp: 1.6 }, wt('r1', 'matches'), 0.5);
  TXT('= balance sheet equity', X(500), Y(520), 34, { f: 'KB', align: 'center' }, wt('r1', 'matches') + 0.2, 0.8);
  TXT('100,000 less 965 = 99,035', X(500), Y(570), 30, { f: 'PH', align: 'center', col: INK2 }, wt('r1', 'One') - 0.1, 1.4);
  tickAt(X(800), Y(508), wt('r1', 'Ninety'));
  // the counters idea
  const tc = ls('c1');
  box(X(30), Y(680), 940, 340, tc - 0.2, 0.5);
  TXT('FOR ENGINEERS', X(500), Y(740), 32, { f: 'KB', align: 'center', col: INK2 }, tc, 0.5);
  box(X(80), Y(780), 360, 140, wt('c1', 'counters') - 0.2, 0.4);
  TXT('income, expenses', X(260), Y(838), 30, { f: 'KB', align: 'center' }, wt('c1', 'counters'), 0.5);
  TXT('counters for one month', X(260), Y(886), 26, { f: 'PH', align: 'center', col: INK2 }, wt('c1', 'counters') + 0.3, 0.6);
  box(X(560), Y(780), 360, 140, wt('c1', 'rolls') - 0.2, 0.4);
  TXT('equity', X(740), Y(838), 32, { f: 'KB', align: 'center' }, wt('c1', 'equity'), 0.5);
  TXT('the running total', X(740), Y(886), 26, { f: 'PH', align: 'center', col: INK2 }, wt('c1', 'running'), 0.6);
  arr(X(450), Y(850), X(548), Y(850), wt('c1', 'rolls'), 0, 0.5);
  TXT('next: where did the money go?', X(500), Y(980), 30, { f: 'PH', align: 'center', col: INK2 }, wt('n1', 'where'), 0.8);
}

function buildPage() {
  blockA(BX[0], BY[0]); blockB(BX[1], BY[0]); blockC(BX[2], BY[0]);
  // the loss flows from the income statement into balance sheet equity
  arr(BX[0] + 975, BY[0] + A_LOSS_Y + 26, BX[1] + 60, BY[0] + B_LOSS_Y + 34, wt('q1', 'flows') - 0.1, -90, 1.0);
  // changes in equity closing figure ties back to balance sheet equity
  arr(BX[2] + 40, BY[0] + 412, BX[1] + 975, BY[0] + B_LOSS_Y + 92, wt('r1', 'matches') + 0.3, -120, 0.9);
}

// ---------- camera ----------
function camKeys() {
  const a = [BX[0] + 500, BY[0] + 540], b = [BX[1] + 500, BY[0] + 580], c = [BX[2] + 500, BY[0] + 400], c2 = [BX[2] + 500, BY[0] + 760];
  const ab = [(a[0] + b[0]) / 2, BY[0] + 600], bc = [(b[0] + c[0]) / 2, BY[0] + 600];
  const z = 0.92, zw = 0.84, end = TO + 5;
  return [
    [0, a[0], a[1] - 30, z], [ls('l1') - 0.4, a[0], a[1], z], [ls('b1') - 1.0, a[0], a[1] + 20, z],
    [ls('b1') - 0.2, b[0], b[1] - 60, z, 'whip'], [ls('q1') + 1.5, b[0], b[1], z],
    [wt('q1', 'flows') - 0.5, ab[0], ab[1], zw], [ls('k1') - 0.6, ab[0], ab[1], zw], [ls('k1') + 0.4, b[0], b[1] + 20, z],
    [ls('e1') - 0.8, b[0], b[1] + 20, z], [ls('e1') + 0.1, c[0], c[1], z * 1.05, 'whip'],
    [ls('r1') - 0.1, c[0], c[1], z * 1.05], [wt('r1', 'matches') + 0.2, bc[0], bc[1], zw], [ls('c1') - 0.6, bc[0], bc[1], zw],
    [ls('c1') + 0.4, c2[0], c2[1], z], [TO - 0.2, c2[0], c2[1] + 10, z], [end, c2[0], c2[1] + 10, z]];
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
