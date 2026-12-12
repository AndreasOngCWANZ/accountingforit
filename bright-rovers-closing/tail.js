/* ---------------- subscribe / bell / like buttons ---------------- */
const OUT = '#1a0f3c';
const pulse = (t, t0, d = .35) => { const u = (t - t0) / d; return u < 0 || u > 1 ? 0 : Math.sin(u * Math.PI); };
const popS = (t, t0) => { const u = clamp((t - t0) / .45); return u <= 0 ? 0 : 1 + Math.sin(u * Math.PI * 1.6) * .0 + (u < 1 ? (1 - u) * Math.sin(u * 14) * .35 * -1 : 0) * 0 + (ss(u) - 1) * 0 + (u < 1 ? ss(u) * 1.12 - .12 * u : 1); };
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
  const push = 1 + .03 * seg(t, 0, 10), wa = ss(seg(t, 0, .9)) * (1 - ss(seg(t, T.fo0, T.fo1)));
  if (wa > 0) for (const [c, src] of [[g, F], [e, FE]]) { c.save(); c.globalAlpha = wa; c.translate(960, 540); c.scale(push, push); c.translate(-960, -540); c.drawImage(src, 0, 0); c.restore(); }
  if (t < T.fo0) { ui(g, e, t); cursor(g, e, t); }
  if (t >= T.lg0) {
    const la = ss(seg(t, T.lg0, T.lg1)), k = 440 / 580 * (1.03 - .03 * la);
    for (const [c, am] of [[g, 1], [e, .22]]) { c.save(); c.globalAlpha = la * am; c.translate(960, 490); c.scale(k, k); c.beginPath(); c.arc(0, 0, 580, 0, TAU); c.clip(); c.drawImage(LOGO, -627, -627); c.restore(); }
  }
  if (t >= T.prod - .4) neon(g, e, 'PRODUCTIONS', 967, 1004, 66, 15, neonK(t - T.prod));
  subtitle(g, t);
  const track = t >= T.fo0 && t < T.fo0 + 5 / 24 ? .8 - .5 * ((t - T.fo0) * 24 / 5) : (t >= T.prod && t < T.prod + 3 / 24 ? .5 : 0);
  post.render(sc, gc, Math.round(t * 24), null, { power: clamp((t - .12) / .6), track });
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
