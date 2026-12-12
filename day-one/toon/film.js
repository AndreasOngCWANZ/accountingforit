// Day One, the Mid-century Cartoon acts: Act 1 (June, the building, the investors) and Act 3 (the audit).
// Film time is the master timeline (timeline.json). Rendered in two segments: A1 and A3.
import { PAL, setClock, shape, plane, ink, rays, ellipse, rect, rrect, spline, move, star, sparkle, text, paperFinish, clamp, lerp, seg, ss, eo, eio, back, twos, TAU, dashed, subpath, pointAt } from './engine/toon.js';
import { drawPerson, OUTFITS, armJoints, toScreen, drawHand } from './engine/people.js';

const W = 1920, H = 1080, FY = 900, PAPER = '#fbfaf6', GREEN = '#4FA35A', GREEND = '#2F7A3C';
let TL = null, CUES = [];
export let A1 = [0, 23.17], A3 = [159.5, 228.11];
export async function setup() {
  TL = await (await fetch('timeline.json')).json();
  A1 = [0, TL.acts['1'][1] + 1.5]; A3 = [TL.acts['3'][0] - 2.2, TL.end];
  const P = []; TL.lines.forEach(l => l.pieces.forEach(p => P.push(p)));
  CUES = P.map((p, i) => { const nx = P[i + 1]; let c1 = Math.max(p.t1 + 0.5, p.t0 - 0.05 + 1.8); if (nx && nx.t0 - 0.05 < c1) c1 = Math.max(p.t1 + 0.1, nx.t0 - 0.05); return { c0: p.t0 - 0.05, c1, text: p.disp }; });
}
const norm = s => s.toLowerCase().replace(/[^a-z0-9$]/g, '');
function wt(id, key, n = 0) {
  const L = TL.lines.find(l => l.id === id); let k = 0;
  for (const [w, a] of L.words) if (norm(w).startsWith(norm(key))) { if (k++ === n) return a; }
  throw new Error('no word ' + key + ' in ' + id);
}
const ls = id => TL.lines.find(l => l.id === id).t0;
const EVT = [];
export function events() { return EVT.slice(); }

// ---------------------------------------------------------------- helpers
const mix = (a, b, u) => ({ a1: lerp(a.a1, b.a1, u), a2: lerp(a.a2, b.a2, u) });
const UA = 100, FA = 92;
// two-bone IK: arm angles that put the hand of `which` on a screen point
function ik(pose, which, tx, ty, bend = 1) {
  const sh = armJoints(pose, which).sh, s = pose.s ?? 1, d = pose.dir ?? 1;
  const lx = (tx - pose.x) / (s * d), ly = (ty - pose.y) / s, dx = lx - sh[0], dy = ly - sh[1];
  const dist = clamp(Math.hypot(dx, dy), 30, UA + FA - 3), th = Math.atan2(dy, dx);
  const A = Math.acos(clamp((UA * UA + dist * dist - FA * FA) / (2 * UA * dist), -1, 1)), a1 = th + bend * A;
  const ex = sh[0] + Math.cos(a1) * UA, ey = sh[1] + Math.sin(a1) * UA;
  return { a1, a2: Math.atan2(ly - ey, lx - ex) };
}
const wig = t => (Math.floor(twos(t) * 6) % 2 ? 0.05 : -0.03);

function caption(ctx, str, a, y0 = 944) {
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(0, (1 - a) * 12);
  ctx.font = '500 40px Jost'; const w = ctx.measureText(str).width + 150, x0 = W / 2 - w / 2, h = 76;
  shape(ctx, rrect(x0, y0, w, h, 22), { fill: PAL.white, line: 3, seed: 700, grain: 0.15, breaks: 0.1 });
  star(ctx, x0 + 44, y0 + h / 2, 17, { n: 4, inner: 0.35, fill: PAL.coral, off: [0, 0], rot: twos(1) });
  star(ctx, x0 + w - 44, y0 + h / 2, 17, { n: 4, inner: 0.35, fill: PAL.mustard, off: [0, 0] });
  text(ctx, str, W / 2, y0 + 50, { font: '500 40px Jost', fill: PAL.ink, align: 'center' });
  ctx.restore();
}
// colour-block wipes: blocks rise from the bottom (cover) or slide up and out (uncover)
function cover(ctx, t, a) {
  for (const [c, a0] of [[PAL.mustard, 0], [PAL.coral, 0.25], [PAPER, 0.5]]) { const k = eio(seg(t, a + a0, a + a0 + 1.1)); if (k > 0) { ctx.fillStyle = c; ctx.fillRect(0, H * (1 - k), W, H * k + 2); } }
}
function uncover(ctx, t, a) {
  for (const [c, a0] of [[PAL.mustard, 0.5], [PAL.coral, 0.25], [PAPER, 0]]) { const k = eio(seg(t, a + a0, a + a0 + 1.1)); if (k < 1) { ctx.fillStyle = c; ctx.fillRect(0, -H * k - 2, W, H + 4); } }
}
// a side wipe that hides a cut at time tc: three bands sweep left to right
function blockCut(ctx, t, tc) {
  const u = (t - (tc - 0.5)) / 1.0; if (u <= 0 || u >= 1) return;
  [PAL.mustard, PAL.coral, PAL.teal].forEach((c, i) => { const p = clamp(u * 1.3 - i * 0.14); const x = lerp(-W - 60, W + 60, eio(p)); ctx.fillStyle = c; ctx.fillRect(x - 40, 0, W + 80, H); });
}
function iris(ctx, cx, cy, r, color, drawInside) {
  ctx.save(); ctx.fillStyle = color; ctx.fillRect(0, 0, W, H);
  ctx.beginPath(); ctx.arc(cx, cy, Math.max(0.1, r), 0, TAU); ctx.clip(); drawInside(); ctx.restore();
  if (r > 4) { ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.lineWidth = 8; ctx.strokeStyle = PAL.ink; ctx.stroke(); ctx.restore(); }
}
function camT(ctx, c) { ctx.translate(W / 2, H / 2); ctx.scale(c.z, c.z); ctx.translate(-c.x, -c.y); }

// ---------------------------------------------------------------- set pieces
function room(ctx, t, o = {}) {
  plane(ctx, rect(-80, -80, W + 160, FY + 80), PAL.tealL, { grain: 0.3 });
  plane(ctx, rect(-80, FY, W + 160, H - FY + 120), PAL.teal, { grain: 0.35 });
  ink(ctx, [[-60, FY], [W + 60, FY]], 5, { seed: 9, breaks: 0.35, color: PAL.tealDD });
  shape(ctx, rrect(210, 150, 330, 300, 22), { fill: PAL.mustardL, line: 4.5, seed: 21, grain: 0.3 });
  rays(ctx, 375, 300, 18, 150, PAL.mustard, { rot: twos(t) * 0.04, alpha: 0.5 });
  ink(ctx, [[375, 150], [375, 450]], 4, { seed: 22, breaks: 0.1 }); ink(ctx, [[210, 300], [540, 300]], 4, { seed: 23, breaks: 0.1 });
  shape(ctx, ellipse(1540, 230, 84, 84, 40), { fill: PAL.white, line: 4.5, seed: 24, grain: 0.2 });
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; ink(ctx, [[1540 + Math.cos(a) * 66, 230 + Math.sin(a) * 66], [1540 + Math.cos(a) * 76, 230 + Math.sin(a) * 76]], 3, { seed: 30 + i, taper: false }); }
  const ma = (t / 30) * TAU - 1.57; ink(ctx, [[1540, 230], [1540 + Math.cos(ma) * 54, 230 + Math.sin(ma) * 54]], 4.5, { seed: 40 }); ink(ctx, [[1540, 230], [1566, 244]], 6, { seed: 41 });
  shape(ctx, rect(880, 130, 220, 170), { fill: PAL.white, line: 4, seed: 42, grain: 0.2 });
  shape(ctx, rect(930, 180, 120, 20), { fill: PAL.kraft, line: 3, seed: 43 }); [[942, 200, 934, 262], [1038, 200, 1048, 262], [990, 200, 990, 250]].forEach(([a, b, c, d], i) => ink(ctx, [[a, b], [c, d]], 6, { seed: 44 + i, color: PAL.brown }));
  if (o.stool) stool(ctx, 1620, FY + 6, 1, t);
}
function stool(ctx, x, y, s, t, wob = true) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(wob ? Math.sin(twos(t) * 2.6) * 0.012 : 0);
  [[-60, -150, -80, 0], [50, -150, 70, 0], [0, -150, -4, -22]].forEach(([a, b, c, d], i) => { ink(ctx, [[a, b], [c, d]], 20, { seed: 50 + i, taper: false, wob: 0.05 }); ink(ctx, [[a + 5, b + 3], [c + 5, d + 3]], 12, { seed: 55 + i, taper: false, color: PAL.kraft, wob: 0.04 }); });
  shape(ctx, rrect(-110, -190, 220, 50, 20), { fill: PAL.mustard, line: 4.5, seed: 60, grain: 0.3, shade: [{ pts: [[30, -200], [120, -200], [120, -130], [30, -130]], color: PAL.mustardD, alpha: 0.6 }] });
  ctx.restore();
}
function table(ctx, x0, x1, top = 700) {
  shape(ctx, rrect(x0, top, x1 - x0, 36, 10), { fill: PAL.kraftL, line: 4.5, seed: 70, grain: 0.35, breaks: 0.15 });
  shape(ctx, rect(x0 + 30, top + 36, x1 - x0 - 60, FY - top - 30), { fill: PAL.kraft, line: 4.5, seed: 71, grain: 0.4, breaks: 0.2, shade: [{ pts: [[x1 - 260, top], [x1, top], [x1, FY], [x1 - 260, FY]], color: PAL.kraftD, alpha: 0.5 }] });
  ink(ctx, [[x0 + 60, top + 90], [x1 - 60, top + 90]], 2.6, { seed: 72, color: PAL.kraftD, breaks: 0.3 });
}
function building(ctx, t, o = {}) {
  const x = 120, y = FY, bw = 820, bh = 560;
  plane(ctx, rect(-80, -80, W + 160, FY + 80), PAL.mustardL, { grain: 0.25 });
  rays(ctx, 1560, 200, 26, 700, PAL.mustard, { rot: twos(t) * 0.03, alpha: 0.28 });
  star(ctx, 1560, 200, 110, { n: 14, inner: 0.82, fill: PAL.mustard, line: 0, off: [0, 0] });
  plane(ctx, rect(-80, FY, W + 160, H - FY + 120), PAL.avocado, { grain: 0.35 });
  ink(ctx, [[-60, FY], [W + 60, FY]], 5, { seed: 9, breaks: 0.35, color: PAL.avocadoD });
  [[1100, 0.9], [1700, 1.1]].forEach(([tx, s], i) => { ink(ctx, [[tx, FY], [tx, FY - 220 * s]], 14, { seed: 80 + i, taper: false, color: PAL.brown }); shape(ctx, ellipse(tx, FY - 280 * s, 90 * s, 100 * s, 30), { fill: PAL.teal, line: 4, seed: 82 + i, grain: 0.4, shade: [{ pts: ellipse(tx + 40 * s, FY - 270 * s, 70 * s, 90 * s, 20), color: PAL.tealD, alpha: 0.6 }] }); });
  shape(ctx, rect(x, y - bh, bw, bh), { fill: PAL.blue, line: 5, seed: 90, grain: 0.35, breaks: 0.2, shade: [{ pts: [[x + bw - 220, y - bh], [x + bw, y - bh], [x + bw, y], [x + bw - 220, y]], color: PAL.blueD, alpha: 0.55 }] });
  shape(ctx, rect(x - 24, y - bh - 54, bw + 48, 64), { fill: PAL.plum, line: 5, seed: 91, grain: 0.3 });
  for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) { if (r === 1 && (c === 1 || c === 2)) continue; shape(ctx, rrect(x + 56 + c * 190, y - bh + 50 + r * 150, 110, 110, 12), { fill: ((r + c + Math.floor(t / 4)) % 3 === 0) ? PAL.mustardL : PAL.white, line: 4, seed: 92 + r * 4 + c, grain: 0.25 }); ink(ctx, [[x + 111 + c * 190, y - bh + 50 + r * 150], [x + 111 + c * 190, y - bh + 160 + r * 150]], 3, { seed: 110 + r * 4 + c }); }
  const dx = x + 410;
  shape(ctx, rect(dx - 70, y - 250, 140, 250), { fill: PAL.brown, line: 4.5, seed: 120, grain: 0.35, shade: [{ pts: [[dx + 10, y - 250], [dx + 70, y - 250], [dx + 70, y], [dx + 10, y]], color: '#5E3920', alpha: 0.6 }] });
  shape(ctx, ellipse(dx + 40, y - 120, 8, 8, 10), { fill: PAL.mustard, line: 2, seed: 121, grain: 0 });
  for (let i = 0; i < 6; i++) shape(ctx, [[dx - 110 + i * 37, y - 290], [dx - 110 + (i + 1) * 37, y - 290], [dx - 100 + (i + 1) * 36, y - 250], [dx - 100 + i * 36, y - 250]], { fill: i % 2 ? PAL.white : PAL.coral, line: 3, seed: 130 + i, grain: 0.3 });
  shape(ctx, rect(dx - 100, y - 18, 200, 18), { fill: PAL.paperDD, line: 4, seed: 140, grain: 0.3 });
  const k = o.sign ?? 1, sx = x + bw / 2, sy = y - bh - 130;
  if (k > 0) {
    ctx.save(); ctx.translate(sx, sy); ctx.scale(k, k);
    shape(ctx, rrect(-370, -70, 740, 140, 20), { fill: PAL.white, line: 5, seed: 141, grain: 0.25 });
    shape(ctx, rrect(-352, -54, 704, 108, 14), { fill: PAL.coral, line: 0, seed: 142, grain: 0.3 });
    text(ctx, 'AMAZING STOOLS', 60, 12, { font: '70px Slab', fill: PAL.white, plate: PAL.coralD, off: [4, 4], align: 'center', maxW: 600 });
    text(ctx, 'LIMITED', 60, 50, { font: '500 26px Jost', fill: PAL.white, align: 'center', track: 12 });
    stool(ctx, -300, 42, 0.34, t, false);
    ctx.restore();
  }
}

// ---------------------------------------------------------------- the paper props
function drawStatement(ctx, cx, cy, k, o = {}) {   // the bank statement (portrait), local size 560 x 740
  const w = 560, h = 740, rot = o.rot ?? 0, detail = o.detail ?? 1;
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); ctx.scale(k, k);
  shape(ctx, rect(-w / 2, -h / 2, w, h), { fill: PAL.white, line: 5, seed: 200, grain: 0.2, breaks: 0.1 });
  shape(ctx, rect(-w / 2, -h / 2, w, 120), { fill: PAL.teal, line: 0, seed: 201, grain: 0.3 });
  text(ctx, 'BANK OF PROMISES', 0, -h / 2 + 62, { font: '48px Slab', fill: PAL.white, plate: PAL.tealDD, off: [3, 3], align: 'center' });
  text(ctx, 'ACCOUNT STATEMENT', 0, -h / 2 + 100, { font: '500 24px Jost', fill: PAL.white, align: 'center', track: 6 });
  if (detail > 0.5) {
    text(ctx, 'Amazing Stools Limited', -w / 2 + 36, -h / 2 + 176, { font: '600 34px Jost', fill: PAL.ink });
    text(ctx, 'Statement date: day 1', -w / 2 + 36, -h / 2 + 214, { font: '400 26px Jost', fill: PAL.inkSoft });
    ink(ctx, [[-w / 2 + 30, -h / 2 + 244], [w / 2 - 30, -h / 2 + 244]], 3, { seed: 202, taper: false, breaks: 0.1 });
    text(ctx, 'ACCOUNT', -w / 2 + 36, -h / 2 + 282, { font: '600 24px Jost', fill: PAL.tealD, track: 3 });
    text(ctx, 'CLOSING BALANCE', w / 2 - 36, -h / 2 + 282, { font: '600 24px Jost', fill: PAL.tealD, track: 3, align: 'right' });
    [['Transaction account', '$40,000.00'], ['3-month deposit', '$60,000.00']].forEach(([a, b], i) => { const y = -h / 2 + 352 + i * 96; text(ctx, a, -w / 2 + 36, y, { font: '500 32px Jost', fill: PAL.ink }); text(ctx, b, w / 2 - 36, y, { font: '600 36px Jost', fill: PAL.ink, align: 'right' }); ink(ctx, [[-w / 2 + 30, y + 26], [w / 2 - 30, y + 26]], 2, { seed: 210 + i, taper: false, color: PAL.paperDD }); });
    for (let i = 0; i < 4; i++) ink(ctx, [[-w / 2 + 36, h / 2 - 190 + i * 30], [w / 2 - 36 - (i % 2) * 90, h / 2 - 190 + i * 30]], 3, { seed: 220 + i, taper: false, color: PAL.blueL });
  } else for (let i = 0; i < 6; i++) ink(ctx, [[-w / 2 + 40, -h / 2 + 190 + i * 80], [w / 2 - 40 - (i % 3) * 70, -h / 2 + 190 + i * 80]], 9, { seed: 220 + i, taper: false, color: PAL.blueL });
  ctx.restore();
}
function tick(ctx, x, y, s, u, col = GREEN) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ink(ctx, subpath([[-18, 2], [-5, 18], [22, -18]], clamp(u)), 13, { seed: 300, color: col, taper: false, wob: 0.05 }); ctx.restore();
}
function reportDoc(ctx, cx, cy, k, o = {}) {   // the auditor's report (portrait), local 480 x 640
  const w = 480, h = 640; ctx.save(); ctx.translate(cx, cy); ctx.rotate(o.rot ?? 0); ctx.scale(k, k);
  shape(ctx, rect(-w / 2, -h / 2, w, h), { fill: PAL.white, line: 5, seed: 230, grain: 0.2, breaks: 0.1 });
  shape(ctx, rect(-w / 2 + 22, -h / 2 + 22, w - 44, 6), { fill: PAL.plum, line: 0, off: [0, 0], grain: 0 });
  text(ctx, "AUDITOR'S", 0, -h / 2 + 110, { font: '60px Slab', fill: PAL.ink, plate: PAL.mustard, off: [4, 4], align: 'center' });
  text(ctx, 'REPORT', 0, -h / 2 + 178, { font: '60px Slab', fill: PAL.ink, plate: PAL.mustard, off: [4, 4], align: 'center' });
  for (let i = 0; i < 6; i++) ink(ctx, [[-w / 2 + 50, -h / 2 + 250 + i * 34], [w / 2 - 50 - (i % 3) * 50, -h / 2 + 250 + i * 34]], 3.2, { seed: 231 + i, taper: false, color: PAL.blueL });
  const sk = clamp(o.seal ?? 1);
  if (sk > 0) { ctx.save(); ctx.translate(120, 215); ctx.scale(sk, sk); star(ctx, 0, 0, 82, { n: 16, inner: 0.82, fill: GREEN, line: 3.5, seed: 240 }); shape(ctx, ellipse(0, 0, 58, 58, 30), { fill: GREEN, line: 3, seed: 241, grain: 0.15 }); ink(ctx, [[-26, 2], [-8, 22], [28, -22]], 12, { seed: 242, color: PAL.white, taper: false }); ctx.restore(); }
  ctx.restore();
}
function bankIcon(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  shape(ctx, [[-130, -120], [0, -200], [130, -120]], { fill: PAL.teal, line: 5, seed: 250, grain: 0.3 });
  shape(ctx, rect(-140, -120, 280, 22), { fill: PAL.tealL, line: 4.5, seed: 251 });
  [-90, -30, 30, 90].forEach((cx, i) => shape(ctx, rect(cx - 16, -96, 32, 120), { fill: PAL.white, line: 4, seed: 252 + i, grain: 0.25 }));
  shape(ctx, rect(-150, 24, 300, 26), { fill: PAL.tealL, line: 4.5, seed: 260 }); shape(ctx, rect(-170, 50, 340, 22), { fill: PAL.teal, line: 4.5, seed: 261 });
  shape(ctx, ellipse(0, -135, 17, 17, 20), { fill: PAL.white, line: 3, seed: 262 });
  ctx.restore();
}
function envelope(ctx, x, y, s, rot, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  shape(ctx, rect(-110, -72, 220, 144), { fill: o.fill || PAL.white, line: 5, seed: 270, grain: 0.2, breaks: 0.1 });
  ink(ctx, [[-110, -72], [0, 14], [110, -72]], 4, { seed: 271, taper: false });
  if (o.seal) { star(ctx, 0, 14, 34, { n: 14, inner: 0.8, fill: GREEN, line: 3, seed: 272 }); ink(ctx, [[-12, 14], [-3, 25], [14, 2]], 6, { seed: 273, color: PAL.white, taper: false }); }
  ctx.restore();
}
function sparkles(ctx, t, x, y, t0, n = 6, R = 140) {
  for (let i = 0; i < n; i++) { const k = seg(t, t0 + i * 0.07, t0 + 0.7 + i * 0.07); if (k > 0 && k < 1) { const a = i / n * TAU + 0.4; sparkle(ctx, x + Math.cos(a) * R * eo(k), y + Math.sin(a) * R * eo(k), 24 * Math.sin(k * Math.PI), { fill: i % 2 ? PAL.mustard : PAL.white }); } }
}

// ---------------------------------------------------------------- people, posed
const JUNE = { x: 760, y: FY + 4, s: 1.0, dir: 1, view: 'q', outfit: OUTFITS.june };
const AUD = { x: 1180, y: FY + 4, s: 1.0, dir: -1, view: 'q', outfit: OUTFITS.auditor };
const blink = t => ((t % 3.3) < 0.12 ? 1 : 0);
const person = (ctx, p, t, extra = {}) => drawPerson(ctx, { ...p, blink: blink(t + (p.x % 7)), ...extra }, t);
const REST_F = { a1: 1.3, a2: 1.52 }, REST_B = { a1: 1.86, a2: 1.7 };

// ================================================================ ACT 1
function scene1(ctx, t) {   // the room: June unrolls the plan
  ctx.save(); camT(ctx, { x: W / 2, y: H / 2, z: 1 + 0.04 * seg(t, 0, 8) });
  room(ctx, t, { stool: true });
  const j = { ...JUNE, x: 640, s: 1.02 };
  const sm = Math.sin(t * 7) * 14 * (t < 3.6 ? 1 : 0), open = seg(t, 0.2, 1.2);
  const aF = open < 1 ? mix({ a1: 0.5, a2: 0.2 }, ik(j, 'F', 760, 670), eo(open)) : ik(j, 'F', 760 + sm, 670);
  const aB = t < 4.4 ? mix(REST_B, ik(j, 'B', 700, 672), eo(seg(t, 0.4, 1.4))) : mix(ik(j, 'B', 700, 672), { a1: 2.3, a2: 2.7 }, ss(seg(t, 4.4, 5.0)));
  person(ctx, j, t, { face: t < 1.2 ? 'wow' : 'happy', armF: aF, armB: aB, handF: 'flat', handB: 'flat', look: [4, 4] });
  table(ctx, 560, 1260, 690);
  const k = back(seg(t, 0.2, 1.1), 1.2);
  if (k > 0) {
    ctx.save(); ctx.translate(880, 676); ctx.scale(k, 1);
    shape(ctx, [[-270, -10], [270, -10], [290, 22], [-290, 22]], { fill: PAL.blueL, line: 4, seed: 400, grain: 0.3, breaks: 0.1 });
    ctx.restore();
    const d = seg(t, 1.4, 3.4);
    if (d > 0) { ctx.save(); ctx.translate(880, 676); ink(ctx, subpath([[-110, 8], [-80, 8], [-60, -2], [60, -2], [80, 8], [110, 8]], clamp(d * 2)), 5, { seed: 401, color: PAL.blueD, taper: false }); if (d > 0.5) [[-70, 8, -86, 20], [70, 8, 90, 20], [0, 8, -4, 18]].forEach(([a, b, c, e], i) => ink(ctx, subpath([[a, b], [c, e]], clamp((d - 0.5) * 3)), 5, { seed: 402 + i, color: PAL.blueD, taper: false })); ctx.restore(); }
  }
  ctx.restore();
}
function scene2(ctx, t) {   // the building, the sign pops on
  const tS = wt('a2', 'Amazing', 1) - 0.1;
  ctx.save(); camT(ctx, { x: 960 + 20 * seg(t, 6.4, 15), y: H / 2, z: 1 + 0.04 * seg(t, 6.4, 15) });
  building(ctx, t, { sign: back(seg(t, tS, tS + 0.35)) });
  for (let i = 0; i < 5; i++) { const k = seg(t, tS + i * 0.1, tS + 0.7 + i * 0.1); if (k > 0 && k < 1) sparkle(ctx, 230 + 160 * i, 220 - 40 * (i % 2), 26 * Math.sin(k * Math.PI), { fill: i % 2 ? PAL.coral : PAL.white }); }
  const turned = t > 14.9, j = { x: 1180, y: FY + 4, s: 1.0, dir: turned ? 1 : -1, view: 'q', outfit: OUTFITS.june };
  const wave = { a1: -2.3 + wig(t) * 2, a2: -1.9 + wig(t) * 3 };
  person(ctx, j, t, { face: 'happy', armF: t > tS && t < 14.9 ? wave : undefined, handF: 'open', look: [4, 0] });
  ctx.restore();
}
function scene3(ctx, t) {   // the investors hand over the envelope
  const tIn = ls('a3') - 0.9;
  ctx.save(); camT(ctx, { x: 960 + 40 * seg(t, 14.6, 22), y: H / 2, z: 1 + 0.03 * seg(t, 14.6, 22) });
  building(ctx, t, { sign: 1 });
  const j = { x: 1060, y: FY + 4, s: 1.0, dir: 1, view: 'q', outfit: OUTFITS.june };
  const walk = u => Math.sin(u * 14) * 6, k1 = eo(seg(t, tIn, tIn + 1.5)), k2 = eo(seg(t, tIn + 0.4, tIn + 2.0));
  const ia = { x: lerp(2250, 1560, k1), y: FY + 4 - (k1 < 1 ? Math.abs(walk(t)) : 0), s: 1.0, dir: -1, view: 'q', outfit: OUTFITS.investorA };
  const ib = { x: lerp(2400, 1800, k2), y: FY + 4 - (k2 < 1 ? Math.abs(walk(t + 1)) : 0), s: 0.96, dir: -1, view: 'q', outfit: OUTFITS.investorB };
  const tH = wt('a3', 'hundred') - 0.2, give = ss(seg(t, tH - 1.2, tH)), take = ss(seg(t, tH - 0.4, tH + 0.2));
  const armI = mix(REST_F, ik(ia, 'F', 1310, FY - 330), give), armJ = mix(REST_F, ik(j, 'F', 1230, FY - 330), take);
  person(ctx, ib, t, { face: 'happy', armF: t > tIn + 2 ? { a1: -2.4 + wig(t) * 2, a2: -2.0 } : undefined, handF: 'open' });
  person(ctx, ia, t, { face: 'happy', armF: t > tIn + 0.6 ? armI : undefined, handF: 'flat' });
  person(ctx, j, t, { face: t > tH ? 'happy' : 'wow', armF: t > tIn + 0.6 ? armJ : undefined, handF: 'flat', look: [6, 0] });
  const ex = lerp(1350, 1270, ss(seg(t, tH - 0.6, tH + 0.1))), ey = FY - 356;
  if (t > tIn + 0.4) { ctx.save(); ctx.translate(ex, ey); ctx.rotate(-0.08); ctx.scale(0.8, 0.8);
    shape(ctx, rect(-110, -72, 220, 144), { fill: PAL.kraftL, line: 5, seed: 500, grain: 0.3, breaks: 0.1 }); ink(ctx, [[-110, -72], [0, 14], [110, -72]], 4, { seed: 501, taper: false });
    text(ctx, '100,000', 0, 54, { font: '34px Slab', fill: PAL.ink, align: 'center', off: [0, 0] }); ctx.restore(); }
  const hk = back(seg(t, tH + 0.25, tH + 0.65));
  if (hk > 0) { ctx.save(); ctx.translate(1370, 300); ctx.scale(hk, hk); star(ctx, 0, 0, 230, { n: 18, inner: 0.82, fill: PAL.mustardL, line: 0, off: [0, 0] }); shape(ctx, ellipse(0, 0, 150, 150, 40), { fill: PAL.mustard, line: 6, seed: 510, grain: 0.3, shade: [{ pts: [[30, -160], [160, -160], [160, 160], [30, 160]], color: PAL.mustardD, alpha: 0.5 }] }); text(ctx, '$100,000', 0, 22, { font: '56px Slab', fill: PAL.ink, plate: PAL.white, off: [4, 4], align: 'center' }); ctx.restore(); }
  sparkles(ctx, t, 1370, 300, tH + 0.2, 8, 260);
  ctx.restore();
}
function act1(ctx, t) {
  const tI = 5.9;
  if (t < tI) scene1(ctx, t);
  else if (t < tI + 0.6) iris(ctx, 640, 520, 1500 * (1 - eio(seg(t, tI, tI + 0.6))), PAL.mustard, () => scene1(ctx, t));
  else if (t < tI + 1.2) iris(ctx, 520, 600, 1500 * eio(seg(t, tI + 0.6, tI + 1.2)), PAL.mustard, () => scene2(ctx, t));
  else if (t < 14.5) scene2(ctx, t);
  else scene3(ctx, t);
}

// ================================================================ ACT 3
function arrival(ctx, t) {
  const tA = ls('b1'), tt = t - A3[0];
  ctx.save(); camT(ctx, { x: 960 + 3 * tt, y: H / 2, z: 1 + 0.006 * tt });
  building(ctx, t, { sign: 1 });
  const wk = seg(t, tA + 0.6, tA + 6.0), ax = lerp(-260, 560, eio(wk)), bob = wk > 0 && wk < 1 ? Math.abs(Math.sin(t * 10)) * 7 : 0;
  const aud = { x: ax, y: FY + 4 - bob, s: 1.0, dir: 1, view: 'q', outfit: OUTFITS.auditor };
  const j = { x: 900, y: FY + 4, s: 1.0, dir: -1, view: 'q', outfit: OUTFITS.june };
  const hello = wk >= 1;
  person(ctx, j, t, { face: 'happy', armF: hello ? { a1: -2.3 + wig(t) * 2, a2: -1.9 + wig(t) * 3 } : undefined, handF: 'open' });
  person(ctx, aud, t, { face: 'neutral', prop: { kind: 'case', hand: 'B' }, armB: { a1: 1.5, a2: 1.5 }, handB: 'grip', look: [4, 0] });
  ctx.restore();
  const k = back(seg(t, tA - 0.1, tA + 0.4)) * (1 - ss(seg(t, tA + 3.4, tA + 4.0)));
  if (k > 0) { ctx.save(); ctx.translate(1000, 330); ctx.scale(k, k); text(ctx, 'a few months later', 0, 0, { font: '700 76px Oleo', fill: PAL.ink, plate: PAL.white, off: [5, 5], rot: -0.04 }); ctx.restore(); }
}
function deskScene(ctx, t) {
  const tC = ls('b3'), rep = t >= ls('b6') - 0.6, tPush = wt('b2', 'So');
  const u = rep ? 0 : ss(seg(t, tPush - 0.2, tPush + 2.2));
  ctx.save(); camT(ctx, { x: lerp(960, 960, u), y: lerp(600, 610, u), z: lerp(rep ? 1.3 : 1.25, 1.6, u) });
  room(ctx, t, {});
  const j = { ...JUNE, x: 760 }, a = { ...AUD, x: 1180 };
  if (!rep) {
    const give = ss(seg(t, tPush + 0.5, tPush + 1.9)), take = ss(seg(t, tPush + 1.5, tPush + 2.6)), away = ss(seg(t, tPush + 3.0, tPush + 3.9));
    const aJ = mix(mix(REST_F, ik(j, 'F', 925, 640), give), REST_F, away), aA = mix(mix(REST_F, ik(a, 'F', 1000, 640), take), REST_F, away * 0.5);
    person(ctx, j, t, { face: 'happy', armF: aJ, handF: 'flat' });
    person(ctx, a, t, { face: 'neutral', armF: aA, handF: 'flat', look: [-4, 4] });
    table(ctx, 480, 1440, 700);
    if (t > tPush + 0.4) drawStatement(ctx, lerp(962, 1020, take), lerp(646, 640, take), 0.32 + 0.0 * take, { detail: 0, rot: lerp(-0.06, 0.04, take) });
    const bw = wt('b2', 'bank'), bk = back(seg(t, bw, bw + 0.5)) * (1 - ss(seg(t, tPush - 0.5, tPush)));
    if (bk > 0) { ctx.save(); ctx.translate(1470, 400); ctx.scale(bk, bk); star(ctx, 0, 0, 200, { n: 20, inner: 0.9, fill: PAL.mustardL, line: 0, off: [0, 0], alpha: 0.7 }); shape(ctx, ellipse(0, 0, 155, 155, 48), { fill: PAL.white, line: 6, seed: 600, grain: 0.2 }); bankIcon(ctx, 0, 40, 0.5); ctx.restore(); }
  } else {
    const tw = ls('b6'), tOp = wt('b6', 'opinion'), tHand = wt('b6', 'hands');
    const write = seg(t, tw + 0.2, tw + 3.8), handed = ss(seg(t, tHand - 0.2, tHand + 0.9)), took = ss(seg(t, tHand + 0.3, tHand + 1.1)), pen = write > 0 && write < 1;
    const wy = 640 + (pen ? Math.sin(t * 17) * 4 : 0), wx = 1010 + (pen ? Math.sin(t * 9) * 26 : 0);
    const aA = mix(ik(a, 'F', wx, wy), ik(a, 'F', 985, 626), handed), aJ = mix(REST_F, ik(j, 'F', 915, 636), took);
    person(ctx, j, t, { face: t > tHand + 0.8 ? 'happy' : 'neutral', armF: aJ, handF: 'flat' });
    person(ctx, a, t, { face: t > tHand + 0.8 ? 'happy' : 'focus', armF: aA, handF: handed > 0 ? 'flat' : 'grip', look: [-3, 5] });
    table(ctx, 480, 1440, 700);
    if (handed < 0.01) { ctx.save(); ctx.translate(1010, 676); shape(ctx, [[-120, -16], [120, -16], [140, 14], [-140, 14]], { fill: PAL.white, line: 4, seed: 700, grain: 0.2 }); for (let i = 0; i < 3; i++) ink(ctx, subpath([[-90 + i * 4, -6 + i * 7], [90 - i * 12, -6 + i * 7]], clamp(write * 3 - i)), 3, { seed: 701 + i, color: PAL.blueD, taper: false }); ctx.restore(); }
    else reportDoc(ctx, lerp(1010, lerp(985, 945, took), handed), lerp(676, 560, handed), lerp(0.2, 0.38, handed), { rot: lerp(-1.4, -0.04, handed), seal: seg(t, tOp, tOp + 0.5) });
    if (t > tHand + 1.2) sparkles(ctx, t, 960, 450, tHand + 1.2, 8, 230);
  }
  ctx.restore();
}
function insertStatement(ctx, t) {
  const t0 = ls('b3') - 0.6, tA = wt('b3', 'Forty'), tB2 = wt('b3', 'Sixty'), tC = wt('b3', 'Both');
  ctx.fillStyle = PAL.mustardL; ctx.fillRect(0, 0, W, H); rays(ctx, W / 2, 560, 30, 1300, PAL.mustard, { rot: twos(t) * 0.02, alpha: 0.3 });
  const CX = 960, CY = 715, K = 1.05, zoom = 1 + 0.025 * seg(t, t0, tC + 2);
  ctx.save(); ctx.translate(W / 2, 640); ctx.scale(zoom, zoom); ctx.translate(-W / 2, -640);
  const a = { x: CX + 30, y: 751, s: 1.1, dir: 1, view: 'q', outfit: OUTFITS.auditor };
  person(ctx, a, t, { face: 'focus', look: [clamp(seg(t, t0 + 0.6, tA)) * 6 - 2 + (t > tA ? seg(t, tA, tB2) * 2 : 0), 8 + seg(t, tA, tC) * 4] });
  drawStatement(ctx, CX, CY, K, { detail: 1 });
  const rowY = i => CY + (-18 + i * 96) * K - 12;
  const f = ss(seg(t, tA - 0.6, tA - 0.1)), fy = t < tB2 ? rowY(0) : t < tC ? rowY(1) : rowY(1) + 120;
  const fyy = lerp(rowY(0) + 300, fy + 62, f), fx = lerp(1580, 1292, f);
  ink(ctx, spline([[fx + 520, fyy + 360], [fx + 280, fyy + 140], [fx + 40, fyy + 10]], false, 6), 66, { seed: 800, taper: false, wob: 0.05 });
  ink(ctx, spline([[fx + 525, fyy + 364], [fx + 285, fyy + 144], [fx + 45, fyy + 14]], false, 6), 52, { seed: 801, taper: false, wob: 0.05, color: OUTFITS.auditor.top });
  drawHand(ctx, fx + 8, fyy, Math.PI + 0.52, 'point', -1, 1.7, OUTFITS.auditor.skin);
  [tA + 1.7, tB2 + 1.5].forEach((tk, i) => { const u = seg(t, tk, tk + 0.35); if (u > 0) tick(ctx, CX + 262 * K + 120, rowY(i) - 10, 1.5, u); });
  const ag = back(seg(t, tC + 0.9, tC + 1.4));
  if (ag > 0) { ctx.save(); ctx.translate(1380, 430); ctx.rotate(-0.08); ctx.scale(ag, ag); text(ctx, 'agrees to the books', 0, 0, { font: '700 58px Oleo', fill: GREEND, plate: PAL.white, off: [4, 4] }); ctx.restore(); }
  ctx.restore();
}
function insertNote(ctx, t) {
  const t0 = ls('b4') - 0.4, tS = wt('b4', 'green') + 0.2;
  ctx.fillStyle = PAL.paper; ctx.fillRect(0, 0, W, H); rays(ctx, W / 2, 500, 28, 1300, PAL.tealL, { rot: twos(t) * 0.02, alpha: 0.35 });
  ctx.save(); ctx.translate(780, 470); const k = back(seg(t, t0, t0 + 0.5)); ctx.scale(k, k);
  shape(ctx, rrect(-460, -300, 920, 600, 26), { fill: PAL.white, line: 6, seed: 900, grain: 0.2 });
  shape(ctx, rrect(-460, -300, 920, 120, 26), { fill: PAL.mustard, line: 0, seed: 901, grain: 0.3 });
  text(ctx, 'NOTE 1  ·  CASH', 0, -214, { font: '66px Slab', fill: PAL.ink, plate: PAL.mustardL, off: [4, 4], align: 'center' });
  [['Bank – transaction', '$40,000'], ['Bank – 3-month deposit', '$60,000']].forEach(([a, b], i) => { const y = -90 + i * 90; text(ctx, a, -410, y, { font: '500 44px Jost', fill: PAL.ink }); text(ctx, b, 410, y, { font: '600 48px Jost', fill: PAL.ink, align: 'right' }); ink(ctx, [[-420, y + 24], [420, y + 24]], 2.4, { seed: 910 + i, color: PAL.paperDD, taper: false }); });
  ink(ctx, [[-420, 110], [420, 110]], 4, { seed: 920, taper: false });
  text(ctx, 'Total', -410, 190, { font: '600 50px Jost', fill: PAL.ink }); text(ctx, '$100,000', 410, 190, { font: '700 56px Jost', fill: PAL.ink, align: 'right' });
  ctx.restore();
  const s = seg(t, tS, tS + 0.22);
  if (s > 0) { const sc = lerp(2.4, 1, eo(clamp(s * 1.2))); ctx.save(); ctx.translate(1500, 520); ctx.rotate(-0.12); ctx.scale(sc, sc); ctx.globalAlpha = clamp(seg(t, tS, tS + 0.08));
    star(ctx, 0, 0, 220, { n: 18, inner: 0.84, fill: GREEN, line: 0, off: [0, 0], alpha: 0.35 }); shape(ctx, ellipse(0, 0, 150, 150, 48), { fill: GREEN, line: 7, seed: 930, grain: 0.3, shade: [{ pts: [[20, -160], [160, -160], [160, 160], [20, 160]], color: GREEND, alpha: 0.5 }] });
    ink(ctx, subpath([[-62, 6], [-20, 52], [70, -52]], clamp(seg(t, tS + 0.05, tS + 0.35))), 30, { seed: 931, color: PAL.white, taper: false, wob: 0.05 }); ctx.restore(); }
  sparkles(ctx, t, 1500, 520, tS + 0.15, 8, 280);
  const k2 = back(seg(t, wt('b4', 'supported') - 0.1, wt('b4', 'supported') + 0.4));
  if (k2 > 0) { ctx.save(); ctx.translate(1100, 880); ctx.scale(k2, k2); text(ctx, 'cash is supported', 0, 0, { font: '700 70px Oleo', fill: GREEND, plate: PAL.white, off: [5, 5], align: 'center' }); ctx.restore(); }
}
function letters(ctx, t) {
  const t0 = ls('b5') - 0.3, tAsk = wt('b5', 'ask'), tBec = wt('b5', 'because'), tStr = wt('b5', 'stronger'), tCop = wt('b5', 'copy');
  ctx.fillStyle = PAL.blueL; ctx.fillRect(0, 0, W, H); rays(ctx, 1500, 520, 26, 1200, PAL.white, { rot: twos(t) * 0.02, alpha: 0.2 });
  plane(ctx, rect(-80, FY, W + 160, H - FY + 100), PAL.blue, { grain: 0.35 });
  const aud = { x: 360, y: FY + 4, s: 0.95, dir: 1, view: 'q', outfit: OUTFITS.auditor };
  person(ctx, aud, t, { face: 'focus', armF: ik(aud, 'F', 510, 620), handF: 'flat' });
  const kb = back(seg(t, t0, t0 + 0.4)); if (kb > 0) bankIcon(ctx, 1560, 700, 1.5 * kb);
  const P = [[600, 600], [900, 300], [1200, 330], [1380, 520]], pts = [];
  for (let i = 0; i <= 50; i++) { const u = i / 50, a = (1 - u) ** 3, b = 3 * u * (1 - u) ** 2, c = 3 * u * u * (1 - u), d = u ** 3; pts.push([a * P[0][0] + b * P[1][0] + c * P[2][0] + d * P[3][0], a * P[0][1] + b * P[1][1] + c * P[2][1] + d * P[3][1]]); }
  const out = seg(t, tAsk, tAsk + 1.8), ret = seg(t, tBec + 0.4, tBec + 2.4);
  if (out > 0 && t < tStr) dashed(ctx, pts, 5, 14, 12, -t * 30, PAL.ink, 1);
  if (out > 0 && out < 1) { const p = pointAt(pts, eio(out)); envelope(ctx, p.x, p.y, lerp(0.5, 0.36, eio(out)), Math.sin(t * 6) * 0.15); }
  if (ret > 0 && ret < 1) { const p = pointAt(pts, 1 - eio(ret)); envelope(ctx, p.x, p.y - 10, lerp(0.4, 0.62, eio(ret)), Math.sin(t * 6) * 0.15, { fill: PAL.white, seal: true }); }
  const cs = back(seg(t, tStr - 0.4, tStr + 0.3));
  if (cs > 0) { envelope(ctx, 900, 770, 1.0 * cs, -0.05, { fill: PAL.white, seal: true }); text(ctx, 'from the bank', 900, 900, { font: '700 52px Oleo', fill: GREEND, plate: PAL.white, off: [4, 4], align: 'center' }); }
  const cc = back(seg(t, tCop - 0.2, tCop + 0.4));
  if (cc > 0) { envelope(ctx, 1320, 800, 0.62 * cc, 0.08, { fill: PAL.paperD }); text(ctx, 'copy held by the company', 1320, 900, { font: '500 34px Jost', fill: PAL.inkSoft, plate: PAL.white, off: [3, 3], align: 'center' }); }
}
function act3(ctx, t) {
  const tB = ls('b2'), tC = ls('b3'), tD = ls('b4'), tE = ls('b5'), tF = ls('b6');
  const cuts = [tB - 1.1, tC - 0.7, tD - 0.5, tE - 0.4, tF - 0.7];
  if (t < cuts[0]) arrival(ctx, t);
  else if (t < cuts[1]) deskScene(ctx, t);
  else if (t < cuts[2]) insertStatement(ctx, t);
  else if (t < cuts[3]) insertNote(ctx, t);
  else if (t < cuts[4]) letters(ctx, t);
  else deskScene(ctx, t);
  cuts.forEach(c => blockCut(ctx, t, c));
}
export function cuts3() { return [ls('b2') - 1.1, ls('b3') - 0.7, ls('b4') - 0.5, ls('b5') - 0.4, ls('b6') - 0.7]; }

// ================================================================ the frame
export function renderFilm(ctx, t) {
  setClock(t);
  ctx.fillStyle = PAL.paper; ctx.fillRect(0, 0, W, H);
  if (t < 100) { act1(ctx, t); cover(ctx, t, A1[1] - 1.9); paperFinish(ctx, W, H, t >= A1[1] - 0.3 ? 0 : 1); }
  else { act3(ctx, t); uncover(ctx, t, A3[0]); paperFinish(ctx, W, H, t < A3[0] + 1.5 ? 0 : 1); }
  const S = CUES.find(c => t >= c.c0 && t < c.c1);
  if (S) caption(ctx, S.text, Math.min(1, (t - S.c0) / 0.15, (S.c1 - t) / 0.15));
}

// ================================================================ YouTube cover (?thumb=1)
export function renderThumb(ctx) {
  const t = 2; setClock(t);
  ctx.fillStyle = PAL.paper; ctx.fillRect(0, 0, W, H);
  building(ctx, t, { sign: 1 });
  const j = { x: 1230, y: FY + 40, s: 0.86, dir: 1, view: 'q', outfit: OUTFITS.june };
  const a = { x: 1600, y: FY + 40, s: 0.86, dir: -1, view: 'q', outfit: OUTFITS.auditor };
  person(ctx, j, t, { face: 'happy', armF: { a1: -2.3, a2: -1.9 }, handF: 'open' });
  person(ctx, a, t, { face: 'neutral', prop: { kind: 'doc', hand: 'B' }, look: [-4, 0] });
  // green tick badge
  ctx.save(); ctx.translate(1800, 640); ctx.rotate(0.12);
  shape(ctx, ellipse(0, 0, 90, 90, 40), { fill: PAL.white, line: 6, seed: 801, grain: 0.2 });
  tick(ctx, -6, 14, 2.0, 1);
  ctx.restore();
  // title block
  ctx.save(); ctx.translate(1000, 50); ctx.rotate(-0.025);
  shape(ctx, rrect(0, 0, 840, 320, 30), { fill: PAL.white, line: 6, seed: 810, grain: 0.2 });
  shape(ctx, rrect(18, 18, 804, 284, 22), { fill: PAL.coral, line: 0, seed: 811, grain: 0.3 });
  text(ctx, 'DAY ONE', 420, 170, { font: '190px Slab', fill: PAL.white, plate: PAL.coralD, off: [7, 7], align: 'center', maxW: 760 });
  text(ctx, 'ACCOUNTING FOR DEVELOPERS', 420, 258, { font: '600 40px Jost', fill: PAL.white, align: 'center', track: 5, maxW: 760 });
  ctx.restore();
  ctx.save(); ctx.translate(985, 78); ctx.rotate(-0.15);
  star(ctx, 0, 0, 92, { n: 12, inner: 0.8, fill: PAL.mustard, line: 5, seed: 820 });
  text(ctx, 'EP 1', 0, 20, { font: '56px Slab', fill: PAL.ink, align: 'center' });
  ctx.restore();
  paperFinish(ctx, W, H, 1);
}
