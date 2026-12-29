// Day One, the Mid-century Cartoon acts: Act 1 (June, the building, the investors) and Act 3 (the audit).
// Film time is the master timeline (timeline.json). Rendered in two segments: A1 and A3.
import { PAL, hash, setClock, shape, plane, ink, rays, ellipse, rect, rrect, spline, move, star, sparkle, text, paperFinish, clamp, lerp, seg, ss, eo, eio, back, twos, TAU, dashed, subpath, pointAt, arrow } from './engine/toon.js';
import { drawPerson, OUTFITS, armJoints, toScreen, drawHand } from './engine/people.js';

const W = 1920, H = 1080, FY = 900, PAPER = '#fbfaf6', GREEN = '#4FA35A', GREEND = '#2F7A3C';
let TL = null, CUES = [];
export let SCENE = 's01';
export async function setup(scene) {
  SCENE = scene || SCENE;
  TL = await (await fetch('timeline.json')).json();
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
  const lx = (tx - pose.x) / (s * d * (pose.outfit?.sx ?? 1)), ly = (ty - pose.y) / s, dx = lx - sh[0], dy = ly - sh[1];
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
  for (const [c, a0] of [[PAL.mustard, 0], [PAL.coral, 0.25], [PAPER, 0.5]]) { const k = eio(seg(t, a + a0 * 1.2, a + a0 * 1.2 + 1.6)); if (k > 0) { ctx.fillStyle = c; ctx.fillRect(0, H * (1 - k), W, H * k + 2); } }
}
function uncover(ctx, t, a) {
  for (const [c, a0] of [[PAL.mustard, 0.5], [PAL.coral, 0.25], [PAPER, 0]]) { const k = eio(seg(t, a + a0, a + a0 + 1.1)); if (k < 1) { ctx.fillStyle = c; ctx.fillRect(0, -H * k - 2, W, H + 4); } }
}
// a side wipe that hides a cut at time tc: three bands sweep left to right
// November: slower than before (2 s, was 1 s): the bands sweep in, hold the screen closed from tc + 0.25 to tc + 0.65 (scenes switch at tc + 0.45), then sweep out
function blockCut(ctx, t, tc) {
  if (t <= tc - 0.55 || t >= tc + 1.45) return;
  [PAL.mustard, PAL.coral, PAL.teal].forEach((c, i) => {
    const a = eio(seg(t, tc - 0.55 + i * 0.12, tc + 0.01 + i * 0.12)), b = eio(seg(t, tc + 0.89 - i * 0.12, tc + 1.45 - i * 0.12)), x = lerp(-W - 60, 0, a) + b * (W + 60);
    ctx.fillStyle = c; ctx.fillRect(x - 40, 0, W + 80, H);
  });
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
  if (!o.bare) {   // bare: no clock or picture, for scenes with signs on the wall
  shape(ctx, ellipse(1540, 230, 84, 84, 40), { fill: PAL.white, line: 4.5, seed: 24, grain: 0.2 });
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; ink(ctx, [[1540 + Math.cos(a) * 66, 230 + Math.sin(a) * 66], [1540 + Math.cos(a) * 76, 230 + Math.sin(a) * 76]], 3, { seed: 30 + i, taper: false }); }
  const ma = (t / 30) * TAU - 1.57; ink(ctx, [[1540, 230], [1540 + Math.cos(ma) * 54, 230 + Math.sin(ma) * 54]], 4.5, { seed: 40 }); ink(ctx, [[1540, 230], [1566, 244]], 6, { seed: 41 });
  shape(ctx, rect(880, 130, 220, 170), { fill: PAL.white, line: 4, seed: 42, grain: 0.2 });
  shape(ctx, rect(930, 180, 120, 20), { fill: PAL.kraft, line: 3, seed: 43 }); [[942, 200, 934, 262], [1038, 200, 1048, 262], [990, 200, 990, 250]].forEach(([a, b, c, d], i) => ink(ctx, [[a, b], [c, d]], 6, { seed: 44 + i, color: PAL.brown }));
  }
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
const blink = t => ((t % 3.3) < 0.12 ? 1 : 0);
const person = (ctx, p, t, extra = {}) => drawPerson(ctx, { ...p, blink: blink(t + (p.x % 7)), ...extra }, t);
const REST_B = { a1: 1.86, a2: 1.7 }, REST_F = { a1: 1.3, a2: 1.52 };
const SKY = '#8fc9d8';

// ================================================================ SCENE 1: where will the money go?
function scene01(ctx, t) {
  const T1 = ls('s1'), tHund = wt('s1', 'hundred'), tWhere = wt('s1', 'where');
  const END = TL.end, tt = t;
  ctx.save(); camT(ctx, { x: W / 2 + 6 * (tt / END), y: H / 2, z: 1 + 0.035 * seg(tt, 0, END) });
  room(ctx, t, { stool: false });
  // window onto the street, with the company sign across the road (covers the picture frame)
  shape(ctx, rrect(850, 100, 300, 250, 14), { fill: SKY, line: 5, seed: 500, grain: 0.3 });
  shape(ctx, rect(868, 270, 264, 62), { fill: PAL.avocado, line: 0, grain: 0.3 });
  ink(ctx, [[1000, 100], [1000, 350]], 4, { seed: 503, taper: false }); ink(ctx, [[850, 140], [1150, 140]], 4, { seed: 504, taper: false });
  shape(ctx, rrect(895, 160, 210, 70, 12), { fill: PAL.white, line: 3.5, seed: 501, grain: 0.2 });
  shape(ctx, rrect(903, 168, 194, 54, 8), { fill: PAL.coral, line: 0, seed: 502, grain: 0.25 });
  text(ctx, 'AMAZING STOOLS', 1000, 205, { font: '26px Slab', fill: PAL.white, align: 'center', maxW: 180 });
  // desk, plan and card
  const j = { ...JUNE, x: 700, s: 1.02 };
  const wr = Math.sin(twos(t, 10) * 9) * 10, wy = Math.cos(twos(t, 10) * 7) * 4;
  const aF = ik(j, 'F', 790 + wr, 668 + wy);
  const aB = ik(j, 'B', 740, 676);
  person(ctx, j, t, { face: t < 0.8 ? 'neutral' : 'happy', armF: aF, armB: aB, handF: 'grip', handB: 'flat', look: [3, 5] });
  table(ctx, 520, 1320, 690);
  // the plan she is writing on
  shape(ctx, [[640, 676], [940, 674], [962, 700], [620, 702]], { fill: PAL.blueL, line: 4, seed: 510, grain: 0.3, breaks: 0.1 });
  const d = seg(t, 0.2, T1 + 3.5);
  [[670, 690, 860], [670, 700, 820]].forEach(([x0, y0, x1], i) => ink(ctx, subpath([[x0, y0 - 6 + i * 0], [x1, y0 - 6 + i * 0 + (i ? 1 : 0)]], clamp(d * 2 - i * 0.6)), 3.2, { seed: 511 + i, color: PAL.blueD, taper: false }));
  // bank card
  const kc = back(seg(t, tHund - 0.5, tHund + 0.2), 1.3);
  if (kc > 0) {
    ctx.save(); ctx.translate(1250, 696); ctx.rotate(-0.06); ctx.scale(kc, kc);
    shape(ctx, rrect(-110, -66, 220, 132, 14), { fill: PAL.teal, line: 4.5, seed: 520, grain: 0.3 });
    shape(ctx, rect(-110, -34, 220, 26), { fill: PAL.tealDD, line: 0, off: [0, 0], grain: 0 });
    shape(ctx, rrect(-90, 12, 52, 38, 6), { fill: PAL.mustard, line: 3, seed: 521, grain: 0.2 });
    text(ctx, 'BANK OF PROMISES', 0, -44, { font: '600 17px Jost', fill: PAL.white, align: 'center', track: 2, maxW: 190 });
    ctx.restore();
  }
  // the $100,000 badge floating above the card
  const kb = back(seg(t, tHund - 0.2, tHund + 0.5), 1.8), fl = Math.sin(t * 2.2) * 9;
  if (kb > 0) {
    ctx.save(); ctx.translate(1250, 455 + fl); ctx.scale(kb, kb);
    star(ctx, 0, 0, 150, { n: 14, inner: 0.82, fill: PAL.mustard, line: 5, seed: 530 });
    text(ctx, '$100,000', 0, 18, { font: '64px Slab', fill: PAL.ink, align: 'center', maxW: 220 });
    ctx.restore();
    // the two bank accounts it sits in
    const kp = back(seg(t, tHund + 0.9, tHund + 1.6), 1.4);
    if (kp > 0) [[-175, '$40,000', 'transaction'], [175, '$60,000', 'deposit']].forEach(([dx, a, b], i) => {
      ctx.save(); ctx.translate(1250 + dx, 575 + fl * 0.6); ctx.scale(kp, kp);
      shape(ctx, rrect(-92, -34, 184, 68, 14), { fill: PAL.white, line: 4, seed: 540 + i, grain: 0.2 });
      text(ctx, a, 0, -2, { font: '600 28px Jost', fill: PAL.ink, align: 'center' });
      text(ctx, b, 0, 24, { font: '500 19px Jost', fill: PAL.blueD, align: 'center', track: 1 });
      ctx.restore();
    });
  }
  // the question mark
  const kq = back(seg(t, tWhere - 0.1, tWhere + 0.55), 2.2);
  if (kq > 0) { ctx.save(); ctx.translate(1580, 470 + Math.sin(t * 3) * 8); ctx.rotate(0.12 + Math.sin(t * 2) * 0.05); ctx.scale(kq, kq); text(ctx, '?', 0, 60, { font: '700 220px Oleo', fill: PAL.coral, plate: PAL.ink, off: [6, 6], align: 'center' }); ctx.restore(); }
  ctx.restore();
}

// ================================================================ SCENE 2A: hiring a carpenter (story)
const CARP = { x: 1500, y: FY + 4, s: 0.86, dir: -1, view: 'q', outfit: OUTFITS.carpenter };
function titleCardN(ctx, t, line1, line2, tag) { titleCard(ctx, (t - 0.55) * 0.85, line1, line2, tag); uncover(ctx, t, 0); }   // November: rises from the page, pops in slower, stays longer
function titleCard(ctx, t, line1, line2, tag) {
  plane(ctx, rect(-80, -80, W + 160, H + 160), PAL.mustardL, { grain: 0.25 });
  rays(ctx, W / 2, H / 2, 28, 1300, PAL.mustard, { rot: twos(t) * 0.03, alpha: 0.35 });
  const k = back(seg(t, 0.2, 0.9), 1.4);
  ctx.save(); ctx.translate(W / 2, H / 2 + 20); ctx.scale(k, k); ctx.rotate(-0.02);
  shape(ctx, rrect(-720, -190, 1440, 380, 40), { fill: PAL.white, line: 6, seed: 800, grain: 0.2 });
  shape(ctx, rrect(-696, -166, 1392, 332, 28), { fill: PAL.coral, line: 0, seed: 801, grain: 0.3 });
  text(ctx, line1, 0, 10, { font: '150px Slab', fill: PAL.white, plate: PAL.coralD, off: [7, 7], align: 'center', maxW: 1280 });
  if (line2) text(ctx, line2, 0, 92, { font: '600 46px Jost', fill: PAL.white, align: 'center', track: 6, maxW: 1200 });
  ctx.restore();
  const kt = back(seg(t, 0.5, 1.2), 2);
  if (tag && kt > 0) { ctx.save(); ctx.translate(W / 2 - 640, H / 2 - 230); ctx.rotate(-0.14); ctx.scale(kt, kt); star(ctx, 0, 0, 110, { n: 12, inner: 0.8, fill: PAL.mustard, line: 5, seed: 802 }); text(ctx, tag, 0, 20, { font: '60px Slab', fill: PAL.ink, align: 'center' }); ctx.restore(); }
}
function vacancySign(ctx, t, T) {   // local origin = centre of the board
  ctx.save();
  ink(ctx, [[-40, 300], [-40, 520]], 22, { seed: 810, taper: false, color: PAL.brown }); ink(ctx, [[40, 300], [40, 520]], 22, { seed: 811, taper: false, color: PAL.brown });
  shape(ctx, rrect(-300, -330, 600, 660, 26), { fill: PAL.kraftL, line: 6, seed: 812, grain: 0.4, breaks: 0.15 });
  shape(ctx, rrect(-276, -306, 552, 140, 18), { fill: PAL.coral, line: 4, seed: 813, grain: 0.3 });
  text(ctx, 'VACANCY', 0, -206, { font: '104px Slab', fill: PAL.white, plate: PAL.coralD, off: [5, 5], align: 'center', maxW: 500 });
  const a = (t0) => back(seg(t, t0, t0 + 0.5), 1.5);
  let k = a(T.carp); if (k > 0) { ctx.save(); ctx.translate(0, -90); ctx.scale(k, k); text(ctx, 'CARPENTER', 0, 20, { font: '78px Slab', fill: PAL.ink, align: 'center', maxW: 520 }); ctx.restore(); }
  k = a(T.five); if (k > 0) { ctx.save(); ctx.translate(0, 0); ctx.scale(k, k); text(ctx, '$500 per month', 0, 20, { font: '700 56px Oleo', fill: PAL.coralD, align: 'center', maxW: 520 }); ctx.restore(); }
  k = a(T.sixty); if (k > 0) { ctx.save(); ctx.translate(0, 82); ctx.scale(k, k); text(ctx, '+ $60 superannuation', 0, 20, { font: '600 40px Jost', fill: PAL.ink, align: 'center', maxW: 520 }); ctx.restore(); }
  k = a(T.work); if (k > 0) {
    ctx.save(); ctx.translate(0, 214); ctx.rotate(-0.03); ctx.scale(k, k);
    shape(ctx, rrect(-262, -62, 524, 124, 22), { fill: PAL.mustard, line: 4.5, seed: 814, grain: 0.3 });
    text(ctx, 'Work till you drop...', 0, -8, { font: '700 46px Oleo', fill: PAL.ink, align: 'center', maxW: 480 });
    text(ctx, '...onto a stool!', 0, 40, { font: '700 46px Oleo', fill: PAL.coralD, align: 'center', maxW: 480 });
    ctx.restore();
  }
  ctx.restore();
}
function notes(ctx, x, y, rot, s, label) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  for (let i = 2; i >= 0; i--) { shape(ctx, rrect(-70 + i * 6, -34 - i * 6, 140, 68, 8), { fill: i ? PAL.avocadoL || '#9FBF7A' : PAL.avocado, line: 3.4, seed: 820 + i, grain: 0.25 }); }
  text(ctx, '$', -4, 14, { font: '44px Slab', fill: PAL.white, align: 'center' });
  ctx.restore();
}
function scene02a(ctx, t) {
  const tV = ls('v1'), tH = ls('h1'), tEnd = TL.end;
  const cut1 = tV - 0.9, cut2 = tH - 0.8;
  if (t < cut1 + 0.45) { titleCard(ctx, t, "Let's hire a new staff", 'MEET THE TEAM OF ONE', 'JULY'); }
  else if (t < cut2 + 0.45) {
    const T = { carp: wt('v1', 'carpenter'), five: wt('v1', 'Five'), sixty: wt('v1', 'sixty'), work: wt('v1', 'Work') };
    const u = seg(t, tV, tEnd);
    ctx.save(); camT(ctx, { x: lerp(1000, 1340, eio(seg(t, tV, tV + 2.2))), y: lerp(540, 470, eio(seg(t, tV, tV + 2.2))), z: lerp(1.0, 1.28, eio(seg(t, tV, tV + 2.2))) });
    building(ctx, t, { sign: 1 });
    person(ctx, { ...JUNE, x: 1040, s: 1.0 }, t, { face: 'happy', look: [4, 0], armF: ik({ ...JUNE, x: 1040 }, 'F', 1180, 520 + wig(t) * 60, 1), handF: 'point' });
    const k = back(seg(t, tV + 0.2, tV + 0.9), 1.3);
    ctx.save(); ctx.translate(1500, 520); ctx.scale(k, k); vacancySign(ctx, t, T); ctx.restore();
    ctx.restore();
  } else {
    const tShake = wt('h1', 'shakes'), tPay = wt('h1', 'pays');
    const walk = seg(t, cut2 + 0.2, tShake - 0.1), bob = walk > 0 && walk < 1 ? Math.abs(Math.sin(t * 9)) * 7 : 0;
    const cx = lerp(1700, 1010, eio(walk));
    ctx.save(); camT(ctx, { x: lerp(1000, 960, seg(t, cut2, tEnd)), y: 540, z: 1.12 });
    building(ctx, t, { sign: 1 });
    const j = { ...JUNE, x: 760, s: 1.0 }, c = { ...CARP, x: cx, y: FY + 4 - bob };
    const hs = seg(t, tShake - 0.1, tShake + 0.5), hand = [885, 640 + Math.sin(t * 14) * 8 * (hs > 0.9 && t < tShake + 1.6 ? 1 : 0)];
    const jF = hs > 0 ? mix(REST_F, ik(j, 'F', hand[0], hand[1]), eo(hs)) : REST_F;
    const cF = hs > 0 ? mix(REST_F, ik(c, 'F', hand[0] + 6, hand[1]), eo(hs)) : REST_F;
    // June's other hand holds the notes, then hands them over
    const give = seg(t, tPay - 0.2, tPay + 0.9);
    const jB = mix(REST_B, give > 0 ? mix(ik(j, 'B', 880, 700), ik(j, 'B', 960, 690), eo(give)) : ik(j, 'B', 840, 700), eo(seg(t, tShake + 0.4, tPay - 0.3)));
    person(ctx, j, t, { face: 'happy', armF: jF, armB: jB, handF: hs > 0.5 ? 'grip' : 'open', handB: 'flat', look: [4, 0] });
    person(ctx, c, t, { face: 'happy', armF: cF, armB: { a1: 2.25, a2: -1.45 }, handB: 'grip', prop: { kind: 'hammer', hand: 'B', rot: -0.4 }, handF: hs > 0.5 ? 'grip' : 'open', look: [-4, 0] });
    const nx = lerp(840, 1010, eo(give)), ny = lerp(690, 680, eo(give));
    if (t > tShake + 0.4) notes(ctx, nx, ny - 14, -0.12, 0.8);
    const kp = back(seg(t, tPay + 0.5, tPay + 1.2), 1.8);
    if (kp > 0) { ctx.save(); ctx.translate(1330, 360); ctx.scale(kp, kp); star(ctx, 0, 0, 120, { n: 14, inner: 0.82, fill: PAL.mustard, line: 5, seed: 830 }); text(ctx, '$500', 0, 24, { font: '80px Slab', fill: PAL.ink, align: 'center' }); ctx.restore(); }
    ctx.restore();
  }
  blockCut(ctx, t, cut1); blockCut(ctx, t, cut2);
}

// ================================================================ SCENE 3A: training on the Universal Stool Maker
const LCARS = ['#F29B4B', '#B79AD4', '#6FA8DC', '#F2C14E', '#E4613F'];
function cogs(ctx, cx, cy, r, rot, fill, seed) {
  const pts = []; const n = 10;
  for (let i = 0; i < n * 2; i++) { const a = rot + i / (n * 2) * TAU, rr = i % 2 ? r * 0.8 : r; pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); }
  shape(ctx, pts, { fill, line: 3, seed, grain: 0.2 }); shape(ctx, ellipse(cx, cy, r * 0.3, r * 0.3, 14), { fill: PAL.ink, line: 0, off: [0, 0], grain: 0 });
}
function belt(ctx, t, x0, x1, y, run, seed) {
  shape(ctx, rrect(x0, y, x1 - x0, 40, 20), { fill: '#3C3F4A', line: 4, seed, grain: 0.3 });
  const off = run ? (t * 90) % 36 : 0;
  for (let x = x0 + 22 + off; x < x1 - 14; x += 36) ink(ctx, [[x, y + 8], [x - 8, y + 32]], 3, { seed: seed + 1, color: '#6B7080', taper: false });
  [x0 + 20, x1 - 20].forEach((x, i) => shape(ctx, ellipse(x, y + 20, 22, 22, 18), { fill: '#7C8190', line: 3.4, seed: seed + 2 + i, grain: 0.2 }));
  [x0 + 90, (x0 + x1) / 2, x1 - 90].forEach((x, i) => ink(ctx, [[x, y + 40], [x, y + 74]], 12, { seed: seed + 5 + i, taper: false, color: '#3C3F4A' }));
}
function plank(ctx, x, y, seed) { shape(ctx, rrect(x, y - 30, 150, 30, 6), { fill: PAL.kraftL, line: 3.4, seed, grain: 0.4, breaks: 0.1 }); ink(ctx, [[x + 14, y - 15], [x + 100, y - 15]], 2.2, { seed: seed + 1, color: PAL.kraft, taper: false }); }
function machine(ctx, t, run, T) {
  const sh = run ? Math.sin(t * 38) * 3 : 0, MX = 760, MW = 400;
  ctx.save(); ctx.translate(sh, 0);
  // body
  shape(ctx, rrect(MX, 250, MW, 650, 28), { fill: PAL.blueL, line: 5, seed: 600, grain: 0.35, breaks: 0.15, shade: [{ pts: [[MX + MW - 110, 250], [MX + MW, 250], [MX + MW, 900], [MX + MW - 110, 900]], color: PAL.blueD, alpha: 0.5 }] });
  // antenna with a spinning dish, and steam
  ink(ctx, [[960, 250], [960, 186]], 7, { seed: 601, taper: false });
  ctx.save(); ctx.translate(960, 178); ctx.rotate(run ? t * 7 : 0.4); shape(ctx, spline([[-34, 0], [-16, -20], [16, -20], [34, 0], [16, -8], [-16, -8]], true, 4), { fill: PAL.mustard, line: 3.4, seed: 602, grain: 0.2 }); ctx.restore();
  shape(ctx, ellipse(960, 168, 8, 8, 10), { fill: PAL.coral, line: 2.4, seed: 603, grain: 0 });
  if (run) for (let i = 0; i < 4; i++) { const u = ((t * 0.7 + i / 4) % 1); shape(ctx, ellipse(1090 + Math.sin(u * 6 + i) * 18, 244 - u * 150, 20 + u * 26, 20 + u * 26, 16), { fill: PAL.white, line: 0, grain: 0.1, off: [0, 0], alpha: (1 - u) * 0.85 }); }
  // the name plate
  shape(ctx, rrect(MX + 24, 282, MW - 48, 84, 18), { fill: '#2A3350', line: 4.5, seed: 604, grain: 0.25 });
  text(ctx, 'UNIVERSAL', 960, 322, { font: '600 26px Jost', fill: PAL.mustard, align: 'center', track: 8 });
  text(ctx, 'STOOL MAKER', 960, 358, { font: '40px Slab', fill: PAL.white, align: 'center', maxW: 320 });
  // the porthole with two cogs
  shape(ctx, ellipse(960, 480, 104, 104, 40), { fill: '#C9D3DC', line: 5, seed: 605, grain: 0.3 });
  shape(ctx, ellipse(960, 480, 84, 84, 36), { fill: '#1F2540', line: 4, seed: 606, grain: 0.2 });
  ctx.save(); ctx.beginPath(); ctx.arc(960, 480, 80, 0, TAU); ctx.clip();
  cogs(ctx, 934, 478, 46, run ? t * 3 : 0.2, PAL.mustard, 607); cogs(ctx, 996, 462, 34, run ? -t * 4.2 + 0.2 : 0.4, PAL.coral, 608);
  ctx.restore();
  // two blinking lights
  [[830, 424], [1090, 424]].forEach(([x, y], i) => shape(ctx, ellipse(x, y, 11, 11, 12), { fill: run && Math.floor(t * 6 + i) % 2 ? PAL.coral : PAL.avocado, line: 2.6, seed: 609 + i, grain: 0 }));
  // control panel (LCARS-style)
  shape(ctx, rrect(MX + 24, 590, MW - 48, 270, 22), { fill: '#161B33', line: 4.5, seed: 611, grain: 0.2 });
  shape(ctx, rrect(MX + 40, 604, MW - 80, 56, 28), { fill: '#0E1226', line: 0, off: [0, 0], grain: 0 });
  ink(ctx, Array.from({ length: 30 }, (_, i) => [MX + 60 + i * 9.4, 632 + Math.sin(i * 0.9 + (run ? t * 9 : 0)) * (run ? 14 : 4)]), 3.4, { seed: 612, color: '#6FE3C6', taper: false });
  const rows = [[672, [[90, 0], [60, 1], [110, 2]]], [724, [[56, 3], [100, 1], [84, 4]]], [776, [[110, 2], [70, 0], [66, 3]]]];
  rows.forEach(([y, pills], r) => { let x = MX + 44; pills.forEach(([w, c], i) => { const lit = T.press && Math.floor(t * 5 + r * 2 + i) % 3 === 0; shape(ctx, rrect(x, y, w, 36, 18), { fill: lit ? PAL.white : LCARS[c], line: 3, seed: 620 + r * 3 + i, grain: 0.15 }); x += w + 12; }); });
  [[1088, 818], [1038, 818]].forEach(([x, y], i) => shape(ctx, ellipse(x, y, 16, 16, 14), { fill: i ? PAL.avocado : PAL.coral, line: 3, seed: 640 + i, grain: 0 }));
  // the in and out slots
  shape(ctx, rrect(MX - 14, 770, 50, 90, 12), { fill: '#161B33', line: 4, seed: 650, grain: 0.2 });
  shape(ctx, rrect(MX + MW - 36, 770, 50, 90, 12), { fill: '#161B33', line: 4, seed: 651, grain: 0.2 });
  ctx.restore();
}
function scene03a(ctx, t) {
  const tL = wt('a2', 'loads'), tP = wt('a2', 'Presses'), tO = wt('a2', 'out'), tK = wt('a3', 'picks'), tS = wt('a3', 'sits'), tM = wt('a3', 'smiles'), tY = wt('a4', 'pays');
  const tEnd = TL.end, run = t > tP + 0.3 && t < tO + 2.4, pressing = t > tP + 0.3 && t < tO;
  // camera: wide, then push in on the seated carpenter
  const zk = eio(seg(t, tM - 0.2, tM + 2.6));
  ctx.save(); camT(ctx, { x: lerp(960 + 14 * seg(t, 0, tEnd), 1470, zk), y: lerp(540, 640, zk), z: lerp(1, 1.9, zk) });
  room(ctx, t, { stool: false });
  // wall banner
  ctx.save(); ctx.translate(1450, 190); ctx.rotate(0.03);
  shape(ctx, rrect(-250, -60, 500, 120, 14), { fill: PAL.mustard, line: 4.5, seed: 700, grain: 0.3 });
  text(ctx, 'STOOL ACADEMY', 0, -6, { font: '48px Slab', fill: PAL.ink, align: 'center', maxW: 450 });
  text(ctx, 'LESSON 1: OPERATING THE MACHINE', 0, 34, { font: '600 21px Jost', fill: PAL.coralD, align: 'center', track: 2, maxW: 460 });
  ctx.restore();
  belt(ctx, t, 100, 760, 826, t > tL + 0.2 && t < tO + 3.4, 710);
  belt(ctx, t, 1160, 1840, 826, t > tO - 0.2, 730);
  // planks on the left belt, loaded one by one and carried into the machine
  for (let i = 0; i < 3; i++) { const t0 = tL + 0.5 + i * 0.9; if (t < t0) continue; const x = 150 + (t - t0) * 150; if (x < 760) plank(ctx, x, 826 - 2, 750 + i * 4); }
  if (t < tL + 0.4) { plank(ctx, 150, 826 - 2, 760); }
  machine(ctx, t, run, { press: pressing });
  // the stool out of the right slot, riding the belt, then picked up and set down
  const sOut = tO + 0.4, sx = lerp(1180, 1500, clamp((t - sOut) / 3.2)), pk = seg(t, tK, tK + 1.2);
  let stx = sx, sty = 826 - 4;
  if (t > tK) { stx = lerp(1500, 1560, eio(pk)); sty = lerp(822, FY + 2, eio(pk)) - Math.sin(pk * Math.PI) * 90; }
  if (t > sOut) { const k = back(seg(t, sOut, sOut + 0.45), 1.6); ctx.save(); ctx.translate(stx, sty); const gs = lerp(0.5, 1.17, eio(pk)); ctx.scale(gs * k, gs * k); ctx.translate(-stx, -sty); stool(ctx, stx, sty, 1.0, t, false); ctx.restore(); if (t < sOut + 1) sparkles(ctx, t, stx, sty - 90, sOut, 6, 120); }
  // the carpenter
  const c = { ...CARP, dir: 1 };
  let cx = 520, face = 'happy', armF, armB = { a1: 1.86, a2: 1.7 }, sit = false, cy = FY + 4;
  const bobW = (a, b) => (t > a && t < b ? Math.abs(Math.sin(t * 9)) * 6 : 0);
  if (t < tP - 1.3) { cx = 470; const k = Math.sin(t * 5); armF = t > tL ? ik({ ...c, x: cx }, 'F', 400 + 40 * (k > 0 ? 1 : 0), 790 - 30 * (k > 0 ? 0 : 1)) : undefined; }
  else if (t < tP - 0.1) { const u = eio(seg(t, tP - 1.3, tP - 0.2)); cx = lerp(470, 740, u); cy -= bobW(tP - 1.3, tP - 0.2); }
  else if (t < tO + 0.5) { cx = 740; const btn = [[860, 700], [900, 752], [1010, 700], [960, 800], [880, 804]]; const k = Math.max(0, Math.floor((t - tP) * 2.4)) % btn.length, dip = 0.5 + 0.5 * Math.sin((t - tP) * 2.4 * TAU); armF = ik({ ...c, x: cx }, 'F', btn[k][0] - 14 * dip, btn[k][1]); face = 'wow'; }
  else if (t < tK - 0.2) { const u = eio(seg(t, tO + 0.5, tK - 0.3)); cx = lerp(740, 1470, u); cy -= bobW(tO + 0.5, tK - 0.3); }
  else if (t < tS) { cx = 1470; armF = ik({ ...c, x: cx }, 'F', stx - 36, sty - 70); armB = ik({ ...c, x: cx }, 'B', stx - 20, sty - 60); }
  else { cx = 1560 - 6; sit = true; face = t > tM - 0.1 ? 'happy' : 'neutral'; }
  if (t > tS && t < tS + 0.6 && !sit) { /* fallthrough */ }
  if (sit) {
    // the stool legs first, then the seated carpenter, then the seat edge in front of his lap
    stool(ctx, 1560, FY + 2, 1.17, t, false);
    person(ctx, { ...c, x: cx, y: FY + 4, sit: true }, t, { face: 'happy', armF: { a1: 1.5, a2: 1.35 }, armB: { a1: 1.9, a2: 1.2 }, handB: 'flat', handF: 'flat', prop: undefined });
  } else {
    person(ctx, { ...c, x: cx, y: cy }, t, { face: t > tP + 0.3 && t < tO + 0.5 ? 'wow' : 'happy', armF, armB, handF: pressing ? 'point' : 'open', look: [4, 2] });
  }
  if (t < tS && t > tK - 0.2 && false) { }
  // the price tag
  const kp = back(seg(t, tY + 0.3, tY + 1.0), 1.8);
  if (kp > 0) { ctx.save(); ctx.translate(1290, 560); ctx.scale(kp, kp); star(ctx, 0, 0, 90, { n: 14, inner: 0.82, fill: PAL.mustard, line: 5, seed: 790 }); text(ctx, '$150', 0, 18, { font: '56px Slab', fill: PAL.ink, align: 'center' }); ctx.restore(); }
  ctx.restore();
  cover(ctx, t, tEnd - 1.6);
}

// ================================================================ SCENE 4A: buying the machine with a bank loan
const BANKER = { x: 1380, y: FY + 4, s: 0.98, dir: -1, view: 'q', outfit: { ...OUTFITS.auditor, top: PAL.teal, topD: PAL.tealD, legs: PAL.tealDD, legsD: '#1F3F44', tie: PAL.mustard, glasses: false, hairC: '#6B4A2E' } };
function badge(ctx, x, y, k, label, o = {}) {   // a star burst with a price on it
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot ?? 0); ctx.scale(k, k);
  star(ctx, 0, 0, o.r ?? 120, { n: 14, inner: 0.82, fill: o.fill ?? PAL.mustard, line: 5, seed: o.seed ?? 900 });
  text(ctx, label, 0, (o.dy ?? 20), { font: `${o.size ?? 64}px Slab`, fill: PAL.ink, align: 'center', maxW: (o.r ?? 120) * 1.6 });
  if (o.sub) text(ctx, o.sub, 0, (o.dy ?? 20) + 44, { font: '600 28px Jost', fill: PAL.coralD, align: 'center', maxW: (o.r ?? 120) * 1.5 });
  ctx.restore();
}
function bankCard(ctx, x, y, k, rot = -0.06, bal) {
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
  shape(ctx, rrect(-130, -80, 260, 160, 16), { fill: PAL.teal, line: 4.5, seed: 910, grain: 0.3 });
  shape(ctx, rect(-130, -44, 260, 28), { fill: PAL.tealDD, line: 0, off: [0, 0], grain: 0 });
  shape(ctx, rrect(-104, 6, 56, 40, 6), { fill: PAL.mustard, line: 3, seed: 911, grain: 0.2 });
  text(ctx, 'BANK OF PROMISES', 0, -54, { font: '600 19px Jost', fill: PAL.white, align: 'center', track: 2, maxW: 230 });
  if (bal) text(ctx, bal, 56, 44, { font: '600 30px Jost', fill: PAL.white, align: 'center', maxW: 150 });
  ctx.restore();
}
function loanPaper(ctx, x, y, k, sign, rot = -0.04) {   // the loan agreement lying on the counter
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
  shape(ctx, rect(-170, -210, 340, 420), { fill: PAL.white, line: 5, seed: 920, grain: 0.2, breaks: 0.1 });
  shape(ctx, rect(-170, -210, 340, 70), { fill: PAL.teal, line: 0, seed: 921, grain: 0.3 });
  text(ctx, 'LOAN', 0, -160, { font: '50px Slab', fill: PAL.white, plate: PAL.tealDD, off: [3, 3], align: 'center' });
  text(ctx, '$11,000', 0, -76, { font: '64px Slab', fill: PAL.ink, align: 'center' });
  text(ctx, '3% a year', 0, -22, { font: '600 34px Jost', fill: PAL.coralD, align: 'center' });
  for (let i = 0; i < 3; i++) ink(ctx, [[-130, 26 + i * 30], [130 - (i % 2) * 60, 26 + i * 30]], 3, { seed: 922 + i, taper: false, color: PAL.blueL });
  ink(ctx, [[-130, 164], [130, 164]], 3, { seed: 926, taper: false });
  text(ctx, 'signed', -130, 192, { font: '500 20px Jost', fill: PAL.inkSoft });
  if (sign > 0) ink(ctx, subpath([[-110, 150], [-86, 118], [-70, 158], [-48, 122], [-30, 156], [-6, 128], [20, 150], [60, 132], [110, 144]], clamp(sign)), 4.5, { seed: 927, color: PAL.blueD });
  ctx.restore();
}
function trolley(ctx, x, y, t, moving) {   // a low cart under the machine
  shape(ctx, rrect(x - 240, y - 46, 480, 34, 10), { fill: PAL.coral, line: 4.5, seed: 930, grain: 0.3 });
  [-170, 170].forEach((dx, i) => { const r = moving ? t * 9 : 0; shape(ctx, ellipse(x + dx, y - 8, 26, 26, 18), { fill: PAL.ink, line: 0, off: [0, 0], grain: 0 }); ink(ctx, [[x + dx, y - 8], [x + dx + Math.cos(r) * 18, y - 8 + Math.sin(r) * 18]], 4, { seed: 931 + i, color: PAL.white, taper: false }); });
}
function shopFront(ctx, x, y, t) {   // the machine seller, a small shop on the right
  shape(ctx, rect(x - 230, y - 470, 460, 470), { fill: PAL.plum, line: 5, seed: 940, grain: 0.35, shade: [{ pts: [[x + 110, y - 470], [x + 230, y - 470], [x + 230, y], [x + 110, y]], color: '#4E2C48', alpha: 0.5 }] });
  for (let i = 0; i < 6; i++) shape(ctx, [[x - 250 + i * 83, y - 470], [x - 250 + (i + 1) * 83, y - 470], [x - 240 + (i + 1) * 80, y - 420], [x - 240 + i * 80, y - 420]], { fill: i % 2 ? PAL.white : PAL.mustard, line: 3, seed: 941 + i, grain: 0.3 });
  shape(ctx, rrect(x - 200, y - 560, 400, 80, 14), { fill: PAL.white, line: 4.5, seed: 948, grain: 0.2 });
  text(ctx, 'MACHINE SHOP', x, y - 506, { font: '46px Slab', fill: PAL.ink, align: 'center', maxW: 360 });
  shape(ctx, rrect(x - 160, y - 380, 320, 220, 12), { fill: SKY, line: 4.5, seed: 949, grain: 0.25 });
  shape(ctx, rrect(x - 50, y - 330, 100, 170, 10), { fill: PAL.blueL, line: 3.4, seed: 950, grain: 0.3 });
  shape(ctx, ellipse(x, y - 270, 28, 28, 20), { fill: '#1F2540', line: 3, seed: 951, grain: 0.2 });
  shape(ctx, rect(x - 70, y - 130, 140, 130), { fill: PAL.brown, line: 4.5, seed: 952, grain: 0.35 });
}
function scene04a(ctx, t) {
  const tP = ls('p1'), tL = ls('l1'), tB = ls('b1'), tD = ls('d1'), tEnd = TL.end;
  const cut1 = tP - 0.9, cut2 = tL - 0.8, cut3 = tB - 0.8, cut4 = tD - 0.8;
  if (t < cut1 + 0.45) titleCard(ctx, t, 'Time to buy the machine', 'BORROWING FROM THE BANK', 'JULY');
  else if (t < cut2 + 0.45) {
    // the showroom: the machine with its price, June does the sum
    const tTen = wt('p1', 'ten'), tPlus = wt('p1', 'plus'), tLot = wt('p1', 'bite');
    ctx.save(); camT(ctx, { x: lerp(960, 1010, seg(t, cut1, cut2)), y: 540, z: 1.04 });
    plane(ctx, rect(-80, -80, W + 160, FY + 80), PAL.mustardL, { grain: 0.25 });
    rays(ctx, 960, 470, 26, 1100, PAL.mustard, { rot: twos(t) * 0.03, alpha: 0.3 });
    plane(ctx, rect(-80, FY, W + 160, H - FY + 120), PAL.kraft, { grain: 0.35 });
    ink(ctx, [[-60, FY], [W + 60, FY]], 5, { seed: 9, breaks: 0.35, color: PAL.kraftD });
    belt(ctx, t, 100, 760, 826, false, 710); belt(ctx, t, 1160, 1840, 826, false, 730);   // wood in on the left, stools out on the right
    plank(ctx, 200, 824, 750); plank(ctx, 380, 824, 754);
    machine(ctx, t, false, {});
    badge(ctx, 470, 380, back(seg(t, tTen - 0.2, tTen + 0.5), 1.6), '$10,000', { r: 150, size: 60, seed: 961, rot: -0.08 });
    badge(ctx, 470, 620, back(seg(t, tPlus, tPlus + 0.6), 1.6), '+ $1,000', { r: 110, size: 44, dy: 4, sub: 'GST', fill: PAL.white, seed: 962, rot: 0.06 });
    const j = { ...JUNE, x: 1500, dir: -1 }, worried = t > tLot - 0.2;
    const aF = ik(j, 'F', 1380, 640 + (worried ? 10 : 0));
    person(ctx, j, t, { face: worried ? 'focus' : 'neutral', armF: aF, handF: 'grip', look: [-4, worried ? 4 : 0] });
    bankCard(ctx, 1360, 610, back(seg(t, tP + 0.4, tP + 1.0), 1.4), 0.08, '$39,335');
    if (worried) { const kq = back(seg(t, tLot - 0.2, tLot + 0.4), 2.2); ctx.save(); ctx.translate(1650, 380 + Math.sin(t * 3) * 6); ctx.rotate(0.12); ctx.scale(kq, kq); text(ctx, '!?', 0, 50, { font: '700 150px Oleo', fill: PAL.coral, plate: PAL.ink, off: [5, 5], align: 'center' }); ctx.restore(); }
    ctx.restore();
  } else if (t < cut3 + 0.45) {
    // the Bank of Promises: a loan, signed at the counter
    const tEl = wt('l1', 'Eleven'), tSg = wt('l1', 'signs');
    ctx.save(); camT(ctx, { x: lerp(960, 930, seg(t, cut2, cut3)), y: lerp(540, 560, seg(t, cut2, cut3)), z: lerp(1.0, 1.08, seg(t, cut2, cut3)) });
    plane(ctx, rect(-80, -80, W + 160, FY + 80), PAL.tealL, { grain: 0.3 });
    plane(ctx, rect(-80, FY, W + 160, H - FY + 120), PAL.teal, { grain: 0.35 });
    [260, 1660].forEach((cx, i) => { shape(ctx, rect(cx - 40, 120, 80, FY - 120), { fill: PAL.white, line: 4.5, seed: 970 + i, grain: 0.25 }); shape(ctx, rect(cx - 60, 100, 120, 30), { fill: PAL.paperDD, line: 4, seed: 972 + i }); });
    shape(ctx, rrect(560, 110, 800, 110, 18), { fill: PAL.white, line: 5, seed: 974, grain: 0.2 });
    text(ctx, 'BANK OF PROMISES', 960, 188, { font: '72px Slab', fill: PAL.teal, plate: PAL.tealDD, off: [4, 4], align: 'center', maxW: 740 });
    const b = { ...BANKER }, j = { ...JUNE, x: 600, dir: 1 };
    const sg = seg(t, tSg - 0.1, tSg + 1.1), pen = [lerp(880, 1060, sg), 742 - Math.abs(Math.sin(sg * 18)) * 14];
    person(ctx, b, t, { face: 'happy', armF: t > tEl - 0.6 ? ik(b, 'F', 1180, 720) : REST_F, handF: 'flat', look: [-4, 2] });
    person(ctx, j, t, { face: t > tSg ? 'happy' : 'neutral', armF: t > tSg - 0.6 ? ik(j, 'F', pen[0], pen[1]) : REST_F, handF: 'grip', look: [4, 3] });
    // the counter, in front of them both
    shape(ctx, rrect(480, 740, 960, 46, 12), { fill: PAL.kraftL, line: 4.5, seed: 975, grain: 0.35 });
    shape(ctx, rect(520, 786, 880, FY - 786 + 10), { fill: PAL.kraft, line: 4.5, seed: 976, grain: 0.4, shade: [{ pts: [[1180, 786], [1400, 786], [1400, FY + 10], [1180, FY + 10]], color: PAL.kraftD, alpha: 0.5 }] });
    loanPaper(ctx, 990, 600, back(seg(t, tEl - 0.4, tEl + 0.3), 1.4) * 0.62, sg, 0.03);
    if (t > tSg - 0.6) { ctx.save(); ctx.translate(pen[0], pen[1]); ctx.rotate(0.5); shape(ctx, rrect(-6, -70, 12, 74, 5), { fill: PAL.coral, line: 3, seed: 977, grain: 0 }); ctx.restore(); }
    if (t > tSg + 1.1) sparkles(ctx, t, 990, 560, tSg + 1.1, 6, 150);
    ctx.restore();
  } else if (t < cut4 + 0.45) {
    // the bank pays the seller; June's account does not move
    const tPay = wt('b1', 'pays'), tNot = wt('b1', 'Not');
    ctx.save(); camT(ctx, { x: 960, y: 540, z: 1.0 });
    plane(ctx, rect(-80, -80, W + 160, FY + 80), SKY, { grain: 0.25 });
    plane(ctx, rect(-80, FY, W + 160, H - FY + 120), PAL.avocado, { grain: 0.35 });
    ink(ctx, [[-60, FY], [W + 60, FY]], 5, { seed: 9, breaks: 0.35, color: PAL.avocadoD });
    bankIcon(ctx, 330, FY - 80, 1.5);
    shopFront(ctx, 1600, FY, t);
    // the money flies from the bank to the shop, over June's head
    const fly = seg(t, tPay, tPay + 2.0);
    const arc = u => [lerp(470, 1440, u), 480 - Math.sin(u * Math.PI) * 300];
    if (fly > 0) { ink(ctx, subpath(Array.from({ length: 30 }, (_, i) => arc(i / 29)), eo(fly)), 6, { seed: 980, color: PAL.ink }); }
    if (fly > 0 && fly < 1) { const [nx, ny] = arc(eio(fly)); notes(ctx, nx, ny, -0.1 + fly * 0.2, 1.2); }
    badge(ctx, 960, 190, back(seg(t, wt('b1', 'eleven') - 0.1, wt('b1', 'eleven') + 0.5), 1.6), '$11,000', { r: 140, size: 58, seed: 981 });
    const j = { ...JUNE, x: 960, dir: 1 };
    person(ctx, j, t, { face: t > tNot ? 'happy' : 'wow', look: [0, -6], armF: t > tNot - 0.3 ? ik(j, 'F', 1080, 560) : REST_F, handF: 'grip' });
    bankCard(ctx, 1110, 520, back(seg(t, tNot - 0.4, tNot + 0.2), 1.4), -0.08, '$39,335');
    const kz = back(seg(t, tNot + 0.6, tNot + 1.2), 1.8);
    if (kz > 0) { ctx.save(); ctx.translate(1200, 680); ctx.rotate(0.08); ctx.scale(kz, kz); shape(ctx, rrect(-110, -40, 220, 80, 20), { fill: PAL.white, line: 4.5, seed: 982, grain: 0.2 }); text(ctx, '$0 out', 0, 16, { font: '44px Slab', fill: GREEND, align: 'center' }); ctx.restore(); }
    ctx.restore();
  } else {
    // the workshop: the machine rolls in, the carpenter pats it
    const tA = wt('d1', 'hers') - 0.6, tLn = wt('d1', 'loan'), roll = eio(seg(t, cut4 + 0.3, tA + 1.0)), mx = lerp(1300, 0, roll);
    ctx.save(); camT(ctx, { x: lerp(960, 900, seg(t, cut4, tEnd)), y: 540, z: lerp(1.0, 1.06, seg(t, cut4, tEnd)) });
    room(ctx, t, { stool: false });
    const down = eio(seg(t, tA + 0.9, tA + 1.5)), on = t > tA + 1.9;   // set down off the trolley, then the belts are hooked up
    const kb = eo(seg(t, tA + 1.4, tA + 2.2));
    if (kb > 0) {
      ctx.save(); ctx.translate(760, 0); ctx.scale(kb, 1); ctx.translate(-760, 0); belt(ctx, t, 100, 760, 826, on, 710); ctx.restore();
      ctx.save(); ctx.translate(1160, 0); ctx.scale(kb, 1); ctx.translate(-1160, 0); belt(ctx, t, 1160, 1840, 826, on, 730); ctx.restore();
    }
    if (on) {   // wood rides in, stools ride out
      for (let i = 0; i < 4; i++) { const x = 120 + ((t - tA - 1.9) * 150 + i * 170) % 640; plank(ctx, x, 824, 750 + i * 4); }
      for (let i = 0; i < 2; i++) { const u = ((t - tA - 2.4) * 0.3 + i * 0.5) % 1; if (t > tA + 2.4 + i * 1.6) stool(ctx, lerp(1200, 1800, u), 822, 0.5, t, false); }
    }
    ctx.save(); ctx.translate(mx, -48 * (1 - down)); machine(ctx, t, on, {}); ctx.restore();
    if (down < 1) trolley(ctx, 960 + mx + down * 900, FY + 4, t, roll > 0 && roll < 1 || down > 0);
    const c = { ...CARP, x: 1500, dir: -1 }, pat = t > tA + 1.0, ph = Math.abs(Math.sin((t - tA) * 5));
    person(ctx, c, t, { face: 'happy', armF: pat ? ik(c, 'F', 1166, 560 + ph * 26) : REST_F, handF: 'flat', armB: { a1: 2.25, a2: -1.45 }, handB: 'grip', prop: { kind: 'hammer', hand: 'B', rot: -0.4 }, look: [-4, 0] });
    if (pat) sparkles(ctx, t, 1160, 480, tA + 1.2, 6, 120);
    loanPaper(ctx, 370, 430, back(seg(t, tLn - 0.3, tLn + 0.4), 1.5) * 0.55, 1, 0.1);   // ...and so is the loan
    ctx.restore();
    cover(ctx, t, tEnd - 1.6);
  }
  blockCut(ctx, t, cut1); blockCut(ctx, t, cut2); blockCut(ctx, t, cut3); blockCut(ctx, t, cut4);
}

// ================================================================ SCENE 5A: the first wood delivery from Tom's Timber
const TOM = { x: 1450, y: FY + 4, s: 0.9, dir: -1, view: 'q', outfit: { ...OUTFITS.carpenter, top: PAL.coral, topD: PAL.coralD, legs: '#44587E', beard: '#D8D2C6', hairC: '#D8D2C6', cap: PAL.teal, capD: PAL.tealD, apron: undefined, apronD: undefined, sx: 1.15 } };
const GEORGE = CARP;
function timberStack(ctx, x, y, layers, ghost = 0, t = 0) {   // ten layers of planks, 100 kg each; ghost layers are dashed outlines
  const w = 520, h = 34;
  for (let i = 0; i < layers; i++) {
    const yy = y - (i + 1) * h, gone = i >= layers - ghost;
    if (gone) { shape(ctx, rect(x - w / 2, yy, w, h), { fill: PAL.white, line: 0, off: [0, 0], grain: 0, alpha: 0.45 }); const pts = [[x - w / 2, yy], [x + w / 2, yy], [x + w / 2, yy + h], [x - w / 2, yy + h], [x - w / 2, yy]]; dashed(ctx, pts, 5, 18, 12, 0, PAL.ink); continue; }
    shape(ctx, rrect(x - w / 2 + (i % 2) * 8, yy, w - 8, h, 6), { fill: i % 2 ? PAL.kraftL : PAL.kraft, line: 3.6, seed: 1000 + i, grain: 0.4, breaks: 0.1 });
    for (let k = 0; k < 3; k++) ink(ctx, [[x - w / 2 + 40 + k * 170, yy + h / 2], [x - w / 2 + 130 + k * 170, yy + h / 2]], 2, { seed: 1020 + i * 3 + k, color: PAL.kraftD, taper: false });
  }
}
function yardSign(ctx, x, y) {
  [[-150, 0], [150, 0]].forEach(([dx], i) => ink(ctx, [[x + dx, y + 40], [x + dx, y + 200]], 18, { seed: 1040 + i, taper: false, color: PAL.brown }));
  shape(ctx, rrect(x - 260, y - 80, 520, 140, 18), { fill: PAL.avocado, line: 5, seed: 1042, grain: 0.35 });
  text(ctx, "TOM'S TIMBER", x, y + 14, { font: '64px Slab', fill: PAL.white, plate: PAL.avocadoD, off: [4, 4], align: 'center', maxW: 470 });
}
function timberYard(ctx, t) {
  plane(ctx, rect(-80, -80, W + 160, FY + 80), SKY, { grain: 0.25 });
  rays(ctx, 1700, 160, 22, 700, PAL.white, { rot: twos(t) * 0.03, alpha: 0.18 });
  plane(ctx, rect(-80, FY, W + 160, H - FY + 120), PAL.kraft, { grain: 0.35 });
  ink(ctx, [[-60, FY], [W + 60, FY]], 5, { seed: 9, breaks: 0.35, color: PAL.kraftD });
  [[180, 0.9], [1820, 1.0]].forEach(([tx, s], i) => { ink(ctx, [[tx, FY], [tx, FY - 220 * s]], 14, { seed: 1050 + i, taper: false, color: PAL.brown }); shape(ctx, ellipse(tx, FY - 280 * s, 90 * s, 100 * s, 30), { fill: PAL.avocado, line: 4, seed: 1052 + i, grain: 0.4 }); });
}
function tag(ctx, x, y, k, l1, l2, o = {}) {   // a swing tag with one or two lines
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot ?? -0.05); ctx.scale(k, k);
  const w = o.w ?? 300, h = l2 ? 120 : 84;
  shape(ctx, rrect(-w / 2, -h / 2, w, h, 16), { fill: o.fill ?? PAL.white, line: 4.5, seed: o.seed ?? 1060, grain: 0.2 });
  text(ctx, l1, 0, (l2 ? -6 : 16) + (o.dy ?? 0), { font: `${o.size ?? 46}px Slab`, fill: PAL.ink, align: 'center', maxW: w - 30 });
  if (l2) text(ctx, l2, 0, 38, { font: '600 28px Jost', fill: PAL.coralD, align: 'center', maxW: w - 30 });
  ctx.restore();
}
function agreement(ctx, x, y, k, sign, rot = -0.03) {   // the supply agreement
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
  shape(ctx, rect(-230, -290, 460, 580), { fill: PAL.white, line: 5, seed: 1070, grain: 0.2, breaks: 0.1 });
  shape(ctx, rect(-230, -290, 460, 84), { fill: PAL.avocado, line: 0, seed: 1071, grain: 0.3 });
  text(ctx, 'AGREEMENT', 0, -230, { font: '54px Slab', fill: PAL.white, plate: PAL.avocadoD, off: [3, 3], align: 'center', maxW: 420 });
  text(ctx, "Tom's Timber  >  Amazing Stools", 0, -170, { font: '600 24px Jost', fill: PAL.inkSoft, align: 'center', maxW: 420 });
  text(ctx, '1,000 kg timber', 0, -100, { font: '52px Slab', fill: PAL.ink, align: 'center', maxW: 420 });
  text(ctx, '100 kg a month, 10 months', 0, -48, { font: '600 30px Jost', fill: PAL.ink, align: 'center', maxW: 420 });
  text(ctx, '$100 + GST each delivery', 0, 0, { font: '600 30px Jost', fill: PAL.coralD, align: 'center', maxW: 420 });
  for (let i = 0; i < 3; i++) ink(ctx, [[-180, 56 + i * 30], [180 - (i % 2) * 70, 56 + i * 30]], 3, { seed: 1072 + i, taper: false, color: PAL.blueL });
  ink(ctx, [[-180, 230], [180, 230]], 3, { seed: 1076, taper: false });
  text(ctx, 'signed', -180, 260, { font: '500 22px Jost', fill: PAL.inkSoft });
  if (sign > 0) ink(ctx, subpath([[-160, 216], [-130, 180], [-112, 224], [-86, 186], [-64, 222], [-30, 190], [6, 214], [60, 196], [140, 208]], clamp(sign)), 5, { seed: 1077, color: PAL.blueD });
  ctx.restore();
}
function truck(ctx, x, y, t, moving, load) {   // a flatbed truck facing left; x = cab front
  const r = moving ? t * 9 : 0;
  shape(ctx, rrect(x + 250, y - 150, 560, 40, 8), { fill: PAL.brown, line: 4.5, seed: 1080, grain: 0.35 });
  if (load) for (let i = 0; i < 3; i++) shape(ctx, rrect(x + 300 + (i % 2) * 10, y - 186 - i * 34, 440, 34, 6), { fill: i % 2 ? PAL.kraftL : PAL.kraft, line: 3.4, seed: 1081 + i, grain: 0.4 });
  shape(ctx, rrect(x, y - 300, 260, 200, 26), { fill: PAL.coral, line: 5, seed: 1085, grain: 0.35, shade: [{ pts: [[x + 170, y - 300], [x + 260, y - 300], [x + 260, y - 100], [x + 170, y - 100]], color: PAL.coralD, alpha: 0.5 }] });
  shape(ctx, rrect(x + 26, y - 276, 120, 90, 12), { fill: SKY, line: 4, seed: 1086, grain: 0.2 });
  shape(ctx, rrect(x + 250, y - 110, 580, 24, 6), { fill: PAL.ink, line: 0, off: [0, 0], grain: 0 });
  shape(ctx, rrect(x + 380, y - 96, 330, 60, 10), { fill: PAL.white, line: 3.4, seed: 1087, grain: 0.2 });
  text(ctx, "TOM'S TIMBER", x + 545, y - 54, { font: '34px Slab', fill: PAL.avocadoD, align: 'center', maxW: 300 });
  [x + 80, x + 360, x + 720].forEach((wx, i) => { shape(ctx, ellipse(wx, y - 30, 40, 40, 20), { fill: PAL.ink, line: 0, off: [0, 0], grain: 0 }); shape(ctx, ellipse(wx, y - 30, 16, 16, 12), { fill: PAL.chrome, line: 0, off: [0, 0], grain: 0 }); ink(ctx, [[wx, y - 30], [wx + Math.cos(r) * 28, y - 30 + Math.sin(r) * 28]], 4, { seed: 1088 + i, color: PAL.white, taper: false }); });
}
function phoneSplit(ctx, t, tTon, tHun) {   // June in the office (left), Tom in his yard (right), both on the phone
  const ear = (p, side) => ik(p, 'F', p.x + side * 50 * p.s, p.y - 420 * p.s, 1);
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W / 2, H); ctx.clip();
  ctx.save(); ctx.translate(-300, 0); room(ctx, t, { stool: false }); ctx.restore();
  const j = { ...JUNE, x: 560, dir: 1 };
  person(ctx, j, t, { face: 'happy', armF: ear(j, 1), handF: 'grip', prop: { kind: 'phone', hand: 'F', dx: -4, dy: -26, rot: 0.25 }, look: [4, 0] });
  ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.rect(W / 2, 0, W / 2, H); ctx.clip();
  timberYard(ctx, t); yardSign(ctx, 1440, 210);
  timberStack(ctx, 1600, FY, 10);
  const tm = { ...TOM, x: 1180, dir: 1 };
  person(ctx, tm, t, { face: 'happy', armF: ear(tm, 1), handF: 'grip', prop: { kind: 'phone', hand: 'F', dx: -4, dy: -26, rot: 0.25, screen: PAL.mustardL }, look: [-4, 0] });
  tag(ctx, 1600, FY - 390, back(seg(t, tTon - 0.2, tTon + 0.4), 1.6), '1,000 kg', 'over 10 months', { seed: 1061, rot: 0.04 });
  ctx.restore();
  ink(ctx, [[W / 2, -20], [W / 2, H + 20]], 10, { seed: 1062, taper: false });
  badge(ctx, W / 2, 470, back(seg(t, tHun - 0.2, tHun + 0.5), 1.6), '100 kg', { r: 150, size: 52, dy: 0, sub: 'a month, $100 + GST', seed: 1063 });
}
function scene05a(ctx, t) {
  const tC = ls('c1'), tS = wt('c1', 'June') - 0.4, tD = ls('d1'), tW = ls('w1'), tEnd = TL.end;
  const cut1 = tC - 0.9, cut2 = tS, cut3 = tD - 0.8, cut4 = tW - 0.8;
  if (t < cut1 + 0.45) titleCard(ctx, t, 'We need timber', 'RAW MATERIALS FOR THE STOOLS', 'JULY');
  else if (t < cut2 + 0.45) phoneSplit(ctx, t, wt('c1', 'tonne'), wt('c1', 'hundred'));
  else if (t < cut3 + 0.45) {
    // June signs the agreement; then the question
    const tSg = wt('c1', 'signs'), tOwe = wt('c1', 'owe');
    ctx.save(); camT(ctx, { x: lerp(960, 1000, seg(t, cut2, cut3)), y: 540, z: lerp(1.0, 1.05, seg(t, cut2, cut3)) });
    room(ctx, t, { stool: false });
    const j = { ...JUNE, x: 560, dir: 1 }, sg = seg(t, tSg - 0.1, tSg + 1.2);
    const pen = [lerp(850, 1050, sg), 790 - Math.abs(Math.sin(sg * 18)) * 16];
    person(ctx, j, t, { face: t > tOwe - 0.3 ? 'focus' : 'happy', armF: t > tSg - 0.6 ? ik(j, 'F', pen[0], pen[1]) : REST_F, handF: 'grip', look: [4, 3] });
    table(ctx, 620, 1380, 760);
    agreement(ctx, 960, 560, back(seg(t, cut2 + 0.2, cut2 + 0.8), 1.4) * 0.82, sg, 0.02);
    if (t > tSg - 0.6) { ctx.save(); ctx.translate(pen[0], pen[1]); ctx.rotate(0.5); shape(ctx, rrect(-6, -70, 12, 74, 5), { fill: PAL.coral, line: 3, seed: 1090, grain: 0 }); ctx.restore(); }
    badge(ctx, 1560, 380, back(seg(t, tOwe - 0.1, tOwe + 0.5), 1.6), '$1,000?', { r: 150, size: 54, dy: 16, seed: 1091, rot: 0.06 });
    ctx.restore();
  } else if (t < cut4 + 0.45) {
    // the first delivery at Amazing Stools: 100 kg, paid $110
    const tTr = wt('d1', 'truck'), tPay = wt('d1', 'pays'), park = eio(seg(t, cut3 + 0.2, tTr + 1.0));
    const tx = lerp(2100, 1300, park), unl = seg(t, wt('d1', 'George') - 0.1, wt('d1', 'George') + 1.3);
    ctx.save(); camT(ctx, { x: lerp(980, 1000, seg(t, cut3, cut4)), y: 540, z: 1.0 });
    building(ctx, t, { sign: 1 });
    truck(ctx, tx, FY + 4, t, park > 0 && park < 1, unl < 0.5);
    const g = { ...GEORGE, x: 1150, dir: -1 }, carry = unl > 0 && unl < 1;
    // the pallet: three layers lifted off the truck onto the ground by George
    if (unl >= 0.5) { const k = clamp((unl - 0.5) * 2); for (let i = 0; i < 3; i++) shape(ctx, rrect(900 - 150 + (i % 2) * 10, FY - 34 * (i + 1) - (1 - eo(k)) * 120, 300, 34, 6), { fill: i % 2 ? PAL.kraftL : PAL.kraft, line: 3.4, seed: 1081 + i, grain: 0.4 }); }
    person(ctx, { ...g, x: 1150 + (carry ? Math.sin(unl * Math.PI) * 50 : 0) }, t, { face: 'happy', armF: carry ? ik({ ...g, x: 1150 }, 'F', 1040, 780) : REST_F, armB: { a1: 2.25, a2: -1.45 }, handB: 'grip', prop: { kind: 'hammer', hand: 'B', rot: -0.4 }, look: [-4, 0] });
    tag(ctx, 980, FY - 170, back(seg(t, wt('d1', 'George') + 1.3, wt('d1', 'George') + 1.9), 1.6), '100 kg', null, { w: 220, seed: 1064, rot: -0.06 });
    const j = { ...JUNE, x: 520, dir: 1 }, paying = t > tPay - 0.6;
    person(ctx, j, t, { face: 'happy', armF: paying ? ik(j, 'F', 650, 690) : REST_F, handF: 'grip', look: [4, 0] });
    bankCard(ctx, 690, 670, back(seg(t, tPay - 0.6, tPay), 1.4), -0.08, t > tPay + 0.3 ? '$39,225' : '$39,335');
    badge(ctx, 940, 520, back(seg(t, tPay + 0.2, tPay + 0.8), 1.6), '$110', { r: 120, size: 56, dy: 4, sub: '$100 + $10 GST', seed: 1092 });
    ctx.restore();
  } else {
    // back at Tom's Timber: 900 kg still waiting
    const tN = wt('w1', 'Not'), tPd = wt('w1', 'paid'), tOw = wt('w1', 'owed'), tY = wt('w1', 'Yet');
    ctx.save(); camT(ctx, { x: lerp(960, 1000, seg(t, cut4, tEnd)), y: 540, z: lerp(1.0, 1.06, seg(t, cut4, tEnd)) });
    timberYard(ctx, t); yardSign(ctx, 620, 210);
    timberStack(ctx, 760, FY, 10, 1);
    person(ctx, { ...TOM, x: 1180, dir: -1 }, t, { face: 'happy', look: [-4, 0], armF: ik({ ...TOM, x: 1180, dir: -1 }, 'F', 1040, 640), handF: 'flat' });
    tag(ctx, 760, FY - 420, back(seg(t, ls('w1') + 0.6, ls('w1') + 1.2), 1.6), '900 kg to come', '9 more deliveries', { w: 400, seed: 1065, rot: 0.03 });
    [['not delivered', tN], ['not paid', tPd], ['not owed... yet', tOw]].forEach(([s, t0], i) => {
      const k = back(seg(t, t0 - 0.1, t0 + 0.4), 1.6); if (k <= 0) return;
      ctx.save(); ctx.translate(1560, 400 + i * 120); ctx.rotate(-0.03 + i * 0.02); ctx.scale(k, k);
      shape(ctx, rrect(-200, -44, 400, 88, 20), { fill: i === 2 ? PAL.mustard : PAL.white, line: 4.5, seed: 1093 + i, grain: 0.2 });
      text(ctx, s, 0, 14, { font: '600 40px Jost', fill: PAL.ink, align: 'center', maxW: 360 });
      ctx.restore();
    });
    if (t > tY) sparkles(ctx, t, 1560, 640, tY, 6, 150);
    ctx.restore();
    cover(ctx, t, tEnd - 1.6);
  }
  blockCut(ctx, t, cut1); blockCut(ctx, t, cut2); blockCut(ctx, t, cut3); blockCut(ctx, t, cut4);
}

// ================================================================ SCENE 6A: rent to Mrs Lee, and the Sparky Power bill
const LEE = { x: 1180, y: FY + 4, s: 0.95, dir: -1, view: 'q', outfit: { ...OUTFITS.june, top: PAL.plum, topD: '#4E2C48', legs: '#565E6B', legsD: '#3E4551', belt: PAL.mustard, hairC: '#CFC8C0', hairStyle: 'bob', neck: 'turtle', glasses: true } };
function bill(ctx, x, y, k, o) {   // a small bill or receipt: o = { head, color, lines: [[label, amount]], total, stamp }
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot ?? 0.04); ctx.scale(k, k);
  shape(ctx, rect(-150, -170, 300, 340), { fill: PAL.white, line: 4.5, seed: o.seed ?? 1100, grain: 0.2, breaks: 0.1 });
  shape(ctx, rect(-150, -170, 300, 64), { fill: o.color, line: 0, seed: (o.seed ?? 1100) + 1, grain: 0.3 });
  text(ctx, o.head, 0, -126, { font: '38px Slab', fill: PAL.white, align: 'center', maxW: 270 });
  o.lines.forEach(([a, b], i) => { text(ctx, a, -126, -50 + i * 46, { font: '600 28px Jost', fill: PAL.ink, maxW: 150 }); text(ctx, b, 126, -50 + i * 46, { font: '600 28px Jost', fill: PAL.ink, align: 'right' }); });
  ink(ctx, [[-126, 52], [126, 52]], 3, { seed: (o.seed ?? 1100) + 2, taper: false });
  text(ctx, o.totalLabel ?? 'Total', -126, 100, { font: '34px Slab', fill: PAL.ink }); text(ctx, o.total, 126, 100, { font: '34px Slab', fill: o.totalCol ?? PAL.coralD, align: 'right' });
  if (o.stamp > 0) { const ks = back(clamp(o.stamp), 2.2); ctx.save(); ctx.translate(0, 10); ctx.rotate(-0.22); ctx.scale(ks, ks); shape(ctx, rrect(-130, -40, 260, 80, 12), { line: 6, seed: (o.seed ?? 1100) + 3, grain: 0, lineColor: PAL.coral }); text(ctx, 'USED UP', 0, 18, { font: '50px Slab', fill: PAL.coral, align: 'center' }); ctx.restore(); }
  ctx.restore();
}
function lightSwitch(ctx, x, y, on) {
  shape(ctx, rrect(x - 30, y - 46, 60, 92, 10), { fill: PAL.white, line: 4, seed: 1110, grain: 0.2 });
  shape(ctx, rrect(x - 10, y - (on ? 30 : 0), 20, 30, 6), { fill: on ? PAL.mustard : PAL.paperDD, line: 3, seed: 1111, grain: 0 });
}
function scene06a(ctx, t) {
  const tR = ls('r1'), tE = ls('e1'), tEnd = TL.end;
  const cut1 = tR - 0.9, cut2 = tE - 0.8;
  if (t < cut1 + 0.45) titleCard(ctx, t, 'Keeping the lights on', 'RENT AND ELECTRICITY', 'JULY');
  else if (t < cut2 + 0.45) {
    // the workshop door: June pays Mrs Lee the rent
    const tPay = wt('r1', 'pays'), tTwo = wt('r1', 'Two'), give = seg(t, tPay, tTwo + 0.4);
    ctx.save(); camT(ctx, { x: lerp(980, 1020, seg(t, cut1, cut2)), y: 540, z: 1.08 });
    building(ctx, t, { sign: 1 });
    const j = { ...JUNE, x: 760, dir: 1 }, l = { ...LEE };
    const hand = [lerp(860, 1040, eo(give)), 660];
    person(ctx, l, t, { face: 'happy', look: [-4, 0], armF: give > 0.6 ? ik(l, 'F', 1060, 660) : REST_F, handF: 'grip', armB: ik(l, 'B', 1250, 640), handB: 'grip', prop: { kind: 'doc', hand: 'B' } });
    person(ctx, j, t, { face: 'happy', look: [4, 0], armF: t > tPay - 0.4 ? ik(j, 'F', hand[0], hand[1]) : REST_F, handF: 'grip', armB: ik(j, 'B', 700, 700), handB: 'grip' });
    if (t > tPay - 0.4 && give < 1) notes(ctx, hand[0] + 20, hand[1] - 16, -0.1, 0.8);
    if (give >= 1) notes(ctx, 1080, 644, 0.1, 0.8);
    badge(ctx, 960, 300, back(seg(t, tTwo - 0.1, tTwo + 0.5), 1.6), '$220', { r: 130, size: 60, dy: 4, sub: '$200 + $20 GST', seed: 1112 });
    bankCard(ctx, 560, 620, back(seg(t, tR + 0.2, tR + 0.8), 1.4), -0.06, t > tTwo + 0.3 ? '$39,005' : '$39,225');
    tag(ctx, 1460, 420, back(seg(t, wt('r1', 'landlord') - 0.1, wt('r1', 'landlord') + 0.5), 1.6), 'Mrs Lee', 'the landlord', { w: 260, seed: 1113, rot: 0.05 });
    ctx.restore();
  } else {
    // inside: lights on, the machine hums, the Sparky Power bill; both bills are used up
    const tSw = wt('e1', 'switches'), tHum = wt('e1', 'hums'), tBill = wt('e1', 'bill'), tF = wt('e1', 'Forty'), tUsed = wt('u1', 'used');
    const on = t > tSw + 0.2, run = t > tHum - 0.2;
    ctx.save(); camT(ctx, { x: lerp(960, 980, seg(t, cut2, tEnd)), y: 540, z: lerp(1.0, 1.04, seg(t, cut2, tEnd)) });
    room(ctx, t, { stool: false });
    belt(ctx, t, 100, 760, 826, run, 710); belt(ctx, t, 1160, 1840, 826, run, 730);
    machine(ctx, t, run, {});
    lightSwitch(ctx, 620, 560, on);
    const j = { ...JUNE, x: 470, dir: 1 }, paying = t > tF - 0.6;
    person(ctx, j, t, { face: on ? 'happy' : 'neutral', look: [4, 0], armF: t > tSw - 0.6 && t < tSw + 1.0 ? ik(j, 'F', 610, 556) : paying ? ik(j, 'F', 560, 640) : REST_F, handF: t < tSw + 1.0 ? 'point' : 'grip' });
    if (!on) { ctx.fillStyle = 'rgba(20,24,44,0.45)'; ctx.fillRect(-100, -100, W + 200, H + 200); }
    if (on && t < tSw + 0.6) sparkles(ctx, t, 620, 520, tSw + 0.2, 6, 120);
    // the rent receipt is pinned up; the power bill slides in
    const stamp = seg(t, tUsed - 0.1, tUsed + 0.4);
    bill(ctx, 1380, 470, back(seg(t, cut2 + 0.6, cut2 + 1.2), 1.4) * 0.95, { head: 'RENT', color: PAL.plum, lines: [['Rent', '$200'], ['GST', '$20']], total: '$220', stamp, seed: 1120, rot: -0.05 });
    const sl = eo(seg(t, tBill - 0.3, tBill + 0.6));
    if (sl > 0) bill(ctx, lerp(2100, 1720, sl), lerp(700, 490, sl), 0.95, { head: 'SPARKY POWER', color: PAL.mustardD, lines: [['Power', '$40'], ['GST', '$4']], total: '$44', stamp: seg(t, tUsed + 0.1, tUsed + 0.6), seed: 1124, rot: 0.06 });
    bankCard(ctx, 590, 620, back(seg(t, tF - 0.6, tF), 1.4), -0.06, t > tF + 0.4 ? '$38,961' : '$39,005');
    badge(ctx, 1560, 770, back(seg(t, tF - 0.1, tF + 0.5), 1.6), '$44', { r: 100, size: 54, dy: 18, seed: 1128 });
    ctx.restore();
    cover(ctx, t, tEnd - 1.6);
  }
  blockCut(ctx, t, cut1); blockCut(ctx, t, cut2);
}

// ================================================================ SCENE 7A: DIY King, and the sausage sizzle
function crown(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  shape(ctx, [[-70, 30], [-80, -40], [-40, -5], [0, -60], [40, -5], [80, -40], [70, 30]], { fill: PAL.mustard, line: 4.5, seed: 1200, grain: 0.3 });
  [[-80, -40], [0, -60], [80, -40]].forEach(([a, b], i) => shape(ctx, ellipse(a, b, 10, 10, 12), { fill: PAL.coral, line: 3, seed: 1201 + i, grain: 0 }));
  ctx.restore();
}
function diyKing(ctx, x, y, t) {   // the hardware store front
  shape(ctx, rect(x - 520, y - 520, 1040, 520), { fill: PAL.coral, line: 5, seed: 1210, grain: 0.35, shade: [{ pts: [[x + 300, y - 520], [x + 520, y - 520], [x + 520, y], [x + 300, y]], color: PAL.coralD, alpha: 0.5 }] });
  shape(ctx, rrect(x - 360, y - 660, 720, 120, 18), { fill: PAL.white, line: 5, seed: 1211, grain: 0.2 });
  text(ctx, 'DIY KING', x + 40, y - 574, { font: '84px Slab', fill: PAL.coral, plate: PAL.coralD, off: [4, 4], align: 'center', maxW: 520 });
  crown(ctx, x - 270, y - 610, 0.7);
  shape(ctx, rect(x - 110, y - 300, 220, 300), { fill: SKY, line: 4.5, seed: 1212, grain: 0.25 });
  ink(ctx, [[x, y - 300], [x, y]], 4, { seed: 1213 });
  [[-380, -330], [250, -330]].forEach(([dx, dy], i) => { shape(ctx, rrect(x + dx, y + dy, 150, 150, 12), { fill: PAL.mustardL, line: 4, seed: 1214 + i, grain: 0.25 }); });
}
function supplies(ctx, x, y, k) {   // glue, sandpaper, a box of screws
  if (k[0] > 0) { ctx.save(); ctx.translate(x - 70, y); ctx.scale(k[0], k[0]); shape(ctx, rrect(-22, -80, 44, 80, 10), { fill: PAL.white, line: 3.6, seed: 1220, grain: 0.2 }); shape(ctx, [[-8, -80], [8, -80], [0, -104]], { fill: PAL.coral, line: 3, seed: 1221 }); text(ctx, 'GLUE', 0, -34, { font: '600 16px Jost', fill: PAL.ink, align: 'center' }); ctx.restore(); }
  if (k[1] > 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(-0.1); ctx.scale(k[1], k[1]); shape(ctx, rect(-36, -60, 72, 60), { fill: PAL.mustardD, line: 3.6, seed: 1222, grain: 0.7 }); ctx.restore(); }
  if (k[2] > 0) { ctx.save(); ctx.translate(x + 80, y); ctx.scale(k[2], k[2]); shape(ctx, rect(-34, -44, 68, 44), { fill: PAL.blueL, line: 3.6, seed: 1223, grain: 0.2 }); for (let i = 0; i < 3; i++) ink(ctx, [[-20 + i * 18, -34], [-20 + i * 18, -10]], 3, { seed: 1224 + i, taper: false }); ctx.restore(); }
}
function sausage(ctx, x, y, s = 1) {   // a sausage in a slice of bread
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(-0.2);
  shape(ctx, rrect(-50, -14, 100, 30, 12), { fill: PAL.paperD, line: 3.4, seed: 1230, grain: 0.3 });
  shape(ctx, rrect(-56, -26, 112, 22, 11), { fill: PAL.brownL, line: 3.4, seed: 1231, grain: 0.2 });
  ink(ctx, [[-40, -16], [40, -18]], 3, { seed: 1232, color: PAL.coral, taper: false });
  ctx.restore();
}
function sizzleStall(ctx, x, y, t) {
  [[-260, 0], [260, 0]].forEach(([dx], i) => ink(ctx, [[x + dx, y - 360], [x + dx, y]], 12, { seed: 1240 + i, taper: false, color: PAL.brown }));
  for (let i = 0; i < 6; i++) shape(ctx, [[x - 300 + i * 100, y - 420], [x - 200 + i * 100, y - 420], [x - 200 + i * 100, y - 360], [x - 300 + i * 100, y - 360]], { fill: i % 2 ? PAL.white : PAL.coral, line: 3.4, seed: 1242 + i, grain: 0.3 });
  shape(ctx, rrect(x - 300, y - 520, 600, 96, 16), { fill: PAL.mustard, line: 4.5, seed: 1250, grain: 0.3 });
  text(ctx, "KING'S SIZZLING SAUSAGE", x, y - 458, { font: '40px Slab', fill: PAL.ink, align: 'center', maxW: 560 });
  shape(ctx, rect(x - 280, y - 200, 560, 200), { fill: PAL.blue, line: 4.5, seed: 1251, grain: 0.35 });
  shape(ctx, rrect(x - 240, y - 236, 480, 40, 8), { fill: '#3C3F4A', line: 4, seed: 1252, grain: 0.2 });
  for (let i = 0; i < 5; i++) shape(ctx, rrect(x - 200 + i * 84, y - 254, 64, 20, 10), { fill: PAL.brownL, line: 3, seed: 1253 + i, grain: 0.2 });
  for (let i = 0; i < 4; i++) { const u = ((t * 0.6 + i / 4) % 1); shape(ctx, ellipse(x - 150 + i * 100 + Math.sin(u * 6 + i) * 14, y - 270 - u * 120, 16 + u * 24, 16 + u * 24, 16), { fill: PAL.white, line: 0, grain: 0.1, off: [0, 0], alpha: (1 - u) * 0.8 }); }
}
function scene07a(ctx, t) {
  const tS = ls('s1'), tZ = ls('z1'), tD = ls('d1'), tEnd = TL.end;
  const cut1 = tS - 0.9, cut2 = tZ - 0.8, cut3 = tD - 0.8;
  if (t < cut1 + 0.45) titleCard(ctx, t, "Let's go shopping", 'WORKSHOP SUPPLIES', 'JULY');
  else if (t < cut2 + 0.45) {
    const tTen = wt('s1', 'Ten');
    ctx.save(); camT(ctx, { x: lerp(960, 990, seg(t, cut1, cut2)), y: 540, z: 1.04 });
    plane(ctx, rect(-80, -80, W + 160, FY + 80), SKY, { grain: 0.25 });
    plane(ctx, rect(-80, FY, W + 160, H - FY + 120), PAL.paperDD, { grain: 0.35 });
    ink(ctx, [[-60, FY], [W + 60, FY]], 5, { seed: 9, breaks: 0.35, color: PAL.kraftD });
    diyKing(ctx, 700, FY, t);
    const j = { ...JUNE, x: 1240, dir: -1 }, g = { ...GEORGE, x: 1560, dir: -1 };
    const kG = back(seg(t, wt('s1', 'glue') - 0.1, wt('s1', 'glue') + 0.4), 1.6), kP = back(seg(t, wt('s1', 'sandpaper') - 0.1, wt('s1', 'sandpaper') + 0.4), 1.6), kS = back(seg(t, wt('s1', 'screws') - 0.1, wt('s1', 'screws') + 0.4), 1.6);
    person(ctx, g, t, { face: 'happy', look: [-4, 0], armF: ik(g, 'F', 1440, 700), handF: 'flat', armB: { a1: 2.25, a2: -1.45 }, handB: 'grip', prop: { kind: 'hammer', hand: 'B', rot: -0.4 } });
    supplies(ctx, 1440, 700, [kG, kP, kS]);
    const paying = t > tTen - 0.6;
    person(ctx, j, t, { face: 'happy', look: [-4, 0], armF: paying ? ik(j, 'F', 1100, 640) : REST_F, handF: 'grip' });
    bankCard(ctx, 1080, 620, back(seg(t, tTen - 0.6, tTen), 1.4), 0.06, t > tTen + 0.4 ? '$38,950' : '$38,961');
    bill(ctx, 1770, 250, back(seg(t, tTen - 0.2, tTen + 0.4), 1.4) * 0.8, { head: 'DIY KING', color: PAL.coral, lines: [['Supplies', '$10'], ['GST', '$1']], total: '$11', seed: 1260, rot: 0.05 });
    ctx.restore();
  } else if (t < cut3 + 0.45) {
    const tSn = wt('z1', 'snags'), tBuy = wt('z1', 'buys'), tOwn = wt('z1', 'own');
    ctx.save(); camT(ctx, { x: lerp(960, 1000, seg(t, cut2, cut3)), y: 540, z: 1.04 });
    plane(ctx, rect(-80, -80, W + 160, FY + 80), SKY, { grain: 0.25 });
    rays(ctx, 1700, 160, 22, 700, PAL.white, { rot: twos(t) * 0.03, alpha: 0.18 });
    plane(ctx, rect(-80, FY, W + 160, H - FY + 120), PAL.paperDD, { grain: 0.35 });
    ink(ctx, [[-60, FY], [W + 60, FY]], 5, { seed: 9, breaks: 0.35, color: PAL.kraftD });
    sizzleStall(ctx, 760, FY, t);
    const j = { ...JUNE, x: 1240, dir: -1 }, g = { ...GEORGE, x: 1560, dir: -1 }, got = t > tBuy + 0.8;
    person(ctx, g, t, { face: t > tSn - 0.2 ? 'wow' : 'happy', look: [-4, 0], armF: got ? ik(g, 'F', 1470, 600) : REST_F, handF: 'grip', armB: { a1: 2.25, a2: -1.45 }, handB: 'grip', prop: { kind: 'hammer', hand: 'B', rot: -0.4 } });
    if (got) sausage(ctx, 1470, 590, 0.9);
    person(ctx, j, t, { face: 'happy', look: [-4, 0], armF: t > tBuy - 0.4 ? ik(j, 'F', 1130, 640) : REST_F, handF: 'grip' });
    if (t > tBuy - 0.2 && !got) shape(ctx, ellipse(1120, 630, 18, 18, 16), { fill: PAL.mustard, line: 3.4, seed: 1262, grain: 0 });
    if (got) sausage(ctx, 1130, 630, 0.9);
    badge(ctx, 1680, 300, back(seg(t, tSn - 0.2, tSn + 0.4), 1.8), 'SNAGS!', { r: 130, size: 44, dy: 14, seed: 1263, rot: -0.08 });
    tag(ctx, 1230, 210, back(seg(t, tBuy + 0.6, tBuy + 1.2), 1.6), "June's own money", 'not the company card', { w: 380, seed: 1264, rot: -0.04 });
    ctx.restore();
  } else {
    const tGl = wt('d1', 'glue'), tEv = wt('d1', 'everything');
    ctx.save(); camT(ctx, { x: lerp(960, 980, seg(t, cut3, tEnd)), y: 540, z: lerp(1.0, 1.04, seg(t, cut3, tEnd)) });
    room(ctx, t, { stool: false });
    belt(ctx, t, 100, 760, 826, false, 710); belt(ctx, t, 1160, 1840, 826, false, 730);
    machine(ctx, t, false, {});
    for (let i = 0; i < 3; i++) shape(ctx, rrect(150 + (i % 2) * 10, 790 - 34 * (i + 1) + 34, 300, 34, 6), { fill: i % 2 ? PAL.kraftL : PAL.kraft, line: 3.4, seed: 1081 + i, grain: 0.4 });
    shape(ctx, rrect(1240, 640, 300, 26, 8), { fill: PAL.kraftL, line: 4, seed: 1270, grain: 0.3 });
    supplies(ctx, 1390, 640, [1, 1, back(seg(t, tGl - 0.2, tGl + 0.3), 1.6)]);
    const g = { ...GEORGE, x: 1640, dir: -1 }, rub = t > tEv - 0.4, ph = Math.sin(t * 16) * 14;
    person(ctx, g, t, { face: 'happy', look: [-4, 0], armF: rub ? ik(g, 'F', 1590 + ph, 600) : REST_F, armB: rub ? ik(g, 'B', 1600 - ph, 610) : { a1: 2.25, a2: -1.45 }, handF: 'flat', handB: rub ? 'flat' : 'grip', prop: rub ? undefined : { kind: 'hammer', hand: 'B', rot: -0.4 } });
    if (rub) sparkles(ctx, t, 1600, 560, tEv - 0.2, 6, 120);
    ctx.restore();
    cover(ctx, t, tEnd - 1.6);
  }
  blockCut(ctx, t, cut1); blockCut(ctx, t, cut2); blockCut(ctx, t, cut3);
}

// ================================================================ SCENE 8A: George experiments, then makes 50 stools
function crossMark(ctx, x, y, k) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ink(ctx, [[-40, -40], [40, 40]], 12, { seed: 1300, color: PAL.coral, taper: false }); ink(ctx, [[40, -40], [-40, 40]], 12, { seed: 1301, color: PAL.coral, taper: false }); ctx.restore(); }
function binBox(ctx, x, y, fill) {
  shape(ctx, [[x - 100, y - 150], [x + 100, y - 150], [x + 84, y], [x - 84, y]], { fill: PAL.blueD, line: 4.5, seed: 1310, grain: 0.35 });
  if (fill > 0) for (let i = 0; i < Math.round(fill * 7); i++) ink(ctx, [[x - 70 + (i * 37) % 130, y - 150 - 6 - (i % 3) * 8], [x - 30 + (i * 53) % 110, y - 150 - 16 - (i % 2) * 10]], 9, { seed: 1311 + i, color: i % 2 ? PAL.kraft : PAL.kraftL, taper: false });
  text(ctx, 'R&D', x, y - 60, { font: '40px Slab', fill: PAL.white, align: 'center' });
}
function scene08a(ctx, t) {
  const tX = ls('x1'), tEnd = TL.end, cut1 = tX - 0.9;
  if (t < cut1 + 0.45) { titleCard(ctx, t, 'The first stools', 'FINDING THE BEST STOOL', 'JULY'); blockCut(ctx, t, cut1); return; }
  const tWb = wt('x1', 'wobbly'), tTl = wt('x1', 'tall'), tTn = wt('x1', 'tiny'), tTen = wt('x1', 'Ten'), tF = wt('r1', 'finds'), tOne = wt('r1', 'One'), tFif = wt('r1', 'Fifty'), tW = ls('w1');
  const run = t > tX + 0.6 && t < tW - 0.2;
  ctx.save(); camT(ctx, { x: lerp(960, 980, seg(t, cut1, tEnd)), y: lerp(540, 520, seg(t, tW - 0.6, tW + 1)), z: lerp(1.0, 0.96, eio(seg(t, tW - 0.6, tW + 1))) });
  room(ctx, t, { stool: false });
  belt(ctx, t, 100, 760, 826, run, 710); belt(ctx, t, 1160, 1840, 826, run, 730);
  // the pallet: 100 kg, down to 40 kg at the end
  const layers = t > tFif + 1.5 ? 2 : 3;
  for (let i = 0; i < layers; i++) shape(ctx, rrect(150 + (i % 2) * 10, FY - 34 * (i + 1), 260, 34, 6), { fill: i % 2 ? PAL.kraftL : PAL.kraft, line: 3.4, seed: 1081 + i, grain: 0.4 });
  if (run) for (let i = 0; i < 3; i++) { const x = 440 + ((t - tX) * 150 + i * 110) % 320; plank(ctx, x, 824, 750 + i * 4); }
  machine(ctx, t, run, { press: false });
  // the bin of test stools
  const nb = (t > tWb + 1.2) + (t > tTl + 1.2) + (t > tTn + 1.2);
  binBox(ctx, 1300, FY + 4, nb / 3);
  tag(ctx, 1300, 650, back(seg(t, tTen - 0.1, tTen + 0.5), 1.6), '10 kg', 'research', { w: 200, seed: 1320, rot: -0.05 });
  // three test stools, each crossed out and dropped in the bin
  [[tWb, 'w'], [tTl, 't'], [tTn, 's']].forEach(([t0, kind], i) => {
    const u = seg(t, t0 - 0.6, t0), drop = seg(t, t0 + 0.6, t0 + 1.2); if (u <= 0 || drop >= 1) return;
    const x = lerp(1180, 1460, eo(u)) - drop * 160, y = 822 + Math.sin(drop * Math.PI) * -80 + drop * 60;
    ctx.save(); ctx.translate(x, y);
    if (kind === 'w') ctx.rotate(Math.sin(t * 14) * 0.2);
    const sx = kind === 's' ? 0.38 : 0.6, sy = kind === 't' ? 1.25 : kind === 's' ? 0.38 : 0.6;
    ctx.scale(sx, sy); stool(ctx, 0, 0, 1, t, false); ctx.restore();
    crossMark(ctx, 1460, 640, back(seg(t, t0, t0 + 0.3), 2) * (drop > 0 ? 1 - drop : 1));
  });
  // the good one: a green tick
  const kg = seg(t, tF - 0.4, tF + 0.3);
  if (kg > 0 && t < tOne + 0.4) { stool(ctx, lerp(1180, 1460, eo(kg)), 822, 0.7, t, false); tick(ctx, 1600, 560, 1.2, seg(t, tF, tF + 0.5)); }
  // the run: stools ride out, a grid of finished stools fills up, a counter ticks to 50
  const n = t < tFif - 0.6 ? (t > tOne ? 1 : 0) : Math.min(50, 1 + Math.floor(49 * eio(seg(t, tFif - 0.6, tW - 0.4))));
  if (run && t > tOne) for (let i = 0; i < 3; i++) { const u = ((t - tOne) * 0.5 + i / 3) % 1; stool(ctx, lerp(1180, 1820, u), 822, 0.42, t, false); }
  for (let k = 0; k < n; k++) { const c = k % 10, r = Math.floor(k / 10); stool(ctx, 1460 + c * 42 + (r % 2) * 10, 760 - r * 64, 0.3, t, false); }
  if (n > 0) badge(ctx, 1770, 300, 1, String(n), { r: 110, size: 72, dy: 24, seed: 1321 });
  if (n === 50 && t < tW + 1) sparkles(ctx, t, 1770, 300, tW - 0.4, 8, 160);
  // George at the machine; June comes in at the end
  const g = { ...GEORGE, x: 520, dir: 1 }, k = Math.sin(t * 5);
  person(ctx, g, t, { face: t > tWb - 0.2 && t < tF - 0.3 ? 'focus' : 'happy', look: [4, 0], armF: run ? ik(g, 'F', 600 + 30 * (k > 0), 790) : REST_F, armB: { a1: 2.25, a2: -1.45 }, handB: 'grip', prop: { kind: 'hammer', hand: 'B', rot: -0.4 } });
  const jw = eio(seg(t, tW - 0.4, tW + 1.4));
  if (jw > 0) person(ctx, { ...JUNE, x: lerp(-120, 670, jw), dir: 1 }, t, { face: 'happy', look: [4, -2] });
  tag(ctx, 280, 760, back(seg(t, wt('w1', 'forty') - 0.1, wt('w1', 'forty') + 0.5), 1.6), '40 kg left', null, { w: 260, size: 40, seed: 1322, rot: 0.04 });
  ctx.restore();
  cover(ctx, t, tEnd - 1.6);
  blockCut(ctx, t, cut1);
}

// ================================================================ SCENE 9A: interest in and out
function jar(ctx, x, y, fill, label) {   // the deposit jar; fill 0..1 of coins
  shape(ctx, rrect(x - 120, y - 260, 240, 260, 40), { fill: '#E4F1EE', line: 5, seed: 1400, grain: 0.15 });
  shape(ctx, rrect(x - 90, y - 292, 180, 40, 10), { fill: PAL.teal, line: 4.5, seed: 1401, grain: 0.3 });
  const n = Math.round(10 + fill * 8);
  for (let i = 0; i < n; i++) { const r = Math.floor(i / 6), c = i % 6; shape(ctx, ellipse(x - 80 + c * 32 + (r % 2) * 14, y - 26 - r * 22, 26, 12, 18), { fill: PAL.mustard, line: 3, seed: 1410 + i, grain: 0.2 }); }
  shape(ctx, rrect(x - 96, y - 200, 192, 60, 10), { fill: PAL.white, line: 3.5, seed: 1402, grain: 0.1 });
  text(ctx, 'DEPOSIT', x, y - 158, { font: '34px Slab', fill: PAL.tealDD, align: 'center', maxW: 170 });
  if (label) text(ctx, label, x, y - 320, { font: '600 50px Jost', fill: PAL.ink, align: 'center', maxW: 300 });
}
function coin(ctx, x, y) { shape(ctx, ellipse(x, y, 26, 26, 20), { fill: PAL.mustard, line: 3.5, seed: 1420, grain: 0.2 }); text(ctx, '$', x, y + 10, { font: '30px Slab', fill: PAL.mustardD, align: 'center' }); }
function scales(ctx, x, y, tilt, kIn, kOut) {   // a balance: green pan (left) heavier
  shape(ctx, rect(x - 12, y, 24, 330), { fill: PAL.brown, line: 4, seed: 1430, grain: 0.3 });
  shape(ctx, rrect(x - 110, y + 320, 220, 30, 10), { fill: PAL.brown, line: 4, seed: 1431, grain: 0.3 });
  const L = 250, ax = x - Math.cos(tilt) * L, ay = y + Math.sin(tilt) * L, bx = x + Math.cos(tilt) * L, by = y - Math.sin(tilt) * L;
  ink(ctx, [[ax, ay], [bx, by]], 12, { seed: 1432, taper: false, color: PAL.ink });
  shape(ctx, ellipse(x, y, 20, 20, 16), { fill: PAL.mustard, line: 3.5, seed: 1433 });
  [[ax, ay, GREEN, '$200', 'IN', kIn, 1440], [bx, by, PAL.coral, '$28', 'OUT', kOut, 1450]].forEach(([px, py, col, a, b, k, sd]) => {
    ink(ctx, [[px, py], [px - 90, py + 150]], 3, { seed: sd, taper: false }); ink(ctx, [[px, py], [px + 90, py + 150]], 3, { seed: sd + 1, taper: false });
    shape(ctx, [[px - 120, py + 150], [px + 120, py + 150], [px + 80, py + 190], [px - 80, py + 190]], { fill: col, line: 4.5, seed: sd + 2, grain: 0.3 });
    if (k > 0) { ctx.save(); ctx.translate(px, py + 100); ctx.scale(k, k); text(ctx, a, 0, 0, { font: '64px Slab', fill: PAL.ink, align: 'center' }); text(ctx, b, 0, 40, { font: '600 30px Jost', fill: col === GREEN ? GREEND : PAL.coralD, align: 'center', track: 4 }); ctx.restore(); }
  });
}
function scene09a(ctx, t) {
  const tG = ls('g1'), tR = ls('r1'), tW = ls('w1'), tEnd = TL.end, cut1 = tG - 0.9;
  if (t < cut1 + 0.45) { titleCard(ctx, t, 'Money that makes money', 'INTEREST IN AND OUT', 'JULY'); blockCut(ctx, t, cut1); return; }
  const tGood = wt('g1', 'Good'), tFour = wt('g1', 'four'), tTwo = wt('g1', 'two'), tAdds = wt('g1', 'adds');
  const tPay = wt('r1', 'pays'), tTw = wt('r1', 'twenty'), tIt = wt('r1', 'itself'), tIO = wt('r1', 'interest', 1);
  const tGst = wt('w1', 'GST');
  ctx.save(); camT(ctx, { x: lerp(960, 980, seg(t, cut1, tEnd)), y: 540, z: lerp(1.0, 1.03, seg(t, cut1, tEnd)) });
  room(ctx, t, { stool: false });
  table(ctx, 720, 1300, 700);
  const j = { ...JUNE, x: 470, dir: 1 };
  // the two envelopes drop onto the table, then open one by one
  const e1 = eo(seg(t, cut1 + 0.5, cut1 + 1.0)), e2 = eo(seg(t, cut1 + 0.8, cut1 + 1.3));
  const scaleIn = seg(t, tW - 0.3, tW + 0.6);
  const openG = seg(t, tGood - 0.2, tGood + 0.4), openR = seg(t, tR - 0.2, tR + 0.4);
  if (openG < 1) envelope(ctx, 880, lerp(-200, 664, e1), 0.75, -0.06, { fill: '#CDEBD1' });
  if (openR < 1) envelope(ctx, 1150, lerp(-200, 664, e2), 0.75, 0.05, { fill: '#F6CFC4' });
  if (scaleIn <= 0) {
    // the green letter: interest earned
    const gx = lerp(lerp(880, 960, openG), 1240, eio(seg(t, tR - 0.4, tR + 0.4))), gy = lerp(lerp(664, 450, openG), 360, eio(seg(t, tR - 0.4, tR + 0.4))), gk = lerp(lerp(0.3, 0.85, eo(openG)), 0.55, eio(seg(t, tR - 0.4, tR + 0.4)));
    if (openG > 0) bill(ctx, gx, gy, gk, { head: 'INTEREST EARNED', color: GREEN, lines: [['Deposit', '$60,000'], ['Rate', t > tFour - 0.2 ? '4% a year' : '']], total: t > tTwo - 0.2 ? '$200' : '', totalLabel: 'Interest', totalCol: GREEND, seed: 1460, rot: -0.04 });
    // the red letter: loan interest
    if (openR > 0) bill(ctx, lerp(1150, 960, openR), lerp(664, 450, openR), lerp(0.3, 0.85, eo(openR)), { head: 'LOAN INTEREST', color: PAL.coral, lines: [['Loan', '$11,000'], ['Rate', '3% a year']], total: t > tTw - 0.2 ? '$28' : '', totalLabel: 'Interest', seed: 1470, rot: 0.04 });
  }
  // the deposit jar on the right: coins drop in on "adds"
  const dep = t > tAdds + 0.3 ? '$60,200' : '$60,000';
  jar(ctx, 1600, FY - 4, seg(t, tAdds - 0.4, tAdds + 0.5), dep);
  if (scaleIn <= 0) for (let i = 0; i < 5; i++) { const u = seg(t, tTwo + 0.2 + i * 0.18, tTwo + 0.9 + i * 0.18); if (u > 0 && u < 1) coin(ctx, lerp(1080, 1590 + (i - 2) * 30, u), lerp(470, 700, u) - Math.sin(u * Math.PI) * 180); }
  badge(ctx, 1600, 330, back(seg(t, tAdds + 0.2, tAdds + 0.8), 1.6) * (scaleIn > 0 ? 0 : 1), '+$200', { r: 100, size: 54, dy: 18, seed: 1480, fill: '#CDEBD1' });
  // June pays the loan interest by card
  const paying = t > tPay - 0.6 && t < tW;
  person(ctx, j, t, { face: t > tR && t < tPay ? 'neutral' : 'happy', look: [4, 0], armF: paying ? ik(j, 'F', 580, 640) : REST_F, handF: 'grip' });
  if (scaleIn <= 0) {
    bankCard(ctx, 600, 620, back(seg(t, tPay - 0.6, tPay), 1.4), -0.06, t > tTw + 0.4 ? '$38,922' : '$38,950');
    badge(ctx, 720, 250, back(seg(t, tTw - 0.1, tTw + 0.5), 1.6), '$28', { r: 118, size: 54, dy: 6, sub: '$27.50 rounded', seed: 1482, fill: '#F6CFC4' });
    tag(ctx, 1240, 620, back(seg(t, tIt - 0.1, tIt + 0.5), 1.6), 'Loan stays', '$11,000', { w: 260, seed: 1484, rot: 0.05 });
    tag(ctx, 1240, 760, back(seg(t, tIO - 0.1, tIO + 0.5), 1.6), 'interest only', null, { w: 260, size: 34, seed: 1486, rot: -0.04 });
  }
  // the balance: two hundred in, twenty eight out
  if (scaleIn > 0) {
    ctx.save(); ctx.translate(1080, 360); ctx.scale(back(scaleIn, 1.4), back(scaleIn, 1.4)); ctx.translate(-1080, -360);
    scales(ctx, 1080, 360, -0.16 * eio(seg(t, tW + 0.6, tW + 1.6)), back(seg(t, tW + 0.2, tW + 0.7), 1.6), back(seg(t, wt('w1', 'twenty') - 0.1, wt('w1', 'twenty') + 0.4), 1.6));
    ctx.restore();
    tag(ctx, 1080, 160, back(seg(t, tGst - 0.2, tGst + 0.4), 1.6), 'no GST on interest', null, { w: 420, size: 40, seed: 1490, rot: -0.03 });
  }
  ctx.restore();
  cover(ctx, t, tEnd - 1.6);
  blockCut(ctx, t, cut1);
}

// ================================================================ SCENE 10A: depreciation
function monthTiles(ctx, t, x0, y0, used, k) {   // 60 tiles, 12 a row; used = 0..1 of the first tile gone
  if (k <= 0) return;
  text(ctx, '5 years = 60 months', x0 + 296, y0 - 26, { font: '40px Slab', fill: PAL.ink, align: 'center', maxW: 590 });
  for (let i = 0; i < 60; i++) {
    const ki = clamp(k * 60 - i * 0.6); if (ki <= 0) continue;
    const c = i % 12, r = Math.floor(i / 12), x = x0 + c * 50, y = y0 + r * 50, sz = 42 * eo(ki);
    const gone = i === 0 ? used : 0;
    shape(ctx, rrect(x + 21 - sz / 2, y + 21 - sz / 2, sz, sz, 8), { fill: gone > 0.5 ? PAL.paperDD : PAL.blueL, line: 3, seed: 1500 + i, grain: 0.2, alpha: 1 - gone * 0.6 });
    if (gone > 0) ink(ctx, [[x + 4, y + 38], [x + 4 + 34 * gone, y + 4 + 34 * (1 - gone)]], 5, { seed: 1570, color: PAL.coral, taper: false });
  }
}
function explainCard(ctx, t, k, tArrow) {
  if (k <= 0) return; ctx.save(); ctx.translate(960, 470); ctx.scale(k, k);
  shape(ctx, rrect(-620, -280, 1240, 560, 36), { fill: PAL.white, line: 6, seed: 1580, grain: 0.2 });
  shape(ctx, rrect(-596, -256, 1192, 130, 26), { fill: PAL.blue, line: 0, seed: 1581, grain: 0.3 });
  text(ctx, 'DEPRECIATION', 0, -164, { font: '96px Slab', fill: PAL.white, align: 'center', maxW: 1100 });
  text(ctx, 'the value an asset loses over time', 0, -50, { font: '600 46px Jost', fill: PAL.ink, align: 'center', maxW: 1100 });
  shape(ctx, rrect(-520, 40, 360, 150, 22), { fill: PAL.blueL, line: 4.5, seed: 1582, grain: 0.3 });
  text(ctx, 'MACHINE', -340, 110, { font: '52px Slab', fill: PAL.ink, align: 'center' }); text(ctx, 'an asset', -340, 158, { font: '600 30px Jost', fill: PAL.ink, align: 'center' });
  shape(ctx, rrect(160, 40, 360, 150, 22), { fill: PAL.coralL ?? '#F6CFC4', line: 4.5, seed: 1583, grain: 0.3 });
  text(ctx, 'EXPENSES', 340, 110, { font: '52px Slab', fill: PAL.ink, align: 'center' }); text(ctx, 'used up', 340, 158, { font: '600 30px Jost', fill: PAL.coralD, align: 'center' });
  const ua = seg(t, tArrow - 0.3, tArrow + 0.6);
  if (ua > 0) arrow(ctx, [-140, 110], [140, 110], { u: eo(ua), bend: -0.25, seed: 1584 });
  if (ua > 0.6) { const u = ((t - tArrow) * 0.6) % 1; coin(ctx, lerp(-150, 150, u), 110 - Math.sin(u * Math.PI) * 90); }
  ctx.restore();
}
function barChart(ctx, x, y, title, sub, vals, k, col, seed) {   // x,y = bottom-left of the plot
  text(ctx, title, x + 280, y - 420, { font: '64px Slab', fill: PAL.ink, align: 'center', maxW: 560 });
  text(ctx, sub, x + 280, y - 370, { font: '600 32px Jost', fill: PAL.coralD, align: 'center', maxW: 560 });
  ink(ctx, [[x - 10, y], [x + 570, y]], 5, { seed, taper: false });
  vals.forEach((v, i) => {
    const kb = clamp(k * 5 - i * 0.7); if (kb <= 0) return;
    const h = v / 4000 * 280 * eo(kb), bx = x + 20 + i * 110;
    shape(ctx, rect(bx, y - h, 84, h), { fill: col, line: 4, seed: seed + 1 + i, grain: 0.3 });
    text(ctx, v.toLocaleString('en-US'), bx + 42, y - h - 14, { font: '600 28px Jost', fill: PAL.ink, align: 'center' });
    text(ctx, 'yr ' + (i + 1), bx + 42, y + 40, { font: '600 28px Jost', fill: PAL.ink, align: 'center' });
  });
}
function scene10a(ctx, t) {
  const tM = ls('m1'), tK = ls('k1'), tS = ls('s1'), tEnd = TL.end;
  const cut1 = tM - 0.9, cut2 = tK - 0.9, cut3 = tS - 0.9;
  if (t < cut1 + 0.45) titleCard(ctx, t, 'Nothing lasts forever', 'DEPRECIATION', 'JULY');
  else if (t < cut2 + 0.45 || t >= cut3 + 0.45) {
    const late = t >= cut3 + 0.45;
    const tSix = wt('m1', 'sixty'), tLose = wt('m1', 'loses'), tDep = wt('d1', 'depreciation'), tBit = wt('d1', 'Bit');
    ctx.save(); camT(ctx, { x: 960, y: 540, z: late ? lerp(1.0, 1.03, seg(t, cut3, tEnd)) : lerp(1.0, 1.03, seg(t, cut1, cut2)) });
    room(ctx, t, { stool: false });
    belt(ctx, t, 100, 760, 826, true, 710); belt(ctx, t, 1160, 1840, 826, true, 730);
    machine(ctx, t, true, {});
    const used = late ? eio(seg(t, tS - 0.2, tS + 0.8)) : seg(t, tLose, tLose + 1.2) * 0.25;
    monthTiles(ctx, t, 1270, 400, used, late ? 1 : seg(t, tSix - 0.6, tSix + 0.6));
    if (!late) {
      const g = { ...GEORGE, x: 560, dir: 1 }, pat = t > tM + 0.3 && t < tM + 2.6;
      person(ctx, g, t, { face: 'happy', look: [4, 0], armF: pat ? ik(g, 'F', 760, 540 + 14 * Math.sin(t * 9)) : REST_F, armB: { a1: 2.25, a2: -1.45 }, handB: 'grip', prop: { kind: 'hammer', hand: 'B', rot: -0.4 } });
      const kc = seg(t, tDep - 0.7, tDep - 0.1);
      if (kc > 0) { ctx.fillStyle = `rgba(20,24,44,${0.4 * kc})`; ctx.fillRect(-100, -100, W + 200, H + 200); }
      explainCard(ctx, t, back(kc, 1.4), tBit);
    } else {
      const tOne = wt('s1', 'one'), tNine = wt('s1', 'nine'), tMon = wt('s1', 'money');
      const j = { ...JUNE, x: 380, dir: 1 };
      person(ctx, j, t, { face: 'happy', look: [4, 0], armF: t > tMon - 0.6 ? ik(j, 'F', 490, 640) : REST_F, handF: 'grip' });
      bankCard(ctx, 510, 620, back(seg(t, tMon - 0.6, tMon), 1.4), -0.06, '$38,922');
      tag(ctx, 400, 230, back(seg(t, tMon, tMon + 0.5), 1.6), 'no cash moves', null, { w: 300, size: 38, seed: 1590, rot: -0.04 });
      badge(ctx, 1700, 760, back(seg(t, tOne - 0.1, tOne + 0.5), 1.6), '$167', { r: 110, size: 60, dy: 6, sub: 'a month', seed: 1591 });
      tag(ctx, 1220, 250, back(seg(t, tS + 0.2, tS + 0.8), 1.6), t > tNine + 0.3 ? '$9,833' : '$10,000', 'on the books', { w: 240, seed: 1592, rot: 0.06 });
    }
    ctx.restore();
    if (late) cover(ctx, t, tEnd - 1.6);
  } else {
    // the two methods
    const tSt = wt('k1', 'Straight'), tUse = wt('k1', 'use'), tAc = wt('k1', 'Accelerated');
    plane(ctx, rect(-80, -80, W + 160, H + 160), PAL.mustardL, { grain: 0.25 });
    rays(ctx, W / 2, H / 2, 28, 1300, PAL.mustard, { rot: twos(t) * 0.03, alpha: 0.25 });
    text(ctx, 'Two ways to depreciate', W / 2, 140, { font: '72px Slab', fill: PAL.ink, align: 'center' });
    barChart(ctx, 200, 800, 'Straight line', 'the same every year', [2000, 2000, 2000, 2000, 2000], seg(t, tSt - 0.2, tSt + 1.4), PAL.blueL, 1600);
    barChart(ctx, 1140, 800, 'Accelerated', 'more at the start', [4000, 2400, 1440, 1080, 1080], seg(t, tAc - 0.2, tAc + 1.4), PAL.coral, 1610);
    const ku = back(seg(t, tUse - 0.1, tUse + 0.5), 1.6);
    if (ku > 0) { tick(ctx, 760, 330, 1.1, seg(t, tUse, tUse + 0.5)); tag(ctx, 470, 236, ku, 'what we use', '$167 a month', { w: 320, seed: 1620, rot: -0.04 }); }
  }
  blockCut(ctx, t, cut1); blockCut(ctx, t, cut2); blockCut(ctx, t, cut3);
}

// ================================================================ SCENE 11A: the general ledger and the cash tracker
const ACCTS = ['Transaction', 'Deposit', 'GST rec.', 'Raw mat.', 'Fin. goods', 'Machinery', 'Acc. depr.', 'Bank loan', 'Super pay.', 'Share cap.', 'Int. income', 'Wages', 'Super', 'Training', 'Rent', 'Power', 'Supplies', 'R&D', 'Int. exp.', 'Depr.'];
const fmt = n => '$' + Math.round(n).toLocaleString('en-US');
function scroll(ctx, x, y, k) {   // the journal: a paper scroll hanging over the table edge
  shape(ctx, rect(x - 130, y, 260, 230 * k + 20), { fill: PAL.white, line: 4.5, seed: 1700, grain: 0.2 });
  for (let i = 0; i < Math.floor(k * 9); i++) { ink(ctx, [[x - 104, y + 30 + i * 24], [x - 20 + (i * 37) % 60, y + 30 + i * 24]], 3, { seed: 1701 + i, color: PAL.ink, taper: false }); ink(ctx, [[x + 60, y + 30 + i * 24], [x + 104, y + 30 + i * 24]], 3, { seed: 1720 + i, color: PAL.coralD, taper: false }); }
  shape(ctx, rrect(x - 150, y - 26, 300, 40, 18), { fill: PAL.kraftL, line: 4.5, seed: 1740, grain: 0.3 });
  text(ctx, 'JOURNAL', x, y - 40, { font: '36px Slab', fill: PAL.ink, align: 'center' });
}
function cabinet(ctx, x, y, lit) {   // 20 drawers, 4 x 5; x,y = top-left
  shape(ctx, rrect(x - 16, y - 16, 4 * 152 + 28, 5 * 86 + 28, 14), { fill: PAL.brown, line: 5, seed: 1750, grain: 0.35 });
  ACCTS.forEach((a, i) => {
    const c = i % 4, r = Math.floor(i / 4), dx = x + c * 152, dy = y + r * 86, on = lit[i] > 0;
    shape(ctx, rrect(dx, dy, 142, 76, 8), { fill: on ? PAL.mustardL : PAL.kraftL, line: 3.4, seed: 1751 + i, grain: 0.25 });
    shape(ctx, rrect(dx + 24, dy + 12, 94, 28, 5), { fill: PAL.white, line: 2.4, seed: 1780 + i, grain: 0.1 });
    text(ctx, a, dx + 71, dy + 33, { font: '600 18px Jost', fill: PAL.ink, align: 'center', maxW: 88 });
    shape(ctx, rrect(dx + 51, dy + 52, 40, 12, 6), { fill: PAL.brown, line: 2.4, seed: 1810 + i, grain: 0 });
  });
}
function cashTracker(ctx, x, y, k, tr, dep, flash) {
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  shape(ctx, rrect(-250, -120, 500, 240, 22), { fill: PAL.white, line: 5, seed: 1830, grain: 0.2 });
  shape(ctx, rrect(-234, -104, 468, 54, 14), { fill: GREEN, line: 0, seed: 1831, grain: 0.3 });
  text(ctx, 'CASH TRACKER', 0, -66, { font: '600 30px Jost', fill: PAL.white, align: 'center', track: 4 });
  text(ctx, fmt(tr + dep), 0, 16, { font: '72px Slab', fill: PAL.ink, align: 'center' });
  const tot = 100200, w = 440, wt1 = w * tr / tot, wt2 = w * dep / tot;
  shape(ctx, rect(-220, 46, wt1, 34), { fill: PAL.blueL, line: 3, seed: 1832, grain: 0.2 });
  shape(ctx, rect(-220 + wt1, 46, wt2, 34), { fill: '#CDEBD1', line: 3, seed: 1833, grain: 0.2 });
  text(ctx, 'transaction', -220 + wt1 / 2, 72, { font: '600 20px Jost', fill: PAL.ink, align: 'center' });
  text(ctx, 'deposit', -220 + wt1 + wt2 / 2, 72, { font: '600 20px Jost', fill: PAL.ink, align: 'center' });
  if (flash) { shape(ctx, ellipse(-340, 0, 74, 52, 24), { fill: PAL.white, line: 4, seed: 1834, grain: 0.1 }); text(ctx, flash[0], -340, 16, { font: '46px Slab', fill: flash[1], align: 'center', maxW: 130 }); }
  ctx.restore();
}
function docCard(ctx, x, y, k, label, seed, ok) {   // a small supporting document with a tick
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate((seed % 3 - 1) * 0.04); ctx.scale(k, k);
  shape(ctx, rect(-62, -80, 124, 160), { fill: PAL.white, line: 4, seed, grain: 0.2, breaks: 0.1 });
  for (let i = 0; i < 4; i++) ink(ctx, [[-44, -30 + i * 22], [44 - (i % 2) * 30, -30 + i * 22]], 3, { seed: seed + 1 + i, taper: false, color: PAL.blueL });
  text(ctx, label, 0, -50, { font: '600 19px Jost', fill: PAL.ink, align: 'center', maxW: 112 });
  if (ok > 0) tick(ctx, 30, 56, 0.55, ok);
  ctx.restore();
}
function invoiceDoc(ctx, x, y, k, hl) {   // the machine's tax invoice, local 560 x 720
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(-0.03); ctx.scale(k, k);
  shape(ctx, rect(-280, -360, 560, 720), { fill: PAL.white, line: 5, seed: 1900, grain: 0.2, breaks: 0.08 });
  shape(ctx, rect(-280, -360, 560, 100), { fill: PAL.plum, line: 0, seed: 1901, grain: 0.3 });
  text(ctx, 'TAX INVOICE', 0, -292, { font: '58px Slab', fill: PAL.white, align: 'center' });
  text(ctx, 'From: Machine Shop', -240, -206, { font: '600 30px Jost', fill: PAL.ink });
  text(ctx, 'To: Amazing Stools Ltd', -240, -164, { font: '600 30px Jost', fill: PAL.ink });
  text(ctx, 'Date: 3 July', -240, -122, { font: '600 30px Jost', fill: PAL.inkSoft });
  ink(ctx, [[-240, -90], [240, -90]], 3, { seed: 1902, taper: false });
  text(ctx, 'Universal Stool Maker', -240, -36, { font: '600 30px Jost', fill: PAL.ink, maxW: 300 }); text(ctx, '$10,000', 240, -36, { font: '600 32px Jost', fill: PAL.ink, align: 'right' });
  text(ctx, 'GST 10%', -240, 14, { font: '600 30px Jost', fill: PAL.ink }); text(ctx, '$1,000', 240, 14, { font: '600 32px Jost', fill: PAL.ink, align: 'right' });
  ink(ctx, [[-240, 44], [240, 44]], 3, { seed: 1903, taper: false });
  text(ctx, 'Total', -240, 98, { font: '44px Slab', fill: PAL.ink }); text(ctx, '$11,000', 240, 98, { font: '44px Slab', fill: PAL.coralD, align: 'right' });
  text(ctx, 'Paid by: Bank of Promises (loan)', 0, 180, { font: '600 26px Jost', fill: PAL.tealDD, align: 'center', maxW: 480 });
  shape(ctx, rrect(-110, 230, 220, 70, 12), { line: 5, seed: 1904, grain: 0, lineColor: GREEND });
  text(ctx, 'PAID', 0, 280, { font: '46px Slab', fill: GREEND, align: 'center' });
  if (hl > 0) shape(ctx, ellipse(105, 2, 175 * hl, 32, 40), { line: 6, seed: 1905, grain: 0, lineColor: PAL.mustardD });
  ctx.restore();
}
function loanDoc(ctx, x, y, k, hl, sign) {   // the loan agreement, local 560 x 720
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(0.03); ctx.scale(k, k);
  shape(ctx, rect(-280, -360, 560, 720), { fill: PAL.white, line: 5, seed: 1910, grain: 0.2, breaks: 0.08 });
  shape(ctx, rect(-280, -360, 560, 100), { fill: PAL.teal, line: 0, seed: 1911, grain: 0.3 });
  text(ctx, 'LOAN AGREEMENT', 0, -292, { font: '50px Slab', fill: PAL.white, align: 'center', maxW: 520 });
  text(ctx, 'Bank of Promises', -240, -206, { font: '600 30px Jost', fill: PAL.ink });
  text(ctx, 'Borrower: Amazing Stools Ltd', -240, -164, { font: '600 30px Jost', fill: PAL.ink, maxW: 480 });
  ink(ctx, [[-240, -132], [240, -132]], 3, { seed: 1912, taper: false });
  [['Amount', '$11,000'], ['Rate', '3% a year'], ['Repay', 'interest only'], ['Paid to', 'Machine Shop']].forEach(([a, b], i) => {
    text(ctx, a, -240, -78 + i * 52, { font: '600 30px Jost', fill: PAL.inkSoft }); text(ctx, b, 240, -78 + i * 52, { font: '600 32px Jost', fill: PAL.ink, align: 'right' });
  });
  if (hl > 0) shape(ctx, rrect(-250, -4, 500 * hl, 44, 14), { line: 6, seed: 1913, grain: 0, lineColor: PAL.mustardD });
  ink(ctx, [[-240, 250], [-30, 250]], 3, { seed: 1914, taper: false }); ink(ctx, [[30, 250], [240, 250]], 3, { seed: 1915, taper: false });
  text(ctx, 'June', -135, 284, { font: '600 24px Jost', fill: PAL.inkSoft, align: 'center' }); text(ctx, 'the bank', 135, 284, { font: '600 24px Jost', fill: PAL.inkSoft, align: 'center' });
  if (sign > 0) { ink(ctx, subpath([[-220, 236], [-196, 204], [-180, 240], [-158, 208], [-140, 238], [-116, 212], [-90, 232], [-50, 218]], clamp(sign)), 4.5, { seed: 1916, color: PAL.blueD }); ink(ctx, subpath([[50, 232], [80, 206], [110, 238], [150, 210], [200, 230], [230, 220]], clamp(sign)), 4.5, { seed: 1917, color: PAL.blueD }); }
  ctx.restore();
}
function folder(ctx, x, y, k, label) {
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  shape(ctx, [[-200, -120], [-90, -120], [-70, -96], [200, -96], [200, 120], [-200, 120]], { fill: PAL.kraft, line: 5, seed: 1920, grain: 0.35 });
  shape(ctx, rect(-200, -70, 400, 190), { fill: PAL.kraftL, line: 5, seed: 1921, grain: 0.35 });
  shape(ctx, rrect(-170, -20, 340, 90, 10), { fill: PAL.white, line: 3.4, seed: 1922, grain: 0.1 });
  text(ctx, label, 0, 38, { font: '600 28px Jost', fill: PAL.ink, align: 'center', maxW: 320, track: 2 });
  ctx.restore();
}
function scene11a(ctx, t) {
  const tG = ls('g1'), tI = ls('i1'), tM = ls('m1'), tEnd = TL.end;
  const cut1 = tG - 0.9, cut2 = tI - 0.9, cut3 = tM - 0.9;
  if (t < cut1 + 0.45) titleCard(ctx, t, 'Month-end review', 'JUNE CHECKS HER BOOKS', 'JULY');
  else if (t >= cut2 + 0.45 && t < cut3 + 0.45) {
    // close-up: the machine invoice and the loan agreement, then into the folder
    const tTax = wt('i1', 'tax'), tGst = wt('i1', 'GST'), tLoan = wt('i1', 'loan'), tOnly = wt('i1', 'only'), tFile = wt('i1', 'files');
    plane(ctx, rect(-80, -80, W + 160, H + 160), PAL.mustardL, { grain: 0.25 });
    rays(ctx, W / 2, H / 2, 28, 1300, PAL.mustard, { rot: twos(t) * 0.03, alpha: 0.25 });
    text(ctx, 'Two papers that matter most', W / 2, 120, { font: '64px Slab', fill: PAL.ink, align: 'center', alpha: 1 - seg(t, tFile - 0.4, tFile) });
    const into = eio(seg(t, tFile, tFile + 1.0));
    const kIv = back(seg(t, tTax - 0.4, tTax + 0.3), 1.3) * lerp(0.95, 0.2, into), kLn = back(seg(t, tLoan - 0.4, tLoan + 0.3), 1.3) * lerp(0.95, 0.2, into);
    invoiceDoc(ctx, lerp(560, 960, into), lerp(500, 860, into), kIv, seg(t, tGst - 0.4, tGst + 0.2));
    loanDoc(ctx, lerp(1360, 960, into), lerp(500, 860, into), kLn, seg(t, tOnly - 1.6, tOnly), seg(t, tLoan + 0.2, tLoan + 1.4));
    folder(ctx, 960, 900, back(seg(t, tFile - 0.6, tFile), 1.4), 'SUPPORTING DOCUMENTS');
  } else {
    const late = t >= cut3 + 0.45;
    const tCab = cut1 + 0.6, tTw = wt('g1', 'Twenty');
    ctx.save(); camT(ctx, { x: 960, y: 540, z: lerp(1.0, 1.03, seg(t, late ? cut3 : cut1, late ? tEnd : cut2)) });
    room(ctx, t, { stool: false });
    table(ctx, 360, 900, 700);
    const j = { ...JUNE, x: 240, dir: 1 };
    person(ctx, j, t, { face: 'happy', look: [4, 0], armF: late ? REST_F : ik(j, 'F', 470, 690), handF: 'grip' });
    // a mug on the table
    shape(ctx, rrect(800, 640, 54, 60, 10), { fill: PAL.coral, line: 4, seed: 1930, grain: 0.3 }); ink(ctx, [[854, 656], [872, 664], [870, 684], [854, 688]], 4, { seed: 1931, taper: false });
    const cx = late ? 1180 : lerp(2100, 1180, eo(seg(t, tCab, tCab + 0.9)));
    const lit = ACCTS.map((_, i) => late ? 1 : seg(t, tTw - 0.6 + i * 0.1, tTw - 0.5 + i * 0.1));
    shape(ctx, rect(cx + 20, 870, 30, 30), { fill: PAL.brown, line: 3, seed: 1840 }); shape(ctx, rect(cx + 560, 870, 30, 30), { fill: PAL.brown, line: 3, seed: 1841 });
    cabinet(ctx, cx, 420, lit);
    if (!late) {
      tag(ctx, 1490, 320, back(seg(t, wt('g1', 'general') - 0.2, wt('g1', 'general') + 0.4), 1.6), 'General ledger', '20 accounts', { w: 340, seed: 1860, rot: 0.03 });
      // the supporting documents, each ticked as June checks it
      const D = [['PAYSLIP', 'Payslips'], ['INVOICE', 'invoices'], ['RECEIPT', 'receipts'], ['BANK STATEMENT', 'bank'], ['WORKING PAPER', 'working']];
      D.forEach(([lab, w], i) => { const tw = wt('d1', w); docCard(ctx, 440 + i * 140, 470, back(seg(t, tw - 0.5, tw), 1.4), lab, 1940 + i * 7, seg(t, tw + 0.1, tw + 0.5)); });
      tag(ctx, 720, 262, back(seg(t, wt('d1', 'paper') - 0.2, wt('d1', 'paper') + 0.4), 1.6), 'a paper behind every entry', null, { w: 520, size: 38, seed: 1980, rot: -0.03 });
    } else {
      folder(ctx, 620, 650, 0.62, 'SUPPORTING DOCS');
      const outs = [['Wages', 500, 11], ['training', 165, 13], ['wood', 110, 3], ['power', 44, 15], ['rent', 220, 14], ['supplies', 11, 16], ['loan', 28, 18]].map(([w, v, d]) => [wt('m1', w), v, d]);
      const tTr = ls('m1'), tIn = wt('m1', 'two'), tEndW = wt('m1', 'ninety');
      let tr = 40000, dep = 60000, flash = null, hi = -1;
      outs.forEach(([tw, v, d]) => { if (t > tw) { tr -= v; flash = ['-' + v, PAL.coralD]; hi = d; } });
      if (t > tIn) { dep += 200; flash = ['+200', GREEND]; hi = 1; }
      if (t > tEndW - 0.4) flash = null;
      cashTracker(ctx, 1490, 250, back(seg(t, tTr - 0.2, tTr + 0.4), 1.4), tr, dep, flash);
      if (hi >= 0 && t < tEndW) { const c = hi % 4, r = Math.floor(hi / 4); shape(ctx, rrect(cx + c * 152 - 6, 420 + r * 86 - 6, 154, 88, 10), { line: 6, seed: 1870, grain: 0, lineColor: PAL.coral }); }
      if (t > tEndW) sparkles(ctx, t, 1490, 250, tEndW, 8, 200);
    }
    ctx.restore();
    if (late) cover(ctx, t, tEnd - 1.6);
  }
  blockCut(ctx, t, cut1); blockCut(ctx, t, cut2); blockCut(ctx, t, cut3);
}

// ================================================================ SCENE 12A: the trial balance on a scale
const DR = [0, 1, 2, 3, 4, 5, 11, 12, 13, 14, 15, 16, 17, 18, 19], CRS = [6, 7, 8, 9, 10];
function tbScale(ctx, x, y, tilt, nL, nR, label) {   // beam pivot at (x, y); cards stack in the pans
  shape(ctx, rect(x - 14, y, 28, FY - y - 30), { fill: PAL.brown, line: 4, seed: 2000, grain: 0.3 });
  shape(ctx, rrect(x - 130, FY - 40, 260, 40, 12), { fill: PAL.brown, line: 4, seed: 2001, grain: 0.3 });
  const L = 280, ax = x - Math.cos(tilt) * L, ay = y + Math.sin(tilt) * L, bx = x + Math.cos(tilt) * L, by = y - Math.sin(tilt) * L;
  ink(ctx, [[ax, ay], [bx, by]], 13, { seed: 2002, taper: false });
  shape(ctx, ellipse(x, y, 22, 22, 16), { fill: PAL.mustard, line: 3.5, seed: 2003 });
  [[ax, ay, nL, 'DEBITS', PAL.blueL, 2010], [bx, by, nR, 'CREDITS', '#F6CFC4', 2030]].forEach(([px, py, n, lab, col, sd]) => {
    ink(ctx, [[px, py], [px - 110, py + 170]], 3, { seed: sd, taper: false }); ink(ctx, [[px, py], [px + 110, py + 170]], 3, { seed: sd + 1, taper: false });
    for (let i = 0; i < n; i++) shape(ctx, rect(px - 70 + (i % 3) * 6, py + 160 - 10 - i * 7, 140, 22), { fill: PAL.white, line: 2.4, seed: sd + 2 + i, grain: 0.1 });
    shape(ctx, [[px - 140, py + 170], [px + 140, py + 170], [px + 100, py + 212], [px - 100, py + 212]], { fill: col, line: 4.5, seed: sd + 19, grain: 0.3 });
    text(ctx, lab, px, py + 200, { font: '600 24px Jost', fill: PAL.ink, align: 'center', track: 3 });
    if (label > 0) { ctx.save(); ctx.translate(px, py + 280); ctx.scale(label, label); shape(ctx, rrect(-130, -40, 260, 72, 14), { fill: PAL.white, line: 4, seed: sd + 18, grain: 0.1 }); text(ctx, '$111,427', 0, 12, { font: '46px Slab', fill: PAL.ink, align: 'center' }); ctx.restore(); }
  });
}
function scene12a(ctx, t) {
  const tS = ls('s1'), tB = ls('b1'), tEnd = TL.end, cut1 = tS - 0.9;
  if (t < cut1 + 0.45) { titleCard(ctx, t, 'Does it balance?', 'THE TRIAL BALANCE', 'JULY'); blockCut(ctx, t, cut1); return; }
  const tJ = wt('s1', 'June'), tW = wt('b1', 'wobbles'), tSet = wt('b1', 'settles'), tOne = wt('b1', 'One'), tBal = wt('b1', 'balance');
  ctx.save(); camT(ctx, { x: 960, y: 540, z: lerp(1.0, 1.03, seg(t, cut1, tEnd)) });
  room(ctx, t, { stool: false });
  const j = { ...JUNE, x: 170, dir: 1 };
  person(ctx, j, t, { face: 'happy', look: [4, -2], armF: t > tJ - 0.3 && t < tW ? ik(j, 'F', 260, 560) : REST_F, handF: 'point' });
  cabinet(ctx, 1240, 420, ACCTS.map(() => 1));
  // cards fly from the drawers onto the pans
  const T0 = tJ, step = Math.max(0.12, (tW - 0.4 - tJ) / 20);
  const order = [...Array(20).keys()];
  let nL = 0, nR = 0;
  order.forEach((i, k) => {
    const t0 = T0 + k * step, u = seg(t, t0, t0 + 0.6), left = DR.includes(i);
    if (u >= 1) { if (left) nL++; else nR++; return; }
    if (u <= 0) return;
    const c = i % 4, r = Math.floor(i / 4), sx = 1240 + c * 152 + 71, sy = 420 + r * 86 + 38, ex = left ? 440 : 1000, ey = 600;
    const x = lerp(sx, ex, eo(u)), y = lerp(sy, ey, eo(u)) - Math.sin(u * Math.PI) * 220;
    shape(ctx, rect(x - 50, y - 14, 100, 28), { fill: PAL.white, line: 2.4, seed: 2050 + i, grain: 0.1 });
  });
  // the tilt: follows the count, wobbles, then settles level
  const imb = clamp((nL - nR * 3) / 15, -1, 1) * 0.16;
  const wob = t > tW && t < tSet + 0.4 ? Math.sin((t - tW) * 9) * 0.12 * (1 - seg(t, tW, tSet + 0.4)) : 0;
  const tilt = (t < tW ? imb : 0) * (1 - seg(t, tW - 0.2, tW)) + wob;
  tbScale(ctx, 720, 430, -tilt, Math.min(nL, 15), nR, back(seg(t, tOne - 0.2, tOne + 0.4), 1.5));
  if (t > tBal - 0.2) { tick(ctx, 720, 250, 1.4, seg(t, tBal - 0.2, tBal + 0.3)); if (t < tBal + 1) sparkles(ctx, t, 720, 250, tBal, 8, 160); }
  ctx.restore();
  cover(ctx, t, tEnd - 1.6);
  blockCut(ctx, t, cut1);
}

// ================================================================ SCENE 13A: did July make money?
function scoreBoard(ctx, x, y, k, t, o) {   // centre-top at (x, y); o = { kIn, nBills, kOut, kRes, red }
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  shape(ctx, rrect(-380, 0, 760, 500, 30), { fill: PAL.white, line: 6, seed: 2100, grain: 0.2 });
  shape(ctx, rrect(-356, 22, 712, 90, 22), { fill: PAL.blue, line: 0, seed: 2101, grain: 0.3 });
  text(ctx, 'JULY', 0, 88, { font: '72px Slab', fill: PAL.white, align: 'center', track: 6 });
  ink(ctx, [[0, 130], [0, 360]], 4, { seed: 2102, taper: false });
  text(ctx, 'IN', -190, 170, { font: '600 34px Jost', fill: GREEND, align: 'center', track: 4 });
  text(ctx, 'OUT', 190, 170, { font: '600 34px Jost', fill: PAL.coralD, align: 'center', track: 4 });
  if (o.kIn > 0) { ctx.save(); ctx.translate(-190, 250); ctx.scale(o.kIn, o.kIn); coin(ctx, 0, -10); text(ctx, '$200', 0, 80, { font: '60px Slab', fill: PAL.ink, align: 'center' }); ctx.restore(); }
  for (let i = 0; i < o.nBills; i++) shape(ctx, rect(130 + (i % 2) * 8, 262 - i * 9, 120, 22), { fill: '#F6CFC4', line: 2.4, seed: 2110 + i, grain: 0.1 });
  if (o.kOut > 0) { ctx.save(); ctx.translate(190, 330); ctx.scale(o.kOut, o.kOut); text(ctx, '$1,165', 0, 0, { font: '60px Slab', fill: PAL.ink, align: 'center' }); ctx.restore(); }
  ink(ctx, [[-340, 376], [340, 376]], 4, { seed: 2103, taper: false });
  if (o.kRes > 0) {
    if (o.red > 0) shape(ctx, rrect(-340, 392, 680, 88, 18), { fill: PAL.coral, line: 0, seed: 2104, grain: 0.3, alpha: o.red });
    ctx.save(); ctx.translate(0, 460); ctx.scale(o.kRes, o.kRes);
    text(ctx, 'LOSS  ($965)', 0, 0, { font: '64px Slab', fill: o.red > 0.5 ? PAL.white : PAL.ink, align: 'center' }); ctx.restore();
  }
  ctx.restore();
}
function ownersJar(ctx, x, y, fill, label, k) {   // the owners' money; fill 0..1
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  shape(ctx, rrect(-130, -300, 260, 300, 44), { fill: '#E4F1EE', line: 5, seed: 2120, grain: 0.15 });
  shape(ctx, rrect(-100, -334, 200, 44, 10), { fill: PAL.mustard, line: 4.5, seed: 2121, grain: 0.3 });
  const n = Math.round(6 + fill * 14);
  for (let i = 0; i < n; i++) { const r = Math.floor(i / 6), c = i % 6; shape(ctx, ellipse(-86 + c * 34 + (r % 2) * 14, -26 - r * 22, 28, 12, 18), { fill: GREEN, line: 3, seed: 2130 + i, grain: 0.2 }); }
  shape(ctx, rrect(-110, -236, 220, 64, 10), { fill: PAL.white, line: 3.5, seed: 2122, grain: 0.1 });
  text(ctx, 'EQUITY', 0, -192, { font: '38px Slab', fill: PAL.tealDD, align: 'center', maxW: 200 });
  text(ctx, "the owners' money", 0, -136, { font: '600 26px Jost', fill: PAL.ink, align: 'center', maxW: 230 });
  if (label) text(ctx, label, 0, -360, { font: '600 54px Jost', fill: PAL.ink, align: 'center', maxW: 320 });
  ctx.restore();
}
function scene13a(ctx, t) {
  const tS = ls('s1'), tL = ls('l1'), tG = ls('g1'), tJ = ls('j1'), tE = ls('e1'), tEnd = TL.end, cut1 = tS - 0.9;
  if (t < cut1 + 0.45) { titleCard(ctx, t, 'Did July make money?', 'THE LOSS AND EQUITY', 'JULY'); blockCut(ctx, t, cut1); return; }
  const tIn = wt('s1', 'In'), tTwo = wt('s1', 'two'), tOut = wt('s1', 'Out'), tEl = wt('s1', 'eleven');
  const tRed = wt('l1', 'red'), tShrug = wt('g1', 'shrugs'), tOne = wt('j1', 'One'), tBec = wt('j1', 'becomes'), tSm = wt('e1', 'smiles'), tAug = wt('e1', 'August');
  ctx.save(); camT(ctx, { x: 960, y: 540, z: lerp(1.0, 1.03, seg(t, cut1, tEnd)) });
  room(ctx, t, { stool: false });
  const j = { ...JUNE, x: 230, dir: 1 }, g = { ...GEORGE, x: 1700, dir: -1 };
  const mv = eio(seg(t, tJ - 0.4, tJ + 0.5));   // the board steps aside for the jar
  const bx = lerp(900, 700, mv), bk = lerp(1, 0.72, mv) * back(seg(t, cut1 + 0.4, cut1 + 1.0), 1.3);
  const nB = Math.round(9 * seg(t, tOut - 0.1, tEl + 0.4));
  scoreBoard(ctx, bx, lerp(130, 200, mv), bk, t, { kIn: back(seg(t, tIn - 0.1, tTwo + 0.3), 1.5), nBills: nB, kOut: back(seg(t, tEl - 0.1, tEl + 0.5), 1.5), kRes: back(seg(t, tL - 0.1, tL + 0.5), 1.5), red: seg(t, tRed - 0.2, tRed + 0.3) });
  // the owners' jar: the loss drips out
  const drip = seg(t, tBec - 0.3, tBec + 0.9);
  const kj = back(seg(t, tJ - 0.1, tJ + 0.5), 1.4);
  ownersJar(ctx, 1260, FY - 4, 1 - 0.25 * drip, drip > 0.6 ? '$99,035' : '$100,000', kj);
  if (kj > 0) for (let i = 0; i < 4; i++) { const u = seg(t, tBec - 0.2 + i * 0.2, tBec + 0.5 + i * 0.2); if (u > 0 && u < 1) shape(ctx, ellipse(1360 + i * 6, lerp(FY - 120, FY + 60, u), 22, 10, 16), { fill: PAL.coral, line: 3, seed: 2150 + i, grain: 0.2, alpha: 1 - u }); }
  if (kj > 0) tag(ctx, 1260, 260, back(seg(t, tBec + 0.4, tBec + 1.0), 1.6), '- $965', 'the loss for July', { w: 280, seed: 2160, rot: 0.04 });
  // June: neutral at the red score, smiles at August
  const happy = t < tRed - 0.2 || t > tSm - 0.2;
  person(ctx, j, t, { face: happy ? 'happy' : 'focus', look: [4, -2], armF: t > tSm && t < tEnd - 1.6 ? ik(j, 'F', 420, 600) : REST_F, handF: 'point' });
  const sh = seg(t, tShrug - 0.2, tShrug + 0.4) * (1 - seg(t, tShrug + 1.2, tShrug + 1.8));
  person(ctx, g, t, { face: 'happy', look: [-4, 0], armF: sh > 0 ? ik(g, 'F', 1590, lerp(700, 560, sh)) : REST_F, handF: 'flat', armB: sh > 0 ? ik(g, 'B', 1820, lerp(700, 560, sh)) : REST_B, handB: 'flat' });
  tag(ctx, 1700, 390, back(seg(t, tShrug + 0.3, tShrug + 0.9), 1.6) * (1 - seg(t, tJ - 0.4, tJ)), 'No sales yet', null, { w: 320, size: 42, seed: 2170, rot: -0.04 });
  tag(ctx, 720, 700, back(seg(t, tAug - 0.3, tAug + 0.3), 1.6), 'AUGUST', 'first sales', { w: 300, seed: 2180, rot: -0.05, fill: '#CDEBD1' });
  ctx.restore();
  cover(ctx, t, tEnd - 1.6);
  blockCut(ctx, t, cut1);
}

// ================================================================ SCENE 14A: where did the money go?
function paidPile(ctx, x, y, k) {   // a stack of paid bills
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  for (let i = 0; i < 7; i++) { ctx.save(); ctx.translate((i % 2) * 10 - 5, -i * 16); ctx.rotate((i % 3 - 1) * 0.05); shape(ctx, rect(-110, -14, 220, 28), { fill: i % 2 ? PAL.white : '#F6CFC4', line: 3, seed: 2200 + i, grain: 0.1 }); ctx.restore(); }
  ctx.save(); ctx.translate(0, -150); ctx.rotate(-0.2); shape(ctx, rrect(-90, -32, 180, 64, 10), { line: 5, seed: 2210, grain: 0, lineColor: PAL.coral }); text(ctx, 'PAID', 0, 16, { font: '44px Slab', fill: PAL.coral, align: 'center' }); ctx.restore();
  ctx.restore();
}
function shelfPile(ctx, x, y, k, t) {   // a shelf: wood planks and small stools
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  shape(ctx, rect(-150, -12, 300, 24), { fill: PAL.kraft, line: 4, seed: 2220, grain: 0.35 });
  ink(ctx, [[-130, 12], [-130, 90]], 10, { seed: 2221, color: PAL.brown, taper: false }); ink(ctx, [[130, 12], [130, 90]], 10, { seed: 2222, color: PAL.brown, taper: false });
  plank(ctx, -140, -12, 2230); plank(ctx, -140, -42, 2232);
  stool(ctx, 60, -12, 0.36, t, false); stool(ctx, 120, -12, 0.36, t, false);
  ctx.restore();
}
function scene14a(ctx, t) {
  const tC = ls('c1'), tS = ls('s1'), tP1 = ls('p1'), tP2 = ls('p2'), tP3 = ls('p3'), tN = ls('n1'), tE = ls('e1'), tEnd = TL.end;
  const cut1 = tC - 0.9, cut2 = tE - 0.8;
  if (t < cut1 + 0.45) { titleCard(ctx, t, 'Where did the money go?', 'THE END OF JULY', 'JULY'); blockCut(ctx, t, cut1); return; }
  if (t < cut2 + 0.45) {
    const tChk = wt('c1', 'checks'), tBank = wt('n1', 'bank'), tSup = wt('n1', 'super'), tNo = wt('n1', 'cost');
    ctx.save(); camT(ctx, { x: 960, y: 540, z: lerp(1.0, 1.03, seg(t, cut1, cut2)) });
    room(ctx, t, { stool: false });
    const j = { ...JUNE, x: 230, dir: 1 };
    const holding = t > tChk - 0.5 && t < tS + 0.5;
    person(ctx, j, t, { face: t > tS && t < tP3 ? 'focus' : 'happy', look: [4, -2], armF: holding ? ik(j, 'F', 360, 560) : REST_F, handF: 'grip' });
    bankCard(ctx, 420, 520, back(seg(t, tChk - 0.5, tChk), 1.4) * (1 - seg(t, tS + 0.3, tS + 0.7)), -0.06, '$99,122');
    badge(ctx, 1180, 250, back(seg(t, tS - 0.1, tS + 0.5), 1.6) * (1 - seg(t, tN - 0.5, tN)), '$1,078', { r: 130, size: 56, dy: 4, sub: 'went out', seed: 2240, fill: '#F6CFC4' });
    const out = 1 - seg(t, tN - 0.5, tN);
    // three piles
    paidPile(ctx, 720, 700, back(seg(t, tP1 - 0.1, tP1 + 0.5), 1.4) * out);
    tag(ctx, 720, 420, back(seg(t, tP1 + 0.2, tP1 + 0.8), 1.6) * out, '$938', 'bills paid, gone', { w: 280, seed: 2241, rot: -0.04 });
    shelfPile(ctx, 1180, 700, back(seg(t, tP2 - 0.1, tP2 + 0.5), 1.4) * out, t);
    tag(ctx, 1180, 480, back(seg(t, tP2 + 0.2, tP2 + 0.8), 1.6) * out, '$90', 'wood and stools', { w: 280, seed: 2242, rot: 0.04 });
    if (out > 0) { const ke = back(seg(t, tP3 - 0.1, tP3 + 0.5), 1.4) * out; if (ke > 0) { envelope(ctx, 1620, 660, 0.9 * ke, 0.05, { fill: '#CDEBD1' }); if (ke > 0.5) text(ctx, 'GST', 1620, 712, { font: '40px Slab', fill: GREEND, align: 'center' }); } }
    tag(ctx, 1620, 480, back(seg(t, tP3 + 0.2, tP3 + 0.8), 1.6) * out, '$50', 'GST to claim back', { w: 280, seed: 2243, rot: -0.03 });
    // no cash moved
    tag(ctx, 1150, 260, back(seg(t, tNo - 0.2, tNo + 0.4), 1.6), 'NO CASH MOVED', null, { w: 460, size: 46, seed: 2250, rot: -0.02, fill: PAL.mustardL });
    if (t > tBank - 0.3) { const kb = back(seg(t, tBank - 0.3, tBank + 0.3), 1.4); bankIcon(ctx, 820, 640, 0.7 * kb); }
    tag(ctx, 820, 440, back(seg(t, tBank, tBank + 0.6), 1.6), 'Machine $11,000', 'paid by the bank', { w: 360, size: 40, seed: 2251, rot: -0.04 });
    if (t > tSup - 0.5) { const g = { ...GEORGE, x: 1330, dir: -1 }; person(ctx, g, t, { face: 'happy', look: [-4, 0] }); }
    tag(ctx, 1660, 540, back(seg(t, tSup, tSup + 0.6), 1.6), 'Super $60', 'owed, pay later', { w: 300, size: 40, seed: 2252, rot: 0.04 });
    ctx.restore();
  } else {
    // evening outside: June locks up; the door sign for August (no price yet)
    const tLock = wt('e1', 'locks'), tAug = wt('e1', 'August');
    ctx.save(); camT(ctx, { x: lerp(700, 660, seg(t, cut2, tEnd)), y: 520, z: 1.12 });
    building(ctx, t, { sign: 1 });
    const j = { ...JUNE, x: 760, dir: -1 };
    person(ctx, j, t, { face: 'happy', look: [-4, 0], armF: t > tLock - 0.3 && t < tLock + 1.2 ? ik(j, 'F', 600, 690) : REST_F, handF: 'grip' });
    tag(ctx, 530, 640, back(seg(t, tAug - 0.3, tAug + 0.3), 1.6), 'AUGUST', 'stools for sale', { w: 250, size: 44, seed: 2260, rot: -0.05, fill: '#CDEBD1' });
    ctx.restore();
    ctx.fillStyle = 'rgba(40,40,90,0.18)'; ctx.fillRect(0, 0, W, H);
  }
  cover(ctx, t, tEnd - 1.6);
  blockCut(ctx, t, cut1); blockCut(ctx, t, cut2);
}

// ================================================================ AUGUST (Episode 3), part 1: the bills are back
// Shared props for August
function stoolRack(ctx, x, y, k, t, n = 16) {   // two shelves of small stools (stands for the 50 stools in stock)
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  for (let r = 0; r < 2; r++) {
    const yy = -r * 150;
    shape(ctx, rect(-330, yy - 12, 660, 24), { fill: PAL.kraft, line: 4, seed: 3000 + r, grain: 0.35 });
    for (let i = 0; i < n / 2; i++) stool(ctx, -290 + i * 82, yy - 12, 0.3, t, false);
  }
  ink(ctx, [[-310, 12], [-310, -300]], 10, { seed: 3005, color: PAL.brown, taper: false }); ink(ctx, [[310, 12], [310, -300]], 10, { seed: 3006, color: PAL.brown, taper: false });
  ctx.restore();
}
function calendar(ctx, x, y, k, circ) {   // a wall calendar for August with the 31st circled
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  shape(ctx, rect(-170, -150, 340, 300), { fill: PAL.white, line: 4.5, seed: 3010, grain: 0.2 });
  shape(ctx, rect(-170, -150, 340, 70), { fill: PAL.coral, line: 0, seed: 3011, grain: 0.3 });
  text(ctx, 'AUGUST', 0, -100, { font: '46px Slab', fill: PAL.white, align: 'center' });
  for (let d = 1; d <= 31; d++) { const c = (d - 1) % 7, r = Math.floor((d - 1) / 7); text(ctx, String(d), -140 + c * 46, -40 + r * 40, { font: '600 22px Jost', fill: PAL.inkSoft, align: 'center' }); }
  if (circ > 0) ink(ctx, subpath(ellipse(-140 + 2 * 46, -48 + 4 * 40, 30, 22, 30), clamp(circ)), 5, { seed: 3012, color: PAL.coralD, taper: false });
  ctx.restore();
}
function resultCard(ctx, x, y, k, l1, l2, o = {}) { tag(ctx, x, y, k, l1, l2, { w: o.w ?? 380, size: o.size ?? 50, seed: o.seed ?? 3020, rot: o.rot ?? -0.04, fill: o.fill ?? '#F6CFC4' }); }
function confetti(ctx, t, t0, n = 70) {
  if (t < t0) return;
  for (let i = 0; i < n; i++) {
    const h1 = hash(i, 1), h2 = hash(i, 2), h3 = hash(i, 3), age = t - t0 - h3 * 0.6; if (age < 0) continue;
    const x = h1 * W + Math.sin(age * 3 + i) * 30, y = -40 + age * (260 + h2 * 220);
    if (y > H + 40) continue;
    ctx.save(); ctx.translate(x, y); ctx.rotate(twos(age) * (2 + h2 * 4));
    shape(ctx, rect(-10, -6, 20, 12), { fill: [PAL.coral, PAL.mustard, PAL.teal, PAL.blue, PAL.avocado][i % 5], line: 2, seed: 3100 + i, grain: 0 });
    ctx.restore();
  }
}
function taxBill(ctx, x, y, k, o) {   // bill() with its own stamp word
  bill(ctx, x, y, k, { ...o, stamp: 0 });
  if (o.stampK > 0 && k > 0) { const ks = back(clamp(o.stampK), 2.2); ctx.save(); ctx.translate(x, y + 165 * k); ctx.rotate((o.rot ?? 0.04) - 0.12); ctx.scale(ks * k, ks * k); shape(ctx, rrect(-140, -40, 280, 80, 12), { line: 6, seed: 3200, grain: 0, lineColor: o.stampCol ?? PAL.coral }); text(ctx, o.stampText, 0, 18, { font: '46px Slab', fill: o.stampCol ?? PAL.coral, align: 'center', maxW: 260 }); ctx.restore(); }
}

// ---------------- a00: cold open (31 August: profit up, cash down)
function bankBal(ctx, x, y, k, amt, red, sub = 'down $225.50 since 31 July') {   // the bank balance, counting down
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(0.03); ctx.scale(k, k);
  shape(ctx, rrect(-300, -150, 600, 300, 26), { fill: PAL.white, line: 5, seed: 3990, grain: 0.2 });
  shape(ctx, rrect(-282, -132, 564, 62, 16), { fill: PAL.blue, line: 0, seed: 3991, grain: 0.3 });
  text(ctx, 'CASH IN THE BANK', 0, -88, { font: '600 32px Jost', fill: PAL.white, align: 'center', track: 4, maxW: 520 });
  const s = '$' + amt.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  text(ctx, s, 0, 30, { font: '86px Slab', fill: red > 0.5 ? PAL.coralD : PAL.ink, align: 'center', maxW: 540 });
  if (red > 0) { ctx.save(); ctx.globalAlpha *= clamp(red); text(ctx, sub, 0, 112, { font: '600 34px Jost', fill: PAL.coralD, align: 'center', maxW: 540 }); ctx.restore(); }
  ctx.restore();
}
function sceneA00(ctx, t) {
  const t31 = wt('o1', 'thirty'), tPr = wt('o1', 'profit'), tB = wt('o2', 'bank'), tC = wt('o2', 'Cash'), tH = wt('o2', 'How'), t3 = ls('o3'), tEnd = TL.end;
  ctx.save(); camT(ctx, { x: lerp(960, 980, seg(t, 0, tEnd)), y: 540, z: lerp(1.0, 1.06, seg(t, 0, tEnd)) });
  room(ctx, t, { stool: false });
  calendar(ctx, 250, 330, back(seg(t, 0.1, 0.7), 1.4), seg(t, t31, t31 + 0.8));
  const j = { ...JUNE, x: 560, dir: 1 }, shock = t > tC + 0.3;
  person(ctx, j, t, { face: shock ? 'wow' : 'happy', look: t > tB - 0.2 ? [5, -2] : [4, -4], armF: t > tPr - 0.2 && t < tB ? ik(j, 'F', 800, 430, 1) : REST_F, handF: 'point' });
  // profit: a green result card
  const kp = back(seg(t, tPr - 0.1, tPr + 0.5), 1.6);
  resultCard(ctx, 1000, 440, kp, 'PROFIT $191', 'in August', { seed: 3992, rot: -0.04, fill: '#CDEBD1', w: 440, size: 62 });
  if (t > tPr + 0.3 && t < tB) confetti(ctx, t, tPr + 0.3, 30);
  // cash: the bank balance counts down
  const kb = back(seg(t, tB - 0.1, tB + 0.5), 1.4), cnt = eio(seg(t, tC - 0.2, tC + 1.2));
  bankBal(ctx, 1420, 660, kb, lerp(99122, 98896.5, cnt), seg(t, tC + 0.9, tC + 1.3));
  if (t > tC + 0.9) { const ka = back(seg(t, tC + 0.9, tC + 1.4), 1.6); ctx.save(); ctx.translate(1790, 660); ctx.scale(ka, ka); arrow(ctx, [0, -90], [0, 90], { w: 12, head: 46, bend: 0, color: PAL.ink, fill: PAL.coral, seed: 3994 }); ctx.restore(); }
  // profit up, cash down: the big question mark
  if (t > tH) { const kq = back(seg(t, tH - 0.1, tH + 0.5), 2.2); ctx.save(); ctx.translate(1300, 300 + Math.sin(t * 3) * 8); ctx.rotate(0.12); ctx.scale(kq, kq); text(ctx, '?', 0, 60, { font: '700 200px Oleo', fill: PAL.coral, plate: PAL.ink, off: [6, 6], align: 'center' }); ctx.restore(); }
  tag(ctx, 920, 830, back(seg(t, t3 - 0.1, t3 + 0.5), 1.6), 'Follow the money', 'one bill at a time', { w: 420, size: 46, seed: 3993, rot: -0.03, fill: PAL.mustardL });
  ctx.restore();
  cover(ctx, t, tEnd - 1.6);
}

// ---------------- a01: August begins
function sceneA01(ctx, t) {
  const tJ = wt('o1', 'July'), tF = wt('o1', 'Fifty'), t2 = ls('o2'), t31 = wt('o2', 'thirty'), tP = wt('o2', 'profit'), t3 = ls('o3'), tEnd = TL.end;
  const cut1 = tJ - 0.5, cut2 = t3 - 0.6;
  if (t < cut1 + 0.45) titleCard(ctx, t, 'August', 'THE FIRST SALES MONTH', 'AUG');
  else if (t < cut2 + 0.45) {
    ctx.save(); camT(ctx, { x: lerp(960, 1000, seg(t, cut1, cut2)), y: 540, z: lerp(1.0, 1.05, seg(t, cut1, cut2)) });
    room(ctx, t, { stool: false });
    stoolRack(ctx, 1420, FY - 10, back(seg(t, tF - 0.4, tF + 0.3), 1.3), t);
    tag(ctx, 1420, FY - 390, back(seg(t, tF + 0.2, tF + 0.8), 1.6), '50 stools', 'waiting to be sold', { w: 320, seed: 3030, rot: 0.04 });
    resultCard(ctx, 560, 330, back(seg(t, tJ, tJ + 0.6), 1.6) * (1 - seg(t, t2 - 0.4, t2)), 'JULY: LOSS', '($965), no sales', { seed: 3031 });
    calendar(ctx, 560, 330, back(seg(t, t2 - 0.2, t2 + 0.5), 1.4), seg(t, t31, t31 + 0.8));
    const j = { ...JUNE, x: 860, dir: 1 }, look = t > t2 ? [-4, -4] : [4, 0];
    person(ctx, j, t, { face: t > tP - 0.2 ? 'focus' : 'happy', look, armF: t > t31 - 0.3 && t < tP + 1.5 ? ik(j, 'F', 680, 500, 1) : REST_F, handF: 'point' });
    tag(ctx, 560, 560, back(seg(t, t31 + 0.4, t31 + 1.0), 1.6), 'Month end', 'profit?', { w: 280, seed: 3032, rot: -0.05, fill: PAL.mustardL });
    if (t > tP) { const kq = back(seg(t, tP - 0.1, tP + 0.5), 2.2); ctx.save(); ctx.translate(1100, 300 + Math.sin(t * 3) * 8); ctx.rotate(0.12); ctx.scale(kq, kq); text(ctx, '?', 0, 60, { font: '700 200px Oleo', fill: PAL.coral, plate: PAL.ink, off: [6, 6], align: 'center' }); ctx.restore(); }
    ctx.restore();
  } else {
    // the bills are back: envelopes drop onto the doormat
    const tB = wt('o3', 'bills');
    ctx.save(); camT(ctx, { x: 980, y: 520, z: 1.1 });
    building(ctx, t, { sign: 1 });
    const j = { ...JUNE, x: 1240, dir: -1 };
    person(ctx, j, t, { face: t > tB ? 'wow' : 'happy', look: [-4, 2] });
    for (let i = 0; i < 5; i++) {
      const k = eo(seg(t, cut2 + 0.4 + i * 0.25, cut2 + 0.9 + i * 0.25)); if (k <= 0) continue;
      envelope(ctx, 400 + i * 70, lerp(560, FY - 40 - i * 10, k), 0.5, (i % 2 ? 0.2 : -0.15) * k, { fill: [PAL.white, '#F6CFC4', PAL.mustardL, '#CDEBD1', PAL.blueL][i] });
    }
    tag(ctx, 1240, 260, back(seg(t, tB - 0.1, tB + 0.5), 1.6), 'THE BILLS', 'are back', { w: 360, seed: 3033, rot: 0.03, fill: PAL.mustardL });
    ctx.restore();
    cover(ctx, t, tEnd - 1.6);
  }
  blockCut(ctx, t, cut1); blockCut(ctx, t, cut2);
}

// ---------------- a02a: interest, rent, wood
function sceneA02a(ctx, t) {
  const tB = ls('b1'), tR = ls('r1'), tW = ls('w1'), tP = ls('p1'), tEnd = TL.end;
  const cut1 = tB - 0.9, cut2 = tR - 0.8, cut3 = tW - 0.8, cut4 = tP - 0.8;
  if (t < cut1 + 0.45) titleCard(ctx, t, 'The bills are back', 'THE SAME BILLS EVERY MONTH', 'AUG');
  else if (t < cut2 + 0.45) {
    const tL = wt('b1', 'letter'), tI = wt('b1', 'interest');
    ctx.save(); camT(ctx, { x: 960, y: 540, z: lerp(1.0, 1.05, seg(t, cut1, cut2)) });
    room(ctx, t, { stool: false }); table(ctx, 420, 1500, 720);
    bankIcon(ctx, 1560, 520, 0.9 * back(seg(t, cut1 + 0.5, cut1 + 1.1), 1.4));
    const j = { ...JUNE, x: 300, dir: 1 };
    person(ctx, j, t, { face: 'focus', look: [4, 2], armF: ik(j, 'F', 520, 690), handF: 'grip' });
    const ko = seg(t, tL, tL + 0.6);
    if (ko < 1) envelope(ctx, 700, 600, 0.8 * back(seg(t, cut1 + 0.6, cut1 + 1.2), 1.4), -0.05, { fill: PAL.tealL });
    taxBill(ctx, 900, 470, back(seg(t, tL + 0.3, tL + 0.9), 1.4), { head: 'BANK OF PROMISES', color: PAL.teal, lines: [['Loan interest', '$28'], ['GST', '$0']], total: '$28', seed: 3300, rot: -0.03, stampK: seg(t, tI + 0.8, tI + 1.3), stampText: 'NO GST', stampCol: PAL.tealD });
    ctx.restore();
  } else if (t < cut3 + 0.45) {
    const tTwo = wt('r1', 'Two'), tC = wt('r1', 'comes');
    ctx.save(); camT(ctx, { x: lerp(980, 1020, seg(t, cut2, cut3)), y: 540, z: 1.08 });
    building(ctx, t, { sign: 1 });
    const walk = seg(t, cut2 + 0.2, tC + 0.6), l = { ...LEE, x: lerp(1700, 1180, eio(walk)) }, j = { ...JUNE, x: 760, dir: 1 };
    person(ctx, l, t, { face: 'happy', look: [-4, 0], armF: t > tTwo - 0.6 ? ik(l, 'F', 1060, 640) : REST_F, handF: 'grip' });
    person(ctx, j, t, { face: 'happy', look: [4, 0], armF: t > tTwo ? ik(j, 'F', 1000, 650) : REST_F, handF: 'grip' });
    taxBill(ctx, 1500, 380, back(seg(t, tTwo - 0.3, tTwo + 0.3), 1.4) * 0.95, { head: 'RENT', color: PAL.plum, lines: [['August rent', '$200'], ['GST', '$20']], total: '$220', seed: 3310, rot: 0.04 });
    tag(ctx, 1640, 760, back(seg(t, tC - 0.1, tC + 0.5), 1.6), 'Mrs Lee', 'the landlord', { w: 260, seed: 3311, rot: 0.05 });
    ctx.restore();
  } else if (t < cut4 + 0.45) {
    const tTr = wt('w1', 'truck'), tO = wt('w1', 'One'), park = eio(seg(t, cut3 + 0.2, tTr + 1.0));
    const tx = lerp(2100, 1300, park), unl = seg(t, tO - 0.3, tO + 1.0);
    ctx.save(); camT(ctx, { x: 1000, y: 540, z: 1.0 });
    building(ctx, t, { sign: 1 });
    truck(ctx, tx, FY + 4, t, park > 0 && park < 1, unl < 0.5);
    const g = { ...GEORGE, x: 1150, dir: -1 }, carry = unl > 0 && unl < 1;
    if (unl >= 0.5) { const k = clamp((unl - 0.5) * 2); for (let i = 0; i < 3; i++) shape(ctx, rrect(900 - 150 + (i % 2) * 10, FY - 34 * (i + 1) - (1 - eo(k)) * 120, 300, 34, 6), { fill: i % 2 ? PAL.kraftL : PAL.kraft, line: 3.4, seed: 1081 + i, grain: 0.4 }); }
    person(ctx, { ...g, x: 1150 + (carry ? Math.sin(unl * Math.PI) * 50 : 0) }, t, { face: 'happy', armF: carry ? ik(g, 'F', 1040, 780) : REST_F, look: [-4, 0] });
    tag(ctx, 900, FY - 170, back(seg(t, tO + 1.0, tO + 1.6), 1.6), '100 kg', 'August delivery', { w: 280, seed: 3320, rot: -0.06 });
    taxBill(ctx, 1560, 330, back(seg(t, tO + 1.4, tO + 2.0), 1.4) * 0.95, { head: "TOM'S TIMBER", color: PAL.avocadoD, lines: [['Wood 100 kg', '$100'], ['GST', '$10']], total: '$110', seed: 3321, rot: -0.04 });
    ctx.restore();
  } else {
    const tPay = wt('p1', 'pays'), tQ = wt('p1', 'record');
    ctx.save(); camT(ctx, { x: 960, y: 540, z: lerp(1.0, 1.04, seg(t, cut4, tEnd)) });
    room(ctx, t, { stool: false }); table(ctx, 420, 1500, 760);
    [['BANK OF PROMISES', PAL.teal, [['Interest', '$28'], ['GST', '$0']], '$28'], ['RENT', PAL.plum, [['Rent', '$200'], ['GST', '$20']], '$220'], ["TOM'S TIMBER", PAL.avocadoD, [['Wood', '$100'], ['GST', '$10']], '$110']].forEach(([h, c, L, tot], i) =>
      taxBill(ctx, 780 + i * 330, 480, back(seg(t, cut4 + 0.4 + i * 0.2, cut4 + 1.0 + i * 0.2), 1.4) * 0.8, { head: h, color: c, lines: L, total: tot, seed: 3330 + i * 5, rot: (i - 1) * 0.05, stampK: seg(t, tPay + 0.2 + i * 0.2, tPay + 0.6 + i * 0.2), stampText: 'PAID' }));
    const j = { ...JUNE, x: 260, dir: 1 };
    person(ctx, j, t, { face: 'happy', look: [4, 0], armF: t > tPay - 0.6 ? ik(j, 'F', 400, 640) : REST_F, handF: 'grip' });
    bankCard(ctx, 440, 620, back(seg(t, tPay - 0.6, tPay), 1.4), -0.06, t > tPay + 0.4 ? '$38,564' : '$38,922');
    if (t > tQ - 0.3) { const kq = back(seg(t, tQ - 0.3, tQ + 0.3), 1.6); tag(ctx, 1030, 200, kq, 'YOUR TURN', 'record them', { w: 380, size: 54, seed: 3340, rot: -0.03, fill: PAL.mustardL }); }
    ctx.restore();
    cover(ctx, t, tEnd - 1.6);
  }
  blockCut(ctx, t, cut1); blockCut(ctx, t, cut2); blockCut(ctx, t, cut3); blockCut(ctx, t, cut4);
}

// ---------------- a03a: Sparky Power (July's power) and pay day
function sceneA03a(ctx, t) {
  const tE = ls('e1'), tW = ls('w1'), tEnd = TL.end;
  const cut1 = tE - 0.9, cut2 = tW - 0.8;
  if (t < cut1 + 0.45) titleCard(ctx, t, 'Power, and pay day', 'TWO MORE BILLS', 'AUG');
  else if (t < cut2 + 0.45) {
    const tBill = wt('e1', 'bill'), tDate = wt('e1', 'date'), tOne = wt('e2', 'One'), tPl = wt('e2', 'Plus'), tFF = wt('e2', 'Fifty', 1);
    ctx.save(); camT(ctx, { x: 960, y: 540, z: lerp(1.0, 1.04, seg(t, cut1, cut2)) });
    room(ctx, t, { stool: false });
    belt(ctx, t, 100, 760, 826, true, 710); belt(ctx, t, 1160, 1840, 826, true, 730);
    machine(ctx, t, true, {});
    const sl = eo(seg(t, tBill - 0.3, tBill + 0.6));
    if (sl > 0) taxBill(ctx, lerp(2100, 1640, sl), lerp(700, 300, sl), 0.95, { head: 'SPARKY POWER', color: PAL.mustardD, lines: [['Power', '$55'], ['GST', '$5.50']], total: '$60.50', seed: 3400, rot: 0.05, stampK: seg(t, tDate + 0.2, tDate + 0.7), stampText: "JULY'S POWER" });
    const j = { ...JUNE, x: 360, dir: 1 };
    person(ctx, j, t, { face: t > tDate ? 'wow' : 'happy', look: [4, -2] });
    const kk = (a) => back(seg(t, a - 0.1, a + 0.5), 1.6);
    tag(ctx, 1600, 600, kk(tOne), '50 stools x $1', '= $50', { w: 340, seed: 3401, rot: -0.04 });
    tag(ctx, 1600, 735, kk(tPl), '+ 10% office', '= $5', { w: 340, seed: 3402, rot: 0.03 });
    tag(ctx, 540, 250, kk(tFF), '$55', '+ $5.50 GST', { w: 260, seed: 3403, rot: -0.02, fill: PAL.mustardL });
    ctx.restore();
  } else {
    const tPd = wt('w1', 'pay'), tG = wt('w1', 'George'), tS = wt('w1', 'super');
    ctx.save(); camT(ctx, { x: lerp(960, 990, seg(t, cut2, tEnd)), y: 540, z: 1.06 });
    room(ctx, t, { stool: false });
    const j = { ...JUNE, x: 720, dir: 1 }, g = { ...GEORGE, x: 1220, dir: -1 }, give = seg(t, tG - 0.2, tG + 0.9);
    person(ctx, j, t, { face: 'happy', look: [4, 0], armF: t > tG - 0.6 ? ik(j, 'F', lerp(860, 960, eo(give)), 660) : REST_F, handF: 'grip' });
    person(ctx, g, t, { face: 'happy', look: [-4, 0], armF: give > 0.7 ? ik(g, 'F', 990, 660) : REST_F, handF: 'grip', armB: { a1: 2.25, a2: -1.45 }, handB: 'grip', prop: { kind: 'hammer', hand: 'B', rot: -0.4 } });
    if (t > tG - 0.6) notes(ctx, lerp(860, 990, eo(give)), 644, -0.1, 0.8);
    tag(ctx, 960, 230, back(seg(t, tPd - 0.1, tPd + 0.5), 1.6), 'PAYSLIP', 'George, August', { w: 320, seed: 3410, rot: -0.03 });
    badge(ctx, 1500, 330, back(seg(t, tG + 0.6, tG + 1.2), 1.6), '$500', { r: 110, size: 60, dy: 4, sub: 'wages, paid', seed: 3411 });
    tag(ctx, 1560, 600, back(seg(t, tS - 0.1, tS + 0.5), 1.6), 'Super $60', 'owed, pay later', { w: 300, seed: 3412, rot: 0.04, fill: PAL.mustardL });
    bankCard(ctx, 400, 600, back(seg(t, cut2 + 0.4, cut2 + 1.0), 1.4), -0.06, t > tG + 0.5 ? '$38,003.50' : '$38,503.50');
    ctx.restore();
    cover(ctx, t, tEnd - 1.6);
  }
  blockCut(ctx, t, cut1); blockCut(ctx, t, cut2);
}

// ---------------- a03c: congratulations, and who will sell the stools?
function sceneA03c(ctx, t) {
  const tC = wt('c1', 'congratulations'), t2 = ls('c2'), tWho = wt('c2', 'Who'), tEnd = TL.end, cut = t2 - 0.6;
  if (t < cut + 0.45) {
    plane(ctx, rect(-80, -80, W + 160, H + 160), PAL.mustardL, { grain: 0.25 });
    rays(ctx, W / 2, H / 2, 28, 1300, PAL.mustard, { rot: twos(t) * 0.05, alpha: 0.4 });
    const j = { ...JUNE, x: 700, dir: 1 }, g = { ...GEORGE, x: 1240, dir: -1 }, hop = Math.abs(Math.sin(t * 6)) * 18;
    person(ctx, { ...j, y: j.y - hop }, t, { face: 'happy', armF: ik({ ...j, y: j.y - hop }, 'F', 820, 380 - hop), armB: ik({ ...j, y: j.y - hop }, 'B', 600, 380 - hop), handF: 'open', handB: 'open', look: [3, -4] });
    person(ctx, { ...g, y: g.y - hop * 0.7 }, t, { face: 'happy', armF: ik({ ...g, y: g.y - hop * 0.7 }, 'F', 1120, 420), armB: ik({ ...g, y: g.y - hop * 0.7 }, 'B', 1340, 420), handF: 'open', handB: 'open', look: [-3, -4] });
    const k = back(seg(t, tC - 0.4, tC + 0.3), 1.5);
    if (k > 0) { ctx.save(); ctx.translate(W / 2, 200); ctx.rotate(-0.03); ctx.scale(k, k); shape(ctx, rrect(-640, -90, 1280, 180, 36), { fill: PAL.coral, line: 6, seed: 3500, grain: 0.3 }); text(ctx, 'CONGRATULATIONS!', 0, 36, { font: '110px Slab', fill: PAL.white, plate: PAL.coralD, off: [6, 6], align: 'center', maxW: 1180 }); ctx.restore(); }
    confetti(ctx, t, tC - 0.3);
    sparkles(ctx, t, 700, 360, tC, 8, 160); sparkles(ctx, t, 1240, 380, tC + 0.3, 8, 160);
  } else {
    ctx.save(); camT(ctx, { x: lerp(1080, 1110, seg(t, cut, tEnd)), y: 560, z: lerp(1.08, 1.12, seg(t, cut, tEnd)) });
    room(ctx, t, { stool: false });
    stoolRack(ctx, 1420, FY - 10, 1, t);
    tag(ctx, 1420, FY - 390, 1, '50 stools', 'still waiting', { w: 320, seed: 3510, rot: 0.04 });
    const kq = back(seg(t, tWho - 0.2, tWho + 0.4), 2.2);
    if (kq > 0) { ctx.save(); ctx.translate(800, 520 + Math.sin(t * 3) * 8); ctx.rotate(-0.1); ctx.scale(kq, kq); text(ctx, '?', 0, 60, { font: '700 220px Oleo', fill: PAL.coral, plate: PAL.ink, off: [6, 6], align: 'center' }); ctx.restore(); }
    ctx.restore();
    cover(ctx, t, tEnd - 1.6);
  }
  blockCut(ctx, t, cut);
}

// ---------------- a04a: hiring Sue Perdeal
const SUE = { x: 1180, y: FY + 4, s: 0.97, dir: -1, view: 'q', outfit: OUTFITS.sue };
const SUE_B = { a1: 2.25, a2: -1.45 };   // back arm bent up, the penguin tucked in it
const PENG = { kind: 'penguin', hand: 'B', dx: 0, dy: -34, rot: 0.1, s: 0.9 };
function salesSign(ctx, t, T) {   // local origin = centre of the board
  ctx.save();
  ink(ctx, [[-40, 300], [-40, 520]], 22, { seed: 3600, taper: false, color: PAL.brown }); ink(ctx, [[40, 300], [40, 520]], 22, { seed: 3601, taper: false, color: PAL.brown });
  shape(ctx, rrect(-300, -330, 600, 660, 26), { fill: PAL.kraftL, line: 6, seed: 3602, grain: 0.4, breaks: 0.15 });
  shape(ctx, rrect(-276, -306, 552, 140, 18), { fill: PAL.coral, line: 4, seed: 3603, grain: 0.3 });
  text(ctx, 'VACANCY', 0, -206, { font: '104px Slab', fill: PAL.white, plate: PAL.coralD, off: [5, 5], align: 'center', maxW: 500 });
  const a = (t0) => back(seg(t, t0, t0 + 0.5), 1.5);
  let k = a(T.title); if (k > 0) { ctx.save(); ctx.translate(0, -100); ctx.scale(k, k); text(ctx, 'MASTER', 0, 0, { font: '62px Slab', fill: PAL.ink, align: 'center', maxW: 520 }); text(ctx, 'STOOL SALES', 0, 58, { font: '62px Slab', fill: PAL.ink, align: 'center', maxW: 520 }); ctx.restore(); }
  k = a(T.pay); if (k > 0) { ctx.save(); ctx.translate(0, 48); ctx.scale(k, k); text(ctx, '$300 a month', 0, 20, { font: '700 54px Oleo', fill: PAL.coralD, align: 'center', maxW: 520 }); ctx.restore(); }
  k = a(T.sup); if (k > 0) { ctx.save(); ctx.translate(0, 118); ctx.scale(k, k); text(ctx, '+ super', 0, 20, { font: '600 40px Jost', fill: PAL.ink, align: 'center', maxW: 520 }); ctx.restore(); }
  k = a(T.bonus); if (k > 0) {
    ctx.save(); ctx.translate(0, 236); ctx.rotate(-0.03); ctx.scale(k, k);
    shape(ctx, rrect(-250, -50, 500, 100, 22), { fill: PAL.mustard, line: 4.5, seed: 3604, grain: 0.3 });
    text(ctx, '+ 5% of sales', 0, 18, { font: '700 54px Oleo', fill: PAL.ink, align: 'center', maxW: 460 });
    ctx.restore();
  }
  ctx.restore();
}
function sceneA04a(ctx, t) {
  const tV = ls('v1'), tS = ls('s1'), tEnd = TL.end;
  const cut1 = tV - 0.9, cut2 = tS - 0.8;
  if (t < cut1 + 0.45) titleCard(ctx, t, 'Master Stool Sales', 'WANTED: A SALESPERSON', 'AUG');
  else if (t < cut2 + 0.45) {
    const T = { title: wt('v1', 'Master'), pay: wt('v1', 'Three'), sup: wt('v1', 'super'), bonus: wt('v1', 'bonus') };
    ctx.save(); camT(ctx, { x: lerp(1000, 1320, eio(seg(t, tV, tV + 2.2))), y: lerp(540, 520, eio(seg(t, tV, tV + 2.2))), z: lerp(1.0, 1.2, eio(seg(t, tV, tV + 2.2))) });
    building(ctx, t, { sign: 1 });
    person(ctx, { ...JUNE, x: 1040, s: 1.0 }, t, { face: 'happy', look: [4, 0], armF: ik({ ...JUNE, x: 1040 }, 'F', 1180, 520 + wig(t) * 60, 1), handF: 'point' });
    const k = back(seg(t, tV + 0.2, tV + 0.9), 1.3);
    ctx.save(); ctx.translate(1500, 520); ctx.scale(k, k); salesSign(ctx, t, T); ctx.restore();
    ctx.restore();
  } else {
    const tW = wt('s1', 'walks'), tHo = wt('s1', 'houses'), tPe = wt('s1', 'penguin');
    const tShake = wt('h1', 'shakes'), tFirst = wt('h1', 'first'), tPay = wt('h1', 'three');
    const walk = seg(t, cut2 + 0.2, tW + 1.6), bob = walk > 0 && walk < 1 ? Math.abs(Math.sin(t * 9)) * 7 : 0;
    ctx.save(); camT(ctx, { x: lerp(1000, 960, seg(t, cut2, tEnd)), y: 540, z: 1.12 });
    building(ctx, t, { sign: 1 });
    const j = { ...JUNE, x: 760, s: 1.0 }, su = { ...SUE, x: lerp(1750, 1010, eio(walk)), y: FY + 4 - bob };
    const hs = seg(t, tShake - 0.1, tShake + 0.5), hand = [885, 640 + Math.sin(t * 14) * 8 * (hs > 0.9 && t < tShake + 1.6 ? 1 : 0)];
    const jF = hs > 0 ? mix(REST_F, ik(j, 'F', hand[0], hand[1]), eo(hs)) : REST_F;
    const sF = hs > 0 ? mix(REST_F, ik(su, 'F', hand[0] + 6, hand[1]), eo(hs)) : REST_F;
    const give = seg(t, tPay - 0.2, tPay + 0.9);
    const jB = mix(REST_B, give > 0 ? mix(ik(j, 'B', 880, 700), ik(j, 'B', 960, 690), eo(give)) : ik(j, 'B', 840, 700), eo(seg(t, tFirst, tPay - 0.3)));
    person(ctx, j, t, { face: 'happy', armF: jF, armB: jB, handF: hs > 0.5 ? 'grip' : 'open', handB: 'flat', look: [4, 0] });
    person(ctx, su, t, { face: t > tPe - 0.3 && t < tPe + 1.2 ? 'wink' : 'happy', armF: sF, armB: SUE_B, handB: 'grip', prop: PENG, handF: hs > 0.5 ? 'grip' : 'open', look: [-4, 0] });
    if (t > tPe - 0.2 && t < tPe + 1.6) sparkles(ctx, t, su.x + 40, su.y - 470, tPe - 0.1, 6, 90);
    tag(ctx, 1500, 300, back(seg(t, tW - 0.1, tW + 0.5), 1.6) * (1 - seg(t, tShake - 0.4, tShake)), 'Sue Perdeal', 'used to sell houses', { w: 360, seed: 3610, rot: 0.04, fill: PAL.mustardL });
    tag(ctx, 1500, 300, back(seg(t, tFirst - 0.1, tFirst + 0.5), 1.6), 'Starts 1 August', 'sales', { w: 360, seed: 3611, rot: -0.03 });
    if (t > tFirst) notes(ctx, lerp(840, 1010, eo(give)), lerp(690, 680, eo(give)) - 14, -0.12, 0.8);
    badge(ctx, 1500, 560, back(seg(t, tPay + 0.5, tPay + 1.2), 1.8), '$300', { r: 110, size: 70, dy: 4, sub: 'first pay', seed: 3612 });
    ctx.restore();
    cover(ctx, t, tEnd - 1.6);
  }
  blockCut(ctx, t, cut1); blockCut(ctx, t, cut2);
}

// ---------------- a04c: Sue is ready, but has no desk, chair or phone
function ghost(ctx, pts, k) {   // a dashed outline where something is missing
  if (k <= 0) return; ctx.save(); ctx.globalAlpha *= clamp(k * 1.5);
  ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  const closed = pts.length > 2 && pts[0][0] === pts[pts.length - 1][0] && pts[0][1] === pts[pts.length - 1][1];
  if (closed) { ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fill(); }
  ctx.setLineDash([22, 14]); ctx.lineDashOffset = -k * 36; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = PAL.ink; ctx.stroke(); ctx.restore();
}
function sceneA04c(ctx, t) {
  const tR = wt('c1', 'ready'), tSit = wt('c1', 'sit'), tD = wt('c2', 'desk'), tC = wt('c2', 'chair'), tP = wt('c2', 'phone'), tE = wt('c2', 'expenses'), tEnd = TL.end;
  ctx.save(); camT(ctx, { x: lerp(960, 990, seg(t, 0, tEnd)), y: 560, z: lerp(1.04, 1.1, seg(t, 0, tEnd)) });
  room(ctx, t, { stool: false });
  const su = { ...SUE, x: 1480, dir: -1 };
  person(ctx, su, t, { face: t > tSit - 0.2 ? 'wow' : 'happy', look: t > tSit - 0.2 ? [-5, 2] : [-3, 0], armB: SUE_B, handB: 'grip', prop: PENG });
  tag(ctx, 1180, 330, back(seg(t, tR - 0.2, tR + 0.4), 1.6) * (1 - seg(t, tD - 0.6, tD - 0.2)), 'Ready to sell', '', { w: 340, seed: 3700, rot: 0.04, fill: PAL.mustardL });
  // the empty corner: dashed outlines where a desk, a chair and a phone should be
  const kd = seg(t, tD - 0.2, tD + 0.6), kc = seg(t, tC - 0.2, tC + 0.6), kp = seg(t, tP - 0.2, tP + 0.5);
  ghost(ctx, [[560, 700], [1060, 700], [1060, 736], [560, 736], [560, 700]], kd);
  ghost(ctx, [[600, 736], [600, FY]], kd); ghost(ctx, [[1020, 736], [1020, FY]], kd);
  ghost(ctx, [[1130, 760], [1250, 760], [1250, 790], [1130, 790], [1130, 760]], kc);
  ghost(ctx, [[1140, 760], [1140, 600], [1170, 600], [1170, 760]], kc); ghost(ctx, [[1140, 790], [1140, FY]], kc); ghost(ctx, [[1240, 790], [1240, FY]], kc);
  ghost(ctx, [[730, 698], [730, 610], [800, 610], [800, 698]], kp);
  const kk = (a) => back(seg(t, a - 0.1, a + 0.5), 1.6);
  tag(ctx, 810, 820, kk(tD), 'no desk', '', { w: 220, size: 40, seed: 3701, rot: -0.04 });
  tag(ctx, 1190, 520, kk(tC), 'no chair', '', { w: 220, size: 40, seed: 3702, rot: 0.05 });
  tag(ctx, 780, 560, kk(tP), 'no phone', '', { w: 220, size: 40, seed: 3703, rot: -0.06 });
  const kq = back(seg(t, tE - 0.2, tE + 0.4), 2.2);
  if (kq > 0) { ctx.save(); ctx.translate(960, 330 + Math.sin(t * 3) * 8); ctx.rotate(-0.08); ctx.scale(kq, kq); tag(ctx, 0, 0, 1, 'Expenses?', '', { w: 400, size: 60, seed: 3704, rot: 0, fill: PAL.mustardL }); text(ctx, '?', 260, 60, { font: '700 200px Oleo', fill: PAL.coral, plate: PAL.ink, off: [6, 6], align: 'center' }); ctx.restore(); }
  ctx.restore();
  cover(ctx, t, tEnd - 1.6);
}

// ---------------- a05a: Allen Key Office Stuff (desk, chair, two phones)
function allenKey(ctx, x, y, s, rot = 0, col = PAL.ink) {   // an L-shaped hex key
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ink(ctx, [[0, 0], [0, -90], [46, -90]], 18, { seed: 3800, taper: false, color: col });
  ctx.restore();
}
function officeShop(ctx, x, y, t) {   // the flat-pack store front: own colours, own logo
  shape(ctx, rect(x - 540, y - 500, 1080, 500), { fill: PAL.teal, line: 5, seed: 3810, grain: 0.35, shade: [{ pts: [[x + 320, y - 500], [x + 540, y - 500], [x + 540, y], [x + 320, y]], color: PAL.tealD, alpha: 0.5 }] });
  shape(ctx, rrect(x - 420, y - 670, 840, 150, 20), { fill: PAL.white, line: 5, seed: 3811, grain: 0.2 });
  text(ctx, 'ALLEN KEY', x + 50, y - 596, { font: '78px Slab', fill: PAL.coral, plate: PAL.coralD, off: [4, 4], align: 'center', maxW: 600 });
  text(ctx, 'OFFICE STUFF', x + 50, y - 548, { font: '600 34px Jost', fill: PAL.ink, align: 'center', track: 8, maxW: 600 });
  allenKey(ctx, x - 340, y - 560, 0.9, -0.3, PAL.mustardD);
  shape(ctx, rect(x - 120, y - 300, 240, 300), { fill: SKY, line: 4.5, seed: 3812, grain: 0.25 });
  ink(ctx, [[x, y - 300], [x, y]], 4, { seed: 3813 });
  [[-420], [260]].forEach(([dx], i) => shape(ctx, rrect(x + dx, y - 360, 160, 160, 12), { fill: PAL.mustardL, line: 4, seed: 3814 + i, grain: 0.25 }));
}
function flatBox(ctx, x, y, w, h, label, seed) {
  shape(ctx, rect(x - w / 2, y - h, w, h), { fill: PAL.kraft, line: 4, seed, grain: 0.4, shade: [{ pts: [[x + w / 2 - 30, y - h], [x + w / 2, y - h], [x + w / 2, y], [x + w / 2 - 30, y]], color: PAL.kraftD, alpha: 0.5 }] });
  if (label) text(ctx, label, x, y - h / 2 + 12, { font: '600 30px Jost', fill: PAL.ink, align: 'center', maxW: w - 20 });
}
function officeChair(ctx, x, y, s) {   // x,y = floor centre
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ink(ctx, [[-70, 0], [70, 0]], 10, { seed: 3820, taper: false }); ink(ctx, [[0, 0], [0, -120]], 12, { seed: 3821, taper: false });
  [-70, 70].forEach((dx, i) => shape(ctx, ellipse(dx, 4, 12, 12, 12), { fill: PAL.ink, line: 0, seed: 3822 + i, grain: 0, off: [0, 0] }));
  shape(ctx, rrect(-80, -150, 160, 34, 12), { fill: PAL.coral, line: 4, seed: 3824, grain: 0.3 });
  shape(ctx, rrect(40, -330, 44, 190, 14), { fill: PAL.coral, line: 4, seed: 3825, grain: 0.3, shade: [{ pts: [[60, -330], [90, -330], [90, -140], [60, -140]], color: PAL.coralD, alpha: 0.5 }] });
  ctx.restore();
}
function deskPhone(ctx, x, y, s, rot = 0) {   // a mobile phone lying on a surface or held up
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  shape(ctx, rrect(-30, -54, 60, 108, 12), { fill: PAL.ink, line: 0, seed: 3830, grain: 0.1, off: [0, 0] });
  shape(ctx, rrect(-23, -44, 46, 82, 6), { fill: PAL.blueL, line: 0, seed: 3831, grain: 0, off: [0, 0] });
  ctx.restore();
}
function sitChair(ctx, x, y, drop = 0) {   // an office chair at seated height for a person at (x, y) facing left (dir -1)
  ink(ctx, [[x - 80, y - 4], [x + 80, y - 4]], 10, { seed: 3880, taper: false }); ink(ctx, [[x + 10, y - 4], [x + 10, y - 228 + drop]], 14, { seed: 3881, taper: false });
  [-80, 80].forEach((dx, i) => shape(ctx, ellipse(x + dx, y, 12, 12, 12), { fill: PAL.ink, line: 0, seed: 3882 + i, grain: 0, off: [0, 0] }));
  shape(ctx, rrect(x + 52, y - 520 + drop, 46, 280, 14), { fill: PAL.coral, line: 4, seed: 3885, grain: 0.3, shade: [{ pts: [[x + 74, y - 520 + drop], [x + 104, y - 520 + drop], [x + 104, y - 236 + drop], [x + 74, y - 236 + drop]], color: PAL.coralD, alpha: 0.5 }] });
  shape(ctx, rrect(x - 110, y - 252 + drop, 200, 32, 12), { fill: PAL.coral, line: 4, seed: 3884, grain: 0.3 });
}
function sceneA05a(ctx, t) {
  const tS = ls('s1'), tP = ls('p1'), tG = ls('g1'), tEnd = TL.end;
  const cut1 = tS - 0.9, cut2 = tP - 0.8, cut3 = tG - 0.8;
  if (t < cut1 + 0.45) titleCard(ctx, t, 'Allen Key Office Stuff', 'SHOPPING FOR SUE', 'AUG');
  else if (t < cut2 + 0.45) {
    const tF = wt('s1', 'flat');
    ctx.save(); camT(ctx, { x: lerp(960, 1000, seg(t, cut1, cut2)), y: 520, z: 1.04 });
    building(ctx, t, { sign: 0 });
    officeShop(ctx, 1000, FY, t);
    const j = { ...JUNE, x: 440, dir: 1 }, su = { ...SUE, x: 1660, dir: -1 };
    person(ctx, j, t, { face: 'happy', look: [4, 0], armF: t > tF - 0.4 ? ik(j, 'F', 620, 700) : REST_F, handF: 'point' });
    person(ctx, su, t, { face: 'happy', look: [-4, 0], armB: SUE_B, handB: 'grip', prop: PENG });
    const kb = (i) => eo(seg(t, tF - 0.2 + i * 0.2, tF + 0.4 + i * 0.2));
    [[760, 300, 60, 'DESK'], [760, 300, 60, ''], [1240, 220, 50, 'CHAIR']].forEach(([bx, w, h, l], i) => { const k = kb(i); if (k > 0) flatBox(ctx, bx, FY - (i === 1 ? 60 : 0) - (1 - k) * 200, w, h, l, 3840 + i); });
    tag(ctx, 1290, 620, back(seg(t, tF - 0.1, tF + 0.5), 1.6), 'Flat-packed', 'one tiny key inside', { w: 360, seed: 3845, rot: 0.03, fill: PAL.mustardL });
    ctx.restore();
  } else if (t < cut3 + 0.45) {
    const tD = wt('p1', 'desk'), tC = wt('p1', 'chair'), tPh = wt('p1', 'phones'), tPay = wt('p1', 'pays');
    ctx.save(); camT(ctx, { x: 960, y: 540, z: lerp(1.0, 1.04, seg(t, cut2, cut3)) });
    plane(ctx, rect(-80, -80, W + 160, FY + 80), PAL.mustardL, { grain: 0.25 });
    plane(ctx, rect(-80, FY, W + 160, H - FY + 120), PAL.kraftL, { grain: 0.35 });
    ink(ctx, [[-60, FY], [W + 60, FY]], 5, { seed: 9, breaks: 0.35, color: PAL.kraftD });
    const kD = back(seg(t, tD - 0.3, tD + 0.3), 1.3), kC = back(seg(t, tC - 0.3, tC + 0.3), 1.3), kP = back(seg(t, tPh - 0.3, tPh + 0.3), 1.3);
    if (t > tD - 0.3) { ctx.save(); ctx.translate(560, FY); ctx.scale(kD, kD); ctx.translate(-560, -FY); table(ctx, 360, 760, 700); ctx.restore(); }
    if (t > tC - 0.3) officeChair(ctx, 1000, FY, kC);
    if (t > tPh - 0.3) { shape(ctx, rrect(1240, 700, 360, 30, 8), { fill: PAL.white, line: 4, seed: 3850, grain: 0.2 }); ink(ctx, [[1300, 730], [1300, FY]], 10, { seed: 3851, taper: false }); ink(ctx, [[1540, 730], [1540, FY]], 10, { seed: 3852, taper: false }); deskPhone(ctx, 1350, 650, kP, -0.1); deskPhone(ctx, 1490, 650, kP, 0.1); }
    tag(ctx, 560, 420, back(seg(t, tD, tD + 0.6), 1.6), 'Desk', '$150 + GST', { w: 260, seed: 3853, rot: -0.04 });
    tag(ctx, 1000, 420, back(seg(t, tC, tC + 0.6), 1.6), 'Chair', '$100 + GST', { w: 260, seed: 3854, rot: 0.04 });
    tag(ctx, 1420, 420, back(seg(t, tPh, tPh + 0.6), 1.6), 'Phone x 2', '$400 each + GST', { w: 300, seed: 3855, rot: -0.03 });
    bankCard(ctx, 1640, 240, back(seg(t, tPay - 0.5, tPay), 1.4), -0.06, t > tPay + 0.4 ? '$36,548.50' : '$37,703.50');
    ctx.restore();
  } else {
    const tB = wt('g1', 'builds'), tSc = wt('g1', 'screw'), tSit = wt('g1', 'sits'), tQ = wt('g1', 'expenses');
    ctx.save(); camT(ctx, { x: lerp(960, 990, seg(t, cut3, tEnd)), y: 540, z: 1.06 });
    room(ctx, t, { stool: false });
    const built = eio(seg(t, tB, tSc - 0.3));
    if (built < 1) { // parts on the floor, becoming a desk
      for (let i = 0; i < 4; i++) shape(ctx, rrect(520 + i * 40 * (1 - built), FY - 24 - i * 22 * (1 - built), 380, 22, 6), { fill: PAL.kraftL, line: 3.4, seed: 3860 + i, grain: 0.4, alpha: 1 - built });
    }
    if (built > 0) { ctx.save(); ctx.globalAlpha *= built; table(ctx, 520, 960, 700); ctx.restore(); }
    const j = { ...JUNE, x: 380, dir: 1 }, wr = t < tSc ? Math.sin(t * 12) * 0.3 : 0;
    person(ctx, j, t, { face: t > tSc ? 'wow' : 'focus', look: [4, 4], armF: ik(j, 'F', 540, 760), handF: 'grip' });
    if (t < tSit) allenKey(ctx, 552, 770, 0.6, wr);
    // the leftover screw
    if (t > tSc - 0.2) { const k = back(seg(t, tSc - 0.2, tSc + 0.4), 1.8); ctx.save(); ctx.translate(700, FY - 10); ctx.scale(k, k); shape(ctx, rrect(-6, -40, 12, 40, 3), { fill: '#8E96A3', line: 3, seed: 3870, grain: 0 }); shape(ctx, rrect(-16, -48, 32, 10, 3), { fill: '#8E96A3', line: 3, seed: 3871, grain: 0 }); ctx.restore(); tag(ctx, 700, 560, k, 'one left over', '', { w: 280, size: 40, seed: 3872, rot: -0.05 }); }
    const su = { ...SUE, x: 1180, dir: -1 };
    if (t > tSit - 0.3) { sitChair(ctx, 1230, FY, 105); } else officeChair(ctx, 1180, FY, 1);
    if (t > tSit - 0.3) person(ctx, { ...su, x: 1230, dir: -1, drop: 108 }, t, { sit: true, face: 'happy', look: [-4, 0], armF: ik({ ...su, x: 1230, y: su.y + 105 }, 'F', 1140, FY - 185), handF: 'flat', armB: SUE_B, handB: 'grip', prop: { kind: 'phone', hand: 'B', dx: 10, dy: -40 } });
    else person(ctx, { ...su, x: 1500 }, t, { face: 'happy', look: [-4, 0], armB: SUE_B, handB: 'grip', prop: PENG });
    deskPhone(ctx, 860, 680, built, 0.1);
    const kq = back(seg(t, tQ - 0.2, tQ + 0.4), 2);
    if (kq > 0) { tag(ctx, 1000, 250, kq, 'Expenses?', 'or something else?', { w: 420, size: 56, seed: 3873, rot: -0.03, fill: PAL.mustardL }); }
    ctx.restore();
    cover(ctx, t, tEnd - 1.6);
  }
  blockCut(ctx, t, cut1); blockCut(ctx, t, cut2); blockCut(ctx, t, cut3);
}

// ---------------- a06a: George's August run (140 kg in, 90 stools, 5 kg offcuts, 45 kg left)
function sceneA06a(ctx, t) {
  const tW = ls('w1'), tR = ls('r1'), tEnd = TL.end, cut1 = tW - 0.9;
  if (t < cut1 + 0.45) { titleCard(ctx, t, "George's August run", 'MAKING STOOLS', 'AUG'); blockCut(ctx, t, cut1); return; }
  const tShelf = wt('r1', 'shelf'), cut2 = tShelf - 0.9;
  if (t < cut2 + 0.45) {
    const tFo = wt('w1', 'forty'), tDel = wt('w1', 'delivery'), tAll = wt('w1', 'all'), tM = ls('m1'), tN = wt('m1', 'Ninety'), tO = wt('m1', 'offcuts'), tU = wt('r1', 'used'), tL = wt('r1', 'left');
    const run = t > tM && t < tR + 0.3;
    ctx.save(); camT(ctx, { x: lerp(960, 980, seg(t, cut1, cut2)), y: 540, z: 1.0 });
    room(ctx, t, { stool: false });
    belt(ctx, t, 100, 760, 826, run, 710); belt(ctx, t, 1160, 1840, 826, run, 730);
    // the pallet: 2 layers (40 kg) + 3 delivered (100 kg) = 5, down to 2 again (45 kg) by the end of the run
    const add = Math.floor(3 * clamp(seg(t, tDel - 0.2, tDel + 0.9) * 1.0001));
    const used = Math.floor(3 * eio(seg(t, tM + 0.4, tU)));
    const layers = 2 + add - used;
    for (let i = 0; i < layers; i++) shape(ctx, rrect(150 + (i % 2) * 10, FY - 34 * (i + 1), 260, 34, 6), { fill: i % 2 ? PAL.kraftL : PAL.kraft, line: 3.4, seed: 1081 + i, grain: 0.4 });
    if (run) for (let i = 0; i < 3; i++) { const x = 440 + ((t - tM) * 150 + i * 110) % 320; plank(ctx, x, 824, 750 + i * 4); }
    machine(ctx, t, run, { press: false });
    // stools ride out; the counter ticks to 90
    const n = Math.min(90, Math.floor(90 * eio(seg(t, tM + 0.3, tO + 0.4))));
    if (run) for (let i = 0; i < 3; i++) { const u = ((t - tM) * 0.5 + i / 3) % 1; stool(ctx, lerp(1180, 1820, u), 822, 0.42, t, false); }
    if (n > 0) badge(ctx, 1640, 500, 1, String(n), { r: 110, size: 72, dy: 4, sub: 'new stools', seed: 3900 });
    if (n === 90 && t < tO + 2) sparkles(ctx, t, 1640, 500, tO, 8, 160);
    // the offcut pile under the machine's outfeed
    const ko = back(seg(t, tO - 0.2, tO + 0.4), 1.6);
    if (ko > 0) { ctx.save(); ctx.translate(1240, FY); ctx.scale(ko, ko); shape(ctx, spline([[-70, 0], [-40, -34], [0, -46], [40, -30], [70, 0]], true, 5), { fill: PAL.kraftL, line: 3.4, seed: 3901, grain: 0.6 }); for (let i = 0; i < 5; i++) shape(ctx, rrect(-50 + i * 22, -40 + (i % 2) * 10, 26, 8, 2), { fill: PAL.kraft, line: 2, seed: 3902 + i, grain: 0.3 }); ctx.restore(); }
    tag(ctx, 1275, 690, ko, '5 kg', 'offcuts', { w: 200, seed: 3908, rot: 0.04 });
    const g = { ...GEORGE, x: 520, dir: 1 }, k = Math.sin(t * 5);
    person(ctx, g, t, { face: 'happy', look: [4, 0], armF: run ? ik(g, 'F', 600 + 30 * (k > 0), 790) : REST_F, armB: { a1: 2.25, a2: -1.45 }, handB: 'grip', prop: { kind: 'hammer', hand: 'B', rot: -0.4 } });
    const kk = (a) => back(seg(t, a - 0.1, a + 0.5), 1.6);
    const wtag = t < tDel - 0.2 ? ['40 kg', 'left from July'] : t < tAll - 0.2 ? ['+ 100 kg', 'August delivery'] : t < tL - 0.3 ? ['140 kg', 'in all'] : ['45 kg', 'left'];
    tag(ctx, 280, 640, kk(tFo), wtag[0], wtag[1], { w: 280, seed: 3909, rot: 0.04, fill: t > tAll - 0.2 && t < tL - 0.3 ? PAL.mustardL : PAL.white });
    tag(ctx, 960, 150, kk(tU), '95 kg used', '90 in stools + 5 offcuts', { w: 400, seed: 3910, rot: -0.03 });
    ctx.restore();
  } else {
    ctx.save(); camT(ctx, { x: lerp(1080, 1110, seg(t, cut2, tEnd)), y: 560, z: lerp(1.08, 1.12, seg(t, cut2, tEnd)) });
    room(ctx, t, { stool: false });
    stoolRack(ctx, 1420, FY - 10, 1, t);
    tag(ctx, 1420, FY - 480, back(seg(t, tShelf - 0.2, tShelf + 0.4), 1.6), '140 stools', '50 July + 90 August', { w: 380, seed: 3920, rot: 0.04, fill: PAL.mustardL });
    const g = { ...GEORGE, x: 800, dir: 1 };
    person(ctx, g, t, { face: 'happy', look: [4, -2], armF: ik(g, 'F', 1000, 560, 1), handF: 'point' });
    ctx.restore();
    cover(ctx, t, tEnd - 1.6);
  }
  blockCut(ctx, t, cut1); blockCut(ctx, t, cut2);
}

// ---------------- a07a: Sue's three orders, boxing, the Postal Service van, payment on delivery
function orderForm(ctx, x, y, k, store, col, seed, rot = 0) {
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
  shape(ctx, rect(-130, -170, 260, 340), { fill: PAL.white, line: 4.5, seed, grain: 0.2 });
  shape(ctx, rect(-130, -170, 260, 70), { fill: col, line: 0, seed: seed + 1, grain: 0.3 });
  text(ctx, store, 0, -122, { font: '40px Slab', fill: PAL.white, align: 'center', maxW: 230 });
  text(ctx, 'ORDER', 0, -50, { font: '600 28px Jost', fill: PAL.ink, align: 'center', track: 6 });
  text(ctx, '20', 0, 40, { font: '96px Slab', fill: PAL.ink, align: 'center' });
  text(ctx, 'stools', 0, 84, { font: '600 30px Jost', fill: PAL.coralD, align: 'center' });
  for (let i = 0; i < 2; i++) ink(ctx, [[-100, 116 + i * 22], [100 - i * 40, 116 + i * 22]], 2.4, { seed: seed + 2 + i, color: PAL.blueD, taper: false });
  ctx.restore();
}
function stoolBox(ctx, x, y, s, seed) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); shape(ctx, rect(-50, -70, 100, 70), { fill: PAL.kraft, line: 3.6, seed, grain: 0.4 }); ink(ctx, [[-50, -48], [50, -48]], 6, { seed: seed + 1, color: PAL.mustardD, taper: false }); stool(ctx, 0, -22, 0.12, 0, false); ctx.restore(); }
function postVan(ctx, x, y, t, moving, boxes) {   // a box van facing left; x = front
  const r = moving ? t * 9 : 0;
  shape(ctx, rrect(x + 170, y - 380, 560, 300, 16), { fill: PAL.white, line: 5, seed: 3950, grain: 0.3, shade: [{ pts: [[x + 620, y - 380], [x + 730, y - 380], [x + 730, y - 80], [x + 620, y - 80]], color: PAL.paperDD, alpha: 0.6 }] });
  shape(ctx, rect(x + 170, y - 230, 560, 40), { fill: PAL.teal, line: 0, seed: 3951, grain: 0.3 });
  text(ctx, 'POSTAL SERVICE', x + 450, y - 270, { font: '46px Slab', fill: PAL.tealD, align: 'center', maxW: 500 });
  shape(ctx, rrect(x, y - 300, 190, 220, 24), { fill: PAL.mustard, line: 5, seed: 3952, grain: 0.35, shade: [{ pts: [[x + 120, y - 300], [x + 190, y - 300], [x + 190, y - 80], [x + 120, y - 80]], color: PAL.mustardD, alpha: 0.5 }] });
  shape(ctx, rrect(x + 22, y - 276, 100, 90, 12), { fill: SKY, line: 4, seed: 3953, grain: 0.2 });
  shape(ctx, rrect(x, y - 96, 740, 22, 6), { fill: PAL.ink, line: 0, off: [0, 0], grain: 0 });
  [x + 90, x + 600].forEach((wx, i) => { shape(ctx, ellipse(wx, y - 30, 40, 40, 20), { fill: PAL.ink, line: 0, off: [0, 0], grain: 0 }); shape(ctx, ellipse(wx, y - 30, 16, 16, 12), { fill: PAL.chrome, line: 0, off: [0, 0], grain: 0 }); ink(ctx, [[wx, y - 30], [wx + Math.cos(r) * 28, y - 30 + Math.sin(r) * 28]], 4, { seed: 3954 + i, color: PAL.white, taper: false }); });
}
function sceneA07a(ctx, t) {
  const tO = ls('o1'), tP = ls('p1'), tC = ls('c1'), tEnd = TL.end;
  const cut1 = tO - 0.9, cut2 = tP - 0.8, cut3 = tC - 0.8;
  if (t < cut1 + 0.45) titleCard(ctx, t, "Sue's three orders", 'THE FIRST SALES', 'AUG');
  else if (t < cut2 + 0.45) {
    const tBack = wt('o1', 'back'), t1 = wt('o1', 'Mart'), t2 = wt('o1', 'Kay'), t3 = wt('o1', 'Man');
    ctx.save(); camT(ctx, { x: 960, y: 540, z: lerp(1.0, 1.04, seg(t, cut1, cut2)) });
    room(ctx, t, { stool: false });
    const walk = eio(seg(t, cut1 + 0.3, tBack + 0.4)), su = { ...SUE, x: lerp(2100, 1660, walk), dir: -1 }, j = { ...JUNE, x: 330, dir: 1 };
    person(ctx, j, t, { face: t > t1 ? 'happy' : 'neutral', look: [4, 0] });
    person(ctx, su, t, { face: 'happy', look: [-4, 0], armB: SUE_B, handB: 'grip', prop: PENG, armF: t > t1 - 0.4 ? ik(su, 'F', 1500, 600) : REST_F, handF: 'open' });
    const kk = (a) => back(seg(t, a - 0.2, a + 0.4), 1.4);
    orderForm(ctx, 760, 480, kk(t1), 'O MART', PAL.coral, 3960, -0.05);
    orderForm(ctx, 1050, 470, kk(t2), 'KAY MART', PAL.blue, 3965, 0.03);
    orderForm(ctx, 1340, 480, kk(t3), 'MAN SHOP', PAL.avocadoD, 3970, -0.02);
    ctx.restore();
  } else if (t < cut3 + 0.45) {
    const tBox = wt('p1', 'box'), tV = wt('p1', 'van'), tA = wt('p1', 'away');
    const arrive = eio(seg(t, tBox + 0.6, tV - 0.1)), leave = eio(seg(t, tA - 0.2, tA + 1.6));
    const vx = lerp(2100, 1000, arrive) - leave * 1500, loaded = t > tV + 0.4;
    ctx.save(); camT(ctx, { x: 980, y: 470, z: 1.06 });
    building(ctx, t, { sign: 1 });
    postVan(ctx, vx, FY + 4, t, (arrive > 0 && arrive < 1) || leave > 0, loaded);
    // the pile of boxes on the footpath, shrinking as the van is loaded
    const nb = loaded ? 0 : Math.min(12, Math.floor(12 * seg(t, tBox - 0.3, tBox + 1.4)));
    for (let i = 0; i < nb; i++) stoolBox(ctx, 740 + (i % 4) * 100, FY - Math.floor(i / 4) * 70, 1.0, 3980 + i);
    const j = { ...JUNE, x: 560, dir: 1 }, su = { ...SUE, x: 1180, dir: -1 };
    if (leave <= 0.1) { person(ctx, j, t, { face: 'happy', look: [4, 0] }); }
    if (vx > 1100 || leave > 0) person(ctx, su, t, { face: 'happy', look: [-4, 0], armB: SUE_B, handB: 'grip', prop: PENG });
    if (leave > 0.1) person(ctx, j, t, { face: 'happy', look: [-2, 0], armF: ik(j, 'F', 700, 420), handF: 'open' });
    tag(ctx, 1500, 180, back(seg(t, tBox - 0.1, tBox + 0.5), 1.6), '60 stools', '3 x 20, boxed', { w: 340, seed: 3995, rot: 0.03, fill: PAL.mustardL });
    ctx.restore();
  } else {
    const tPay = wt('c1', 'pay'), tSix = wt('c1', 'Sixty'), tCome = wt('c1', 'comes');
    ctx.save(); camT(ctx, { x: lerp(960, 990, seg(t, cut3, tEnd)), y: 540, z: 1.04 });
    room(ctx, t, { stool: false });
    const j = { ...JUNE, x: 420, dir: 1 }, su = { ...SUE, x: 1500, dir: -1 };
    person(ctx, j, t, { face: t > tCome ? 'happy' : 'focus', look: [4, 0], armF: t > tPay - 0.4 ? ik(j, 'F', 560, 640) : REST_F, handF: 'grip' });
    person(ctx, su, t, { face: 'happy', look: [-4, 0], armB: SUE_B, handB: 'grip', prop: PENG });
    bankCard(ctx, 640, 600, back(seg(t, tPay - 0.4, tPay + 0.2), 1.4), -0.06, t > tCome + 0.4 ? '$38,528.50' : '$36,548.50');
    tag(ctx, 1000, 360, back(seg(t, tSix - 0.1, tSix + 0.5), 1.6), '60 x $30', '= $1,800 + $180 GST', { w: 400, seed: 3996, rot: -0.03 });
    badge(ctx, 1080, 640, back(seg(t, tCome + 0.3, tCome + 1.0), 1.8), '+$1,980', { r: 130, size: 56, dy: 18, seed: 3997 });
    if (t > tCome) sparkles(ctx, t, 1080, 640, tCome + 0.3, 8, 170);
    ctx.restore();
    cover(ctx, t, tEnd - 1.6);
  }
  blockCut(ctx, t, cut1); blockCut(ctx, t, cut2); blockCut(ctx, t, cut3);
}

// ================================================================ the frame
// ---------------- a08a: 31 August, evening: June's month-end worksheet, four things the bills don't tell her
function calcPad(ctx, x, y, k, disp) {   // a pocket calculator
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  shape(ctx, rrect(-80, -120, 160, 240, 18), { fill: PAL.ink, line: 4, seed: 4100, grain: 0.2 });
  shape(ctx, rrect(-62, -102, 124, 54, 8), { fill: '#CDEBD1', line: 3, seed: 4101, grain: 0.1 });
  text(ctx, disp, 54, -62, { font: '40px Slab', fill: PAL.ink, align: 'right', maxW: 110 });
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) shape(ctx, rrect(-58 + c * 42, -32 + r * 36, 32, 26, 6), { fill: c === 2 && r === 3 ? PAL.coral : PAL.white, line: 2, seed: 4110 + r * 3 + c, grain: 0 });
  ctx.restore();
}
function worksheet(ctx, x, y, k, n) {   // June's worksheet on the table: n lines filled in
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(-0.05); ctx.scale(k, k);
  shape(ctx, rect(-150, -100, 300, 200), { fill: PAL.white, line: 4, seed: 4120, grain: 0.15 });
  text(ctx, 'WORKSHEET', 0, -64, { font: '600 26px Jost', fill: PAL.ink, align: 'center', track: 3 });
  for (let i = 0; i < 4; i++) { ink(ctx, [[-120, -30 + i * 34], [120, -30 + i * 34]], 2, { seed: 4121 + i, taper: false, color: PAL.blueL }); if (i < n) { text(ctx, String(i + 1), -112, -36 + i * 34, { font: '600 22px Jost', fill: PAL.coralD }); ink(ctx, [[-90, -40 + i * 34], [60 - i * 20, -40 + i * 34]], 3, { seed: 4130 + i, taper: false }); } }
  ctx.restore();
}
function sceneA08a(ctx, t) {
  const tW = ls('w1'), tEnd = TL.end, cut1 = tW - 0.9;
  if (t < cut1 + 0.45) { titleCard(ctx, t, "June's worksheet", 'MONTH END, 31 AUGUST', 'AUG'); blockCut(ctx, t, cut1); return; }
  const tB = ls('b1'), tM = ls('m1'), tS = ls('s1'), tWd = wt('s1', 'forty'), tC = ls('c1'), tN = wt('c1', 'Ninety'), tE = ls('e1'), tQ = wt('e1', 'Where'), tFour = wt('w1', 'four');
  ctx.save(); camT(ctx, { x: lerp(940, 980, seg(t, cut1, tEnd)), y: 540, z: lerp(1.0, 1.04, seg(t, cut1, tEnd)) });
  room(ctx, t, { stool: false });
  table(ctx, 120, 820, 700);
  const n = (t > tB) + (t > tM) + (t > tS) + (t > tC);
  worksheet(ctx, 470, 640, back(seg(t, cut1 + 0.6, cut1 + 1.2), 1.4), n);
  folder(ctx, 230, 650, 0.45, 'SUPPORTING DOCUMENTS');
  const j = { ...JUNE, x: 700, dir: -1 };
  person(ctx, j, t, { face: t > tQ ? 'focus' : 'happy', look: t > tB - 0.2 ? [5, -2] : [-4, 3], armF: t > tC - 0.2 && t < tE ? ik(j, 'F', 560, 640) : REST_F, handF: 'point' });
  // the four things, in a 2 x 2 grid, each numbered
  const kk = a => back(seg(t, a - 0.1, a + 0.5), 1.5);
  const cells = [[1020, 380], [1480, 380], [1020, 720], [1480, 720]];
  const ks = [kk(tB), kk(tM), kk(tS), kk(tC)];
  cells.forEach(([x, y], i) => {
    const k = ks[i]; if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.rotate([-0.03, 0.02, 0.025, -0.02][i]); ctx.scale(k, k);
    shape(ctx, rrect(-210, -150, 420, 300, 22), { fill: i === 3 ? PAL.mustardL : PAL.white, line: 5, seed: 4160 + i, grain: 0.2 });
    if (i === 0) { drawStatement(ctx, -110, 10, 0.3, { rot: -0.06, detail: 0 }); text(ctx, '+$201', 85, 0, { font: '64px Slab', fill: GREEND, align: 'center', maxW: 220 }); text(ctx, 'deposit interest', 85, 50, { font: '600 28px Jost', fill: PAL.ink, align: 'center', maxW: 220 }); }
    if (i === 1) { deskPhone(ctx, -130, 20, 1.3, -0.1); text(ctx, '1 month', 60, -10, { font: '58px Slab', fill: PAL.ink, align: 'center', maxW: 260 }); text(ctx, 'older', 60, 50, { font: '58px Slab', fill: PAL.ink, align: 'center' }); text(ctx, 'machine and phones', 0, 120, { font: '600 26px Jost', fill: PAL.inkSoft, align: 'center', maxW: 380 }); }
    if (i === 2) { stoolRack(ctx, -95, 115, 0.3, t); text(ctx, '80 stools', 95, -30, { font: '52px Slab', fill: PAL.ink, align: 'center', maxW: 210 }); if (t > tWd - 0.2) text(ctx, '45 kg wood', 95, 40, { font: '600 34px Jost', fill: PAL.ink, align: 'center', maxW: 210 }); text(ctx, "George's count", 95, 110, { font: '600 26px Jost', fill: PAL.inkSoft, align: 'center', maxW: 210 }); }
    if (i === 3) { calcPad(ctx, -115, 10, 0.95, t > tN - 0.3 ? '90' : '1800'); text(ctx, '$90', 90, -10, { font: '72px Slab', fill: PAL.coralD, align: 'center' }); text(ctx, "Sue's bonus", 90, 50, { font: '600 30px Jost', fill: PAL.ink, align: 'center', maxW: 220 }); text(ctx, 'paid in Sept.', 90, 100, { font: '600 26px Jost', fill: PAL.inkSoft, align: 'center', maxW: 220 }); }
    ctx.restore();
    badge(ctx, x - 200, y - 140, k * 0.55, String(i + 1), { r: 50, size: 52, dy: 3, seed: 4150 + i });
  });
  if (t > tFour - 0.2 && t < tB - 0.2) tag(ctx, 1340, 560, back(seg(t, tFour - 0.2, tFour + 0.4), 1.6), '4 things', "the bills don't tell", { w: 380, size: 52, seed: 4155, rot: -0.03, fill: PAL.mustardL });
  if (t > tQ) { const kq = back(seg(t, tQ - 0.1, tQ + 0.5), 2.2); ctx.save(); ctx.translate(1250, 520 + Math.sin(t * 3) * 8); ctx.rotate(0.12); ctx.scale(kq, kq); text(ctx, '?', 0, 60, { font: '700 220px Oleo', fill: PAL.coral, plate: PAL.ink, off: [6, 6], align: 'center' }); ctx.restore(); }
  ctx.restore();
  ctx.fillStyle = 'rgba(40,40,90,0.14)'; ctx.fillRect(0, 0, W, H);   // evening
  cover(ctx, t, tEnd - 1.6);
}

// ---------------- a09a: did August make money? the scoreboard and the owners' jar
function augBoard(ctx, x, y, k, o) {   // centre-top at (x, y); o = { kIn, kOut, kRes }
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  shape(ctx, rrect(-400, 0, 800, 520, 30), { fill: PAL.white, line: 6, seed: 4200, grain: 0.2 });
  shape(ctx, rrect(-376, 22, 752, 90, 22), { fill: PAL.coral, line: 0, seed: 4201, grain: 0.3 });
  text(ctx, 'AUGUST', 0, 88, { font: '72px Slab', fill: PAL.white, align: 'center', track: 6 });
  ink(ctx, [[0, 130], [0, 370]], 4, { seed: 4202, taper: false });
  text(ctx, 'IN', -200, 170, { font: '600 34px Jost', fill: GREEND, align: 'center', track: 4 });
  text(ctx, 'OUT', 200, 170, { font: '600 34px Jost', fill: PAL.coralD, align: 'center', track: 4 });
  if (o.kIn > 0) { ctx.save(); ctx.translate(-200, 250); ctx.scale(o.kIn, o.kIn); text(ctx, '$2,001', 0, 0, { font: '64px Slab', fill: PAL.ink, align: 'center' }); text(ctx, 'sales 1,800 + interest 201', 0, 56, { font: '600 24px Jost', fill: PAL.inkSoft, align: 'center', maxW: 340 }); ctx.restore(); }
  if (o.kOut > 0) { ctx.save(); ctx.translate(200, 250); ctx.scale(o.kOut, o.kOut); text(ctx, '$1,810', 0, 0, { font: '64px Slab', fill: PAL.ink, align: 'center' }); text(ctx, 'wood 61 + expenses 1,749', 0, 56, { font: '600 24px Jost', fill: PAL.inkSoft, align: 'center', maxW: 340 }); ctx.restore(); }
  ink(ctx, [[-360, 386], [360, 386]], 4, { seed: 4203, taper: false });
  if (o.kRes > 0) {
    shape(ctx, rrect(-360, 402, 720, 96, 18), { fill: GREEN, line: 0, seed: 4204, grain: 0.3, alpha: clamp(o.kRes) });
    ctx.save(); ctx.translate(0, 474); ctx.scale(o.kRes, o.kRes); text(ctx, 'PROFIT  $191', 0, 0, { font: '68px Slab', fill: PAL.white, align: 'center' }); ctx.restore();
  }
  ctx.restore();
}
function sceneA09a(ctx, t) {
  const tS = ls('s1'), tEnd = TL.end, cut1 = tS - 0.9;
  if (t < cut1 + 0.45) { titleCard(ctx, t, 'Did August make money?', 'THE AUGUST RESULTS', 'AUG'); blockCut(ctx, t, cut1); return; }
  const tIn = wt('s1', 'In'), tOut = wt('s1', 'Out'), tP = ls('p1'), tPr = wt('p1', 'profit'), tF = wt('p1', 'first'), tJ = ls('j1'), tGr = wt('j1', 'grows'), tL = wt('j1', 'Let');
  ctx.save(); camT(ctx, { x: 960, y: 540, z: lerp(1.0, 1.03, seg(t, cut1, tEnd)) });
  room(ctx, t, { stool: false });
  const mv = eio(seg(t, tJ - 0.4, tJ + 0.5));
  const bx = lerp(960, 720, mv), bk = lerp(1, 0.72, mv) * back(seg(t, cut1 + 0.4, cut1 + 1.0), 1.3);
  augBoard(ctx, bx, lerp(120, 200, mv), bk, { kIn: back(seg(t, tIn - 0.1, tIn + 0.5), 1.5), kOut: back(seg(t, tOut - 0.1, tOut + 0.5), 1.5), kRes: back(seg(t, tPr - 0.2, tPr + 0.4), 1.5) });
  if (t > tPr && t < tJ) confetti(ctx, t, tPr + 0.1, 50);
  const j = { ...JUNE, x: 260, dir: 1 }, su = { ...SUE, x: 1700, dir: -1 };
  person(ctx, j, t, { face: 'happy', look: [5, -3], armF: t > tF - 0.2 && t < tJ ? ik(j, 'F', 420, 420, 1) : REST_F, handF: 'point' });
  person(ctx, su, t, { face: t > tPr ? 'wow' : 'happy', look: [-5, -3], armB: SUE_B, handB: 'grip', prop: PENG });
  // the owners' jar fills a little: 99,035 -> 99,226
  const kj = back(seg(t, tJ - 0.1, tJ + 0.5), 1.4), gr = seg(t, tGr - 0.2, tGr + 1.0);
  ownersJar(ctx, 1300, FY - 4, 0.75 + 0.1 * gr, gr > 0.6 ? '$99,226' : '$99,035', kj);
  if (kj > 0) for (let i = 0; i < 4; i++) { const u = seg(t, tGr - 0.3 + i * 0.2, tGr + 0.4 + i * 0.2); if (u > 0 && u < 1) shape(ctx, ellipse(1300 + (i - 1.5) * 30, lerp(FY - 520, FY - 330, u), 22, 10, 16), { fill: GREEN, line: 3, seed: 4210 + i, grain: 0.2, alpha: 1 - u * 0.5 }); }
  tag(ctx, 1320, 260, back(seg(t, tGr + 0.6, tGr + 1.2), 1.6) * (1 - seg(t, tL - 0.3, tL)), '+$191', 'equity grows', { w: 260, size: 50, seed: 4215, rot: 0.04, fill: '#CDEBD1' });
  ctx.restore();
  cover(ctx, t, tEnd - 1.6);
}

// ---------------- a09c: the September close: profit up, cash down
function sceneA09c(ctx, t) {
  const tPr = wt('h1', 'profit'), tB = wt('h1', 'bank'), tC = ls('c1'), tUp = wt('c1', 'Profit'), tN = ls('n1'), tSe = wt('n1', 'September'), tEnd = TL.end;
  ctx.save(); camT(ctx, { x: lerp(960, 990, seg(t, 0, tEnd)), y: 540, z: lerp(1.0, 1.06, seg(t, 0, tEnd)) });
  room(ctx, t, { stool: false });
  const j = { ...JUNE, x: 520, dir: 1 }, shock = t > tC + 0.6;
  person(ctx, j, t, { face: shock ? 'wow' : 'happy', look: t > tB - 0.2 ? [5, -2] : [4, -4], armF: t > tPr - 0.2 && t < tB ? ik(j, 'F', 780, 400, 1) : REST_F, handF: 'point' });
  resultCard(ctx, 980, 420, back(seg(t, tPr - 0.1, tPr + 0.5), 1.6), 'PROFIT $191', 'in August', { seed: 4220, rot: -0.04, fill: '#CDEBD1', w: 440, size: 62 });
  const kb = back(seg(t, tB - 0.1, tB + 0.5), 1.4), cnt = eio(seg(t, tC - 0.1, tC + 1.3));
  bankBal(ctx, 1420, 660, kb, lerp(99122, 98896.5, cnt), seg(t, tC + 1.0, tC + 1.4));
  if (t > tC + 1.0) { const ka = back(seg(t, tC + 1.0, tC + 1.5), 1.6); ctx.save(); ctx.translate(1790, 660); ctx.scale(ka, ka); arrow(ctx, [0, -90], [0, 90], { w: 12, head: 46, bend: 0, color: PAL.ink, fill: PAL.coral, seed: 4221 }); ctx.restore(); }
  if (t > tUp) { const kq = back(seg(t, tUp - 0.1, tUp + 0.5), 2.2); ctx.save(); ctx.translate(1300, 300 + Math.sin(t * 3) * 8); ctx.rotate(0.12); ctx.scale(kq, kq); text(ctx, '?', 0, 60, { font: '700 200px Oleo', fill: PAL.coral, plate: PAL.ink, off: [6, 6], align: 'center' }); ctx.restore(); }
  tag(ctx, 920, 830, back(seg(t, tSe - 0.3, tSe + 0.3), 1.6), 'Next: September', 'where did the money go?', { w: 460, size: 50, seed: 4222, rot: -0.03, fill: PAL.mustardL });
  ctx.restore();
  cover(ctx, t, tEnd - 1.6);
}

// ================================================================ SEPTEMBER (Episode 4), part 1: ids p01 .. p05c
function calendarS(ctx, x, y, k, label, day, circ) {   // a wall calendar with one day circled
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  shape(ctx, rect(-170, -150, 340, 300), { fill: PAL.white, line: 4.5, seed: 3010, grain: 0.2 });
  shape(ctx, rect(-170, -150, 340, 70), { fill: PAL.coral, line: 0, seed: 3011, grain: 0.3 });
  text(ctx, label, 0, -100, { font: '46px Slab', fill: PAL.white, align: 'center' });
  for (let d = 1; d <= (label === 'OCTOBER' ? 31 : 30); d++) { const c = (d - 1) % 7, r = Math.floor((d - 1) / 7); text(ctx, String(d), -140 + c * 46, -40 + r * 40, { font: '600 22px Jost', fill: PAL.inkSoft, align: 'center' }); }
  if (circ > 0) { const c = (day - 1) % 7, r = Math.floor((day - 1) / 7); ink(ctx, subpath(ellipse(-140 + c * 46, -48 + r * 40, 30, 22, 30), clamp(circ)), 5, { seed: 3012, color: PAL.coralD, taper: false }); }
  ctx.restore();
}
function questionMark(ctx, t, x, y, k, rot = 0.12, size = 200) {
  if (k <= 0) return; ctx.save(); ctx.translate(x, y + Math.sin(t * 3) * 8); ctx.rotate(rot); ctx.scale(k, k);
  text(ctx, '?', 0, size * 0.3, { font: `700 ${size}px Oleo`, fill: PAL.coral, plate: PAL.ink, off: [6, 6], align: 'center' }); ctx.restore();
}
// ---------------- p01: 1 September
function sceneP01(ctx, t) {
  const tPr = wt('o1', 'profit'), tB = wt('o2', 'bank'), tC = wt('o2', 'down'), tH = wt('o2', 'Profit'), t3 = ls('o3'), tTh = wt('o3', 'thirtieth'), tEnd = TL.end;
  const cut1 = ls('o1') - 0.7;
  if (t < cut1 + 0.45) { titleCard(ctx, t, 'September', 'WHERE DID THE CASH GO?', 'SEP'); blockCut(ctx, t, cut1); return; }
  ctx.save(); camT(ctx, { x: lerp(960, 980, seg(t, cut1, tEnd)), y: 540, z: lerp(1.0, 1.06, seg(t, cut1, tEnd)) });
  room(ctx, t, { stool: false });
  calendarS(ctx, 250, 330, back(seg(t, cut1 + 0.3, cut1 + 0.9), 1.4), 'SEPTEMBER', 30, seg(t, tTh, tTh + 0.8));
  const j = { ...JUNE, x: 560, dir: 1 }, shock = t > tC + 0.3;
  person(ctx, j, t, { face: shock ? 'wow' : 'happy', look: t > tB - 0.2 ? [5, -2] : [4, -4], armF: t > tPr - 0.2 && t < tB ? ik(j, 'F', 800, 430, 1) : REST_F, handF: 'point' });
  resultCard(ctx, 1000, 440, back(seg(t, tPr - 0.1, tPr + 0.5), 1.6), 'PROFIT $191', 'in August', { seed: 3992, rot: -0.04, fill: '#CDEBD1', w: 440, size: 62 });
  if (t > tPr + 0.3 && t < tB) confetti(ctx, t, tPr + 0.3, 30);
  const kb = back(seg(t, tB - 0.1, tB + 0.5), 1.4), cnt = eio(seg(t, tC - 0.2, tC + 1.2));
  bankBal(ctx, 1420, 660, kb, lerp(99122, 98896.5, cnt), seg(t, tC + 0.9, tC + 1.3));
  if (t > tC + 0.9) { const ka = back(seg(t, tC + 0.9, tC + 1.4), 1.6); ctx.save(); ctx.translate(1790, 660); ctx.scale(ka, ka); arrow(ctx, [0, -90], [0, 90], { w: 12, head: 46, bend: 0, color: PAL.ink, fill: PAL.coral, seed: 3994 }); ctx.restore(); }
  questionMark(ctx, t, 1300, 300, t > tH ? back(seg(t, tH - 0.1, tH + 0.5), 2.2) : 0);
  tag(ctx, 920, 830, back(seg(t, t3 + 1.6, t3 + 2.2), 1.6), 'Where did', 'the money go?', { w: 420, size: 46, seed: 3993, rot: -0.03, fill: PAL.mustardL });
  ctx.restore();
  cover(ctx, t, tEnd - 1.6);
}
// ---------------- p02a: June matches the bank statement to the paid bills
const SROWS = [['Rent', '-220.00'], ['Wood', '-110.00'], ['Electricity', '-60.50'], ['Wages', '-800.00'], ['Desk and chair', '-275.00'], ['Phones', '-880.00'], ['Shipping', '-33.00'], ['Loan interest', '-28.00'], ['Three stores paid', '+1,980.00']];
function augStatement(ctx, cx, cy, k, ticks, ghost) {   // ticks: progress 0..1 per row; ghost: the missing super row
  if (k <= 0) return; const w = 640, h = 760;
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(0.012); ctx.scale(k, k);
  shape(ctx, rect(-w / 2, -h / 2, w, h), { fill: PAL.white, line: 5, seed: 4400, grain: 0.2, breaks: 0.1 });
  shape(ctx, rect(-w / 2, -h / 2, w, 100), { fill: PAL.teal, line: 0, seed: 4401, grain: 0.3 });
  text(ctx, 'BANK OF PROMISES', 0, -h / 2 + 50, { font: '44px Slab', fill: PAL.white, plate: PAL.tealDD, off: [3, 3], align: 'center' });
  text(ctx, 'STATEMENT: AUGUST', 0, -h / 2 + 86, { font: '500 24px Jost', fill: PAL.white, align: 'center', track: 5 });
  SROWS.forEach(([a, b], i) => {
    const y = -h / 2 + 168 + i * 62;
    text(ctx, a, -w / 2 + 36, y, { font: '500 32px Jost', fill: PAL.ink });
    text(ctx, b, w / 2 - 110, y, { font: '600 32px Jost', fill: b[0] === '+' ? GREEND : PAL.ink, align: 'right' });
    ink(ctx, [[-w / 2 + 30, y + 22], [w / 2 - 30, y + 22]], 2, { seed: 4410 + i, taper: false, color: PAL.blueL });
    if (ticks[i] > 0) tick(ctx, w / 2 - 56, y - 10, 0.62, ticks[i]);
  });
  if (ghost > 0) {
    const y = -h / 2 + 168 + SROWS.length * 62; ctx.save(); ctx.globalAlpha *= clamp(ghost);
    dashed(ctx, [[-w / 2 + 28, y - 34], [w / 2 - 28, y - 34], [w / 2 - 28, y + 24], [-w / 2 + 28, y + 24], [-w / 2 + 28, y - 34]], 4, 14, 9, 0, PAL.coralD);
    text(ctx, 'Super?', -w / 2 + 40, y, { font: '600 34px Jost', fill: PAL.coralD }); text(ctx, '?', w / 2 - 110, y, { font: '700 40px Jost', fill: PAL.coralD, align: 'right' }); ctx.restore();
  }
  ctx.restore();
}
function sceneP02a(ctx, t) {
  const tM = ls('m1'), tS = ls('s1'), tH = ls('h1'), tEnd = TL.end, cut1 = tM - 0.9;
  if (t < cut1 + 0.45) { titleCard(ctx, t, 'Where did it go?', 'JUNE CHECKS THE BANK', 'SEP'); blockCut(ctx, t, cut1); return; }
  ctx.save(); camT(ctx, { x: 960, y: 540, z: lerp(1.0, 1.04, seg(t, cut1, tEnd)) });
  room(ctx, t, { stool: false }); table(ctx, 140, 900, 760);
  const keys = [['m1', 'Rent'], ['m1', 'Wood'], ['m1', 'Electricity'], ['m1', 'Wages'], ['m1', 'desk'], ['m1', 'phones'], ['m1', 'matches'], ['m1', 'matches'], ['s1', 'stores']];
  const ticks = keys.map(([id, key], i) => seg(t, wt(id, key) + 0.35 + (i === 7 ? 0.45 : 0), wt(id, key) + 0.8 + (i === 7 ? 0.45 : 0)));
  augStatement(ctx, 1380, 500, back(seg(t, cut1 + 0.5, cut1 + 1.2), 1.3) * 0.98, ticks, seg(t, tH + 1.2, tH + 1.7));
  [['RENT', PAL.plum], ['WOOD', PAL.avocadoD], ['POWER', PAL.mustardD]].forEach(([h, c], i) => { const k = back(seg(t, cut1 + 0.7 + i * 0.15, cut1 + 1.3 + i * 0.15), 1.4); bill(ctx, 330 + i * 120, 600 - i * 10, k * 0.46, { head: h, color: c, lines: [['', ''], ['', '']], total: 'paid', seed: 4440 + i * 5, rot: (i - 1) * 0.08 }); });
  const j = { ...JUNE, x: 640, dir: 1 }, last = t > tH;
  person(ctx, j, t, { face: last ? 'wow' : 'focus', look: [5, 0], armF: t > tM ? ik(j, 'F', 1020, 470, 1) : REST_F, handF: 'point' });
  if (t > tH + 0.9) questionMark(ctx, t, 760, 250, back(seg(t, tH + 0.9, tH + 1.4), 2.2), -0.1, 170);
  ctx.restore();
  cover(ctx, t, tEnd - 1.6);
}
// ---------------- p03a: profit is not cash
function sceneP03a(ctx, t) {
  const tC = ls('c1'), tPr = wt('c1', 'profit'), tCa = wt('c1', 'cash'), tW = wt('c1', 'wants'), tEnd = TL.end, cut1 = tC - 0.9;
  if (t < cut1 + 0.45) { titleCard(ctx, t, 'Profit is not cash', 'TWO NUMBERS, TWO STORIES', 'SEP'); blockCut(ctx, t, cut1); return; }
  ctx.save(); camT(ctx, { x: 960, y: 540, z: lerp(1.0, 1.05, seg(t, cut1, tEnd)) });
  room(ctx, t, { stool: false });
  const j = { ...JUNE, x: 360, dir: 1 };
  person(ctx, j, t, { face: t > tW ? 'focus' : 'happy', look: [4, -2], armF: REST_F });
  resultCard(ctx, 820, 560, back(seg(t, tPr - 0.1, tPr + 0.5), 1.6), 'PROFIT', '$191', { seed: 4500, rot: -0.05, fill: '#CDEBD1', w: 400, size: 64 });
  resultCard(ctx, 1500, 560, back(seg(t, tCa - 0.1, tCa + 0.5), 1.6), 'CASH FROM WORK', '$654.50', { seed: 4501, rot: 0.05, fill: PAL.blueL, w: 560, size: 56 });
  if (t > tW - 0.2) { const k = back(seg(t, tW - 0.2, tW + 0.4), 2.2); ctx.save(); ctx.translate(1160, 520); ctx.rotate(-0.1); ctx.scale(k, k); text(ctx, 'vs', 0, 70, { font: '160px Slab', fill: PAL.coral, plate: PAL.ink, off: [6, 6], align: 'center' }); ctx.restore(); }
  ctx.restore();
  cover(ctx, t, tEnd - 1.6);
}
// ---------------- p04a: the two rules
function bookProp(ctx, x, y, k, l1, l2) {
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(-0.04); ctx.scale(k, k);
  shape(ctx, rrect(-190, -130, 380, 260, 14), { fill: PAL.plum, line: 5, seed: 4600, grain: 0.3 });
  shape(ctx, rrect(-160, -100, 320, 200, 10), { fill: PAL.mustardL, line: 3, seed: 4601, grain: 0.2 });
  text(ctx, l1, 0, -20, { font: '60px Slab', fill: PAL.ink, align: 'center', maxW: 300 });
  text(ctx, l2, 0, 40, { font: '600 24px Jost', fill: PAL.coralD, align: 'center', maxW: 300 });
  ctx.restore();
}
function sceneP04a(ctx, t) {
  const tR1 = ls('r1'), tA = wt('r1', 'asset'), tL = wt('r1', 'line'), tR2 = ls('r2'), tOur = wt('r2', 'Our'), tStd = wt('r2', 'standard'), tEnd = TL.end, cut1 = tR1 - 0.9;
  if (t < cut1 + 0.45) { titleCard(ctx, t, 'Expense or asset?', 'JUNE LOOKS IT UP', 'SEP'); blockCut(ctx, t, cut1); return; }
  ctx.save(); camT(ctx, { x: 960, y: 540, z: lerp(1.0, 1.05, seg(t, cut1, tEnd)) });
  room(ctx, t, { stool: false }); table(ctx, 560, 1700, 780);
  const j = { ...JUNE, x: 300, dir: 1 };
  person(ctx, j, t, { face: t > tL ? 'focus' : 'happy', look: [4, 0], armF: REST_F });
  tag(ctx, 790, 480, back(seg(t, tR1 + 0.3, tR1 + 0.9), 1.6), 'EXPENSE', 'used up this month', { w: 420, size: 60, seed: 4510, rot: -0.04, fill: '#F6CFC4' });
  tag(ctx, 1290, 480, back(seg(t, tA - 0.3, tA + 0.3), 1.6), 'ASSET', 'helps for years', { w: 420, size: 60, seed: 4511, rot: 0.04, fill: '#CDEBD1' });
  if (t > tL) questionMark(ctx, t, 1040, 470, back(seg(t, tL - 0.1, tL + 0.4), 2.2), 0.0, 120);
  tag(ctx, 900, 680, back(seg(t, tOur + 0.2, tOur + 0.8), 1.6), 'OUR RULE', 'under $300: expense', { w: 460, size: 52, seed: 4512, rot: -0.03, fill: PAL.mustardL });
  bookProp(ctx, 1580, 690, back(seg(t, tStd - 0.2, tStd + 0.5), 1.5), 'AASB 116', 'PROPERTY, PLANT & EQUIPMENT');
  ctx.restore();
  cover(ctx, t, tEnd - 1.6);
}
// ---------------- p05a: one phone, three statements
function phoneProp(ctx, x, y, k) {
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  shape(ctx, rrect(-46, -86, 92, 172, 16), { fill: PAL.ink, line: 4, seed: 4620, grain: 0.2 });
  shape(ctx, rrect(-36, -68, 72, 120, 8), { fill: PAL.tealL, line: 2, seed: 4621, grain: 0.1 });
  ctx.restore();
}
function sceneP05a(ctx, t) {
  const tW = ls('w1'), tB = wt('w1', 'balance'), tI = wt('w1', 'income'), tCf = wt('w1', 'cash'), tWh = wt('w1', 'Where'), tEnd = TL.end, cut1 = tW - 0.9;
  if (t < cut1 + 0.45) { titleCard(ctx, t, 'One phone', 'THREE STATEMENTS', 'SEP'); blockCut(ctx, t, cut1); return; }
  ctx.save(); camT(ctx, { x: 960, y: 540, z: lerp(1.0, 1.05, seg(t, cut1, tEnd)) });
  room(ctx, t, { stool: false });
  const j = { ...JUNE, x: 300, dir: 1 };
  person(ctx, j, t, { face: 'focus', look: [5, -3], armF: t > tW ? ik(j, 'F', 700, 380, 1) : REST_F, handF: 'point' });
  const P = [[700, 480, 'BALANCE SHEET', tB, 4520], [1420, 480, 'INCOME STATEMENT', tI, 4521], [1060, 740, 'CASH FLOW STATEMENT', tCf, 4522]];
  P.forEach(([x, y, l, tt, s], i) => tag(ctx, x, y, back(seg(t, tt - 0.2, tt + 0.4), 1.6), l, '', { w: 420, size: 40, seed: s, rot: (i - 1) * 0.03, fill: [PAL.mustardL, '#F6CFC4', PAL.blueL][i] }));
  phoneProp(ctx, 1060, 500, back(seg(t, tWh - 0.2, tWh + 0.4), 1.6));
  if (t > tWh) questionMark(ctx, t, 1060, 360, back(seg(t, tWh + 0.5, tWh + 1.0), 2.2), 0.1, 130);
  ctx.restore();
  cover(ctx, t, tEnd - 1.6);
}
// ---------------- p05c: June learned something new; the bills are back
function sceneP05c(ctx, t) {
  const tC = ls('c1'), tL = wt('c1', 'learned'), tAcc = wt('c1', 'accountant'), t2 = ls('c2'), tB = wt('c2', 'bills'), tEnd = TL.end, cut2 = t2 - 0.6;
  if (t < cut2 + 0.45) {
    ctx.save(); camT(ctx, { x: 960, y: 540, z: lerp(1.0, 1.05, seg(t, 0, cut2)) });
    room(ctx, t, { stool: false });
    const j = { ...JUNE, x: 960, dir: 1 };
    person(ctx, j, t, { face: t > tAcc - 0.3 ? 'wow' : 'happy', look: [0, -4], armF: REST_F });
    tag(ctx, 560, 380, back(seg(t, tL - 0.1, tL + 0.5), 1.6), 'NEW LESSON', 'learned today', { w: 380, size: 54, seed: 4530, rot: -0.05, fill: PAL.mustardL });
    if (t > tAcc - 0.4) tag(ctx, 1380, 330, back(seg(t, tAcc - 0.4, tAcc + 0.2), 1.6), 'Maybe I need', 'an accountant?', { w: 560, size: 56, seed: 4531, rot: 0.04, fill: '#F6CFC4' });
    ctx.restore();
  } else {
    ctx.save(); camT(ctx, { x: 980, y: 520, z: 1.1 });
    building(ctx, t, { sign: 1 });
    const j = { ...JUNE, x: 1240, dir: -1 };
    person(ctx, j, t, { face: t > tB ? 'wow' : 'happy', look: [-4, 2] });
    for (let i = 0; i < 5; i++) { const k = eo(seg(t, cut2 + 0.4 + i * 0.25, cut2 + 0.9 + i * 0.25)); if (k <= 0) continue; envelope(ctx, 400 + i * 70, lerp(560, FY - 40 - i * 10, k), 0.5, (i % 2 ? 0.2 : -0.15) * k, { fill: [PAL.white, '#F6CFC4', PAL.mustardL, '#CDEBD1', PAL.blueL][i] }); }
    tag(ctx, 1240, 260, back(seg(t, tB - 0.1, tB + 0.5), 1.6), 'THE BILLS', 'are back again', { w: 400, seed: 4532, rot: 0.03, fill: PAL.mustardL });
    ctx.restore();
    cover(ctx, t, tEnd - 1.6);
  }
  blockCut(ctx, t, cut2);
}

// ---------------- p06a: quick-fire title, "Are you ready?", 3-2-1
function sceneP06a(ctx, t) {
  const tR = ls('r1'), tRe = TL.lines.find(l => l.id === 'r1').t1, tG = ls('g1'), tEnd = TL.end, cut1 = tR - 0.8;
  if (t < cut1 + 0.45) { titleCard(ctx, t, 'Quick-fire!', 'THE SAME CHARGES AS LAST MONTH', 'SEP'); blockCut(ctx, t, cut1); return; }
  ctx.save(); camT(ctx, { x: 960, y: 540, z: lerp(1.0, 1.05, seg(t, cut1, tEnd)) });
  room(ctx, t, { stool: false });
  const j = { ...JUNE, x: 420, dir: 1 }, go = t > tG - 0.1;
  person(ctx, j, t, { face: go ? 'happy' : 'focus', look: [4, -2], armF: REST_F });
  tag(ctx, 1100, 330, back(seg(t, tR + 0.2, tR + 0.8), 1.6), 'ARE YOU READY?', 'six bills, no pausing', { w: 640, size: 66, seed: 4700, rot: -0.03, fill: PAL.mustardL });
  const a = tRe + 0.2, b = tG - 0.15;
  if (t > a && t < b) {
    const u = (t - a) / (b - a), n = 3 - Math.min(2, Math.floor(u * 3)), f = (u * 3) % 1, k = 0.85 + 0.25 * Math.sin(Math.min(1, f * 2) * Math.PI / 2);
    ctx.save(); ctx.translate(1300, 640); ctx.scale(k, k);
    shape(ctx, ellipse(0, 0, 150, 150, 50), { fill: PAL.white, line: 6, seed: 4701, grain: 0.2 });
    ink(ctx, subpath(ellipse(0, 0, 124, 124, 50), 1 - f), 12, { seed: 4702, color: PAL.coral, taper: false });
    text(ctx, String(n), 0, 56, { font: '700 170px Oleo', fill: PAL.ink, align: 'center' });
    ctx.restore();
  }
  if (t >= tG - 0.1) { const k = back(seg(t, tG - 0.1, tG + 0.4), 2.2); ctx.save(); ctx.translate(1300, 640); ctx.rotate(-0.08); ctx.scale(k, k); text(ctx, 'GO!', 0, 60, { font: '700 200px Oleo', fill: PAL.coral, plate: PAL.ink, off: [6, 6], align: 'center' }); ctx.restore(); }
  ctx.restore();
  cover(ctx, t, tEnd - 1.6);
}
// ---------------- p06c: congratulations, then two unpaid bills
function sceneP06c(ctx, t) {
  const tC = wt('c1', 'congratulations'), t2 = ls('c2'), tB = wt('c2', 'bonus'), tS = wt('c2', 'super'), tEnd = TL.end, cut = t2 - 0.6;
  if (t < cut + 0.45) {
    plane(ctx, rect(-80, -80, W + 160, H + 160), PAL.mustardL, { grain: 0.25 });
    rays(ctx, W / 2, H / 2, 28, 1300, PAL.mustard, { rot: twos(t) * 0.05, alpha: 0.4 });
    const hop = Math.abs(Math.sin(t * 6)) * 18, j = { ...JUNE, x: 600, dir: 1, y: JUNE.y - hop }, g = { ...GEORGE, x: 1360, dir: -1, y: GEORGE.y - hop * 0.7 }, su = { ...SUE, x: 1020, dir: -1, y: SUE.y - hop * 0.85 };
    person(ctx, j, t, { face: 'happy', armF: ik(j, 'F', 720, 380 - hop), armB: ik(j, 'B', 500, 380 - hop), handF: 'open', handB: 'open', look: [3, -4] });
    person(ctx, su, t, { face: 'happy', look: [-2, -4], armB: SUE_B, handB: 'grip', prop: PENG });
    person(ctx, g, t, { face: 'happy', armF: ik(g, 'F', 1240, 420), armB: ik(g, 'B', 1480, 420), handF: 'open', handB: 'open', look: [-3, -4] });
    const k = back(seg(t, tC - 0.4, tC + 0.3), 1.5);
    if (k > 0) { ctx.save(); ctx.translate(W / 2, 200); ctx.rotate(-0.03); ctx.scale(k, k); shape(ctx, rrect(-640, -90, 1280, 180, 36), { fill: PAL.coral, line: 6, seed: 4710, grain: 0.3 }); text(ctx, 'CONGRATULATIONS!', 0, 36, { font: '110px Slab', fill: PAL.white, plate: PAL.coralD, off: [6, 6], align: 'center', maxW: 1180 }); ctx.restore(); }
    confetti(ctx, t, tC - 0.3);
    sparkles(ctx, t, 600, 360, tC, 8, 160); sparkles(ctx, t, 1360, 380, tC + 0.3, 8, 160);
  } else {
    ctx.save(); camT(ctx, { x: lerp(980, 1000, seg(t, cut, tEnd)), y: 540, z: lerp(1.0, 1.05, seg(t, cut, tEnd)) });
    room(ctx, t, { stool: false });
    const j = { ...JUNE, x: 460, dir: 1 };
    person(ctx, j, t, { face: 'focus', look: [4, -2], armF: REST_F });
    taxBill(ctx, 900, 480, back(seg(t, tB - 0.2, tB + 0.4), 1.4) * 0.95, { head: "SUE'S BONUS", color: PAL.plum, lines: [['5% of sales', '$90']], total: '$90', seed: 4720, rot: -0.04, stampK: seg(t, tB + 0.6, tB + 1.1), stampText: 'UNPAID', stampCol: PAL.coralD });
    taxBill(ctx, 1280, 480, back(seg(t, tS - 0.2, tS + 0.4), 1.4) * 0.95, { head: 'SUPER OWED', color: PAL.teal, lines: [['July and Aug', '$167']], total: '$167', seed: 4721, rot: 0.04, stampK: seg(t, tS + 0.6, tS + 1.1), stampText: 'UNPAID', stampCol: PAL.coralD });
    questionMark(ctx, t, 1640, 380, back(seg(t, tS + 0.8, tS + 1.3), 2.2), 0.1, 170);
    ctx.restore();
    cover(ctx, t, tEnd - 1.6);
  }
  blockCut(ctx, t, cut);
}

// ---------------- p07a: Sue's bonus is paid
function sceneP07a(ctx, t) {
  const tS = ls('b1'), tSold = wt('b1', 'sold'), tFive = wt('b1', 'five'), tPut = wt('b1', 'aside'), tToday = wt('b1', 'Today'), tEnd = TL.end, cut1 = tS - 0.9;
  if (t < cut1 + 0.45) { titleCard(ctx, t, "Sue's bonus", 'LAST MONTH, PAID TODAY', 'SEP'); blockCut(ctx, t, cut1); return; }
  ctx.save(); camT(ctx, { x: 960, y: 540, z: lerp(1.0, 1.05, seg(t, cut1, tEnd)) });
  room(ctx, t, { stool: false }); table(ctx, 560, 1500, 780);
  const j = { ...JUNE, x: 360, dir: 1 }, su = { ...SUE, x: 1700, dir: -1 };
  person(ctx, j, t, { face: 'happy', look: [4, 0], armF: t > tToday ? ik(j, 'F', 760, 640, 1) : REST_F, handF: 'grip' });
  person(ctx, su, t, { face: t > tToday ? 'wow' : 'happy', look: [-4, 0], armB: SUE_B, handB: 'grip', prop: PENG });
  resultCard(ctx, 820, 460, back(seg(t, tSold - 0.2, tSold + 0.4), 1.6), 'SALES $1,800', 'in August', { seed: 4800, rot: -0.04, fill: '#CDEBD1', w: 440, size: 58 });
  resultCard(ctx, 1260, 460, back(seg(t, tFive - 0.2, tFive + 0.4), 1.6), 'BONUS 5%', '= $90', { seed: 4801, rot: 0.04, fill: PAL.mustardL, w: 380, size: 58 });
  const k = back(seg(t, tPut - 0.1, tPut + 0.5), 1.4);
  if (k > 0) { ctx.save(); ctx.translate(960, 220); ctx.scale(k, k); calendarS(ctx, 0, 0, 0.6, 'AUGUST', 31, seg(t, tPut + 0.2, tPut + 0.9)); ctx.restore(); }
  taxBill(ctx, 1090, 640, back(seg(t, tToday - 0.2, tToday + 0.4), 1.4) * 0.5, { head: 'BONUS CARD', color: PAL.plum, lines: [['5% of sales', '$90']], total: '$90', seed: 4802, rot: 0.03, stampK: seg(t, tToday + 0.5, tToday + 1.0), stampText: 'PAY', stampCol: GREEND });
  ctx.restore();
  cover(ctx, t, tEnd - 1.6);
}
// ---------------- p08a: the super goes to the fund
function sceneP08a(ctx, t) {
  const tS = ls('b1'), tEvery = wt('b1', 'Every'), tWr = wt('b1', 'written'), tTo = wt('b1', 'Today'), tEnd = TL.end, cut1 = tS - 0.9;
  if (t < cut1 + 0.45) { titleCard(ctx, t, 'The super', 'OWED SINCE JULY', 'SEP'); blockCut(ctx, t, cut1); return; }
  ctx.save(); camT(ctx, { x: 960, y: 540, z: lerp(1.0, 1.05, seg(t, cut1, tEnd)) });
  room(ctx, t, { stool: false }); table(ctx, 520, 1500, 780);
  const j = { ...JUNE, x: 340, dir: 1 }, g = { ...GEORGE, x: 1680, dir: -1 };
  person(ctx, j, t, { face: t > tTo ? 'happy' : 'focus', look: [4, 0], armF: REST_F });
  person(ctx, g, t, { face: 'happy', look: [-4, 0], armF: REST_F });
  tag(ctx, 760, 470, back(seg(t, tEvery - 0.1, tEvery + 0.5), 1.6), 'SUPER, JULY', '$60', { w: 340, size: 50, seed: 4810, rot: -0.04, fill: PAL.blueL });
  tag(ctx, 1130, 470, back(seg(t, tWr - 0.1, tWr + 0.5), 1.6), 'SUPER, AUGUST', '$107', { w: 400, size: 50, seed: 4811, rot: 0.04, fill: PAL.blueL });
  const kf = back(seg(t, tTo - 0.2, tTo + 0.5), 1.5);
  if (kf > 0) { ctx.save(); ctx.translate(1320, 250); ctx.scale(kf, kf); bankIcon(ctx, 0, 40, 0.5); text(ctx, 'SUPER FUND', 0, 80, { font: '40px Slab', fill: PAL.ink, align: 'center' }); ctx.restore();
    const u = eio(seg(t, tTo + 0.2, tTo + 1.4)); envelope(ctx, lerp(1000, 1320, u), lerp(640, 470, u), 0.5 * (1 - 0.3 * u), -0.1, { fill: PAL.white, seal: true }); }
  ctx.restore();
  cover(ctx, t, tEnd - 1.6);
}

// ---------------- p09a: George's September run (staging from a06a, September numbers)
function sceneP09a(ctx, t) {
  const tW = ls('w1'), tR = ls('r1'), tEnd = TL.end, cut1 = tW - 0.9;
  if (t < cut1 + 0.45) { titleCard(ctx, t, "George's September run", 'MAKING STOOLS', 'SEP'); blockCut(ctx, t, cut1); return; }
  const tShelf = wt('r1', 'shelf'), cut2 = tShelf - 0.9;
  if (t < cut2 + 0.45) {
    const tFo = wt('w1', 'forty'), tDel = wt('w1', 'delivery'), tAll = wt('w1', 'all'), tM = ls('m1'), tN = wt('m1', 'Ninety'), tO = wt('m1', 'offcuts'), tU = wt('r1', 'used'), tL = wt('r1', 'left');
    const run = t > tM && t < tR + 0.3;
    ctx.save(); camT(ctx, { x: lerp(960, 980, seg(t, cut1, cut2)), y: 540, z: 1.0 });
    room(ctx, t, { stool: false });
    belt(ctx, t, 100, 760, 826, run, 710); belt(ctx, t, 1160, 1840, 826, run, 730);
    // the pallet: 2 layers (40 kg) + 3 delivered (100 kg) = 5, down to 2 again (45 kg) by the end of the run
    const add = Math.floor(3 * clamp(seg(t, tDel - 0.2, tDel + 0.9) * 1.0001));
    const used = Math.floor(3 * eio(seg(t, tM + 0.4, tU)));
    const layers = 2 + add - used;
    for (let i = 0; i < layers; i++) shape(ctx, rrect(150 + (i % 2) * 10, FY - 34 * (i + 1), 260, 34, 6), { fill: i % 2 ? PAL.kraftL : PAL.kraft, line: 3.4, seed: 1081 + i, grain: 0.4 });
    if (run) for (let i = 0; i < 3; i++) { const x = 440 + ((t - tM) * 150 + i * 110) % 320; plank(ctx, x, 824, 750 + i * 4); }
    machine(ctx, t, run, { press: false });
    // stools ride out; the counter ticks to 90
    const n = Math.min(90, Math.floor(90 * eio(seg(t, tM + 0.3, tO + 0.4))));
    if (run) for (let i = 0; i < 3; i++) { const u = ((t - tM) * 0.5 + i / 3) % 1; stool(ctx, lerp(1180, 1820, u), 822, 0.42, t, false); }
    if (n > 0) badge(ctx, 1640, 500, 1, String(n), { r: 110, size: 72, dy: 4, sub: 'new stools', seed: 3900 });
    if (n === 90 && t < tO + 2) sparkles(ctx, t, 1640, 500, tO, 8, 160);
    // the offcut pile under the machine's outfeed
    const ko = back(seg(t, tO - 0.2, tO + 0.4), 1.6);
    if (ko > 0) { ctx.save(); ctx.translate(1240, FY); ctx.scale(ko * 1.4, ko * 1.4); shape(ctx, spline([[-70, 0], [-40, -34], [0, -46], [40, -30], [70, 0]], true, 5), { fill: PAL.kraftL, line: 3.4, seed: 3901, grain: 0.6 }); for (let i = 0; i < 5; i++) shape(ctx, rrect(-50 + i * 22, -40 + (i % 2) * 10, 26, 8, 2), { fill: PAL.kraft, line: 2, seed: 3902 + i, grain: 0.3 }); ctx.restore(); }
    tag(ctx, 1275, 690, ko, '10 kg', 'offcuts', { w: 200, seed: 3908, rot: 0.04 });
    const g = { ...GEORGE, x: 520, dir: 1 }, k = Math.sin(t * 5);
    person(ctx, g, t, { face: 'happy', look: [4, 0], armF: run ? ik(g, 'F', 600 + 30 * (k > 0), 790) : REST_F, armB: { a1: 2.25, a2: -1.45 }, handB: 'grip', prop: { kind: 'hammer', hand: 'B', rot: -0.4 } });
    const kk = (a) => back(seg(t, a - 0.1, a + 0.5), 1.6);
    const wtag = t < tDel - 0.2 ? ['45 kg', 'left from August'] : t < tAll - 0.2 ? ['+ 100 kg', 'September delivery'] : t < tL - 0.3 ? ['145 kg', 'in all'] : ['45 kg', 'left'];
    tag(ctx, 280, 640, kk(tFo), wtag[0], wtag[1], { w: 280, seed: 3909, rot: 0.04, fill: t > tAll - 0.2 && t < tL - 0.3 ? PAL.mustardL : PAL.white });
    tag(ctx, 960, 150, kk(tU), '100 kg used', '90 in stools + 10 offcuts', { w: 400, seed: 3910, rot: -0.03 });
    ctx.restore();
  } else {
    ctx.save(); camT(ctx, { x: lerp(1080, 1110, seg(t, cut2, tEnd)), y: 560, z: lerp(1.08, 1.12, seg(t, cut2, tEnd)) });
    room(ctx, t, { stool: false });
    stoolRack(ctx, 1420, FY - 10, 1, t);
    tag(ctx, 1420, FY - 480, back(seg(t, tShelf - 0.2, tShelf + 0.4), 1.6), '170 stools', '80 August + 90 September', { w: 380, seed: 3920, rot: 0.04, fill: PAL.mustardL });
    const g = { ...GEORGE, x: 800, dir: 1 };
    person(ctx, g, t, { face: 'happy', look: [4, -2], armF: ik(g, 'F', 1000, 560, 1), handF: 'point' });
    ctx.restore();
    cover(ctx, t, tEnd - 1.6);
  }
  blockCut(ctx, t, cut1); blockCut(ctx, t, cut2);
}
// ---------------- p10a: the same three orders again (staging from a07a)
function sceneP10a(ctx, t) {
  const tO = ls('o1'), tP = ls('p1'), tC = ls('c1'), tEnd = TL.end;
  const cut1 = tO - 0.9, cut2 = tP - 0.8, cut3 = tC - 0.8;
  if (t < cut1 + 0.45) titleCard(ctx, t, "Three orders, again", 'SAME STORES, SAME STOOLS', 'SEP');
  else if (t < cut2 + 0.45) {
    const tBack = wt('o1', 'back'), t1 = wt('o1', 'Mart'), t2 = wt('o1', 'Kay'), t3 = wt('o1', 'Man');
    ctx.save(); camT(ctx, { x: 960, y: 540, z: lerp(1.0, 1.04, seg(t, cut1, cut2)) });
    room(ctx, t, { stool: false });
    const walk = eio(seg(t, cut1 + 0.3, tBack + 0.4)), su = { ...SUE, x: lerp(2100, 1660, walk), dir: -1 }, j = { ...JUNE, x: 330, dir: 1 };
    person(ctx, j, t, { face: t > t1 ? 'happy' : 'neutral', look: [4, 0] });
    person(ctx, su, t, { face: 'happy', look: [-4, 0], armB: SUE_B, handB: 'grip', prop: PENG, armF: t > t1 - 0.4 ? ik(su, 'F', 1500, 600) : REST_F, handF: 'open' });
    const kk = (a) => back(seg(t, a - 0.2, a + 0.4), 1.4);
    orderForm(ctx, 760, 480, kk(t1), 'O MART', PAL.coral, 3960, -0.05);
    orderForm(ctx, 1050, 470, kk(t2), 'KAY MART', PAL.blue, 3965, 0.03);
    orderForm(ctx, 1340, 480, kk(t3), 'MAN SHOP', PAL.avocadoD, 3970, -0.02);
    ctx.restore();
  } else if (t < cut3 + 0.45) {
    const tBox = wt('p1', 'box'), tV = wt('p1', 'van'), tA = wt('p1', 'away');
    const arrive = eio(seg(t, tBox + 0.6, tV - 0.1)), leave = eio(seg(t, tA - 0.2, tA + 1.6));
    const vx = lerp(2100, 1000, arrive) - leave * 1500, loaded = t > tV + 0.4;
    ctx.save(); camT(ctx, { x: 980, y: 470, z: 1.06 });
    building(ctx, t, { sign: 1 });
    postVan(ctx, vx, FY + 4, t, (arrive > 0 && arrive < 1) || leave > 0, loaded);
    // the pile of boxes on the footpath, shrinking as the van is loaded
    const nb = loaded ? 0 : Math.min(12, Math.floor(12 * seg(t, tBox - 0.3, tBox + 1.4)));
    for (let i = 0; i < nb; i++) stoolBox(ctx, 740 + (i % 4) * 100, FY - Math.floor(i / 4) * 70, 1.0, 3980 + i);
    const j = { ...JUNE, x: 560, dir: 1 }, su = { ...SUE, x: 1180, dir: -1 };
    if (leave <= 0.1) { person(ctx, j, t, { face: 'happy', look: [4, 0] }); }
    if (vx > 1100 || leave > 0) person(ctx, su, t, { face: 'happy', look: [-4, 0], armB: SUE_B, handB: 'grip', prop: PENG });
    if (leave > 0.1) person(ctx, j, t, { face: 'happy', look: [-2, 0], armF: ik(j, 'F', 700, 420), handF: 'open' });
    tag(ctx, 1500, 180, back(seg(t, tBox - 0.1, tBox + 0.5), 1.6), '60 stools', '3 x 20, boxed', { w: 340, seed: 3995, rot: 0.03, fill: PAL.mustardL });
    ctx.restore();
  } else {
    const tPay = wt('c1', 'pay'), tSix = wt('c1', 'Sixty'), tCome = wt('c1', 'comes');
    ctx.save(); camT(ctx, { x: lerp(960, 990, seg(t, cut3, tEnd)), y: 540, z: 1.04 });
    room(ctx, t, { stool: false });
    const j = { ...JUNE, x: 420, dir: 1 }, su = { ...SUE, x: 1500, dir: -1 };
    person(ctx, j, t, { face: t > tCome ? 'happy' : 'focus', look: [4, 0], armF: t > tPay - 0.4 ? ik(j, 'F', 560, 640) : REST_F, handF: 'grip' });
    person(ctx, su, t, { face: 'happy', look: [-4, 0], armB: SUE_B, handB: 'grip', prop: PENG });
    bankCard(ctx, 640, 600, back(seg(t, tPay - 0.4, tPay + 0.2), 1.4), -0.06, t > tCome + 0.4 ? '$38,951.60' : '$36,971.60');
    tag(ctx, 1000, 360, back(seg(t, tSix - 0.1, tSix + 0.5), 1.6), '60 x $30', '= $1,800 + $180 GST', { w: 400, seed: 3996, rot: -0.03 });
    badge(ctx, 1080, 640, back(seg(t, tCome + 0.3, tCome + 1.0), 1.8), '+$1,980', { r: 130, size: 56, dy: 18, seed: 3997 });
    if (t > tCome) sparkles(ctx, t, 1080, 640, tCome + 0.3, 8, 170);
    ctx.restore();
    cover(ctx, t, tEnd - 1.6);
  }
  blockCut(ctx, t, cut1); blockCut(ctx, t, cut2); blockCut(ctx, t, cut3);
}
// ---------------- p11a: June's worksheet, 30 September (staging from a08a)
function sceneP11a(ctx, t) {
  const tW = ls('w1'), tEnd = TL.end, cut1 = tW - 0.9;
  if (t < cut1 + 0.45) { titleCard(ctx, t, "June's worksheet", 'MONTH END, 30 SEPTEMBER', 'SEP'); blockCut(ctx, t, cut1); return; }
  const tB = ls('b1'), tM = ls('m1'), tS = ls('s1'), tWd = wt('s1', 'forty'), tC = ls('c1'), tN = wt('c1', 'Ninety'), tE = ls('e1'), tQ = wt('e1', 'where'), tFour = wt('w1', 'four');
  ctx.save(); camT(ctx, { x: lerp(940, 980, seg(t, cut1, tEnd)), y: 540, z: lerp(1.0, 1.04, seg(t, cut1, tEnd)) });
  room(ctx, t, { stool: false });
  table(ctx, 120, 820, 700);
  const n = (t > tB) + (t > tM) + (t > tS) + (t > tC);
  worksheet(ctx, 470, 640, back(seg(t, cut1 + 0.6, cut1 + 1.2), 1.4), n);
  folder(ctx, 230, 650, 0.45, 'SUPPORTING DOCUMENTS');
  const j = { ...JUNE, x: 700, dir: -1 };
  person(ctx, j, t, { face: t > tQ ? 'focus' : 'happy', look: t > tB - 0.2 ? [5, -2] : [-4, 3], armF: t > tC - 0.2 && t < tE ? ik(j, 'F', 560, 640) : REST_F, handF: 'point' });
  // the four things, in a 2 x 2 grid, each numbered
  const kk = a => back(seg(t, a - 0.1, a + 0.5), 1.5);
  const cells = [[1020, 380], [1480, 380], [1020, 720], [1480, 720]];
  const ks = [kk(tB), kk(tM), kk(tS), kk(tC)];
  cells.forEach(([x, y], i) => {
    const k = ks[i]; if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.rotate([-0.03, 0.02, 0.025, -0.02][i]); ctx.scale(k, k);
    shape(ctx, rrect(-210, -150, 420, 300, 22), { fill: i === 3 ? PAL.mustardL : PAL.white, line: 5, seed: 4160 + i, grain: 0.2 });
    if (i === 0) { drawStatement(ctx, -110, 10, 0.3, { rot: -0.06, detail: 0 }); text(ctx, '+$201', 85, 0, { font: '64px Slab', fill: GREEND, align: 'center', maxW: 220 }); text(ctx, 'deposit interest', 85, 50, { font: '600 28px Jost', fill: PAL.ink, align: 'center', maxW: 220 }); }
    if (i === 1) { deskPhone(ctx, -130, 20, 1.3, -0.1); text(ctx, '1 more', 60, -10, { font: '58px Slab', fill: PAL.ink, align: 'center', maxW: 260 }); text(ctx, 'month', 60, 50, { font: '58px Slab', fill: PAL.ink, align: 'center' }); text(ctx, 'machine and phones', 0, 120, { font: '600 26px Jost', fill: PAL.inkSoft, align: 'center', maxW: 380 }); }
    if (i === 2) { stoolRack(ctx, -95, 115, 0.3, t); text(ctx, '110 stools', 95, -30, { font: '44px Slab', fill: PAL.ink, align: 'center', maxW: 210 }); if (t > tWd - 0.2) text(ctx, '45 kg wood', 95, 40, { font: '600 34px Jost', fill: PAL.ink, align: 'center', maxW: 210 }); text(ctx, "George's count", 95, 110, { font: '600 26px Jost', fill: PAL.inkSoft, align: 'center', maxW: 210 }); }
    if (i === 3) { calcPad(ctx, -115, 10, 0.95, t > tN - 0.3 ? '90' : '1800'); text(ctx, '$90', 90, -10, { font: '72px Slab', fill: PAL.coralD, align: 'center' }); text(ctx, "Sue's bonus", 90, 50, { font: '600 30px Jost', fill: PAL.ink, align: 'center', maxW: 220 }); text(ctx, 'paid in Oct.', 90, 100, { font: '600 26px Jost', fill: PAL.inkSoft, align: 'center', maxW: 220 }); }
    ctx.restore();
    badge(ctx, x - 200, y - 140, k * 0.55, String(i + 1), { r: 50, size: 52, dy: 3, seed: 4150 + i });
  });
  if (t > tFour - 0.2 && t < tB - 0.2) tag(ctx, 1340, 560, back(seg(t, tFour - 0.2, tFour + 0.4), 1.6), '4 things', "the bills don't tell", { w: 380, size: 52, seed: 4155, rot: -0.03, fill: PAL.mustardL });
  if (t > tQ) { const kq = back(seg(t, tQ - 0.1, tQ + 0.5), 2.2); ctx.save(); ctx.translate(1250, 520 + Math.sin(t * 3) * 8); ctx.rotate(0.12); ctx.scale(kq, kq); text(ctx, '?', 0, 60, { font: '700 220px Oleo', fill: PAL.coral, plate: PAL.ink, off: [6, 6], align: 'center' }); ctx.restore(); }
  ctx.restore();
  ctx.fillStyle = 'rgba(40,40,90,0.14)'; ctx.fillRect(0, 0, W, H);   // evening
  cover(ctx, t, tEnd - 1.6);
}
function sepBoard(ctx, x, y, k, o) {   // centre-top at (x, y); o = { kIn, kOut, kRes }
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  shape(ctx, rrect(-400, 0, 800, 520, 30), { fill: PAL.white, line: 6, seed: 4200, grain: 0.2 });
  shape(ctx, rrect(-376, 22, 752, 90, 22), { fill: PAL.coral, line: 0, seed: 4201, grain: 0.3 });
  text(ctx, 'SEPTEMBER', 0, 88, { font: '72px Slab', fill: PAL.white, align: 'center', track: 6 });
  ink(ctx, [[0, 130], [0, 370]], 4, { seed: 4202, taper: false });
  text(ctx, 'IN', -200, 170, { font: '600 34px Jost', fill: GREEND, align: 'center', track: 4 });
  text(ctx, 'OUT', 200, 170, { font: '600 34px Jost', fill: PAL.coralD, align: 'center', track: 4 });
  if (o.kIn > 0) { ctx.save(); ctx.translate(-200, 250); ctx.scale(o.kIn, o.kIn); text(ctx, '$2,001', 0, 0, { font: '64px Slab', fill: PAL.ink, align: 'center' }); text(ctx, 'sales 1,800 + interest 201', 0, 56, { font: '600 24px Jost', fill: PAL.inkSoft, align: 'center', maxW: 340 }); ctx.restore(); }
  if (o.kOut > 0) { ctx.save(); ctx.translate(200, 250); ctx.scale(o.kOut, o.kOut); text(ctx, '$1,606', 0, 0, { font: '64px Slab', fill: PAL.ink, align: 'center' }); text(ctx, 'wood 63 + expenses 1,543', 0, 56, { font: '600 24px Jost', fill: PAL.inkSoft, align: 'center', maxW: 340 }); ctx.restore(); }
  ink(ctx, [[-360, 386], [360, 386]], 4, { seed: 4203, taper: false });
  if (o.kRes > 0) {
    shape(ctx, rrect(-360, 402, 720, 96, 18), { fill: GREEN, line: 0, seed: 4204, grain: 0.3, alpha: clamp(o.kRes) });
    ctx.save(); ctx.translate(0, 474); ctx.scale(o.kRes, o.kRes); text(ctx, 'PROFIT  $395', 0, 0, { font: '68px Slab', fill: PAL.white, align: 'center' }); ctx.restore();
  }
  ctx.restore();
}
// ---------------- p12a: did September make money? the scoreboard, then the bank
function sceneP12a(ctx, t) {
  const tS = ls('s1'), tIn = wt('s1', 'In'), tOut = wt('s1', 'Out'), tPr = wt('p1', 'profit'), tD = wt('p1', 'double'), tC = ls('c1'), tB = wt('c1', 'bank'), tUp = wt('c1', 'up'), tSix = wt('c1', 'six'), tEnd = TL.end, cut1 = tS - 0.9;
  if (t < cut1 + 0.45) { titleCard(ctx, t, 'Did September make money?', 'THE SEPTEMBER RESULTS', 'SEP'); blockCut(ctx, t, cut1); return; }
  ctx.save(); camT(ctx, { x: 960, y: 540, z: lerp(1.0, 1.03, seg(t, cut1, tEnd)) });
  room(ctx, t, { stool: false });
  const mv = eio(seg(t, tC - 0.5, tC + 0.5));
  sepBoard(ctx, lerp(960, 760, mv), lerp(120, 90, mv), lerp(1, 0.7, mv) * back(seg(t, cut1 + 0.4, cut1 + 1.0), 1.3), { kIn: back(seg(t, tIn - 0.1, tIn + 0.5), 1.5), kOut: back(seg(t, tOut - 0.1, tOut + 0.5), 1.5), kRes: back(seg(t, tPr - 0.2, tPr + 0.4), 1.5) });
  if (t > tPr && t < tC) confetti(ctx, t, tPr + 0.1, 50);
  const j = { ...JUNE, x: 260, dir: 1 }, su = { ...SUE, x: 1720, dir: -1 }, breath = t > tC - 0.1 && t < tUp;
  person(ctx, j, t, { face: breath ? 'focus' : 'happy', look: [5, breath ? 1 : -3], armF: t > tD - 0.2 && t < tC ? ik(j, 'F', 420, 420, 1) : REST_F, handF: 'point' });
  person(ctx, su, t, { face: t > tPr && t < tC ? 'wow' : 'happy', look: [-5, -2], armB: SUE_B, handB: 'grip', prop: PENG });
  bankBal(ctx, 1080, 690, back(seg(t, tB - 0.2, tB + 0.4), 1.4) * 0.95, lerp(98896.5, 99520.6, eio(seg(t, tUp - 0.1, tUp + 1.3))), 0);
  if (t > tUp + 0.2) { const ka = back(seg(t, tUp + 0.2, tUp + 0.7), 1.6); ctx.save(); ctx.translate(1440, 690); ctx.scale(ka, ka); arrow(ctx, [0, 90], [0, -90], { w: 12, head: 46, bend: 0, color: PAL.ink, fill: GREEN, seed: 4901 }); ctx.restore(); }
  resultCard(ctx, 1330, 440, back(seg(t, tSix - 0.1, tSix + 0.5), 1.6), 'UP $624.10', 'in September', { seed: 4902, rot: 0.04, fill: '#CDEBD1', w: 400, size: 58 });
  if (t > tSix) sparkles(ctx, t, 1330, 440, tSix + 0.2, 8, 180);
  ctx.restore();
  cover(ctx, t, tEnd - 1.6);
}
// ---------------- p12c: the ending: the tax office will pay us about $876
function sceneP12c(ctx, t) {
  const tNot = wt('g1', 'not'), tCo = wt('g1', 'three'), tPa = wt('g2', 'one'), tW = wt('g2', 'who'), t3 = ls('g3'), tPay = wt('g3', 'pay'), tE = wt('g3', 'eight'), tO = wt('g3', 'October'), tEnd = TL.end;
  ctx.save(); camT(ctx, { x: 960, y: 540, z: lerp(1.0, 1.05, seg(t, 0, tEnd)) });
  room(ctx, t, { stool: false });
  const j = { ...JUNE, x: 330, dir: 1 }, got = t > tPay + 1.2;
  person(ctx, j, t, { face: got ? 'happy' : t > tNot ? 'wow' : 'happy', look: [5, -2], armF: got ? ik(j, 'F', 560, 600, 1) : REST_F, handF: 'open' });
  const kb = back(seg(t, tCo - 1.0, tCo - 0.4), 1.4);
  if (kb > 0) { ctx.save(); ctx.translate(1560, FY - 60); ctx.scale(kb, kb); bankIcon(ctx, 0, 0, 1.25); text(ctx, 'TAX OFFICE', 0, -270, { font: '56px Slab', fill: PAL.ink, align: 'center' }); ctx.restore(); }
  resultCard(ctx, 900, 330, back(seg(t, tCo - 0.1, tCo + 0.5), 1.6), 'COLLECTED $360', 'we owe them', { seed: 4910, rot: -0.03, w: 480, size: 54 });
  resultCard(ctx, 900, 490, back(seg(t, tPa - 0.1, tPa + 0.5), 1.6), 'PAID $1,236', 'they owe us', { seed: 4911, rot: 0.03, fill: '#CDEBD1', w: 480, size: 54 });
  if (t < t3) questionMark(ctx, t, 1240, 400, back(seg(t, tW - 0.1, tW + 0.5), 2.2));
  if (t > tPay - 0.2) { const u = eio(seg(t, tPay, tPay + 1.2)); envelope(ctx, lerp(1430, 620, u), lerp(720, 640, u) - Math.sin(u * Math.PI) * 60, 0.75, -0.08, { fill: PAL.white, seal: true }); }
  badge(ctx, 900, 730, back(seg(t, tE - 0.1, tE + 0.6), 1.8), '$876', { r: 140, size: 80, dy: 14, sub: 'coming to us', seed: 4912 });
  if (t > tE) sparkles(ctx, t, 900, 730, tE + 0.2, 8, 190);
  tag(ctx, 1300, 190, back(seg(t, tO - 0.4, tO + 0.2), 1.6), 'Next: October', 'how do we ask for it?', { w: 460, size: 50, seed: 4913, rot: 0.03, fill: PAL.mustardL });
  ctx.restore();
  cover(ctx, t, tEnd - 1.6);
}
// ================================================================ OCTOBER (Episode 5)
function basForm(ctx, x, y, k, o = {}) {   // the BAS, our own simple layout (not the real form); local 520 x 640
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot ?? 0.02); ctx.scale(k, k);
  shape(ctx, rect(-260, -320, 520, 640), { fill: PAL.white, line: 5, seed: 5000, grain: 0.2, breaks: 0.08 });
  shape(ctx, rect(-260, -320, 520, 128), { fill: PAL.plum, line: 0, seed: 5001, grain: 0.3 });
  text(ctx, 'BUSINESS ACTIVITY', 0, -266, { font: '42px Slab', fill: PAL.white, align: 'center', maxW: 480 });
  text(ctx, 'STATEMENT', 0, -216, { font: '42px Slab', fill: PAL.white, align: 'center', maxW: 480 });
  text(ctx, 'July, August, September', 0, -146, { font: '600 32px Jost', fill: PAL.ink, align: 'center' });
  [['GST collected', -80], ['GST paid', 40], ['The difference', 160]].forEach(([l, yy], i) => {
    text(ctx, l, -220, yy + 48, { font: '600 32px Jost', fill: PAL.ink });
    shape(ctx, rrect(40, yy, 180, 76, 10), { fill: '#F6F0DF', line: 4, seed: 5003 + i, grain: 0.15 });
    if (o.vals) text(ctx, o.vals[i], 206, yy + 54, { font: '44px Slab', fill: i === 2 ? GREEND : PAL.ink, align: 'right', maxW: 160 });
    if (o.q > 0) { ctx.save(); ctx.globalAlpha *= clamp(o.q * 3 - i * 0.7); text(ctx, '?', 130, yy + 58, { font: '700 60px Oleo', fill: PAL.coral, align: 'center' }); ctx.restore(); }
  });
  if (o.due > 0) { ctx.save(); ctx.globalAlpha *= clamp(o.due); text(ctx, 'Due: 28 October', 0, 290, { font: '40px Slab', fill: PAL.coralD, align: 'center' }); ctx.restore(); }
  ctx.restore();
}
function taxOffice(ctx, x, y, k) {
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); bankIcon(ctx, 0, 0, 1.25); text(ctx, 'TAX OFFICE', 0, -270, { font: '56px Slab', fill: PAL.ink, align: 'center' }); ctx.restore();
}
function gstJar(ctx, x, y, k, n, l1, l2, o = {}) {   // a glass jar with n coins; base centre at (x, y)
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  shape(ctx, rrect(-130, -290, 260, 290, 44), { fill: '#E4F1EE', line: 5, seed: 5020 + (o.s ?? 0), grain: 0.12 });
  for (let i = 0; i < n; i++) { const r = Math.floor(i / 6), c = i % 6; shape(ctx, ellipse(-88 + c * 34 + (r % 2) * 10, -24 - r * 20, 26, 12, 18), { fill: PAL.mustard, line: 3, seed: 5030 + i, grain: 0.2 }); }
  shape(ctx, rrect(-104, -322, 208, 42, 10), { fill: o.lid ?? PAL.coral, line: 4.5, seed: 5021 + (o.s ?? 0), grain: 0.3 });
  shape(ctx, rrect(-112, -236, 224, 92, 10), { fill: PAL.white, line: 3.5, seed: 5022, grain: 0.1 });
  text(ctx, l1, 0, -196, { font: '36px Slab', fill: PAL.ink, align: 'center', maxW: 204 });
  text(ctx, l2, 0, -160, { font: '600 25px Jost', fill: PAL.coralD, align: 'center', maxW: 204 });
  ctx.restore();
}
function note(ctx, x, y, k, label, seed, rot = 0, fill = '#CDEBD1', w = 190) {   // a banknote-like slip with an amount
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
  shape(ctx, rrect(-w / 2, -48, w, 96, 10), { fill, line: 4.5, seed, grain: 0.25 });
  text(ctx, label, 0, 20, { font: '54px Slab', fill: PAL.ink, align: 'center', maxW: w - 24 }); ctx.restore();
}
const pop = (t, a, b = 1.6) => back(seg(t, a - 0.2, a + 0.4), b);
const KEEPER = { x: 1640, y: FY + 4, s: 0.95, dir: -1, view: 'q', outfit: OUTFITS.investorB };
// ---------------- o01: the letter from the tax office
function sceneO01(ctx, t) {
  const tL = wt('l1', 'letter'), tF = wt('l1', 'form'), tB = wt('l1', 'bazz'), tDue = wt('d1', 'due'), tTw = wt('d1', 'twenty'), tNev = wt('d1', 'never'), tE = wt('q1', 'eight'), tWr = wt('q1', 'wrong'), tBo = wt('q1', 'something'), tCol = wt('q1', 'collects'), tWhy = wt('q1', 'why'), tEnd = TL.end;
  const cut1 = ls('l1') - 0.7, cut2 = wt('q1', 'And', 2) - 0.35;
  if (t < cut1 + 0.45) { titleCard(ctx, t, 'October', 'A LETTER FROM THE TAX OFFICE', 'OCT'); blockCut(ctx, t, cut1); return; }
  if (t < cut2 + 0.45) {
    ctx.save(); camT(ctx, { x: 960, y: 540, z: lerp(1.0, 1.05, seg(t, cut1, cut2)) });
    room(ctx, t, { stool: false });
    calendarS(ctx, 250, 330, back(seg(t, cut1 + 0.3, cut1 + 0.9), 1.4), 'OCTOBER', 28, seg(t, tTw - 0.1, tTw + 0.7));
    const j = { ...JUNE, x: 600, dir: 1 }, u = eio(seg(t, tL - 0.6, tL + 0.8)), open = t > tF - 0.3;
    person(ctx, j, t, { face: t > tWr || t > tNev && t < tE - 0.3 ? 'wow' : open ? 'focus' : 'happy', look: [5, 0], armF: t > tL ? ik(j, 'F', 800, 560, 1) : REST_F, handF: open ? 'open' : 'grip' });
    if (!open) envelope(ctx, lerp(2080, 850, u), lerp(260, 545, u) - Math.sin(u * Math.PI) * 60, 0.9, lerp(0.5, -0.06, u), { fill: PAL.mustardL });
    basForm(ctx, 1180, 500, back(seg(t, tF - 0.3, tF + 0.4), 1.3) * 1.12, { due: seg(t, tDue - 0.1, tDue + 0.4), q: seg(t, tWr - 0.2, tWr + 0.8) });
    tag(ctx, 1660, 400, pop(t, tB), 'the BAS', 'say "bazz"', { w: 300, size: 60, seed: 5010, rot: 0.05, fill: PAL.mustardL });
    badge(ctx, 1660, 650, pop(t, tE, 1.8), '$876', { r: 140, size: 76, dy: 14, sub: 'to us?', seed: 5011 });
    ctx.restore();
  } else {
    ctx.save(); camT(ctx, { x: 960, y: 540, z: lerp(1.0, 1.05, seg(t, cut2, tEnd)) });
    room(ctx, t, { stool: false });
    const j = { ...JUNE, x: 380, dir: 1 };
    person(ctx, j, t, { face: t > tWhy ? 'wow' : 'focus', look: [5, -2], armF: REST_F });
    taxOffice(ctx, 1560, FY - 60, 1);
    if (t > tCol - 0.3) { const k = seg(t, tCol - 0.3, tCol + 0.5); arrow(ctx, [620, 440], [lerp(640, 1300, eo(k)), 440], { w: 14, head: 54, bend: 0, color: PAL.ink, fill: PAL.coral, seed: 5012 }); if (k > 0.6) tag(ctx, 950, 350, pop(t, tCol + 0.4), 'They collect', null, { w: 380, size: 46, seed: 5013, rot: -0.02 }); }
    if (t > tWhy - 0.2) { const k = seg(t, tWhy - 0.2, tWhy + 0.6); arrow(ctx, [1300, 640], [lerp(1280, 620, eo(k)), 640], { w: 14, head: 54, bend: 0, color: PAL.ink, fill: GREEN, seed: 5014 }); tag(ctx, 950, 750, pop(t, tWhy + 0.5), 'They pay us $876?', null, { w: 540, size: 50, seed: 5015, rot: 0.02, fill: PAL.mustardL }); }
    questionMark(ctx, t, 640, 250, back(seg(t, tWhy + 0.8, tWhy + 1.3), 2.2), 0.1, 180);
    ctx.restore();
    cover(ctx, t, tEnd - 1.6);
  }
  blockCut(ctx, t, cut1); blockCut(ctx, t, cut2);
}
// ---------------- o02a: two jars
function sceneO02a(ctx, t) {
  const t1 = ls('a1'), t2 = ls('a2'), t3 = ls('a3'), tEnd = TL.end, cut1 = t1 - 0.9, cut2 = t2 - 0.8, cut3 = t3 - 0.8;
  const TAX = "NOT OURS", BACK = 'CLAIM BACK';
  if (t < cut1 + 0.45) titleCard(ctx, t, 'What is a BAS?', 'MONEY PASSING THROUGH', 'OCT');
  else if (t < cut2 + 0.45) {
    const tPay = wt('a1', 'pays'), tTh = wt('a1', 'Thirty'), tG = wt('a1', 'Three'), tNev = wt('a1', 'never'), tHold = wt('a1', 'holding');
    ctx.save(); camT(ctx, { x: 960, y: 540, z: lerp(1.0, 1.04, seg(t, cut1, cut2)) });
    room(ctx, t, { stool: false });
    const j = { ...JUNE, x: 330, dir: 1 }, s = KEEPER, give = eio(seg(t, tPay - 0.2, tPay + 1.0)), split = t > tTh - 0.15, drop = eio(seg(t, tNev, tNev + 1.0));
    person(ctx, j, t, { face: t > tNev ? 'wow' : 'happy', look: [5, 0], armF: split && t < tNev ? ik(j, 'F', 540, 560, 1) : REST_F, handF: 'open' });
    person(ctx, s, t, { face: 'happy', look: [-4, 0], armF: give > 0 && give < 1 ? ik(s, 'F', 1440, 560, 1) : REST_F, handF: 'open' });
    tag(ctx, 1640, 260, pop(t, cut1 + 0.8), 'O MART', 'a store', { w: 280, size: 52, seed: 5040, rot: 0.03, fill: PAL.white });
    stool(ctx, lerp(560, 1400, eio(seg(t, t1 + 0.2, t1 + 1.6))), FY + 4, 0.8, t, false);
    if (!split) note(ctx, lerp(1420, 760, give), 500 - Math.sin(give * Math.PI) * 70, give > 0 ? 1.1 : 0, '$33', 5041, -0.04);
    else {
      note(ctx, 700, 420, pop(t, tTh), '$30', 5042, -0.04); if (t > tTh) tag(ctx, 700, 530, pop(t, tTh + 0.3), 'the price', null, { w: 220, size: 34, seed: 5043, rot: 0 });
      note(ctx, 1000, lerp(420, 640, drop), drop < 0.98 ? pop(t, tG) : 0, '$3', 5044, 0.05, PAL.mustard, 130); if (t < tNev + 0.2) tag(ctx, 1000, 530, pop(t, tG + 0.3), 'GST', null, { w: 160, size: 34, seed: 5045, rot: 0 });
    }
    gstJar(ctx, 1000, FY - 10, pop(t, tNev - 0.2, 1.3), t > tNev + 0.9 ? 3 : 0, TAX, 'GST collected', {});
    if (t > tNev + 0.9) sparkles(ctx, t, 1000, 700, tNev + 0.9, 7, 170);
    tag(ctx, 1090, 440, pop(t, tHold), 'Held for the tax office', null, { w: 500, size: 38, seed: 5046, rot: -0.03, fill: '#F6CFC4' });
    ctx.restore();
  } else if (t < cut3 + 0.45) {
    const tP = wt('a2', 'pays'), tTen = wt('a2', 'Ten'), tCl = wt('a2', 'claim'), tShe = wt('a2', 'This');
    ctx.save(); camT(ctx, { x: 960, y: 540, z: lerp(1.0, 1.04, seg(t, cut2, cut3)) });
    room(ctx, t, { stool: false });
    const j = { ...JUNE, x: 330, dir: 1 }, tm = { ...TOM, x: 1660 }, pay = eio(seg(t, tP - 0.2, tP + 1.0)), drop = eio(seg(t, tShe, tShe + 1.0)), split = t > tTen - 0.15;
    timberStack(ctx, 1240, FY, 1);
    person(ctx, tm, t, { face: 'happy', look: [-4, 0], armF: pay > 0.5 && pay < 1 ? ik(tm, 'F', 1460, 560, 1) : REST_F, handF: 'open' });
    person(ctx, j, t, { face: t > tShe ? 'happy' : 'neutral', look: [5, 0], armF: pay > 0 && pay < 0.7 ? ik(j, 'F', 540, 560, 1) : REST_F, handF: 'open' });
    tag(ctx, 1640, 260, pop(t, cut2 + 0.9), "TOM'S TIMBER", '100 kg of wood', { w: 400, size: 46, seed: 5050, rot: 0.03, fill: PAL.white });
    if (!split) note(ctx, lerp(560, 1000, pay), 440 - Math.sin(pay * Math.PI) * 60, pay > 0 ? 1.1 : 0, '$110', 5051, 0.04, '#CDEBD1', 220);
    else {
      note(ctx, 1080, 400, pop(t, tTen), '$100', 5052, 0.04, '#CDEBD1', 220); tag(ctx, 1080, 510, pop(t, tTen + 0.3), 'the wood', null, { w: 220, size: 34, seed: 5053, rot: 0 });
      note(ctx, 760, lerp(400, 640, drop), drop < 0.98 ? pop(t, tTen + 0.2) : 0, '$10', 5054, -0.05, PAL.mustard, 150); if (t < tShe + 0.2) tag(ctx, 760, 510, pop(t, tTen + 0.5), 'GST', null, { w: 160, size: 34, seed: 5055, rot: 0 });
    }
    gstJar(ctx, 760, FY - 10, pop(t, tShe - 0.2, 1.3), t > tShe + 0.9 ? 10 : 0, BACK, 'GST paid', { lid: GREEN, s: 3 });
    if (t > tShe + 0.9) sparkles(ctx, t, 760, 700, tShe + 0.9, 7, 170);
    tag(ctx, 720, 430, pop(t, tCl), 'Ours to claim', null, { w: 340, size: 40, seed: 5056, rot: -0.03, fill: '#CDEBD1' });
    ctx.restore();
  } else {
    const tO = wt('a3', 'owes'), tD = wt('a3', 'owed'), tW = wt('a3', 'which');
    ctx.save(); camT(ctx, { x: 960, y: 540, z: lerp(1.0, 1.05, seg(t, cut3, tEnd)) });
    room(ctx, t, { stool: false });
    const j = { ...JUNE, x: 960, dir: 1, view: 'front' };
    person(ctx, j, t, { face: t > tW ? 'wow' : 'happy', look: t > tW ? [Math.floor(t * 1.2) % 2 ? 5 : -5, 2] : t > tD ? [5, 2] : [-5, 2] });
    gstJar(ctx, 480, FY, 1.35, 21, TAX, 'GST collected', {});
    gstJar(ctx, 1440, FY, 1.35, 21, BACK, 'GST paid', { lid: GREEN, s: 3 });
    tag(ctx, 480, 330, pop(t, tO), 'SHE OWES', null, { w: 300, size: 48, seed: 5060, rot: -0.04, fill: '#F6CFC4' });
    tag(ctx, 1440, 330, pop(t, tD), 'SHE IS OWED', null, { w: 360, size: 48, seed: 5061, rot: 0.04, fill: '#CDEBD1' });
    questionMark(ctx, t, 1160, 480, back(seg(t, tW - 0.1, tW + 0.5), 2.2), 0.08, 190);
    ctx.restore();
    cover(ctx, t, tEnd - 1.6);
  }
  blockCut(ctx, t, cut1); blockCut(ctx, t, cut2); blockCut(ctx, t, cut3);
}
// ---------------- o03a: June sorts three months of bills
function sceneO03a(ctx, t) {
  const tF = ls('f1'), tR = ls('r1'), tG = ls('g1'), tEnd = TL.end, cut1 = tF - 0.9, cut2 = tR - 0.8, cut3 = tG - 0.8;
  const card = (l, x, y, k, col, seed, rot) => bill(ctx, x, y, k * 0.52, { head: l, color: col, lines: [['', ''], ['', '']], total: '', totalLabel: '', seed, rot });
  if (t < cut1 + 0.45) titleCard(ctx, t, 'Three months of bills', 'WHAT CAN WE CLAIM?', 'OCT');
  else if (t < cut2 + 0.45) {
    const tE = wt('f1', 'Every');
    ctx.save(); camT(ctx, { x: 960, y: 540, z: lerp(1.0, 1.04, seg(t, cut1, cut2)) });
    room(ctx, t, { stool: false });
    const j = { ...JUNE, x: 260, dir: 1 };
    person(ctx, j, t, { face: 'focus', look: [5, 1], armF: ik(j, 'F', 450, 600, 1), handF: 'open' });
    folder(ctx, 560, 770, 0.8, 'SUPPORTING DOCUMENTS');
    [['JULY', PAL.plum], ['AUGUST', PAL.teal], ['SEPTEMBER', PAL.mustardD]].forEach(([l, c], i) => { const k = back(seg(t, tE + 0.5 + i * 0.35, tE + 1.0 + i * 0.35), 1.4) * (1 - seg(t, wt('f1', 'Wages') - 0.7, wt('f1', 'Wages') - 0.3)); card(l, 880 + i * 260, 480, k, c, 5070 + i * 5, (i - 1) * 0.05); });
    const A = [['WAGES', 'Wages', 5090], ['SUPER', 'super', 5095], ['INTEREST', 'interest', 5100]], B = [['RENT', 'rent', 5110], ['WOOD', 'wood', 5115], ['POWER', 'power', 5120], ['PHONES', 'phones', 5125]];
    A.forEach(([l, w, s], i) => card(l, 760 + i * 160, 520 + (i % 2) * 14, pop(t, wt('f1', w)), PAL.inkSoft, s, (i - 1) * 0.05));
    B.forEach(([l, w, s], i) => card(l, 1250 + i * 160, 520 + (i % 2) * 14, pop(t, wt('f1', w)), GREEND, s, (i - 1.5) * 0.04));
    tag(ctx, 920, 700, pop(t, wt('f1', 'have')), 'NO GST', 'nothing to claim', { w: 340, size: 50, seed: 5130, rot: -0.03, fill: '#F6CFC4' });
    tag(ctx, 1490, 700, pop(t, wt('f1', 'have', 1)), 'HAS GST', 'keep these', { w: 340, size: 50, seed: 5131, rot: 0.03, fill: '#CDEBD1' });
    ctx.restore();
  } else if (t < cut3 + 0.45) {
    const tO = wt('r1', 'over'), tT = wt('r1', 'tax'), tN = wt('r1', 'No');
    plane(ctx, rect(-80, -80, W + 160, H + 160), PAL.mustardL, { grain: 0.25 });
    rays(ctx, W / 2, H / 2, 28, 1300, PAL.mustard, { rot: twos(t) * 0.03, alpha: 0.25 });
    tag(ctx, 960, 170, pop(t, tO), 'Bill over $82.50', 'including GST', { w: 620, size: 56, seed: 5140, rot: -0.02 });
    bill(ctx, 620, 560, pop(t, tT) * 1.4, { head: 'TAX INVOICE', color: PAL.plum, lines: [['Rent', '$200'], ['GST', '$20']], total: '$220', seed: 5141, rot: -0.04 });
    if (t > tT + 0.5) tick(ctx, 800, 760, 1.7, seg(t, tT + 0.5, tT + 0.9));
    bill(ctx, 1300, 560, pop(t, tN) * 1.4, { head: 'NO INVOICE', color: PAL.inkSoft, lines: [['Something', '$220'], ['GST', '?']], total: '$220', seed: 5146, rot: 0.04 });
    crossMark(ctx, 1530, 800, back(seg(t, wt('r1', 'claim') - 0.3, wt('r1', 'claim') + 0.2), 2) * 1.7);
  } else {
    const tM = wt('g1', 'machine'), tP = wt('g1', 'plus'), tA = wt('g1', 'almost');
    ctx.save(); camT(ctx, { x: 960, y: 540, z: lerp(1.0, 1.05, seg(t, cut3, tEnd)) });
    room(ctx, t, { stool: false });
    const w = eio(seg(t, cut3 + 0.4, tM - 0.3)), g = { ...GEORGE, x: lerp(2200, 1620, w), dir: -1 }, j = { ...JUNE, x: 400, dir: 1 };
    person(ctx, j, t, { face: t > tM ? 'wow' : 'happy', look: [5, -1], armF: REST_F });
    person(ctx, g, t, { face: 'happy', look: [-4, 0], armF: ik(g, 'F', g.x - 150, 600, 1), handF: 'grip' });
    invoiceDoc(ctx, g.x - 420, 500, lerp(0.9, 1.0, seg(t, tM - 0.2, tM + 0.4)), seg(t, tP + 0.2, tP + 0.9));
    if (t > tA) questionMark(ctx, t, 640, 260, back(seg(t, tA - 0.1, tA + 0.4), 2.2) * (1 - 0), 0.1, 150);
    ctx.restore();
    cover(ctx, t, tEnd - 1.6);
  }
  blockCut(ctx, t, cut1); blockCut(ctx, t, cut2); blockCut(ctx, t, cut3);
}
// ---------------- o05a: June lodges the form, and nothing happens
function lodgeButton(ctx, x, y, press) {   // a big push button on the table; (x, y) = table top
  const d = press * 26;
  shape(ctx, rrect(-86 + x, y - 64 + d, 172, 70, 26), { fill: PAL.coral, line: 5, seed: 5200, grain: 0.3 });
  shape(ctx, rrect(x - 120, y - 30, 240, 34, 8), { fill: PAL.inkSoft, line: 4.5, seed: 5201, grain: 0.3 });
}
function sceneO05a(ctx, t) {
  const tL = ls('l1'), tB = ls('b1'), tEnd = TL.end, cut1 = tL - 0.9, cut2 = tB - 0.9;
  if (t < cut1 + 0.45) titleCard(ctx, t, 'Lodge it', 'WHERE IS THE MONEY?', 'OCT');
  else if (t < cut2 + 0.45) {
    const tP = wt('l1', 'lodge') + 0.1, tD = wt('l1', 'Done'), tW = wt('l1', 'Weeks');
    ctx.save(); camT(ctx, { x: 960, y: 540, z: lerp(1.0, 1.04, seg(t, cut1, cut2)) });
    room(ctx, t, { stool: false });
    taxOffice(ctx, 1690, FY - 60, 0.9);
    table(ctx, 1090, 1430, 720);
    const j = { ...JUNE, x: 960, dir: 1 }, near = eio(seg(t, tP - 1.0, tP)), press = seg(t, tP, tP + 0.12) * (1 - seg(t, tP + 0.4, tP + 0.7)), back2 = 1 - eio(seg(t, tP + 0.6, tP + 1.2));
    lodgeButton(ctx, 1220, 720, press);
    tag(ctx, 1240, 860, pop(t, cut1 + 1.0), 'LODGE', null, { w: 230, size: 46, seed: 5202, rot: 0, fill: PAL.mustardL });
    person(ctx, j, t, { face: t > tD ? 'happy' : 'focus', look: t < tP - 1 ? [-5, 1] : [5, 1], armF: near > 0 && back2 > 0 ? ik(j, 'F', lerp(1060, 1160, near * back2), lerp(690, 648 + press * 20, near * back2), 1) : REST_F, handF: 'flat' });
    const u = eio(seg(t, tP + 0.25, tP + 1.4)), kF = back(seg(t, cut1 + 0.3, cut1 + 0.9), 1.3) * (1 - seg(t, tP + 0.1, tP + 0.4));
    basForm(ctx, 470, 480, kF * 1.12, { vals: ['$360', '$1,236', '$876'], due: 1 });
    if (t > tP + 0.25 && u < 1) envelope(ctx, lerp(470, 1690, u), lerp(480, 660, u) - Math.sin(u * Math.PI) * 330, lerp(1, 0.5, u), lerp(-0.1, 0.2, u), { fill: PAL.mustardL });
    tag(ctx, 470, 440, pop(t, tD), 'LODGED', 'early October', { w: 420, size: 54, seed: 5203, rot: -0.04, fill: '#CDEBD1' });
    if (t > tD + 0.4) tick(ctx, 660, 420, 1.5, seg(t, tD + 0.4, tD + 0.8));
    tag(ctx, 470, 610, pop(t, tW), 'Due: 28 October', null, { w: 400, size: 42, seed: 5204, rot: 0.03 });
    ctx.restore();
  } else {
    const tN = wt('b1', 'Thirty'), tA = wt('b1', 'again'), tX = wt('b1', 'Exactly'), tE = wt('w1', 'eight'), tWh = wt('w1', 'where');
    ctx.save(); camT(ctx, { x: 960, y: 540, z: lerp(1.0, 1.05, seg(t, cut2, tEnd)) });
    room(ctx, t, { stool: false });
    const j = { ...JUNE, x: 340, dir: 1 }, bump = 1 + 0.05 * Math.sin(Math.PI * seg(t, tA - 0.1, tA + 0.4));
    person(ctx, j, t, { face: t > tX ? 'wow' : 'focus', look: [5, -1], armF: t < tE - 0.3 ? ik(j, 'F', 540, 540, 1) : REST_F, handF: 'point' });
    bankBal(ctx, 960, 480, back(seg(t, tN - 1.0, tN - 0.4), 1.3) * 1.15 * bump, 38918.60, 0);
    tag(ctx, 960, 750, pop(t, tX), 'Exactly the same', null, { w: 460, size: 48, seed: 5210, rot: -0.02, fill: '#F6CFC4' });
    badge(ctx, 1620, 440, pop(t, tE, 1.8), '$876', { r: 150, size: 80, dy: 14, sub: 'owed to us', seed: 5211 });
    questionMark(ctx, t, 1620, 730, back(seg(t, tWh - 0.1, tWh + 0.5), 2.2), 0.1, 190);
    ctx.restore();
    cover(ctx, t, tEnd - 1.6);
  }
  blockCut(ctx, t, cut1); blockCut(ctx, t, cut2);
}
// ---------------- part 3: quick-fire bills, the school, make, sell and post
const KIDS = [['#F2C14E', '#D9A07A', '#1F1A1A', 'bob'], ['#6FA8DC', '#F2C7A0', '#B8581E', 'short'], ['#B79AD4', '#8A5A3C', '#1F1A1A', 'bob'], ['#7FB26B', '#E9B98F', '#6B4A32', 'short'], ['#E4613F', '#F2C7A0', '#E2B04A', 'bob']]
  .map(([top, skin, hairC, hairStyle], i) => ({ top, topD: top, legs: i % 2 ? '#44587E' : '#5A4A6B', legsD: '#33425F', belt: PAL.kraft, skin, hairC, band: false, hairStyle, neck: 'turtle' }));
const TEACHER = { x: 1120, y: FY + 4, s: 0.92, dir: 1, view: 'q', outfit: { ...OUTFITS.investorB, top: PAL.plum, topD: '#4E2C48', hairC: '#8E96A3', legs: '#44587E', legsD: '#33425F' } };
const STH = 165;   // height of stool() at scale 1
function kid(ctx, i, x, seat, t, o = {}) {   // a child sitting on something `seat` px above the floor (0 = on the floor)
  const s = 0.56; person(ctx, { x, y: FY + 4, s, dir: o.dir ?? -1, view: 'q', outfit: KIDS[i % 5], sit: true, drop: 252 - seat / s, shadow: seat > 0 }, t, { face: o.face ?? 'neutral', look: o.look ?? [3, -3], sit: true, armF: o.up ? { a1: -0.9, a2: -1.2 } : { a1: 1.0, a2: 0.4 }, armB: { a1: 1.9, a2: 1.2 }, handF: 'open', handB: 'flat' });
}
function classroom(ctx, x0, cx) {   // wall, blackboard, floor
  plane(ctx, rect(x0 - 80, -80, W + 160 - x0, FY + 80), '#F3DDB0', { grain: 0.25 }); plane(ctx, rect(x0 - 80, FY, W + 160 - x0, H - FY + 120), PAL.kraft, { grain: 0.35 });
  ink(ctx, [[x0 - 60, FY], [W + 60, FY]], 5, { seed: 5300, breaks: 0.35, color: PAL.kraftD });
  shape(ctx, rrect(cx - 330, 130, 660, 330, 14), { fill: PAL.brown, line: 5, seed: 5301, grain: 0.3 }); shape(ctx, rect(cx - 308, 152, 616, 286), { fill: '#2F5D50', line: 3, seed: 5302, grain: 0.3 });
  text(ctx, 'NTE PRIMARY SCHOOL', cx, 240, { font: '50px Slab', fill: PAL.white, align: 'center', maxW: 560 });
  text(ctx, '1 + 1 = 2', cx, 340, { font: '600 54px Jost', fill: PAL.mustardL, align: 'center' });
}
function ringing(ctx, x, y, t) { for (const sd of [-1, 1]) for (let i = 0; i < 2; i++) if (Math.floor(t * 6) % 3 !== i) ink(ctx, Array.from({ length: 9 }, (_, k) => { const a = -0.7 + k * 0.175, r = 95 + i * 40; return [x + sd * Math.cos(a) * r, y + Math.sin(a) * r]; }), 7, { seed: 5310 + i, color: PAL.coral, taper: false }); }
function sceneO06a(ctx, t) {
  const tR = ls('r1'), tRe = TL.lines.find(l => l.id === 'r1').t1, tG = ls('g1'), tEnd = TL.end, cut1 = tR - 0.8;
  if (t < cut1 + 0.45) { titleCard(ctx, t, 'Quick-fire!', "OCTOBER'S BILLS", 'OCT'); blockCut(ctx, t, cut1); return; }
  ctx.save(); camT(ctx, { x: 960, y: 540, z: lerp(1.0, 1.05, seg(t, cut1, tEnd)) });
  room(ctx, t, { stool: false });
  const j = { ...JUNE, x: 420, dir: 1 }, go = t > tG - 0.1;
  person(ctx, j, t, { face: go ? 'happy' : 'focus', look: [4, -2], armF: REST_F });
  tag(ctx, 1100, 330, back(seg(t, tR + 0.2, tR + 0.8), 1.6), 'ARE YOU READY?', 'eight payments, no pausing', { w: 640, size: 66, seed: 4700, rot: -0.03, fill: PAL.mustardL });
  const a = tRe + 0.2, b = tG - 0.15;
  if (t > a && t < b) {
    const u = (t - a) / (b - a), n = 3 - Math.min(2, Math.floor(u * 3)), f = (u * 3) % 1, k = 0.85 + 0.25 * Math.sin(Math.min(1, f * 2) * Math.PI / 2);
    ctx.save(); ctx.translate(1300, 640); ctx.scale(k, k);
    shape(ctx, ellipse(0, 0, 150, 150, 50), { fill: PAL.white, line: 6, seed: 4701, grain: 0.2 }); ink(ctx, subpath(ellipse(0, 0, 124, 124, 50), 1 - f), 12, { seed: 4702, color: PAL.coral, taper: false });
    text(ctx, String(n), 0, 56, { font: '700 170px Oleo', fill: PAL.ink, align: 'center' }); ctx.restore();
  }
  if (go) { const k = back(seg(t, tG - 0.1, tG + 0.4), 2.2); ctx.save(); ctx.translate(1300, 640); ctx.rotate(-0.08); ctx.scale(k, k); text(ctx, 'GO!', 0, 60, { font: '700 200px Oleo', fill: PAL.coral, plate: PAL.ink, off: [6, 6], align: 'center' }); ctx.restore(); }
  ctx.restore();
  cover(ctx, t, tEnd - 1.6);
}
function sceneO06c(ctx, t) {
  const tC = wt('c1', 'congratulations'), t2 = ls('c2'), tOut = wt('c2', 'One'), tN = wt('c2', 'Nothing'), tW = wt('c2', 'Who'), tEnd = TL.end, cut = t2 - 0.6;
  if (t < cut + 0.45) {
    plane(ctx, rect(-80, -80, W + 160, H + 160), PAL.mustardL, { grain: 0.25 });
    rays(ctx, W / 2, H / 2, 28, 1300, PAL.mustard, { rot: twos(t) * 0.05, alpha: 0.4 });
    const hop = Math.abs(Math.sin(t * 6)) * 18, j = { ...JUNE, x: 600, dir: 1, y: JUNE.y - hop }, g = { ...GEORGE, x: 1360, dir: -1, y: GEORGE.y - hop * 0.7 }, su = { ...SUE, x: 1020, dir: -1, y: SUE.y - hop * 0.85 };
    person(ctx, j, t, { face: 'happy', armF: ik(j, 'F', 720, 380 - hop), armB: ik(j, 'B', 500, 380 - hop), handF: 'open', handB: 'open', look: [3, -4] });
    person(ctx, su, t, { face: 'happy', look: [-2, -4], armB: SUE_B, handB: 'grip', prop: PENG });
    person(ctx, g, t, { face: 'happy', armF: ik(g, 'F', 1240, 420), armB: ik(g, 'B', 1480, 420), handF: 'open', handB: 'open', look: [-3, -4] });
    const k = back(seg(t, tC - 0.4, tC + 0.3), 1.5);
    if (k > 0) { ctx.save(); ctx.translate(W / 2, 200); ctx.rotate(-0.03); ctx.scale(k, k); shape(ctx, rrect(-640, -90, 1280, 180, 36), { fill: PAL.coral, line: 6, seed: 4710, grain: 0.3 }); text(ctx, 'CONGRATULATIONS!', 0, 36, { font: '110px Slab', fill: PAL.white, plate: PAL.coralD, off: [6, 6], align: 'center', maxW: 1180 }); ctx.restore(); }
    confetti(ctx, t, tC - 0.3); sparkles(ctx, t, 600, 360, tC, 8, 160); sparkles(ctx, t, 1360, 380, tC + 0.3, 8, 160);
  } else {
    ctx.save(); camT(ctx, { x: 960, y: 540, z: lerp(1.0, 1.05, seg(t, cut, tEnd)) });
    room(ctx, t, { stool: false });
    const j = { ...JUNE, x: 340, dir: 1 }, u = eio(seg(t, tOut, tN - 0.6)), amt = Math.round((38918.60 - 1463.90 * u) * 100) / 100;
    person(ctx, j, t, { face: t > tOut + 0.6 ? 'wow' : 'focus', look: [5, -1], armF: REST_F });
    bankBal(ctx, 960, 480, back(seg(t, t2 - 0.1, t2 + 0.5), 1.3) * 1.15, amt, seg(t, tN - 0.8, tN - 0.3), 'down $1,463.90');
    tag(ctx, 960, 760, pop(t, tN), 'Money in: $0', null, { w: 420, size: 50, seed: 5320, rot: -0.02, fill: '#F6CFC4' });
    questionMark(ctx, t, 1600, 480, back(seg(t, tW - 0.1, tW + 0.5), 2.2), 0.1, 230);
    ctx.restore();
    cover(ctx, t, tEnd - 1.6);
  }
  blockCut(ctx, t, cut);
}
function sceneO07a(ctx, t) {
  const tR = ls('r1'), tIt = wt('r1', 'It'), tNo = wt('s1', 'nothing'), tF = wt('s1', 'forty'), tJ = wt('s1', 'Just'), tC = ls('c1'), tEnd = TL.end, cut1 = tR - 0.9, cut2 = tIt - 0.45, cut3 = tC - 0.8;
  if (t < cut1 + 0.45) titleCard(ctx, t, 'The phone rings', 'WHO COULD IT BE?', 'OCT');
  else if (t < cut2 + 0.45) {
    room(ctx, t, { stool: false }); table(ctx, 800, 1240, 700);
    const j = { ...JUNE, x: 420, dir: 1 }, su = { ...SUE, x: 1560, dir: -1 }, sh = Math.sin(t * 50) * 0.12;
    person(ctx, j, t, { face: 'wow', look: [5, 1] }); person(ctx, su, t, { face: 'wow', look: [-5, 1], armF: ik(su, 'F', 1400, 640, 1), handF: 'open' });
    deskPhone(ctx, 1020, 640, 1.1, sh); ringing(ctx, 1020, 640, t);
  } else if (t < cut3 + 0.45) {
    const ear = (p, side) => ik(p, 'F', p.x + side * 50 * p.s, p.y - 420 * p.s, 1), ph = { kind: 'phone', hand: 'F', dx: -4, dy: -26, rot: 0.25 };
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 780, H); ctx.clip(); ctx.save(); ctx.translate(-300, 0); room(ctx, t, { stool: false }); ctx.restore();
    const su = { ...SUE, x: 420, dir: 1 }; person(ctx, su, t, { face: 'happy', look: [4, 0], armF: ear(su, 1), handF: 'grip', prop: ph }); ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.rect(780, 0, W - 780, H); ctx.clip(); classroom(ctx, 780, 1460);
    const te = { ...TEACHER, x: 960 }; person(ctx, te, t, { face: 'neutral', look: [-4, 0], armF: ear(te, 1), handF: 'grip', prop: ph });
    for (let i = 0; i < 4; i++) kid(ctx, i, 1240 + i * 185, 0, t, { face: t > tNo && t < tF ? 'wow' : 'neutral', look: [Math.floor(t * 0.8 + i) % 2 ? 4 : -4, -3] });
    ctx.restore(); ink(ctx, [[780, -20], [780, H + 20]], 10, { seed: 5330, taper: false });
    badge(ctx, 735, 470, pop(t, tF, 1.8), '40', { r: 125, size: 92, dy: 14, sub: 'stools', seed: 5331 });
    tag(ctx, 735, 660, pop(t, tJ), 'just this once', null, { w: 310, size: 38, seed: 5332, rot: 0.03, fill: PAL.mustardL });
  } else {
    const tO = wt('c1', 'One'), tS = wt('c1', 'sixty'), tFo = wt('c1', 'forty'), tT = wt('c1', 'ten', 1), tG = wt('c1', 'Can');
    ctx.save(); camT(ctx, { x: 960, y: 540, z: lerp(1.0, 1.05, seg(t, cut3, tEnd)) });
    room(ctx, t, { stool: false });
    stoolRack(ctx, 1480, FY - 10, 1, t, t > tT ? 2 : 16);
    tag(ctx, 1480, FY - 440, pop(t, tO), '110 stools', 'on the shelf', { w: 380, seed: 5340, rot: 0.03, fill: PAL.mustardL });
    const su = { ...SUE, x: 960, dir: 1 }; person(ctx, su, t, { face: t > tT ? 'wow' : 'focus', look: [5, -1], armF: t < tT ? ik(su, 'F', 1130, 560, 1) : REST_F, handF: 'point' });
    tag(ctx, 420, 400, pop(t, tS), 'Stores: 60', null, { w: 420, size: 54, seed: 5341, rot: -0.03 });
    tag(ctx, 420, 530, pop(t, tFo), 'School: 40', null, { w: 420, size: 54, seed: 5342, rot: 0.02 });
    tag(ctx, 420, 670, pop(t, tT), 'Left: 10', null, { w: 420, size: 60, seed: 5343, rot: -0.02, fill: '#F6CFC4' });
    ctx.restore(); cover(ctx, t, tEnd - 1.6);
  }
  blockCut(ctx, t, cut1); blockCut(ctx, t, cut2); blockCut(ctx, t, cut3);
}
function sceneO08a(ctx, t) {
  const tM = ls('m1'), tD = ls('d1'), tK = ls('k1'), tEnd = TL.end, cut1 = tM - 0.9, cut2 = tD - 0.8, cut3 = tK - 0.8;
  if (t < cut1 + 0.45) titleCard(ctx, t, 'Make, sell, post', 'THE SPEED ROUND', 'OCT');
  else if (t < cut2 + 0.45) {
    const tN = wt('m1', 'Ninety'), tT = wt('m1', 'two'), run = t > tM + 0.3;
    ctx.save(); camT(ctx, { x: lerp(960, 980, seg(t, cut1, cut2)), y: 540, z: 1.0 });
    room(ctx, t, { stool: false }); belt(ctx, t, 100, 760, 826, run, 710); belt(ctx, t, 1160, 1840, 826, run, 730);
    if (run) for (let i = 0; i < 3; i++) plank(ctx, 440 + ((t - tM) * 150 + i * 110) % 320, 824, 750 + i * 4);
    machine(ctx, t, run, { press: false });
    const n = Math.min(90, Math.floor(90 * eio(seg(t, tM + 0.4, tN + 0.5))));
    if (run) for (let i = 0; i < 3; i++) { const u = ((t - tM) * 0.5 + i / 3) % 1; stool(ctx, lerp(1180, 1820, u), 822, 0.42, t, false); }
    if (n > 0) badge(ctx, 1560, 500, 1, String(n), { r: 130, size: 84, dy: 4, sub: 'new stools', seed: 3900 });
    tag(ctx, 1560, 250, pop(t, tT), '200 stools', '110 + 90', { w: 380, size: 54, seed: 5350, rot: 0.03, fill: PAL.mustardL });
    const g = { ...GEORGE, x: 520, dir: 1 }, k = Math.sin(t * 5);
    person(ctx, g, t, { face: 'happy', look: [4, 0], armF: run ? ik(g, 'F', 600 + 30 * (k > 0), 790) : REST_F, armB: { a1: 2.25, a2: -1.45 }, handB: 'grip', prop: { kind: 'hammer', hand: 'B', rot: -0.4 } });
    ctx.restore();
  } else if (t < cut3 + 0.45) {
    const tTw = wt('d1', 'Twenty'), tTh = wt('d1', 'three'), tFo = wt('d1', 'Forty'), tP = wt('d1', 'pay'), arr = eio(seg(t, cut2 + 0.2, tD + 1.2)), leave = eio(seg(t, tP - 0.6, tP + 1.2)), vx = lerp(2000, 760, arr) - leave * 1700;
    ctx.save(); camT(ctx, { x: 980, y: 470, z: 1.06 });
    building(ctx, t, { sign: 1 });
    const nb = arr < 1 ? 12 : Math.max(0, 12 - Math.floor(12 * seg(t, tTw - 0.4, tFo + 0.8)));
    const j = { ...JUNE, x: 300, dir: 1 }; person(ctx, j, t, { face: 'happy', look: [4, 0], armF: leave > 0.1 ? ik(j, 'F', 440, 420) : REST_F, handF: 'open' });
    postVan(ctx, vx, FY + 4, t, (arr > 0 && arr < 1) || (leave > 0 && leave < 1), true);
    for (let i = 0; i < nb; i++) stoolBox(ctx, 1560 + (i % 4) * 88, FY + 20 - Math.floor(i / 4) * 62, 0.88, 3980 + i);
    [['O MART', '20', tTw, PAL.white], ['KAY MART', '20', tTw + 0.45, PAL.white], ['MAN SHOP', '20', tTh, PAL.white], ['SCHOOL', '40', tFo, PAL.mustardL]].forEach(([l, n, a, c], i) => tag(ctx, 640 + i * 285, 330, pop(t, a), l, n + ' stools', { w: 260, size: 42, seed: 5360 + i, rot: (i % 2 ? 1 : -1) * 0.03, fill: c }));
    badge(ctx, 1420, 610, pop(t, tP, 1.8), '+$3,300', { r: 175, size: 62, dy: 14, sub: 'GST included', seed: 5365 });
    ctx.restore();
  } else {
    const tC = wt('k1', 'children'), tS = wt('k1', 'sit');
    ctx.save(); camT(ctx, { x: 960, y: 540, z: lerp(1.0, 1.06, seg(t, cut3, tEnd)) });
    classroom(ctx, 0, 1120);
    person(ctx, { ...TEACHER, x: 340 }, t, { face: 'happy', look: [4, 0], armF: ik({ ...TEACHER, x: 340 }, 'F', 480, 440, 1), handF: 'open' });
    for (let i = 0; i < 5; i++) {
      const x = 660 + i * 235, a = tS - 0.3 + i * 0.12, u = seg(t, a, a + 0.5), s = 0.6;
      if (t > tC - 0.6) stool(ctx, x, FY + 4, s * back(seg(t, tC - 0.6 + i * 0.1, tC - 0.1 + i * 0.1), 1.4), t, false);
      ctx.save(); ctx.translate(0, -Math.sin(u * Math.PI) * 70); kid(ctx, i, x, u * STH * s, t, { face: u > 0.5 ? 'happy' : 'neutral', up: u > 0.9 && i % 2 === 0, look: [-4, -3] }); ctx.restore();
    }
    if (t > tS + 0.8) for (let i = 0; i < 3; i++) sparkles(ctx, t, 760 + i * 380, 560, tS + 0.8 + i * 0.15, 6, 130);
    ctx.restore(); cover(ctx, t, tEnd - 1.6);
  }
  blockCut(ctx, t, cut1); blockCut(ctx, t, cut2); blockCut(ctx, t, cut3);
}
// ---- October part 4: the scoreboard and Sue's car ----
function octBoard(ctx, x, y, k, o) {   // centre-top at (x, y); o = { kIn, kOut, kRes }
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  shape(ctx, rrect(-400, 0, 800, 520, 30), { fill: PAL.white, line: 6, seed: 5400, grain: 0.2 });
  shape(ctx, rrect(-376, 22, 752, 90, 22), { fill: PAL.coral, line: 0, seed: 5401, grain: 0.3 });
  text(ctx, 'OCTOBER', 0, 88, { font: '72px Slab', fill: PAL.white, align: 'center', track: 6 });
  ink(ctx, [[0, 130], [0, 370]], 4, { seed: 5402, taper: false });
  [[-200, 'IN', GREEND, o.kIn, '$3,202', 'sales 3,000 + interest 202'], [200, 'OUT', PAL.coralD, o.kOut, '$1,740', 'wood 110 + expenses 1,630']].forEach(([cx, h, c, kk, a, b]) => {
    text(ctx, h, cx, 170, { font: '600 34px Jost', fill: c, align: 'center', track: 4 });
    if (kk > 0) { ctx.save(); ctx.translate(cx, 250); ctx.scale(kk, kk); text(ctx, a, 0, 0, { font: '64px Slab', fill: PAL.ink, align: 'center' }); text(ctx, b, 0, 56, { font: '600 26px Jost', fill: PAL.inkSoft, align: 'center', maxW: 350 }); ctx.restore(); }
  });
  ink(ctx, [[-360, 386], [360, 386]], 4, { seed: 5403, taper: false });
  if (o.kRes > 0) {
    shape(ctx, rrect(-360, 402, 720, 96, 18), { fill: GREEN, line: 0, seed: 5404, grain: 0.3, alpha: clamp(o.kRes) });
    ctx.save(); ctx.translate(0, 474); ctx.scale(o.kRes, o.kRes); text(ctx, 'PROFIT  $1,462', 0, 0, { font: '68px Slab', fill: PAL.white, align: 'center' }); ctx.restore();
  }
  ctx.restore();
}
function sceneO10a(ctx, t) {
  const tS = ls('s1'), tP = ls('p1'), tY = ls('y1'), tN = ls('n1'), tEnd = TL.end, cut1 = tS - 0.9, cut2 = tY - 0.75, cut3 = tN - 0.9;
  if (t < cut1 + 0.45) titleCard(ctx, t, 'Still in the red?', 'THE OCTOBER RESULTS', 'OCT');
  else if (t < cut2 + 0.45) {
    const tOne = wt('p1', 'one');
    ctx.save(); camT(ctx, { x: 960, y: 540, z: lerp(1.0, 1.03, seg(t, cut1, cut2)) });
    room(ctx, t, { stool: false });
    octBoard(ctx, 960, 120, back(seg(t, cut1 + 0.4, cut1 + 1.0), 1.3), { kIn: pop(t, wt('s1', 'three')), kOut: pop(t, wt('s1', 'one')), kRes: pop(t, tOne) });
    if (t > tOne) confetti(ctx, t, tOne + 0.1, 50);
    tag(ctx, 960, 730, pop(t, wt('p1', 'More')), 'September: $395', null, { w: 440, size: 48, seed: 5410, rot: -0.02, fill: PAL.mustardL });
    person(ctx, { ...JUNE, x: 270, dir: 1 }, t, { face: t > tOne ? 'wow' : 'focus', look: [5, -3], armF: REST_F });
    person(ctx, { ...SUE, x: 1690, dir: -1 }, t, { face: 'happy', look: [-5, -2], armB: SUE_B, handB: 'grip', prop: PENG });
    ctx.restore();
  } else if (t < cut3 + 0.45) {   // the year so far: a bar that climbs through zero, drawn to scale
    const tAf = wt('y1', 'After'), tAdd = wt('y1', 'Add'), tOne = wt('y1', 'One'), tBl = wt('y1', 'black'), u = eio(seg(t, tAdd, tOne - 0.05)), v = lerp(-379, 1083, u), z = 670, px = 0.34;
    ctx.save(); camT(ctx, { x: 960, y: 540, z: lerp(1.0, 1.04, seg(t, cut2, cut3)) });
    room(ctx, t, { stool: false });
    shape(ctx, rrect(620, 90, 680, 800, 30), { fill: PAL.white, line: 6, seed: 5420, grain: 0.2 });
    text(ctx, 'THE YEAR SO FAR', 960, 160, { font: '54px Slab', fill: PAL.ink, align: 'center', maxW: 600 });
    const kb = eio(seg(t, tAf, tAf + 0.7)), h = v * px * kb;
    if (kb > 0 && Math.abs(h) > 2) shape(ctx, rect(860, Math.min(z, z - h), 200, Math.abs(h)), { fill: v < 0 ? PAL.coral : GREEN, line: 5, seed: 5421, grain: 0.3 });
    ink(ctx, [[670, z], [1250, z]], 6, { seed: 5422, taper: false }); text(ctx, '$0', 690, z - 16, { font: '600 34px Jost', fill: PAL.inkSoft });
    const s = v < 0 ? '($' + Math.round(-v) + ')' : '$' + Math.round(v).toLocaleString('en-US');
    if (kb > 0.6) text(ctx, s, 960, v < 0 ? z - h + 60 : z - h - 26, { font: '66px Slab', fill: v < 0 ? PAL.coralD : GREEND, align: 'center' });
    const won = t > tOne - 0.05, hop = won ? Math.abs(Math.sin((t - tOne) * 6)) * 16 : 0, j = { ...JUNE, x: 330, dir: 1, y: JUNE.y - hop }, su = { ...SUE, x: 1600, dir: -1, y: SUE.y - hop * 0.8 };
    person(ctx, j, t, won ? { face: 'happy', look: [5, -3], armF: ik(j, 'F', 450, 390 - hop), armB: ik(j, 'B', 230, 390 - hop), handF: 'open', handB: 'open' } : { face: 'focus', look: [5, u > 0.3 ? -1 : 2], armF: REST_F });
    person(ctx, su, t, { face: won ? 'happy' : 'neutral', look: [-5, -2], armB: SUE_B, handB: 'grip', prop: PENG });
    if (won) { confetti(ctx, t, tOne, 70); sparkles(ctx, t, 960, 260, tOne + 0.1, 8, 200); }
    tag(ctx, 960, 780, pop(t, tBl), 'In the black!', 'for the first time', { w: 400, size: 54, seed: 5425, rot: -0.02, fill: '#CDEBD1' });
    ctx.restore();
  } else {   // October with and without the school: bars drawn to scale
    const tW = wt('n1', 'Without'), tTh = wt('n1', 'three'), tSe = wt('n1', 'September'), tJ = wt('n1', 'just'), z = 795, px = 0.36, lift = eio(seg(t, tW, tW + 1.1));
    ctx.save(); camT(ctx, { x: 960, y: 540, z: lerp(1.0, 1.04, seg(t, cut3, tEnd)) });
    room(ctx, t, { stool: false });
    shape(ctx, rrect(560, 80, 1240, 790, 30), { fill: PAL.white, line: 6, seed: 5430, grain: 0.2 });
    text(ctx, 'MONTHLY PROFIT', 1180, 150, { font: '54px Slab', fill: PAL.ink, align: 'center' });
    ink(ctx, [[620, z], [1740, z]], 6, { seed: 5431, taper: false });
    [['SEPTEMBER', 780], ['OCTOBER', 1120]].forEach(([s, x]) => text(ctx, s, x, z + 50, { font: '600 34px Jost', fill: PAL.ink, align: 'center', track: 2 }));
    shape(ctx, rect(690, z - 395 * px, 180, 395 * px), { fill: PAL.blueL, line: 5, seed: 5432, grain: 0.3 });
    text(ctx, '$395', 780, z - 395 * px - 22, { font: '52px Slab', fill: PAL.ink, align: 'center' });
    shape(ctx, rect(1030, z - 393 * px, 180, 393 * px), { fill: GREEN, line: 5, seed: 5433, grain: 0.3 });
    if (t > tTh - 0.1) text(ctx, '$393', 1120, z - 393 * px - 22, { font: '52px Slab', fill: GREEND, align: 'center' });
    ctx.save(); ctx.translate(lift * 370, -lift * 40); ctx.rotate(lift * 0.04);
    shape(ctx, rect(1030, z - 1462 * px, 180, 1069 * px), { fill: PAL.mustard, line: 5, seed: 5434, grain: 0.3 });
    text(ctx, lift > 0.5 ? '$1,069' : '$1,462', 1120, z - 1462 * px - 22, { font: '52px Slab', fill: PAL.ink, align: 'center' });
    text(ctx, 'THE', 1120, z - 960 * px - 20, { font: '600 34px Jost', fill: PAL.ink, align: 'center' }); text(ctx, 'SCHOOL', 1120, z - 960 * px + 22, { font: '600 34px Jost', fill: PAL.ink, align: 'center' });
    ctx.restore();
    if (t > tSe) sparkles(ctx, t, 950, z - 200, tSe, 6, 120);
    tag(ctx, 1480, 715, pop(t, tJ), 'just this once', null, { w: 340, size: 42, seed: 5435, rot: 0.03, fill: PAL.mustardL });
    person(ctx, { ...JUNE, x: 300, dir: 1 }, t, { face: t > tJ - 0.2 ? 'wow' : 'focus', look: [5, -1], armF: REST_F });
    ctx.restore(); cover(ctx, t, tEnd - 1.6);
  }
  blockCut(ctx, t, cut1); blockCut(ctx, t, cut2); blockCut(ctx, t, cut3);
}
function carPic(ctx, x, y, s, col = PAL.coral) {   // a small car facing left; (x, y) = middle of the ground line
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  shape(ctx, spline([[-120, -82], [-78, -140], [10, -148], [72, -128], [112, -80]], false, 8).concat([[112, -76], [-120, -76]]), { fill: PAL.blueL, line: 5, seed: 5440, grain: 0.15 });
  ink(ctx, [[-6, -146], [-2, -78]], 6, { seed: 5441, taper: false });
  shape(ctx, rrect(-196, -86, 380, 62, 26), { fill: col, line: 5, seed: 5442, grain: 0.3 });
  shape(ctx, ellipse(-180, -58, 11, 13, 14), { fill: PAL.mustardL, line: 3, seed: 5443, grain: 0, off: [0, 0] });
  ink(ctx, [[4, -62], [34, -62]], 5, { seed: 5444, taper: false });
  [-112, 104].forEach((dx, i) => { shape(ctx, ellipse(dx, -24, 34, 34, 24), { fill: PAL.ink, line: 0, seed: 5445 + i, grain: 0.1, off: [0, 0] }); shape(ctx, ellipse(dx, -24, 14, 14, 16), { fill: PAL.white, line: 0, seed: 5447 + i, grain: 0, off: [0, 0] }); });
  ctx.restore();
}
function busPic(ctx, x, y, s) {   // a city bus facing left, with stools on the roof
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (let i = 0; i < 3; i++) stool(ctx, -90 + i * 95, -196, 0.2, 0, false);
  shape(ctx, rrect(-200, -196, 400, 168, 22), { fill: PAL.teal, line: 5, seed: 5450, grain: 0.3 });
  for (let i = 0; i < 4; i++) shape(ctx, rrect(-180 + i * 92, -172, 78, 62, 8), { fill: PAL.white, line: 3.5, seed: 5451 + i, grain: 0.1 });
  text(ctx, 'BUS', 10, -52, { font: '46px Slab', fill: PAL.white, align: 'center' });
  [-120, 120].forEach((dx, i) => { shape(ctx, ellipse(dx, -26, 32, 32, 24), { fill: PAL.ink, line: 0, seed: 5456 + i, grain: 0.1, off: [0, 0] }); shape(ctx, ellipse(dx, -26, 13, 13, 16), { fill: PAL.white, line: 0, seed: 5458 + i, grain: 0, off: [0, 0] }); });
  ctx.restore();
}
function brochure(ctx, x, y, k, rot = 0) {   // the car brochure, local 460 x 340
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
  shape(ctx, rrect(-230, -170, 460, 340, 14), { fill: PAL.white, line: 5, seed: 5460, grain: 0.15 });
  shape(ctx, rect(-212, -152, 424, 74), { fill: PAL.blue, line: 0, seed: 5461, grain: 0.3 });
  text(ctx, 'COMPANY CARS', 0, -98, { font: '50px Slab', fill: PAL.white, align: 'center', maxW: 390 });
  shape(ctx, rect(-212, -66, 424, 170), { fill: PAL.mustardL, line: 0, seed: 5462, grain: 0.2 });
  carPic(ctx, 6, 96, 0.92);
  text(ctx, 'for people who sell a lot', 0, 142, { font: '600 28px Jost', fill: PAL.inkSoft, align: 'center', maxW: 400 });
  ctx.restore();
}
function say(ctx, x, y, k, lines, tail, seed, o = {}) {   // a speech bubble; tail = where it points
  if (k <= 0) return; const w = o.w ?? 460, h = 60 + lines.length * 62;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  shape(ctx, [[-34, h / 2 - 8], [tail[0] - x, tail[1] - y], [34, h / 2 - 8]], { fill: PAL.white, line: 5, seed: seed + 1, grain: 0.1 });
  shape(ctx, rrect(-w / 2, -h / 2, w, h, 40), { fill: PAL.white, line: 5, seed, grain: 0.15 });
  shape(ctx, rect(-28, h / 2 - 16, 56, 11), { fill: PAL.white, line: 0, seed: seed + 2, grain: 0, off: [0, 0] });
  lines.forEach((s, i) => text(ctx, s, 0, -h / 2 + 74 + i * 62, { font: '54px Slab', fill: PAL.ink, align: 'center', maxW: w - 50 }));
  ctx.restore();
}
function thought(ctx, x, y, k, w, h, to, seed) {   // a thought bubble with three small puffs leading to `to`
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  [0.45, 0.68, 0.88].forEach((u, i) => shape(ctx, ellipse((to[0] - x) * u, (to[1] - y) * u, 26 - i * 7, 20 - i * 5, 20), { fill: PAL.white, line: 4, seed: seed + 1 + i, grain: 0.1 }));
  const pts = []; for (let i = 0; i < 120; i++) { const a = i / 120 * TAU, r = 1 + 0.055 * Math.abs(Math.sin(a * 5)) * 2; pts.push([Math.cos(a) * w / 2 * r, Math.sin(a) * h / 2 * r]); }
  shape(ctx, pts, { fill: PAL.white, line: 5, seed, grain: 0.12 }); ctx.restore();
}
function sceneO11a(ctx, t) {
  const tS = ls('s1'), tFo = wt('s1', 'Forty'), tBus = wt('s1', 'bus'), tB = ls('b1'), tCar = wt('b1', 'company'), tJ = ls('j1'), tWe = wt('j1', 'We'), tW = ls('w1'), tWho = wt('w1', 'Who'), tE = ls('e1'), tRent = wt('e1', 'rent'), tOurs = wt('e1', 'ours'), tEnd = TL.end, cut1 = tS - 0.9, cut2 = tB - 0.7, cut3 = tJ - 0.8, cut4 = tE - 0.8;
  if (t < cut1 + 0.45) titleCard(ctx, t, 'Sue has an idea', '31 OCTOBER, AFTER WORK', 'OCT');
  else if (t < cut2 + 0.45) {
    const u = eio(seg(t, cut1 + 0.3, tS + 1.6)), walk = u > 0 && u < 1, su = { ...SUE, x: lerp(2080, 1420, u), dir: -1, y: SUE.y - (walk ? Math.abs(Math.sin(t * 9)) * 12 : 0) };
    ctx.save(); camT(ctx, { x: 960, y: 540, z: lerp(1.0, 1.03, seg(t, cut1, cut2)) });
    room(ctx, t, { stool: false }); table(ctx, 560, 1080, 700); worksheet(ctx, 760, 640, 0.8, 4);
    person(ctx, { ...JUNE, x: 340, dir: 1 }, t, { face: t > tFo && t < tBus ? 'happy' : 'neutral', look: [5, -1], armF: REST_F });
    person(ctx, su, t, { face: t > tBus - 0.3 ? 'focus' : 'happy', look: [-5, 0], armB: SUE_B, handB: 'grip', prop: PENG });
    badge(ctx, 860, 300, pop(t, tFo, 1.8) * (1 - eio(seg(t, tBus - 0.7, tBus - 0.4))), '40', { r: 125, size: 92, dy: 14, sub: 'stools', seed: 5470 });
    const kt = pop(t, tBus - 0.3); thought(ctx, 880, 290, kt, 520, 330, [1290, 400], 5471);
    if (kt > 0) busPic(ctx, 880 + Math.sin(t * 7) * 3, 290 + 130 * kt, 0.98 * kt);
    ctx.restore();
  } else if (t < cut3 + 0.45) {   // close on the desk: the brochure slides in
    plane(ctx, rect(-80, -80, W + 160, H + 160), PAL.kraftL, { grain: 0.4 });
    for (let i = 0; i < 7; i++) ink(ctx, [[-60, 90 + i * 160], [W + 60, 70 + i * 160]], 3, { seed: 5480 + i, color: PAL.kraftD, breaks: 0.3 });
    ctx.save(); ctx.translate(330, 760); ctx.rotate(-0.08); worksheet(ctx, 0, 0, 1.7, 4); ctx.restore();
    const u = eo(seg(t, tB, tB + 1.3)); brochure(ctx, lerp(2500, 1000, u), lerp(330, 480, u), 2.0, lerp(0.5, -0.05, u));
    if (t > tCar) sparkles(ctx, t, 1000, 480, tCar, 8, 560);
  } else if (t < cut4 + 0.45) {
    ctx.save(); camT(ctx, { x: 960, y: 540, z: lerp(1.0, 1.04, seg(t, cut3, cut4)) });
    room(ctx, t, { stool: false }); table(ctx, 620, 1240, 700); brochure(ctx, 930, 600, 0.62, -0.05);
    const shake = t > tJ && t < tWe + 1.2 ? Math.sin(t * 9) * 5 : 0, su = { ...SUE, x: 1500, dir: -1 };
    person(ctx, { ...JUNE, x: 400, dir: 1 }, t, { face: t > tWho ? 'wow' : 'focus', look: [5 + shake, 1], armF: REST_F });
    person(ctx, su, t, { face: t > tW - 0.2 ? 'wink' : 'neutral', look: [-5, 0], armB: SUE_B, handB: 'grip', prop: PENG, armF: t > tWho - 0.2 ? ik(su, 'F', 1330, 520, 1) : REST_F, handF: 'open' });
    say(ctx, 740, 190, pop(t, tWe) * (1 - eio(seg(t, tW - 0.3, tW))), ["We can't", 'buy a car.'], [500, 400], 5490);
    say(ctx, 1150, 200, pop(t, tWho), ['Who said buy?'], [1390, 390], 5494, { w: 500 });
    ctx.restore();
  } else {   // June wonders: rented, but is it ours?
    ctx.save(); camT(ctx, { x: 960, y: 540, z: lerp(1.0, 1.05, seg(t, cut4, tEnd)) });
    room(ctx, t, { stool: false }); table(ctx, 500, 880, 700);
    const j = { ...JUNE, x: 320, dir: 1 };
    person(ctx, j, t, { face: t > tRent ? 'focus' : 'neutral', look: t > tRent - 0.3 ? [5, -4] : [3, 5], armF: REST_F });
    brochure(ctx, 680, 610, 0.5, 0.05);
    const kt = pop(t, tRent - 0.5); thought(ctx, 1290, 380, kt, 860, 560, [480, 350], 5500);
    if (kt > 0.5) {
      carPic(ctx, 1290, 520, 1.5 * kt);
      tag(ctx, 1100, 620, pop(t, tRent), 'RENTED', null, { w: 260, size: 50, seed: 5504, rot: -0.06, fill: PAL.mustardL });
      tag(ctx, 1480, 620, pop(t, tOurs - 0.2), 'OURS?', null, { w: 240, size: 50, seed: 5505, rot: 0.05, fill: '#CDEBD1' });
    }
    questionMark(ctx, t, 1600, 260, back(seg(t, tOurs, tOurs + 0.6), 2.2), 0.1, 170);
    tag(ctx, 1290, 850, pop(t, TL.lines.find(l => l.id === 'e1').t1 + 0.3), 'Next: November', null, { w: 460, size: 52, seed: 5506, rot: -0.02, fill: PAL.mustardL });
    ctx.restore(); cover(ctx, t, tEnd - 1.6);
  }
  blockCut(ctx, t, cut1); blockCut(ctx, t, cut2); blockCut(ctx, t, cut3); blockCut(ctx, t, cut4);
}
// ================================================================ NOVEMBER part 1: Sue's contract, the refund, the bills, make/sell/post
function contract(ctx, x, y, k, sign, rot = -0.03, owner = 0) {   // the lease contract, local 460 x 580
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
  shape(ctx, rect(-230, -290, 460, 580), { fill: PAL.white, line: 5, seed: 5600, grain: 0.2, breaks: 0.1 });
  shape(ctx, rect(-230, -290, 460, 84), { fill: PAL.blue, line: 0, seed: 5601, grain: 0.3 });
  text(ctx, 'CAR LEASE', 0, -230, { font: '54px Slab', fill: PAL.white, align: 'center', maxW: 420 });
  carPic(ctx, 4, -104, 0.5);
  [['Starts', '1 November'], ['Term', '36 months'], ['Each month', '$174.29 + GST'], ['To keep it', '$4,500 at the end']].forEach(([a, b], i) => {
    text(ctx, a, -196, -34 + i * 52, { font: '500 28px Jost', fill: PAL.inkSoft }); text(ctx, b, 196, -34 + i * 52, { font: '600 31px Jost', fill: PAL.ink, align: 'right', maxW: 270 });
    ink(ctx, [[-196, -18 + i * 52], [196, -18 + i * 52]], 2, { seed: 5602 + i, taper: false, color: PAL.blueL });
  });
  if (owner > 0) { shape(ctx, rect(-206, 140, 412 * clamp(owner), 34), { fill: PAL.mustard, line: 0, seed: 5599, grain: 0, off: [0, 0] }); text(ctx, 'Owner', -196, 167, { font: '500 28px Jost', fill: PAL.ink }); text(ctx, 'The leasing company', 196, 167, { font: '600 31px Jost', fill: PAL.ink, align: 'right', maxW: 290 }); }
  ink(ctx, [[-196, 236], [120, 236]], 3, { seed: 5608, taper: false }); text(ctx, 'signed', -196, 266, { font: '500 24px Jost', fill: PAL.inkSoft });
  if (sign > 0) ink(ctx, subpath([[-176, 222], [-150, 180], [-124, 228], [-98, 188], [-72, 226], [-40, 192], [-6, 218], [40, 200], [104, 212]], clamp(sign)), 6, { seed: 5609, color: PAL.blueD });
  ctx.restore();
}
function carKey(ctx, x, y, k, rot = 0) {   // a car key on a ring, bow at the origin
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
  ink(ctx, ellipse(-62, 0, 30, 30, 24).concat([[-32, 0]]), 6, { seed: 5610, color: PAL.inkSoft, taper: false });
  shape(ctx, rect(40, -10, 110, 20), { fill: PAL.mustardL, line: 4, seed: 5611, grain: 0.1 });
  [[92, 14], [118, 20], [138, 12]].forEach(([dx, h], i) => shape(ctx, rect(dx - 7, 8, 14, h), { fill: PAL.mustardL, line: 3, seed: 5612 + i, grain: 0 }));
  shape(ctx, rrect(-44, -36, 100, 72, 24), { fill: PAL.ink, line: 4, seed: 5616, grain: 0.15 });
  shape(ctx, ellipse(4, 0, 15, 15, 18), { fill: PAL.coral, line: 0, seed: 5617, grain: 0, off: [0, 0] });
  ctx.restore();
}
function pen(ctx, x, y, k, rot) {   // tip at (x, y)
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
  shape(ctx, [[0, 0], [-13, -40], [13, -40]], { fill: PAL.mustardL, line: 3.5, seed: 5620, grain: 0 }); shape(ctx, rrect(-16, -240, 32, 202, 10), { fill: PAL.coral, line: 4.5, seed: 5621, grain: 0.2 }); ink(ctx, [[-16, -170], [16, -170]], 4, { seed: 5622, taper: false });
  ctx.restore();
}
function bigPhone(ctx, x, y, k, rot, on, l1, l2) {   // June's phone, close up, with a bank message on it
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
  shape(ctx, rrect(-230, -390, 460, 780, 54), { fill: PAL.ink, line: 5, seed: 5630, grain: 0.15 });
  shape(ctx, rrect(-204, -350, 408, 700, 26), { fill: on > 0 ? PAL.tealL : PAL.tealDD, line: 0, seed: 5631, grain: 0.2, off: [0, 0] });
  if (on > 0) { text(ctx, '9:02', 0, -230, { font: '90px Slab', fill: PAL.ink, align: 'center' });
    const m = back(clamp(on), 1.4); ctx.save(); ctx.translate(0, -40); ctx.scale(m, m);
    shape(ctx, rrect(-184, -110, 368, 230, 26), { fill: PAL.white, line: 4.5, seed: 5632, grain: 0.1 });
    text(ctx, 'BANK OF PROMISES', 0, -62, { font: '600 27px Jost', fill: PAL.tealD, align: 'center', maxW: 330 });
    text(ctx, l1, 0, -10, { font: '600 36px Jost', fill: PAL.ink, align: 'center', maxW: 330 });
    if (l2) text(ctx, l2, 0, 76, { font: '78px Slab', fill: GREEND, align: 'center', maxW: 330 });
    ctx.restore(); }
  ctx.restore();
}
function sceneN01(ctx, t) {
  const tL = ls('l1'), tS = wt('l1', 'Sue'), tK = wt('l1', 'key'), tD = ls('d1'), tAb = wt('d1', 'About'), tAn = wt('d1', 'And'), tPk = wt('d1', 'picks'), tSi = wt('d1', 'signs'), tQ = ls('q1'), tTh = wt('q1', 'thirtieth'), tCan = wt('q1', 'Can'), tR = wt('q1', 'rent'), tO = wt('q1', 'ours'), tEnd = TL.end, cut1 = tL - 1.2, cut2 = tD - 1.2, cut3 = tQ - 1.2, cut4 = wt('q1', 'And') - 1.2;
  if (t < cut1 + 0.45) titleCardN(ctx, t, 'Sue has a contract', '1 NOVEMBER', 'NOV');
  else if (t < cut2 + 0.45) {
    const u = eio(seg(t, cut1 + 0.7, tS + 0.4)), walk = u > 0 && u < 1, su = { ...SUE, x: lerp(2080, 1400, u), y: SUE.y - (walk ? Math.abs(Math.sin(t * 9)) * 12 : 0) }, put = eio(seg(t, tS + 0.3, tS + 1.1));
    ctx.save(); camT(ctx, { x: 960, y: 540, z: lerp(1.0, 1.04, seg(t, cut1, cut2)) });
    room(ctx, t, { stool: false }); table(ctx, 560, 1100, 700);
    person(ctx, { ...JUNE, x: 340 }, t, { face: t > tK ? 'wow' : 'neutral', look: [5, put > 0.5 ? 3 : -1], armF: REST_F });
    person(ctx, su, t, { face: 'happy', look: [-5, 1], armB: SUE_B, handB: 'grip', prop: PENG, armF: put > 0 && put < 1 ? ik(su, 'F', lerp(1280, 1080, Math.sin(put * Math.PI)), 620, 1) : REST_F, handF: 'open' });
    if (put > 0) contract(ctx, lerp(1240, 800, put), lerp(560, 480, put), lerp(0.25, 0.72, put), 0, lerp(0.2, -0.04, put));
    carKey(ctx, 1010, 664, pop(t, tK - 0.15, 1.8) * 0.72, 0.1); if (t > tK) sparkles(ctx, t, 1020, 650, tK, 6, 110);
    ctx.restore();
  } else if (t < cut3 + 0.45) {   // close on the contract while she signs
    plane(ctx, rect(-80, -80, W + 160, H + 160), PAL.kraftL, { grain: 0.4 });
    for (let i = 0; i < 7; i++) ink(ctx, [[-60, 90 + i * 160], [W + 60, 70 + i * 160]], 3, { seed: 5480 + i, color: PAL.kraftD, breaks: 0.3 });
    ctx.save(); camT(ctx, { x: 960, y: 540, z: lerp(1.0, 1.05, seg(t, cut2, cut3)) });
    const sg = seg(t, tSi - 0.4, tSi + 0.7);
    contract(ctx, 700, 475, 1.45, sg, -0.02);
    carKey(ctx, 1330, 800, 1.3, -0.25);
    tag(ctx, 1400, 230, pop(t, tD), '3 years', '36 payments', { w: 400, size: 50, seed: 5640, rot: 0.03 });
    tag(ctx, 1400, 390, pop(t, tAb), '$174.29 a month', 'plus GST', { w: 520, size: 48, seed: 5641, rot: -0.02, fill: PAL.mustardL });
    tag(ctx, 1400, 550, pop(t, tAn), '$4,500 to keep it', 'at the end', { w: 520, size: 48, seed: 5642, rot: 0.02, fill: '#F6CFC4' });
    if (t > tPk - 0.3) { const a = eio(seg(t, tPk - 0.3, tSi - 0.4)), o = eio(seg(t, tSi + 0.8, tSi + 1.4)); pen(ctx, lerp(lerp(1100, 448, a), 852, sg) + o * 260, lerp(1000, 796, a) + Math.sin(sg * 40) * 14 * (sg > 0 && sg < 1) + o * 120, 1.25, 0.5); }
    ctx.restore();
  } else if (t < cut4 + 0.45) {
    ctx.save(); camT(ctx, { x: 960, y: 540, z: lerp(1.0, 1.04, seg(t, cut3, cut4)) });
    room(ctx, t, { stool: false });
    person(ctx, { ...JUNE, x: 400 }, t, { face: t > tCan ? 'focus' : 'neutral', look: [5, -2], armF: REST_F });
    calendarS(ctx, 1020, 440, back(seg(t, cut3 + 0.8, cut3 + 1.4), 1.4) * 1.5, 'NOVEMBER', 30, seg(t, tTh - 0.1, tTh + 0.5));
    tag(ctx, 1020, 760, pop(t, tTh), 'First payment', '30 November', { w: 420, size: 50, seed: 5645, rot: -0.03, fill: PAL.mustardL });
    questionMark(ctx, t, 1580, 480, back(seg(t, tCan - 0.1, tCan + 0.5), 2.2), 0.1, 260);
    ctx.restore();
  } else {
    ctx.save(); camT(ctx, { x: 960, y: 540, z: lerp(1.0, 1.05, seg(t, cut4, tEnd)) });
    room(ctx, t, { stool: false }); table(ctx, 500, 880, 700); contract(ctx, 690, 560, 0.5, 1, 0.04);
    person(ctx, { ...JUNE, x: 320 }, t, { face: 'focus', look: [5, -4], armF: REST_F });
    const kt = pop(t, cut4 + 1.1); thought(ctx, 1290, 380, kt, 860, 560, [480, 350], 5500);
    if (kt > 0.5) { carPic(ctx, 1290, 520, 1.5 * kt); tag(ctx, 1100, 620, pop(t, tR), 'RENTED', null, { w: 260, size: 50, seed: 5504, rot: -0.06, fill: PAL.mustardL }); tag(ctx, 1480, 620, pop(t, tO - 0.2), 'OURS?', null, { w: 240, size: 50, seed: 5505, rot: 0.05, fill: '#CDEBD1' }); }
    ctx.restore(); cover(ctx, t, tEnd - 2.2);
  }
  blockCut(ctx, t, cut1); blockCut(ctx, t, cut2); blockCut(ctx, t, cut3); blockCut(ctx, t, cut4);
}
function sceneN02a(ctx, t) {
  const tP = ls('p1'), tL = wt('p1', 'lights'), tM = wt('p1', 'Money'), tE = wt('p1', 'eight'), tJ = ls('j1'), tB = wt('j1', 'But'), tI = wt('j1', 'Is'), tO = wt('j1', 'opens'), tEnd = TL.end, cut1 = tP - 1.2, cut2 = tM - 1.2, cut3 = tJ - 1.2;
  if (t < cut1 + 0.45) titleCardN(ctx, t, 'The refund lands', 'EARLY NOVEMBER', 'NOV');
  else if (t < cut2 + 0.45) {
    room(ctx, t, { stool: false }); table(ctx, 800, 1400, 700);
    const on = t > tL - 0.2, sh = on ? Math.sin(t * 50) * 0.1 : 0;
    person(ctx, { ...JUNE, x: 440 }, t, { face: on ? 'wow' : 'neutral', look: on ? [5, 2] : [-3, 0], armF: REST_F });
    deskPhone(ctx, 1080, 636, 1.2, sh); if (on) ringing(ctx, 1080, 636, t);
  } else if (t < cut3 + 0.45) {
    plane(ctx, rect(-80, -80, W + 160, H + 160), PAL.mustardL, { grain: 0.25 }); rays(ctx, 960, 470, 28, 1300, PAL.mustard, { rot: twos(t) * 0.04, alpha: 0.35 });
    const u = eo(seg(t, cut2 + 0.5, cut2 + 1.5)); bigPhone(ctx, 960, lerp(900, 485, u), 1.12, -0.03, seg(t, tM - 0.1, tM + 0.4), 'Tax office', t > tE - 0.15 ? '+$876.00' : null);
    if (t > tE) sparkles(ctx, t, 960, 470, tE, 10, 420);
  } else {
    ctx.save(); camT(ctx, { x: 960, y: 540, z: lerp(1.0, 1.05, seg(t, cut3, tEnd)) });
    room(ctx, t, { stool: false }); table(ctx, 760, 1660, 700);
    const j = { ...JUNE, x: 420 }, joy = t < tB, hop = joy ? Math.abs(Math.sin(t * 7)) * 16 : 0, j2 = { ...j, y: j.y - hop };
    person(ctx, j2, t, { face: joy ? 'happy' : 'focus', look: joy ? [3, -4] : [5, 1], armF: joy ? ik(j2, 'F', 560, 380 - hop, 1) : t > tO - 0.3 ? ik(j2, 'F', 800, 620, 1) : REST_F, handF: 'open' });
    bankBal(ctx, 900, 300, back(seg(t, tJ - 0.2, tJ + 0.4), 1.3) * 0.8, 41575.70, 0);
    const o = eio(seg(t, tO - 0.2, tO + 0.6));
    ctx.save(); ctx.translate(1370, 700); shape(ctx, rrect(-230, -44, 460, 44, 8), { fill: PAL.teal, line: 5, seed: 5650, grain: 0.3 });
    if (o < 0.1) text(ctx, 'THE BOOKS', 0, -10, { font: '34px Slab', fill: PAL.white, align: 'center' });
    if (o > 0) { ctx.scale(1, o); shape(ctx, [[0, -40], [-250, -60], [-250, -306], [0, -276]], { fill: PAL.white, line: 5, seed: 5651, grain: 0.15 }); shape(ctx, [[0, -40], [250, -60], [250, -306], [0, -276]], { fill: PAL.white, line: 5, seed: 5652, grain: 0.15 });
      for (let i = 0; i < 4; i++) { ink(ctx, [[-220, -246 + i * 46], [-30, -226 + i * 46]], 3, { seed: 5653 + i, taper: false, color: PAL.blueL }); ink(ctx, [[30, -226 + i * 46], [220, -246 + i * 46]], 3, { seed: 5657 + i, taper: false, color: PAL.blueL }); } }
    ctx.restore();
    questionMark(ctx, t, 1720, 300, back(seg(t, tI, tI + 0.6), 2.2), 0.1, 220);
    ctx.restore(); cover(ctx, t, tEnd - 2.2);
  }
  blockCut(ctx, t, cut1); blockCut(ctx, t, cut2); blockCut(ctx, t, cut3);
}
function sceneN03a(ctx, t) {
  const tR = ls('r1'), tRe = TL.lines.find(l => l.id === 'r1').t1, tG = ls('g1'), tTwo = wt('t1', 'two'), tEnd = TL.end, cut0 = wt('t1', 'The') - 1.2, cut1 = tR - 1.2, tNew = wt('t1', 'new');
  if (t < cut0 + 0.45) { titleCardN(ctx, t, 'Quick-fire!', "NOVEMBER'S BILLS", 'NOV'); blockCut(ctx, t, cut0); return; }
  ctx.save(); camT(ctx, { x: 960, y: 540, z: lerp(1.0, 1.05, seg(t, cut0, tEnd)) });
  room(ctx, t, { stool: false });
  const go = t > tG - 0.1;
  person(ctx, { ...JUNE, x: 420 }, t, { face: go ? 'happy' : 'focus', look: [4, -2], armF: REST_F });
  if (t < cut1 + 0.45) {
    for (let i = 0; i < 9; i++) { const c = i % 5, r = Math.floor(i / 5), odd = i > 5 && i < 8 && t > tTwo ? Math.sin(t * 14 + i) * 5 : 0; docCard(ctx, 800 + c * 210 + r * 105, 320 + r * 280 + odd, pop(t, i === 8 ? tNew - 0.1 : cut0 + 1.0 + i * 0.12) * 1.3, ['WOOD', 'POWER', 'RENT', 'LOAN', 'GEORGE', 'SUE', 'BONUS', 'SUPER', 'DIY KING'][i], 5660 + i * 6, 0); }
    tag(ctx, 1640, 740, pop(t, tNew + 0.15), 'NEW', null, { w: 150, size: 42, seed: 5715, rot: 0.06, fill: '#CDEBD1' });
    tag(ctx, 1220, 830, pop(t, tTwo), 'Two have changed', 'which two?', { w: 540, size: 48, seed: 5710, rot: -0.02, fill: PAL.mustardL });
    ctx.restore(); blockCut(ctx, t, cut0); blockCut(ctx, t, cut1); return;
  }
  tag(ctx, 1100, 330, back(seg(t, tR + 0.2, tR + 0.8), 1.6), 'ARE YOU READY?', 'nine payments, no pausing', { w: 640, size: 54, seed: 4700, rot: -0.03, fill: PAL.mustardL });
  const a = tRe + 0.2, b = tG - 0.15;
  if (t > a && t < b) {
    const u = (t - a) / (b - a), n = 3 - Math.min(2, Math.floor(u * 3)), f = (u * 3) % 1, k = 0.85 + 0.25 * Math.sin(Math.min(1, f * 2) * Math.PI / 2);
    ctx.save(); ctx.translate(1300, 640); ctx.scale(k, k);
    shape(ctx, ellipse(0, 0, 150, 150, 50), { fill: PAL.white, line: 6, seed: 4701, grain: 0.2 }); ink(ctx, subpath(ellipse(0, 0, 124, 124, 50), 1 - f), 12, { seed: 4702, color: PAL.coral, taper: false });
    text(ctx, String(n), 0, 56, { font: '700 170px Oleo', fill: PAL.ink, align: 'center' }); ctx.restore();
  }
  if (go) { const k = back(seg(t, tG - 0.1, tG + 0.4), 2.2); ctx.save(); ctx.translate(1300, 640); ctx.rotate(-0.08); ctx.scale(k, k); text(ctx, 'GO!', 0, 60, { font: '700 200px Oleo', fill: PAL.coral, plate: PAL.ink, off: [6, 6], align: 'center' }); ctx.restore(); }
  ctx.restore(); blockCut(ctx, t, cut1);
  cover(ctx, t, tEnd - 2.2);
}
function sceneN04a(ctx, t) {
  const tM = ls('m1'), tD = ls('d1'), tY = ls('y1'), tEnd = TL.end, cut1 = tM - 1.2, cut2 = tD - 1.2, cut3 = tY - 1.2;
  if (t < cut1 + 0.45) titleCardN(ctx, t, 'Make, sell, post', 'THE SPEED QUIZ', 'NOV');
  else if (t < cut2 + 0.45) {
    const tN = wt('m1', 'ninety'), tT = wt('m1', 'hundred', 1), run = t > tM + 0.1;
    room(ctx, t, { stool: false }); belt(ctx, t, 100, 760, 826, run, 710); belt(ctx, t, 1160, 1840, 826, run, 730);
    if (run) for (let i = 0; i < 3; i++) plank(ctx, 440 + ((t - tM) * 150 + i * 110) % 320, 824, 750 + i * 4);
    machine(ctx, t, run, { press: false });
    const n = Math.min(90, Math.floor(90 * eio(seg(t, tM + 0.2, tN + 1.0))));
    if (run) for (let i = 0; i < 3; i++) { const u = ((t - tM) * 0.5 + i / 3) % 1; stool(ctx, lerp(1180, 1820, u), 822, 0.42, t, false); }
    if (n > 0) badge(ctx, 1560, 500, 1, String(n), { r: 130, size: 84, dy: 4, sub: 'new stools', seed: 3900 });
    tag(ctx, 1560, 250, pop(t, tT), '190 stools', '100 + 90', { w: 380, size: 54, seed: 5350, rot: 0.03, fill: PAL.mustardL });
    const g = { ...GEORGE, x: 520, dir: 1 }, k = Math.sin(t * 5);
    person(ctx, g, t, { face: 'happy', look: [4, 0], armF: run ? ik(g, 'F', 600 + 30 * (k > 0), 790) : REST_F, armB: { a1: 2.25, a2: -1.45 }, handB: 'grip', prop: { kind: 'hammer', hand: 'B', rot: -0.4 } });
  } else if (t < cut3 + 0.45) {
    const tTh = wt('d1', 'Three'), tTw = wt('d1', 'Twenty'), tP = wt('d1', 'pay'), tSc = wt('d1', 'school'), arr = eio(seg(t, cut2 + 0.7, tD + 1.4)), leave = eio(seg(t, tP + 0.6, tP + 2.4)), vx = lerp(2000, 760, arr) - leave * 1700;
    ctx.save(); camT(ctx, { x: 980, y: 470, z: 1.06 });
    building(ctx, t, { sign: 1 });
    const nb = arr < 1 ? 9 : Math.max(0, 9 - Math.floor(9 * seg(t, tTw - 0.4, tP + 0.3)));
    const j = { ...JUNE, x: 300, dir: 1 }; person(ctx, j, t, { face: 'happy', look: [4, 0], armF: leave > 0.1 ? ik(j, 'F', 440, 420) : REST_F, handF: 'open' });
    postVan(ctx, vx, FY + 4, t, (arr > 0 && arr < 1) || (leave > 0 && leave < 1), true);
    for (let i = 0; i < nb; i++) stoolBox(ctx, 1560 + (i % 3) * 88, FY + 20 - Math.floor(i / 3) * 62, 0.88, 3980 + i);
    [['O MART', 0], ['KAY MART', 0.35], ['MAN SHOP', 0.7]].forEach(([l, d], i) => tag(ctx, 640 + i * 285, 330, pop(t, tTw + d), l, '20 stools', { w: 260, size: 42, seed: 5360 + i, rot: (i % 2 ? 1 : -1) * 0.03 }));
    tag(ctx, 640 + 3 * 285, 330, pop(t, tSc), 'SCHOOL', 'not this time', { w: 260, size: 42, seed: 5363, rot: 0.03, fill: '#D9D4C8' });
    badge(ctx, 1420, 610, pop(t, tP, 1.8), '+$1,980', { r: 175, size: 62, dy: 14, sub: 'GST included', seed: 5365 });
    ctx.restore();
  } else {
    const tT = wt('y1', 'Three'), tS = wt('y1', 'Three', 1);
    ctx.save(); camT(ctx, { x: 960, y: 540, z: lerp(1.0, 1.05, seg(t, cut3, tEnd)) });
    room(ctx, t, { stool: false });
    const j = { ...JUNE, x: 420 }; person(ctx, j, t, { face: 'happy', look: [0, -1], armF: ik(j, 'F', 640, 560, 1), handF: 'point' });
    tag(ctx, 1180, 280, pop(t, tY), 'YOUR TURN', null, { w: 560, size: 62, seed: 5720, rot: -0.03, fill: PAL.mustardL });
    ['MAKE', 'SELL', 'POST'].forEach((l, i) => docCard(ctx, 940 + i * 250, 520, pop(t, tT + i * 0.15) * 1.6, l, 5722 + i * 6, 0));
    tag(ctx, 1190, 790, pop(t, tS), '3 seconds each', null, { w: 480, size: 54, seed: 5745, rot: 0.02 });
    ctx.restore(); cover(ctx, t, tEnd - 2.2);
  }
  blockCut(ctx, t, cut1); blockCut(ctx, t, cut2); blockCut(ctx, t, cut3);
}
function sceneN04c(ctx, t) {
  const tS = ls('s1'), tO = wt('s1', 'One'), tY = wt('s1', 'Yes'), tB = ls('b1'), tW = wt('b1', 'wood'), tM = wt('b1', 'machine'), tP = wt('b1', 'phones'), tC = wt('b1', 'car'), tQ = wt('b1', 'ours'), tEnd = TL.end, cut = tB - 1.2;
  if (t < cut + 0.45) {   // Sue's car at the workshop, and the first payment
    ctx.save(); camT(ctx, { x: 980, y: 470, z: lerp(1.04, 1.08, seg(t, 0, cut)) });
    building(ctx, t, { sign: 1 });
    const su = { ...SUE, x: 1660 }; person(ctx, su, t, { face: 'happy', look: [-5, 0], armB: SUE_B, handB: 'grip', prop: PENG });
    const u = eo(seg(t, 0.5, 2.3)); carPic(ctx, lerp(2300, 1250, u), FY + 34, 1.7);
    person(ctx, { ...JUNE, x: 620 }, t, { face: t > tY ? 'happy' : 'focus', look: [5, 0], armF: REST_F });
    tag(ctx, 1180, 250, pop(t, tO), '$191.72', 'a month, with GST', { w: 420, size: 54, seed: 5750, rot: -0.03, fill: PAL.mustardL });
    if (t > tY) tick(ctx, 1440, 250, 1.6, seg(t, tY, tY + 0.4));
    ctx.restore();
  } else {
    ctx.save(); camT(ctx, { x: 960, y: 540, z: lerp(1.0, 1.05, seg(t, cut, tEnd)) });
    room(ctx, t, { stool: false });
    person(ctx, { ...JUNE, x: 380 }, t, { face: t > tC ? 'wow' : 'focus', look: [5, -1], armF: t < tC ? ik({ ...JUNE, x: 380 }, 'F', 590, 500, 1) : REST_F, handF: 'point' });
    const k = back(seg(t, tB - 0.2, tB + 0.4), 1.2);
    ctx.save(); ctx.translate(1140, 470); ctx.scale(k, k);
    shape(ctx, rrect(-420, -330, 840, 660, 20), { fill: PAL.white, line: 5.5, seed: 5760, grain: 0.15 }); shape(ctx, rrect(-420, -330, 840, 96, 20), { fill: PAL.teal, line: 0, seed: 5761, grain: 0.3 });
    text(ctx, 'WHAT WE OWN', 0, -262, { font: '58px Slab', fill: PAL.white, align: 'center' });
    [['Wood', tW], ['Machine', tM], ['Phones', tP], ['Car', tC]].forEach(([l, a], i) => {
      const y = -140 + i * 122; ink(ctx, [[-370, y + 46], [370, y + 46]], 2.5, { seed: 5762 + i, taper: false, color: PAL.blueL });
      if (t > a - 0.15) { text(ctx, l, -350, y + 22, { font: '600 62px Jost', fill: i === 3 ? PAL.coralD : PAL.ink }); if (i < 3) tick(ctx, 320, y, 1.1, seg(t, a, a + 0.35)); }
    });
    ctx.restore();
    if (t > tC) { const y = 470 + 226 - 4; ink(ctx, subpath(rrect(1140 + 190, y - 44, 190, 84, 12), seg(t, tC + 0.1, tC + 0.8)), 6, { seed: 5770, color: PAL.coral, taper: false }); }
    questionMark(ctx, t, 1425, 690, back(seg(t, tQ - 0.2, tQ + 0.4), 2.2) * (t > tQ - 0.2 ? 1 : 0), 0.1, 90);
    ctx.restore(); cover(ctx, t, tEnd - 2.2);
  }
  blockCut(ctx, t, cut); uncover(ctx, t, 0);
}
// ================================================================ NOVEMBER part 2: who owns the car, day one, the first payment
function deskTop(ctx) { plane(ctx, rect(-80, -80, W + 160, H + 160), PAL.kraftL, { grain: 0.4 }); for (let i = 0; i < 7; i++) ink(ctx, [[-60, 90 + i * 160], [W + 60, 70 + i * 160]], 3, { seed: 5480 + i, color: PAL.kraftD, breaks: 0.3 }); }
function ownerPaper(ctx, x, y, k, rot = 0) {   // the ownership paper, local 260 x 330
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
  shape(ctx, rect(-130, -165, 260, 330), { fill: PAL.white, line: 4.5, seed: 5800, grain: 0.15 }); text(ctx, 'OWNER', 0, -108, { font: '46px Slab', fill: PAL.coralD, align: 'center' });
  carPic(ctx, 2, 0, 0.5); text(ctx, 'The leasing', 0, 62, { font: '600 34px Jost', fill: PAL.ink, align: 'center' }); text(ctx, 'company', 0, 102, { font: '600 34px Jost', fill: PAL.ink, align: 'center' });
  ctx.restore();
}
function safe(ctx, x, y, shut, inside) {   // a steel safe, floor centre at (x, y), 460 x 520; inside() draws what is in it; shut 0..1 swings the door
  shape(ctx, rect(x - 190, y - 30, 70, 34), { fill: PAL.ink, line: 0, seed: 5810 }); shape(ctx, rect(x + 120, y - 30, 70, 34), { fill: PAL.ink, line: 0, seed: 5811 });
  shape(ctx, rrect(x - 240, y - 550, 480, 530, 26), { fill: PAL.inkSoft, line: 6, seed: 5812, grain: 0.3 }); shape(ctx, rrect(x - 200, y - 510, 400, 450, 14), { fill: PAL.ink, line: 4, seed: 5813, grain: 0.1 });
  inside();
  if (shut > 0.02) { ctx.save(); ctx.translate(x + 200, y - 285); ctx.scale(clamp(shut), 1);
    shape(ctx, rrect(-400, -225, 400, 450, 14), { fill: PAL.blueD, line: 5, seed: 5814, grain: 0.3 });
    shape(ctx, ellipse(-200, 0, 84, 84, 40), { fill: PAL.white, line: 5, seed: 5815, grain: 0.1 }); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; ink(ctx, [[-200 + Math.cos(a) * 62, Math.sin(a) * 62], [-200 + Math.cos(a) * 76, Math.sin(a) * 76]], 4, { seed: 5816 + i, taper: false }); }
    shape(ctx, ellipse(-200, 0, 30, 30, 24), { fill: PAL.coral, line: 4, seed: 5829, grain: 0.1 }); shape(ctx, rrect(-90, -80, 24, 160, 10), { fill: PAL.mustardL, line: 4, seed: 5830, grain: 0.1 }); ctx.restore(); }
}
function scissors(ctx, x, y, k, open) {   // blades point left from the pivot (x, y)
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  [1, -1].forEach((sd, i) => { ctx.save(); ctx.rotate(sd * open); shape(ctx, ellipse(130, sd * 34, 44, 32, 24), { fill: PAL.coral, line: 5, seed: 5840 + i * 4, grain: 0.2 }); shape(ctx, ellipse(130, sd * 34, 24, 15, 20), { fill: PAL.tealL, line: 3.5, seed: 5841 + i * 4, grain: 0, off: [0, 0] }); shape(ctx, [[-190, 0], [0, -14 * sd], [96, 16 * sd], [92, 32 * sd], [0, 14 * sd]], { fill: PAL.white, line: 4.5, seed: 5842 + i * 4, grain: 0.1 }); ctx.restore(); });
  shape(ctx, ellipse(0, 0, 11, 11, 14), { fill: PAL.ink, line: 0, seed: 5850, off: [0, 0] }); ctx.restore();
}
function sceneN05a(ctx, t) {
  const tL = ls('l1'), tAnd = wt('l1', 'And'), tOw = wt('l1', 'owner'), tS = ls('s1'), tKey = wt('s1', 'key'), tK = ls('k1'), tSell = wt('k1', 'sell'), tPk = wt('k1', 'pink'), tDr = wt('k1', 'drive'), tE = ls('e1'), tEnd = TL.end;
  const cut1 = tL - 1.2, cut2 = tAnd - 0.9, cut3 = tS - 1.2, cut4 = tK - 1.2, cut5 = tE - 1.2;
  if (t < cut1 + 0.45) titleCardN(ctx, t, 'Is it ours?', 'THE CONTRACT, AGAIN', 'NOV');
  else if (t < cut3 + 0.45) {   // June at the desk; the contract comes up to the camera
    const z = eio(seg(t, tAnd - 0.8, tAnd + 0.4));
    room(ctx, t, { stool: false }); table(ctx, 620, 1240, 700); carKey(ctx, 1130, 664, 0.72, 0.1);
    const j = { ...JUNE, x: 400 }; person(ctx, j, t, { face: t > tOw ? 'wow' : 'focus', look: [5, 2], armF: ik(j, 'F', 640, 600, 1), handF: 'open' });
    contract(ctx, lerp(860, 1180, z), lerp(500, 475, z), lerp(0.64, 1.42, z), 1, lerp(-0.03, 0.01, z), seg(t, tOw - 0.2, tOw + 0.5));
  } else if (t < cut4 + 0.45) {   // two halves: their safe, our key
    const u = eio(seg(t, tS + 0.5, tS + 1.9)), sh = eio(seg(t, tS + 2.0, tS + 2.8));
    plane(ctx, rect(-80, -80, 1040, FY + 80), PAL.plum, { grain: 0.3 }); plane(ctx, rect(-80, FY, 1040, H - FY + 120), PAL.brown, { grain: 0.35 });
    plane(ctx, rect(960, -80, 1040, FY + 80), PAL.mustardL, { grain: 0.25 }); plane(ctx, rect(960, FY, 1040, H - FY + 120), PAL.avocado, { grain: 0.35 });
    safe(ctx, 480, FY + 20, sh, () => ownerPaper(ctx, lerp(480, 480, u), lerp(-240, 630, u), 1.05, lerp(-0.2, 0.02, u)));
    shape(ctx, rect(950, -80, 20, H + 160), { fill: PAL.white, line: 4, seed: 5860, grain: 0 });
    tag(ctx, 480, 190, pop(t, tS + 0.1), 'THE PAPER', 'stays with them', { w: 460, size: 58, seed: 5861, rot: -0.02 });
    const su = { ...SUE, x: 1640 }; person(ctx, su, t, { face: t > tKey - 0.3 ? 'happy' : 'neutral', look: [-5, 0], armB: SUE_B, handB: 'grip', prop: PENG, armF: t > tKey - 0.4 ? ik(su, 'F', 1440, 520, 1) : REST_F, handF: 'open' });
    carKey(ctx, 1330, lerp(560, 500, pop(t, tKey - 0.2)), pop(t, tKey - 0.2) * 1.5, -0.1); if (t > tKey) sparkles(ctx, t, 1330, 500, tKey, 8, 190);
    tag(ctx, 1440, 190, pop(t, tKey), 'THE KEY', 'ours, for 36 months', { w: 460, size: 58, seed: 5862, rot: 0.02, fill: '#CDEBD1' });
  } else if (t < cut5 + 0.45) {   // what we cannot do, and what we can
    ctx.save(); camT(ctx, { x: 980, y: 470, z: lerp(1.04, 1.08, seg(t, cut4, cut5)) });
    building(ctx, t, { sign: 1 });
    const pk = t > tPk - 0.25 && t < tDr - 1.5, d = eio(seg(t, tDr - 0.2, tDr + 1.6)), cx = 1250 - Math.sin(d * Math.PI) * 240;
    const su = { ...SUE, x: 1700 }; person(ctx, su, t, { face: pk ? 'wow' : 'happy', look: [-5, 0], armB: SUE_B, handB: 'grip', prop: PENG });
    person(ctx, { ...JUNE, x: 560 }, t, { face: t > tDr ? 'happy' : 'focus', look: [5, 0], armF: REST_F });
    carPic(ctx, cx, FY + 34 - Math.abs(Math.sin(d * 14)) * 4, 1.7, pk ? '#F49AC1' : PAL.coral); if (pk) sparkles(ctx, t, 1250, FY - 90, tPk - 0.25, 10, 330);
    [[tSell, 'SELL IT', 1050, -0.03], [tPk, 'PAINT IT PINK', 1375, 0.02], [tDr, 'DRIVE IT', 1700, 0.03]].forEach(([a, l, x, r], i) => { tag(ctx, x, 180, pop(t, a - 0.1), l, null, { w: 300, size: 42, seed: 5864 + i, rot: r, fill: i === 2 ? '#CDEBD1' : PAL.white }); if (i < 2) crossMark(ctx, x, 290, pop(t, a + 0.5) * 0.9); else if (t > a + 0.4) tick(ctx, x, 285, 1.5, seg(t, a + 0.4, a + 0.8)); });
    ctx.restore();
  } else {
    const tO = wt('e1', 'own', 0), tRt = wt('e1', 'right'), tAs = wt('e1', 'asset'), tPr = wt('e1', 'promise'), tW = wt('e1', 'where');
    ctx.save(); camT(ctx, { x: 960, y: 540, z: lerp(1.0, 1.05, seg(t, cut5, tEnd)) });
    room(ctx, t, { stool: false });
    const j = { ...JUNE, x: 380 }; person(ctx, j, t, { face: t > tW ? 'focus' : t > tRt ? 'happy' : 'neutral', look: [5, -1], armF: t < tW ? ik(j, 'F', 590, 500, 1) : REST_F, handF: 'point' });
    const k = back(seg(t, cut5 + 0.6, cut5 + 1.2), 1.2); ctx.save(); ctx.translate(1180, 450); ctx.scale(k, k);
    shape(ctx, rrect(-500, -320, 1000, 640, 20), { fill: PAL.white, line: 5.5, seed: 5870, grain: 0.15 }); shape(ctx, rrect(-500, -320, 1000, 96, 20), { fill: PAL.teal, line: 0, seed: 5871, grain: 0.3 }); text(ctx, 'WHAT WE HAVE NOW', 0, -252, { font: '58px Slab', fill: PAL.white, align: 'center' });
    [0, 1, 2].forEach(i => ink(ctx, [[-450, -70 + i * 165], [450, -70 + i * 165]], 2.5, { seed: 5872 + i, taper: false, color: PAL.blueL }));
    if (t > tO - 0.4) { text(ctx, 'The car', -440, -100, { font: '600 62px Jost', fill: PAL.inkSoft }); ink(ctx, subpath([[-450, -120], [-210, -122]], seg(t, tO, tO + 0.4)), 8, { seed: 5876, color: PAL.coral, taper: false }); }
    if (t > tRt - 0.15) { text(ctx, 'The right to use it', -440, 65, { font: '600 62px Jost', fill: PAL.ink }); tag(ctx, 340, 44, pop(t, tAs - 0.1), 'ASSET?', null, { w: 230, size: 46, seed: 5877, rot: 0.03, fill: '#CDEBD1' }); }
    if (t > tPr - 0.15) { text(ctx, 'The promise to pay', -440, 230, { font: '600 62px Jost', fill: PAL.ink }); tag(ctx, 340, 209, pop(t, wt('e1', 'three') - 0.1), '36 months', null, { w: 260, size: 44, seed: 5878, rot: -0.03, fill: '#F6CFC4' }); }
    ctx.restore(); questionMark(ctx, t, 1740, 260, back(seg(t, tW - 0.2, tW + 0.4), 2.2), 0.1, 220);
    ctx.restore(); cover(ctx, t, tEnd - 2.2);
  }
  blockCut(ctx, t, cut1); blockCut(ctx, t, cut3); blockCut(ctx, t, cut4); blockCut(ctx, t, cut5);
}
function sceneN06a(ctx, t) {
  const tP = ls('p1'), tCar = wt('p1', 'car'), tY = wt('p1', 'years'), tB = wt('p1', 'bank'), tN = wt('p1', 'Not'), tW = ls('w1'), tT = wt('w1', 'Two'), tEnd = TL.end, cut1 = tP - 1.2, cut2 = tW - 1.2;
  if (t < cut1 + 0.45) titleCardN(ctx, t, 'Nothing moved?', 'DAY ONE, 1 NOVEMBER', 'NOV');
  else if (t < cut2 + 0.45) {
    ctx.save(); camT(ctx, { x: 960, y: 540, z: lerp(1.0, 1.04, seg(t, cut1, cut2)) });
    room(ctx, t, { stool: false }); table(ctx, 560, 1000, 700); contract(ctx, 770, 520, 0.6, 1, 0.03);
    person(ctx, { ...JUNE, x: 340 }, t, { face: t > tN ? 'wow' : 'happy', look: [5, -1], armF: REST_F });
    const kc = pop(t, tCar - 0.1); if (kc > 0) carPic(ctx, 1440, FY + 10, 1.35 * kc);
    tag(ctx, 1420, 610, pop(t, tY - 0.1), '36 payments', 'still to come', { w: 400, size: 50, seed: 5880, rot: 0.02, fill: '#F6CFC4' });
    bankBal(ctx, 1330, 300, pop(t, tB - 0.2) * 0.92, 40699.70, 0); tag(ctx, 1330, 398, pop(t, tN - 0.1) * 0.8, 'NO CHANGE', null, { w: 330, size: 46, seed: 5879, rot: 0.03, fill: PAL.mustardL });
    ctx.restore();
  } else {   // an empty page in the books, with two lines waiting
    deskTop(ctx); const k = back(seg(t, cut2 + 0.5, cut2 + 1.2), 1.1);
    ctx.save(); ctx.translate(960, 480); ctx.scale(k, k); ctx.rotate(-0.015);
    shape(ctx, rrect(-700, -380, 1400, 780, 20), { fill: PAL.teal, line: 6, seed: 5881, grain: 0.3 }); shape(ctx, rect(-670, -350, 660, 720), { fill: PAL.white, line: 4, seed: 5882, grain: 0.15 }); shape(ctx, rect(10, -350, 660, 720), { fill: PAL.white, line: 4, seed: 5883, grain: 0.15 });
    text(ctx, '1 November', -630, -270, { font: '600 52px Jost', fill: PAL.inkSoft });
    for (let i = 0; i < 6; i++) [-630, 50].forEach((x, j) => ink(ctx, [[x, -170 + i * 90], [x + 580, -170 + i * 90]], 3, { seed: 5884 + i * 2 + j, taper: false, color: PAL.blueL }));
    if (t > tT - 0.2) [0, 1].forEach(i => { const u = seg(t, tT + i * 0.45, tT + 0.4 + i * 0.45); if (u > 0) { shape(ctx, ellipse(-590, -110 + i * 180, 32, 32, 24), { fill: i ? PAL.coral : PAL.mustard, line: 4, seed: 5898 + i, grain: 0.1 }); text(ctx, String(i + 1), -590, -94 + i * 180, { font: '46px Slab', fill: PAL.ink, align: 'center' }); ink(ctx, subpath([[-530, -96 + i * 180], [-90, -98 + i * 180]], u), 7, { seed: 5900 + i, color: PAL.ink, dash: [18, 14] }); text(ctx, '?', 340, -80 + i * 180, { font: '700 110px Oleo', fill: PAL.coral, align: 'center' }); } });
    ctx.restore(); pen(ctx, 1500 + Math.sin(t * 2) * 6, 800, 1.2, 0.6); cover(ctx, t, tEnd - 2.2);
  }
  blockCut(ctx, t, cut1); blockCut(ctx, t, cut2);
}
function sceneN07a(ctx, t) {
  const tP = ls('p1'), tF = wt('p1', 'first'), tO = wt('p1', 'One'), tG = ls('g1'), tSo = wt('g1', 'So'), tN = wt('g1', 'Not'), tSc = wt('g1', 'scissors'), tEnd = TL.end, cut1 = tP - 1.2, cut2 = tG - 1.2;
  if (t < cut1 + 0.45) titleCardN(ctx, t, 'The first payment', '30 NOVEMBER', 'NOV');
  else if (t < cut2 + 0.45) {
    ctx.save(); camT(ctx, { x: 960, y: 540, z: lerp(1.0, 1.04, seg(t, cut1, cut2)) });
    room(ctx, t, { stool: false });
    person(ctx, { ...JUNE, x: 340 }, t, { face: t > tO ? 'focus' : 'neutral', look: [5, -1], armF: REST_F });
    calendarS(ctx, 800, 430, back(seg(t, cut1 + 0.8, cut1 + 1.4), 1.3) * 1.25, 'NOVEMBER', 30, seg(t, tP, tP + 0.6));
    const u = eio(seg(t, tO, tO + 1.6)); bankBal(ctx, 1430, 340, pop(t, tF - 0.2), lerp(41908.75, 41717.03, u), seg(t, tO + 1.4, tO + 1.8), 'down $191.72');
    if (t > tO) { const v = eio(seg(t, tO, tO + 1.6)); tag(ctx, lerp(1430, 1500, v), lerp(520, 720, v), 1, '- $191.72', 'car lease, month 1', { w: 440, size: 58, seed: 5910, rot: -0.03, fill: PAL.mustardL }); }
    ctx.restore();
  } else {
    ctx.save(); camT(ctx, { x: 960, y: 540, z: lerp(1.0, 1.04, seg(t, cut2, tEnd)) });
    room(ctx, t, { stool: false }); table(ctx, 700, 1240, 700);
    const j = { ...JUNE, x: 420 }, g = { ...GEORGE, x: 1560, dir: -1 };
    person(ctx, g, t, { face: t > tN ? 'wow' : 'happy', look: [-5, 0], armF: t > tSo - 0.2 && t < tN ? ik(g, 'F', 1370, 520, 1) : REST_F, handF: 'open' });
    person(ctx, j, t, { face: t > tN ? 'happy' : 'neutral', look: [5 + (t > tN && t < tN + 1 ? Math.sin(t * 9) * 5 : 0), 0], armF: t > tSc - 0.3 ? ik(j, 'F', 640, 520, 1) : REST_F, handF: 'grip' });
    say(ctx, 1080, 200, pop(t, tSo - 0.1) * (1 - eio(seg(t, tN - 0.3, tN))), ['We owe', '$191.72 less?'], [1450, 400], 5912, { w: 520 });
    ctx.save(); ctx.translate(970, 640); ctx.rotate(-0.02); shape(ctx, rect(-230, -58, 460, 116), { fill: PAL.white, line: 5, seed: 5914, grain: 0.15 }); text(ctx, '$191.72', 0, 24, { font: '72px Slab', fill: PAL.ink, align: 'center' }); ctx.restore();
    if (t > tSc - 0.4) ctx.save(), ctx.translate(690, 500), ctx.scale(-1, 1), scissors(ctx, 0, 0, pop(t, tSc - 0.4) * 1.0, 0.16 + 0.14 * Math.sin(t * 9)), ctx.restore();
    ctx.restore(); cover(ctx, t, tEnd - 2.2);
  }
  blockCut(ctx, t, cut1); blockCut(ctx, t, cut2);
}
// ================================================================ NOVEMBER part 3: the car and the machine, lease or buy
function door(ctx, x, y, k, label, col, dark, seed, ajar = 0) {   // a door with a sign above it, floor centre at (x, y)
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  shape(ctx, rect(-170, -520, 340, 520), { fill: PAL.white, line: 5.5, seed, grain: 0.2 }); shape(ctx, rect(-140, -490, 280, 490), { fill: PAL.ink, line: 0, seed: seed + 1, grain: 0.1, off: [0, 0] });
  ctx.save(); ctx.translate(-140, 0); ctx.scale(1 - 0.35 * ajar, 1);
  shape(ctx, rect(0, -490, 280, 490), { fill: col, line: 5, seed: seed + 2, grain: 0.3 }); [[-450, 170], [-250, 210]].forEach(([yy, h], i) => shape(ctx, rrect(40, yy, 200, h, 10), { fill: dark, line: 3.5, seed: seed + 3 + i, grain: 0.3 }));
  shape(ctx, ellipse(252, -240, 14, 14, 16), { fill: PAL.mustardL, line: 3.5, seed: seed + 5, grain: 0, off: [0, 0] }); ctx.restore();
  shape(ctx, rrect(-150, -640, 300, 96, 16), { fill: PAL.white, line: 5, seed: seed + 6, grain: 0.15 }); text(ctx, label, 0, -570, { font: '66px Slab', fill: PAL.ink, align: 'center', maxW: 270 });
  ctx.restore();
}
function sceneN08a(ctx, t) {
  const tL = ls('l1'), tCar = wt('l1', 'car'), tB = wt('l1', 'Both'), tDe = wt('l1', 'debt'), tD = ls('d1'), tLo = wt('d1', 'loan'), tAl = wt('d1', 'almost'), tTh = wt('d1', 'Three'), tEnd = TL.end, cut1 = tL - 1.2, cut2 = tD - 1.2;
  if (t < cut1 + 0.45) titleCardN(ctx, t, "Haven't we met?", 'THE MACHINE AND THE CAR', 'NOV');
  else if (t < cut2 + 0.45) {
    ctx.save(); camT(ctx, { x: 960, y: 540, z: lerp(1.0, 1.03, seg(t, cut1, cut2)) });
    room(ctx, t, { stool: false, bare: true }); ctx.save(); ctx.translate(-150, 0); machine(ctx, t, t > tL && t < tCar, {}); ctx.restore();
    carPic(ctx, 1500, FY + 12, 1.6);
    person(ctx, { ...JUNE, x: 330 }, t, { face: t > tDe ? 'focus' : 'neutral', look: [5, t > tCar ? 1 : -1], armF: REST_F });
    tag(ctx, 1210, 330, pop(t, tDe - 0.1), 'BANK LOAN', 'the machine', { w: 330, size: 46, dy: 6, seed: 6000, rot: -0.03, fill: '#F6CFC4' }); tag(ctx, 1560, 540, pop(t, tDe + 0.25), 'LEASE LIABILITY', 'the car', { w: 440, size: 46, dy: 6, seed: 6001, rot: 0.03, fill: '#F6CFC4' });
    ctx.restore();
  } else {
    ctx.save(); camT(ctx, { x: 960, y: 540, z: lerp(1.0, 1.05, seg(t, cut2, tEnd)) });
    room(ctx, t, { stool: false, bare: true }); const j = { ...JUNE, x: 380 };
    person(ctx, j, t, { face: t > tTh ? 'happy' : 'focus', look: [5, -2], armF: t > tTh - 0.2 ? ik(j, 'F', 590, 540, 1) : REST_F, handF: 'point' });
    tag(ctx, 900, 340, pop(t, tD + 0.2), 'LEASE', null, { w: 360, size: 62, dy: 6, seed: 6002, rot: -0.02, fill: PAL.mustardL }); tag(ctx, 1520, 340, pop(t, tLo - 0.1), 'LOAN', null, { w: 360, size: 62, dy: 6, seed: 6003, rot: 0.02, fill: PAL.mustardL });
    const ke = pop(t, tLo + 0.2); if (ke > 0) { ctx.save(); ctx.translate(1210, 340); ctx.scale(ke, ke); [-20, 20].forEach((dy, i) => ink(ctx, t < tAl ? [[-60, dy], [60, dy]] : [[-60, dy + 8], [-30, dy - 10], [0, dy], [30, dy + 10], [60, dy - 8]], 13, { seed: 6004 + i, taper: false, color: PAL.ink })); ctx.restore(); }
    if (t < tAl) questionMark(ctx, t, 1210, 190, back(seg(t, tLo + 0.4, tLo + 0.9), 2), 0.1, 150); else tag(ctx, 1210, 215, pop(t, tAl), 'ALMOST', null, { w: 260, size: 46, dy: 0, seed: 6006, rot: -0.03 });
    ['what we own', 'the number', 'how it ends'].forEach((s, i) => badge(ctx, 860 + i * 350, 660, pop(t, tTh + i * 0.35, 1.8), String(i + 1), { r: 145, size: 110, dy: 14, sub: s, seed: 6010 + i }));
    ctx.restore(); cover(ctx, t, tEnd - 2.2);
  }
  blockCut(ctx, t, cut1); blockCut(ctx, t, cut2);
}
function sceneN09a(ctx, t) {
  const tG = ls('g1'), tWe = wt('g1', 'We'), tWhy = wt('g1', 'Why'), tD = ls('d1'), tF = wt('d1', 'first'), tT = wt('d1', 'ten'), tS = wt('d1', 'second'), tLi = wt('d1', 'little'), tW = wt('d1', 'Which'), tEnd = TL.end, cut1 = tG - 1.2, cut2 = tD - 1.2;
  if (t < cut1 + 0.45) titleCardN(ctx, t, 'Lease or buy?', 'GEORGE HAS A QUESTION', 'NOV');
  else if (t < cut2 + 0.45) {
    ctx.save(); camT(ctx, { x: 960, y: 540, z: lerp(1.0, 1.04, seg(t, cut1, cut2)) });
    room(ctx, t, { stool: false }); const g = { ...GEORGE, x: 1560, dir: -1 };
    person(ctx, { ...JUNE, x: 360 }, t, { face: t > tWhy + 0.6 ? 'wow' : 'neutral', look: [5, -1], armF: REST_F });
    person(ctx, g, t, { face: 'happy', look: [-5, -1], armF: t > tWe - 0.2 ? ik(g, 'F', 1340, 520, 1) : REST_F, handF: t < tWhy ? 'point' : 'open' });
    bankBal(ctx, 930, 560, pop(t, tWe - 0.1), 41717.03, 0);
    say(ctx, 1080, 200, pop(t, tWhy - 0.1), ['Why not just', 'buy it?'], [1460, 400], 6020, { w: 520 });
    ctx.restore();
  } else {
    ctx.save(); camT(ctx, { x: 960, y: 540, z: lerp(1.0, 1.05, seg(t, cut2, tEnd)) });
    room(ctx, t, { stool: false, bare: true });
    door(ctx, 900, FY + 4, back(seg(t, cut2 + 0.6, cut2 + 1.1), 1.1), 'BUY', PAL.coral, PAL.coralD, 6030, eio(seg(t, tF - 0.2, tF + 0.8))); door(ctx, 1500, FY + 4, back(seg(t, cut2 + 0.8, cut2 + 1.3), 1.1), 'LEASE', PAL.blue, PAL.blueD, 6040, eio(seg(t, tS - 0.2, tS + 0.8)));
    person(ctx, { ...JUNE, x: 420 }, t, { face: t > tW ? 'focus' : 'neutral', look: [5, t > tS && t < tW ? -2 : 0], armF: REST_F });
    tag(ctx, 900, 640, pop(t, tT - 0.1), '$10,000', 'today', { w: 330, size: 54, dy: 6, seed: 6050, rot: -0.03, fill: PAL.mustardL }); tag(ctx, 1500, 640, pop(t, tLi - 0.1), '$174.29', 'a month', { w: 330, size: 54, dy: 6, seed: 6051, rot: 0.03, fill: PAL.mustardL });
    questionMark(ctx, t, 1200, 420, back(seg(t, tW - 0.1, tW + 0.5), 2.2), 0.1, 220);
    ctx.restore(); cover(ctx, t, tEnd - 2.2);
  }
  blockCut(ctx, t, cut1); blockCut(ctx, t, cut2);
}
const SCENES = { n08a: sceneN08a, n09a: sceneN09a, n05a: sceneN05a, n06a: sceneN06a, n07a: sceneN07a, n01: sceneN01, n02a: sceneN02a, n03a: sceneN03a, n04a: sceneN04a, n04c: sceneN04c, o10a: sceneO10a, o11a: sceneO11a, o06a: sceneO06a, o06c: sceneO06c, o07a: sceneO07a, o08a: sceneO08a, o05a: sceneO05a, o01: sceneO01, o02a: sceneO02a, o03a: sceneO03a, s01: scene01, s02a: scene02a, s03a: scene03a, s04a: scene04a, s05a: scene05a, s06a: scene06a, s07a: scene07a, s08a: scene08a, s09a: scene09a, s10a: scene10a, s11a: scene11a, s12a: scene12a, s13a: scene13a, s14a: scene14a, a00: sceneA00, a01: sceneA01, a02a: sceneA02a, a03a: sceneA03a, a03c: sceneA03c, a04a: sceneA04a, a04c: sceneA04c, a05a: sceneA05a, a06a: sceneA06a, a07a: sceneA07a, a08a: sceneA08a, a09a: sceneA09a, a09c: sceneA09c , p01: sceneP01, p02a: sceneP02a, p03a: sceneP03a, p04a: sceneP04a, p05a: sceneP05a, p05c: sceneP05c, p06a: sceneP06a, p06c: sceneP06c, p07a: sceneP07a, p08a: sceneP08a, p09a: sceneP09a, p10a: sceneP10a, p11a: sceneP11a, p12a: sceneP12a, p12c: sceneP12c};
export function renderFilm(ctx, t) {
  setClock(t);
  ctx.fillStyle = PAL.paper; ctx.fillRect(0, 0, W, H);
  SCENES[SCENE](ctx, t);
  paperFinish(ctx, W, H, 1);
  const S = CUES.find(c => t >= c.c0 && t < c.c1);
  if (S) caption(ctx, S.text, Math.min(1, (t - S.c0) / 0.15, (S.c1 - t) / 0.15));
}
