/* Checks the data of the site. Run it after every change: node tools/check.js
   It prints what is wrong and ends with an error code when something is. */
const fs = require("fs"), path = require("path"), root = path.join(__dirname, "..");
const late = fs.readdirSync(root).filter(f => /^parts-/.test(f)), files = [...[...fs.readFileSync(path.join(root, "index.html"), "utf8").matchAll(/src="([\w-]+\.js)"/g)].map(m => m[1]).filter(f => !["app.js", "look.js"].includes(f)), "intro.js", "pc.js", ...late];
const names = ["TEXT", "GENRES", "PRIZES", "COMPANIES", "AKA", "INTRO", "MODE", "WATCH", "PARTS", "STARS", "SHOTS", "PC", "LIVE", "JOBS", "SPOKEN", "FIRMS", "SERIES", "LOGOS", "ARTICLES", "SOON", "UPDATES", "PATCHES", "CONSOLES", "WINNERS", "BEST"];
const d = new Function(files.map(f => fs.readFileSync(path.join(root, f), "utf8")).join("\n") + `;return { ${names.join(", ")} }`)();
const games = d.COMPANIES.flatMap(c => c.games), ids = new Set(games.map(g => g.id)), soon = new Set(d.SOON.map(x => x.id)), bad = [];
const need = (ok, text) => ok || bad.push(text), four = x => Array.isArray(x) && x.length === 4 && x.every(Boolean), same = lists => new Set(lists.map(l => l.length)).size === 1;
const img = (id, ends) => ends.every(e => fs.existsSync(path.join(root, "img", id + e + ".webp"))), web = u => /^https?:\/\//.test(u || "");
const PAGES = ["deals", "ps", "xbox", "tga", "updates", "soon"], link = l => PAGES.includes(l) || ids.has(l.slice(2)) || soon.has(l.slice(2));

need(ids.size === games.length, "two games have the same id");
need(Object.keys(d.LIVE.now).length > 100 && !isNaN(new Date(d.LIVE.at)), "live.js: too few players"); need(Object.keys(d.UPDATES.list).length > 50, "updates.js: too few updates");
for (const x of d.UPDATES.wire) need(/^https:\/\//.test(x[2]), `updates.js: link ${x[2]}`);
for (const id in d.UPDATES.list) for (const x of d.UPDATES.list[id]) need(/^(\d+|https:\/\/.+)$/.test(x[2]), `updates.js ${id}: link ${x[2]}`);
{ // the same word twice in text.js: the second one would win without a message
  const keys = fs.readFileSync(path.join(root, "text.js"), "utf8").split(/^const /m).map(part => [...part.matchAll(/^  "?([\w-]+)"?: +\[/gm)].map(m => m[1]));
  for (const list of keys) list.forEach((k, i) => need(list.indexOf(k) === i, `text.js: ${k} is there twice`));
}
for (const id in d.WATCH) for (const [who, lang, video, n, some] of d.WATCH[id]) {
  const parts = (d.PARTS[lang] || {})[video.slice(0, 11)];
  need(/^[\w-]{11}(&list=[\w-]+)?$/.test(video), `${id}: video of ${who}`); need(ids.has(id), `${id}: videos without a game`);
  need(!some || some === "part" || some === "online", `${id}: ${some} of ${who}`); need(!n || parts && parts.length === n, `${id}: parts of ${who}`); need(!parts || parts.every(p => /^[\w-]{11}$/.test(p[0])), `${id}: a part of ${who}`);
}
for (const g of games) {
  need(d.GENRES[g.genre], `${g.id}: genre`); need(four(d.INTRO[g.id]), `${g.id}: intro`); need(d.AKA[g.id], `${g.id}: aka`); need(d.MODE[g.id], `${g.id}: mode`);
  need(img(g.id, ["", "-s", "-p", ...Array.from({ length: d.SHOTS[g.id] || 0 }, (_, i) => `-${i + 1}`)]), `${g.id}: pictures`);
  need(/^\d{4}(-\d\d){0,2}$/.test(g.date), `${g.id}: date`); need(!g.rating || g.rating <= 100 && g.mc, `${g.id}: rating`); need(!g.sales || g.sales[0] > 0 && web(g.sales[3]), `${g.id}: sales`);
  for (const a of g.awards) need(a[2].length && a[2].every(p => d.PRIZES[p]), `${g.id}: award`);
  for (const w of d.WATCH[g.id] || []) need(d.SPOKEN[w[1]] && /^[\w-]{11}(&list=[\w-]+)?$/.test(w[2]), `${g.id}: video ${w[0]}`);
  for (const s of d.STARS[g.id] || []) need(d.JOBS[s[1]] && (!s[3] || d.SPOKEN[s[3]]), `${g.id}: star ${s[0]}`);
}
for (const t of ["TEXT", "GENRES", "PRIZES"]) for (const k in d[t]) need(d[t][k].length === 4, `${t} ${k}: four languages`);
for (const c of d.COMPANIES) need(d.FIRMS[c.id] || c.names && c.games.every(g => g.by), `company ${c.id}`);
for (const s of d.SERIES) { need(four(s.about), `series ${s.id}: about`); for (const g of s.games) need(ids.has(g), `series ${s.id}: ${g}`); }

const seen = new Set();
for (const a of d.ARTICLES) {
  need(!seen.has(a.id), `news ${a.id}: twice`); seen.add(a.id);
  need(four(a.title) && a.body.length === 4 && same(a.body), `news ${a.id}: four languages with the same number of paragraphs`);
  need(img(a.img, ["", "-s"]), `news ${a.id}: picture ${a.img}`); need(a.kind !== "news" || a.src && a.src.length && a.src.every(s => web(s[1])), `news ${a.id}: source`);
  need(!a.date || /^\d{4}-\d\d-\d\d$/.test(a.date), `news ${a.id}: date`); need(!a.link || link(a.link), `news ${a.id}: link ${a.link}`);
}
for (const x of d.SOON) need(four(x.about) && img(x.id, ["", "-s"]) && /^\d{4}(-late|-summer|-\d\d-\d\d)?$/.test(x.date) && /^[\w-]{11}$/.test(x.trailer) && (x.src || x.steam) && !ids.has(x.id), `upcoming ${x.id}`);
for (const [k, p] of Object.entries(d.PATCHES)) need(ids.has(p.g) && four(p.sum) && p.list.length === 4 && same(p.list) && /^\d{4}-\d\d-\d\d$/.test(p.date) && (/^\d+$/.test(k) || web(p.url)), `patch ${k}`);
for (const [k, c] of Object.entries(d.CONSOLES)) for (const b of c.blocks) need(four(b.title) && (!b.text || four(b.text)) && (!b.list || b.list.length === 4 && same(b.list)) && (b.games || b.list) && web(b.src[1]) && (b.games || []).every(g => !g[2] || ids.has(g[2])), `${k}: ${b.title[3]}`);
for (const w of d.WINNERS) need((Array.isArray(w[0]) ? four(w[0]) : d.PRIZES[w[0]]) && (!w[3] || link(w[3].startsWith("u-") ? w[3] : "g-" + w[3])), `award ${w[0]}`);

console.log(`${games.length} games, ${d.ARTICLES.length} news, ${d.SOON.length} upcoming, ${Object.keys(d.PATCHES).length} explained updates`);
console.log(bad.length ? "WRONG:\n" + bad.join("\n") : "all good"); process.exit(bad.length ? 1 : 0);
