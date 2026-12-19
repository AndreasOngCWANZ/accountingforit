// Cast for the demo, drawn with the engine: June (a geometric 1950s new homeowner, Mary Blair-style
// turtleneck + cigarette trousers) and the product "Pip" with its dock.
// Limited animation: bodies are held drawings; only arms, hands, eyes, mouth and props move.
import { PAL, shape, ink, ellipse, spline, xform, move, rrect, rect, TAU, clamp, lerp, starPts, text, sparkle, reg, path } from './toon.js';

export const NAVY = '#3B4766', NAVYD = '#2A3350';
export const OUTFITS = {
  june: { top: PAL.coral, topD: PAL.coralD, legs: NAVY, legsD: NAVYD, belt: PAL.mustard, skin: PAL.skin, hairC: PAL.hair, band: true, hairStyle: 'bob', neck: 'turtle' },
  auditor: { top: '#6B7380', topD: '#4C5360', legs: '#565E6B', legsD: '#3E4551', belt: '#3E4551', skin: '#E9B98F', hairC: '#2E2A2A', band: false, hairStyle: 'short', neck: 'suit', tie: PAL.coral, glasses: true },
  carpenter: { top: '#EADBB8', topD: '#C9B58E', legs: '#44587E', legsD: '#33425F', belt: '#5A3A1E', skin: '#F0B58F', hairC: '#B8581E', band: false, hairStyle: 'short', neck: 'turtle', beard: '#B8581E', cap: '#B07A3E', capD: '#8A5A2A', apron: '#A0612A', apronD: '#7A4519', sx: 1.2 },
  investorA: { top: PAL.plum, topD: '#4F3350', legs: '#4F3350', legsD: '#3C2640', belt: PAL.mustardL, skin: '#D9A07A', hairC: '#1F1A1A', band: false, hairStyle: 'short', neck: 'suit', tie: PAL.mustard },
  sue: { top: '#2E4A7A', topD: '#22385E', legs: '#E8B896', legsD: '#D39E7C', belt: '#22385E', skin: '#F2C7A0', hairC: '#E2B04A', band: false, hairStyle: 'bob', neck: 'suit', tie: null, skirt: '#22385E', skirtD: '#1A2B4A' },
  investorB: { top: PAL.avocado, topD: PAL.avocadoD, legs: '#5E6430', legsD: '#474B22', belt: PAL.kraft, skin: '#F2C7A0', hairC: '#6B4A32', band: false, hairStyle: 'bob', neck: 'turtle' },
};
let OUTFIT = OUTFITS.june;
// ---------------------------------------------------------------- the owner
// pose: { x, y, s, dir(1 right / -1 left), view:'q'|'front'|'side'|'back', face, armB:{a1,a2}, armF:{a1,a2},
//         handB/handF:'open'|'point'|'grip'|'flat', blink(0..1), look:[dx,dy], prop:{kind, hand:'F'|'B', ...} }
// units: feet at (0,0); hair top ≈ -560.  Angles: 0 = right, π/2 = down (screen, before dir mirroring).
const UA = 100, FA = 92;
export function armJoints(pose, which) {
  const view = pose.view || 'q';
  const sh = view === 'front' ? [which === 'F' ? 46 : -46, -384] : (which === 'F' ? [40, -384] : [-36, -386]);
  const rest = view === 'front' ? (which === 'F' ? { a1: 1.36, a2: 1.5 } : { a1: 1.78, a2: 1.64 }) : (which === 'F' ? { a1: 1.3, a2: 1.52 } : { a1: 1.86, a2: 1.7 });
  const arm = pose[which === 'F' ? 'armF' : 'armB'] || rest;
  const el = [sh[0] + Math.cos(arm.a1) * UA, sh[1] + Math.sin(arm.a1) * UA];
  const ha = [el[0] + Math.cos(arm.a2) * FA, el[1] + Math.sin(arm.a2) * FA];
  return { sh, el, ha, a2: arm.a2 };
}
// local → screen for a pose (without camera)
export function toScreen(pose, p) { const s = pose.s ?? 1, d = pose.dir ?? 1; return [pose.x + p[0] * s * d, pose.y + p[1] * s]; }

// UPA four-finger hand (three fingers + thumb). Drawn along angle a from the wrist at (x,y).
// kind: 'open' spread, 'flat' fingers together (pushing), 'point' index out, 'grip' curled fist. side ±1 = thumb side.
export function drawHand(ctx, x, y, a, kind = 'open', side = 1, k = 1, skin = PAL.skin) {
  const parts = [], seps = [];
  const E = (cx, cy, rx, ry, rot = 0) => parts.push(ellipse(cx, cy, rx, ry, 18, 0, TAU, rot));
  E(12, 0, 15, 13.5);                                                   // palm
  if (kind === 'open') {
    [-0.62, 0, 0.62].forEach(r => E(12 + Math.cos(r) * 25, Math.sin(r) * 25, 12, 5, r));
    E(4, -15 * side, 10, 5, -1.35 * side);
  } else if (kind === 'flat') {
    [-10, 0, 10].forEach((dy, i) => E(34 + (i === 1 ? 3 : 0), dy, 13, 4.8));
    E(10, -15 * side, 9, 5, -0.9 * side);
    seps.push([[24, -5], [40, -5]], [[24, 5], [40, 5]]);
  } else if (kind === 'point') {
    E(38, -5 * side, 19, 4.8); E(25, 5 * side, 7, 6); E(20, 11 * side, 6, 5.5); E(8, -14 * side, 8.5, 5, -1.0 * side);
  } else { E(26, -8, 6.5, 6.5); E(28, 1, 6.5, 6.5); E(25, 10, 6, 6); E(12, -14 * side, 9, 5.5, -0.4 * side); seps.push([[22, -3.5], [30, -3.5]], [[22, 5.5], [29, 5.5]]); }
  const P = parts.map(p => xform(p, x, y, a, k));
  ctx.save(); ctx.strokeStyle = PAL.ink; ctx.lineWidth = 6 * k; ctx.lineJoin = 'round';
  for (const p of P) { path(ctx, p); ctx.stroke(); }
  const o = reg(77, 0.6); ctx.fillStyle = skin;
  for (const p of P) { path(ctx, move(p, o[0] * 0.5, o[1] * 0.5)); ctx.fill(); }
  ctx.lineWidth = 2.4 * k; ctx.lineCap = 'round';
  for (const s2 of seps) { const q = xform(s2, x, y, a, k); ctx.beginPath(); ctx.moveTo(...q[0]); ctx.lineTo(...q[1]); ctx.stroke(); }
  ctx.restore();
}

function sleeve(ctx, J, seed, col = OUTFIT.top) {
  const P = spline([J.sh, [(J.sh[0] + J.el[0]) / 2, (J.sh[1] + J.el[1]) / 2], J.el, [(J.el[0] + J.ha[0]) / 2, (J.el[1] + J.ha[1]) / 2], J.ha], false, 6);
  ink(ctx, P, 26, { seed, taper: false, wob: 0.08 });
  const o = reg(seed, 1);
  ink(ctx, move(P, o[0] * 0.6, o[1] * 0.6), 17, { seed: seed + 1, taper: false, wob: 0.05, color: col });
  // cuff
  const a = J.a2, cx = J.ha[0] - Math.cos(a) * 8, cy = J.ha[1] - Math.sin(a) * 8;
  ink(ctx, [[cx + Math.cos(a + 1.57) * 12, cy + Math.sin(a + 1.57) * 12], [cx - Math.cos(a + 1.57) * 12, cy - Math.sin(a + 1.57) * 12]], 3, { seed: seed + 2, taper: false, color: OUTFIT.topD });
}
function drawArm(ctx, pose, which, seed) {
  const J = armJoints(pose, which);
  const prop = pose.prop && (pose.prop.hand || 'F') === which ? pose.prop : null;
  if (prop && prop.behind) drawProp(ctx, prop, J, pose);
  sleeve(ctx, J, seed);
  const hk = pose[which === 'F' ? 'handF' : 'handB'] || 'open';
  drawHand(ctx, J.ha[0], J.ha[1], J.a2, hk, which === 'F' ? -1 : 1, 1, OUTFIT.skin);
  if (prop && !prop.behind) drawProp(ctx, prop, J, pose);
  return J;
}

export function drawPerson(ctx, pose, t = 0) {
  OUTFIT = pose.outfit || OUTFITS.june;
  const view = pose.view || 'q', face = pose.face || 'neutral';
  ctx.save(); ctx.translate(pose.x, pose.y); ctx.scale((pose.s ?? 1) * (pose.dir ?? 1) * (OUTFIT.sx ?? 1), pose.s ?? 1);
  if (pose.shadow !== false) { ctx.save(); ctx.globalAlpha = 0.16; ctx.fillStyle = PAL.ink; ctx.beginPath(); ctx.ellipse(6, 2, 86, 10, 0, 0, TAU); ctx.fill(); ctx.restore(); }
  const front = view === 'front' || view === 'back';
  const drop = pose.sit ? (pose.drop ?? 0) : 0;   // seated lower: the body drops, the shin gets shorter
  if (drop) ctx.translate(0, drop);
  if (pose.kneel) { drawKneelLegs(ctx); ctx.translate(0, 150); }
  if (view !== 'back') drawArm(ctx, pose, 'B', 70);
  // legs (cigarette trousers), ankles, flats
  const legs = pose.kneel ? [] : front ? [[[-44, -286], [-2, -286], [-8, -26], [-34, -26]], [[2, -286], [44, -286], [34, -26], [8, -26]]]
    : [[[-40, -286], [4, -286], [-4, -26], [-30, -26]], [[-2, -286], [44, -286], [34, -26], [10, -26]]];
  if (pose.sit) {   // seated, facing +x: thigh forward, shin down
    [[[-30, -300], [104, -312], [108, -266], [-30, -258]], [[84, -296], [124, -292], [120, -26 - drop], [86, -26 - drop]]].forEach((L, i) => shape(ctx, L, { fill: OUTFIT.legs, line: 3.8, seed: 200 + i, grain: 0.3, breaks: 0.15 }));
    shape(ctx, spline([[78, -14 - drop], [100, -18 - drop], [138, -8 - drop], [134, -drop], [78, -drop]], true, 4), { fill: PAL.ink, line: 0, off: [0, 0], grain: 0 });
  }
  if (pose.sit && OUTFIT.skirt) shape(ctx, [[-50, -340], [60, -330], [112, -318], [116, -262], [-48, -256]], { fill: OUTFIT.skirt, line: 4, seed: 49, grain: 0.3, breaks: 0.15 });
  (pose.sit ? [] : legs).forEach((L, i) => {
    const ax = (L[2][0] + L[3][0]) / 2;
    shape(ctx, rect(ax - 7, -30, 14, 18), { fill: OUTFIT.skin, line: 0, seed: 40 + i, grain: 0 });
    shape(ctx, L, { fill: OUTFIT.legs, line: 3.8, seed: 42 + i, grain: 0.3, breaks: 0.15, shade: i === 1 && !front ? [{ pts: [[26, -290], [60, -290], [60, 0], [22, 0]], color: OUTFIT.legsD, alpha: 0.7 }] : null });
    const fx = ax, sh = front ? ellipse(fx, -7, 17, 8, 16) : spline([[fx - 16, -12], [fx + 6, -15], [fx + 28, -6], [fx + 24, 0], [fx - 16, 0]], true, 4);
    shape(ctx, sh, { fill: PAL.ink, line: 0, off: [0, 0], grain: 0 });
  });
  if (OUTFIT.skirt && !pose.sit && !pose.kneel) shape(ctx, [[-48, -300], [48, -300], [62, -168], [-62, -168]], { fill: OUTFIT.skirt, line: 4, seed: 48, grain: 0.3, breaks: 0.15, shade: front ? null : [{ pts: [[20, -300], [70, -300], [70, -160], [26, -160]], color: OUTFIT.skirtD, alpha: 0.6 }] });
  // sweater (turtleneck), tucked with a thin belt
  const torso = spline([[-52, -380], [-40, -398], [40, -398], [52, -380], [44, -310], [46, -282], [-44, -282], [-46, -310]], true, 6);
  shape(ctx, torso, { fill: OUTFIT.top, line: 4.2, seed: 50, grain: 0.35, breaks: 0.2,
    shade: view === 'back' || front ? null : [{ pts: [[22, -400], [70, -400], [70, -270], [26, -270]], color: OUTFIT.topD, alpha: 0.5 }] });
  shape(ctx, rrect(-45, -298, 91, 14, 5), { fill: OUTFIT.belt, line: 2.8, seed: 51, grain: 0.2, breaks: 0.3 });
  if (OUTFIT.apron) {
    shape(ctx, spline([[-38, -384], [38, -384], [46, -300], [50, pose.sit ? -252 : -176], [-48, pose.sit ? -252 : -176], [-46, -300]], true, 6), { fill: OUTFIT.apron, line: 3.8, seed: 160, grain: 0.4, breaks: 0.15, shade: [{ pts: [[18, -390], [60, -390], [60, -170], [22, -170]], color: OUTFIT.apronD, alpha: 0.55 }] });
    ink(ctx, [[-30, -390], [-18, -430]], 5, { seed: 161, color: OUTFIT.apronD, taper: false }); ink(ctx, [[30, -390], [18, -430]], 5, { seed: 162, color: OUTFIT.apronD, taper: false });
    shape(ctx, ellipse(-24, -372, 6, 6, 10), { fill: PAL.mustard, line: 2, seed: 163, grain: 0 }); shape(ctx, ellipse(24, -372, 6, 6, 10), { fill: PAL.mustard, line: 2, seed: 164, grain: 0 });
    shape(ctx, rrect(-24, -350, 48, 36, 6), { fill: OUTFIT.apron, line: 3, seed: 165, grain: 0.3 });
    shape(ctx, rrect(-50, -312, 100, 18, 5), { fill: OUTFIT.belt, line: 3, seed: 166, grain: 0.25 });
    shape(ctx, rrect(-9, -314, 18, 22, 3), { fill: PAL.mustard, line: 2.4, seed: 167, grain: 0 });
    shape(ctx, rrect(-56, -300, 30, 44, 6), { fill: OUTFIT.apronD, line: 3, seed: 168, grain: 0.3 });
    shape(ctx, ellipse(-41, -280, 11, 11, 14), { fill: PAL.mustard, line: 2.6, seed: 169, grain: 0 });
    shape(ctx, rrect(26, -300, 30, 44, 6), { fill: OUTFIT.apronD, line: 3, seed: 170, grain: 0.3 });
    ink(ctx, [[36, -304], [34, -332]], 5, { seed: 171, color: PAL.coral, taper: false }); ink(ctx, [[46, -304], [48, -326]], 5, { seed: 172, color: PAL.ink, taper: false });
  }
  neckwear(ctx, view);
  drawHead(ctx, pose, view, face, t);
  if (view === 'back') { drawArm(ctx, pose, 'B', 70); }
  drawArm(ctx, pose, 'F', 60);
  ctx.restore();
}

// kneeling on one knee (facing +x): back knee on the floor, front foot flat; hips drop by 150
function drawKneelLegs(ctx) {
  const leg = (P, seed, col) => { ink(ctx, P, 44, { seed, taper: false, wob: 0.05 }); const o = reg(seed, 1); ink(ctx, move(P, o[0] * 0.6, o[1] * 0.6), 35, { seed: seed + 1, taper: false, wob: 0.04, color: col }); };
  leg([[-16, -128], [-20, -24], [-96, -20]], 44, NAVYD);
  shape(ctx, spline([[-150, -30], [-100, -38], [-92, -6], [-150, -4]], true, 4), { fill: PAL.ink, line: 0, off: [0, 0], grain: 0 });
  leg([[18, -128], [96, -134], [100, -30]], 46, NAVY);
  shape(ctx, spline([[84, -18], [110, -22], [140, -8], [136, 0], [84, 0]], true, 4), { fill: PAL.ink, line: 0, off: [0, 0], grain: 0 });
}
function neckwear(ctx, view) {
  if (OUTFIT.neck === 'turtle') {
    shape(ctx, rrect(-20, -424, 42, 30, 10), { fill: OUTFIT.top, line: 3.4, seed: 52, grain: 0.3, breaks: 0.2 });
    for (let i = 0; i < 3; i++) ink(ctx, [[-16, -418 + i * 9], [18, -418 + i * 9]], 2, { seed: 53 + i, color: OUTFIT.topD, taper: false });
    return;
  }
  shape(ctx, rrect(-14, -428, 30, 40, 8), { fill: OUTFIT.skin, line: 0, seed: 52, grain: 0.1 });
  if (view === 'back') return;
  shape(ctx, [[-22, -400], [24, -400], [4, -330]], { fill: PAL.white, line: 3, seed: 54, grain: 0.1, breaks: 0.1 });
  if (OUTFIT.tie) shape(ctx, [[-8, -396], [10, -396], [14, -352], [2, -332], [-10, -352]], { fill: OUTFIT.tie, line: 2.8, seed: 55, grain: 0.2, breaks: 0.1 });
  ink(ctx, [[-30, -398], [-6, -334], [-12, -292]], 3.4, { seed: 56, color: OUTFIT.topD, taper: false });
  ink(ctx, [[34, -398], [8, -334], [14, -292]], 3.4, { seed: 57, color: OUTFIT.topD, taper: false });
}
function hairQ() {
  if (OUTFIT.hairStyle === 'short') return spline([[-8, -566], [-54, -546], [-70, -500], [-64, -466], [-46, -450], [-36, -482], [-8, -514], [28, -516], [54, -512], [60, -530], [34, -560]], true, 6);
  return spline([[-8, -566], [-54, -546], [-74, -500], [-72, -452], [-90, -432], [-74, -424], [-50, -440], [-36, -490], [-8, -514], [28, -516], [54, -512], [60, -530], [34, -560]], true, 6);
}
function drawHead(ctx, pose, view, face, t) {
  const blink = pose.blink ?? 0, look = pose.look || [0, 0];
  if (view === 'front' || view === 'back') {
    const bob = spline([[-64, -524], [0, -566], [64, -524], [70, -454], [92, -432], [70, -426], [0, -440], [-70, -426], [-92, -432], [-70, -454]], true, 6);
    shape(ctx, bob, { fill: OUTFIT.hairC, line: 0, seed: 60, grain: 0.3 });
    if (view === 'back') { shape(ctx, spline([[-66, -520], [0, -568], [66, -520], [70, -440], [0, -418], [-70, -440]], true, 6), { fill: PAL.hair, line: 0, seed: 61, grain: 0.3 });
      ink(ctx, spline([[-60, -528], [-20, -560], [26, -560], [62, -528]], false, 6), 10, { color: PAL.mustard, seed: 63, taper: false }); return; }
    shape(ctx, ellipse(0, -478, 54, 64, 36), { fill: OUTFIT.skin, line: 4, seed: 61, grain: 0.15, breaks: 0.25 });
    shape(ctx, spline([[-58, -500], [-44, -548], [16, -560], [60, -508], [30, -518], [-6, -510], [-32, -518]], true, 6), { fill: OUTFIT.hairC, line: 0, seed: 62, grain: 0.3 });
    ink(ctx, spline([[-58, -516], [-20, -552], [26, -552], [60, -516]], false, 6), 10, { color: PAL.mustard, seed: 63, taper: false });
    [-21, 21].forEach((x, i) => eye(ctx, x + look[0], -484 + look[1], face, blink, i));
    ink(ctx, spline([[2, -482], [-7, -458], [5, -455]], false, 4), 3.4, { seed: 64 });
    mouth(ctx, 0, -436, face);
    cheeks(ctx, [[-34, -458], [34, -458]]);
    return;
  }
  // 3/4 and profile (facing +x): ONE outline that runs down the forehead, out to the nose point and back
  shape(ctx, hairQ(), { fill: OUTFIT.hairC, line: 0, seed: 65, grain: 0.3 });
  const side = view === 'side';
  const chain = side ? [[48, -490], [46, -512], [30, -540], [-8, -552], [-46, -536], [-60, -496], [-56, -454], [-36, -424], [-4, -410], [24, -412], [40, -424], [44, -442], [50, -458]]
    : [[52, -488], [50, -512], [34, -538], [-6, -552], [-44, -536], [-60, -496], [-56, -454], [-38, -424], [-8, -410], [22, -412], [38, -424], [44, -442], [52, -458]];
  const tip = side ? [94, -470] : [88, -470];
  const head = [...spline(chain, false, 6), tip];
  shape(ctx, head, { fill: OUTFIT.skin, line: 4, seed: 66, grain: 0.15, breaks: 0.12 });
  // bangs sweep over the forehead + headband
  const bang = OUTFIT.hairStyle === 'short' ? spline([[-44, -522], [-12, -562], [40, -556], [58, -528], [30, -534], [0, -528], [-26, -520]], true, 6) : spline([[-44, -522], [-12, -562], [40, -552], [58, -522], [40, -514], [8, -512], [-20, -506]], true, 6);
  shape(ctx, bang, { fill: OUTFIT.hairC, line: 0, seed: 68, grain: 0.3 });
  if (OUTFIT.band) ink(ctx, spline([[-54, -512], [-24, -552], [22, -560], [52, -536]], false, 6), 10, { color: PAL.mustard, seed: 69, taper: false });
  if (OUTFIT.cap) {
    shape(ctx, spline([[-66, -512], [-58, -552], [-10, -584], [40, -578], [66, -548], [64, -520], [20, -528], [-30, -526]], true, 6), { fill: OUTFIT.cap, line: 3.8, seed: 180, grain: 0.35, breaks: 0.1 });
    shape(ctx, [[30, -534], [100, -526], [104, -510], [32, -516]], { fill: OUTFIT.capD, line: 3.4, seed: 181, grain: 0.3 });
    ink(ctx, [[-60, -522], [-10, -532], [54, -526]], 6, { seed: 182, color: OUTFIT.capD, taper: false });
  }
  const E = side ? [[30, -492]] : [[6, -490], [38, -493]];
  E.forEach(([x, y], i) => eye(ctx, x + look[0], y + look[1], face, blink, i, i === 1 ? 0.78 : 1));
  if (OUTFIT.glasses) { E.forEach(([x, y], i) => ink(ctx, ellipse(x + look[0], y + look[1], 17, 16, 24), 3.2, { seed: 120 + i, closed: true, taper: false })); if (!side) ink(ctx, [[23, -492], [21, -492]], 3, { seed: 124 }); ink(ctx, [[-10, -494], [-56, -500]], 3, { seed: 125 }); }
  if (OUTFIT.beard) shape(ctx, spline([[-54, -472], [-62, -428], [-52, -376], [-24, -330], [14, -322], [46, -362], [58, -410], [48, -440], [30, -452], [10, -440], [-14, -436], [-40, -448]], true, 6), { fill: OUTFIT.beard, line: 3.4, seed: 150, grain: 0.35, breaks: 0.1 });
  if (OUTFIT.beard) { [[-12, -352, 150], [14, -346, 151]].forEach(([bx, by, sd]) => shape(ctx, ellipse(bx, by, 11, 17, 14), { fill: PAL.mustard, line: 2.6, seed: sd, grain: 0.1 })); }
  mouth(ctx, side ? 32 : 28, -432, face);
  if (OUTFIT.beard) shape(ctx, spline([[4, -446], [30, -460], [64, -456], [82, -444], [58, -434], [32, -440], [14, -434]], true, 6), { fill: OUTFIT.beard, line: 3, seed: 152, grain: 0.35, breaks: 0.1 });
  cheeks(ctx, side ? [[2, -458]] : [[-14, -458]]);
}

function eye(ctx, x, y, face, blink, i, sx = 1) {
  if (face === 'happy' || blink > 0.5 || (face === 'wink' && i === 0)) {
    const up = face === 'happy' || face === 'wink';
    ink(ctx, up ? [[x - 8 * sx, y + 3], [x, y - 5], [x + 8 * sx, y + 3]] : [[x - 8 * sx, y], [x + 8 * sx, y]], 4, { seed: 80 + i, taper: false });
  } else {
    const r = face === 'wow' ? 8.5 : 6.8;
    shape(ctx, ellipse(x, y, r * 0.8 * sx, r * 1.3, 14), { fill: PAL.ink, line: 0, grain: 0, off: [0, 0] });
    shape(ctx, ellipse(x + 1.5, y - 3.5, 2.2, 2.6, 8), { fill: PAL.white, line: 0, grain: 0, off: [0, 0] });
  }
  const by = face === 'wow' ? y - 25 : face === 'focus' ? y - 14 : y - 19, tilt = face === 'focus' ? (i ? -3 : 3) : 0;
  ink(ctx, [[x - 9 * sx, by + tilt], [x + 9 * sx, by - tilt - 2]], 3.4, { seed: 90 + i, taper: true });
}
function mouth(ctx, x, y, face) {
  if (face === 'happy') shape(ctx, spline([[x - 16, y - 6], [x + 12, y - 8], [x + 4, y + 11], [x - 10, y + 9]], true, 6), { fill: PAL.coralD, line: 3.2, seed: 95, grain: 0, breaks: 0 });
  else if (face === 'wow') shape(ctx, ellipse(x - 2, y + 2, 7, 10, 16), { fill: PAL.coralD, line: 3.2, seed: 96, grain: 0, breaks: 0 });
  else if (face === 'focus') { ink(ctx, [[x - 12, y], [x + 8, y - 2]], 3.4, { seed: 97 }); shape(ctx, ellipse(x + 8, y + 4, 5.5, 4.5, 10), { fill: PAL.coralL, line: 2.4, seed: 98, grain: 0, breaks: 0 }); }
  else if (face === 'wink') ink(ctx, spline([[x - 16, y - 4], [x - 3, y + 6], [x + 11, y - 6]], false, 5), 3.6, { seed: 99 });
  else ink(ctx, spline([[x - 12, y - 2], [x - 1, y + 4], [x + 9, y - 3]], false, 5), 3.4, { seed: 100 });
}
function cheeks(ctx, pts) { pts.forEach(([x, y], i) => shape(ctx, ellipse(x, y, 11, 7.5, 14), { fill: PAL.pink, line: 0, grain: 0, seed: 101 + i, alpha: 0.85 })); }

// props held in a hand. J = arm joints (local units).
function drawProp(ctx, prop, J, pose) {
  const [hx, hy] = J.ha;
  if (prop.kind === 'phone') {
    ctx.save(); ctx.translate(hx + (prop.dx ?? 16), hy + (prop.dy ?? -30)); ctx.rotate(prop.rot ?? -0.2);
    shape(ctx, rrect(-26, -46, 52, 92, 10), { fill: PAL.ink, line: 0, seed: 130, grain: 0.1, off: [0, 0] });
    shape(ctx, rrect(-20, -38, 40, 70, 5), { fill: prop.screen || PAL.white, line: 0, seed: 131, grain: 0, off: [0, 0] });
    shape(ctx, ellipse(0, -8, 11, 11, 16), { fill: PAL.coral, line: 2, seed: 132, grain: 0 });
    ctx.restore();
  } else if (prop.kind === 'dock') {
    drawDock(ctx, hx + (prop.dx ?? 0), hy + (prop.dy ?? 0), prop.s ?? 0.8, prop.rot ?? 0);
  } else if (prop.kind === 'doc') {
    ctx.save(); ctx.translate(hx + (prop.dx ?? 20), hy + (prop.dy ?? -20)); ctx.rotate(prop.rot ?? -0.15);
    const w = prop.w ?? 70, h = prop.h ?? 92;
    shape(ctx, rect(-w / 2, -h / 2, w, h), { fill: prop.color || PAL.white, line: 3, seed: 140, grain: 0.15, breaks: 0.1 });
    if (prop.head) shape(ctx, rect(-w / 2, -h / 2, w, 20), { fill: prop.head, line: 0, off: [0, 0], grain: 0 });
    for (let i = 0; i < (prop.lines ?? 4); i++) ink(ctx, [[-w / 2 + 10, -h / 2 + 32 + i * 14], [w / 2 - 10 - (i % 2) * 14, -h / 2 + 32 + i * 14]], 2.2, { seed: 141 + i, color: PAL.blueD, taper: false });
    ctx.restore();
  } else if (prop.kind === 'case') {
    ctx.save(); ctx.translate(hx + (prop.dx ?? 6), hy + (prop.dy ?? 10));
    ink(ctx, [[-20, 2], [-20, -18], [20, -18], [20, 2]], 5, { seed: 150, taper: false });
    shape(ctx, rrect(-52, 4, 104, 74, 10), { fill: PAL.brown, line: 3.4, seed: 151, grain: 0.3, breaks: 0.15, shade: [{ pts: [[10, 0], [60, 0], [60, 90], [10, 90]], color: '#5E3920', alpha: 0.6 }] });
    shape(ctx, rrect(-12, 36, 24, 14, 4), { fill: PAL.mustard, line: 2.4, seed: 152, grain: 0 });
    ctx.restore();
  } else if (prop.kind === 'envelope') {
    ctx.save(); ctx.translate(hx + (prop.dx ?? 30), hy + (prop.dy ?? -10)); ctx.rotate(prop.rot ?? -0.1);
    const w = prop.w ?? 150, h = prop.h ?? 100;
    shape(ctx, rect(-w / 2, -h / 2, w, h), { fill: PAL.kraftL, line: 3.4, seed: 160, grain: 0.3, breaks: 0.1 });
    ink(ctx, [[-w / 2, -h / 2], [0, 8], [w / 2, -h / 2]], 3, { seed: 161, taper: false });
    ctx.scale(pose.dir ?? 1, 1);
    text(ctx, prop.label || '', 0, h / 2 - 16, { font: '26px Slab', fill: PAL.ink, align: 'center', off: [0, 0] });
    ctx.restore();
  } else if (prop.kind === 'hammer') {
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(prop.rot ?? 0.2);
    shape(ctx, rrect(-9, -132, 18, 150, 6), { fill: '#C58B4E', line: 3.4, seed: 190, grain: 0.3 });
    shape(ctx, spline([[-44, -168], [34, -170], [60, -150], [34, -146], [34, -132], [-44, -132]], true, 5), { fill: '#8E96A3', line: 3.6, seed: 191, grain: 0.25, shade: [{ pts: [[0, -172], [64, -172], [64, -128], [0, -128]], color: '#6B7380', alpha: 0.6 }] });
    ctx.restore();
  } else if (prop.kind === 'penguin') {   // Sue's lucky penguin doll, tucked under the arm
    ctx.save(); ctx.translate(hx + (prop.dx ?? 10), hy + (prop.dy ?? -40)); ctx.rotate(prop.rot ?? 0.1); ctx.scale(prop.s ?? 1, prop.s ?? 1);
    shape(ctx, ellipse(0, 0, 44, 62, 30), { fill: '#26282E', line: 3.6, seed: 230, grain: 0.2 });
    shape(ctx, ellipse(8, 10, 28, 46, 26), { fill: PAL.white, line: 0, seed: 231, grain: 0.1 });
    shape(ctx, ellipse(-2, -48, 32, 30, 24), { fill: '#26282E', line: 3.4, seed: 232, grain: 0.2 });
    shape(ctx, ellipse(10, -48, 9, 10, 12), { fill: PAL.white, line: 0, seed: 233, grain: 0 }); shape(ctx, ellipse(12, -48, 4, 5, 10), { fill: PAL.ink, line: 0, seed: 234, grain: 0, off: [0, 0] });
    shape(ctx, [[24, -46], [46, -40], [24, -34]], { fill: PAL.mustard, line: 2.6, seed: 235, grain: 0 });
    [[-16, 60], [16, 60]].forEach(([fx, fy], i) => shape(ctx, ellipse(fx, fy, 15, 7, 12), { fill: PAL.mustard, line: 2.4, seed: 236 + i, grain: 0 }));
    shape(ctx, ellipse(-38, 4, 10, 30, 14), { fill: '#26282E', line: 2.8, seed: 238, grain: 0.2 });
    ctx.restore();
  } else if (prop.kind === 'cable') {
    const pts = []; for (let i = 0; i <= 60; i++) { const u = i / 60; pts.push([hx + 14 + Math.sin(u * 13) * 16 * u, hy + 8 + u * (prop.len ?? 110)]); }
    ink(ctx, pts, 6, { seed: 133, taper: false });
    shape(ctx, rrect(pts[60][0] - 11, pts[60][1], 22, 28, 5), { fill: PAL.white, line: 3, seed: 134 });
  }
}

// ---------------------------------------------------------------- the dock (charging base)
export function drawDock(ctx, x, y, s = 1, rot = 0, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  // a mid-century radio-like wedge: cream body, teal face, two chrome contacts
  shape(ctx, spline([[-70, 0], [-62, -104], [-40, -118], [40, -118], [62, -104], [70, 0]], true, 5), { fill: PAL.white, line: 4, seed: 140, grain: 0.25,
    shade: [{ pts: [[30, -120], [80, -120], [80, 0], [44, 0]], color: PAL.paperD }] });
  shape(ctx, rrect(-42, -94, 84, 44, 10), { fill: o.face || PAL.teal, line: 3.2, seed: 141, grain: 0.2 });
  for (let i = 0; i < 4; i++) ink(ctx, [[-30, -84 + i * 8], [30, -84 + i * 8]], 2.2, { seed: 142 + i, color: PAL.tealDD, taper: false });
  shape(ctx, rect(-30, -20, 16, 20), { fill: PAL.chrome, line: 2.5, seed: 146, grain: 0 });
  shape(ctx, rect(14, -20, 16, 20), { fill: PAL.chrome, line: 2.5, seed: 147, grain: 0 });
  if (o.light) shape(ctx, ellipse(0, -34, 6, 6, 10), { fill: PAL.coral, line: 2, seed: 148, grain: 0 });
  ctx.restore();
}

// ---------------------------------------------------------------- Pip, the robot vacuum
// o: { view:'side'|'top', s, light(0..1), brush (spin angle), face(1 = eye light looks right), ang (top view heading) }
export function drawPip(ctx, x, y, o = {}) {
  const s = o.s ?? 1, view = o.view || 'side';
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const C = o.colors || {};
  const top = C.product || PAL.teal, topD = C.productD || PAL.tealD, trim = C.trim || PAL.white, lightC = C.light || PAL.coral;
  if (view === 'top') {
    ctx.rotate(o.ang ?? 0);
    const R = 120;
    // side brushes (asterisks) at the front corners, spinning
    [[-1, 1], [1, 1]].forEach(([sx], i) => {
      const bx = 82, by = sx * 70;
      for (let k = 0; k < 3; k++) { const a = (o.brush ?? 0) * sx + k * TAU / 3; ink(ctx, [[bx, by], [bx + Math.cos(a) * 44, by + Math.sin(a) * 44]], 3.2, { seed: 150 + k + i * 3, taper: true }); }
    });
    shape(ctx, ellipse(0, 0, R, R, 60), { fill: trim, line: 4.5, seed: 153, grain: 0.2 });
    shape(ctx, ellipse(-6, 0, R * 0.84, R * 0.84, 60), { fill: top, line: 3.5, seed: 154, grain: 0.3,
      shade: [{ pts: ellipse(-26, 16, R * 0.84, R * 0.84, 40), color: topD, alpha: 0.35 }] });
    // bumper arc at the front (+x)
    ink(ctx, ellipse(0, 0, R + 10, R + 10, 30, -1.1, 1.1), 6, { seed: 155, color: PAL.ink, taper: true });
    // chrome ring + button
    ink(ctx, ellipse(-10, 0, 44, 44, 40), 3, { closed: true, seed: 156, color: topD, breaks: 0.3 });
    shape(ctx, ellipse(-10, 0, 30, 30, 30), { fill: trim, line: 3.5, seed: 157, grain: 0.1 });
    ink(ctx, ellipse(-10, 0, 13, 13, 24, 0.7, TAU - 0.7), 3, { seed: 158 });
    ink(ctx, [[-10, 0], [6, 0]], 3, { seed: 159, taper: false });
    // eye light
    const L = o.light ?? 1;
    shape(ctx, ellipse(84, 0, 11, 11, 16), { fill: L > 0.5 ? lightC : PAL.inkSoft, line: 3, seed: 160, grain: 0 });
    ctx.restore(); return;
  }
  // side / three-quarter-from-above view; (0,0) = floor contact centre
  const R = 130, H = 56, ry = 40;
  ctx.save(); ctx.globalAlpha = 0.2; ctx.fillStyle = PAL.ink; ctx.beginPath(); ctx.ellipse(8, 4, R * 1.05, ry * 0.7, 0, 0, TAU); ctx.fill(); ctx.restore();
  // side brushes peeking out at the front bottom
  [-1, 1].forEach((sx, i) => {
    const bx = sx * 78, by = 10;
    for (let k = 0; k < 3; k++) { const a = (o.brush ?? 0) * sx + k * TAU / 3; ink(ctx, [[bx, by], [bx + Math.cos(a) * 40, by + Math.sin(a) * 12]], 3, { seed: 170 + k + i * 3, taper: true }); }
  });
  const side = [[-R, -H], [R, -H], ...ellipse(0, 0, R, ry, 40, 0, Math.PI)];
  shape(ctx, side, { fill: trim, line: 4.5, seed: 175, grain: 0.25,
    shade: [{ pts: [[R * 0.45, -H - 10], [R + 12, -H - 10], [R + 12, 50], [R * 0.45, 50]], color: PAL.paperD, alpha: 0.9 }] });
  // chrome stripe
  ink(ctx, ellipse(0, -H * 0.42, R, ry, 40, 0.05, Math.PI - 0.05), 7, { color: PAL.chromeD, seed: 176, taper: false, wob: 0.1 });
  // top disc
  shape(ctx, ellipse(0, -H, R, ry, 60), { fill: top, line: 4.5, seed: 177, grain: 0.3,
    shade: [{ pts: ellipse(22, -H + 10, R, ry, 40), color: topD, alpha: 0.4 }] });
  ink(ctx, ellipse(-6, -H - 2, R * 0.6, ry * 0.6, 40), 3, { closed: true, color: topD, seed: 178, breaks: 0.35 });
  // start button (pressable: o.press 0..1 sinks it)
  const pr = o.press ?? 0;
  shape(ctx, ellipse(-6, -H - 4 + pr * 5, 34, 13 - pr * 3, 30), { fill: o.btn || trim, line: 3.5, seed: 179, grain: 0.1 });
  ink(ctx, ellipse(-6, -H - 4 + pr * 5, 11, 5, 24, -Math.PI / 2 + 0.7, Math.PI * 1.5 - 0.7), 2.6, { seed: 180 });
  ink(ctx, [[-6, -H - 12 + pr * 5], [-6, -H - 4 + pr * 5]], 2.6, { seed: 182, taper: false });
  // eye light on the front of the bumper
  const L = o.light ?? 1;
  shape(ctx, ellipse(34, -H * 0.62 + ry * 0.88, 11, 9, 16), { fill: L > 0.5 ? lightC : PAL.inkSoft, line: 3, seed: 181, grain: 0 });
  if (L > 0.5) shape(ctx, ellipse(31, -H * 0.62 + ry * 0.88 - 3, 3, 2.4, 8), { fill: PAL.white, line: 0, grain: 0, off: [0, 0] });
  ctx.restore();
}
