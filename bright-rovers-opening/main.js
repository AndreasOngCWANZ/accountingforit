// Bright Rovers Productions — opening ident, 80s Cel Anime. Silent, 17 s, 24 fps.
import { canvas, W, H, TAU, cel, poly, path, line, airbrush, rgba, mix, rng } from './cel.js';
import { makePost } from './post.js';
import { flare, lamp } from './fx.js';

const qs = new URLSearchParams(location.search);
const DUR = 17;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const ss = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const LX = 960, LY = 352;            // lamp
const IC = [960, 500], IR = 420;     // logo disc: centre, radius
const T = { lamp: .9, b1: 1.0, b2: 5.0, bEnd: 9.0, col0: 7.6, park: 9.0, fo0: 9.8, fo1: 11.0, lg0: 11.6, lg1: 13.2, prod: 13.7 };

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
function badge(c, ce, t) {
  const [cx, cy] = IC;
  c.save(); c.beginPath(); c.arc(cx, cy, IR, 0, TAU); c.clip();
  c.fillStyle = '#0c1440'; c.fillRect(cx - IR, cy - IR, IR * 2, IR * 2);
  const s2 = c.createLinearGradient(0, cy - IR, 0, cy + 60); s2.addColorStop(0, '#0a0f36'); s2.addColorStop(1, '#27206e'); c.fillStyle = s2; c.fillRect(cx - IR, cy - IR, IR * 2, IR + 60);
  // stars
  for (const [dx, dy, r] of [[-250, -250, 30], [-300, -90, 14], [250, 0, 14], [-120, -330, 10], [300, -200, 9]]) sparkle(c, cx + dx, cy + dy, r, '#f2b848');
  // beam to the upper right (cel wedge, two tones)
  const ox = cx, oy = cy - 171;
  for (const [spread, col] of [[74, '#d9962c'], [30, '#ffe8a0']]) { c.fillStyle = col; c.beginPath(); c.moveTo(ox, oy); c.lineTo(cx + 560, oy - 205 - spread); c.lineTo(cx + 560, oy - 205 + spread); c.closePath(); c.globalAlpha = col === '#d9962c' ? .85 : .95; c.fill(); c.globalAlpha = 1; }
  lighthouse(c, true, cx, cy + 100, .78);
  // lit lamp room
  c.fillStyle = '#fff0b8'; c.fillRect(cx - 28, cy - 195, 56, 49);
  // waves: white cel swoosh
  c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(cx - 400, cy + 128); c.quadraticCurveTo(cx - 190, cy + 68, cx - 20, cy + 118); c.quadraticCurveTo(cx - 190, cy + 104, cx - 400, cy + 128); c.fill();
  c.beginPath(); c.moveTo(cx + 400, cy + 118); c.quadraticCurveTo(cx + 190, cy + 58, cx + 20, cy + 110); c.quadraticCurveTo(cx + 190, cy + 98, cx + 400, cy + 118); c.fill();
  c.fillStyle = '#c9b6ff'; c.beginPath(); c.moveTo(cx - 330, cy + 140); c.quadraticCurveTo(cx - 150, cy + 100, cx - 10, cy + 134); c.quadraticCurveTo(cx - 150, cy + 124, cx - 330, cy + 140); c.fill();
  c.restore();
  // type inside the disc (clip again for safety)
  titleText(c, ce, 'BRIGHT', cx, cy + 222, 138, 900, 6, CHROME, 1, 0);
  titleText(c, ce, 'ROVERS', cx, cy + 322, 100, 800, 12, GOLD, 1, 0);
  line(c, [[cx - 190, cy + 372], [cx - 28, cy + 372]], '#e8b04a', 4); line(c, [[cx + 28, cy + 372], [cx + 190, cy + 372]], '#e8b04a', 4); sparkle(c, cx, cy + 372, 20, '#f2b848');
  ce.save(); ce.globalAlpha = .6; sparkle(ce, cx, cy + 372, 26, '#ffcf6a'); ce.restore();
  // lamp glow
  lamp(null, ce, cx, cy - 171, 30, '#ffc860', .9);
  // ring (iro-sen)
  c.strokeStyle = '#2a1a5a'; c.lineWidth = 6; c.beginPath(); c.arc(cx, cy, IR - 3, 0, TAU); c.stroke();
}

/* ---------------- render ---------------- */
function render(t) {
  for (const x of [g, e, fg, fe]) { x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; }
  t = Math.round(t * 24) / 24;
  g.fillStyle = '#000'; g.fillRect(0, 0, W, H); e.fillStyle = '#000'; e.fillRect(0, 0, W, H);
  fg.fillStyle = '#000'; fg.fillRect(0, 0, W, H); fe.fillStyle = '#000'; fe.fillRect(0, 0, W, H);

  const silS = srcFrame(SIL, null, t, false), colS = srcFrame(COL, COLE, t, true);
  const th1 = TAU * seg(t, T.b1, T.b1 + 4), th2 = TAU * seg(t, T.b2, T.b2 + 4);
  const sweeping1 = t >= T.b1 && t < T.b2, sweeping2 = t >= T.b2 && t < T.bEnd;
  const th = t < T.b2 ? th1 : th2;
  const haloOn = t >= T.b1 ? .85 : 0;
  if (sweeping1) reveal(fg, [[silS[0], fg]], th1, 85, 1, 1, haloOn);
  if (t >= T.b2) {
    const amb = .3 * ss(seg(t, T.b2 - .4, T.b2 + .4)) * (1 - ss(seg(t, T.col0, T.col0 + 1.4)));
    if (amb > 0) { fg.save(); fg.globalAlpha = amb; fg.drawImage(silS[0], 0, 0); fg.restore(); }
    if (sweeping2) reveal(fg, [[colS[0], fg], [colS[1], fe]], th2, 150, 1.3, 1, haloOn);
    const gcol = ss(seg(t, T.col0, T.park));
    if (gcol > 0) { fg.save(); fg.globalAlpha = gcol; fg.drawImage(colS[0], 0, 0); fg.restore(); fe.save(); fe.globalAlpha = gcol; fe.drawImage(colS[1], 0, 0); fe.restore(); }
    twinkle(fg, fe, t, gcol);
  }
  if (t >= T.park) { fg.drawImage(colS[0], 0, 0); fe.drawImage(colS[1], 0, 0); twinkle(fg, fe, t, 1); }
  lampOn(t);
  if (t >= T.b1) {
    const park = ss(seg(t, T.park, T.park + .8));
    const thB = t < T.park ? th : 0, tilt = 10 + (-300 - 10) * park;
    beamBody(t, thB, 1, tilt);
  }
  // blit with a slow push; fade the world to black, then fade the logo in
  const push = 1 + .04 * seg(t, 0, 11);
  const wa = 1 - ss(seg(t, T.fo0, T.fo1));
  if (wa > 0) for (const [c, src] of [[g, F], [e, FE]]) { c.save(); c.globalAlpha = wa; c.translate(960, 540); c.scale(push, push); c.translate(-960, -540); c.drawImage(src, 0, 0); c.restore(); }
  if (t >= T.lg0) {
    const la = ss(seg(t, T.lg0, T.lg1)), sc2 = 1.03 - .03 * la, LR = 440, k = LR / 580 * sc2;
    for (const [c, am] of [[g, 1], [e, .22]]) {
      c.save(); c.globalAlpha = la * am; c.translate(960, 490); c.scale(k, k);
      c.beginPath(); c.arc(0, 0, 580, 0, TAU); c.clip(); c.drawImage(LOGO, -627, -627); c.restore();
    }
  }
  // PRODUCTIONS: neon tube switched on, flickering
  if (t >= T.prod - .4) neon(g, e, 'PRODUCTIONS', 967, 1004, 66, 15, neonK(t - T.prod));
  // tape: power-on, tracking tear on the iris and the logo flash
  const track = t >= T.fo0 && t < T.fo0 + 5 / 24 ? .8 - .5 * ((t - T.fo0) * 24 / 5) : (t >= T.prod && t < T.prod + 3 / 24 ? .5 : 0);
  post.render(sc, gc, Math.round(t * 24), null, { power: clamp((t - .12) / .6), track });
}
const cacheC = {};
function srcFrame(base, emi, t, withFoam) {       // plate + animated foam
  const k = (withFoam ? 'c' : 's'); const a = cacheC[k + 'a'] ||= canvas(W, H), b = cacheC[k + 'b'] ||= canvas(W, H);
  a[1].globalCompositeOperation = 'source-over'; a[1].clearRect(0, 0, W, H); a[1].drawImage(base, 0, 0); if (withFoam) foam(a[1], t);
  if (emi) { b[1].clearRect(0, 0, W, H); b[1].drawImage(emi, 0, 0); }
  return [a[0], b[0]];
}

window.render = render; window.DUR = DUR; window.POST = post;
render(parseFloat(qs.get('t') ?? '15'));
window.READY = true;
