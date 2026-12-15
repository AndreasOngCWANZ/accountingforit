// July (Episode 2), scene 12B (Sketchnote): the trial balance at 31 July, every account listed; 111,427 each side; a checksum and what it can't catch.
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

// ----- A: the trial balance -----
function blockA(bx, by) {
  const X = x => bx + x, Y = y => by + y;
  const tn = ls('c1');
  cardTitle(X, Y, 'TRIAL BALANCE', tn, 600);
  box(X(30), Y(120), 940, 860, tn + 0.2, 0.5);
  TXT('Amazing Stools Limited, at 31 July', X(500), Y(180), 34, { f: 'PH', align: 'center', col: INK2 }, wt('c1', 'trial'), 0.9);
  const th = wt('c1', 'Debit');
  TXT('Account', X(70), Y(240), 32, { f: 'KB' }, th - 0.3, 0.3);
  TXT('Debit', X(700), Y(240), 32, { f: 'KB', align: 'right' }, th, 0.3);
  TXT('Credit', X(930), Y(240), 32, { f: 'KB', align: 'right' }, wt('c1', 'credit'), 0.3);
  INK_(line(X(56), Y(256), X(944), Y(256)), { w: 2.4, amp: 0.9, passes: 1 }, th + 0.2, 0.3);
  INK_(line(X(560), Y(212), X(560), Y(900)), { w: 1.6, amp: 0.8, passes: 1 }, th + 0.3, 0.3);
  INK_(line(X(745), Y(212), X(745), Y(900)), { w: 1.6, amp: 0.8, passes: 1 }, wt('c1', 'credit') + 0.2, 0.3);
  const tN = wt('d1', 'nine');
  const R = [['1010 Transaction', '38,922', 0, wt('d1', 'cash')], ['1020 Deposit', '60,200', 0, wt('d1', 'cash') + 0.2], ['1300 GST receivable', '1,050', 0, wt('d1', 'GST')], ['1400 Raw materials', '40', 0, wt('d1', 'wood')], ['1410 Finished goods', '50', 0, wt('d1', 'stools')], ['1600 Machinery', '10,000', 0, wt('d1', 'machine')],
    ['1610 Accum. depreciation', '167', 1, wt('r1', 'accumulated')], ['2200 Super payable', '60', 1, wt('r1', 'super')], ['2300 Bank loan', '11,000', 1, wt('r1', 'bank')], ['3000 Share capital', '100,000', 1, wt('r1', 'Share')], ['4100 Interest income', '200', 1, wt('r1', 'interest')],
    ['6000 Wages', '500', 0, tN], ['6010 Super expense', '60', 0, tN + 0.15], ['6020 Training', '150', 0, tN + 0.3], ['6030 Rent', '200', 0, tN + 0.45], ['6040 Electricity', '40', 0, tN + 0.6], ['6050 Workshop supplies', '10', 0, tN + 0.75], ['6060 R&D expenses', '10', 0, tN + 0.9], ['6070 Interest expense', '28', 0, tN + 1.05], ['6080 Depreciation', '167', 0, tN + 1.2]];
  const tE = wt('c1', 'Every') - 0.2;
  R.forEach(([a, v, cr, tv], i) => {
    const y = 292 + i * 31;
    TXT(a, X(70), Y(y), 28, { f: 'PH' }, tE + i * 0.12, 0.25);
    numRight(v, X(cr ? 930 : 700), Y(y), 30, tv, { d: 0.25 });
  });
  MST(ell(X(840), Y(572), 120, 22, -0.2, -0.2 + TAU * 1.05, 50), { w: 5, col: YELD, amp: 1.4 }, wt('r1', 'opening') + 0.2, 0.4);
  TXT('opening balance, June', X(400), Y(572), 22, { f: 'PH', col: INK2 }, wt('r1', 'opening') + 0.4, 0.4);
  INK_(line(X(560), Y(908), X(944), Y(908)), { w: 2.6, amp: 0.9, passes: 1 }, wt('d1', 'Total') - 0.3, 0.3);
  TXT('Total', X(70), Y(952), 40, { f: 'KB' }, wt('d1', 'Total'), 0.4);
  numRight('111,427', X(700), Y(952), 40, wt('d1', 'seven') - 0.3, { d: 0.6 });
  numRight('111,427', X(930), Y(952), 40, wt('r1', 'seven') - 0.3, { d: 0.6 });
  MST(ell(X(745), Y(938), 220, 44, -0.2, -0.2 + TAU * 1.05, 70), { w: 7, col: YELD, amp: 2 }, ls('k1') + 0.2, 0.6);
}

// ----- B: a checksum, and what it can't catch -----
function blockB(bx, by) {
  const X = x => bx + x, Y = y => by + y;
  const tk = ls('k1');
  cardTitle(X, Y, 'A CHECKSUM', tk - 0.3, 520);
  box(X(30), Y(120), 940, 780, tk - 0.1, 0.5);
  TXT('Total debits', X(70), Y(220), 40, { f: 'KB' }, tk, 0.4); numRight('111,427', X(930), Y(220), 44, tk + 0.3, { d: 0.4 });
  TXT('Total credits', X(70), Y(286), 40, { f: 'KB' }, tk + 0.4, 0.4); numRight('111,427', X(930), Y(286), 44, tk + 0.7, { d: 0.4 });
  TXT('they match', X(700), Y(350), 34, { f: 'PH' }, wt('k1', 'match'), 0.4); tickAt(X(880), Y(338), wt('k1', 'match') + 0.4);
  TXT('a checksum for the books', X(500), Y(420), 38, { f: 'KB', align: 'center' }, wt('k1', 'checksum'), 0.8);
  TXT('no match: something was copied wrong', X(500), Y(470), 28, { f: 'PH', align: 'center', col: INK2 }, wt('k1', 'copied') - 0.4, 1.0);
  INK_(line(X(56), Y(504), X(944), Y(504)), { w: 2.4, amp: 0.9, passes: 1 }, ls('w1') - 0.2, 0.3);
  TXT("IT CAN'T CATCH", X(70), Y(560), 36, { f: 'KB' }, wt('w1', 'checksum'), 0.6);
  TXT('a missing entry', X(110), Y(616), 36, { f: 'PH' }, wt('w1', 'missing'), 0.5);
  TXT('an entry in the wrong account', X(110), Y(666), 36, { f: 'PH' }, wt('w1', 'wrong') - 0.3, 0.7);
  TXT('both still balance', X(500), Y(716), 28, { f: 'PH', align: 'center', col: INK2 }, wt('w1', 'balances'), 0.5);
  TXT('so: a paper behind every entry', X(500), Y(790), 40, { f: 'KB', align: 'center' }, wt('w1', 'paper') - 0.3, 0.9);
  MST(bez([X(200), Y(806)], [X(420), Y(812)], [X(620), Y(800)], [X(800), Y(808)]), { w: 20, col: YEL, amp: 1.2 }, wt('w1', 'entry', 2) + 0.2, 0.4);
  TXT('next: the loss and equity', X(500), Y(860), 30, { f: 'PH', align: 'center', col: INK2 }, wt('n1', 'loss'), 0.8);
}

function buildPage() { blockA(BX[0], BY[0]); blockB(BX[1], BY[0]); }

// ---------- camera ----------
function camKeys() {
  const a = [BX[0] + 500, BY[0] + 520], b = [BX[1] + 500, BY[0] + 500];
  const z = 0.92, end = TO + 5;
  return [
    [0, a[0], a[1] - 40, z], [ls('d1') - 0.4, a[0], a[1] - 20, z], [ls('d1') + 1.0, a[0], a[1], z * 1.03], [ls('k1') - 0.8, a[0], a[1], z * 1.03],
    [ls('k1') - 0.1, a[0] + 260, a[1], z, 'whip'], [ls('k1') + 0.9, b[0], b[1], z * 1.08], [TO - 0.2, b[0], b[1] + 20, z * 1.08], [end, b[0], b[1] + 20, z * 1.08]];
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
