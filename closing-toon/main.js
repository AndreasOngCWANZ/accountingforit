// Channel closing, Mid-century Cartoon (the stories' toon style). June asks viewers to subscribe; a big cartoon
// cursor clicks SUBSCRIBE, the bell, LIKE and SHARE in time with her lines. Page contract: READY, render(t), DUR, EV.
import { textures, PAL, shape, plane, ink, rays, ellipse, rect, rrect, spline, star, sparkle, text, clamp, lerp, seg, eo, eio, back, twos, TAU } from './engine/toon.js';
import { drawPerson, OUTFITS, armJoints } from './engine/people.js';
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
await Promise.all(['80px Slab', '500 40px Jost', '600 40px Jost', '700 40px Jost'].map(f => document.fonts.load(f)));
textures();
const TL = await (await fetch('timeline.json')).json();
const W = 1920, H = 1080, FY = 900, DUR = TL.dur;
const wt = (id, key) => { const L = TL.lines.find(l => l.id === id); const k = key.toLowerCase(); return L.words.find(([w]) => w.toLowerCase().startsWith(k))[1]; };
const line = id => TL.lines.find(l => l.id === id);

// clicks keyed to the words: subscribe, then the bell in the pause, like, share
const C = { sub: wt('c1', 'subscribe') + .3, bell: line('c1').t1 + .6, like: wt('c2', 'like') + .15, share: wt('c3', 'share') + .1 };
const BTN = { sub: [985, 668], bell: [1228, 668], like: [1395, 668], share: [1605, 668] };
const PATH = [ // cursor waypoints: [t, x, y]
  [0, 1990, 1120], [C.sub - 1.1, 1990, 1120], [C.sub - .15, ...BTN.sub], [C.sub + .25, ...BTN.sub],
  [C.bell - .15, ...BTN.bell], [C.bell + .25, ...BTN.bell], [C.like - .15, ...BTN.like], [C.like + .25, ...BTN.like],
  [C.share - .15, ...BTN.share], [C.share + .4, ...BTN.share], [C.share + 1.4, 1990, 1060], [DUR, 1990, 1060]];
function cursorAt(t) {
  const tt = twos(t);
  for (let i = 1; i < PATH.length; i++) if (tt <= PATH[i][0]) { const [a, b] = [PATH[i - 1], PATH[i]], u = eio(seg(tt, a[0], b[0])); return [lerp(a[1], b[1], u), lerp(a[2], b[2], u)]; }
  return PATH[PATH.length - 1].slice(1);
}
const UA = 100, FA = 92;
function ik(pose, which, tx, ty, bend = 1) {
  const sh = armJoints(pose, which).sh, s = pose.s ?? 1, d = pose.dir ?? 1;
  const lx = (tx - pose.x) / (s * d), ly = (ty - pose.y) / s, dx = lx - sh[0], dy = ly - sh[1];
  const dist = clamp(Math.hypot(dx, dy), 30, UA + FA - 3), th = Math.atan2(dy, dx);
  const A = Math.acos(clamp((UA * UA + dist * dist - FA * FA) / (2 * UA * dist), -1, 1)), a1 = th + bend * A;
  const ex = sh[0] + Math.cos(a1) * UA, ey = sh[1] + Math.sin(a1) * UA;
  return { a1, a2: Math.atan2(ly - ey, lx - ex) };
}

/* ---------------- set ---------------- */
function room(t) {
  plane(ctx, rect(-80, -80, W + 160, FY + 80), PAL.tealL, { grain: 0.3 });
  plane(ctx, rect(-80, FY, W + 160, H - FY + 120), PAL.teal, { grain: 0.35 });
  ink(ctx, [[-60, FY], [W + 60, FY]], 5, { seed: 9, breaks: 0.35, color: PAL.tealDD });
  shape(ctx, rrect(120, 120, 300, 260, 22), { fill: PAL.mustardL, line: 4.5, seed: 21, grain: 0.3 });
  rays(ctx, 270, 250, 18, 140, PAL.mustard, { rot: twos(t) * 0.04, alpha: 0.5 });
  ink(ctx, [[270, 120], [270, 380]], 4, { seed: 22, breaks: 0.1 }); ink(ctx, [[120, 250], [420, 250]], 4, { seed: 23, breaks: 0.1 });
}
function stoolIcon(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  [[-60, -150, -80, 0], [50, -150, 70, 0], [0, -150, -4, -22]].forEach(([a, b, c, d], i) => { ink(ctx, [[a, b], [c, d]], 20, { seed: 50 + i, taper: false, wob: 0.05 }); ink(ctx, [[a + 5, b + 3], [c + 5, d + 3]], 12, { seed: 55 + i, taper: false, color: PAL.kraft, wob: 0.04 }); });
  shape(ctx, rrect(-110, -190, 220, 50, 20), { fill: PAL.mustard, line: 4.5, seed: 60, grain: 0.3 });
  ctx.restore();
}
function screen(t) {
  // a big cartoon screen on a stand
  shape(ctx, rect(1236, 790, 48, 100), { fill: PAL.chromeD, line: 4, seed: 300, grain: .2 });
  shape(ctx, rrect(1120, 870, 280, 30, 12), { fill: PAL.chrome, line: 4, seed: 301, grain: .2 });
  shape(ctx, rrect(760, 150, 1000, 650, 30), { fill: PAL.white, line: 5, seed: 302, grain: .2 });
  // the video: the stool on a sunny card, with a play button
  shape(ctx, rrect(800, 190, 920, 400, 18), { fill: PAL.mustardL, line: 4, seed: 303, grain: .3 });
  ctx.save(); ctx.beginPath(); ctx.roundRect(806, 196, 908, 388, 14); ctx.clip();
  rays(ctx, 1260, 390, 20, 420, PAL.mustard, { rot: twos(t) * .03, alpha: .45 });
  ctx.restore();
  stoolIcon(1260, 520, 1.1);
  shape(ctx, ellipse(1600, 260, 40, 40, 30), { fill: PAL.coral, line: 4, seed: 304, grain: .2 });
  shape(ctx, [[1588, 240], [1588, 280], [1620, 260]], { fill: PAL.white, line: 0, seed: 305, grain: 0 });
  // progress bar near the end
  shape(ctx, rrect(830, 560, 860, 10, 5), { fill: PAL.paperDD, line: 0, seed: 306, grain: 0 });
  shape(ctx, rrect(830, 560, 860 * (.93 + .07 * seg(t, 0, DUR)), 10, 5), { fill: PAL.coral, line: 0, seed: 307, grain: 0 });
}
function pop(t, tc) { return t < tc ? 0 : back(seg(t, tc, tc + .25), 2.2); }
function button(id, x, y, w, label, on, t, tc, icon) {
  const k = t >= tc ? 1 + .12 * Math.sin(Math.PI * seg(t, tc, tc + .2)) * (t < tc + .2 ? -1 : 0) : 1;   // pressed in, back out
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  const fill = id === 'sub' ? (on ? PAL.paperD : PAL.coral) : (on ? (id === 'like' ? PAL.teal : PAL.mustard) : PAL.white);
  shape(ctx, rrect(-w / 2, -40, w, 80, 40), { fill, line: 4.5, seed: 320 + id.length, grain: .25 });
  const col = id === 'sub' ? (on ? PAL.ink : PAL.white) : PAL.ink;
  if (icon) icon(-w / 2 + 42, 0, on, col);
  ctx.font = id === 'sub' ? '30px Slab' : '700 32px Jost'; const tx = icon ? 18 : 0;
  text(ctx, label, tx, 12, { font: id === 'sub' ? '30px Slab' : '700 32px Jost', fill: col, align: 'center' });
  ctx.restore();
}
function thumb(x, y, on, col) {
  ctx.save(); ctx.translate(x, y);
  shape(ctx, spline([[-16, -2], [-4, -4], [2, -24], [10, -22], [8, -6], [18, -6], [18, 18], [-16, 18]], true, 4), { fill: on ? PAL.white : PAL.paper, line: 3.2, seed: 340, grain: 0 });
  ctx.restore();
}
function shareIcon(x, y, on) {
  ctx.save(); ctx.translate(x, y);
  shape(ctx, [[-16, 14], [-14, -2], [4, -6], [4, -16], [20, 0], [4, 16], [4, 6], [-6, 6]], { fill: on ? PAL.white : PAL.paper, line: 3.2, seed: 341, grain: 0 });
  ctx.restore();
}
function bell(t) {
  const [x, y] = BTN.bell, on = t >= C.bell, ring = on ? Math.sin(twos(t - C.bell, 24) * 30) * .4 * Math.exp(-(t - C.bell) * 2.4) : 0;
  shape(ctx, ellipse(x, y, 44, 44, 40), { fill: on ? PAL.mustard : PAL.white, line: 4.5, seed: 330, grain: .2 });
  ctx.save(); ctx.translate(x, y - 22); ctx.rotate(ring); ctx.translate(-x, -(y - 22));
  shape(ctx, spline([[x - 20, y + 14], [x - 16, y - 10], [x, y - 22], [x + 16, y - 10], [x + 20, y + 14]], true, 6), { fill: on ? PAL.white : PAL.paperD, line: 3.6, seed: 331, grain: 0 });
  shape(ctx, ellipse(x, y + 18, 6, 6, 12), { fill: PAL.ink, line: 0, seed: 332, grain: 0 });
  ctx.restore();
  if (on && t < C.bell + 1.2) { const k = seg(t, C.bell, C.bell + .5); for (const s of [-1, 1]) for (const r of [56, 70]) ink(ctx, spline([[x + s * r, y - 20], [x + s * (r + 8), y], [x + s * r, y + 20]], false, 5), 4, { seed: 333 + r, color: PAL.ink, alpha: 1 - k }); }
}
function ringBurst(t, tc, x, y) {
  const k = seg(t, tc, tc + .35); if (k <= 0 || k >= 1) return;
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + .3, r0 = 50 + 40 * eo(k), r1 = r0 + 26 * (1 - k); ink(ctx, [[x + Math.cos(a) * r0, y + Math.sin(a) * r0], [x + Math.cos(a) * r1, y + Math.sin(a) * r1]], 5, { seed: 350 + i, taper: false, color: PAL.coralD }); }
}
function cursor(t) {
  const [x, y] = cursorAt(t); if (x > 1960) return;
  const press = [C.sub, C.bell, C.like, C.share].some(c => t >= c - .05 && t < c + .1);
  ctx.save(); ctx.translate(x, y); ctx.scale(press ? .86 : 1, press ? .86 : 1); ctx.rotate(-.12);
  shape(ctx, [[0, 0], [0, 78], [20, 60], [34, 92], [48, 86], [34, 55], [60, 54]], { fill: PAL.white, line: 5, seed: 360, grain: .1 });
  ctx.restore();
}
function caption(str, a) {
  if (a <= 0) return;
  const y0 = 944; ctx.save(); ctx.globalAlpha *= a; ctx.translate(0, (1 - a) * 12);
  ctx.font = '500 40px Jost'; const w = ctx.measureText(str).width + 150, x0 = W / 2 - w / 2, h = 76;
  shape(ctx, rrect(x0, y0, w, h, 22), { fill: PAL.white, line: 3, seed: 700, grain: 0.15, breaks: 0.1 });
  star(ctx, x0 + 44, y0 + h / 2, 17, { n: 4, inner: 0.35, fill: PAL.coral, off: [0, 0] });
  star(ctx, x0 + w - 44, y0 + h / 2, 17, { n: 4, inner: 0.35, fill: PAL.mustard, off: [0, 0] });
  text(ctx, str, W / 2, y0 + 50, { font: '500 40px Jost', fill: PAL.ink, align: 'center' });
  ctx.restore();
}
// captions: one slip per spoken line, held a little past the line (same rule as the episodes)
const CAPS = TL.lines.map((l, i) => { const nx = TL.lines[i + 1]; let c1 = Math.max(l.t1 + .5, l.t0 + 1.8); if (nx && nx.t0 - .05 < c1) c1 = Math.max(l.t1 + .1, nx.t0 - .05); return { c0: l.t0 - .05, c1, text: l.text }; });

/* ---------------- frame ---------------- */
const JUNE = { x: 470, y: FY + 4, s: 1.0, dir: 1, view: 'q', outfit: OUTFITS.june };
const speaking = t => TL.lines.some(l => t >= l.t0 && t <= l.t1);
function render(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  room(t); screen(t);
  button('sub', BTN.sub[0], BTN.sub[1], 330, t >= C.sub ? 'SUBSCRIBED' : 'SUBSCRIBE', t >= C.sub, t, C.sub);
  bell(t);
  button('like', BTN.like[0], BTN.like[1], 190, 'LIKE', t >= C.like, t, C.like, thumb);
  button('share', BTN.share[0], BTN.share[1], 210, 'SHARE', t >= C.share, t, C.share, shareIcon);
  for (const [k, c] of Object.entries(C)) ringBurst(t, c, ...BTN[k]);
  if (t >= C.sub) { const p = pop(t, C.sub); if (t < C.sub + .9) sparkle(ctx, BTN.sub[0] + 150, BTN.sub[1] - 60, 22 * p * (1 - seg(t, C.sub + .5, C.sub + .9)), { fill: PAL.mustard }); }
  if (t >= C.like && t < C.like + 1.1) text(ctx, '+1', BTN.like[0] + 20, BTN.like[1] - 60 - 50 * eo(seg(t, C.like, C.like + 1)), { font: '700 40px Jost', fill: PAL.tealDD, align: 'center' });
  // June: talks, points at the screen while the clicks happen, waves goodbye on the last line
  const talk = speaking(t) && Math.floor(twos(t) * 6) % 2 === 0;
  const wave = t >= line('c4').t0 - .2;
  const pointing = t > C.sub - 1.4 && t < C.share + .8;
  const wig = Math.sin(twos(t) * 14) * 26;
  const armF = wave ? ik(JUNE, 'F', JUNE.x + 150 + wig, 420, 1) : pointing ? ik(JUNE, 'F', 700, 560 + Math.sin(twos(t) * 5) * 8, 1) : { a1: 1.3, a2: 1.52 };
  drawPerson(ctx, { ...JUNE, blink: (t % 3.3) < .12 ? 1 : 0, face: talk ? 'wow' : 'happy', look: [5, 0], armF, armB: { a1: 1.86, a2: 1.7 }, handF: wave ? 'open' : pointing ? 'point' : 'open' }, t);
  cursor(t);
  for (const c of CAPS) caption(c.text, Math.min(eo(seg(t, c.c0, c.c0 + .25)), 1 - seg(t, c.c1 - .2, c.c1)));
}
window.DUR = DUR; window.render = render;
window.EV = Object.entries(C).map(([k, t]) => ({ t, type: 'click', id: k }));
window.TEXTS = t => CAPS.filter(c => t >= c.c0 + .25 && t < c.c1 - .2).map((c, i) => ({ id: 'cap' + c.c0, text: c.text, x0: 400, y0: 944, x1: 1520, y1: 1020, pass: true }));
render(0);
window.READY = true;
