// "Whole flow" shot for the card pages (quiz.js): the camera pulls back from the scene's last card to show every card of the
// scene in a grid, in story order. Music only, no narration, no subtitles. Query: scene=p11b&flow=1 [&hold0=&pull=&hold1=]
(function () {
  const P = new URLSearchParams(location.search);
  const HOLD0 = +(P.get('hold0') || 0.3), PULL = +(P.get('pull') || 2.6), HOLD1 = +(P.get('hold1') || 4.1);
  let ready = false;
  Object.defineProperty(window, 'READY', { configurable: true, get: () => ready, set: v => { if (v && !ready) setup(); ready = v; } });
  function setup() {
    const TEND = TO - 1 / FPS, cards = Q.blocks.concat(Q.recap ? [Q.recap] : []), n = cards.length;
    const CW = 1840, CH = 1000, cols = n <= 4 ? 2 : n <= 9 ? 3 : 4, rows = Math.ceil(n / cols);
    const cell = i => { const r = Math.floor(i / cols), inRow = r === rows - 1 ? n - r * cols : cols; return [(i % cols + (cols - inRow) / 2) * CW, r * CH]; };
    const L = n - 1, c = cam(TEND), [lx, ly] = cell(L), c0 = { x: c.x - BX(L) + lx, y: c.y + ly, z: c.z };
    const z1 = Math.min(W / (cols * CW + 120), H / (rows * CH + 60)), c1 = { x: cols * CW / 2 - 20, y: rows * CH / 2 + 10, z: z1 };
    CAM2 = [[0, c0.x, c0.y, c0.z], [HOLD0, c0.x, c0.y, c0.z], [HOLD0 + PULL, c1.x, c1.y, c1.z], [HOLD0 + PULL + HOLD1, c1.x, c1.y, c1.z]];
    window.DUR = HOLD0 + PULL + HOLD1; window.EV = [];
    window.render = t => {
      BOIL = Math.floor(Math.round((TEND + t) * FPS) / 2) % 3;
      const k = cam(t);
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = PAPER; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = DOT; const st = 26, a = Math.min(1, k.z * 1.2);   // the dot grid thins out as the camera pulls back
      if (k.z > 0.45) { ctx.globalAlpha = clamp((k.z - 0.45) / 0.3); for (let y = Math.floor((k.y - H / 2 / k.z - 13) / st) * st + 13; y < k.y + H / 2 / k.z + st; y += st) for (let x = Math.floor((k.x - W / 2 / k.z - 13) / st) * st + 13; x < k.x + W / 2 / k.z + st; x += st) { const [sx, sy] = toScreen(k, x, y); ctx.beginPath(); ctx.arc(sx, sy, 1.3 * a, 0, TAU); ctx.fill(); } ctx.globalAlpha = 1; }
      cards.forEach((B, i) => {
        const [x, y] = cell(i), ox = x - BX(i);
        ctx.setTransform(k.z, 0, 0, k.z, W / 2 + (ox - k.x) * k.z, H / 2 + (y - k.y) * k.z);
        for (let e = B._els[0]; e < B._els[1]; e++) { const E = EL[e]; if (TEND < E.t0) continue; SEED = E.seed; E.draw(clamp((TEND - E.t0) / E.d)); }
      });
      ctx.setTransform(1, 0, 0, 1, 0, 0);
    };
    window.render(0);
  }
})();
