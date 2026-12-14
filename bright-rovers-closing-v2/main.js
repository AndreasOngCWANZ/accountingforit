// Bright Rovers closing v2: Art Deco end card matching the v2 opening. 16 s, 24 fps, 1920x1080.
// Narration reused from the original closing (voice.wav, timeline.json): subscribe, like, share, see you on the next story.
const W = 1920, H = 1080, DUR = 16, TAU = Math.PI * 2;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const eio = x => (x = clamp(x), x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const eo = x => 1 - Math.pow(1 - clamp(x), 3);
const back = (x, s = 1.4) => (x = clamp(x) - 1, x * x * ((s + 1) * x + s) + 1);
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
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

/* timings keyed to the narration (timeline.json word estimates) */
const T = { ring: .25, ringE: .95, burst: .8, logo: 1.0, logoE: 1.6, rise: 1.7, riseE: 2.5,
  subscribe: 3.25, like: 4.75, share: 5.95, next: 8.7, sheen: 11.2, close: 14.4, closeE: 15.2 };
const LOGO = new Image(); LOGO.src = 'logo.webp';
await document.fonts.load('60px Limelight'); await document.fonts.load('600 40px "Josefin Sans"');
await LOGO.decode().catch(() => {});

// logo: starts centred like the end of the opening, then rises to make room
function logoPos(t) {
  const u = eio(seg(t, T.rise, T.riseE));
  return [960, 452 + (300 - 452) * u, 318 + (215 - 318) * u];
}
function lacquer(g, cx, cy) {
  const gr = g.createRadialGradient(cx, cy, 60, cx, cy + 100, 1250);
  gr.addColorStop(0, '#24190e'); gr.addColorStop(.5, '#120d08'); gr.addColorStop(1, '#070504');
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
}
function sunburst(g, t, cx, cy, R) {
  const bq = eio(seg(t, T.burst, T.burst + .9)); if (bq <= 0) return;
  const n = 36, spin = (t - T.burst) * .02;
  for (let i = 0; i < n; i += 2) {
    const a = -Math.PI / 2 + (i - n / 2 + .5) / n * TAU * bq + spin, a2 = a + TAU / n / 2 * bq;
    const gr = g.createRadialGradient(cx, cy, R, cx, cy, 1300);
    gr.addColorStop(0, 'rgba(120,86,40,.30)'); gr.addColorStop(1, 'rgba(120,86,40,0)');
    g.fillStyle = gr; g.beginPath(); g.moveTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R);
    g.lineTo(cx + Math.cos(a) * 1500, cy + Math.sin(a) * 1500); g.lineTo(cx + Math.cos(a2) * 1500, cy + Math.sin(a2) * 1500);
    g.lineTo(cx + Math.cos(a2) * R, cy + Math.sin(a2) * R); g.closePath(); g.fill();
  }
  g.save(); g.globalAlpha = .5 * bq;
  gline(g, () => { g.beginPath(); for (let i = 0; i < 48; i++) { const a = -Math.PI / 2 + (i - 24 + .5) / 48 * TAU * bq + spin, r0 = R + 30, r1 = R + 30 + (i % 2 ? 45 : 100) * bq; g.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); g.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); } }, 1.2);
  g.restore();
}
function badge(g, t) {
  const [cx, cy, R] = logoPos(t);
  sunburst(g, t, cx, cy, R);
  const lq = eio(seg(t, T.logo, T.logoE));
  if (lq > 0 && LOGO.complete) {
    g.save(); g.beginPath(); g.arc(cx, cy, R - 1, 0, TAU); g.clip();
    g.beginPath(); g.rect(cx - R * lq, cy - R, 2 * R * lq, 2 * R); g.clip();
    const k = R / 600; g.drawImage(LOGO, cx - 627 * k, cy - 627 * k, 1254 * k, 1254 * k);
    g.restore();
    if (lq < 1) for (const s of [-1, 1]) gline(g, () => { g.beginPath(); const x = cx + s * R * lq, dy = Math.sqrt(Math.max(0, R * R - (R * lq) ** 2)); g.moveTo(x, cy - dy); g.lineTo(x, cy + dy); }, 2, 12);
  }
  const rq = eio(seg(t, T.ring, T.ringE)), rq2 = eio(seg(t, T.ring + .25, T.ringE + .25));
  if (rq > 0) {
    gline(g, () => { g.beginPath(); g.arc(cx, cy, R + 8, -Math.PI / 2 - Math.PI * rq, -Math.PI / 2 + Math.PI * rq); }, 5, 10);
    if (rq2 > 0) gline(g, () => { g.beginPath(); g.arc(cx, cy, R + 20, -Math.PI / 2 - Math.PI * rq2, -Math.PI / 2 + Math.PI * rq2); }, 1.6);
    if (rq < 1) for (const s of [-1, 1]) sparkle(g, cx + Math.cos(-Math.PI / 2 + s * Math.PI * rq) * (R + 8), cy + Math.sin(-Math.PI / 2 + s * Math.PI * rq) * (R + 8), 16, '#fff3cf');
  }
  const sh = seg(t, T.sheen, T.sheen + .8);
  if (sh > 0 && sh < 1) { g.save(); g.strokeStyle = sheenGrad(g, cx - R - 40, cx + R + 40, sh); g.lineWidth = 5; g.beginPath(); g.arc(cx, cy, R + 8, 0, TAU); g.stroke(); g.restore(); }
}

// three plaques: stepped deco title bars that unfold from their centre, then light like bulbs on the spoken word
const PLAQ = [{ id: 'subscribe', text: 'SUBSCRIBE', x: 520, t: T.subscribe, icon: 'bell' }, { id: 'like', text: 'LIKE', x: 960, t: T.like, icon: 'heart' }, { id: 'share', text: 'SHARE', x: 1400, t: T.share, icon: 'arrow' }];
const PY = 650, PW = 400, PH = 96;
function plaquePath(g, cx, cy, w, h) {
  const s = 14; g.beginPath();
  g.moveTo(cx - w / 2 + s, cy - h / 2); g.lineTo(cx + w / 2 - s, cy - h / 2); g.lineTo(cx + w / 2 - s, cy - h / 2 + s); g.lineTo(cx + w / 2, cy - h / 2 + s);
  g.lineTo(cx + w / 2, cy + h / 2 - s); g.lineTo(cx + w / 2 - s, cy + h / 2 - s); g.lineTo(cx + w / 2 - s, cy + h / 2);
  g.lineTo(cx - w / 2 + s, cy + h / 2); g.lineTo(cx - w / 2 + s, cy + h / 2 - s); g.lineTo(cx - w / 2, cy + h / 2 - s);
  g.lineTo(cx - w / 2, cy - h / 2 + s); g.lineTo(cx - w / 2 + s, cy - h / 2 + s); g.closePath();
}
function icon(g, kind, x, y, s) {
  g.save(); g.translate(x, y); g.scale(s, s); g.beginPath();
  if (kind === 'bell') { g.moveTo(-14, 10); g.quadraticCurveTo(-12, -16, 0, -16); g.quadraticCurveTo(12, -16, 14, 10); g.closePath(); g.moveTo(-5, 13); g.arc(0, 13, 5, Math.PI, 0, true); }
  if (kind === 'heart') { g.moveTo(0, 14); g.bezierCurveTo(-22, 0, -14, -18, 0, -8); g.bezierCurveTo(14, -18, 22, 0, 0, 14); }
  if (kind === 'arrow') { g.moveTo(-14, 12); g.quadraticCurveTo(-12, -4, 6, -4); g.lineTo(6, -13); g.lineTo(18, 0); g.lineTo(6, 13); g.lineTo(6, 4); g.quadraticCurveTo(-8, 4, -14, 12); }
  g.fill(); g.restore();
}
function plaques(g, t) {
  for (const p of PLAQ) {
    const open = back(seg(t, p.t - .3, p.t + .05), 1.1), w = PW * clamp(open, 0, 1.1);
    if (open <= 0) continue;
    g.save();
    plaquePath(g, p.x, PY, w, PH); g.fillStyle = 'rgba(10,8,6,.92)'; g.fill();
    gline(g, () => plaquePath(g, p.x, PY, w, PH), 2.2, 6);
    gline(g, () => plaquePath(g, p.x, PY, Math.max(0, w - 18), PH - 18), 1);
    g.beginPath(); g.rect(p.x - w / 2, PY - PH / 2, w, PH); g.clip();
    const k = 1 + .7 * Math.exp(-Math.max(0, t - p.t) / .07), on = t >= p.t;
    g.font = '42px Limelight'; g.textBaseline = 'middle'; g.textAlign = 'left';
    const tw = g.measureText(p.text).width, tot = tw + 52, x0 = p.x - tot / 2;
    if (on) { g.shadowColor = `rgba(255,205,120,${Math.min(1, .6 * k)})`; g.shadowBlur = 16 * k; }
    g.fillStyle = on ? goldGrad(g, 0, PY - 26, 0, PY + 26) : 'rgba(201,154,69,.35)';
    icon(g, p.icon, x0 + 18, PY + 2, 1.1);
    g.fillText(p.text, x0 + 52, PY + 3);
    g.shadowBlur = 0;
    if (on && k > 1.05) { g.fillStyle = `rgba(255,248,225,${(k - 1) * .7})`; g.fillText(p.text, x0 + 52, PY + 3); }
    const sh = seg(t, T.sheen + .3, T.sheen + 1.1);
    if (sh > 0 && sh < 1) { g.globalCompositeOperation = 'lighter'; g.fillStyle = sheenGrad(g, 380, 1540, sh); g.fillText(p.text, x0 + 52, PY + 3); }
    g.restore();
  }
}
// "SEE YOU ON THE NEXT STORY": hairline unfolds, words rise and light from the centre out
const NEXT = 'SEE YOU ON THE NEXT STORY', NY = 850, NFS = 60, NTR = 8;
let NL = null;
function nextLine(g, t) {
  const hq = eio(seg(t, T.next - .2, T.next + .2)); if (hq <= 0) return;
  g.save(); g.font = `${NFS}px Limelight`;
  if (!NL) { const ws = [...NEXT].map(c => g.measureText(c).width), tot = ws.reduce((a, b) => a + b, 0) + NTR * (ws.length - 1); let x = 960 - tot / 2; NL = ws.map((w, i) => { const o = { c: NEXT[i], x }; x += w + NTR; return o; }); NL.tot = tot; }
  const half = (NL.tot / 2 + 50) * hq, ly = NY + 34;
  gline(g, () => { g.beginPath(); g.moveTo(960 - half, ly); g.lineTo(960 - 22, ly); g.moveTo(960 + 22, ly); g.lineTo(960 + half, ly); }, 1.6);
  sparkle(g, 960, ly, 13 * hq, '#e9c57a');
  const rise = eo(seg(t, T.next, T.next + .4));
  g.beginPath(); g.rect(0, 0, W, ly - 4); g.clip();
  const y = NY + (1 - rise) * 50; g.textBaseline = 'alphabetic';
  const mid = (NL.length - 1) / 2;
  NL.forEach((L, i) => {
    if (L.c === ' ') return;
    const ti = T.next + .2 + Math.abs(i - mid) * .045, on = t >= ti, k = 1 + .6 * Math.exp(-Math.max(0, t - ti) / .06);
    g.lineWidth = 1.2; g.strokeStyle = 'rgba(201,154,69,.5)'; g.strokeText(L.c, L.x, y);
    if (!on) return;
    g.save(); g.shadowColor = `rgba(255,205,120,${Math.min(1, .5 * k)})`; g.shadowBlur = 14 * k; g.fillStyle = goldGrad(g, 0, y - NFS, 0, y + 6); g.fillText(L.c, L.x, y); g.restore();
  });
  const sh = seg(t, T.sheen + .5, T.sheen + 1.4);
  if (sh > 0 && sh < 1) { g.globalCompositeOperation = 'lighter'; g.fillStyle = sheenGrad(g, 960 - NL.tot / 2 - 60, 960 + NL.tot / 2 + 60, sh); NL.forEach(L => g.fillText(L.c, L.x, y)); }
  g.restore();
}
// the end: lacquer doors slide shut from the edges (the opening's doors, closing the show)
function doors(g, t) {
  const p = seg(t, T.close, T.closeE); if (p <= 0) return;
  const ww = 960 * back(p, .8);
  for (const side of [-1, 1]) {
    g.save(); const x0 = side < 0 ? 0 : W - ww; g.beginPath(); g.rect(x0, 0, ww, H); g.clip();
    g.translate(side < 0 ? ww - 960 : W - ww, 0);
    const gr = g.createLinearGradient(0, 0, 960, 0);
    gr.addColorStop(0, side < 0 ? '#0b0806' : '#1b130b'); gr.addColorStop(1, side < 0 ? '#1b130b' : '#0b0806');
    g.fillStyle = gr; g.fillRect(-400, 0, 1760, H);
    gline(g, () => { g.beginPath(); g.rect(40, 40, 880, H - 80); }, 2);
    const sx = side < 0 ? 960 : 0, dir = side < 0 ? -1 : 1;
    gline(g, () => { g.beginPath(); for (let i = 1; i <= 6; i++) { g.moveTo(sx, H / 2); g.lineTo(sx + dir * 900, H / 2 - 520 + i * 148); } }, 1.2);
    g.restore();
  }
  if (p > .9) gline(g, () => { g.beginPath(); g.moveTo(960, 0); g.lineTo(960, H); }, 2.4, 14 * (1 - seg(t, T.closeE + .2, DUR)));
}
function render(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const [cx, cy] = logoPos(t);
  lacquer(ctx, cx, cy);
  badge(ctx, t); plaques(ctx, t); nextLine(ctx, t); doors(ctx, t);
}
window.DUR = DUR; window.render = render;
window.EV = [
  { t: T.ring, type: 'ring' }, { t: T.logo, type: 'chime' }, { t: T.burst - .2, type: 'burst' },
  ...PLAQ.map(p => ({ t: p.t, type: 'plaque', id: p.id, open: p.t - .3 })),
  { t: T.next + .2, type: 'next' }, { t: T.sheen, type: 'sheen' }, { t: T.close, type: 'doors' }, { t: T.closeE - .05, type: 'thud' },
];
window.TEXTS = t => {
  const out = [];
  if (t >= T.logoE) out.push({ id: 'logo', text: 'BRIGHT ROVERS', x0: 860, y0: 330, x1: 1060, y1: 480, pass: true });
  for (const p of PLAQ) if (t >= p.t + .05 && t < T.close) out.push({ id: p.id, text: p.text, x0: p.x - PW / 2, y0: PY - PH / 2, x1: p.x + PW / 2, y1: PY + PH / 2 });
  if (t >= T.next + .6 && t < T.close) out.push({ id: 'next', text: NEXT, x0: 300, y0: NY - NFS, x1: 1620, y1: NY + 10 });
  return out;
};
render(0);
window.READY = true;
