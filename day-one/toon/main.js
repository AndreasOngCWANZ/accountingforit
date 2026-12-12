// Page contract: window.READY, window.render(t), window.DUR, window.EV. Renders film seconds [from, to).
import { textures } from './engine/toon.js';
const cv = document.getElementById('c'), g = cv.getContext('2d');
await Promise.all(['700 80px Oleo', '400 80px Oleo', '80px Slab', '400 40px Jost', '500 40px Jost', '600 40px Jost', '700 40px Jost'].map(f => document.fonts.load(f)));
textures();
const film = await import('./film.js');
await film.setup();
const Q = new URLSearchParams(location.search);
const FROM = +(Q.get('from') ?? film.A1[0]), TO = +(Q.get('to') ?? film.A1[1]);
window.DUR = TO - FROM; window.EV = film.events();
if (Q.get('thumb')) { window.DUR = 1; window.EV = []; window.render = () => { g.setTransform(1, 0, 0, 1, 0, 0); film.renderThumb(g); }; } else
window.render = t => { g.setTransform(1, 0, 0, 1, 0, 0); film.renderFilm(g, t + FROM); };
window.READY = true;
