// Day Two, scene 8B (Sketchnote): making 50 stools; 50 kg of wood to finished goods, 10 kg of test stools to R&D expenses. Blocks: entries -> inventory -> income statement -> balance sheet.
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
const BX = [100, 1180, 2260], BY = [90, 1010];
function numRight(s, x, y, size, t, o = {}) { return TXT(s, x, y, size, { f: 'KB', align: 'right', ...o }, t, o.d); }
const cardTitle = (X, Y, label, t, w = 600) => ribbon(X(500), Y(50), w, 70, label, 46, t, { d: 0.5, td: 0.9 });

// ----- A: new accounts and two entries -----
function blockA(bx, by) {
  const X = x => bx + x, Y = y => by + y;
  const tn = ls('c1');
  cardTitle(X, Y, 'THE ENTRIES', tn, 580);
  box(X(30), Y(120), 940, 760, tn + 0.2, 0.5);
  TXT('NEW ACCOUNTS', X(60), Y(176), 36, { f: 'KB' }, wt('c1', 'new'), 0.7);
  [['1410 Finished goods', 'ASSET', wt('c1', 'Finished'), wt('c1', 'asset'), 232], ['6060 R&D expenses', 'EXPENSE', wt('c1', 'expenses') - 0.9, wt('c1', 'expenses'), 288]].forEach(([nm, ty, tt, te, y]) => {
    TXT(nm, X(70), Y(y), 38, { f: 'PH' }, tt, 0.8);
    const chip = rrect(X(620), Y(y - 40), 240, 54, 14); FILL(chip, te); MRK([chip], { col: GRY2, w: 12 }, te + 0.1, 0.25); INK_(chip, { closed: true, w: 2.4, amp: 0.7, passes: 1 }, te, 0.25);
    TXT(ty, X(740), Y(y - 4), 28, { f: 'KB', align: 'center' }, te + 0.2, 0.35);
    TXT('NEW', X(890), Y(y - 6), 28, { f: 'KB', col: INK2 }, te + 0.4, 0.25);
    MST(ell(X(912), Y(y - 14), 40, 22, -0.1, -0.1 + TAU * 1.05, 40), { w: 5, col: YELD, amp: 1.5 }, te + 0.6, 0.3);
  });
  INK_(line(X(56), Y(322), X(944), Y(322)), { w: 2.4, amp: 0.9, passes: 1 }, wt('c1', 'experiments'), 0.3);
  const tj = ls('j1');
  TXT('JOURNAL ENTRIES', X(60), Y(374), 36, { f: 'KB' }, tj, 0.8);
  TXT('day 2', X(940), Y(374), 34, { f: 'PH', align: 'right', col: INK2 }, tj + 0.9, 0.3);
  TXT('DEBIT', X(280), Y(428), 40, { f: 'KB', align: 'center' }, tj + 0.7, 0.5);
  TXT('CREDIT', X(750), Y(428), 40, { f: 'KB', align: 'center' }, tj + 1.0, 0.5);
  INK_(line(X(56), Y(448), X(944), Y(448)), { w: 2.4, amp: 0.9, passes: 1 }, tj + 1.1, 0.3);
  INK_(line(X(520), Y(392), X(520), Y(800)), { w: 2.6, amp: 0.8, passes: 1 }, tj + 1.2, 0.4);
  // entry 1: production
  TXT('1410 Finished goods', X(60), Y(500), 36, { f: 'PH' }, wt('j1', 'Finished'), 0.7); numRight('50', X(490), Y(500), 42, wt('j1', 'fifty'), { d: 0.3 });
  TXT('1400 Raw materials', X(556), Y(548), 36, { f: 'PH' }, wt('j1', 'Raw'), 0.7); numRight('50', X(940), Y(548), 42, wt('j1', 'fifty', 1), { d: 0.3 });
  TXT('wood now in the stools: still an asset', X(500), Y(598), 28, { f: 'PH', align: 'center', col: INK2 }, wt('j1', 'wood'), 1.2);
  INK_(line(X(56), Y(616), X(944), Y(616)), { w: 1.8, amp: 0.9, passes: 1 }, wt('j1', 'asset') + 0.3, 0.3);
  // entry 2: research
  TXT('6060 R&D expenses', X(60), Y(670), 36, { f: 'PH' }, wt('j2', 'becomes'), 0.7); numRight('10', X(490), Y(670), 42, wt('j2', 'ten'), { d: 0.3 });
  TXT('1400 Raw materials', X(556), Y(718), 36, { f: 'PH' }, wt('j2', 'raw'), 0.7); numRight('10', X(940), Y(718), 42, wt('j2', 'ten', 1), { d: 0.3 });
  TXT('test stools in the bin: nothing left to own', X(500), Y(770), 28, { f: 'PH', align: 'center', col: INK2 }, wt('j2', 'bin'), 1.4);
  MST(bez([X(160), Y(784)], [X(400), Y(792)], [X(600), Y(778)], [X(840), Y(788)]), { w: 20, col: YEL, amp: 1.2 }, wt('j2', 'own') + 0.2, 0.35);
  const tb = wt('j2', 'right') + 0.3;
  INK_(line(X(56), Y(806), X(944), Y(806)), { w: 2.6, amp: 0.9, passes: 1 }, tb, 0.3);
  numRight('60', X(490), Y(852), 44, tb + 0.2, { d: 0.4 });
  numRight('60', X(940), Y(852), 44, tb + 0.5, { d: 0.4 });
  TXT('=', X(520), Y(850), 54, { f: 'KB', align: 'center' }, tb + 0.8, 0.3);
}

// ----- D: the inventory panel -----
function blockD(bx, by) {
  const X = x => bx + x, Y = y => by + y;
  const tn = ls('i1');
  cardTitle(X, Y, 'INVENTORY', tn - 0.3, 460);
  box(X(30), Y(120), 940, 430, tn - 0.1, 0.5);
  TXT('Raw materials (wood)', X(70), Y(214), 40, { f: 'KB' }, tn + 0.1, 0.7);
  numRight('100', X(640), Y(214), 44, wt('i1', 'hundred') - 0.2, { d: 0.3 });
  TXT('>', X(700), Y(212), 40, { f: 'KB', align: 'center' }, wt('i1', 'hundred') + 0.1, 0.2);
  numRight('40', X(900), Y(214), 48, wt('i1', 'forty'), { d: 0.3 });
  INK_(line(X(560), Y(196), X(650), Y(204)), { w: 4, amp: 1.2, passes: 1 }, wt('i1', 'forty') + 0.2, 0.3);
  TXT('Finished goods (stools)', X(70), Y(300), 40, { f: 'KB' }, wt('i1', 'finished'), 0.7);
  numRight('0', X(640), Y(300), 44, wt('i1', 'finished') + 0.4, { d: 0.2 });
  TXT('>', X(700), Y(298), 40, { f: 'KB', align: 'center' }, wt('i1', 'fifty') - 0.2, 0.2);
  numRight('50', X(900), Y(300), 48, wt('i1', 'fifty'), { d: 0.3 });
  MST(ell(X(860), Y(284), 70, 40, -0.2, -0.2 + TAU * 1.05, 50), { w: 6, col: YELD, amp: 1.6 }, wt('i1', 'fifty') + 0.4, 0.4);
  const td = wt('i1', 'dollar');
  TXT('$1 of wood per stool', X(500), Y(396), 40, { f: 'KB', align: 'center' }, td - 0.3, 0.8);
  TXT('simplified: labour and power stay as expenses', X(500), Y(456), 30, { f: 'PH', align: 'center', col: INK2 }, td + 0.6, 1.2);
  TXT('(10 kg went to R&D)', X(500), Y(510), 28, { f: 'PH', align: 'center', col: INK2 }, td + 1.6, 0.8);
}

// ----- B: the income statement -----
function blockB(bx, by) {
  const X = x => bx + x, Y = y => by + y;
  const ti = wt('s1', 'income') - 0.2;
  cardTitle(X, Y, 'INCOME STATEMENT', wt('s1', 'income'), 700);
  box(X(30), Y(120), 940, 760, ti, 0.5);
  TXT('Amazing Stools Limited', X(500), Y(186), 44, { f: 'KB', align: 'center' }, ti + 0.5, 1.0);
  TXT('for day 2', X(500), Y(232), 36, { f: 'PH', align: 'center', col: INK2 }, ti + 1.3, 0.5);
  INK_(line(X(56), Y(256), X(944), Y(256)), { w: 2.4, amp: 0.9, passes: 1 }, ti + 1.6, 0.3);
  const tr = ti + 1.6;
  [['Wages', '500', 306], ['Superannuation', '60', 352], ['Training', '150', 398], ['Rent', '200', 444], ['Electricity', '40', 490], ['Workshop supplies', '10', 536]].forEach(([a, b, y], i) => {
    TXT(a, X(70), Y(y), 38, { f: 'PH' }, tr + i * 0.18, 0.3); numRight(b, X(930), Y(y), 40, tr + i * 0.18 + 0.1, { d: 0.25 });
  });
  const t1 = wt('s1', 'research');
  TXT('R&D expenses', X(70), Y(586), 40, { f: 'KB' }, t1, 0.5); numRight('10', X(930), Y(586), 44, wt('s1', 'ten'), { d: 0.3 });
  TXT('NEW', X(350), Y(582), 26, { f: 'KB', col: INK2 }, t1 + 0.5, 0.25);
  MST(bez([X(60), Y(602)], [X(400), Y(608)], [X(700), Y(596)], [X(940), Y(604)]), { w: 20, col: YEL, amp: 1.2 }, t1 + 0.8, 0.3);
  INK_(line(X(56), Y(614), X(944), Y(614)), { w: 2.6, amp: 0.9, passes: 1 }, wt('s1', 'ten') + 0.3, 0.3);
  TXT('Total expenses', X(70), Y(664), 44, { f: 'KB' }, wt('s1', 'ten') + 0.5, 0.5); numRight('970', X(930), Y(664), 48, wt('s1', 'seventy') - 0.3, { d: 0.4 });
  const tl = wt('s1', 'loss');
  TXT('Loss for the year', X(70), Y(740), 50, { f: 'KB' }, tl, 0.8);
  numRight('(970)', X(930), Y(740), 56, wt('s1', 'seventy') - 0.1, { d: 0.6 });
  MST(ell(X(840), Y(724), 110, 44, -0.2, -0.2 + TAU * 1.05, 60), { w: 7, col: YELD, amp: 2 }, wt('s1', 'seventy') + 0.6, 0.5);
  TXT('the 50 stools: not an expense until sold (Day 3)', X(500), Y(802), 28, { f: 'PH', col: INK2, align: 'center' }, wt('s1', 'sold') - 1.2, 1.2);
  TXT('Research is always an expense; some development can be an asset (not test stools in the bin)', X(500), Y(852), 22, { f: 'PH', col: INK2, align: 'center' }, wt('s1', 'sold') + 0.2, 1.4);
}

// ----- C: the balance sheet -----
function blockC(bx, by) {
  const X = x => bx + x, Y = y => by + y;
  const tb = wt('b1', 'balance');
  cardTitle(X, Y, 'BALANCE SHEET', tb, 640);
  box(X(30), Y(120), 940, 700, tb - 0.2, 0.5);
  TXT('Amazing Stools Limited', X(500), Y(184), 42, { f: 'KB', align: 'center' }, tb + 0.4, 1.0);
  TXT('at the end of day 2', X(500), Y(228), 34, { f: 'PH', align: 'center', col: INK2 }, tb + 1.2, 0.5);
  const t0 = tb + 1.0;
  TXT('ASSETS', X(265), Y(296), 40, { f: 'KB', align: 'center' }, t0, 0.5);
  TXT('LIABILITIES & EQUITY', X(735), Y(296), 32, { f: 'KB', align: 'center' }, t0 + 0.2, 0.9);
  INK_(line(X(56), Y(318), X(944), Y(318)), { w: 2.4, amp: 0.9, passes: 1 }, t0 + 0.4, 0.3);
  INK_(line(X(500), Y(260), X(500), Y(780)), { w: 2.6, amp: 0.8, passes: 1 }, t0 + 0.6, 0.4);
  const tq = t0 + 0.7;
  [['Transaction', '38,950', 366], ['Deposit', '60,000', 418], ['Machinery', '10,000', 470]].forEach(([a, b, y], i) => { TXT(a, X(60), Y(y), 34, { f: 'PH' }, tq + i * 0.25, 0.3); numRight(b, X(480), Y(y), 40, tq + i * 0.25 + 0.15, { d: 0.3 }); });
  TXT('Bank loan', X(540), Y(366), 34, { f: 'PH' }, tq + 0.8, 0.3); numRight('11,000', X(940), Y(366), 40, tq + 0.95, { d: 0.3 });
  TXT('Super payable', X(540), Y(418), 34, { f: 'PH' }, tq + 1.1, 0.3); numRight('60', X(940), Y(418), 40, tq + 1.25, { d: 0.25 });
  const tr = wt('b1', 'Raw');
  TXT('Raw materials', X(60), Y(522), 34, { f: 'KB' }, tr, 0.5); numRight('40', X(480), Y(522), 40, wt('b1', 'forty'), { d: 0.3 });
  const tf = wt('b1', 'Finished');
  TXT('Finished goods', X(60), Y(574), 34, { f: 'KB' }, tf, 0.5); numRight('50', X(480), Y(574), 40, wt('b1', 'fifty'), { d: 0.3 });
  TXT('NEW', X(300), Y(570), 24, { f: 'KB', col: INK2 }, tf + 0.5, 0.25);
  MST(ell(X(270), Y(534), 250, 64, -0.05, -0.05 + TAU * 1.05, 80), { w: 6, col: YELD, amp: 1.6 }, wt('b1', 'fifty') + 0.4, 0.5);
  TXT('GST receivable', X(60), Y(626), 34, { f: 'PH' }, wt('b1', 'fifty') + 0.6, 0.4); numRight('1,050', X(480), Y(626), 40, wt('b1', 'fifty') + 0.8, { d: 0.3 });
  const te = wt('b1', 'Equity');
  TXT('Equity', X(540), Y(470), 34, { f: 'KB' }, te, 0.5); numRight('99,030', X(940), Y(470), 40, wt('b1', 'ninety') + 0.2, { d: 0.6 });
  TXT('was 99,040', X(740), Y(516), 26, { f: 'PH', col: INK2, align: 'center' }, wt('b1', 'thirty') + 0.3, 0.5);
  INK_(line(X(56), Y(700), X(944), Y(700)), { w: 2.6, amp: 0.9, passes: 1 }, wt('b1', 'Both') - 0.5, 0.4);
  numRight('110,090', X(480), Y(762), 48, wt('b1', 'agree'), { d: 0.7 });
  numRight('110,090', X(940), Y(762), 48, wt('b1', 'agree') + 0.5, { d: 0.7 });
  TXT('=', X(520), Y(760), 60, { f: 'KB', align: 'center' }, wt('b1', 'ninety', 1) - 0.2, 0.3);
  MST(ell(X(720), Y(748), 290, 52, -0.3, -0.3 + TAU * 1.05, 90), { w: 8, col: YELD, amp: 2.4 }, wt('b1', 'ninety', 1) + 0.2, 0.7);
}

function buildPage() { blockA(BX[0], BY[0]); blockD(BX[0], BY[1]); blockB(BX[1], BY[0]); blockC(BX[2], BY[0]); }

// ---------- camera ----------
function camKeys() {
  const B = (c, r, dy = 0) => [BX[c] + 500, BY[r] + 440 + dy];
  const z = 1.1, a = B(0, 0), b = B(1, 0), c = B(2, 0), d = [BX[0] + 500, BY[1] + 330];
  const end = TO + 5;
  return [
    [0, a[0], a[1], z * 0.95], [ls('c1') + 0.8, a[0], a[1] - 60, z * 1.06], [wt('c1', 'experiments') + 0.4, a[0], a[1] - 60, z * 1.08],
    [ls('j1') + 0.8, a[0], a[1] + 30, z * 1.0], [wt('j2', 'right') + 1.6, a[0], a[1] + 40, z * 1.02],
    [ls('i1') - 0.4, d[0], d[1] - 120, z * 1.0], [ls('i1') + 0.6, d[0], d[1], z * 1.08], [wt('i1', 'stool') + 1.8, d[0], d[1], z * 1.1],
    [ls('s1') - 0.2, d[0] + 260, d[1] - 300, z * 1.0, 'whip'], [ls('s1') + 1.0, b[0], b[1] + 20, z], [wt('s1', 'sold') + 1.8, b[0], b[1] + 30, z * 1.02],
    [ls('b1') - 0.2, b[0] + 260, b[1], z * 1.0, 'whip'], [ls('b1') + 1.0, c[0], c[1], z * 1.04], [TO - 0.2, c[0], c[1], z * 1.06], [end, c[0], c[1], z * 1.06]];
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
