// Day Two, scene 5B (Sketchnote): the first wood delivery, $100 + $10 GST. Blocks: new account + journal -> income statement (unchanged) -> balance sheet -> commitment note.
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
const BX = [100, 1180, 2260], BY = [90, 900];
function numRight(s, x, y, size, t, o = {}) { return TXT(s, x, y, size, { f: 'KB', align: 'right', ...o }, t, o.d); }
const cardTitle = (X, Y, label, t, w = 600) => ribbon(X(500), Y(50), w, 70, label, 46, t, { d: 0.5, td: 0.9 });

// ----- A: the new account and the journal entry -----
function blockA(bx, by) {
  const X = x => bx + x, Y = y => by + y;
  const tn = ls('c1');
  cardTitle(X, Y, 'THE ENTRY', tn, 560);
  box(X(30), Y(120), 940, 720, tn + 0.2, 0.5);
  TXT('NEW ACCOUNT', X(60), Y(176), 36, { f: 'KB' }, wt('c1', 'new'), 0.7);
  const tt = wt('c1', 'Raw'), y = 236;
  TXT('1400 Raw materials', X(70), Y(y), 40, { f: 'PH' }, tt, 0.9);
  const chip = rrect(X(620), Y(y - 40), 240, 54, 14); FILL(chip, wt('c1', 'asset')); MRK([chip], { col: GRY2, w: 12 }, wt('c1', 'asset') + 0.1, 0.25); INK_(chip, { closed: true, w: 2.4, amp: 0.7, passes: 1 }, wt('c1', 'asset'), 0.25);
  TXT('ASSET', X(740), Y(y - 4), 28, { f: 'KB', align: 'center' }, wt('c1', 'asset') + 0.2, 0.35);
  TXT('NEW', X(890), Y(y - 6), 28, { f: 'KB', col: INK2 }, wt('c1', 'asset') + 0.4, 0.25);
  MST(ell(X(912), Y(y - 14), 40, 22, -0.1, -0.1 + TAU * 1.05, 40), { w: 5, col: YELD, amp: 1.5 }, wt('c1', 'asset') + 0.6, 0.3);
  TXT('wood waiting to become stools', X(70), Y(292), 30, { f: 'PH', col: INK2 }, wt('c1', 'wood'), 1.0);
  INK_(line(X(56), Y(332), X(944), Y(332)), { w: 2.4, amp: 0.9, passes: 1 }, wt('c1', 'asset') + 0.8, 0.3);
  const tj = wt('j1', 'journal') - 0.2;
  TXT('JOURNAL ENTRY', X(60), Y(388), 36, { f: 'KB' }, tj, 0.8);
  TXT('day 2', X(940), Y(388), 34, { f: 'PH', align: 'right', col: INK2 }, tj + 0.9, 0.3);
  TXT('DEBIT', X(280), Y(446), 40, { f: 'KB', align: 'center' }, tj + 0.7, 0.5);
  TXT('CREDIT', X(750), Y(446), 40, { f: 'KB', align: 'center' }, tj + 1.0, 0.5);
  INK_(line(X(56), Y(466), X(944), Y(466)), { w: 2.4, amp: 0.9, passes: 1 }, tj + 1.1, 0.3);
  INK_(line(X(520), Y(410), X(520), Y(790)), { w: 2.6, amp: 0.8, passes: 1 }, tj + 1.2, 0.4);
  TXT('1400 Raw materials', X(60), Y(530), 38, { f: 'PH' }, wt('j1', 'Raw'), 0.8);
  numRight('100', X(490), Y(530), 46, wt('j1', 'hundred'), { d: 0.5 });
  TXT('1300 GST receivable', X(60), Y(596), 36, { f: 'PH' }, wt('j1', 'GST'), 0.9);
  numRight('10', X(490), Y(596), 46, wt('j1', 'ten'), { d: 0.4 });
  TXT('1010 Transaction', X(556), Y(662), 38, { f: 'PH' }, wt('j1', 'transaction'), 0.7);
  numRight('110', X(940), Y(662), 46, wt('j1', 'ten', 1), { d: 0.5 });
  const te = wt('j1', 'entry', 1);
  INK_(line(X(56), Y(700), X(944), Y(700)), { w: 2.6, amp: 0.9, passes: 1 }, te - 0.6, 0.4);
  numRight('110', X(490), Y(758), 46, te - 0.4, { d: 0.5 });
  numRight('110', X(940), Y(758), 46, te - 0.1, { d: 0.5 });
  TXT('=', X(520), Y(756), 56, { f: 'KB', align: 'center' }, wt('j1', 'balances') - 0.3, 0.3);
  MST(ell(X(520), Y(742), 36, 30, 0, TAU * 1.05, 40), { w: 6, col: YELD, amp: 1.5 }, wt('j1', 'balances'), 0.45);
  sparks(X(900), Y(790), 18, 32, [-1.2, -0.7, -0.2], wt('j1', 'balances') + 0.4);
  TXT('$110 paid to Tom\'s Timber', X(500), Y(812), 28, { f: 'PH', align: 'center', col: INK2 }, wt('j1', 'balances') + 0.8, 1.2);
}

// ----- B: the income statement, unchanged -----
function blockB(bx, by) {
  const X = x => bx + x, Y = y => by + y;
  const ti = wt('s1', 'income') - 0.2;
  cardTitle(X, Y, 'INCOME STATEMENT', wt('s1', 'income'), 700);
  box(X(30), Y(120), 940, 680, ti, 0.5);
  TXT('Amazing Stools Limited', X(500), Y(186), 44, { f: 'KB', align: 'center' }, ti + 0.5, 1.0);
  TXT('for day 2', X(500), Y(232), 36, { f: 'PH', align: 'center', col: INK2 }, ti + 1.3, 0.5);
  INK_(line(X(56), Y(256), X(944), Y(256)), { w: 2.4, amp: 0.9, passes: 1 }, ti + 1.6, 0.3);
  const tr = ti + 1.8;
  [['Wages', '500', 320], ['Superannuation', '60', 378], ['Training', '150', 436]].forEach(([a, b, y], i) => {
    TXT(a, X(70), Y(y), 44, { f: 'PH' }, tr + i * 0.35, 0.4); numRight(b, X(930), Y(y), 46, tr + i * 0.35 + 0.2, { d: 0.3 });
  });
  TXT('Total expenses', X(70), Y(512), 46, { f: 'KB' }, tr + 1.2, 0.5);
  INK_(line(X(56), Y(462), X(944), Y(462)), { w: 2.6, amp: 0.9, passes: 1 }, tr + 1.1, 0.3);
  numRight('710', X(930), Y(512), 50, tr + 1.4, { d: 0.4 });
  // the wood tries to get in, and is struck out
  const tm = wt('s1', 'wood');
  TXT('Wood', X(70), Y(584), 44, { f: 'PH', col: INK2 }, tm - 0.2, 0.4);
  numRight('100', X(930), Y(584), 46, tm + 0.1, { d: 0.4, col: INK2 });
  const tx = wt('s1', 'expense');
  INK_(line(X(56), Y(570), X(944), Y(576)), { w: 5, amp: 1.2, passes: 1 }, tx, 0.4);
  INK_(line(X(56), Y(580), X(944), Y(566)), { w: 5, amp: 1.2, passes: 1 }, tx + 0.3, 0.4);
  const ta = wt('s1', 'stool');
  TXT('an expense when it is USED', X(500), Y(640), 38, { f: 'KB', align: 'center' }, ta - 0.6, 1.0);
  MST(bez([X(250), Y(656)], [X(420), Y(664)], [X(580), Y(650)], [X(750), Y(660)]), { w: 22, col: YEL, amp: 1.2 }, ta + 0.6, 0.35);
  const tl = wt('s1', 'loss');
  TXT('Loss for the year', X(70), Y(716), 50, { f: 'KB' }, tl, 0.8);
  numRight('(710)', X(930), Y(716), 56, tl + 0.6, { d: 0.6 });
  TXT('unchanged', X(500), Y(764), 30, { f: 'PH', col: INK2 }, tl + 1.3, 0.5);
}

// ----- C: the balance sheet -----
function blockC(bx, by) {
  const X = x => bx + x, Y = y => by + y;
  const tb = wt('b1', 'balance');
  cardTitle(X, Y, 'BALANCE SHEET', tb, 640);
  box(X(30), Y(120), 940, 660, tb - 0.2, 0.5);
  TXT('Amazing Stools Limited', X(500), Y(184), 42, { f: 'KB', align: 'center' }, tb + 0.4, 1.0);
  TXT('at the end of day 2', X(500), Y(228), 34, { f: 'PH', align: 'center', col: INK2 }, tb + 1.2, 0.5);
  const t0 = tb + 1.4;
  TXT('ASSETS', X(265), Y(296), 40, { f: 'KB', align: 'center' }, t0, 0.5);
  TXT('LIABILITIES & EQUITY', X(735), Y(296), 32, { f: 'KB', align: 'center' }, t0 + 0.2, 0.9);
  INK_(line(X(56), Y(318), X(944), Y(318)), { w: 2.4, amp: 0.9, passes: 1 }, t0 + 0.4, 0.3);
  INK_(line(X(500), Y(260), X(500), Y(740)), { w: 2.6, amp: 0.8, passes: 1 }, t0 + 0.6, 0.4);
  // liabilities and equity, unchanged, written quickly first
  const tq = t0 + 0.8;
  TXT('Bank loan', X(540), Y(370), 36, { f: 'PH' }, tq, 0.4); numRight('11,000', X(940), Y(370), 42, tq + 0.2, { d: 0.4 });
  TXT('Super payable', X(540), Y(426), 36, { f: 'PH' }, tq + 0.5, 0.4); numRight('60', X(940), Y(426), 42, tq + 0.7, { d: 0.3 });
  TXT('Equity', X(540), Y(482), 36, { f: 'PH' }, tq + 0.9, 0.4); numRight('99,290', X(940), Y(482), 42, tq + 1.1, { d: 0.4 });
  const tt = wt('b1', 'transaction');
  TXT('Transaction', X(60), Y(370), 36, { f: 'KB' }, tt, 0.5); numRight('39,225', X(480), Y(370), 42, wt('b1', 'thirty') + 0.2, { d: 0.6 });
  MST(ell(X(380), Y(356), 120, 34, -0.05, -0.05 + TAU * 1.05, 60), { w: 5, col: YELD, amp: 1.4 }, wt('b1', 'twenty') + 0.6, 0.4);
  TXT('Deposit', X(60), Y(426), 36, { f: 'PH' }, wt('b1', 'twenty') + 0.9, 0.4); numRight('60,000', X(480), Y(426), 42, wt('b1', 'twenty') + 1.1, { d: 0.4 });
  TXT('Machinery', X(60), Y(482), 36, { f: 'PH' }, wt('b1', 'twenty') + 1.3, 0.4); numRight('10,000', X(480), Y(482), 42, wt('b1', 'twenty') + 1.5, { d: 0.4 });
  const tr = wt('b1', 'Raw');
  TXT('Raw materials', X(60), Y(538), 36, { f: 'KB' }, tr, 0.6); numRight('100', X(480), Y(538), 42, wt('b1', 'hundred', 1) + 0.1, { d: 0.4 });
  TXT('NEW', X(300), Y(534), 26, { f: 'KB', col: INK2 }, tr + 0.6, 0.25);
  const tg = wt('b1', 'GST');
  TXT('GST receivable', X(60), Y(594), 36, { f: 'PH' }, tg, 0.7); numRight('1,025', X(480), Y(594), 42, wt('b1', 'twenty', 1) - 0.2, { d: 0.5 });
  MST(ell(X(270), Y(556), 250, 74, -0.05, -0.05 + TAU * 1.05, 80), { w: 6, col: YELD, amp: 1.6 }, wt('b1', 'twenty', 1) + 0.6, 0.5);
  const tc = wt('b1', 'Cash');
  TXT('cash became wood', X(265), Y(646), 30, { f: 'PH', align: 'center', col: INK2 }, tc + 0.2, 0.8);
  INK_(line(X(56), Y(668), X(944), Y(668)), { w: 2.6, amp: 0.9, passes: 1 }, wt('b1', 'Both') - 0.5, 0.4);
  numRight('110,350', X(480), Y(728), 48, wt('b1', 'agree'), { d: 0.7 });
  numRight('110,350', X(940), Y(728), 48, wt('b1', 'agree') + 0.5, { d: 0.7 });
  TXT('=', X(520), Y(726), 60, { f: 'KB', align: 'center' }, wt('b1', 'fifty') - 0.2, 0.3);
  MST(ell(X(720), Y(714), 290, 52, -0.3, -0.3 + TAU * 1.05, 90), { w: 8, col: YELD, amp: 2.4 }, wt('b1', 'fifty') + 0.2, 0.7);
}

// ----- D: the commitment note -----
function blockD(bx, by) {
  const X = x => bx + x, Y = y => by + y;
  const tn = wt('n1', 'note');
  cardTitle(X, Y, 'NOTES', tn - 0.3, 420);
  box(X(30), Y(120), 940, 430, tn, 0.5);
  TXT('Note 1: Commitments', X(70), Y(190), 42, { f: 'KB' }, tn + 0.4, 0.9);
  INK_(line(X(56), Y(216), X(944), Y(216)), { w: 2.4, amp: 0.9, passes: 1 }, tn + 1.2, 0.3);
  const ta = wt('n1', 'agreed');
  TXT("Timber from Tom's Timber, still to come:", X(70), Y(272), 34, { f: 'PH' }, ta, 1.2);
  TXT('900 kg, 9 deliveries of 100 kg', X(70), Y(326), 36, { f: 'PH' }, wt('n1', 'nine'), 0.9);
  numRight('$900 + GST', X(930), Y(326), 40, wt('n1', 'dollars') - 0.2, { d: 0.6 });
  const tc = wt('n1', 'commitment');
  TXT('a commitment, NOT a liability', X(500), Y(410), 40, { f: 'KB', align: 'center' }, tc - 0.2, 1.0);
  MST(bez([X(180), Y(426)], [X(400), Y(434)], [X(600), Y(420)], [X(820), Y(430)]), { w: 22, col: YEL, amp: 1.2 }, wt('n1', 'liability') + 0.3, 0.4);
  TXT('owed only when the wood arrives', X(500), Y(484), 32, { f: 'PH', align: 'center', col: INK2 }, wt('n1', 'arrives') - 0.6, 0.9);
}

function buildPage() { blockA(BX[0], BY[0]); blockB(BX[1], BY[0]); blockC(BX[2], BY[0]); blockD(BX[2], BY[1]); }

// ---------- camera ----------
function camKeys() {
  const B = (c, r, dy = 0) => [BX[c] + 500, BY[r] + 440 + dy];
  const z = 1.1, a = B(0, 0), b = B(1, 0), c = B(2, 0), d = [BX[2] + 500, BY[1] + 300];
  const end = TO + 5;
  return [
    [0, a[0], a[1], z * 0.95], [ls('c1') + 0.8, a[0], a[1] - 60, z * 1.06], [wt('c1', 'asset') + 0.6, a[0], a[1] - 60, z * 1.08],
    [ls('j1') + 0.8, a[0], a[1], z], [wt('j1', 'balances') + 2.0, a[0], a[1], z * 1.02],
    [ls('s1') - 0.2, a[0] + 260, a[1], z * 1.0, 'whip'], [ls('s1') + 1.0, b[0], b[1], z], [wt('s1', 'loss') + 2.0, b[0], b[1] - 20, z * 1.03],
    [ls('b1') - 0.2, b[0] + 260, b[1], z * 1.0, 'whip'], [ls('b1') + 1.0, c[0], c[1] - 10, z * 1.06], [ls('n1') - 0.4, c[0], c[1] - 10, z * 1.08],
    [ls('n1') + 1.0, d[0], d[1] + 40, z * 1.06], [TO - 0.2, d[0], d[1] + 40, z * 1.08], [end, d[0], d[1] + 40, z * 1.08]];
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
