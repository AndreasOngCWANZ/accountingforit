// "Debit and Credit": Whiteboard Explainer body. All times are board-local seconds (film time = board time + OFF).
import * as W from './engine/wb.js';
import { clamp, lerp, mulberry } from '/core/lib.js';
const { INK } = W;

export const OFF = 8.0;                     // the Mid-century intro (0-8 s of the film) comes first
const ORDER = ['v02', 'v03', 'v04', 'v05', 'v06', 'v07', 'v08', 'v09', 'v10', 'v11', 'v12', 'v13', 'v14'];
const GAP = { v02: .15, v03: .5, v04: .15, v05: .7, v06: .15, v07: .9, v08: .15, v09: .8, v10: .15, v11: 1.4, v12: .15, v13: 1.0, v14: 0 };
export const NOTE = { v01: 0.7 };           // the intro line, in film time

export async function build() {
  await W.loadFont('tech', 'fonts/EMSTech.json');
  const words = await (await fetch('voices/words.json')).json();
  const dur = await (await fetch('voices/dur.json')).json();
  const lines = await (await fetch('lines.json')).json();
  const VO = {}; let c = .7;
  for (const id of ORDER) { VO[id] = c; c += dur[id] + GAP[id]; }
  const END = c + 1.7 + 2.6;                 // last line + hold + pull-back

  const norm = s => s.toLowerCase().replace(/[^a-z0-9]/g, '');
  const at = (id, w, k = 0, which = 1) => {
    let n = 0;
    for (const x of words[id]) if (norm(x[0]).startsWith(norm(w)) && n++ === k) return VO[id] + Math.max(0, x[which]);
    throw new Error(`word ${w} not in ${id}`);
  };
  const S = (id, w, k = 0) => at(id, w, k, 1), E = (id, w, k = 0) => at(id, w, k, 2);

  const tl = new W.Timeline();
  // ONE magic marker: it changes colour by itself between strokes (black = things, blue = process, orange = what matters)
  const M = new W.Pen('marker', INK.black, { park: [2200, 1320] });
  const K = { c: INK.black, n: 'black' }, O = { c: INK.orange, n: 'orange' }, B = { c: INK.blue, n: 'blue' };
  const PENS = [M];
  const T = W.text;
  const flat = x => (Array.isArray(x) ? x.flatMap(flat) : [x]);
  const LATE = [];
  const CONN = (id, shapes) => { flat(shapes).forEach(x => { x.conn = id; }); return shapes; };
  const D = (col, shapes, a, b, o = {}) => {                     // one marker: strokes queue up, so a window never starts before the marker is free
    const list = flat(shapes), free = M.segs.length ? M.segs[M.segs.length - 1].t1 + .05 : 0, st = Math.max(a, free);
    const need = Math.max(.2, list.reduce((q, x) => q + x.len, 0) / 3200 + .02 * list.length);
    if (st - a > .3) LATE.push([+a.toFixed(2), +(st - a).toFixed(2), col.n, list[0].kind]);
    return tl.draw(M, shapes, a, { by: Math.max(b, st + need), color: col.c, ...o });
  };


  // words placed one after another; returns {s: strokes, span: [{x0,x1}]}
  const seq = (parts, x, y, h, o = {}) => {
    const out = [], span = []; let cx = x;
    for (const p of parts) { const s = T(p, cx, y, { h, ...o }); out.push(s); span.push({ x0: cx, x1: cx + s.width }); cx += s.width + h * .42; }
    return { s: out, span, end: cx };
  };
  const ctr = (str, cx, y, h, o = {}) => T(str, cx, y, { h, align: 'center', ...o });

  // ───────── layout (world units; regions ~ one screen each)
  const A = { x: 1300, y: 1170 }, Bc = { x: 3500, y: 1170 }, C = { x: 5850, y: 1290 };
  const Dc = { x: 1500, y: 2800 }, Ec = { x: 3700, y: 2760 }, Fc = { x: 6150, y: 2800 };

  // ghosts: faint residue of old lessons
  const ghosts = [], gR = mulberry(99);
  for (let i = 0; i < 40; i++) {
    const x = gR() * 7600 + 200, y = gR() * 4100 + 200, k = gR();
    const o = { w: 12, alpha: .05 + gR() * .05, color: gR() < .2 ? '#8aa0c8' : '#9aa0a8' };
    if (k < .3) ghosts.push(...T(['x = 4', 'lab 3', 'TUE', 'q.2', 'f(x)', 'ok!', 'due fri', '= 12'][i % 8], x, y, { h: 50 + gR() * 40, ...o }));
    else if (k < .55) ghosts.push(W.circle(x, y, 40 + gR() * 110, o));
    else if (k < .8) ghosts.push(...W.arrow(x, y, x + (gR() - .5) * 500, y + (gR() - .5) * 300, o));
    else ghosts.push(W.line(x, y, x + 200 + gR() * 500, y + (gR() - .5) * 80, o));
  }

  // ═════════ A · the problem: one list (v02, v03)
  D(K, T('one list', 700, 790, { h: 72, w: 9 }), S('v02', 'problem'), E('v02', 'problem') + .5);
  const rows = [['+ 500   sold cloth', 910], ['- 300   bought cloth', 1010], ['- 80   rent', 1110], ['- 50   fees', 1210]];
  const r0 = Math.max(S('v02', 'Merchants'), E('v02', 'problem') + .55), r1 = E('v02', 'out') - .45, rdt = (r1 - r0) / 4;
  rows.forEach(([str, y], i) => D(K, T(str, 700, y, { h: 62, w: 8 }), r0 + i * rdt, r0 + i * rdt + rdt * .85));
  D(K, W.line(680, 1262, 1700, 1258, { w: 9 }), r1 + .05, r1 + .5);
  D(B, [...T('70', 1030, 1380, { h: 80, w: 9 }), W.circle(1100, 1350, 105, { w: 8 })], S('v03', 'A') + .1, S('v03', 'mistake') + .9);
  D(O, T('?', 1950, 1130, { h: 230, w: 22 }), S('v03', 'hide'), E('v03', 'hide') + .5);
  D(K, T('where is the cloth?', 1250, 1470, { h: 50, w: 7 }), E('v03', 'hide') + .55, E('v03', 'sight') + .1);

  // ═════════ B · write it twice (v04, v05)
  D(K, CONN('v04', W.arrow(1850, 1150, 2650, 1150, { w: 10, head: 26 })), S('v04', 'So') - 1.0, S('v04', 'So') - .05);
  const h4 = S('v04', 'wrote');
  D(K, T('write it twice', 2800, 790, { h: 72, w: 9 }), h4, h4 + .95);
  D(K, T('sell $500', 2800, 905, { h: 56, w: 7 }), h4 + 1.0, h4 + 1.55);
  const bx = [2740, 3490], bw = 560, by = 1010, bh = 240, r4 = S('v04', 'value');
  D(K, W.rect(bx[0], by, bw, bh, { w: 9 }), r4 - .1, r4 + .45);
  D(B, T('went to', bx[0] + 20, by - 18, { h: 40, w: 6 }), r4 + .1, r4 + .5);
  D(K, T('cash 500', bx[0] + 60, by + 150, { h: 62, w: 8 }), r4 + .5, r4 + 1.05);
  const q4 = Math.max(S('v04', 'came') - .1, r4 + 1.1);
  D(K, W.rect(bx[1], by, bw, bh, { w: 9 }), q4, q4 + .45);
  D(B, T('came from', bx[1] + 20, by - 18, { h: 40, w: 6 }), q4 + .1, q4 + .55);
  D(K, T('sales 500', bx[1] + 60, by + 150, { h: 62, w: 8 }), q4 + .5, q4 + 1.1);
  D(B, T('=', 3395, by + 150, { h: 110, w: 11, align: 'center' }), S('v05', 'sides'), S('v05', 'sides') + .35);
  D(O, T('double entry = a checksum', 2780, 1450, { h: 66, w: 8 }), S('v05', 'Double') - .1, E('v05', 'money') - .15);
  D(B, T('✓', 4130, 1210, { h: 120, w: 12 }), E('v05', 'money') - .5, E('v05', 'money') + .05);

  // ═════════ C · debit and credit are left and right (v06, v07)
  D(K, CONN('v06', W.arrow(4150, 1480, 5000, 1380, { w: 10, head: 26 })), S('v06', 'That') - 1.0, S('v06', 'That') - .05);
  const Tx = C.x, Ty = 1000;
  D(K, [W.line(Tx - 650, Ty, Tx + 650, Ty, { w: 13, over: 14 }), W.line(Tx, Ty, Tx, Ty + 520, { w: 13, over: 8 })], S('v06', 'words'), E('v06', 'mean') + .4);
  D(O, ctr('DEBIT', Tx - 325, Ty - 40, 96, { w: 11 }), S('v06', 'Debit'), E('v06', 'Debit') + .5);
  D(O, ctr('CREDIT', Tx + 325, Ty - 40, 96, { w: 11 }), S('v06', 'Credit'), E('v06', 'Credit') + .55);
  D(K, ctr('good?', Tx - 325, Ty + 250, 66, { w: 9 }), S('v07', 'Not'), E('v07', 'Not') + .4);
  D(K, ctr('bad?', Tx + 325, Ty + 250, 66, { w: 9 }), S('v07', 'bad') - .1, E('v07', 'bad') + .3);
  const eraseAt = S('v07', 'Just') - .75;      // two sweeps, one per side, so the T's own line stays
  tl.erase(W.zigzag(Tx - 620, Ty + 170, 560, 160, 5), eraseAt, .55, { width: 130 });
  tl.erase(W.zigzag(Tx + 60, Ty + 170, 560, 160, 5), eraseAt + .5, .55, { width: 130 });
  D(B, ctr('left', Tx - 325, Ty + 400, 82, { w: 10 }), S('v07', 'left'), E('v07', 'left') + .3);
  D(B, ctr('right', Tx + 325, Ty + 400, 82, { w: 10 }), S('v07', 'right'), E('v07', 'right') + .35);

  // ═════════ D · example: pay $100 for hosting (v08, v09)
  D(K, CONN('v08', W.curve([[5200, 1720], [4300, 2150], [2600, 2230], [1500, 2330]], { w: 10 })), S('v08', 'Pay') - 1.2, S('v08', 'Pay') - .05, { travel: 9000 });
  D(K, T('pay $100 for hosting', 700, 2400, { h: 66, w: 8 }), S('v08', 'Pay'), E('v08', 'hosting'));
  const hx = 1000, cx2 = 1900, ty = 2560, p8 = E('v08', 'hosting');
  D(K, [W.line(hx - 330, ty, hx + 330, ty, { w: 11 }), W.line(hx, ty, hx, ty + 420, { w: 11 }), ctr('hosting expense', hx, ty - 28, 50, { w: 7 })], p8 + .05, p8 + .75, { tag: 'T1' });
  D(K, [W.line(cx2 - 330, ty, cx2 + 330, ty, { w: 11 }), W.line(cx2, ty, cx2, ty + 420, { w: 11 }), ctr('cash', cx2, ty - 28, 50, { w: 7 })], p8 + .8, p8 + 1.4, { tag: 'T2' });
  D(O, ctr('100', hx - 165, ty + 190, 100, { w: 12 }), S('v08', 'left'), E('v08', 'left') + .3);
  D(O, ctr('100', cx2 + 165, ty + 190, 100, { w: 12 }), S('v09', 'right'), E('v09', 'right') + .3);
  D(B, [W.line(hx - 330, ty + 470, cx2 + 330, ty + 470, { w: 8 }), ...ctr('100 = 100', (hx + cx2) / 2, ty + 600, 84, { w: 10 })], S('v09', 'Debits'), E('v09', 'credits') + .2);
  const magAt = Math.max(S('v08', 'expense') - .1, p8 + 1.45), magMv = magAt + .6, magEnd = Math.max(magMv + .8, S('v08', 'left') + .05);
  const magPath = t => {
    if (t < magAt) return { vis: false };
    if (t < magAt + .3) { const u = (t - magAt) / .3; return { vis: true, x: cx2 + 165, y: ty + 330 - (1 - u) * 60, lift: 1 - u * u }; }
    if (t < magMv) return { vis: true, x: cx2 + 165, y: ty + 330, lift: 0 };
    if (t < magEnd) { const u = (t - magMv) / (magEnd - magMv), e = u * u * (3 - 2 * u); return { vis: true, x: lerp(cx2 + 165, hx - 165, e), y: ty + 330, lift: Math.sin(Math.PI * u) * .6 }; }
    return { vis: true, x: hx - 165, y: ty + 330, lift: 0 };
  };
  tl.cue(magAt, 'magnet'); tl.cue(magEnd, 'magnet');

  // ═════════ E · the equation (v10, v11)
  D(K, CONN('v10', W.curve([[2250, 3250], [2500, 3150], [2700, 2900], [2850, 2650]], { w: 10 })), S('v10', 'Why') - 1.0, S('v10', 'Why') - .05, { travel: 9000 });
  const ex = 2780, ey1 = 2640, ey2 = 2880;
  const l1 = seq(['Assets', '=', 'Liabilities', '+', 'Equity'], ex, ey1, 62, { w: 10 });
  const t1 = [S('v10', 'assets'), S('v10', 'equal'), S('v10', 'liabilities'), S('v10', 'plus'), S('v10', 'equity')];
  l1.s.forEach((st, i) => D(i === 1 || i === 3 ? B : K, st, t1[i] - .05, t1[i] + (i === 0 || i === 2 || i === 4 ? .6 : .3)));
  const l2 = seq(['Assets', '-', 'Liabilities', '-', 'Equity', '=', '0'], ex, ey2, 62, { w: 10 });
  const m0 = S('v11', 'Move') - .05, m1 = E('v11', 'zero'), mdt = (m1 - m0 - .4) / 6;
  const cols = [K, B, K, B, K, B, O];
  l2.s.forEach((st, i) => D(cols[i], st, m0 + i * mdt, m0 + i * mdt + (i % 2 === 0 ? Math.min(.6, mdt * 1.9) : Math.min(.3, mdt * .9)), { tag: 'l2' + i }));
  const lab = (str, x0, x1, y) => [...ctr(str, (x0 + x1) / 2, y + 75, 40, { w: 6 }), W.line(x0, y, x1, y + 6, { w: 7 })];
  const yl = ey2 + 40, z11 = E('v11', 'zero');
  D(O, lab('debit +', l2.span[0].x0, l2.span[0].x1, yl), z11 + .1, z11 + .5);
  D(O, lab('credit -', l2.span[2].x0, l2.span[2].x1, yl), z11 + .55, z11 + .95);
  D(O, lab('credit -', l2.span[4].x0, l2.span[4].x1, yl), z11 + 1.0, z11 + 1.4);

  // ═════════ F · signs (v12, v13)
  D(K, CONN('v12', W.curve([[4650, 3000], [5200, 2900], [5500, 2750], [5700, 2650]], { w: 10 })), S('v12', 'So') - 1.0, S('v12', 'So') - .05, { travel: 9000 });
  const fx = Fc.x, fy = 2620;
  D(K, [W.line(fx - 520, fy, fx + 520, fy, { w: 11 }), W.line(fx, fy, fx, fy + 400, { w: 11 })], S('v12', 'software') - .1, E('v12', 'stores') + .2);
  D(O, [...ctr('debit', fx - 260, fy - 30, 54, { w: 7 }), ...ctr('credit', fx + 260, fy - 30, 54, { w: 7 })], S('v12', 'debits') - .15, E('v12', 'debits') + .55);
  D(K, ctr('+100', fx - 260, fy + 210, 100, { w: 12 }), S('v12', 'positive'), E('v12', 'positive') + .5);
  D(K, ctr('-100', fx + 260, fy + 210, 100, { w: 12 }), S('v12', 'negative'), E('v12', 'negative') + .5);
  const e13 = S('v13', 'Every');
  D(B, W.line(fx - 460, fy + 460, fx + 460, fy + 455, { w: 9 }), e13 - .2, e13 + .4);
  const sumL = seq(['sum', '=', '0'], fx - 250, fy + 600, 110, { w: 13 });
  D(B, [sumL.s[0], sumL.s[1]], e13 + .45, e13 + 1.2);
  D(O, sumL.s[2], Math.max(e13 + 1.25, S('v13', 'zero') - .1), Math.max(e13 + 1.8, E('v13', 'zero') + .1));
  const lx = 7180, w13 = S('v13', 'whole');
  D(K, ctr('whole ledger', lx + 20, fy - 30, 44, { w: 6 }), w13 - .2, w13 + .3);
  ['+500', '-500', '+100', '-100'].forEach((str, i) => D(K, ctr(str, lx, fy + 70 + i * 82, 58, { w: 7 }), w13 + .35 + i * .24, w13 + .35 + i * .24 + .2));
  D(B, [W.line(lx - 90, fy + 395, lx + 90, fy + 393, { w: 7 }), ...ctr('0', lx, fy + 505, 80, { w: 10 })], w13 + 1.4, w13 + 2.0);

  // ═════════ G · just a convention (v14)
  D(K, CONN('v14', W.curve([[6150, 3360], [6050, 3440], [5900, 3500], [5750, 3560]], { w: 10 })), S('v14', 'It') - 1.0, S('v14', 'It') - .05, { travel: 9000 });
  D(K, T('just a convention', 5300, 3690, { h: 78, w: 10 }), S('v14', 'It'), E('v14', 'convention') + .1);
  D(K, T('like endianness:', 5300, 3830, { h: 56, w: 7 }), E('v14', 'convention') + .15, E('v14', 'endianness') + .1);
  const en = seq(['12 34', 'or', '34 12'], 5300, 3980, 64, { w: 8 });
  D(B, en.s[0], S('v14', 'Pick') - .1, S('v14', 'Pick') + .6);
  D(K, en.s[1], S('v14', 'side') - .1, S('v14', 'side') + .3);
  D(B, en.s[2], S('v14', 'agree') - .1, S('v14', 'agree') + .6);
  // the closing move: the zero is circled twice, the pen caps
  const z0 = sumL.span[2], zx = (z0.x0 + z0.x1) / 2, zy = fy + 600 - 55;
  D(O, [W.circle(zx, zy, 105, { w: 11, lap: .35 }), W.circle(zx, zy, 122, { w: 11, lap: .35, a0: -2.6 })], S('v14', 'sums') - .15, E('v14', 'themselves') + .1);

  tl.cue(magAt, 'magnet'); tl.cue(S('v07', 'Just') - .55, 'eraseCue');
  tl.end();

  // ───────── camera: pen-led moves between regions, holds where the viewer reads
  const LV = id => Math.min(...M.segs.filter(g => g.s.conn === id).map(g => g.t0));
  const reg = [   // [leave time, x, y, zoom]: the camera leaves a region while the pen draws the connector to the next one
    [LV('v04'), 1450, 1170, 1.0], [LV('v06'), 3490, 1190, 1.0], [LV('v08'), 5850, 1290, 1.0],
    [LV('v10'), 1450, 2770, 1.0], [LV('v12'), 3630, 2800, .98], [LV('v14'), 6465, 2900, .97],
  ];
  const G = [0, 5900, 3480, .8];
  const keys = [[0, reg[0][1], reg[0][2], reg[0][3], 0, 'l']];
  reg.forEach((r, i) => {
    const n = reg[i + 1] || G;
    keys.push([r[0], r[1], r[2], r[3], 0, 'l'], [r[0] + 1.1, n[1], n[2], n[3], 0, 'io']);
  });
  keys.push([VO.v14 + dur.v14 + 1.7, G[1], G[2], G[3], 0, 'l'], [END, 4000, 2250, .2, 0, 'io']);
  const cam = new W.Camera(keys);

  // the magic marker: its cap and band blend to the next stroke's colour in the gap before it, with a small sparkle
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mixc = (a, b, u) => '#' + hex(a).map((v, i) => Math.round(v + (hex(b)[i] - v) * u).toString(16).padStart(2, '0')).join('');
  const segs = M.segs.slice().sort((a, b) => a.t0 - b.t0);
  const changes = [];
  segs.forEach((g, i) => { if (i && g.s.color !== segs[i - 1].s.color) changes.push({ t: Math.max(segs[i - 1].t1 + .02, g.t0 - .4), t1: g.t0, from: segs[i - 1].s.color, to: g.s.color }); });
  const markerColour = t => {
    const i = segs.findIndex(g => g.t1 >= t); if (i < 0) return segs[segs.length - 1].s.color;
    if (t >= segs[i].t0 || i === 0) return segs[i].s.color;
    const c = changes.find(c => c.t1 === segs[i].t0);
    if (!c) return segs[i].s.color;
    return mixc(c.from, c.to, clamp((t - c.t) / Math.max(.05, c.t1 - c.t)));
  };
  const sparkles = (ctx, t, cm) => {
    const c = changes.find(c => t >= c.t && t < c.t1 + .35); if (!c) return;
    const pose = W.penPose(M, t, cam); if (!pose) return;
    const u = clamp((t - c.t) / (c.t1 - c.t + .35)), [sx, sy] = W.toScreen(cm, pose.x, pose.y), R = mulberry(Math.round(c.t * 100));
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = c.to; ctx.globalAlpha = Math.sin(Math.PI * u) * .9;
    for (let k = 0; k < 7; k++) {
      const a = R() * 6.283, r = (30 + R() * 55) * (.4 + u), px = sx + Math.cos(a) * r, py = sy - 30 + Math.sin(a) * r, q = (7 + R() * 7) * Math.sin(Math.PI * u);
      ctx.beginPath(); for (let j = 0; j < 8; j++) { const aa = j * Math.PI / 4, rr = j % 2 ? q * .3 : q; ctx.lineTo(px + Math.cos(aa) * rr, py + Math.sin(aa) * rr); } ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  };
  reg.forEach(r => tl.cue(r[0], 'camMove')); changes.forEach(c => tl.cue(c.t, 'colour', { to: c.to }));
  window.__late = LATE;
  const board = new W.Board(tl, { ghosts });
  board.objs.push({ draw: (ctx, t, cm) => { const p = magPath(t); if (p.vis) W.drawPinMagnet(ctx, p.x, p.y, cm, { lift: p.lift, size: 120 }); } });
  board.objs.push({ draw: (ctx, t, cm) => { for (const e of tl.erasers) W.drawEraser(ctx, e, t, cm); } });
  const QS = new URLSearchParams(location.search);
  if (!QS.has('nopens')) board.objs.push({ draw: (ctx, t, cm) => { const px = Object.assign(Object.create(Object.getPrototypeOf(M)), M, { color: markerColour(t) }); W.drawMarker(ctx, px, W.penPose(M, t, cam), cm, t); sparkles(ctx, t, cm); } });

  // ───────── subtitles: split at clauses, merged while a caption stays under 44 characters
  const subs = [];
  for (const L of lines) {
    if (!VO[L.id]) continue;
    const ws = words[L.id].map(w => [w[0], Math.max(0, w[1]), w[2]]), t0 = VO[L.id];
    const cum = [0]; ws.forEach(w => cum.push(cum[cum.length - 1] + w[0].length + 1)); const tot = cum[cum.length - 1];
    const timeAt = f => { const cc = f * tot; let i = 0; while (i < ws.length - 1 && cum[i + 1] <= cc) i++; const u = clamp((cc - cum[i]) / (cum[i + 1] - cum[i])); return lerp(ws[i][1], ws[i][2], u); };
    const parts = L.text.match(/[^,.:?]+[,.:?…]*\s*/g).reduce((acc, p) => {
      const last = acc[acc.length - 1];
      if (last != null && (last + p).trim().length <= 44) acc[acc.length - 1] += p; else acc.push(p); return acc; }, []);
    let c0 = 0;
    for (const p of parts) {
      const f0 = c0 / L.text.length, f1 = (c0 + p.trimEnd().length) / L.text.length; c0 += p.length;
      subs.push({ t0: t0 + (f0 === 0 ? ws[0][1] : timeAt(f0)) - .05, t1: t0 + (f1 >= .999 ? ws[ws.length - 1][2] : timeAt(f1)) + .35, text: p.trim() });
    }
  }
  for (let i = 0; i < subs.length - 1; i++) subs[i].t1 = Math.min(Math.max(subs[i].t1, subs[i].t0 + 1.4), subs[i + 1].t0 - .04);
  board.overlays.push({
    draw: (ctx, t) => {
      const s = subs.find(s => t >= s.t0 && t < s.t1); if (!s) return;
      const a = Math.min(1, (t - s.t0) / .12, (s.t1 - t) / .12);
      ctx.font = '44px AD';
      let rows = [s.text];
      if (ctx.measureText(s.text).width > 1250) {
        const ws = s.text.split(' '); let best = 1, bd = 1e9;
        for (let i = 1; i < ws.length; i++) { const d = Math.abs(ctx.measureText(ws.slice(0, i).join(' ')).width - ctx.measureText(ws.slice(i).join(' ')).width); if (d < bd) { bd = d; best = i; } }
        rows = [ws.slice(0, best).join(' '), ws.slice(best).join(' ')];
      }
      const w = Math.max(...rows.map(r => ctx.measureText(r).width)) + 64, h = 70 + (rows.length - 1) * 52, y0 = 1038 - h;
      ctx.globalAlpha = a * .9; ctx.fillStyle = '#fdfcf8'; ctx.shadowColor = 'rgba(30,30,40,.18)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 4;
      ctx.beginPath(); ctx.roundRect(960 - w / 2, y0, w, h, 14); ctx.fill();
      ctx.shadowColor = 'transparent'; ctx.globalAlpha = a;
      ctx.fillStyle = INK.orange; ctx.fillRect(960 - w / 2 + 22, y0 + h - 12, 36, 4);
      ctx.fillStyle = '#23262c'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      rows.forEach((r, i) => ctx.fillText(r, 960, y0 + 37 + i * 52));
    }
  });
  if (QS.has('nosubs')) board.overlays.length = 0;

  // ───────── frame render with motion blur on fast camera moves
  const off = new OffscreenCanvas(1920, 1080), oc = off.getContext('2d');
  function render(ctx, t) {
    const dt = 1 / 24, a = cam.at(t), b = cam.at(Math.max(0, t - dt));
    const sp = Math.hypot((a.x - b.x) * a.z, (a.y - b.y) * a.z) + Math.abs(Math.log(a.z / b.z)) * 900;
    const N = sp > 14 ? Math.min(12, Math.ceil(sp * .5 / 4)) : 1;
    if (N === 1) { board.render(ctx, t, cam); return; }
    const ov = board.overlays; board.overlays = [];
    for (let i = 0; i < N; i++) { board.render(oc, t - dt * .5 * i / (N - 1), cam); ctx.globalAlpha = 1 / (i + 1); ctx.drawImage(off, 0, 0); }
    ctx.globalAlpha = 1; board.overlays = ov;
    for (const o of ov) { ctx.save(); o.draw(ctx, t); ctx.restore(); }
  }

  const nm = { [INK.black]: 'black', [INK.blue]: 'blue', [INK.orange]: 'orange' }, byT = new Map(M.segs.map(g => [g.t0.toFixed(3), nm[g.s.color]]));
  tl.ev.forEach(e => { const k = byT.get((+e.t).toFixed(3)); if (e.pen && k) e.pen = k; });
  const ev = [...tl.ev, ...Object.entries(VO).map(([id, t]) => ({ t, type: 'vo', id }))].sort((a, b) => a.t - b.t);
  for (const e of ev) if (e.x != null) { const cm = cam.at(e.t), [px, py] = W.toScreen(cm, e.x, e.y); e.pan = +clamp((px - 960) / 1400, -.7, .7).toFixed(2); e.z = +cm.z.toFixed(2); e.on = px > -100 && px < 2020 && py > -100 && py < 1180 ? 1 : 0; }
  return { dur: END, render, ev, subs, cam, tl, VO, cues: {} };
}
