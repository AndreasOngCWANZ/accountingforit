// Subtitles for the whole film (intro + board at OFF): node tools/subs.mjs (run from $LIB) -> out/subs.json
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const LIB = process.env.LIB || path.join(process.env.HOME, 'lemo-opuscar');
const { openDemo, closeServer } = await import(path.join(LIB, 'core/render/page.mjs'));
const H = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OFF = JSON.parse(fs.readFileSync(path.join(H, 'intro/timing.json'))).OFF;
const all = [];
for (const [dir, off] of [['intro', 0], ['board', OFF]]) {
  const { browser, page } = await openDemo(path.join(H, dir), { gl: false });
  const s = await page.evaluate(() => window.SUBS.map(s => ({ t0: s.t0, t1: s.t1, text: s.text })));
  s.forEach(x => all.push({ t0: +(x.t0 + off).toFixed(2), t1: +(x.t1 + off).toFixed(2), text: x.text }));
  await browser.close();
}
closeServer();
fs.mkdirSync(path.join(H, 'out'), { recursive: true });
fs.writeFileSync(path.join(H, 'out/subs.json'), JSON.stringify(all, null, 1)); console.log('subs', all.length);
