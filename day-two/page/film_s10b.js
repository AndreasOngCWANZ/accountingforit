// Day Two, scene 10B (Sketchnote): depreciation 167 as a month-end adjustment (not a transaction). Blocks: adjustment -> income statement -> balance sheet.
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
const BX = [100, 1180, 2260], BY = [90];
function numRight(s, x, y, size, t, o = {}) { return TXT(s, x, y, size, { f: 'KB', align: 'right', ...o }, t, o.d); }
const cardTitle = (X, Y, label, t, w = 600) => ribbon(X(500), Y(50), w, 70, label, 46, t, { d: 0.5, td: 0.9 });

// ----- A: not a transaction; new accounts; the adjusting entry -----
function blockA(bx, by) {
  const X = x => bx + x, Y = y => by + y;
  const tn = ls('c1');
  cardTitle(X, Y, 'THE ADJUSTMENT', tn, 640);
  box(X(30), Y(120), 940, 800, tn + 0.2, 0.5);
  TXT('NOT A TRANSACTION', X(500), Y(182), 44, { f: 'KB', align: 'center' }, wt('c1', 'transaction') - 0.3, 0.8);
  TXT('no one sent a bill, and no money moved', X(500), Y(232), 32, { f: 'PH', align: 'center', col: INK2 }, wt('c1', 'bill') - 0.3, 1.2);
  TXT('a month-end adjustment', X(500), Y(290), 40, { f: 'KB', align: 'center' }, wt('c1', 'adjustment') - 0.4, 0.8);
  MST(bez([X(270), Y(304)], [X(420), Y(310)], [X(600), Y(298)], [X(740), Y(306)]), { w: 20, col: YEL, amp: 1.2 }, wt('c1', 'adjustment') + 0.5, 0.35);
  INK_(line(X(56), Y(326), X(944), Y(326)), { w: 2.4, amp: 0.9, passes: 1 }, ls('a1') - 0.3, 0.3);
  TXT('NEW ACCOUNTS', X(60), Y(374), 36, { f: 'KB' }, wt('a1', 'new'), 0.7);
  [['6080 Depreciation expense', 'EXPENSE', wt('a1', 'Depreciation'), wt('a1', 'Depreciation') + 0.6, 428], ['1610 Accum. depreciation', 'MINUS ASSET', wt('a1', 'accumulated'), wt('a1', 'machine'), 484]].forEach(([nm, ty, tt, te, y]) => {
    TXT(nm, X(70), Y(y), 34, { f: 'PH' }, tt, 0.8);
    const chip = rrect(X(600), Y(y - 40), 260, 54, 14); FILL(chip, te); MRK([chip], { col: GRY2, w: 12 }, te + 0.1, 0.25); INK_(chip, { closed: true, w: 2.4, amp: 0.7, passes: 1 }, te, 0.25);
    TXT(ty, X(730), Y(y - 4), 26, { f: 'KB', align: 'center' }, te + 0.2, 0.35);
    TXT('NEW', X(890), Y(y - 6), 28, { f: 'KB', col: INK2 }, te + 0.4, 0.25);
    MST(ell(X(912), Y(y - 14), 40, 22, -0.1, -0.1 + TAU * 1.05, 40), { w: 5, col: YELD, amp: 1.5 }, te + 0.6, 0.3);
  });
  TXT('sits under the machine: how much is used up', X(500), Y(530), 28, { f: 'PH', align: 'center', col: INK2 }, wt('a1', 'used') - 0.6, 1.2);
  INK_(line(X(56), Y(552), X(944), Y(552)), { w: 2.4, amp: 0.9, passes: 1 }, ls('j1') - 0.3, 0.3);
  const tj = ls('j1');
  TXT('ADJUSTING ENTRY', X(60), Y(600), 36, { f: 'KB' }, tj, 0.8);
  TXT('end of month 1', X(940), Y(600), 32, { f: 'PH', align: 'right', col: INK2 }, tj + 0.9, 0.4);
  TXT('DEBIT', X(280), Y(650), 40, { f: 'KB', align: 'center' }, tj + 0.7, 0.5);
  TXT('CREDIT', X(750), Y(650), 40, { f: 'KB', align: 'center' }, tj + 1.0, 0.5);
  INK_(line(X(56), Y(670), X(944), Y(670)), { w: 2.4, amp: 0.9, passes: 1 }, tj + 1.1, 0.3);
  INK_(line(X(520), Y(616), X(520), Y(820)), { w: 2.6, amp: 0.8, passes: 1 }, tj + 1.2, 0.4);
  TXT('6080 Depreciation exp.', X(60), Y(720), 34, { f: 'PH' }, wt('j1', 'Depreciation'), 0.7); numRight('167', X(490), Y(720), 42, wt('j1', 'one'), { d: 0.3 });
  TXT('1610 Accum. depr.', X(556), Y(768), 34, { f: 'PH' }, wt('j1', 'Accumulated'), 0.7); numRight('167', X(940), Y(768), 42, wt('j1', 'one', 1), { d: 0.3 });
  TXT('$166.67, rounded. No cash, no GST', X(500), Y(812), 28, { f: 'PH', align: 'center', col: INK2 }, wt('j1', 'rounded') - 0.6, 1.2);
  const tb = wt('j1', 'GST') + 0.6;
  INK_(line(X(56), Y(834), X(944), Y(834)), { w: 2.6, amp: 0.9, passes: 1 }, tb, 0.3);
  numRight('167', X(490), Y(888), 44, tb + 0.2, { d: 0.4 });
  numRight('167', X(940), Y(888), 44, tb + 0.5, { d: 0.4 });
  TXT('=', X(520), Y(886), 54, { f: 'KB', align: 'center' }, tb + 0.8, 0.3);
}

// ----- B: the income statement -----
function blockB(bx, by) {
  const X = x => bx + x, Y = y => by + y;
  const ti = wt('s1', 'income') - 0.2;
  cardTitle(X, Y, 'INCOME STATEMENT', wt('s1', 'income'), 700);
  box(X(30), Y(120), 940, 800, ti, 0.5);
  TXT('Amazing Stools Limited', X(500), Y(186), 44, { f: 'KB', align: 'center' }, ti + 0.5, 1.0);
  TXT('for day 2', X(500), Y(232), 36, { f: 'PH', align: 'center', col: INK2 }, ti + 1.3, 0.5);
  INK_(line(X(56), Y(256), X(944), Y(256)), { w: 2.4, amp: 0.9, passes: 1 }, ti + 1.6, 0.3);
  const tr = ti + 1.6;
  TXT('INCOME', X(70), Y(300), 32, { f: 'KB', col: INK2 }, tr, 0.4);
  TXT('Interest income', X(70), Y(342), 34, { f: 'PH' }, tr + 0.2, 0.4); numRight('200', X(930), Y(342), 38, tr + 0.3, { d: 0.3 });
  TXT('EXPENSES', X(70), Y(394), 32, { f: 'KB', col: INK2 }, tr + 0.5, 0.4);
  [['Wages', '500'], ['Superannuation', '60'], ['Training', '150'], ['Rent', '200'], ['Electricity', '40'], ['Workshop supplies', '10'], ['R&D expenses', '10'], ['Interest expense', '28']].forEach(([a, b], i) => {
    const y = 434 + i * 36; TXT(a, X(70), Y(y), 30, { f: 'PH' }, tr + 0.7 + i * 0.12, 0.3); numRight(b, X(930), Y(y), 32, tr + 0.8 + i * 0.12, { d: 0.25 });
  });
  const td = wt('s1', 'Depreciation');
  TXT('Depreciation', X(70), Y(734), 38, { f: 'KB' }, td, 0.5); numRight('167', X(930), Y(734), 42, wt('s1', 'one'), { d: 0.3 });
  TXT('NEW', X(340), Y(730), 26, { f: 'KB', col: INK2 }, td + 0.5, 0.25);
  MST(bez([X(60), Y(748)], [X(400), Y(754)], [X(700), Y(742)], [X(940), Y(750)]), { w: 20, col: YEL, amp: 1.2 }, wt('s1', 'one') + 0.6, 0.3);
  const te = wt('s1', 'Expenses');
  INK_(line(X(56), Y(766), X(944), Y(766)), { w: 2.6, amp: 0.9, passes: 1 }, te - 0.2, 0.3);
  TXT('Total expenses', X(70), Y(812), 40, { f: 'KB' }, te, 0.5); numRight('1,165', X(930), Y(812), 44, wt('s1', 'sixty', 1), { d: 0.4 });
  const tl = wt('s1', 'loss');
  TXT('Loss for day 2', X(70), Y(878), 48, { f: 'KB' }, tl, 0.8);
  numRight('(965)', X(930), Y(878), 54, wt('s1', 'nine'), { d: 0.6 });
  TXT('was (798)', X(620), Y(874), 28, { f: 'PH', col: INK2, align: 'center' }, wt('s1', 'nine') + 0.4, 0.5);
  MST(ell(X(845), Y(862), 110, 42, -0.2, -0.2 + TAU * 1.05, 60), { w: 7, col: YELD, amp: 2 }, wt('s1', 'sixty', 2) + 0.4, 0.5);
}

// ----- C: the balance sheet -----
function blockC(bx, by) {
  const X = x => bx + x, Y = y => by + y;
  const tb = wt('b1', 'balance');
  cardTitle(X, Y, 'BALANCE SHEET', tb, 640);
  box(X(30), Y(120), 940, 800, tb - 0.2, 0.5);
  TXT('Amazing Stools Limited', X(500), Y(184), 42, { f: 'KB', align: 'center' }, tb + 0.4, 1.0);
  TXT('at the end of day 2', X(500), Y(228), 34, { f: 'PH', align: 'center', col: INK2 }, tb + 1.2, 0.5);
  const t0 = tb + 1.0;
  TXT('ASSETS', X(265), Y(296), 40, { f: 'KB', align: 'center' }, t0, 0.5);
  TXT('LIABILITIES & EQUITY', X(735), Y(296), 32, { f: 'KB', align: 'center' }, t0 + 0.2, 0.9);
  INK_(line(X(56), Y(318), X(944), Y(318)), { w: 2.4, amp: 0.9, passes: 1 }, t0 + 0.4, 0.3);
  INK_(line(X(500), Y(260), X(500), Y(840)), { w: 2.6, amp: 0.8, passes: 1 }, t0 + 0.6, 0.4);
  const tq = t0 + 0.7;
  [['Transaction', '38,922', 366], ['Deposit', '60,200', 414]].forEach(([a, b, y], i) => { TXT(a, X(60), Y(y), 34, { f: 'PH' }, tq + i * 0.2, 0.3); numRight(b, X(480), Y(y), 40, tq + i * 0.2 + 0.1, { d: 0.3 }); });
  TXT('Bank loan', X(540), Y(366), 34, { f: 'PH' }, tq + 0.4, 0.3); numRight('11,000', X(940), Y(366), 40, tq + 0.5, { d: 0.3 });
  TXT('Super payable', X(540), Y(414), 34, { f: 'PH' }, tq + 0.6, 0.3); numRight('60', X(940), Y(414), 40, tq + 0.7, { d: 0.25 });
  [['Raw materials', '40', 640], ['Finished goods', '50', 688], ['GST receivable', '1,050', 736]].forEach(([a, b, y], i) => { TXT(a, X(60), Y(y), 34, { f: 'PH' }, tq + 0.8 + i * 0.2, 0.3); numRight(b, X(480), Y(y), 40, tq + 0.9 + i * 0.2, { d: 0.3 }); });
  // the machine: cost, less accumulated depreciation
  const tm = wt('b1', 'machine');
  TXT('Machinery, cost', X(60), Y(466), 34, { f: 'KB' }, tm, 0.5); numRight('10,000', X(480), Y(466), 40, wt('b1', 'ten'), { d: 0.3 });
  const tL = wt('b1', 'Less');
  TXT('less accum. depr.', X(90), Y(510), 30, { f: 'PH', col: INK2 }, tL, 0.5); numRight('(167)', X(480), Y(510), 38, tL + 0.3, { d: 0.3 });
  INK_(line(X(330), Y(526), X(480), Y(526)), { w: 2, amp: 0.8, passes: 1 }, wt('b1', 'nine') - 0.3, 0.2);
  numRight('9,833', X(480), Y(570), 44, wt('b1', 'nine'), { d: 0.4 });
  TXT('net', X(300), Y(566), 28, { f: 'PH', col: INK2 }, wt('b1', 'nine') + 0.2, 0.3);
  MST(ell(X(270), Y(518), 250, 80, -0.05, -0.05 + TAU * 1.05, 80), { w: 6, col: YELD, amp: 1.6 }, wt('b1', 'nine') + 0.8, 0.5);
  const te = wt('b1', 'Equity');
  TXT('Equity', X(540), Y(466), 34, { f: 'KB' }, te, 0.5); numRight('99,035', X(940), Y(466), 40, wt('b1', 'ninety') + 0.2, { d: 0.6 });
  TXT('was 99,202', X(740), Y(512), 26, { f: 'PH', col: INK2, align: 'center' }, wt('b1', 'thirty', 1) + 0.3, 0.5);
  INK_(line(X(56), Y(770), X(944), Y(770)), { w: 2.6, amp: 0.9, passes: 1 }, wt('b1', 'Both') - 0.5, 0.4);
  numRight('110,095', X(480), Y(830), 48, wt('b1', 'agree'), { d: 0.7 });
  numRight('110,095', X(940), Y(830), 48, wt('b1', 'agree') + 0.5, { d: 0.7 });
  TXT('=', X(520), Y(828), 60, { f: 'KB', align: 'center' }, wt('b1', 'ninety', 1) - 0.2, 0.3);
  MST(ell(X(720), Y(816), 290, 52, -0.3, -0.3 + TAU * 1.05, 90), { w: 8, col: YELD, amp: 2.4 }, wt('b1', 'ninety', 1) + 0.2, 0.7);
  TXT('the last entry of day 2: an adjustment', X(500), Y(890), 30, { f: 'PH', col: INK2, align: 'center' }, wt('b1', 'last'), 1.0);
}

function buildPage() { blockA(BX[0], BY[0]); blockB(BX[1], BY[0]); blockC(BX[2], BY[0]); }

// ---------- camera ----------
function camKeys() {
  const B = (c, dy = 0) => [BX[c] + 500, BY[0] + 480 + dy];
  const z = 1.08, a = B(0), b = B(1), c = B(2);
  const end = TO + 5;
  return [
    [0, a[0], a[1] - 120, z * 1.0], [ls('c1') + 0.8, a[0], a[1] - 150, z * 1.06], [wt('c1', 'adjustment') + 1.2, a[0], a[1] - 140, z * 1.06],
    [ls('a1') + 0.8, a[0], a[1] - 30, z * 0.98], [ls('j1') + 0.8, a[0], a[1] - 10, z * 0.98], [wt('j1', 'GST') + 2.0, a[0], a[1] - 10, z * 0.98],
    [ls('s1') - 0.2, a[0] + 260, a[1], z * 1.0, 'whip'], [ls('s1') + 1.0, b[0], b[1] + 30, z], [ls('b1') - 1.0, b[0], b[1] + 50, z * 1.02],
    [ls('b1') - 0.2, b[0] + 260, b[1], z * 1.0, 'whip'], [ls('b1') + 1.0, c[0], c[1], z * 1.02], [TO - 0.2, c[0], c[1] + 40, z * 1.02], [end, c[0], c[1] + 40, z * 1.02]];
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
