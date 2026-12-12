// Day Two, scene 2B (Sketchnote): how the carpenter's pay is recorded. Five blocks on a snake: accounts -> journal -> income statement -> equity -> balance sheet.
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

// ----- A: the new accounts -----
function blockA(bx, by) {
  const X = x => bx + x, Y = y => by + y;
  const t0 = ls('c1') + 0.1;
  cardTitle(X, Y, 'NEW ACCOUNTS', wt('c1', 'new'), 640);
  box(X(30), Y(130), 940, 500, t0, 0.5);
  TXT('No.', X(70), Y(196), 34, { f: 'PH', col: INK2 }, t0 + 0.4, 0.2);
  TXT('Account name', X(250), Y(196), 34, { f: 'PH', col: INK2 }, t0 + 0.6, 0.35);
  TXT('Type', X(800), Y(196), 34, { f: 'PH', col: INK2 }, t0 + 0.8, 0.25);
  INK_(line(X(56), Y(214), X(944), Y(214)), { w: 2.4, amp: 0.9, passes: 1 }, t0 + 0.9, 0.3);
  const rows = [
    ['6000', 'Wages', 'EXPENSE', wt('c1', 'Wages'), 0],
    ['6010', 'Super expense', 'EXPENSE', wt('c1', 'Superannuation', 0), 0],
    ['2200', 'Super payable', 'LIABILITY', wt('c1', 'Superannuation', 1), 0],
    ['3100', 'Profit for the year', 'EQUITY', wt('c1', 'profit'), 1]];
  rows.forEach(([no, name, type, tn, eq], i) => {
    const y = 290 + i * 100;
    TXT(no, X(66), Y(y), 56, { f: 'KB' }, tn, 0.6);
    TXT(name, X(250), Y(y), 44, { f: 'PH' }, tn + 0.15, 0.8);
    const chip = rrect(X(690), Y(y - 48), 250, 66, 16); FILL(chip, tn + 0.7);
    MRK([chip], { col: eq ? YEL : GRY2, w: 14 }, tn + 0.8, 0.25); INK_(chip, { closed: true, w: 2.4, amp: 0.7, passes: 1 }, tn + 0.7, 0.25);
    TXT(type, X(815), Y(y - 4), 32, { f: 'KB', align: 'center' }, tn + 0.9, 0.35);
    TXT('NEW', X(940), Y(y - 56), 28, { f: 'KB', align: 'center', col: INK2 }, tn + 1.1, 0.25);
    MST(ell(X(940), Y(y - 66), 40, 22, -0.1, -0.1 + TAU * 1.05, 40), { w: 5, col: YELD, amp: 1.5 }, tn + 1.3, 0.3);
    if (i < 3) INK_(line(X(56), Y(y + 36), X(944), Y(y + 36)), { w: 1.8, amp: 0.8, passes: 1, dash: [10, 8], alpha: 0.7 }, tn + 1.0, 0.3);
  });
}

// ----- B: the journal entry -----
function blockB(bx, by) {
  const X = x => bx + x, Y = y => by + y;
  const tj = ls('j1') - 0.2;
  cardTitle(X, Y, 'JOURNAL ENTRY', tj, 640);
  box(X(30), Y(130), 940, 560, tj + 0.3, 0.5);
  TXT('day 2', X(940), Y(188), 36, { f: 'PH', align: 'right', col: INK2 }, tj + 0.8, 0.3);
  TXT('DEBIT', X(280), Y(200), 44, { f: 'KB', align: 'center' }, tj + 0.6, 0.5);
  TXT('CREDIT', X(750), Y(200), 44, { f: 'KB', align: 'center' }, tj + 0.9, 0.5);
  INK_(line(X(56), Y(222), X(944), Y(222)), { w: 2.4, amp: 0.9, passes: 1 }, tj + 1.0, 0.3);
  INK_(line(X(520), Y(160), X(520), Y(560)), { w: 2.6, amp: 0.8, passes: 1 }, tj + 1.1, 0.4);
  // entry 1: pay the wages
  TXT('1', X(64), Y(296), 40, { f: 'KB', col: INK2 }, wt('j1', 'Wages'), 0.2);
  TXT('6000 Wages', X(100), Y(296), 40, { f: 'PH' }, wt('j1', 'Wages'), 0.7);
  numRight('500', X(490), Y(296), 46, wt('j1', 'five'), { d: 0.5 });
  TXT('1010 Bank', X(556), Y(350), 38, { f: 'PH' }, wt('j1', 'transaction'), 0.6);
  numRight('500', X(940), Y(350), 46, wt('j1', 'five', 1), { d: 0.5 });
  INK_(line(X(56), Y(388), X(944), Y(388)), { w: 1.8, amp: 0.8, passes: 1, dash: [10, 8], alpha: 0.7 }, wt('j1', 'right') + 0.4, 0.3);
  // entry 2: owe the super
  TXT('2', X(64), Y(446), 40, { f: 'KB', col: INK2 }, wt('j2', 'expense'), 0.2);
  TXT('6010 Super expense', X(100), Y(446), 38, { f: 'PH' }, wt('j2', 'expense'), 0.8);
  numRight('60', X(490), Y(446), 46, wt('j2', 'sixty'), { d: 0.4 });
  TXT('2200 Super payable', X(556), Y(500), 36, { f: 'PH' }, wt('j2', 'owe'), 0.8);
  numRight('60', X(940), Y(500), 46, wt('j2', 'sixty', 1), { d: 0.4 });
  // totals
  const te = wt('j3', 'Debits');
  INK_(line(X(56), Y(536), X(944), Y(536)), { w: 2.6, amp: 0.9, passes: 1 }, te - 0.3, 0.4);
  numRight('560', X(490), Y(600), 50, te, { d: 0.6 });
  numRight('560', X(940), Y(600), 50, wt('j3', 'Credits'), { d: 0.6 });
  TXT('=', X(520), Y(598), 62, { f: 'KB', align: 'center' }, wt('j3', 'balances') - 0.4, 0.3);
  MST(ell(X(520), Y(580), 40, 34, 0, TAU * 1.05, 40), { w: 6, col: YELD, amp: 1.5 }, wt('j3', 'balances'), 0.45);
  sparks(X(890), Y(640), 22, 40, [-1.2, -0.7, -0.2], wt('j3', 'balances') + 0.4);
}

// ----- C: the income statement -----
function blockC(bx, by) {
  const X = x => bx + x, Y = y => by + y;
  const ti = wt('i1', 'income') - 0.2;
  cardTitle(X, Y, 'INCOME STATEMENT', wt('i1', 'income'), 700);
  box(X(30), Y(120), 940, 560, ti, 0.5);
  TXT('Amazing Stools Limited', X(500), Y(186), 44, { f: 'KB', align: 'center' }, ti + 0.5, 1.0);
  TXT('for day 2', X(500), Y(232), 36, { f: 'PH', align: 'center', col: INK2 }, ti + 1.3, 0.5);
  INK_(line(X(56), Y(256), X(944), Y(256)), { w: 2.4, amp: 0.9, passes: 1 }, ti + 1.6, 0.3);
  const tw = wt('i1', 'Wages');
  TXT('Wages', X(70), Y(334), 46, { f: 'PH' }, tw, 0.5);
  numRight('500', X(930), Y(334), 48, wt('i1', 'Five'), { d: 0.5 });
  TXT('Superannuation', X(70), Y(414), 46, { f: 'PH' }, wt('i1', 'superannuation'), 0.9);
  numRight('60', X(930), Y(414), 48, wt('i1', 'plus') + 0.1, { d: 0.4 });
  const tt = wt('i1', 'Total');
  INK_(line(X(56), Y(446), X(944), Y(446)), { w: 2.6, amp: 0.9, passes: 1 }, tt - 0.4, 0.4);
  TXT('Total expenses', X(70), Y(508), 46, { f: 'KB' }, tt, 0.8);
  numRight('560', X(930), Y(508), 50, tt + 0.6, { d: 0.6 });
  const tl = wt('i1', 'loss');
  TXT('Loss for the year', X(70), Y(606), 50, { f: 'KB' }, tl, 0.9);
  numRight('(560)', X(930), Y(606), 56, tl + 0.7, { d: 0.7 });
  MST(bez([X(560), Y(630)], [X(680), Y(640)], [X(820), Y(624)], [X(950), Y(636)]), { w: 28, col: YEL, amp: 1.2 }, tl + 1.5, 0.35);
}

// ----- D: equity (profit for the year joins share capital) -----
function blockD(bx, by) {
  const X = x => bx + x, Y = y => by + y;
  const te = ls('e1');
  cardTitle(X, Y, 'EQUITY', te, 420);
  box(X(30), Y(120), 940, 520, te + 0.1, 0.5);
  const tp = wt('e1', 'profit');
  TXT('3100 Profit for the year', X(70), Y(400), 42, { f: 'PH' }, tp + 0.2, 1.0);
  numRight('(560)', X(930), Y(400), 50, tp + 1.0, { d: 0.6 });
  const ts = wt('e1', 'hundred');
  TXT('3000 Share capital', X(70), Y(300), 42, { f: 'PH' }, ts, 0.9);
  numRight('100,000', X(930), Y(300), 50, ts + 0.5, { d: 0.7 });
  INK_(line(X(56), Y(440), X(944), Y(440)), { w: 2.6, amp: 0.9, passes: 1 }, wt('e1', 'leaves') - 0.5, 0.4);
  const tl = wt('e1', 'leaves');
  TXT('Total equity', X(70), Y(520), 46, { f: 'KB' }, tl - 0.2, 0.8);
  numRight('99,440', X(930), Y(520), 54, tl + 0.5, { d: 0.7 });
  MST(bez([X(560), Y(544)], [X(680), Y(552)], [X(820), Y(536)], [X(950), Y(548)]), { w: 28, col: YEL, amp: 1.2 }, tl + 1.4, 0.35);
  // the loss flows in from the income statement (block C, above)
  const a = bez([BX[2] + 930 + 20, BY[0] + 650], [BX[2] + 1060, BY[0] + 800], [BX[2] + 1060, BY[1] + 330], [X(950), Y(404)]);
  MST(a, { w: 20, col: YEL, amp: 1 }, wt('e1', 'flows'), 0.9);
  inkArrow(a, { w: 3.4, amp: 1, head: 20 }, wt('e1', 'flows'), 0.9);
}

// ----- E: the balance sheet -----
function blockE(bx, by) {
  const X = x => bx + x, Y = y => by + y;
  const tb = wt('b1', 'balance');
  cardTitle(X, Y, 'BALANCE SHEET', tb, 640);
  box(X(30), Y(120), 940, 560, tb - 0.2, 0.5);
  TXT('Amazing Stools Limited', X(500), Y(184), 42, { f: 'KB', align: 'center' }, tb + 0.4, 1.0);
  TXT('at the end of day 2', X(500), Y(228), 34, { f: 'PH', align: 'center', col: INK2 }, tb + 1.2, 0.5);
  const tc = wt('b1', 'Cash');
  TXT('ASSETS', X(265), Y(296), 40, { f: 'KB', align: 'center' }, tc - 0.2, 0.5);
  TXT('LIABILITIES & EQUITY', X(735), Y(296), 32, { f: 'KB', align: 'center' }, wt('b1', 'We') - 0.2, 0.9);
  INK_(line(X(56), Y(318), X(944), Y(318)), { w: 2.4, amp: 0.9, passes: 1 }, tc, 0.3);
  INK_(line(X(500), Y(260), X(500), Y(600)), { w: 2.6, amp: 0.8, passes: 1 }, tc + 0.3, 0.4);
  const t1 = wt('b1', 'thirty');
  TXT('Transaction', X(60), Y(380), 40, { f: 'PH' }, t1 - 0.2, 0.7);
  numRight('39,500', X(480), Y(380), 46, t1 + 0.5, { d: 0.6 });
  const t2 = wt('b1', 'sixty', 0);
  TXT('Deposit', X(60), Y(450), 40, { f: 'PH' }, t2 - 0.3, 0.5);
  numRight('60,000', X(480), Y(450), 46, t2 + 0.2, { d: 0.6 });
  const tw = wt('b1', 'owe');
  TXT('Super payable', X(540), Y(380), 38, { f: 'PH' }, tw, 0.8);
  numRight('60', X(940), Y(380), 44, wt('b1', 'sixty', 1), { d: 0.4 });
  const te = wt('b1', 'Equity');
  TXT('Equity', X(540), Y(450), 40, { f: 'PH' }, te, 0.5);
  numRight('99,440', X(940), Y(450), 46, te + 0.6, { d: 0.7 });
  const tm = wt('b1', 'Both');
  INK_(line(X(56), Y(520), X(944), Y(520)), { w: 2.6, amp: 0.9, passes: 1 }, tm - 0.5, 0.4);
  numRight('99,500', X(480), Y(586), 50, tm, { d: 0.7 });
  numRight('99,500', X(940), Y(586), 50, tm + 0.5, { d: 0.7 });
  TXT('=', X(520), Y(584), 62, { f: 'KB', align: 'center' }, tm + 1.2, 0.3);
  MST(ell(X(720), Y(572), 290, 56, -0.3, -0.3 + TAU * 1.05, 90), { w: 8, col: YELD, amp: 2.4 }, tm + 1.6, 0.7);
  // equity flows in from block D
  const a = bez([BX[2] + 20, BY[1] + 540], [BX[2] - 60, BY[1] + 560], [BX[1] + 1010, BY[1] + 520], [X(950), Y(454)]);
  MST(a, { w: 18, col: YEL, amp: 1 }, te + 0.2, 0.6); inkArrow(a, { w: 3.2, amp: 1, head: 18 }, te + 0.2, 0.6);
}

function buildPage() {
  blockA(BX[0], BY[0]); blockB(BX[1], BY[0]); blockC(BX[2], BY[0]); blockD(BX[2], BY[1]); blockE(BX[1], BY[1]);
}

// ---------- camera ----------
function camKeys() {
  const B = (c, r, dy = 60) => [BX[c] + 500, BY[r] + 320 + dy];
  const z = 1.32, a = B(0, 0), b = B(1, 0), c = B(2, 0), d = B(2, 1), e = B(1, 1);
  const end = TO + 5;
  return [
    [0, a[0], a[1], z * 0.95], [ls('c1') + 0.6, a[0], a[1], z], [wt('c1', 'profit') + 2.0, a[0], a[1], z * 1.02],
    [ls('j1') - 0.2, a[0], a[1], z * 1.02], [ls('j1') + 1.0, b[0], b[1], z], [wt('j3', 'balances') + 1.0, b[0], b[1], z * 1.04],
    [ls('i1') - 0.2, b[0], b[1], z * 1.04, 'whip'], [ls('i1') + 1.0, c[0], c[1] - 20, z], [wt('i1', 'loss') + 2.0, c[0], c[1] - 20, z * 1.04],
    [ls('e1') - 0.2, c[0], c[1] - 20, z * 1.04], [wt('e1', 'flows') + 0.2, c[0] + 140, (c[1] + d[1]) / 2, 0.95], [wt('e1', 'profit') + 1.6, d[0], d[1] - 20, z],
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
