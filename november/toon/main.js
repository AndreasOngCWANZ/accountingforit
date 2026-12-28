// Page contract: window.READY, window.render(t), window.DUR, window.EV. One scene per render: ?scene=s01 (film time = scene time).
import { textures } from './engine/toon.js';
const cv = document.getElementById('c'), g = cv.getContext('2d');
await Promise.all(['700 80px Oleo', '400 80px Oleo', '80px Slab', '400 40px Jost', '500 40px Jost', '600 40px Jost', '700 40px Jost'].map(f => document.fonts.load(f)));
textures();
const film = await import('./film.js');
const Q = new URLSearchParams(location.search);
await film.setup(Q.get('scene') || 's01');
const FROM = +(Q.get('from') ?? 0);
window.DUR = +(Q.get('to') ?? 1e9) - FROM; window.EV = film.events();
window.render = t => { g.setTransform(1, 0, 0, 1, 0, 0); film.renderFilm(g, t + FROM); };
window.READY = true;
