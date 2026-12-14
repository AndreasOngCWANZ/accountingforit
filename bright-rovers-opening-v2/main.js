// Bright Rovers Productions: opening ident v2. Silent, 17 s, 24 fps, 1920x1080.
// Beat 1-2 Scratchboard (ink + cut lines), beat 3 Silkscreen Travel Poster (flat inks),
// beat 4-5 Art Deco (gold line on lacquer black). See TREATMENT.md.
const W = 1920, H = 1080, DUR = 17, TAU = Math.PI * 2;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const ss = x => (x = clamp(x), x * x * (3 - 2 * x));
const eio = x => (x = clamp(x), x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const eo = x => 1 - Math.pow(1 - clamp(x), 3);
const back = (x, s = 1.4) => (x = clamp(x) - 1, x * x * ((s + 1) * x + s) + 1);
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const mk = (w = W, h = H) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };

const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const LX = 1320, LY = 385, A0 = -0.35;            // lamp, beam park angle (upper right, as in the logo)
const T = { ign: 1.2, r1: 1.6, r1e: 5.6, r2: 6.0, r2e: 9.6, lan: 9.2, door: 12.0, doorE: 12.7,
  ring: 12.8, ringE: 13.5, burst: 13.4, logo: 13.75, logoE: 14.45, prod: 14.45, bulb0: 14.65, sheen: 15.9 };
const rel = (x, y) => (((Math.atan2(y - LY, x - LX) - A0) % TAU) + TAU) % TAU;

/* ---------------- shared geometry (one world, two media) ---------------- */
const HOR = 600;
const SHORE = [[0, 762], [250, 748], [500, 736], [760, 724], [960, 712], [1120, 696], [1220, 688]];
const lerpPts = (P, x) => { for (let i = 1; i < P.length; i++) if (x <= P[i][0]) { const [a, b] = [P[i - 1], P[i]]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); } return P[P.length - 1][1]; };
const shoreY = x => lerpPts(SHORE, x);
const HILL = [[0, 532], [120, 492], [230, 470], [330, 488], [430, 498], [560, 452], [660, 478], [770, 520], [880, 570], [980, 600]];
const HEAD = [[1080, 700], [1150, 668], [1200, 652], [1260, 643], [1420, 641], [1520, 650], [1600, 662], [1660, 690], [1720, 742], [1800, 770], [1920, 782]];
const DUNE = [[0, 905], [140, 888], [280, 884], [420, 900], [560, 935], [680, 985], [790, 1040], [850, 1080]];
function smooth(p, pts) { p.moveTo(...pts[0]); for (let i = 1; i < pts.length - 1; i++) { const m = [(pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2]; p.quadraticCurveTo(pts[i][0], pts[i][1], m[0], m[1]); } p.lineTo(...pts[pts.length - 1]); }
const P = {};
P.hill = new Path2D(); smooth(P.hill, HILL); P.hill.lineTo(980, HOR + 2); P.hill.lineTo(0, HOR + 2); P.hill.closePath();
P.sea = new Path2D(); P.sea.rect(0, HOR, W, 300);
P.beach = new Path2D(); smooth(P.beach, SHORE); P.beach.lineTo(1300, 720); P.beach.lineTo(1300, H); P.beach.lineTo(0, H); P.beach.closePath();
P.head = new Path2D(); smooth(P.head, HEAD); P.head.lineTo(W, H); P.head.lineTo(1290, H); P.head.lineTo(1200, 930); P.head.lineTo(1150, 820); P.head.lineTo(1100, 740); P.head.closePath();
P.dune = new Path2D(); smooth(P.dune, DUNE); P.dune.lineTo(0, H); P.dune.closePath();
// lighthouse: base centre (1320, 645)
const TW = { y0: 645, y1: 422, b0: 44, b1: 29 };
const twX = (y, side) => LX + side * (TW.b0 + (TW.b1 - TW.b0) * (TW.y0 - y) / (TW.y0 - TW.y1));
P.tower = new Path2D(); P.tower.moveTo(twX(645, -1), 645); P.tower.lineTo(twX(422, -1), 422); P.tower.lineTo(twX(422, 1), 422); P.tower.lineTo(twX(645, 1), 645); P.tower.closePath();
P.gallery = new Path2D(); P.gallery.rect(LX - 42, 406, 84, 16);
P.room = new Path2D(); P.room.rect(LX - 25, 364, 50, 42);
P.cap = new Path2D(); P.cap.moveTo(LX - 34, 366); P.cap.lineTo(LX, 334); P.cap.lineTo(LX + 34, 366); P.cap.closePath();
P.house = new Path2D(); P.house.rect(1206, 600, 76, 48);
P.roof = new Path2D(); P.roof.moveTo(1196, 602); P.roof.lineTo(1232, 572); P.roof.lineTo(1288, 572); P.roof.lineTo(1290, 602); P.roof.closePath();
const [, TST] = mk(8, 8);
const inP = (p, x, y) => TST.isPointInPath(p, x, y);
const inLand = (x, y) => inP(P.hill, x, y) || inP(P.head, x, y) || inP(P.tower, x, y) || inP(P.room, x, y) || inP(P.cap, x, y) || inP(P.gallery, x, y) || inP(P.house, x, y) || inP(P.roof, x, y) || x > LX - 2 && x < LX + 2 && y > 318 && y < 336;

/* ---------------- beat 1-2: scratchboard strokes ---------------- */
const INK = '#0b0a09', CUT = '#efe6d2', LAMPY = '#f5c451';
const S = [];   // {pts, w, c, tr}
const R1 = 4.0; // seconds per first turn
const R = rng(7);
function addLine(pts, w, c = CUT, tr) {
  if (pts.length < 2) return;
  const m = pts[pts.length >> 1];
  S.push({ pts, w, c, tr: tr ?? (T.r1 + rel(m[0], m[1]) / TAU * R1 + R() * .12) });
}
// sky: horizontal cuts, wider toward the horizon and around the lamp (light is the width of the cut)
for (let y = 10; y < HOR - 1; y += 6) {
  let x = -R() * 80;
  while (x < W) {
    const len = 70 + R() * 170, pts = [];
    for (let xx = x; xx < x + len && xx < W; xx += 8) {
      const yy = y + Math.sin(xx * .004 + y * .05) * 1.2;
      if (inLand(xx, yy + 2) || inLand(xx, yy - 2)) { if (pts.length) { mkSky(pts.slice(), y); } pts.length = 0; continue; }
      pts.push([xx, yy]);
    }
    mkSky(pts.slice(), y);
    x += len + R() * 7;
  }
}
function mkSky(pts, y) {
  if (pts.length < 2) return;
  const m = pts[pts.length >> 1], d = Math.hypot(m[0] - LX, m[1] - LY);
  let w = .3 + 2.6 * Math.pow(y / HOR, 1.7);
  w *= 1 + 1.3 * Math.exp(-d * d / (2 * 230 * 230));
  addLine(pts, Math.min(4.6, w));
}
// stars: small cut crosses
for (let i = 0; i < 46; i++) {
  const x = R() * W, y = 30 + R() * 330; if (inLand(x, y)) continue;
  const r = 3 + R() * (i < 8 ? 9 : 4);
  const tr = T.r1 + rel(x, y) / TAU * R1;
  S.push({ star: [x, y, r], tr });
}
// sea: ripple dashes, dense at the horizon
for (let y = HOR + 4; y < 790; y += 5) {
  const k = (y - HOR) / 160;
  for (let x = -20; x < W;) {
    const len = 8 + R() * (40 - 20 * k), sy = shoreY(x + len / 2);
    if (y < sy - 3 && !inLand(x, y) && !inLand(x + len, y) && R() < .8 - .45 * clamp(k)) addLine([[x, y], [x + len, y + (R() - .5)]], .6 + R() * (1.6 - k));
    x += len + 10 + R() * 50 * (.4 + k);
  }
}
// hills: ink silhouette, a cut rim and a few fall-line cuts
for (let i = 0; i < HILL.length - 1; i++) {
  const [a, b] = [HILL[i], HILL[i + 1]], pts = [];
  for (let s = 0; s <= 1.001; s += .1) pts.push([a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s + 2]);
  addLine(pts, 1.4);
}
for (let i = 0; i < 160; i++) {
  const x = R() * 960, y = 460 + R() * 140; if (!inP(P.hill, x, y) || !inP(P.hill, x, y - 10)) continue;
  const L = 8 + R() * 22; addLine([[x, y], [x + L * .35, y + L]], .7);
}
// headland: rim, cliff hatching, grass ticks
for (let i = 0; i < HEAD.length - 1; i++) {
  const [a, b] = [HEAD[i], HEAD[i + 1]], pts = [];
  for (let s = 0; s <= 1.001; s += .1) pts.push([a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s + 2]);
  addLine(pts, 1.8);
}
for (let i = 0; i < 420; i++) {
  const x = 1100 + R() * 820, y = 640 + R() * 440;
  if (!inP(P.head, x, y) || inP(P.house, x, y) || inP(P.tower, x, y)) continue;
  const cliff = x > 1600 ? 1 : .35; if (R() > cliff) continue;
  const L = 10 + R() * 30; addLine([[x, y], [x - L * .5, y + L]], .6 + R() * .9);
}
// tower: vertical cuts, lit left; two ink bands and a door stay uncut
for (let x = LX - 44; x <= LX + 44; x += 3.4) {
  const side = (x - LX) / 44, w = 2.1 - 1.4 * clamp((side + 1) / 2);
  let pts = [];
  for (let y = 646; y >= 422; y -= 6) {
    const band = (y > 478 && y < 504) || (y > 556 && y < 582) || (Math.abs(x - LX) < 11 && y > 612);
    if (!inP(P.tower, x, y) || band) { if (pts.length > 1) addLine(pts, w, CUT, T.ign + .15 + (646 - pts[0][1]) / 900); pts = []; continue; }
    pts.push([x, y]);
  }
  if (pts.length > 1) addLine(pts, w, CUT, T.ign + .15 + (646 - pts[0][1]) / 900);
}
for (let y = 408; y <= 420; y += 4) addLine([[LX - 42, y], [LX + 42, y]], 1.3, CUT, T.ign + .1);
addLine([[LX - 34, 366], [LX, 334], [LX + 34, 366]], 1.6, CUT, T.ign + .12);
addLine([[LX, 334], [LX, 318]], 1.4, CUT, T.ign + .14);
for (let x = 1209; x < 1280; x += 3.6) { const lit = x < 1250; addLine([[x, 646], [x, 604]].filter(() => true), lit ? 1.5 : .6, CUT, T.r1 + rel(x, 620) / TAU * R1); }
addLine([[1196, 602], [1232, 572], [1288, 572]], 1.4);
// beach: wavy cuts parallel to the shore, opening up toward the viewer
addLine(Array.from({ length: 40 }, (_, i) => [i * 31, shoreY(i * 31) + 1]), 2.6);
for (let o = 6, k = 0; o < 380; o += 5 + o * .035, k++) {
  for (let x = -R() * 100; x < 1280;) {
    const len = 60 + R() * 150, pts = [];
    for (let xx = x; xx < x + len; xx += 10) {
      const yy = shoreY(xx) + o + Math.sin(xx * .012 + k) * 2.5;
      if (yy > H || inP(P.dune, xx, yy) || inP(P.head, xx, yy) || xx > 1280) break;
      pts.push([xx, yy]);
    }
    addLine(pts, .6 + R() * 1.2 * (1 - o / 500));
    x += len + 6 + R() * 26;
  }
}
// foreground dune: ink with a cut rim and grass blades
addLine(DUNE.map(([x, y]) => [x, y + 2]), 2);
for (let i = 0; i < 70; i++) {
  const x = R() * 780, y0 = lerpPts(DUNE, x) + 4, L = 30 + R() * 80, lean = (R() - .3) * .8;
  const pts = []; for (let s = 0; s <= 1.001; s += .2) pts.push([x + lean * L * s * s, y0 - L * s]);
  addLine(pts, 1 + R() * 1.4);
}
S.sort((a, b) => a.tr - b.tr);

function drawStroke(g, s, f) {
  if (s.star) {
    const [x, y, r] = s.star, k = r * f;
    g.fillStyle = CUT; g.fillRect(x - k, y - .6, 2 * k, 1.2); g.fillRect(x - .6, y - k, 1.2, 2 * k);
    return;
  }
  const p = s.pts; g.strokeStyle = s.c; g.lineWidth = s.w; g.beginPath(); g.moveTo(p[0][0], p[0][1]);
  if (f >= 1) { for (let i = 1; i < p.length; i++) g.lineTo(p[i][0], p[i][1]); g.stroke(); return; }
  const n = (p.length - 1) * f, i0 = Math.floor(n);
  for (let i = 1; i <= i0; i++) g.lineTo(p[i][0], p[i][1]);
  if (i0 < p.length - 1) { const u = n - i0, a = p[i0], b = p[i0 + 1]; g.lineTo(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u); }
  g.stroke();
}
const [BOARD, bg] = mk();
{ bg.fillStyle = INK; bg.fillRect(0, 0, W, H); const r = rng(3);
  for (let i = 0; i < 9000; i++) { bg.fillStyle = `rgba(255,240,220,${.012 + r() * .02})`; bg.fillRect(r() * W, r() * H, 1 + r() * 3, 1); } }
let SCR = null;
function scratch(g, t) {
  if (t >= T.r1e + .4 && SCR) { g.drawImage(SCR, 0, 0); return; }
  g.drawImage(BOARD, 0, 0); g.lineCap = 'round'; g.lineJoin = 'round';
  for (const s of S) { if (s.tr > t) break; drawStroke(g, s, seg(t, s.tr, s.tr + .28)); }
}
function buildScr() { const [c, g] = mk(); scratch(g, 99); SCR = c; }

function lampScratch(g, t) {
  const k = seg(t, T.ign, T.ign + .35); if (k <= 0) return;
  g.fillStyle = LAMPY; g.beginPath(); g.arc(LX, LY, 2 + 8 * eo(k), 0, TAU); g.fill();
  g.strokeStyle = LAMPY; g.lineWidth = 1.4;
  for (const [r, d] of [[17, .1], [25, .2], [34, .3]]) { const q = seg(t, T.ign + d, T.ign + d + .3); if (q > 0) { g.beginPath(); g.arc(LX, LY, r, -Math.PI / 2, -Math.PI / 2 + TAU * eo(q)); g.stroke(); } }
}
function beamScratch(g, ang, len) {
  // the beam as fine radial cuts, widest at its axis
  g.lineCap = 'butt';
  for (let i = -16; i <= 16; i++) {
    const u = i / 16, a = ang + u * .075;
    g.strokeStyle = Math.abs(u) < .2 ? '#fbf3df' : CUT; g.lineWidth = .5 + 2.6 * (1 - Math.abs(u)) * (1 - Math.abs(u));
    g.beginPath(); g.moveTo(LX + Math.cos(a) * 14, LY + Math.sin(a) * 14); g.lineTo(LX + Math.cos(a) * len, LY + Math.sin(a) * len); g.stroke();
  }
}

/* ---------------- beat 3: silkscreen poster ---------------- */
const K = { paper: '#f3e9d2', sky1: '#f6cd98', sky2: '#ee9a73', far: '#9a7fa8', mid: '#3e7079', near: '#1e3b3f', acc: '#f2b134' };
const REG = { sky2: [-2, 0], far: [2, -1], mid: [-1, 2], near: [1, 1], acc: [2, 2], sky1: [0, 0], paper: [0, 0] };
function pull(g, ink, path) {
  const [dx, dy] = REG[ink];
  g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = .22; g.translate(dx + 2, dy + 2); g.fillStyle = K[ink]; g.fill(path); g.restore();
  g.save(); g.translate(dx, dy); g.fillStyle = K[ink]; g.fill(path);
  g.clip(path); g.lineWidth = 2.5;
  g.translate(1.2, 1.2); g.strokeStyle = 'rgba(0,0,0,.16)'; g.stroke(path);
  g.translate(-2.4, -2.4); g.strokeStyle = 'rgba(255,255,255,.18)'; g.stroke(path);
  g.restore();
}
const rectP = (x, y, w, h) => { const p = new Path2D(); p.rect(x, y, w, h); return p; };
function stripes(y0, y1, n, thick0) { // stepped band: stripes thinning downward
  const p = new Path2D(); const step = (y1 - y0) / n;
  for (let i = 0; i < n; i++) { const th = thick0 * (1 - i / n); p.rect(0, y0 + i * step, W, Math.max(1.5, th)); }
  return p;
}
const [COL, cg] = mk();
{
  const g = cg;
  g.fillStyle = K.paper; g.fillRect(0, 0, W, H);
  // sky: stepped bands, light at the horizon
  pull(g, 'sky1', rectP(0, 0, W, HOR + 4));
  const s2 = rectP(0, 0, W, 330); s2.addPath(stripes(330, 470, 9, 14)); pull(g, 'sky2', s2);
  const f1 = rectP(0, 0, W, 150); f1.addPath(stripes(150, 260, 8, 12)); pull(g, 'far', f1);
  // hills (far), sea (mid) with paper glint bars knocked out
  pull(g, 'far', P.hill);
  const sea = rectP(0, HOR, W, 220);
  pull(g, 'mid', sea);
  const r = rng(11);
  g.fillStyle = K.paper;
  for (let i = 0; i < 70; i++) { const y = HOR + 6 + Math.pow(r(), 1.6) * 120, x = r() * 1200, w = 10 + r() * 50 * (1 - (y - HOR) / 160); if (y < shoreY(x) - 6) g.fillRect(x, y, w, 2 + r() * 2); }
  // beach: sky1 sand with a paper wash line at the shore
  pull(g, 'sky1', P.beach);
  const wash = new Path2D(); smooth(wash, SHORE.map(([x, y]) => [x, y + 3])); smooth(wash, SHORE.slice().reverse().map(([x, y]) => [x, y + 11]));
  g.fillStyle = K.paper; g.fill(wash);
  const wet = new Path2D(); smooth(wet, SHORE.map(([x, y]) => [x, y + 12])); smooth(wet, SHORE.slice().reverse().map(([x, y]) => [x, y + 30])); pull(g, 'sky2', wet);
  // headland: near body, mid lit facet
  pull(g, 'near', P.head);
  const facet = new Path2D(); smooth(facet, HEAD.slice(0, 8)); facet.lineTo(1640, 700); facet.lineTo(1500, 676); facet.lineTo(1300, 672); facet.lineTo(1150, 690); facet.closePath(); pull(g, 'mid', facet);
  // house and tower: paper body, far shade, near bands and cap, accent glass
  const wallShade = rectP(1258, 600, 24, 48); pull(g, 'far', wallShade);
  pull(g, 'near', P.roof);
  pull(g, 'acc', rectP(1222, 614, 16, 16));
  const shade = new Path2D(); shade.moveTo(LX + 12, 645); shade.lineTo(LX + 8, 422); shade.lineTo(twX(422, 1), 422); shade.lineTo(twX(645, 1), 645); shade.closePath(); pull(g, 'far', shade);
  const bands = new Path2D(); for (const [a, b] of [[478, 504], [556, 582]]) { bands.moveTo(twX(b, -1), b); bands.lineTo(twX(a, -1), a); bands.lineTo(twX(a, 1), a); bands.lineTo(twX(b, 1), b); bands.closePath(); }
  bands.addPath(P.gallery); bands.addPath(P.cap); bands.addPath(rectP(LX - 1.5, 318, 3, 18));
  const door = new Path2D(); door.moveTo(LX - 10, 645); door.lineTo(LX - 10, 622); door.arc(LX, 622, 10, Math.PI, 0); door.lineTo(LX + 10, 645); door.closePath(); bands.addPath(door);
  pull(g, 'near', bands);
  pull(g, 'acc', P.room);
  pull(g, 'near', rectP(LX - 25, 364, 50, 5)); pull(g, 'near', rectP(LX - 2, 369, 4, 37));
  // foreground dune and grass
  const dune = new Path2D(P.dune);
  const rr = rng(5);
  for (let i = 0; i < 46; i++) { const x = rr() * 760, y0 = lerpPts(DUNE, x) + 6, L = 30 + rr() * 70, ln = (rr() - .3) * .7 * L; dune.moveTo(x - 4, y0); dune.quadraticCurveTo(x + ln * .4, y0 - L * .6, x + ln, y0 - L); dune.quadraticCurveTo(x + ln * .3, y0 - L * .5, x + 4, y0); dune.closePath(); }
  pull(g, 'near', dune);
  // paper: fibres, mottle, pinholes (seen on ink)
  const tex = rng(21);
  g.save(); g.globalCompositeOperation = 'multiply';
  for (let i = 0; i < 260; i++) { const x = tex() * W, y = tex() * H, rad = 40 + tex() * 140; const gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, 'rgba(120,90,60,.05)'); gr.addColorStop(1, 'rgba(120,90,60,0)'); g.fillStyle = gr; g.fillRect(x - rad, y - rad, 2 * rad, 2 * rad); }
  for (let i = 0; i < 5000; i++) { g.fillStyle = `rgba(90,70,50,${.04 + tex() * .05})`; g.fillRect(tex() * W, tex() * H, 2 + tex() * 6, .8); }
  g.restore();
  g.fillStyle = 'rgba(243,233,210,.7)'; for (let i = 0; i < 900; i++) { const x = tex() * W, y = tex() * H; g.fillRect(x, y, 1.3, 1.3); }
}
function beamPaper(g, ang) {
  g.fillStyle = K.paper; g.beginPath(); g.moveTo(LX + Math.cos(ang) * 20, LY + Math.sin(ang) * 20);
  g.lineTo(LX + Math.cos(ang - .07) * 2600, LY + Math.sin(ang - .07) * 2600); g.lineTo(LX + Math.cos(ang + .07) * 2600, LY + Math.sin(ang + .07) * 2600); g.closePath(); g.fill();
  g.fillStyle = K.acc; g.beginPath(); g.arc(LX, LY, 13, 0, TAU); g.fill();
  g.fillStyle = K.paper; g.beginPath(); g.arc(LX - 3, LY - 3, 4, 0, TAU); g.fill();
}

// people carrying the light: feet position, scale; lit one after another from the lighthouse out
const FOLK = [[1120, 712, .8], [990, 730, .9], [850, 752, 1.0], [700, 780, 1.12], [550, 815, 1.25], [400, 858, 1.4], [250, 874, 1.55]];
const LIT = FOLK.map((_, i) => T.lan + .3 * i);
const BOATS = [[660, 642, .9], [330, 672, 1.15]];
const BLIT = [LIT[6] + .35, LIT[6] + .65];
const tw = t => Math.floor(t * 12) / 12;      // characters on twos
function lantern(g, x, y, s, lit, t, tl) {
  g.fillStyle = K.near; g.fillRect(x - 4 * s, y - 2 * s, 8 * s, 3 * s);
  g.fillStyle = lit ? K.acc : K.far; g.fillRect(x - 3.5 * s, y + 1 * s, 7 * s, 9 * s);
  g.fillStyle = K.near; g.fillRect(x - 4 * s, y + 10 * s, 8 * s, 2 * s);
  if (!lit) return;
  g.fillStyle = K.paper; g.fillRect(x - 1.5 * s, y + 3 * s, 2 * s, 4 * s);
  const pop = 1 + .5 * Math.exp(-(t - tl) / .12);   // a pop when it lights, no fades
  g.strokeStyle = K.acc; g.lineWidth = 2 * s;
  g.beginPath(); g.arc(x, y + 5.5 * s, 13 * s * pop, 0, TAU); g.stroke();
  g.lineWidth = 1.2 * s; g.beginPath(); g.arc(x, y + 5.5 * s, 19 * s * pop, 0, TAU); g.stroke();
}
function person(g, fx, fy, s, t, i) {
  const tt = tw(t), walk = tt > 7 ? (tt - 7) : 0;
  const x = fx - walk * 9 * s, ph = Math.floor(tt * 4 + i) % 2;
  g.fillStyle = K.near; g.strokeStyle = K.near; g.lineCap = 'round';
  g.lineWidth = 3.2 * s; g.beginPath();
  g.moveTo(x, fy - 22 * s); g.lineTo(x - (ph ? 6 : 3) * s, fy); g.moveTo(x, fy - 22 * s); g.lineTo(x + (ph ? 3 : 6) * s, fy); g.stroke();
  g.beginPath(); g.moveTo(x - 5 * s, fy - 46 * s); g.lineTo(x + 5 * s, fy - 46 * s); g.lineTo(x + 8 * s, fy - 20 * s); g.lineTo(x - 8 * s, fy - 20 * s); g.closePath(); g.fill();
  g.beginPath(); g.arc(x, fy - 52 * s, 5.5 * s, 0, TAU); g.fill();
  // arm and pole, lantern held out ahead (walking left, away from the lighthouse)
  g.lineWidth = 2.4 * s; g.beginPath(); g.moveTo(x - 2 * s, fy - 42 * s); g.lineTo(x - 12 * s, fy - 34 * s); g.lineTo(x - 26 * s, fy - 50 * s); g.stroke();
  g.lineWidth = 1.2 * s; g.beginPath(); g.moveTo(x - 26 * s, fy - 50 * s); g.lineTo(x - 26 * s, fy - 44 * s); g.stroke();
  return [x - 26 * s, fy - 44 * s];
}
function boat(g, bx, by, s, t) {
  const x = bx - Math.max(0, tw(t) - 7) * 7 * s, y = by;
  g.fillStyle = K.near; g.beginPath(); g.moveTo(x - 30 * s, y - 8 * s); g.lineTo(x + 30 * s, y - 8 * s); g.lineTo(x + 22 * s, y); g.lineTo(x - 24 * s, y); g.closePath(); g.fill();
  g.fillRect(x - 1.2 * s, y - 60 * s, 2.4 * s, 52 * s);
  g.fillStyle = K.paper; g.beginPath(); g.moveTo(x + 3 * s, y - 58 * s); g.lineTo(x + 28 * s, y - 12 * s); g.lineTo(x + 3 * s, y - 12 * s); g.closePath(); g.fill();
  g.fillStyle = K.far; g.beginPath(); g.moveTo(x - 3 * s, y - 50 * s); g.lineTo(x - 20 * s, y - 12 * s); g.lineTo(x - 3 * s, y - 12 * s); g.closePath(); g.fill();
  return [x, y - 72 * s];
}
function folk(g, t) {
  const L = FOLK.map(([x, y, s], i) => person(g, x, y, s, t, i));
  FOLK.forEach(([, , s], i) => lantern(g, L[i][0], L[i][1], s, t >= LIT[i], t, LIT[i]));
  const B = BOATS.map(([x, y, s]) => boat(g, x, y, s, t));
  BOATS.forEach(([, , s], i) => lantern(g, B[i][0], B[i][1], s, t >= BLIT[i], t, BLIT[i]));
  // the spark that carries the light from one to the next (lamp -> folk -> boats)
  const chain = [[LX, LY], ...L.map(([x, y], i) => [x, y + 5 * FOLK[i][2]])], times = [...LIT];
  B.forEach(([x, y], i) => { chain.push([x, y + 5 * BOATS[i][2]]); times.push(BLIT[i]); });
  const from = [0, 1, 2, 3, 4, 5, 6, 7, 7];
  times.forEach((tl, i) => {
    const d = i < 7 ? .26 : .3, q = seg(t, tl - d, tl); if (q <= 0 || q >= 1) return;
    const a = chain[from[i]], b = chain[i + 1], u = q;
    const x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u - Math.sin(u * Math.PI) * 50;
    g.fillStyle = K.acc; g.beginPath(); g.arc(x, y, 6, 0, TAU); g.fill();
    g.fillStyle = K.paper; g.beginPath(); g.arc(x - 1.5, y - 1.5, 2, 0, TAU); g.fill();
  });
}
function sectorClip(g, a0, a1, t) {
  const p = new Path2D(), r = rng(Math.floor(t * 12) + 1);
  p.moveTo(LX, LY);
  for (let d = 0; d < 2600; d += 40) { const j = (r() - .5) * 10; p.lineTo(LX + Math.cos(a0) * d - Math.sin(a0) * j, LY + Math.sin(a0) * d + Math.cos(a0) * j); }
  p.arc(LX, LY, 2600, a0, a1);
  for (let d = 2600; d > 0; d -= 30) { const j = (r() - .5) * 14; p.lineTo(LX + Math.cos(a1) * d - Math.sin(a1) * j, LY + Math.sin(a1) * d + Math.cos(a1) * j); }
  p.closePath(); g.clip(p);
}

/* ---------------- beat 4-5: art deco ---------------- */
const LOGO = new Image(); LOGO.src = 'logo.webp';
const LC = [960, 452], LR = 318;
function goldGrad(g, x0, y0, x1, y1) {
  const gr = g.createLinearGradient(x0, y0, x1, y1);
  [['#5e3f14', 0], ['#c99a45', .22], ['#f6e2a8', .42], ['#fff6d8', .5], ['#e8c477', .6], ['#a77a2e', .8], ['#5e3f14', 1]].forEach(([c, s]) => gr.addColorStop(s, c));
  return gr;
}
function sheenGrad(g, x0, x1, p) {
  const gr = g.createLinearGradient(x0, 0, x1, 0), c = clamp(p, 0, 1);
  gr.addColorStop(0, 'rgba(255,250,230,0)'); gr.addColorStop(Math.max(0, c - .06), 'rgba(255,250,230,0)');
  gr.addColorStop(c, 'rgba(255,250,230,.95)'); gr.addColorStop(Math.min(1, c + .06), 'rgba(255,250,230,0)'); gr.addColorStop(1, 'rgba(255,250,230,0)');
  return gr;
}
function gline(g, draw, w, glow = 0) {
  g.save(); g.lineCap = 'round';
  g.strokeStyle = 'rgba(20,12,4,.9)'; g.lineWidth = w + 1.6; g.translate(0, 1); draw(); g.stroke(); g.translate(0, -1);
  if (glow) { g.shadowColor = 'rgba(255,200,110,.8)'; g.shadowBlur = glow; }
  g.strokeStyle = goldGrad(g, 0, 0, W, H * .6); g.lineWidth = w; draw(); g.stroke();
  g.shadowBlur = 0; g.strokeStyle = 'rgba(255,248,225,.7)'; g.lineWidth = Math.max(.6, w * .22); g.translate(-.4, -.6); draw(); g.stroke();
  g.restore();
}
function sparkle(g, x, y, r, col) {
  g.fillStyle = col; g.beginPath();
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 - Math.PI / 2, rr = i % 2 ? r * .16 : r; i ? g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) : g.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  g.closePath(); g.fill();
}
function lacquer(g) {
  const gr = g.createRadialGradient(LC[0], LC[1], 60, LC[0], LC[1] + 100, 1250);
  gr.addColorStop(0, '#24190e'); gr.addColorStop(.5, '#120d08'); gr.addColorStop(1, '#070504');
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
}
function doors(g, t, fill = true) {
  const p = seg(t, T.door, T.doorE), k = back(p, .9), ww = 960 * k;
  if (p <= 0 || t > T.ring + .5) return;
  for (const side of [-1, 1]) {
    g.save();
    const x0 = side < 0 ? 0 : W - ww; g.beginPath(); g.rect(x0, 0, ww, H); g.clip();
    g.translate(side < 0 ? ww - 960 : W - ww, 0);
    const gr = g.createLinearGradient(0, 0, 960, 0);
    gr.addColorStop(0, side < 0 ? '#0b0806' : '#1b130b'); gr.addColorStop(1, side < 0 ? '#1b130b' : '#0b0806');
    if (fill) { g.fillStyle = gr; g.fillRect(-400, 0, 1760, H); }
    const a = 1 - seg(t, T.doorE + .1, T.ring + .4);
    if (a > 0) {
      g.globalAlpha = a;
      const sx = side < 0 ? 960 : 0, dir = side < 0 ? -1 : 1;
      gline(g, () => { g.beginPath(); g.rect(dir < 0 ? 40 : 40, 40, 880, H - 80); }, 2);
      gline(g, () => { g.beginPath(); for (let i = 1; i <= 6; i++) { g.moveTo(sx, H / 2); g.lineTo(sx + dir * 900, H / 2 - 520 + i * 148); } }, 1.2);
      g.globalAlpha = 1;
    }
    g.restore();
  }
  // the seam: one gold line where the leaves meet
  if (p > .9 && t < T.ring + .2) gline(g, () => { g.beginPath(); g.moveTo(960, 0); g.lineTo(960, H); }, 2.4, 14);
}
function deco(g, t) {
  lacquer(g);
  // sunburst: airbrushed rays unfold from the axis
  const bq = eio(seg(t, T.burst, T.burst + .9));
  if (bq > 0) {
    const n = 36;
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (i - n / 2 + .5) / n * TAU * bq, a2 = a + TAU / n / 2 * bq;
      if (i % 2) continue;
      const gr = g.createRadialGradient(LC[0], LC[1], LR, LC[0], LC[1], 1300);
      gr.addColorStop(0, 'rgba(120,86,40,.34)'); gr.addColorStop(1, 'rgba(120,86,40,0)');
      g.fillStyle = gr; g.beginPath(); g.moveTo(LC[0] + Math.cos(a) * LR, LC[1] + Math.sin(a) * LR);
      g.lineTo(LC[0] + Math.cos(a) * 1400, LC[1] + Math.sin(a) * 1400); g.lineTo(LC[0] + Math.cos(a2) * 1400, LC[1] + Math.sin(a2) * 1400);
      g.lineTo(LC[0] + Math.cos(a2) * LR, LC[1] + Math.sin(a2) * LR); g.closePath(); g.fill();
    }
    g.save(); g.globalAlpha = .55 * bq;
    gline(g, () => { g.beginPath(); for (let i = 0; i < 48; i++) { const a = -Math.PI / 2 + (i - 24 + .5) / 48 * TAU * bq, r0 = LR + 40, r1 = LR + 40 + (i % 2 ? 60 : 130) * bq; g.moveTo(LC[0] + Math.cos(a) * r0, LC[1] + Math.sin(a) * r0); g.lineTo(LC[0] + Math.cos(a) * r1, LC[1] + Math.sin(a) * r1); } }, 1.2);
    g.restore();
  }
  // logo, opened from the centre axis
  const lq = eio(seg(t, T.logo, T.logoE));
  if (lq > 0 && LOGO.complete) {
    g.save(); g.beginPath(); g.arc(LC[0], LC[1], LR - 1, 0, TAU); g.clip();
    g.beginPath(); g.rect(LC[0] - LR * lq, LC[1] - LR, 2 * LR * lq, 2 * LR); g.clip();
    const k = LR / 600, sz = 1254 * k; g.drawImage(LOGO, LC[0] - 627 * k, LC[1] - 627 * k, sz, sz);
    g.restore();
    if (lq < 1) for (const s of [-1, 1]) gline(g, () => { g.beginPath(); const x = LC[0] + s * LR * lq, dy = Math.sqrt(Math.max(0, LR * LR - (LR * lq) ** 2)); g.moveTo(x, LC[1] - dy); g.lineTo(x, LC[1] + dy); }, 2, 12);
  }
  // the ring: a point at the top, two arcs down to meet at the bottom; then a thin twin
  const rq = eio(seg(t, T.ring, T.ringE)), rq2 = eio(seg(t, T.ring + .25, T.ringE + .25));
  if (rq > 0) {
    gline(g, () => { g.beginPath(); g.arc(LC[0], LC[1], LR + 8, -Math.PI / 2 - Math.PI * rq, -Math.PI / 2 + Math.PI * rq); }, 5, 10);
    if (rq2 > 0) gline(g, () => { g.beginPath(); g.arc(LC[0], LC[1], LR + 22, -Math.PI / 2 - Math.PI * rq2, -Math.PI / 2 + Math.PI * rq2); }, 1.6);
    if (rq < 1) { const a = -Math.PI / 2 + Math.PI * rq; for (const s of [-1, 1]) sparkle(g, LC[0] + Math.cos(-Math.PI / 2 + s * Math.PI * rq) * (LR + 8), LC[1] + Math.sin(-Math.PI / 2 + s * Math.PI * rq) * (LR + 8), 16, '#fff3cf'); }
  }
  // sheen across the ring
  const sh = seg(t, T.sheen, T.sheen + .8);
  if (sh > 0 && sh < 1) { g.save(); g.strokeStyle = sheenGrad(g, LC[0] - LR - 40, LC[0] + LR + 40, sh); g.lineWidth = 5; g.beginPath(); g.arc(LC[0], LC[1], LR + 8, 0, TAU); g.stroke(); g.restore(); }
  // glint where the logo's beam leaves the disc
  const gq = seg(t, T.logoE, T.logoE + .4);
  if (gq > 0 && gq < 1) { const s = Math.sin(gq * Math.PI); sparkle(g, LC[0] + Math.cos(-.42) * (LR + 8), LC[1] + Math.sin(-.42) * (LR + 8), 34 * s, '#fff3cf'); }
  productions(g, t);
}
const PROD = 'PRODUCTIONS', PY = 935, PFS = 74, TRACK = 20;
let PL = null;
function layoutProd(g) {
  g.font = `${PFS}px Limelight`; const ws = [...PROD].map(c => g.measureText(c).width);
  const tot = ws.reduce((a, b) => a + b, 0) + TRACK * (ws.length - 1); let x = 960 - tot / 2;
  PL = ws.map((w, i) => { const o = { c: PROD[i], x, w }; x += w + TRACK; return o; }); PL.tot = tot;
}
function productions(g, t) {
  const hq = eio(seg(t, T.prod, T.prod + .35)); if (hq <= 0) return;
  if (!PL) layoutProd(g);
  const half = (PL.tot / 2 + 40) * hq, ly = PY + 26;
  gline(g, () => { g.beginPath(); g.moveTo(960 - half, ly); g.lineTo(960 - 24, ly); g.moveTo(960 + 24, ly); g.lineTo(960 + half, ly); }, 1.6);
  gline(g, () => { g.beginPath(); g.moveTo(960 - half * .8, PY - PFS - 12); g.lineTo(960 + half * .8, PY - PFS - 12); }, 1);
  sparkle(g, 960, ly, 14 * hq, '#e9c57a');
  // letters rise to the line as engraved outlines, then light like bulbs from the centre out
  const rise = eo(seg(t, T.prod + .1, T.prod + .45));
  g.save(); g.font = `${PFS}px Limelight`; g.textBaseline = 'alphabetic';
  g.beginPath(); g.rect(0, 0, W, ly - 4); g.clip();
  const y = PY + (1 - rise) * 60;
  PL.forEach((L, i) => {
    const rank = Math.round(Math.abs(i - 5)), ti = T.bulb0 + rank * .14, on = t >= ti;
    g.lineWidth = 1.4; g.strokeStyle = 'rgba(201,154,69,.55)'; g.strokeText(L.c, L.x, y);
    if (!on) return;
    const k = 1 + .6 * Math.exp(-(t - ti) / .06);
    g.save(); g.shadowColor = `rgba(255,205,120,${Math.min(1, .55 * k)})`; g.shadowBlur = 18 * k;
    g.fillStyle = goldGrad(g, 0, y - PFS, 0, y + 6); g.fillText(L.c, L.x, y); g.restore();
    if (k > 1.05) { g.fillStyle = `rgba(255,248,225,${(k - 1) * .8})`; g.fillText(L.c, L.x, y); }
  });
  const sh = seg(t, T.sheen + .2, T.sheen + 1.1);
  if (sh > 0 && sh < 1) { g.globalCompositeOperation = 'lighter'; g.fillStyle = sheenGrad(g, PL[0].x - 60, PL[10].x + PL[10].w + 60, sh); PL.forEach(L => g.fillText(L.c, L.x, y)); }
  g.restore();
}

/* ---------------- the film ---------------- */
function world(g, t) {
  // locked view with a slow 3 % push toward the lamp
  const z = 1 + .03 * ss(seg(t, 0, 12));
  g.save(); g.translate(LX, LY + 160); g.scale(z, z); g.translate(-LX, -(LY + 160));
  if (t < T.r2) {
    scratch(g, t);
    lampScratch(g, t);
    if (t >= T.r1 - .4) {
      const grow = eo(seg(t, T.r1 - .4, T.r1)) * 2400, ang = A0 + TAU * seg(t, T.r1, T.r1e);
      beamScratch(g, ang, grow);
    }
  } else {
    scratch(g, t); lampScratch(g, t);
    const a1 = A0 + TAU * seg(t, T.r2, T.r2e);
    g.save(); if (t < T.r2e) sectorClip(g, A0, a1, t);
    g.drawImage(COL, 0, 0); folk(g, t);
    g.restore();
    beamPaper(g, t < T.r2e ? a1 : A0);
  }
  g.restore();
}
function render(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (t < T.ign) { ctx.drawImage(BOARD, 0, 0); return; }
  if (t < T.doorE + .02) { world(ctx, t); doors(ctx, t); return; }
  deco(ctx, t); doors(ctx, t, false);
}
await document.fonts.load(`${PFS}px Limelight`);
await LOGO.decode().catch(() => {});
buildScr();
window.DUR = DUR; window.EV = [];
window.render = render;
window.TEXTS = t => {
  const out = [];
  if (t >= T.logo + .3) out.push({ id: 'logo', text: 'BRIGHT ROVERS', x0: LC[0] - LR * .75, y0: LC[1] + LR * .25, x1: LC[0] + LR * .75, y1: LC[1] + LR * .8 });
  if (t >= T.prod + .45) out.push({ id: 'prod', text: PROD, x0: 960 - PL.tot / 2, y0: PY - PFS, x1: 960 + PL.tot / 2, y1: PY + 10 });
  return out;
};
render(0);
window.READY = true;
