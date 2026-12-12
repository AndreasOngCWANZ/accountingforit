// Bright Rovers Productions — closing ident (subscribe call), 80s Cel Anime. Narrated, 16 s, 24 fps.
import { canvas, W, H, TAU, cel, poly, path, line, airbrush, rgba, mix, rng } from './cel.js';
import { makePost } from './post.js';
import { flare, lamp } from './fx.js';

const qs = new URLSearchParams(location.search);
const DUR = 16;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const ss = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const LX = 960, LY = 352;            // lamp
const IC = [960, 500], IR = 420;     // logo disc: centre, radius
const T = { lamp: -.5, fo0: 9.9, fo1: 10.7, lg0: 10.9, lg1: 12.2, prod: 12.6 };
const VO = JSON.parse(await (await fetch('timeline.json')).text());
const CK = { sub: 3.45, bell: 4.2, like: 5.1, out: 8.4 };
const SUB = [690, 880], BELL = [1010, 880], LIKE = [1290, 880];

const [sc, g] = canvas(W, H), [gc, e] = canvas(W, H);
const [F, fg] = canvas(W, H), [FE, fe] = canvas(W, H);       // composed world (scene + glow)
const [M, mg] = canvas(W, H), [TM, tm] = canvas(W, H), [TC, tcx] = canvas(W, H);
const post = makePost(document.getElementById('gl'));
const LOGO = new Image(); LOGO.src = 'logo2.webp'; await LOGO.decode();
await document.fonts.load('italic 900 100px Kanit'); await document.fonts.load('italic 800 100px Kanit');

/* ---------------- the world, drawn once (colour + silhouette + emissive) ---------------- */
const SILC = '#0b0828';
function sparkle(c, x, y, r, col) {
  c.fillStyle = col;
  for (const v of [0, 1]) {
    c.beginPath();
    const [a, b] = v ? [[x - r, y], [x + r, y]] : [[x, y - r], [x, y + r]];
    const k = r * .17;
    if (v) { c.moveTo(a[0], a[1]); c.quadraticCurveTo(x, y - k, b[0], b[1]); c.quadraticCurveTo(x, y + k, a[0], a[1]); }
    else { c.moveTo(a[0], a[1]); c.quadraticCurveTo(x + k, y, b[0], b[1]); c.quadraticCurveTo(x - k, y, a[0], a[1]); }
    c.fill();
  }
}
const STARS = [[300, 200, 36], [1560, 170, 28], [430, 430, 17], [1650, 470, 22], [170, 570, 12], [1770, 330, 11], [700, 120, 13], [1250, 90, 15]];

function lighthouse(c, col, ox = 960, oy = 700, sc_ = 1) {
  // geometry designed with base centre (960,700); optional transform for the badge
  c.save(); c.translate(ox, oy); c.scale(sc_, sc_); c.translate(-960, -700);
  const L = '#3b2458', C = (pts, o) => col ? cel(c, poly(pts), o) : (c.fillStyle = SILC, c.fill(poly(pts)));
  // tower
  C([[880, 700], [1040, 700], [1008, 420], [912, 420]], { f: '#f2e7d3', s: '#a58bb4', so: [-34, 0], h: '#fff9ea', ho: [24, 0], l: L, lw: 4 });
  if (col) {
    const xl = y => 880 + (700 - y) * .1143, xr = y => 1920 - xl(y);
    for (const [y0, y1] of [[540, 580], [600, 620]]) cel(c, poly([[xl(y1), y1], [xr(y1), y1], [xr(y0), y0], [xl(y0), y0]]), { f: '#2d2a7a', s: '#1a1550', so: [-34, 0], l: L, lw: 3 });
    cel(c, poly([[948, 468], [972, 468], [972, 506], [948, 506]]), { f: '#251b52', l: L, lw: 3 });
    cel(c, path([[936, 700], [936, 668], [960, 644], [984, 668], [984, 700]]), { f: '#2a1a4a', s: '#150c30', so: [-16, 0], l: L, lw: 3 });
  }
  // gallery + rail
  C([[884, 408], [1036, 408], [1028, 424], [892, 424]], { f: '#e8b04a', s: '#b5762a', so: [-20, 0], l: L, lw: 3 });
  if (col) { line(c, [[896, 384], [1024, 384]], L, 3); for (let x = 896; x <= 1024; x += 16) line(c, [[x, 384], [x, 408]], L, 3); }
  else { c.fillStyle = SILC; c.fillRect(894, 382, 132, 6); for (let x = 896; x <= 1024; x += 16) c.fillRect(x - 1.5, 384, 3, 24); }
  // lantern room (glass is lit per frame)
  C([[924, 322], [996, 322], [996, 384], [924, 384]], { f: '#3a2a6a', l: L, lw: 3 });
  // roof + cupola + spire
  C([[904, 322], [1016, 322], [992, 268], [928, 268]], { f: '#d9cfe0', s: '#8c78a8', so: [-30, 0], h: '#ffffff', ho: [18, 0], l: L, lw: 4 });
  c.fillStyle = col ? '#e8b04a' : SILC; c.beginPath(); c.arc(960, 258, 11, 0, TAU); c.fill();
  if (col) { c.strokeStyle = L; c.lineWidth = 3; c.stroke(); line(c, [[960, 247], [960, 214]], '#e8b04a', 4); } else { c.fillRect(958, 214, 4, 40); }
  c.restore();
}
function world(mode) {
  const col = mode === 'col';
  const [pc, c] = canvas(W, H), [pe, ce] = canvas(W, H);
  const sky = c.createLinearGradient(0, 0, 0, 640);
  if (col) [[0, '#050724'], [.45, '#15125a'], [.75, '#4a2a86'], [.92, '#c0488e'], [1, '#ff9a7a']].forEach(([o, k]) => sky.addColorStop(o, k));
  else [[0, '#2a1d5c'], [.6, '#6a4690'], [1, '#c98ac0']].forEach(([o, k]) => sky.addColorStop(o, k));
  c.fillStyle = sky; c.fillRect(0, 0, W, 640);
  if (col) {
    const R = rng(7);
    for (let i = 0; i < 9; i++) { const x = R() * W, y = 430 + R() * 170; airbrush(c, x, y, 380 + R() * 380, 22 + R() * 26, i % 2 ? '#7a3a9a' : '#d85a9a', .35, .9); airbrush(c, x, y + 24, 300, 10, '#ffb080', .3, .9); }
    for (let i = 0; i < 90; i++) { const x = R() * W, y = R() * 400; c.fillStyle = rgba('#ffe9b0', .35 + R() * .5); c.fillRect(x, y, 2.5, 2.5); }
    for (const [x, y, r] of STARS) { sparkle(c, x, y, r, '#f2b848'); sparkle(ce, x, y, r * 1.3, rgba('#ffcf6a', .9)); }
  }
  // sea
  const sea = c.createLinearGradient(0, 620, 0, 840);
  if (col) [[0, '#2b2a90'], [.4, '#17177a'], [1, '#080c38']].forEach(([o, k]) => sea.addColorStop(o, k)); else [[0, '#3a2f84'], [1, '#1b1655']].forEach(([o, k]) => sea.addColorStop(o, k));
  c.fillStyle = sea; c.fillRect(0, 620, W, 240);
  if (col) {
    const R = rng(11);
    for (let i = 0; i < 26; i++) { const y = 636 + i * 8 + R() * 4, w = 60 + R() * 380, x = R() * W; c.fillStyle = rgba(i % 3 ? '#a98cff' : '#ff8ac0', .16 + R() * .14); c.fillRect(x, y, w, 2.5 + i * .08); }
    airbrush(c, 960, 700, 90, 70, '#ff7ab0', .4, 1); airbrush(ce, 960, 705, 120, 85, '#ffb070', .35, 1);
    c.fillStyle = '#ffd7a0'; c.fillRect(0, 618, W, 3);                       // bright horizon line
  }
  // rocks
  cel(c, path([[520, 800], [540, 770], [640, 726], [770, 704, 0], [1160, 704], [1290, 724], [1400, 764], [1430, 800]]), col ? { f: '#5a4a86', s: '#2d2352', so: [-46, 0], h: '#8f7ab8', ho: [20, -10], l: '#241a46', lw: 4 } : { f: SILC });
  // keeper house
  cel(c, poly([[760, 700], [880, 700], [880, 612], [760, 612]]), col ? { f: '#e6d8c4', s: '#9d86aa', so: [-28, 0], l: '#3b2458', lw: 4 } : { f: SILC });
  cel(c, poly([[742, 614], [898, 614], [862, 560], [778, 560]]), col ? { f: '#2d2a7a', s: '#1a1550', so: [-28, 0], h: '#5a54b0', ho: [14, 0], l: '#241a46', lw: 4 } : { f: SILC });
  if (col) { cel(c, poly([[790, 640], [828, 640], [828, 674], [790, 674]]), { f: '#ffd47a', l: '#3b2458', lw: 3 }); ce.fillStyle = rgba('#ffc060', .8); ce.fillRect(790, 640, 38, 34); airbrush(ce, 809, 657, 60, 50, '#ffb050', .3, 1); }
  lighthouse(c, col);
  // sand
  const sand = c.createLinearGradient(0, 800, 0, 1080);
  if (col) [[0, '#9a74a0'], [1, '#2e2050']].forEach(([o, k]) => sand.addColorStop(o, k)); else [[0, SILC], [1, SILC]].forEach(([o, k]) => sand.addColorStop(o, k));
  c.fillStyle = sand; c.beginPath(); c.moveTo(0, 1080); c.lineTo(0, 850); c.quadraticCurveTo(480, 800, 960, 818); c.quadraticCurveTo(1440, 836, 1920, 800); c.lineTo(1920, 1080); c.closePath(); c.fill();
  if (col) { c.save(); c.clip(); const R = rng(5); for (let i = 0; i < 40; i++) airbrush(c, R() * W, 880 + R() * 200, 120 + R() * 200, 14, '#ffb0a0', .08, 1); c.restore(); }
  return [pc, pe];
}
const [SIL] = world('sil'), [COL, COLE] = world('col');

/* ---------------- per-frame pieces ---------------- */
function foam(c, t) {
  const ph = Math.floor(t * 8) * .7;
  const edge = x => 818 + (x < 960 ? (1 - x / 960) * 22 : (x - 960) / 960 * -10) + Math.sin(x / 90) * 3;
  c.save(); c.lineCap = 'round';
  [[0, '#ffe9f4', 9, .95], [18, '#d9b8ff', 6, .6], [38, '#9d84e0', 4, .4]].forEach(([dy, col, lw, a], k) => {
    c.strokeStyle = rgba(col, a); c.lineWidth = lw; c.beginPath();
    for (let x = 0; x <= W; x += 16) { const y = edge(x) - 6 - dy * .35 + Math.sin(x / 120 + ph + k * 1.3) * (7 - k * 1.5) + Math.sin(ph * .5 + k) * 5; x ? c.lineTo(x, y) : c.moveTo(x, y); }
    c.stroke();
  });
  c.restore();
}
function wedge(c, th, dy, hv0, hwk) {
  const co = Math.cos(th), si = Math.sin(th), reach = 2250 * Math.abs(co), ex = LX + (co < 0 ? -1 : 1) * reach, ey = LY + dy, hv = hv0 + Math.abs(si) * 150, hw = Math.abs(si) * hwk;
  c.beginPath(); c.moveTo(LX, LY); c.lineTo(ex - hw, ey - hv); c.lineTo(ex + hw, ey - hv); c.lineTo(ex + hw, ey + hv); c.lineTo(ex - hw, ey + hv); c.closePath();
  return reach;
}
const theta = (t, a) => TAU * ss(seg(t, a, a + 4)) * 0 + TAU * seg(t, a, a + 4);
// reveal src canvases through the sweeping beam (with a trailing fade) + a soft halo round the tower
function reveal(c, srcs, th, trailDeg, strength, alpha, halo) {
  mg.setTransform(1, 0, 0, 1, 0, 0); mg.globalCompositeOperation = 'source-over'; mg.globalAlpha = 1; mg.clearRect(0, 0, W, H);
  const N = 48;
  for (let k = 0; k < N; k++) {
    mg.globalAlpha = strength * Math.pow(1 - k / N, 1.6) * .1;
    const gr = mg.createRadialGradient(LX, LY, 0, LX, LY, 2250); gr.addColorStop(0, '#fff'); gr.addColorStop(1, 'rgba(255,255,255,.55)');
    mg.fillStyle = gr; wedge(mg, th - k * (trailDeg * Math.PI / 180) / N, 345, 300, 500); mg.fill();
  }
  mg.globalAlpha = 1;
  if (halo > 0) { const hg = mg.createRadialGradient(LX, 520, 0, LX, 520, 480); hg.addColorStop(0, rgba('#ffffff', halo)); hg.addColorStop(.6, rgba('#ffffff', halo * .7)); hg.addColorStop(1, 'rgba(255,255,255,0)'); mg.fillStyle = hg; mg.fillRect(0, 0, W, H); }
  for (const [src, dst] of srcs) {
    tm.setTransform(1, 0, 0, 1, 0, 0); tm.globalCompositeOperation = 'source-over'; tm.clearRect(0, 0, W, H); tm.drawImage(src, 0, 0);
    tm.globalCompositeOperation = 'destination-in'; tm.filter = 'blur(28px)'; tm.drawImage(M, 0, 0); tm.filter = 'none';
    dst.save(); dst.globalAlpha = alpha; dst.drawImage(TM, 0, 0); dst.restore();
  }
}
function beamBody(t, th, a, tilt) {
  const co = Math.cos(th), reach = Math.max(500, 2250 * Math.abs(co)), si = Math.abs(Math.sin(th));
  for (const [c, k] of [[fg, 1], [fe, .9]]) {
    c.save(); c.globalCompositeOperation = 'lighter';
    for (const [hv, col, al] of [[150, '#e8b04a', .30], [62, '#fff1c0', .75]]) {
      const gr = c.createRadialGradient(LX, LY, 0, LX, LY, reach); gr.addColorStop(0, rgba(col, al * a * k)); gr.addColorStop(.7, rgba(col, al * a * k * .55)); gr.addColorStop(1, rgba(col, al * a * k * .12));
      c.fillStyle = gr; wedge(c, th, tilt, hv, 0); c.fill();
    }
    c.restore();
  }
  if (si > .3 && a > 0) flare(fe, LX, LY, .75 * si * a, '#ffe3a0', { ghosts: true, ghostA: .55, streak: 700, rot: .3 });
}
function lampOn(t) {
  const a = ss(seg(t, T.lamp - .2, T.lamp + .3)); if (a <= 0) return;
  fg.save(); fg.globalAlpha = a; fg.fillStyle = '#fff0b8'; fg.fillRect(924, 322, 72, 62); fg.strokeStyle = '#3b2458'; fg.lineWidth = 3;
  for (const x of [942, 960, 978]) { fg.beginPath(); fg.moveTo(x, 322); fg.lineTo(x, 384); fg.stroke(); } fg.restore();
  fe.save(); fe.globalAlpha = a; fe.fillStyle = '#ffd36a'; fe.fillRect(924, 322, 72, 62); fe.restore();
  lamp(null, fe, LX, LY + 8, 34 * (.6 + .4 * a), '#ffc860', .8 * a);
  fe.save(); fe.globalAlpha = a; const hg = fe.createRadialGradient(LX, LY, 0, LX, LY, 150); hg.addColorStop(0, rgba('#ffe9a0', .3)); hg.addColorStop(1, rgba('#ffe9a0', 0)); fe.fillStyle = hg; fe.beginPath(); fe.arc(LX, LY, 150, 0, TAU); fe.fill(); fe.restore();
}
function twinkle(c, ce, t, alpha) {      // stars glint on threes (8 fps)
  const k = Math.floor(t * 8);
  STARS.forEach(([x, y, r], i) => { const p = ((k + i * 3) % 14) / 14; if (p < .22) { const s = Math.sin(p / .22 * Math.PI); sparkle(ce, x, y, r * 1.8 * s, rgba('#fff3c0', .9 * alpha)); sparkle(c, x, y, r * 1.2 * s, rgba('#fff8e0', alpha)); } });
}

/* ---------------- the badge (redrawn logo) ---------------- */
const CHROME = [[0, '#8fd6ff'], [.47, '#ffffff'], [.5, '#ffffff'], [.53, '#6a4ad8'], [.78, '#ff5fb0'], [1, '#ffd36a']];
const GOLD = [[0, '#fff3b8'], [.48, '#ffd45a'], [.52, '#e8921a'], [1, '#fff0a0']];
function titleText(c, ce, txt, x, y, size, weight, spacing, stops, alpha, sweepU) {
  tcx.setTransform(1, 0, 0, 1, 0, 0); tcx.globalCompositeOperation = 'source-over'; tcx.clearRect(0, 0, W, H);
  tcx.font = `italic ${weight} ${size}px Kanit`; tcx.textAlign = 'center'; tcx.textBaseline = 'middle'; tcx.letterSpacing = spacing + 'px';
  tcx.lineJoin = 'round';
  tcx.strokeStyle = '#1a0f3c'; tcx.lineWidth = size * .16; tcx.strokeText(txt, x, y);
  tcx.strokeStyle = '#ff5fc8'; tcx.lineWidth = size * .05; tcx.strokeText(txt, x, y);
  const gr = tcx.createLinearGradient(0, y - size * .42, 0, y + size * .42); stops.forEach(([o, k]) => gr.addColorStop(o, k));
  tcx.fillStyle = gr; tcx.fillText(txt, x, y);
  if (sweepU > 0 && sweepU < 1) { tcx.globalCompositeOperation = 'source-atop'; const bx = x - 700 + sweepU * 1400, sg = tcx.createLinearGradient(bx - 90, 0, bx + 90, 0); sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(.5, 'rgba(255,255,255,.95)'); sg.addColorStop(1, 'rgba(255,255,255,0)'); tcx.fillStyle = sg; tcx.fillRect(0, y - size, W, size * 2); tcx.globalCompositeOperation = 'source-over'; }
  c.save(); c.globalAlpha = alpha; c.drawImage(TC, 0, 0); c.restore();
  // backlit: the fill glows through the emissive layer
  ce.save(); ce.globalAlpha = alpha * .8; ce.drawImage(TC, 0, 0); ce.restore();
}
const FLK = [0,0,.9,0,0,0,.5,0,1,.25,0,.8,0,0,1,1,0,.6,1,0,1,1,1,.4,1,1,0,1,1,1];
function neonK(lt) {
  if (lt < 0) return 0;
  const f = Math.floor(lt * 24);
  if (f < FLK.length) return FLK[f];
  return [1, 1, 1, .93, 1, 1, 1, 1, .97, 1, 1, 1][f % 12];   // a faint mains buzz
}
function neon(c, ce, txt, x, y, size, spacing, k) {
  const setup = x_ => { x_.font = `italic 800 ${size}px Kanit`; x_.textAlign = 'center'; x_.textBaseline = 'middle'; x_.letterSpacing = spacing + 'px'; x_.lineJoin = 'round'; };
  c.save(); setup(c);
  c.globalAlpha = clamp((k === 0 ? 1 : 1)) ; c.strokeStyle = 'rgba(120,105,90,.55)'; c.lineWidth = 3; c.strokeText(txt, x, y);   // dead tube
  if (k > 0) {
    c.shadowColor = 'rgba(255,170,40,' + k + ')'; c.shadowBlur = 46 * k; c.fillStyle = 'rgba(255,190,70,' + .9 * k + ')'; c.fillText(txt, x, y); c.fillText(txt, x, y);
    c.shadowBlur = 0; c.fillStyle = 'rgba(255,248,225,' + k + ')'; c.fillText(txt, x, y);
  }
  c.restore();
  if (k > 0) { ce.save(); setup(ce); ce.shadowColor = 'rgba(255,170,40,' + k + ')'; ce.shadowBlur = 60 * k; ce.fillStyle = 'rgba(255,200,90,' + k + ')'; ce.fillText(txt, x, y); ce.restore(); }
}
/* ---------------- subscribe / bell / like buttons ---------------- */
const OUT = '#1a0f3c';
const pulse = (t, t0, d = .35) => { const u = (t - t0) / d; return u < 0 || u > 1 ? 0 : Math.sin(u * Math.PI); };
const popS = (t, t0) => { const u = clamp((t - t0) / .4); if (u <= 0) return 0; const c1 = 1.9, x = u - 1; return 1 + (c1 + 1) * x * x * x + c1 * x * x; };
function pill(c, cx, cy, w, h, fill, hi, sh) {
  const r = h / 2, rp = () => { c.beginPath(); c.roundRect(cx - w / 2, cy - h / 2, w, h, r); };
  rp(); c.fillStyle = fill; c.fill();
  c.save(); rp(); c.clip(); c.fillStyle = sh; c.fillRect(cx - w / 2, cy + h * .18, w, h); c.fillStyle = hi; c.beginPath(); c.roundRect(cx - w / 2 + 16, cy - h / 2 + 8, w - 32, h * .22, 14); c.fill(); c.restore();
  rp(); c.lineWidth = 6; c.strokeStyle = OUT; c.stroke();
}
function disc(c, cx, cy, r, fill, hi, sh) {
  c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.fillStyle = fill; c.fill();
  c.save(); c.clip(); c.fillStyle = sh; c.beginPath(); c.arc(cx + 14, cy + 20, r, 0, TAU); c.arc(cx, cy, r + 40, 0, TAU, true); c.fill();
  c.fillStyle = hi; c.beginPath(); c.ellipse(cx - r * .28, cy - r * .5, r * .42, r * .16, -.5, 0, TAU); c.fill(); c.restore();
  c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.lineWidth = 6; c.strokeStyle = OUT; c.stroke();
}
function burst(c, cx, cy, t, t0, col, n = 8, R0 = 70, R1 = 150) {
  const u = (t - t0) / .55; if (u < 0 || u > 1) return;
  c.save(); c.strokeStyle = rgba(col, 1 - u); c.lineWidth = 8 * (1 - u); c.beginPath(); c.arc(cx, cy, R0 + (R1 - R0) * ss(u) * .8, 0, TAU); c.stroke(); c.restore();
  for (let i = 0; i < n; i++) { const a = i / n * TAU + .3, d = R0 + 20 + (R1 - R0 + 30) * ss(u); sparkle(c, cx + Math.cos(a) * d, cy + Math.sin(a) * d, 16 * (1 - u) + 3, col); }
}
function bellGlyph(c, on, ang) {
  c.save(); c.translate(0, -30); c.rotate(ang); c.translate(0, 30);
  c.beginPath(); c.moveTo(-34, 22); c.quadraticCurveTo(-23, 12, -23, -6); c.bezierCurveTo(-23, -34, 23, -34, 23, -6); c.quadraticCurveTo(23, 12, 34, 22); c.closePath();
  c.fillStyle = on ? '#ffc83a' : '#d9d3f2'; c.fill(); c.lineWidth = 5; c.strokeStyle = OUT; c.lineJoin = 'round'; c.stroke();
  if (on) { c.fillStyle = '#fff2b0'; c.beginPath(); c.ellipse(-9, -10, 5, 11, .2, 0, TAU); c.fill(); }
  c.beginPath(); c.arc(0, 30, 8, 0, TAU); c.fillStyle = on ? '#e8921a' : '#b8b0e0'; c.fill(); c.stroke();
  c.beginPath(); c.arc(0, -31, 6, 0, TAU); c.fillStyle = on ? '#ffc83a' : '#d9d3f2'; c.fill(); c.stroke(); c.restore();
}
function thumbGlyph(c, on) {
  c.lineJoin = 'round'; c.lineWidth = 5; c.strokeStyle = OUT;
  c.beginPath(); c.roundRect(-38, -2, 18, 38, 4); c.fillStyle = on ? '#e8921a' : '#b8b0e0'; c.fill(); c.stroke();
  c.beginPath(); c.moveTo(-16, -2); c.lineTo(-4, -32); c.quadraticCurveTo(8, -38, 11, -24); c.lineTo(6, -8); c.lineTo(30, -8); c.quadraticCurveTo(40, -8, 38, 3); c.lineTo(32, 28); c.quadraticCurveTo(30, 36, 20, 36); c.lineTo(-16, 36); c.closePath();
  c.fillStyle = on ? '#ffc83a' : '#d9d3f2'; c.fill(); c.stroke();
  if (on) { c.fillStyle = '#fff2b0'; c.beginPath(); c.ellipse(-2, -18, 4, 10, .5, 0, TAU); c.fill(); }
}
function ui(c, ce, t) {
  const slide = ss(seg(t, CK.out, CK.out + .6)) * 260, vis = 1 - ss(seg(t, CK.out, CK.out + .5));
  if (vis <= 0) return;
  c.save(); c.globalAlpha = vis; c.translate(0, slide);
  // shadows on the sand
  for (const [x, w] of [[SUB[0], 380], [BELL[0], 130], [LIKE[0], 130]]) { c.fillStyle = 'rgba(10,6,40,.35)'; c.beginPath(); c.ellipse(x + 10, 880 + 82, w / 2 * .95, 14, 0, 0, TAU); c.fill(); }
  // SUBSCRIBE
  const sOn = t >= CK.sub + .08, sp = popS(t, 2.35), sb = 1 - .13 * pulse(t, CK.sub - .05, .3);
  if (sp > 0) {
    c.save(); c.translate(SUB[0], SUB[1]); c.scale(sp * sb, sp * sb);
    pill(c, 0, 0, 380, 112, sOn ? '#8c83d0' : '#ff2d55', sOn ? '#c5beef' : '#ff8aa3', sOn ? '#5d54a8' : '#b0102f');
    c.font = `italic 900 ${sOn ? 38 : 44}px Kanit`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.letterSpacing = '3px'; c.lineJoin = 'round';
    const lab = sOn ? 'SUBSCRIBED' : 'SUBSCRIBE'; c.strokeStyle = OUT; c.lineWidth = 8; c.strokeText(lab, sOn ? 12 : 0, 2); c.fillStyle = '#fff'; c.fillText(lab, sOn ? 12 : 0, 2);
    if (sOn) { c.strokeStyle = OUT; c.lineWidth = 12; c.beginPath(); c.moveTo(-170, 2); c.lineTo(-158, 16); c.lineTo(-136, -12); c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 5; c.stroke(); }
    c.restore();
    burst(c, SUB[0], SUB[1], t, CK.sub, '#ffe27a', 8, 150, 230);
  }
  // BELL
  const bOn = t >= CK.bell + .08, bp = popS(t, 2.55), bb = 1 - .14 * pulse(t, CK.bell - .05, .3), dt = Math.max(0, t - CK.bell - .05);
  if (bp > 0) {
    c.save(); c.translate(BELL[0], BELL[1]); c.scale(bp * bb, bp * bb);
    disc(c, 0, 0, 66, '#f1ecff', '#ffffff', '#b9b0e6');
    bellGlyph(c, bOn, bOn ? .55 * Math.sin(dt * 22) * Math.exp(-dt * 2.6) : 0);
    if (bOn && dt < 1.4) for (const s of [-1, 1]) for (const k of [0, 1]) { c.strokeStyle = rgba('#ffc83a', (1 - dt / 1.4) * (k ? .55 : 1)); c.lineWidth = 7; c.beginPath(); c.arc(0, -4, 84 + k * 22, s < 0 ? Math.PI * 1.1 : -Math.PI * .1 - .5, s < 0 ? Math.PI * 1.1 + .5 : -Math.PI * .1); c.stroke(); }
    c.restore();
    burst(c, BELL[0], BELL[1], t, CK.bell, '#ffe27a', 7, 80, 170);
  }
  // LIKE
  const lOn = t >= CK.like + .08, lp = popS(t, 2.75), lb = 1 - .14 * pulse(t, CK.like - .05, .3), jump = lOn ? -34 * Math.max(0, Math.sin(clamp((t - CK.like - .08) / .5) * Math.PI)) : 0;
  if (lp > 0) {
    c.save(); c.translate(LIKE[0], LIKE[1]); c.scale(lp * lb, lp * lb);
    disc(c, 0, 0, 66, '#f1ecff', '#ffffff', '#b9b0e6');
    c.save(); c.translate(0, jump); c.rotate(lOn ? -.12 * Math.sin(clamp((t - CK.like) / .5) * Math.PI) : 0); thumbGlyph(c, lOn); c.restore(); c.restore();
    burst(c, LIKE[0], LIKE[1], t, CK.like, '#ffe27a', 9, 80, 170);
  }
  c.restore();
  // glow of the lit buttons
  ce.save(); ce.globalAlpha = vis; ce.translate(0, slide);
  if (t >= CK.bell + .08) lamp(null, ce, BELL[0], BELL[1], 60, '#ffc860', .5 * (.7 + .3 * Math.sin(t * 10)));
  if (t >= CK.like + .08) lamp(null, ce, LIKE[0], LIKE[1], 60, '#ffc860', .5);
  if (t >= CK.sub + .08) lamp(null, ce, SUB[0], SUB[1], 90, '#a99cff', .25);
  ce.restore();
}
function cursor(c, ce, t) {
  const K = [[2.3, 1560, 1090], [3.3, SUB[0] + 40, SUB[1] + 18], [3.8, SUB[0] + 40, SUB[1] + 18], [4.1, BELL[0] + 14, BELL[1] + 14], [4.45, BELL[0] + 14, BELL[1] + 14], [4.95, LIKE[0] + 14, LIKE[1] + 14], [5.6, LIKE[0] + 14, LIKE[1] + 14], [6.3, 1700, 1130]];
  if (t < K[0][0] || t > K[K.length - 1][0]) return;
  const tt = Math.floor(t * 12) / 12; let x = K[0][1], y = K[0][2];
  for (let i = 1; i < K.length; i++) if (tt <= K[i][0]) { const u = ss(seg(tt, K[i - 1][0], K[i][0])); x = K[i - 1][1] + (K[i][1] - K[i - 1][1]) * u; y = K[i - 1][2] + (K[i][2] - K[i - 1][2]) * u; break; }
  const pr = Math.max(pulse(t, CK.sub - .06, .3), pulse(t, CK.bell - .06, .3), pulse(t, CK.like - .06, .3)), s = 1.5 * (1 - .14 * pr);
  const a = ss(seg(t, 2.3, 2.6)) * (1 - ss(seg(t, 5.9, 6.3)));
  c.save(); c.globalAlpha = a; c.translate(x, y); c.scale(s, s); c.rotate(-.08);
  const P = [[0, 0], [0, 40], [10, 31], [18, 48], [26, 44], [18, 28], [31, 28]];
  c.beginPath(); P.forEach(([px, py], i) => i ? c.lineTo(px + 4, py + 6) : c.moveTo(px + 4, py + 6)); c.closePath(); c.fillStyle = 'rgba(10,6,40,.35)'; c.fill();
  c.beginPath(); P.forEach(([px, py], i) => i ? c.lineTo(px, py) : c.moveTo(px, py)); c.closePath(); c.fillStyle = '#ffffff'; c.fill(); c.lineJoin = 'round'; c.lineWidth = 4.5; c.strokeStyle = OUT; c.stroke();
  c.fillStyle = '#d9d3f2'; c.beginPath(); c.moveTo(3, 12); c.lineTo(3, 36); c.lineTo(10, 29); c.closePath(); c.fill();
  c.restore();
}
function subtitle(c, t) {
  const p = VO.pieces.find(p => t >= p.t0 - .1 && t <= p.t1 + .35); if (!p) return;
  const txt = ({ c1: 'If you like the story, please subscribe,', c2: 'like,', c3: 'and share this video.', c4: 'See you on the next story.' })[p.id];
  c.save(); c.font = 'italic 800 46px Kanit'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.letterSpacing = '1px';
  c.globalAlpha = ss(seg(t, p.t0 - .1, p.t0 + .1)) * (1 - ss(seg(t, p.t1 + .1, p.t1 + .35)));
  const y = p.id === 'c4' ? 960 : 1015; c.strokeStyle = '#120a30'; c.lineWidth = 12; c.strokeText(txt, 960, y); c.fillStyle = '#fff'; c.fillText(txt, 960, y); c.restore();
}

/* ---------------- render ---------------- */
function render(t) {
  for (const x of [g, e, fg, fe]) { x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; }
  t = Math.round(t * 24) / 24;
  for (const x of [g, e, fg, fe]) { x.fillStyle = '#000'; x.fillRect(0, 0, W, H); }
  const colS = srcFrame(COL, COLE, t, true);
  fg.drawImage(colS[0], 0, 0); fe.drawImage(colS[1], 0, 0);
  twinkle(fg, fe, t, 1); lampOn(t);
  beamBody(t, 0, 1, -300 + 14 * Math.sin(t * 1.1));
  const push = 1 + .03 * seg(t, 0, 10), wa = ss(seg(t, .2, 1.8)) * (1 - ss(seg(t, T.fo0, T.fo1)));
  if (wa > 0) for (const [c, src] of [[g, F], [e, FE]]) { c.save(); c.globalAlpha = wa; c.translate(960, 540); c.scale(push, push); c.translate(-960, -540); c.drawImage(src, 0, 0); c.restore(); }
  if (t < T.fo0) { ui(g, e, t); cursor(g, e, t); }
  if (t >= T.lg0) {
    const la = ss(seg(t, T.lg0, T.lg1)), k = 440 / 580 * (1.03 - .03 * la);
    for (const [c, am] of [[g, 1], [e, .22]]) { c.save(); c.globalAlpha = la * am; c.translate(960, 490); c.scale(k, k); c.beginPath(); c.arc(0, 0, 580, 0, TAU); c.clip(); c.drawImage(LOGO, -627, -627); c.restore(); }
  }
  if (t >= T.prod - .4) neon(g, e, 'PRODUCTIONS', 967, 1004, 66, 15, neonK(t - T.prod));
  subtitle(g, t);
  const track = t >= T.fo0 && t < T.fo0 + 5 / 24 ? .8 - .5 * ((t - T.fo0) * 24 / 5) : (t >= T.prod && t < T.prod + 3 / 24 ? .5 : 0);
  post.render(sc, gc, Math.round(t * 24), null, { power: 1, track });
}
const cacheC = {};
function srcFrame(base, emi, t, withFoam) {
  const k = (withFoam ? 'c' : 's'); const a = cacheC[k + 'a'] ||= canvas(W, H), b = cacheC[k + 'b'] ||= canvas(W, H);
  a[1].globalCompositeOperation = 'source-over'; a[1].clearRect(0, 0, W, H); a[1].drawImage(base, 0, 0); if (withFoam) foam(a[1], t);
  if (emi) { b[1].clearRect(0, 0, W, H); b[1].drawImage(emi, 0, 0); }
  return [a[0], b[0]];
}
window.render = render; window.DUR = DUR; window.POST = post;
render(parseFloat(qs.get('t') ?? '5'));
window.READY = true;
