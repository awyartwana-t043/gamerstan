/* Builds the copy of the site for claude.ai, where one page may hold at most 512 files.
   node tools/claude.js <folder>

The site itself is not changed. In the copy:
img/c<n>.json     covers of 5 games: { id: base64 }
img/<id>.webp     wide picture, only for the games at the top of the home page
img/g<n>.json     every other picture of two games: { "<id>-0": wide, "<id>-1" "<id>-2" "<id>-3": screenshots }, base64
img/s<n>.json     small pictures of 16 games: { id: base64 }. Games that are shown together are in the same file
img/w<n>.json     wide pictures of 4 upcoming games or news items: { id: base64 } */
const fs = require("fs"), path = require("path");
const root = path.join(__dirname, ".."), to = process.argv[2];
if (!to || fs.existsSync(to)) throw "Give the name of a new folder";
const read = f => fs.readFileSync(path.join(root, f), "utf8");
const page = read("index.html"), app = read("app.js");
const code = [...[...page.matchAll(/(?:src|href)="([\w-]+\.(?:js|css))"/g)].map(m => m[1]), ...fs.readdirSync(root).filter(f => /^(parts-[\w-]+|intro|pc)\.js$/.test(f))];

const { COMPANIES, ARTICLES, SHOTS, LIVE, SERIES, SOON } = new Function(["text.js", "data.js", "pictures.js", "live.js", "series.js", "soon.js", "news.js"].map(read).join("\n") + ";return { COMPANIES, ARTICLES, SHOTS, LIVE, SERIES, SOON }")();
const games = COMPANIES.flatMap(c => c.games);
const show = JSON.parse(app.match(/const SHOW = (\[.*?\])/)[1]);
const top = (get, n) => [...games].sort((a, b) => get(b) - get(a)).slice(0, n).map(g => g.id);
const firm = COMPANIES.map(c => c.games[0].id), live = top(g => g.hub === 2 || g.pair === 2 ? 0 : LIVE.now[g.id] || 0, 20);
const chain = SERIES.flatMap(s => s.games);
// pictures that belong to no game page: upcoming games and some news
const alone = [...new Set([...SOON.map(x => x.id), ...ARTICLES.map(a => a.img)])].filter(id => !games.some(g => g.id === id));
const wides = Object.fromEntries(alone.map((id, i) => [id, Math.floor(i / 4)]));
// home page first, then companies, rankings, and the rest in the order of the series
const order = [...new Set([...show, ...live.slice(0, 6), ...firm.slice(0, 6), ...ARTICLES.slice(0, 6).map(a => a.img), ...alone, ...ARTICLES.map(a => a.img), ...firm, ...live,
  ...top(g => g.rating || 0, 20), ...top(g => g.awards.reduce((n, a) => n + (a[0] === "The Game Awards" ? a[2].length : 0), 0), 20),
  ...top(g => g.sales && g.sales[1] !== "users" ? g.sales[0] : 0, 20), ...chain, ...games.map(g => g.id)])];
const pack = Object.fromEntries(order.map((id, i) => [id, Math.floor(i / 16)]));
const covers = Object.fromEntries(order.filter(id => games.some(g => g.id === id)).map((id, i) => [id, Math.floor(i / 5)]));

const pairs = Object.fromEntries(Object.keys(covers).map((id, i) => [id, Math.floor(i / 2)]));

const swap = (text, from, into) => {
  if (text.split(from).length !== 2) throw `app.js changed, look at: ${from}`;
  return text.replace(from, () => into);
};
const EMPTY = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";
const line = start => app.split("\n").find(l => l.trim().startsWith(start));
let out = swap(app, "const INSIDE = true;", "const INSIDE = false;");   // claude.ai does not allow the YouTube player, so parts open on YouTube
out = swap(out, line("const wide = "), `  // وێنەکان لە چەند فایلێکدا کۆ کراونەتەوە (tools/claude.js). هەر وێنەیەک کاتێک دێت کە نزیکی شاشە بێت
  const PACK = ${JSON.stringify(pack)}, COVER = ${JSON.stringify(covers)}, GAME = ${JSON.stringify(pairs)}, WIDE = ${JSON.stringify(wides)}, FIRST = ${JSON.stringify(show)}, packs = {};
  const packed = (file, key, more) => \`<img src="${EMPTY}" data-pack="\${file}/\${key}" alt="" \${more}>\`;
  const unpack = file => packs[file] ||= fetch(\`img/\${file}.json\`).then(r => r.json()).catch(() => { delete packs[file]; return {}; });
  const near = new IntersectionObserver(list => list.filter(e => e.isIntersecting).forEach(async ({ target: img }) => {
    near.unobserve(img);
    const [file, key] = img.dataset.pack.split("/"), data = (await unpack(file))[key];
    if (data) img.src = "data:image/webp;base64," + data;
  }), { rootMargin: "400px" });
  new MutationObserver(list => list.forEach(m => m.addedNodes.forEach(x => x.querySelectorAll && [x, ...x.querySelectorAll("img")].forEach(img => img.matches("img[data-pack]") && near.observe(img))))).observe(document.documentElement, { childList: true, subtree: true });
  const wide = id => {
    if (id in WIDE) return packed("w" + WIDE[id], id, 'width="1600" height="900"');
    const more = 'width="1600" height="900"';
    return FIRST.includes(id) ? \`<img src="img/\${id}.webp" alt="" \${more}>\` : packed("g" + GAME[id], id + "-0", more);
  };`);
out = swap(out, line("const cover = "), `  const cover = id => packed("c" + COVER[id], id, 'width="480" height="720"');`);
out = swap(out, line("const pic = "), `  const pic = id => packed("s" + PACK[id], id, 'width="640" height="360"');`);
out = swap(out, '`<img src="img/${g.id}-${i + 1}.webp" width="1100" height="619" alt="" loading="lazy">`', "packed('g' + GAME[g.id], g.id + '-' + (i + 1), 'width=\"1100\" height=\"619\"')");

fs.mkdirSync(path.join(to, "img"), { recursive: true });
// claude.ai sets its own security rules, so the ones of the site stay out of the copy
fs.writeFileSync(path.join(to, "index.html"), page.replace(/ *<meta http-equiv="Content-Security-Policy"[^>]*>\n/, "")
  .replace(/<title>[^<]*<\/title>/, "<title>گەیمەرستان</title>").replace(/ *<!-- گووگڵ[\s\S]*?کۆتایی گووگڵ -->\n/, ""));
for (const f of code) f === "app.js" ? fs.writeFileSync(path.join(to, f), out) : fs.copyFileSync(path.join(root, f), path.join(to, f));
const copy = f => fs.copyFileSync(path.join(root, "img", f), path.join(to, "img", f));
const both = {};
for (const { id } of games) {
  const data = n => fs.readFileSync(path.join(root, "img", `${id}${n ? "-" + n : ""}.webp`)).toString("base64");
  if (show.includes(id)) copy(`${id}.webp`);
  const pack = both[pairs[id]] ||= {};
  if (!show.includes(id)) pack[id + "-0"] = data(0);
  for (let i = 1; i <= (SHOTS[id] || 0); i++) pack[`${id}-${i}`] = data(i);
}
for (const n in both) fs.writeFileSync(path.join(to, "img", `g${n}.json`), JSON.stringify(both[n]));
const smalls = {};
for (const id of order) (smalls[pack[id]] ||= {})[id] = fs.readFileSync(path.join(root, "img", `${id}-s.webp`)).toString("base64");
for (const n in smalls) fs.writeFileSync(path.join(to, "img", `s${n}.json`), JSON.stringify(smalls[n]));
const tall = {};
for (const id in covers) (tall[covers[id]] ||= {})[id] = fs.readFileSync(path.join(root, "img", `${id}-p.webp`)).toString("base64");
for (const n in tall) fs.writeFileSync(path.join(to, "img", `c${n}.json`), JSON.stringify(tall[n]));
const big = {};
for (const id of alone) (big[wides[id]] ||= {})[id] = fs.readFileSync(path.join(root, "img", `${id}.webp`)).toString("base64");
for (const n in big) fs.writeFileSync(path.join(to, "img", `w${n}.json`), JSON.stringify(big[n]));
const count = 1 + code.length + fs.readdirSync(path.join(to, "img")).length;
console.log(`${count} files${count > 512 ? ": TOO MANY" : ""}`);
