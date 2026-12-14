// "Debit and Credit": Mid-century Cartoon intro, 8 s. Film time = page time (the board film starts at 8 s).
import { PAL, setClock, shape, plane, ink, rays, ellipse, rect, rrect, spline, move, star, sparkle, text, measure, paperFinish, clamp, lerp, seg, ss, eo, eio, back, twos, TAU } from './engine/toon.js';
import { drawOwner } from './engine/chars.js';

export let DUR = 8.0;                              // 8 s at the old voice; stretched by K (timing.json) to fit the new v01
const W = 1920, H = 1080, FY = 900;
const BOARD = '#f6f5f1';
let WORDS = [], K = 1;
const KT = x => x * K;
const V0 = 0.7;                                   // narration line v01 starts here

export async function setup() {
  WORDS = (await (await fetch('words.json')).json()).v01;
  try { K = (await (await fetch('timing.json')).json()).K; } catch (e) { K = 1; }
  DUR = KT(8.0);
}
export function events() { return [{ t: V0, type: 'vo', id: 'v01' }, { t: 0.0, type: 'toon' }, { t: KT(1.2), type: 'pop', id: 'debit' }, { t: KT(2.3), type: 'pop', id: 'credit' }, { t: KT(4.2), type: 'pop', id: 'sub' }, { t: KT(6.2), type: 'wipe' }]; }

// captions from the narration's own word times (estimated until the speech check can run)
const CAP = [['Debit and credit.', 0, 2], ['Two words every accountant lives by,', 3, 8], ['and every engineer misreads.', 9, 12]];
export function subs() {
  return CAP.map(([text, a, b]) => ({ t0: V0 + WORDS[a][1] - .05, t1: V0 + WORDS[Math.min(b, WORDS.length - 1)][2] + .35, text }));
}

function caption(ctx, str, a) {
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(0, (1 - a) * 12);
  ctx.font = '500 40px Jost'; const w = ctx.measureText(str).width + 150, x0 = W / 2 - w / 2, y0 = 944, h = 76;
  shape(ctx, rrect(x0, y0, w, h, 22), { fill: PAL.white, line: 3, seed: 700, grain: 0.15, breaks: 0.1 });
  star(ctx, x0 + 44, y0 + h / 2, 17, { n: 4, inner: 0.35, fill: PAL.coral, off: [0, 0], rot: twos(1) });
  star(ctx, x0 + w - 44, y0 + h / 2, 17, { n: 4, inner: 0.35, fill: PAL.mustard, off: [0, 0] });
  text(ctx, str, W / 2, y0 + 50, { font: '500 40px Jost', fill: PAL.ink, align: 'center' });
  ctx.restore();
}

export function renderFilm(ctx, t) {
  setClock(t);
  const tu = twos(t);
  // wall and floor: one ground colour, a lighter wall and a darker floor
  ctx.fillStyle = PAL.paper; ctx.fillRect(0, 0, W, H);
  ctx.save();
  const push = 1 + 0.035 * seg(t, 0, KT(7));                           // the stand: a slow push
  ctx.translate(W / 2, H / 2); ctx.scale(push, push); ctx.translate(-W / 2, -H / 2);
  plane(ctx, rect(-60, -60, W + 120, FY + 60), PAL.tealL, { grain: 0.3 });
  plane(ctx, rect(-60, FY, W + 120, H - FY + 80), PAL.teal, { grain: 0.35 });
  // horizon line with gaps
  ink(ctx, [[-40, FY], [W + 40, FY]], 5, { seed: 9, breaks: 0.35, color: PAL.tealDD });
  // sunburst behind the title, turning slowly
  rays(ctx, 560, 470, 30, 900, PAL.mustardL, { rot: tu * 0.05, k: 1, alpha: 0.5 * ss(seg(t, 0.2, 1.2)) });
  star(ctx, 560, 470, 330, { n: 18, inner: 0.9, fill: PAL.mustardL, line: 0, off: [0, 0], alpha: 0.9 });

  // the ledger: two columns, ruled lines, a few figures (printed, not written)
  const lx = 1020, ly = 360, lk = back(seg(t, 0.4, 1.0));
  if (lk > 0) {
    ctx.save(); ctx.translate(lx + 190, ly + 190); ctx.scale(lk, lk); ctx.translate(-(lx + 190), -(ly + 190));
    shape(ctx, rrect(lx - 14, ly - 14, 408, 388, 18), { fill: PAL.coralD, line: 4, seed: 61, grain: 0.35 });
    shape(ctx, rect(lx, ly, 190, 360), { fill: PAL.white, line: 3.5, seed: 62, grain: 0.2, breaks: 0.15 });
    shape(ctx, rect(lx + 190, ly, 190, 360), { fill: PAL.white, line: 3.5, seed: 63, grain: 0.2, breaks: 0.15 });
    for (let i = 0; i < 7; i++) for (const s of [0, 190]) ink(ctx, [[lx + s + 18, ly + 90 + i * 38], [lx + s + 172, ly + 90 + i * 38]], 2.2, { seed: 70 + i + s, color: PAL.blueD, breaks: 0.25 });
    text(ctx, 'DEBIT', lx + 95, ly + 56, { font: '34px Slab', fill: PAL.coralD, align: 'center' });
    text(ctx, 'CREDIT', lx + 285, ly + 56, { font: '34px Slab', fill: PAL.tealDD, align: 'center' });
    [['500', 0, 0], ['200', 0, 2], ['80', 1, 1], ['50', 1, 3]].forEach(([n, side, row]) =>
      text(ctx, n, lx + side * 190 + 150, ly + 84 + row * 38 + 34, { font: '500 26px Jost', fill: PAL.ink, align: 'right' }));
    ink(ctx, [[lx + 190, ly + 6], [lx + 190, ly + 354]], 4, { seed: 64, color: PAL.ink, breaks: 0.1 });
    ctx.restore();
  }

  // title: two-plate lettering popping on the narrator's words
  const kd = back(seg(t, KT(1.2), KT(1.2) + .3)), kc = back(seg(t, KT(2.3), KT(2.3) + .3)), ks = back(seg(t, KT(4.2), KT(4.2) + .3));
  if (kd > 0) { ctx.save(); ctx.translate(120, 330); ctx.scale(kd, kd); text(ctx, 'Debit', 0, 0, { font: '700 190px Oleo', fill: PAL.ink, plate: PAL.white, off: [7, 7], rot: -0.05 }); ctx.restore(); }
  if (kc > 0) { ctx.save(); ctx.translate(230, 530); ctx.scale(kc, kc); text(ctx, '& Credit', 0, 0, { font: '700 190px Oleo', fill: PAL.ink, plate: PAL.coral, off: [7, 7], rot: -0.05 }); ctx.restore(); }
  if (ks > 0) {
    ctx.save(); ctx.translate(140, 640); ctx.scale(ks, ks);
    text(ctx, 'FOR PEOPLE WHO THINK IN CODE', 0, 0, { font: '600 40px Jost', fill: PAL.ink, plate: PAL.mustard, off: [4, 4], track: 3 });
    ctx.restore();
  }
  for (let i = 0; i < 4; i++) { const k = seg(t, KT(1.3) + i * .35, KT(1.3) + .6 + i * .35); if (k > 0 && k < 1) sparkle(ctx, 140 + i * 210, 250 - (i % 2) * 40, 26 * Math.sin(k * Math.PI), { fill: i % 2 ? PAL.coral : PAL.white }); }

  // the presenter: a held drawing, only arms, eyes and mouth move
  const wig = Math.floor(tu * 6) % 2 ? 0.08 : -0.04;
  const pose = t >= KT(1.2) ? { armB: { a1: 1.95, a2: 1.72 }, armF: { a1: -0.35, a2: -0.15 + (t < KT(6) ? wig : 0) }, face: 'happy', handB: 'open', handF: 'open' }
    : t >= KT(0.9) ? { armB: { a1: -2.25, a2: -2.05 }, armF: { a1: -0.9, a2: -1.1 }, face: 'happy', handB: 'open', handF: 'open' }
      : { armB: { a1: 2.5, a2: 2.9 }, armF: { a1: 2.2, a2: 2.75 }, face: 'wow', handB: 'open', handF: 'open' };
  drawOwner(ctx, { x: 1560, y: FY + 4, s: 1.04, dir: -1, view: 'q', blink: (t % 3.1) < 0.12 ? 1 : 0, ...pose }, t);
  ctx.restore();

  // captions
  const S = subs().find(s => t >= s.t0 && t < s.t1);
  if (S) caption(ctx, S.text, Math.min(1, (t - S.t0) / 0.15, (S.t1 - t) / 0.15));

  // colour-block wipe, bottom-up, into the whiteboard's own colour
  for (const [c, a] of [[PAL.mustard, KT(6.1)], [PAL.coral, KT(6.1) + .25], [BOARD, KT(6.1) + .5]]) {
    const k = eio(seg(t, a, a + 1.2));
    if (k > 0) { ctx.fillStyle = c; ctx.fillRect(0, H * (1 - k), W, H * k + 2); }
  }
  if (t < KT(6.1)) paperFinish(ctx, W, H, 1);
}
