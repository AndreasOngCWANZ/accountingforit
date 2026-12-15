// July (Episode 2), scene 14B (Sketchnote): where the $1,078 went, what moved no cash, July in four numbers, and the loss-versus-cash question for September.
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

// ----- A: where the cash went -----
function blockA(bx, by) {
  const X = x => bx + x, Y = y => by + y;
  const tn = ls('a1');
  cardTitle(X, Y, 'WHERE THE CASH WENT', tn, 680);
  box(X(30), Y(120), 940, 860, tn + 0.2, 0.5);
  TXT('Amazing Stools Limited, July', X(500), Y(180), 34, { f: 'PH', align: 'center', col: INK2 }, tn + 0.6, 0.8);
  TXT('$', X(900), Y(240), 30, { f: 'KB', align: 'right' }, tn + 1.0, 0.3);
  const tE = wt('a1', 'Expenses'), tS = wt('a1', 'Stock'), tG = wt('a1', 'GST'), tO = wt('a1', 'Cash', 1);
  ROW(X, Y, 'Expenses paid', '938', 300, tE, wt('a1', 'nine'), { ind: 70 });
  NOTE(X, Y, 'wages 500, training 150, rent 200, power 40,', 334, tE + 0.3, 90);
  NOTE(X, Y, 'supplies 10, R&D wood 10, loan interest 28', 364, tE + 0.6, 90);
  ROW(X, Y, 'Stock on the shelf', '90', 426, tS, tS + 0.9, { ind: 70 }); NOTE(X, Y, 'wood 40, stools 50', 458, tS + 0.4, 90);
  ROW(X, Y, 'GST to claim back', '50', 520, tG, tG + 0.9, { ind: 70 }); NOTE(X, Y, 'an asset: the tax office owes it back', 552, tG + 0.4, 90);
  INK_(line(X(600), Y(584), X(944), Y(584)), { w: 2.4, amp: 0.9, passes: 1 }, tO - 0.3, 0.3);
  ROW(X, Y, 'Cash out', '1,078', 628, tO, wt('a1', 'seventy') - 0.2, { bold: true, ind: 70 });
  ROW(X, Y, 'Cash in: deposit interest', '(200)', 700, wt('a2', 'Two'), wt('a2', 'deposit'), { ind: 70 });
  INK_(line(X(600), Y(732), X(944), Y(732)), { w: 2.6, amp: 0.9, passes: 1 }, wt('a2', 'fell') - 0.3, 0.3);
  TXT('Cash fell by', X(70), Y(790), 42, { f: 'KB' }, wt('a2', 'fell') - 0.2, 0.5);
  numRight('878', X(900), Y(790), 44, wt('a2', 'eight') - 0.1, { d: 0.5 });
  MST(ell(X(860), Y(776), 90, 34, -0.2, -0.2 + TAU * 1.05, 60), { w: 6, col: YELD, amp: 1.6 }, wt('a2', 'eight') + 0.8, 0.5);
  TXT('100,000 at 1 July  ->  99,122 at 31 July', X(500), Y(880), 30, { f: 'PH', align: 'center', col: INK2 }, wt('a2', 'eight') + 1.2, 1.0);
}

// ----- B: no cash moved -----
function blockB(bx, by) {
  const X = x => bx + x, Y = y => by + y;
  const tb = ls('b1');
  cardTitle(X, Y, 'NO CASH MOVED', tb - 0.3, 600);
  box(X(30), Y(120), 940, 860, tb - 0.1, 0.5);
  TXT('in the books, but not in the bank', X(500), Y(190), 34, { f: 'PH', align: 'center', col: INK2 }, tb, 0.8);
  const tM = wt('b1', 'machine'), tD = wt('b1', 'Depreciation'), tSu = wt('b1', 'Super');
  ROW(X, Y, 'Machine and its GST', '11,000', 300, tM, wt('b1', 'eleven'), { ind: 70 }); NOTE(X, Y, 'paid by the bank loan, straight to the seller', 334, wt('b1', 'loan'), 90);
  ROW(X, Y, 'Depreciation', '167', 430, tD, tD + 0.6, { ind: 70 }); NOTE(X, Y, 'an expense, but no cash', 464, wt('b1', 'expense'), 90);
  ROW(X, Y, 'Super', '60', 560, tSu, tSu + 0.5, { ind: 70 }); NOTE(X, Y, 'owed to the fund, paid later', 594, wt('b1', 'owed'), 90);
  box(X(90), Y(680), 820, 200, wt('b1', 'owed') + 0.8, 0.4);
  TXT('cash moves when money', X(500), Y(760), 36, { f: 'KB', align: 'center' }, wt('b1', 'owed') + 1.0, 0.8);
  TXT('enters or leaves the bank', X(500), Y(820), 36, { f: 'KB', align: 'center' }, wt('b1', 'owed') + 1.6, 0.8);
}

// ----- C: July in four numbers, and the question -----
function blockC(bx, by) {
  const X = x => bx + x, Y = y => by + y;
  const tc = ls('c1');
  cardTitle(X, Y, 'JULY IN FOUR NUMBERS', tc - 0.3, 700);
  box(X(30), Y(120), 940, 860, tc - 0.1, 0.5);
  const tL = wt('c1', 'loss'), tCa = wt('c1', 'Cash'), tEq = wt('c1', 'Equity'), tBs = wt('c1', 'balance');
  [['Loss for July', '(965)', 'income statement', tL], ['Cash', '99,122', 'cash flow statement', tCa], ['Equity', '99,035', 'changes in equity', tEq], ['Balance sheet total', '110,095', 'balance sheet', tBs]].forEach(([a, v, n, t0], i) => {
    const y = 250 + i * 110;
    TXT(a, X(70), Y(y), 40, { f: 'KB' }, t0, 0.4);
    numRight(v, X(900), Y(y), 44, t0 + 0.8, { d: 0.5 });
    NOTE(X, Y, n, y + 34, t0 + 0.3, 90);
  });
  INK_(line(X(56), Y(700), X(944), Y(700)), { w: 2.4, amp: 0.9, passes: 1 }, ls('q1') - 0.2, 0.3);
  const tq = ls('q1');
  TXT('loss 965', X(260), Y(770), 44, { f: 'KB', align: 'center' }, wt('q1', 'loss'), 0.5);
  TXT('cash fell 878', X(740), Y(770), 44, { f: 'KB', align: 'center' }, wt('q1', 'only'), 0.6);
  TXT('?', X(500), Y(775), 60, { f: 'KB', align: 'center' }, wt('q1', 'gap') - 0.1, 0.3);
  MST(ell(X(500), Y(756), 46, 46, -0.2, -0.2 + TAU * 1.05, 50), { w: 7, col: YELD, amp: 1.6 }, wt('q1', 'gap') + 0.2, 0.4);
  TXT('why the gap?', X(500), Y(850), 38, { f: 'PH', align: 'center' }, wt('q1', 'gap'), 0.6);
  TXT('next: September', X(500), Y(920), 32, { f: 'PH', align: 'center', col: INK2 }, wt('n1', 'September') - 0.3, 0.8);
  MST(bez([X(380), Y(934)], [X(460), Y(938)], [X(560), Y(930)], [X(630), Y(936)]), { w: 18, col: YEL, amp: 1.2 }, wt('n1', 'September') + 0.6, 0.4);
}

function buildPage() { blockA(BX[0], BY[0]); blockB(BX[1], BY[0]); blockC(BX[2], BY[0]); }

// ---------- camera ----------
function camKeys() {
  const a = [BX[0] + 500, BY[0] + 540], b = [BX[1] + 500, BY[0] + 540], c = [BX[2] + 500, BY[0] + 540];
  const z = 0.92, end = TO + 5;
  return [
    [0, a[0], a[1] - 30, z], [ls('a2') - 0.4, a[0], a[1], z], [ls('b1') - 0.9, a[0], a[1] + 10, z],
    [ls('b1') - 0.1, b[0], b[1], z, 'whip'], [ls('c1') - 0.9, b[0], b[1] + 10, z],
    [ls('c1') - 0.1, c[0], c[1], z, 'whip'], [TO - 0.2, c[0], c[1] + 10, z], [end, c[0], c[1] + 10, z]];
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
