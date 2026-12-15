// "Whole flow" shot (Andreas, 2026-12-15): after a books scene, the camera pulls back from where the scene ends
// to show the whole page at once, like Day One at 2:12. Music only, no narration, no subtitles.
// Loaded after film_<scene>.js by flow.html; it reuses that film's page (EL, paper, cam) frozen at its last frame.
// Query: scene=s05b [&hold0=0.3&pull=2.6&hold1=4.1]
(function () {
  const Q = new URLSearchParams(location.search);
  const HOLD0 = +(Q.get('hold0') || 0.3), PULL = +(Q.get('pull') || 2.6), HOLD1 = +(Q.get('hold1') || 4.1);
  let ready = false;
  Object.defineProperty(window, 'READY', { configurable: true, get: () => ready, set: v => { if (v && !ready) setup(); ready = v; } });
  function setup() {
    const TEND = TO - 1 / FPS;                    // the scene clip's last frame
    const c0 = cam(TEND);
    // whole page: every written text, with room for the boxes and arrows drawn round them
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const { T } of PAGE_TEXTS) {
      const a = T.x + T.chars[0].ox, b = a + T.tot;
      x0 = Math.min(x0, a); x1 = Math.max(x1, b); y0 = Math.min(y0, T.y - T.size); y1 = Math.max(y1, T.y + T.size * 0.4);
    }
    for (const e of EL) if (e.wx != null) { x0 = Math.min(x0, e.wx); x1 = Math.max(x1, e.wx); }
    const M = 110; x0 -= M; x1 += M; y0 -= M; y1 += M;
    const z1 = Math.min(W / (x1 - x0), H / (y1 - y0)), c1 = { x: (x0 + x1) / 2, y: (y0 + y1) / 2, z: z1 };
    const K = [[0, c0.x, c0.y, c0.z], [HOLD0, c0.x, c0.y, c0.z], [HOLD0 + PULL, c1.x, c1.y, c1.z], [HOLD0 + PULL + HOLD1, c1.x, c1.y, c1.z]];
    CAM2 = K;                                      // cam() now runs on the flow keys
    window.DUR = HOLD0 + PULL + HOLD1;
    window.FLOW = { from: c0, to: c1, box: [x0, y0, x1, y1] };
    window.EV = [];
    window.render = t => {
      BOIL = Math.floor(Math.round((TEND + t) * FPS) / 2) % 3;
      paper(cam(t));
      for (const e of EL) { if (TEND < e.t0) continue; SEED = e.seed; e.draw(clamp((TEND - e.t0) / e.d)); }
    };
    window.render(0);
  }
})();
