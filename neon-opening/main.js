// Secondary opening: a neon sign on a wet brick wall switches on. "made with Claude" + "LEMO OPUSCAR".
// Neon Tubes style (Lemo-Opuscar), Canvas 2D approximation: tube cross-section from three weights of a
// variable monoline font (glass rim, gas column, hot core), painted double-backs, electrodes, boards,
// wall lit by the tubes, wet floor reflection, rain caught in the light. 9.5 s, 24 fps, 1920x1080.
const W = 1920, H = 1080, DUR = 9.5, TAU = Math.PI * 2, FLOOR = 860;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const ss = x => (x = clamp(x), x * x * (3 - 2 * x));
const hash = (a, b = 0) => { let h = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b + 0x632be5ab, 0xc2b2ae35); h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); h ^= h >>> 12; return (h >>> 0) / 4294967296; };
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const mk = (w = W, h = H) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mixc = (a, b, u) => { const A = hex(a), B = hex(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * u)).join(',')})`; };
const rgba = (h, a) => `rgba(${hex(h).join(',')},${a})`;

const cv = document.getElementById('c'), ctx = cv.getContext('2d');
await document.fonts.load('700 100px Quicksand'); await document.fonts.load('300 100px Quicksand');

/* ---------------- signs ---------------- */
// gas colours: argon-mercury (clear, starts violet, warms to blue), neon (clear, red-orange), coated turquoise, coated pink
const SIGNS = [
  { id: 'made', text: 'made with', y: 272, size: 80, track: 4, col: '#3d75ff', warm: '#a070ff', t0: .9, flick: [] },
  { id: 'claude', text: 'Claude', y: 458, size: 236, track: 6, col: '#ff5a1f', t0: 1.9, flick: [2.78, 3.08] },
  { id: 'lemo', text: 'LEMO OPUSCAR', y: 724, size: 82, track: 20, col: '#1ff2d9', t0: 3.75, step: .083, flick: [6.9] },
];
const BORDER = { col: '#ff3d9e', t0: 4.95, n: 28, step: 1 / 40, x0: 400, y0: 170, x1: 1520, y1: 600, r: 36 };
const [, MT] = mk(8, 8);
for (const s of SIGNS) {
  MT.font = `500 ${s.size}px Quicksand`;
  const ws = [...s.text].map(c => MT.measureText(c).width), tot = ws.reduce((a, b) => a + b, 0) + s.track * (ws.length - 1);
  let x = 960 - tot / 2; s.L = ws.map((w, i) => { const o = { c: s.text[i], x, w }; x += w + s.track; return o; }); s.x0 = 960 - tot / 2; s.x1 = 960 + tot / 2;
}
// strike: 100 % for ~50 ms, dark 70 ms, 70 %, dark, ramp to full in 0.1 s; later flickers drop out briefly
function strike(dt) { if (dt < 0) return 0; if (dt < .05) return 1; if (dt < .12) return 0; if (dt < .2) return .7; if (dt < .27) return 0; if (dt < .37) return (dt - .27) / .1; return 1; }
function quick(dt) { if (dt < 0) return 0; if (dt < .042) return 1; if (dt < .09) return 0; return clamp((dt - .09) / .06); }
function flicker(t, fl) { let k = 1; for (const f of fl) { const d = t - f; if (d >= 0 && d < .06) k = 0; else if (d >= .1 && d < .15) k = Math.min(k, .3); else if (d >= .15 && d < .2) k = Math.min(k, 0); } return k; }
const shimmer = (t, i) => 1 + .03 * (hash(Math.floor(t * 24), i) - .5) * 2;
function level(s, t, i = 0) {
  if (s.step) return quick(t - s.t0 - i * s.step) * flicker(t, s.flick) * shimmer(t, i + 7);
  return strike(t - s.t0) * flicker(t, s.flick) * shimmer(t, s.id.length);
}
function colourOf(s, t) { return s.warm ? mixc(s.warm, s.col, ss(seg(t, s.t0, s.t0 + 1.2))) : s.col; }

// events for the sound: every switch-on edge, plus hum levels
const EV = [];
{
  const fps = 240;
  const pushEdges = (fn, id, gain) => { let prev = 0; for (let k = 0; k < DUR * fps; k++) { const t = k / fps, v = fn(t); if (v > .5 && prev <= .5) EV.push({ t: +t.toFixed(4), type: 'on', id, gain }); if (v <= .05 && prev > .5) EV.push({ t: +t.toFixed(4), type: 'off', id, gain }); prev = v; } };
  for (const s of SIGNS) {
    if (s.step) s.L.forEach((_, i) => { if (s.text[i] !== ' ') pushEdges(t => level({ ...s, flick: s.flick }, t, i) / shimmer(t, i + 7), s.id + i, .6); });
    else pushEdges(t => level(s, t) / shimmer(t, s.id.length), s.id, s.id === 'claude' ? 1 : .7);
  }
  for (let k = 0; k < BORDER.n; k++) EV.push({ t: +(BORDER.t0 + k * BORDER.step).toFixed(4), type: 'chase', id: 'border' + k, gain: .3 });
  EV.sort((a, b) => a.t - b.t);
}

/* ---------------- the wall (albedo), drawn once ---------------- */
const [WALL, wg] = mk();
{
  const r = rng(4);
  wg.fillStyle = '#2c2420'; wg.fillRect(0, 0, W, FLOOR);
  const bw = 132, bh = 44;
  for (let row = 0, y = 0; y < FLOOR; row++, y += bh) {
    for (let x = -(row % 2) * bw / 2; x < W; x += bw) {
      const v = .75 + r() * .4, hue = r();
      wg.fillStyle = `rgb(${Math.round((hue < .2 ? 120 : 150) * v)},${Math.round((hue < .2 ? 92 : 88) * v)},${Math.round(72 * v)})`;
      wg.fillRect(x + 3, y + 3, bw - 6, bh - 6);
      for (let k = 0; k < 14; k++) { wg.fillStyle = `rgba(0,0,0,${r() * .18})`; wg.fillRect(x + 3 + r() * (bw - 10), y + 3 + r() * (bh - 10), 2 + r() * 8, 2 + r() * 4); }
      wg.fillStyle = 'rgba(255,240,220,.08)'; wg.fillRect(x + 3, y + 3, bw - 6, 2);
    }
  }
  // wet streaks down the wall
  for (let i = 0; i < 40; i++) { const x = r() * W, y = r() * 400, l = 200 + r() * 500; const gr = wg.createLinearGradient(0, y, 0, y + l); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(.5, 'rgba(0,0,0,.22)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); wg.fillStyle = gr; wg.fillRect(x, y, 3 + r() * 10, l); }
  // boards (deep versions of their tube colours), with bevel and screws
  const board = (x0, y0, x1, y1, col, rad) => {
    wg.save(); wg.fillStyle = 'rgba(0,0,0,.55)'; wg.beginPath(); wg.roundRect(x0 + 10, y0 + 14, x1 - x0, y1 - y0, rad); wg.fill();
    wg.fillStyle = col; wg.beginPath(); wg.roundRect(x0, y0, x1 - x0, y1 - y0, rad); wg.fill();
    wg.strokeStyle = 'rgba(255,255,255,.12)'; wg.lineWidth = 3; wg.stroke();
    for (const [sx, sy] of [[x0 + 22, y0 + 22], [x1 - 22, y0 + 22], [x0 + 22, y1 - 22], [x1 - 22, y1 - 22]]) { wg.fillStyle = '#8a8a8a'; wg.beginPath(); wg.arc(sx, sy, 6, 0, TAU); wg.fill(); wg.fillStyle = '#333'; wg.fillRect(sx - 4, sy - .8, 8, 1.6); }
    wg.restore();
  };
  board(360, 140, 1560, 630, '#2a3550', 24);
  board(470, 662, 1450, 790, '#1f4a44', 18);
  // transformer box and cable
  wg.fillStyle = '#4a4a4c'; wg.fillRect(1620, 560, 110, 74); wg.fillStyle = '#2a2a2c'; wg.fillRect(1620, 626, 110, 8);
  wg.fillStyle = '#c8b04a'; wg.fillRect(1636, 574, 30, 14);
  wg.strokeStyle = '#151515'; wg.lineWidth = 5; wg.beginPath(); wg.moveTo(1620, 590); wg.bezierCurveTo(1590, 600, 1580, 560, 1560, 560); wg.stroke();
  wg.beginPath(); wg.moveTo(1730, 600); wg.bezierCurveTo(1790, 640, 1760, 760, 1800, FLOOR); wg.stroke();
}
const [WALLh, whg] = mk(960, 540); whg.drawImage(WALL, 0, 0, 960, 540);

/* ---------------- tubes ---------------- */
function textAt(g, s, w, dx = 0, dy = 0, only) {
  g.font = `${w} ${s.size}px Quicksand`; g.textBaseline = 'middle';
  s.L.forEach((L, i) => { if (only && !only(i)) return; g.fillText(L.c, L.x + dx, s.y + dy); });
}
function supports(g, s) {
  // painted double-backs between letters, electrodes at each end, standoff shadows
  g.save(); g.strokeStyle = '#07080a'; g.lineCap = 'round'; g.lineWidth = Math.max(3, s.size * .045);
  g.beginPath();
  for (let i = 0; i < s.L.length - 1; i++) { const a = s.L[i], b = s.L[i + 1]; if (a.c === ' ' || b.c === ' ') continue; g.moveTo(a.x + a.w * .7, s.y + s.size * .3); g.lineTo(b.x + b.w * .3, s.y + s.size * .3); }
  g.stroke();
  for (const [x, d] of [[s.x0 - 8, -1], [s.x1 + 8, 1]]) {
    g.fillStyle = '#0a0a0a'; g.beginPath(); g.roundRect(x - (d < 0 ? 24 : 0), s.y + s.size * .22, 24, Math.max(10, s.size * .09), 4); g.fill();
    g.fillStyle = '#6d6d6d'; g.fillRect(x - (d < 0 ? 30 : -24), s.y + s.size * .22 + 2, 6, Math.max(6, s.size * .09) - 4);
  }
  g.restore();
  g.save(); g.fillStyle = 'rgba(0,0,0,.45)'; g.filter = 'blur(6px)'; textAt(g, s, 700, 8, 12); g.restore();
}
function glassOff(g, s, only) {
  g.fillStyle = 'rgba(205,212,225,.16)'; textAt(g, s, 700, 0, 0, only);
  g.fillStyle = 'rgba(235,240,250,.16)'; textAt(g, s, 330, -1.5, -2, only);
}
function glassOn(g, s, col, L, only) {
  if (L <= 0) return;
  g.save(); g.globalAlpha = clamp(L);
  g.globalCompositeOperation = 'lighter';
  g.filter = `blur(${s.size * .09}px)`; g.fillStyle = rgba(hexOf(col), .55); textAt(g, s, 700, 0, 0, only);
  g.filter = 'none'; g.globalCompositeOperation = 'source-over';
  g.fillStyle = col; textAt(g, s, 700, 0, 0, only);                        // glass + gas edge
  g.fillStyle = mixc(hexOf(col), '#ffffff', .45); textAt(g, s, 520, 0, 0, only);   // gas column
  g.fillStyle = mixc(hexOf(col), '#ffffff', .85); textAt(g, s, 330, 0, 0, only);   // hot core
  g.fillStyle = 'rgba(255,255,255,.35)'; textAt(g, s, 300, -1.2, -1.8, only);        // specular streak
  g.restore();
}
const hexOf = c => { if (c[0] === '#') return c; const m = c.match(/\d+/g).map(Number); return '#' + m.map(v => v.toString(16).padStart(2, '0')).join(''); };
function borderPath(k, n) { // k-th of n segments along the rounded rectangle
  const B = BORDER, pts = []; const w = B.x1 - B.x0, h = B.y1 - B.y0, per = 2 * (w + h);
  for (let u = k / n; u <= (k + 1) / n + 1e-6; u += 1 / (n * 8)) {
    let d = u * per, x, y;
    if (d < w) { x = B.x0 + d; y = B.y0; } else if ((d -= w) < h) { x = B.x1; y = B.y0 + d; } else if ((d -= h) < w) { x = B.x1 - d; y = B.y1; } else { d -= w; x = B.x0; y = B.y1 - d; }
    pts.push([x, y]);
  }
  const p = new Path2D(); p.moveTo(...pts[0]); pts.slice(1).forEach(q => p.lineTo(...q)); return p;
}
const BSEG = Array.from({ length: BORDER.n }, (_, k) => borderPath(k, BORDER.n));
function border(g, t, emis) {
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  if (!emis) { g.strokeStyle = 'rgba(205,212,225,.14)'; g.lineWidth = 11; BSEG.forEach(p => g.stroke(p)); }
  BSEG.forEach((p, k) => {
    const L = quick(t - BORDER.t0 - k * BORDER.step) * shimmer(t, 40 + k); if (L <= 0) return;
    g.globalAlpha = L;
    if (emis) { g.strokeStyle = BORDER.col; g.lineWidth = 12; g.stroke(p); return; }
    g.globalCompositeOperation = 'lighter'; g.filter = 'blur(9px)'; g.strokeStyle = rgba(BORDER.col, .6); g.lineWidth = 16; g.stroke(p);
    g.filter = 'none'; g.globalCompositeOperation = 'source-over';
    g.strokeStyle = BORDER.col; g.lineWidth = 11; g.stroke(p);
    g.strokeStyle = mixc(BORDER.col, '#ffffff', .5); g.lineWidth = 7; g.stroke(p);
    g.strokeStyle = mixc(BORDER.col, '#ffffff', .88); g.lineWidth = 3; g.stroke(p);
  });
  g.restore();
}

/* ---------------- frame ---------------- */
const [EM, eg] = mk(960, 540), [LI, lg] = mk(960, 540), [LW, lwg] = mk(960, 540), [SC, sg] = mk(), [RF, rg] = mk(W, H - FLOOR), [RN, rn] = mk(960, 540);
function render(t) {
  // 1. emission (half res): what the tubes give off
  eg.setTransform(.5, 0, 0, .5, 0, 0); eg.globalCompositeOperation = 'source-over'; eg.fillStyle = '#000'; eg.fillRect(0, 0, W, H);
  eg.globalCompositeOperation = 'lighter';
  for (const s of SIGNS) {
    const col = colourOf(s, t);
    if (s.step) s.L.forEach((_, i) => { const L = level(s, t, i); if (L > 0) { eg.globalAlpha = L; eg.fillStyle = col; textAt(eg, s, 700, 0, 0, j => j === i); } });
    else { const L = level(s, t); if (L > 0) { eg.globalAlpha = L; eg.fillStyle = col; textAt(eg, s, 700); } }
  }
  eg.globalAlpha = 1; border(eg, t, true);
  // 2. light on the wall: two blur lobes of the emission
  lg.globalCompositeOperation = 'source-over'; lg.fillStyle = '#000'; lg.fillRect(0, 0, 960, 540);
  lg.globalCompositeOperation = 'lighter';
  lg.filter = 'blur(10px)'; lg.globalAlpha = 1; lg.drawImage(EM, 0, 0);
  lg.filter = 'blur(45px)'; lg.drawImage(EM, 0, 0); lg.drawImage(EM, 0, 0); lg.drawImage(EM, 0, 0);
  lg.filter = 'blur(140px)'; lg.drawImage(EM, 0, 0); lg.drawImage(EM, 0, 0); lg.drawImage(EM, 0, 0); lg.drawImage(EM, 0, 0);
  lg.filter = 'none'; lg.globalAlpha = 1;
  lwg.globalCompositeOperation = 'source-over'; lwg.drawImage(LI, 0, 0); lwg.globalCompositeOperation = 'multiply'; lwg.drawImage(WALLh, 0, 0);
  // 3. the wall: a little street ambience + the lit wall
  sg.globalCompositeOperation = 'source-over'; sg.fillStyle = '#000'; sg.fillRect(0, 0, W, H);
  sg.globalAlpha = .07; sg.drawImage(WALL, 0, 0); sg.globalAlpha = 1;
  sg.globalCompositeOperation = 'lighter'; sg.drawImage(LW, 0, 0, W, H); sg.drawImage(LW, 0, 0, W, H);
  sg.globalCompositeOperation = 'source-over';
  // 4. tubes: supports, cold glass, then lit glass
  for (const s of SIGNS) supports(sg, s);
  border(sg, t, false);
  for (const s of SIGNS) {
    const col = colourOf(s, t);
    glassOff(sg, s);
    if (s.step) s.L.forEach((_, i) => glassOn(sg, s, col, level(s, t, i), j => j === i));
    else glassOn(sg, s, col, level(s, t));
  }
  // 5. rain, visible only where the signs light it
  rn.globalCompositeOperation = 'source-over'; rn.fillStyle = '#000'; rn.fillRect(0, 0, 960, 540);
  rn.strokeStyle = 'rgba(255,255,255,.9)'; rn.lineWidth = 1; rn.beginPath();
  const f = Math.floor(t * 24);
  for (let i = 0; i < 260; i++) { const x = hash(i, f) * 980 - 10, y = hash(i + 999, f) * 560 - 20, l = 10 + hash(i, 3) * 16; rn.moveTo(x, y); rn.lineTo(x - 2, y + l); }
  rn.stroke(); rn.globalCompositeOperation = 'multiply'; rn.drawImage(LI, 0, 0); rn.drawImage(LI, 0, 0);
  sg.globalCompositeOperation = 'lighter'; sg.globalAlpha = .8; sg.drawImage(RN, 0, 0, W, H); sg.globalAlpha = 1; sg.globalCompositeOperation = 'source-over';
  // 6. wet pavement: dark asphalt, a mirrored, smeared, rippled reflection
  sg.fillStyle = '#08090b'; sg.fillRect(0, FLOOR, W, H - FLOOR);
  const kerb = sg.createLinearGradient(0, FLOOR - 6, 0, FLOOR + 10); kerb.addColorStop(0, '#15151a'); kerb.addColorStop(1, '#050506'); sg.fillStyle = kerb; sg.fillRect(0, FLOOR - 4, W, 14);
  rg.setTransform(1, 0, 0, 1, 0, 0); rg.clearRect(0, 0, W, H - FLOOR);
  rg.save(); rg.filter = 'blur(3px)'; rg.translate(0, 0); rg.scale(1, -1); rg.drawImage(SC, 0, 0, W, FLOOR, 0, -FLOOR, W, FLOOR); rg.restore();
  for (let y = 10; y < H - FLOOR; y += 4) {
    const dx = Math.sin(y * .23 + t * 6) * (1 + y * .04) + (hash(y, f) - .5) * 3;
    sg.globalAlpha = .55 * (1 - y / (H - FLOOR)) + .1;
    sg.drawImage(RF, 0, y, W, 4, dx, FLOOR + 10 + y, W, 4);
  }
  sg.globalAlpha = 1;
  // puddle rings, lit
  for (let i = 0; i < 10; i++) {
    const cyc = (t * .9 + hash(i, 5)) % 1, x = hash(i, Math.floor(t * .9 + hash(i, 5))) * W, y = FLOOR + 30 + hash(i, 8) * 170;
    sg.strokeStyle = `rgba(200,210,255,${.12 * (1 - cyc)})`; sg.lineWidth = 1.2; sg.beginPath(); sg.ellipse(x, y, 6 + cyc * 40, 2 + cyc * 9, 0, 0, TAU); sg.stroke();
  }
  // 7. screen: slow push, vignette, grain
  const z = 1.0 + .045 * ss(seg(t, 0, DUR));
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  ctx.setTransform(z, 0, 0, z, 960 * (1 - z), 470 * (1 - z)); ctx.drawImage(SC, 0, 0);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const vg = ctx.createRadialGradient(960, 520, 300, 960, 540, 1200); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.6)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(255,255,255,.025)'; for (let i = 0; i < 1400; i++) ctx.fillRect(hash(i, f) * W, hash(i + 77, f) * H, 1.5, 1.5);
}
window.DUR = DUR; window.EV = EV; window.render = render;
window.TEXTS = t => {
  const out = [];
  if (t >= SIGNS[1].t0 + .4) out.push({ id: 'claude', text: 'made with Claude', x0: SIGNS[1].x0, y0: 230, x1: SIGNS[1].x1, y1: 560 });
  if (t >= SIGNS[2].t0 + 1.1) out.push({ id: 'lemo', text: 'LEMO OPUSCAR', x0: SIGNS[2].x0, y0: 680, x1: SIGNS[2].x1, y1: 770 });
  return out;
};
render(0);
window.READY = true;
