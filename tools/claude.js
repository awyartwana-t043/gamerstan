/* Builds the copy of the site for claude.ai, where one page may hold at most 512 files.
   node tools/claude.js <folder>

The site itself is not changed. In the copy:
img/<id>-p.webp   cover, as on the site
img/<id>-s.webp   small picture, only for the games that the lists show
img/<id>.webp     wide picture, only for the games at the top of the home page
img/<id>.json     every other picture of the game in one file: [wide, screenshot 1, 2, 3], base64 */
const fs = require("fs"), path = require("path");
const root = path.join(__dirname, ".."), to = process.argv[2];
if (!to || fs.existsSync(to)) throw "Give the name of a new folder";
const read = f => fs.readFileSync(path.join(root, f), "utf8");
const page = read("index.html"), app = read("app.js");
const code = [...page.matchAll(/(?:src|href)="([\w-]+\.(?:js|css))"/g)].map(m => m[1]);

const { COMPANIES, ARTICLES, SHOTS, LIVE } = new Function(["text.js", "data.js", "pictures.js", "live.js"].map(read).join("\n") + ";return { COMPANIES, ARTICLES, SHOTS, LIVE }")();
const games = COMPANIES.flatMap(c => c.games);
const show = JSON.parse(app.match(/const SHOW = (\[.*?\])/)[1]);
const top = (get, n) => [...games].sort((a, b) => get(b) - get(a)).slice(0, n).map(g => g.id);
const small = [...new Set([...show, ...COMPANIES.map(c => c.games[0].id), ...ARTICLES.map(a => a.img),
  ...top(g => g.hub === 2 ? 0 : LIVE.now[g.id] || 0, 24), ...top(g => g.rating, 24),
  ...top(g => g.awards.reduce((n, a) => n + (a[0] === "The Game Awards" ? a[2].length : 0), 0), 24),
  ...top(g => g.sales && g.sales[1] !== "users" ? g.sales[0] : 0, 24)])];

const swap = (text, from, into) => {
  if (text.split(from).length !== 2) throw `app.js changed, look at: ${from}`;
  return text.replace(from, () => into);
};
const EMPTY = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";
const line = start => app.split("\n").find(l => l.trim().startsWith(start));
let out = app;
out = swap(out, line("const wide = "), `  // وێنە گەورەکانی هەر یارییەک لە یەک فایلدان (tools/claude.js)
  const SMALLS = ${JSON.stringify(small)}, FIRST = ${JSON.stringify(show)}, packs = {};
  const packed = (id, n, more) => \`<img src="${EMPTY}" data-pack="\${id}/\${n}" alt="" \${more}>\`;
  const unpack = id => packs[id] ||= fetch(\`img/\${id}.json\`).then(r => r.json()).catch(() => { delete packs[id]; return []; });
  new MutationObserver(() => document.querySelectorAll("img[data-pack]").forEach(async img => {
    const [id, n] = img.dataset.pack.split("/");
    img.removeAttribute("data-pack");
    const data = (await unpack(id))[n];
    if (data) img.src = "data:image/webp;base64," + data;
  })).observe(document.documentElement, { childList: true, subtree: true });
  const wide = id => {
    const more = \`width="1600" height="900" style="background: url(img/\${id}-\${SMALLS.includes(id) ? "s" : "p"}.webp) 50% 25% / cover"\`;
    return FIRST.includes(id) ? \`<img src="img/\${id}.webp" alt="" \${more}>\` : packed(id, 0, more);
  };`);
out = swap(out, line("const pic = "), `  const pic = id => SMALLS.includes(id) ? \`<img src="img/\${id}-s.webp" width="640" height="360" alt="" loading="lazy">\` : packed(id, 0, 'width="640" height="360"');`);
out = swap(out, '`<img src="img/${g.id}-${i + 1}.webp" width="1100" height="619" alt="" loading="lazy">`', "packed(g.id, i + 1, 'width=\"1100\" height=\"619\"')");

fs.mkdirSync(path.join(to, "img"), { recursive: true });
fs.writeFileSync(path.join(to, "index.html"), page);
for (const f of code) f === "app.js" ? fs.writeFileSync(path.join(to, f), out) : fs.copyFileSync(path.join(root, f), path.join(to, f));
const copy = f => fs.copyFileSync(path.join(root, "img", f), path.join(to, "img", f));
for (const { id } of games) {
  const data = n => fs.readFileSync(path.join(root, "img", `${id}${n ? "-" + n : ""}.webp`)).toString("base64");
  copy(`${id}-p.webp`);
  if (small.includes(id)) copy(`${id}-s.webp`);
  if (show.includes(id)) copy(`${id}.webp`);
  fs.writeFileSync(path.join(to, "img", `${id}.json`), JSON.stringify([show.includes(id) ? null : data(0), ...Array.from({ length: SHOTS[id] || 0 }, (_, i) => data(i + 1))]));
}
const count = 1 + code.length + fs.readdirSync(path.join(to, "img")).length;
console.log(`${count} files${count > 512 ? ": TOO MANY" : ""}`);
