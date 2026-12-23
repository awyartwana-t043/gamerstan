/* node draw.js [ids]  ->  img/<id>.webp (1600 wide), img/<id>-s.webp (560 wide), img/<id>-p.webp (poster, 3:4), tone.js */
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const here = __dirname, out = process.env.OUT || path.join(here, '..', 'img');
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(), code = fs.readFileSync(here + '/engine.js', 'utf8') + fs.readFileSync(here + '/scenes.js', 'utf8');
  const open = async () => { const p = await b.newPage(); p.on('pageerror', e => console.log(e.message)); await p.addScriptTag({ content: code + ';window.S=S;window.go=id=>{c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.clearRect(0,0,W,H);S[id][1]();const cut=(w,h,sx,sw)=>{const s=document.createElement("canvas");s.width=w;s.height=h;const x=s.getContext("2d");x.imageSmoothingQuality="high";x.drawImage(cv,sx,0,sw,H,0,0,w,h);return s.toDataURL("image/webp",.8)};return[cv.toDataURL("image/webp",.8),cut(560,235,0,W),cut(420,560,549,502.5)]}' }); return p; };
  const first = await open(), tones = await first.evaluate(() => Object.fromEntries(Object.entries(S).map(([k, v]) => [k, v[0]])));
  const ids = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(tones), n = 4;
  await Promise.all(Array.from({ length: n }, async (_, w) => { const p = w ? await open() : first; while (ids.length) { const id = ids.shift(); try { const r = await p.evaluate(i => go(i), id); r.forEach((u, i) => fs.writeFileSync(`${out}/${id}${['', '-s', '-p'][i]}.webp`, Buffer.from(u.split(',')[1], 'base64'))); } catch (e) { console.log(id, e.message.split('\n')[0]); } } }));
  fs.writeFileSync(path.join(out, '..', 'tone.js'), '/* ڕەنگی سەرەکیی هەر وێنەیەک. tools/draw.js دروستی دەکات */\nconst TONE = ' + JSON.stringify(tones, null, 1) + ';\n');
  await b.close();
})();
