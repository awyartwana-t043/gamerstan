{
  /* ١. زمان و یارمەتیدەرەکان */
  const find = id => document.getElementById(id);
  const INSIDE = true;                                                     // claude.ai ڕێگە بە لێدەری YouTube و ژمێرەر نادات، بۆیە tools/claude.js لەوێ دەیکات بە false
  // شتێک لەسەر ئامێری بەکارهێنەر پاشەکەوت دەکات یان دەیخوێنێتەوە
  const store = (key, value) => { try { if (value === undefined) return JSON.parse(localStorage.getItem(key)); localStorage.setItem(key, JSON.stringify(value)); } catch {} };
  const saved = key => { const x = store(key); return x && typeof x === "object" && !Array.isArray(x) ? x : {}; };   // ئەگەر داتاکەی مۆبایلەکە تێکچووبێت، لە سەرەتاوە دەست پێ دەکات
  const strings = x => Array.isArray(x) ? x.filter(y => typeof y === "string") : [];
  let L = 0;
  try { L = Math.max(0, LANGS.findIndex(l => l[0] === localStorage.getItem("lang"))); } catch {}

  // دوای وشەی لاتینی نیشانەیەکی نەبینراو دادەنێین، بۆ ئەوەی ڕستەی کوردی و عەرەبی تێک نەچێت
  const say = list => L === 3 ? list[L] : list[L].replace(/\p{Script=Latin}(?:[\p{Script=Latin}\d .:'’&+|-]*[\p{Script=Latin}\d])?/gu, "$&\u200f");
  const t = key => say(TEXT[key]);
  const comma = () => L === 3 ? ", " : "، ";
  const num = s => `<bdi dir="ltr" class="n">${s}</bdi>`;
  const big = n => num(n.toLocaleString("en-US"));
  /* پاراستن: ناونیشان و لینکەکانی Steam، Xbox، PlayStation و Epic لە دەرەوە دێن، بۆیە هەرگیز وەک کۆد بەکار ناهێنرێن */
  const safe = x => String(x ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const web = x => /^https:\/\//.test(x || "") ? safe(x) : "#home";
  const name = x => x.names ? say(x.names) : `<bdi>${x.name}</bdi>`;
  // هەر یارییەک وێنەیەکی گەورە، یەکێکی بچووک (-s) و بەرگێکی (-p) هەیە
  const wide = id => `<img src="img/${id}.webp" width="1600" height="900" alt="" style="background: url(img/${id}-s.webp) 50% 25% / cover">`;   // تا گەورەکە دێت، بچووکەکە دیارە
  const pic = id => `<img src="img/${id}-s.webp" width="640" height="360" alt="" loading="lazy">`;
  const cover = id => `<img src="img/${id}-p.webp" width="480" height="720" alt="" loading="lazy">`;

  // "2026-12-22" دەکات بە "22 کانوونی یەکەم 2026"
  const date = d => {
    const [y, m, day] = d.split("-");
    return [day && +day, m && MONTHS[L][m - 1], y].filter(Boolean).join(" ");
  };
  // ئەگەر Steam بۆ یارییەک وەڵامی نەدابێتەوە، کاتی ژمارە کۆنەکە پیشان دەدەین
  const liveTime = (g, at = LIVE.at) => {
    const d = new Date(g && LIVE.old[g.id] || at), two = n => String(n).padStart(2, "0");
    if (isNaN(d)) return "—";
    return `${d.getDate()} ${MONTHS[L][d.getMonth()]} ${d.getFullYear()} ${num(two(d.getHours()) + ":" + two(d.getMinutes()))}`;
  };

  /* ٢. یارییەکان لە یەک لیستدا، لەگەڵ کۆمپانیاکەیان */
  const GAMES = COMPANIES.flatMap(c => c.games.map(g => ({ ...g, c, chain: SERIES.find(s => s.games.includes(g.id)) })));
  const gameOf = id => GAMES.find(g => g.id === id);
  const isKurdish = w => w[1] === "ku" && !w[4];
  const kurdish = GAMES.filter(g => MODE[g.id] !== "multi" && (WATCH[g.id] || []).some(isKurdish));   // ئەوانەی چیرۆکی تەواویان بە کوردی هەیە
  const live = g => LIVE.now[g.id] || 0;
  const gamesOf = c => GAMES.filter(g => g.c === c || (c.also || []).includes(g.c.id));   // also: ستۆدیۆکانی خۆی کە پەڕەی جیایان هەیە
  const wins = g => g.awards.reduce((n, a) => n + (a[0] === TGA ? a[2].length : 0), 0);
  const copies = g => g.sales && g.sales[1] !== "users" ? g.sales[0] : 0;
  const units = n => n < 1 ? big(Math.round(n * 1e6)) : `${num(n)} ${t("million")}`;
  const amount = s => `${{ about: t("approx") + " ", guess: t("approx") + " ", over: t("over") + " " }[s[4]] || ""}${units(s[0])}`;
  const who = x => say(WHO[x] || [x, x, x, x]);                            // ناوی یوتوبەر

  // نرخ لە live.js: [ئێستا، ئاسایی، چەند لە سەد داشکاندن]، بە سەنت
  const price = g => (LIVE.price || {})[g.id];
  const off = g => price(g) ? price(g)[2] : 0;
  const dollars = cents => num(`$${(cents / 100).toFixed(2)}`);
  const priceTag = g => { const [now, full, cut] = price(g); return `${cut ? `<i class="off">−${cut}%</i> ` : ""}<b class="now">${dollars(now)}</b>${cut ? ` <s>${dollars(full)}</s>` : ""}`; };

  /* ژمارەی سەردان: هەر کەسێک ڕۆژی یەک جار بۆ هەر یارییەک دەژمێردرێت. تەنها ناوی یارییەکە دەنێردرێت، هیچ شتێک لەسەر سەردانکەر نا.
     لە claude.ai ژمێرەری هاوبەش کار ناکات، بۆیە لەوێ تەنها سەردانەکانی خۆت دەژمێردرێن */
  const COUNTER = "https://abacus.jasoncameron.dev", SPACE = "v84a230134604374862";
  const OWN = Object.fromEntries(Object.entries(saved("visits")).filter(([, x]) => Array.isArray(x) && x[0] > 0));                                       // { یاری: [ژمارەی سەردانی خۆم، دوایین ڕۆژ] }
  const fresh = {};                                                        // ژمارەی نوێ کە ئێستا هاتووە
  const visits = g => INSIDE ? Math.max(VIEWS.list[g.id] || 0, fresh[g.id] || 0) : (OWN[g.id] || [0])[0];
  const visit = async g => {
    const today = new Date().toDateString(), [n, last] = OWN[g.id] || [0, ""], first = last !== today;
    if (first) { OWN[g.id] = [n + 1, today]; store("visits", OWN); }
    if (INSIDE && location.protocol === "https:") {
      try { fresh[g.id] = (await (await fetch(`${COUNTER}/${first ? "hit" : "get"}/${SPACE}/${g.id}`, { signal: AbortSignal.timeout(5000), referrerPolicy: "no-referrer", credentials: "omit" })).json()).value || 0; } catch {}
    }
    const box = find("seen"); if (box && box.dataset.id === g.id) box.innerHTML = seenText(g);
  };
  const seenText = g => visits(g) ? `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z"/></svg>${big(visits(g))} ${t("visits")}` : "";
  const mostSeen = n => GAMES.filter(visits).sort((a, b) => visits(b) - visits(a)).slice(0, n);

  // هەر پێوەرێک: چۆن بەهاکەی دەخوێنینەوە و چۆن پیشانی دەدەین
  const SORTS = {
    live:   { text: "byLive",   get: live,            show: g => live(g) ? `${big(live(g))} <small>${t("online")}</small>` : t("unknown") },
    new:    { text: "byNew",    get: g => Date.parse(g.date), show: g => date(g.date.slice(0, 7)) },
    rating: { text: "byRating", get: g => g.rating || 0, show: g => g.rating ? num(`${g.rating}/100`) : t("unknown") },
    sales:  { text: "bySales",  get: copies,          show: g => copies(g) ? `${units(copies(g))}${g.sales[4] === "guess" ? ` <small>${t("estimate")}</small>` : ""}` : t(g.free ? "free" : "unknown") },
    off:    { text: "byOff",    get: off,             show: g => price(g) ? priceTag(g) : t(g.free ? "free" : "unknown") },
    views:  { text: "byViews",  get: visits,          show: g => visits(g) ? `${big(visits(g))} ${t("visits")}` : t("noVisits") },
    awards: { text: "byAwards", get: wins,            show: g => `${num(wins(g))} ${t("trophies")}` },
  };
  const sorted = (list, by) => [...list].sort((a, b) => SORTS[by].get(b) - SORTS[by].get(a));

  /* ٣. پارچەکان کە لە چەند پەڕەیەکدا بەکار دێن */
  const crumbs = list => `<nav class="crumbs">${list.map(([href, text]) => `<a href="#${href}">${text}</a>`).join("")}</nav>`;

  const card = (g, text) => `<a class="cover" href="#g-${g.id}">${cover(g.id)}<b>${name(g)}</b><small>${text}</small></a>`;
  // دوگمەی "4 خەڵات": پەنجەرەیەک دەکاتەوە و دەڵێت خەڵاتەکان چین
  const cups = g => `<button class="cups" data-cups="${g.id}" aria-haspopup="dialog">${wins(g) ? `${num(wins(g))} ${t("trophies")}` : `${num(g.awards.reduce((n, a) => n + a[2].length, 0))} ${t("otherAwards")}`}</button>`;
  const cards = (list, by) => by === "awards" ? `<div class="covers">${list.map(g => g.awards.length ? `<div class="cupped">${card(g, "")}${cups(g)}</div>` : card(g, SORTS.awards.show(g))).join("")}</div>` : `<div class="covers">${list.map(g => card(g, by === "live" && g.hub ? `${big(live(g))} <small>${t("hubShort")}</small>` : SORTS[by].show(g))).join("")}</div>`;

  // "زیاتر ببینە": html لیستێکە و CSS تەنها چەند دانەی یەکەمی پیشان دەدات، تا پەنجە لە دوگمەکە دەدەیت.
  // key ناوی بەشەکەیە، all ژمارەی هەموو دانەکان، few ئەوانەی سەرەتا دیارن (لە style.css بەشی ٩)
  const opened = new Set();                                                // بەشە کراوەکان، بۆ ئەوەی کە گەڕایتەوە هەر کراوە بن
  const spot = key => `${location.hash} ${key}`;
  const arrow = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>`;
  const fold = (key, html, all = 2, few = 1) => {
    if (all <= few) return html;
    const on = opened.has(spot(key));
    return `<div class="fold${on ? " on" : ""}" data-few="${few}">${html}</div><button class="more" data-fold="${key}" data-all="${all}" aria-expanded="${on}"><span>${t(on ? "seeLess" : "seeMore")}</span>${arrow}</button>`;
  };

  // لیستی باشترینەکان: ژمارە، وێنە، ناو، هێڵ، بەها
  const table = (list, by) => {
    const max = by === "rating" ? 100 : Math.max(...list.map(SORTS[by].get));
    return `<ol class="scores">${list.map((g, i) => `<li${by === "awards" ? ' class="cupped"' : ""}><a href="#g-${g.id}">
      <i class="n">${i + 1}</i>${pic(g.id)}
      <span><b>${by === "live" && g.hub ? "<bdi>Call of Duty</bdi>" : name(g)}</b><span class="bar"><span style="width:${SORTS[by].get(g) / max * 100}%"></span></span></span>
      <strong>${by === "awards" ? "" : SORTS[by].show(g)}</strong></a>${by === "awards" ? cups(g) : ""}</li>`).join("")}</ol>`;
  };
  // هەموو یارییەکانی Call of Duty یەک ژمارەیان هەیە، بۆیە تەنها جارێک دەردەکەون
  const ranked = by => sorted(GAMES.filter(g => SORTS[by].get(g) > 0 && !(by === "live" && (g.hub === 2 || g.pair === 2))), by);

  // زمانی ڤیدیۆ، لە تەنیشت ناوی یوتوبەرەکە
  const tag = lang => lang === "no" ? "" : `<i class="tag">${SPOKEN[lang][L]}</i>`;
  const countParts = n => `${num(n)} ${t(n > 10 ? "parts" : "partsFew")}`;

  // لۆگۆی کۆمپانیا، لە logos.js
  const badge = c => LOGOS[c.id] ? `<svg class="badge" viewBox="${LOGOS[c.id][0]}" aria-hidden="true">${LOGOS[c.id][1]}</svg>` : "";

  const studios = (n, line) => `<div class="studios${line ? " row" : ""}">${COMPANIES.slice(0, n).map(c => `
    <a href="#c-${c.id}">${pic(c.games[0].id)}<span class="firm">${badge(c)}<b>${name(c)}</b></span>${FIRMS[c.id] ? `<small>${LANDS[c.land][L]}${comma()}${num(FIRMS[c.id].founded.slice(0, 4))}</small>` : ""}<small>${num(gamesOf(c).length)} ${t("found")}</small></a>`).join("")}</div>`;

  // زنجیرە یارییەکان: بەشەکانی هەر زنجیرەیەک بە ڕیزی دەرچوون. ئەوەی پەڕەی هەبێت g ـی هەیە، ئەوانی تر تەنها ناو و ساڵ
  const partsOf = s => [...s.games.map(gameOf).map(g => ({ g, year: +g.date.slice(0, 4), at: +g.date.slice(0, 4) + (g.date.slice(5, 7) || 6) / 13 })),
    ...s.rest.map(([name, year]) => ({ name, year, at: year + .5 }))].sort((a, b) => a.at - b.at);
  const span = list => { const a = list[0].year, b = list.at(-1).year; return num(a === b ? a : `${a}–${b}`); };
  // وێنەی زنجیرەکە: نوێترین بەش کە نمرەی باش بێت
  const poster = s => { const list = sorted(s.games.map(gameOf), "new").filter(g => !SMALL.includes(g.id)); return list.find(g => g.rating >= 80) || list[0] || gameOf(s.games[0]); };
  const chainCard = s => { const all = partsOf(s); return `<a href="#s-${s.id}">${pic(poster(s).id)}<b>${name(s)}</b><small>${num(all.length)} ${t(all.length > 10 ? "parts" : "partsFew")}${comma()}${span(all)}</small></a>`; };
  const chainCards = list => `<div class="studios">${list.map(chainCard).join("")}</div>`;

  // هەواڵ: نوێترین لە سەرەوەیە. "2026-12-22" دەکات بە "دوێنێ" یان "3 ڕۆژ لەمەوپێش" یان بەروار
  const midnight = d => { const [y, m, day] = d.split("-").map(Number); return new Date(y, m - 1, day); };
  const daysTo = d => Math.round((midnight(d) - new Date().setHours(0, 0, 0, 0)) / 864e5);
  const ago = d => { const n = -daysTo(d); return n === 0 ? t("todayNews") : n === 1 ? t("yesterday") : n > 1 && n < 8 ? `${num(n)} ${t("daysAgo")}` : date(d); };
  const NEWS = [...ARTICLES].sort((a, b) => (b.date || "").localeCompare(a.date || ""));
  NEWS.unshift(...NEWS.splice(NEWS.findIndex(a => a.kind === "news"), 1));  // یەکەم و گەورەترین هەمیشە هەواڵە
  const post = a => `<a href="#a-${a.id}">${pic(a.img)}<span><small>${t(a.kind)}${a.date ? `${comma()}${ago(a.date)}` : ""}</small><h3>${say(a.title)}</h3></span></a>`;
  const posts = list => `<div class="posts">${list.map(post).join("")}</div>`;

  /* نوێکردنەوەی یارییەکان: ناونیشانەکان خۆیان لە Steam دێن (updates.js)، و گۆڕانکارییەکان لە patches.js ڕوون کراونەتەوە */
  const keyOf = link => link.replace(/\/$/, "").split("/").pop();
  const patchesOf = g => {
    const auto = (UPDATES.list[g.id] || []).map(([at, title, link, ver]) => ({ g, at: at * 1000, title: safe(title), ver: safe(ver), key: keyOf(link), url: /^\d+$/.test(link) ? `https://store.steampowered.com/news/app/${g.steam[0]}/view/${link}` : web(link), more: PATCHES[keyOf(link)] }));
    const own = Object.entries(PATCHES).filter(([key, p]) => p.g === g.id && !auto.some(x => x.key === key)).map(([key, p]) => ({ g, at: +midnight(p.date) + 432e5, title: "", ver: p.ver, key, url: p.url || (g.steam ? `https://store.steampowered.com/news/app/${g.steam[0]}/view/${key}` : ""), more: p }));
    return [...auto, ...own].sort((a, b) => b.at - a.at);
  };
  const dayOf = ms => { const d = new Date(ms), two = n => String(n).padStart(2, "0"); return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`; };
  const latest = () => GAMES.flatMap(g => patchesOf(g).slice(0, 1)).sort((a, b) => b.at - a.at);
  // ڕوونکراوە: گۆڕانکارییەکان بە زمانی خۆت. ئەوانی تر: ناونیشانی فەرمی بە ئینگلیزی، لەگەڵ لینک
  const verOf = x => x.more && x.more.ver || x.ver;
  const patchBox = (x, full) => `<article class="patch"><h3>${verOf(x) ? `<bdi class="ver">${verOf(x)}</bdi>` : ""}<small>${ago(dayOf(x.at))}</small></h3>
    ${x.more ? `<p>${say(x.more.sum)}</p>${full ? `<ul>${x.more.list[L].map(y => `<li>${say([y, y, y, y])}</li>`).join("")}</ul>` : ""}` : `<p lang="en"><bdi>${x.title}</bdi></p>${full ? `<p class="note">${t("notYet")}</p>` : ""}`}
    ${full && x.url ? `<a href="${x.url}" target="_blank" rel="noopener">${t("fullNotes")}</a>` : ""}</article>`;
  const patchRow = x => `<a class="up" href="#p-${x.g.id}">${pic(x.g.id)}<span><small>${ago(dayOf(x.at))}${verOf(x) ? `${comma()}<bdi>${verOf(x)}</bdi>` : ""}</small><b>${name(x.g)}</b>${x.more ? `<span>${say(x.more.sum)}</span>` : `<span lang="en"><bdi>${x.title}</bdi></span>`}</span></a>`;
  // ئاگاداری: یارییەکانی لیستی من کە لە دوای دوایین سەردانت نوێ کراونەتەوە
  const mineNew = () => { const since = +store("seenUpdates") || Date.now() - 12096e5, ids = new Set([...MINE.love, ...MINE.want, ...MINE.played]); return latest().filter(x => ids.has(x.g.id) && x.at > since); };

  /* یارییە داهاتووەکان */
  const exact = x => x.date.length === 10;
  const coming = () => SOON.filter(x => !exact(x) || daysTo(x.date) >= 0);  // کە دەرچوو، لە لیستەکە لادەچێت
  const soonOf = id => SOON.find(x => x.id === id);
  const when = x => exact(x) ? date(x.date) : x.date.length > 4 ? `${t(x.date.slice(5))} ${num(x.date.slice(0, 4))}` : num(x.date);
  const left = x => { const n = daysTo(x.date); return n > 0 ? `<b class="n">${n}</b> ${t(n === 1 ? "dayLeft" : "daysLeft")}` : t(n ? "outNow" : "outToday"); };
  const soonCard = x => `<a class="next" href="#u-${x.id}"><span class="shot">${pic(x.id)}<span class="left">${exact(x) ? left(x) : when(x)}</span></span><b>${name(x)}</b><small>${exact(x) ? `${when(x)}${comma()}` : ""}<bdi>${x.by}</bdi></small></a>`;

  /* لیستی من: لەسەر ئامێرەکە پاشەکەوت دەکرێت */
  const MINE = Object.fromEntries(["love", "want", "played"].map(k => [k, strings(saved("mine")[k])]));
  const MARKS = {
    love:   "M12 20.5 4.6 13a4.8 4.8 0 0 1 0-6.8 4.8 4.8 0 0 1 6.8 0l.6.6.6-.6a4.8 4.8 0 0 1 6.8 0 4.8 4.8 0 0 1 0 6.8z",
    want:   "M12 5v14M5 12h14",
    played: "m5 12.5 4.5 4.5L19 7.5",
  };
  const marks = (id, keys) => `<div class="marks">${keys.map(k => `<button data-mark="${k}" data-id="${id}" aria-pressed="${MINE[k].includes(id)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${MARKS[k]}"/></svg><span>${t(k)}</span></button>`).join("")}</div>`;
  const mineCount = () => new Set(Object.values(MINE).flat()).size;

  // ڕیزێک کە لە مۆبایل بە لادا دەڕوات، و لە شاشەی گەورە وەک خۆیەتی
  const row = (kind, cards) => `<div class="${kind} row" tabindex="-1">${cards.join("")}</div>`;
  // سێ لینکی سەرەوەی پەڕەی یارییەکان، داهاتوو و داشکاندن
  const chipRow = (at, list) => `<nav class="chips">${list.map(([to, text]) => `<a href="#${to}"${to === at ? ' aria-current="page"' : ""}>${t(text)}</a>`).join("")}</nav>`;
  const chips = at => chipRow(at, [["games", "games"], ["soon", "soonShort"], ["deals", "deals"]]);
  const newsChips = at => chipRow(at, [["articles", "articles"], ["updates", "updatesShort"], ["ps", "psName"], ["xbox", "xboxName"], ["tga", "tgaName"]]);

  // وێنەی گەورەی سەرەوەی پەڕە، لەگەڵ ناو و دەقێکی کورت لەسەری
  const hero = (id, title, text, long) => `<section class="hero${SMALL.includes(id) ? " small" : ""}${long ? " long" : ""}">${wide(id)}<div class="over">${SMALL.includes(id) ? cover(id) : ""}<h1>${title}</h1>${text ? `<p>${text}</p>` : ""}</div></section>`;

  // یەکەم ڕستەی ناساندنەکە
  /* intro.js و pc.js گەورەن، بۆیە دوای یەکەم پیشاندان دێن (loadFile): پەڕەکە زووتر دەردەکەوێت و پاشان late() دەقەکانیان تێدەکات */
  const intro = g => typeof INTRO === "undefined" ? "" : say(INTRO[g.id]);
  const line = g => intro(g).match(/^.*?[.؟?!](?=\s|$)/)?.[0] || intro(g);
  const needs = g => {
    if (typeof PC === "undefined") return "";
    const pc = PC[g.id], need = (label, i) => pc.min[i] && `<div><h3>${t(label)}</h3><p>${`<bdi>${pc.min[i]}</bdi>`}</p>${pc.rec ? `<p><bdi>${pc.rec[i]}</bdi></p>` : ""}</div>`;
    return pc ? `<div class="needs"><div><h3></h3><p>${t("min")}</p>${pc.rec ? `<p>${t("rec")}</p>` : ""}</div>
        ${["cpu", "gpu", "ram", "disk"].map(need).filter(Boolean).join("")}</div>` : `<p class="lead">${t(g.steam ? "noneeds" : /PC/.test(g.on) ? "notsteam" : /DOS/.test(g.on) ? "olddos" : "nopc")}</p>`;
  };
  const LATE = { line, intro, needs };
  const late = () => document.querySelectorAll("[data-late]").forEach(e => { const [what, id] = e.dataset.late.split(" "), g = gameOf(id); if (g) e.innerHTML = LATE[what](g); });
  const scene = g => `${wide(g.id)}<span class="over"><b>${name(g)}</b><span data-late="line ${g.id}">${line(g)}</span></span>`;

  // سەردێڕی بەشێک، لەگەڵ لینکی "هەمووی ببینە"
  const head = (title, link) => `<div class="head"><h2>${t(title)}</h2><a href="#${link}">${t("seeAll")}</a></div>`;

  const searchBox = `<input id="q" name="q" type="search" autocomplete="off" placeholder="" aria-label="">`;

  // لیستێک کە لە شوێنی خۆی دەکرێتەوە. what ناوی لیستەکەیە، و ئەوەی بەهای نییە (null) سەردێڕی بەشێکە
  // لیستی زۆر درێژ خانەیەکی گەڕانی لە سەرەوە هەیە
  const pop = (what, list, now, label) => `<button class="open" id="${what}" aria-expanded="false"${label ? ` aria-label="${label}: ${list.find(x => x[0] === now)[1]}"` : ""}><span dir="auto">${list.find(x => x[0] === now)[1]}</span>${arrow}</button>
    <div class="list">${list.length > 40 ? `<input type="search" class="seek" autocomplete="off" placeholder="${t("seek")}" aria-label="${t("seek")}">` : ""}${list.map(([v, text], i) => v === null ? `<p>${text}</p>` : `<button data-pick="${what}" data-v="${v}" aria-pressed="${v === now}" style="--i:${Math.min(i, 9)}">${text}</button>`).join("")}</div>`;
  const field = (what, list, now, label) => `<div class="pop field">${pop(what, list, now, label)}</div>`;

  const GLASS = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM15.5 15.5 21 21"/></svg>`;

  // نیشانەکانی سەرەوە: هەریەکەیان جوڵەی خۆی هەیە (style.css). glow: تیشکێک بەسەریاندا تێدەپەڕێت
  const icon = (kind, inner) => `<svg class="${kind}" viewBox="0 0 24 24" aria-hidden="true">${inner}</svg><span class="ring"></span>`;
  const LENS = icon("lens", `<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.3 15.3 20.5 20.5"/><path class="lit" d="M7.3 9.9a3.4 3.4 0 0 1 2.6-2.7"/>`), RIBBON = icon("ribbon", `<path class="lit" d="M6 3h12v18l-6-4.5L6 21z"/><path d="M6 3h12v18l-6-4.5L6 21z"/>`);
  const GLOBE = icon("globe", `<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><ellipse cx="12" cy="12" rx="9" ry="9"/><ellipse cx="12" cy="12" rx="9" ry="9"/>`);
  const glow = (...all) => all.forEach((b, n) => { if (b.matches(".go")) { b.classList.remove("go"); b.getBoundingClientRect(); } b.style.setProperty("--n", n); b.classList.add("go"); clearTimeout(b.rest); b.rest = setTimeout(() => b.classList.remove("go"), 1700 + n * 130); });

  /* ٤. ئەوەی بەکارهێنەر هەڵیبژاردووە */
  const F = { q: "", genre: "", mode: "", studio: "", sort: "live", free: false };  // فلتەرەکانی پەڕەی یارییەکان
  const STEP = 24;                                                         // هەر جارێک چەند یاری لە پەڕەی یارییەکان زیاد دەبێت
  let shown = STEP;
  let rank = "live";                                                       // جۆری ڕیزبەندی
  const duel = ["gta-5", "rdr-2"];                                         // دوو یارییەکەی بەراورد
  const SHOW = ["rdr-2", "tsushima", "cyberpunk-2077", "god-of-war", "battlefield-6", "elden-ring"];
  let now = 0;                                                             // کام یاری لە سەرەوەیە

  /* ٥. پەڕەکان */
  const RANKS = ["live", "rating", "awards", "sales"];
  const rankText = () => `${rank === "live" ? `${t("steam")}${comma()}${liveTime()}. ` : rank === "awards" ? `${t("tgaWins")}. ` : rank === "rating" ? `${t("critics")}. ` : ""}${rank === "rating" ? "" : t("rankNote")}`;

  // few: چەند دانە سەرەتا دیارن، ئەوانی تر بە "زیاتر ببینە"
  const ranks = (n, few = n) => `${fold("best", table(ranked(rank).slice(0, n), rank), n, few)}<p class="note">${rankText()}</p>`;

  // پەڕەی سەرەکی: پەنجە لە سەردێڕەکە بدە و جۆری ڕیزبەندییەکە بگۆڕە
  const best = () => `<div class="head"><h2 class="pop">${pop("best", RANKS.map(k => [k, t(k === "live" ? "top" : SORTS[k].text)]), rank)}</h2><a href="#rankings">${t("seeAll")}</a></div>
    <div id="ranked">${ranks(6, 3)}</div>`;

  // ڤیدیۆ نیوەچڵەکان: دوایین سەیرکراو لە سەرەوە
  const halfway = () => {
    const at = {};
    Object.entries(WATCH).forEach(([id, list]) => list.forEach((w, i) => at[w[2].slice(0, 11)] = [gameOf(id), w, i]));
    return Object.entries(WATCHED).filter(([first]) => at[first]).sort((a, b) => (b[1].when || 0) - (a[1].when || 0)).map(([first, old]) => [...at[first], old]);
  };
  const halfCard = ([g, [x, , , n], i, old]) => `<a class="next" href="#v-${i}-${g.id}"><span class="shot play">${pic(g.id)}${n ? `<span class="left">${t("part")} <b class="n">${old.i + 1}</b> ${t("outOf")} ${n}</span>` : ""}</span><b>${name(g)}</b><small>${who(x)}</small></a>`;

  const home = () => {
    const half = halfway().slice(0, 6), cheap = sorted(GAMES.filter(g => off(g) >= 20 && g.rating >= 85), "off").slice(0, 12), soon = coming().filter(exact).slice(0, 6), news = mineNew();
    return `
    <section class="hero first"><a class="screen" href="#g-${SHOW[now]}">${scene(gameOf(SHOW[now]))}</a>
      <div class="picks${play ? " auto" : ""}">${SHOW.map((id, i) => `<button data-show="${i}" aria-pressed="${i === now}" aria-label="${gameOf(id).name}">${pic(id)}</button>`).join("")}</div></section>
    <section class="find"><h1>${t("tagline")}</h1><button class="fake" data-ask>${GLASS}<span>${t("ask")}</span></button></section>
    ${news.length ? `<section class="alert"><a href="#updates"><i></i><span><b>${num(news.length)} ${t("mineUpdated")}</b><small>${news.slice(0, 3).map(x => name(x.g)).join(comma())}</small></span>${arrow}</a></section>` : ""}
    ${half.length ? `<section>${head("resume", "mine")}${row("nexts", half.map(halfCard))}</section>` : ""}
    <section><div class="head"><h2>${t("watchKurd")}</h2><a href="#games" data-see="kurd">${t("seeAll")}</a></div>
      ${row("covers", sorted(kurdish, "new").slice(0, 12).map(g => card(g, WATCH[g.id].filter(isKurdish).slice(0, 2).map(w => who(w[0])).join(comma()))))}</section>
    <section>${head("latest", "articles")}${newsChips("")}${posts(NEWS.slice(0, 4))}</section>
    <section>${head("updates", "updates")}<div class="ups">${latest().slice(0, 4).map(patchRow).join("")}</div></section>
    <section>${best()}</section>
    ${soon.length ? `<section>${head("soon", "soon")}${row("nexts", soon.map(soonCard))}</section>` : ""}
    ${cheap.length ? `<section>${head("deals", "deals")}${row("covers", cheap.map(g => card(g, priceTag(g))))}</section>` : ""}
    <section>${head("chainsAll", "chains")}${row("studios", SERIES.slice(0, 12).map(chainCard))}</section>
    <section>${head("fresh", "games")}${row("covers", sorted(GAMES, "new").slice(0, 12).map(g => card(g, SORTS.new.show(g))))}</section>
    <section>${head("companies", "companies")}${studios(6, true)}</section>`;
  };

  const games = () => `<section><h1>${t("games")}</h1>${chips("games")}
    <div class="filters">
      ${searchBox}
      ${field("genre", [["", t("allGenres")], ...Object.keys(GENRES).map(k => [k, GENRES[k][L]])], F.genre, t("genre"))}
      ${field("mode", [["", t("allModes")], ["story", t("onlyStory")], ["multi", t("onlyMulti")], ["kurd", t("onlyKurd")]], F.mode, t("mode"))}
      ${field("studio", [["", t("allStudios")], ...COMPANIES.map(c => [c.id, c.name])], F.studio, t("maker"))}
      ${field("sort", Object.keys(SORTS).map(k => [k, t(SORTS[k].text)]), F.sort, t("sort"))}
      <label class="check"><input type="checkbox" id="free"${F.free ? " checked" : ""}> ${t("onlyFree")}</label>
    </div>
    <div id="list" aria-live="polite"></div></section>`;

  // پیتەکان یەک دەخەین بۆ ئەوەی گەڕان بە کیبۆردی عەرەبی و کوردی هەردوو کار بکات
  const plain = s => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f'’:.\u200c]/g, "")
    .replace(/[يىێ]/g, "ی").replace(/ك/g, "ک").replace(/[هةە]/g, "ه").replace(/ڵ/g, "ل").replace(/ڕ/g, "ر").replace(/[ۆؤ]/g, "و")
    .replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[۰-۹]/g, d => "۰۱۲۳۴۵۶۷۸۹".indexOf(d));

  const drawList = more => {
    if (!more) shown = STEP;
    const words = plain(F.q).split(/\s+/).filter(Boolean);
    const list = sorted(GAMES.filter(g => {
      const text = plain(`${g.name} ${g.by || g.c.name} ${AKA[g.id]} ${GENRES[g.genre].join(" ")} ${(WATCH[g.id] || []).map(w => (WHO[w[0]] || [w[0]]).join(" ")).join(" ")}`);
      return words.every(w => text.includes(w)) && (!F.genre || g.genre === F.genre) && (!F.mode || (F.mode === "kurd" ? kurdish.includes(g) : MODE[g.id] !== (F.mode === "story" ? "multi" : "story"))) && (!F.studio || gamesOf(COMPANIES.find(c => c.id === F.studio)).includes(g)) && (!F.free || g.free);
    }), F.sort);
    swap(find("list"), list.length
      ? `<p class="note">${num(list.length)} ${t("found")}</p>${cards(list.slice(0, shown), F.sort)}${list.length > shown ? `<button class="more" id="next"><span>${t("seeMore")}</span>${arrow}</button>` : ""}`
      : `<div class="empty"><p>${t("nothing")}</p><button id="clear" class="button">${t("clear")}</button></div>`);
  };

  const soonPage = () => {
    const list = coming(), dated = list.filter(exact), rest = list.filter(x => !exact(x));
    return `<section><h1>${t("soon")}</h1>${chips("soon")}<p class="lead">${t("soonText")}</p>
      <div class="nexts">${dated.map(soonCard).join("")}</div>
      ${rest.length ? `<h2 class="gap">${t("noDay")}</h2><div class="nexts">${rest.map(soonCard).join("")}</div>` : ""}</section>`;
  };

  // ڕۆژ، کاتژمێر و خولەک. هەر خولەکێک نوێ دەبێتەوە
  const countdown = x => {
    const ms = midnight(x.date) - Date.now();
    if (ms <= 0) return `<p class="lead">${left(x)}</p>`;
    return [[ms / 864e5, "daysLeft"], [ms / 36e5 % 24, "hoursLeft"], [ms / 6e4 % 60, "minsLeft"]].map(([n, text]) => `<div><strong class="n">${Math.floor(n)}</strong><span>${t(text)}</span></div>`).join("");
  };
  const upcoming = x => {
    const chain = SERIES.find(s => s.id === x.series), kin = chain ? partsOf(chain).filter(p => p.g).map(p => p.g) : [];
    const steam = x.steam && `https://store.steampowered.com/app/${x.steam}/`;
    return `${hero(x.id, name(x), when(x))}<section class="game">
      ${crumbs([["soon", t("soon")]])}
      ${exact(x) ? `<div class="count" id="count">${countdown(x)}</div>` : ""}
      <div class="intro"><div><p class="lead">${say(x.about)}</p>${marks(x.id, ["love", "want"])}</div>
        <dl>${[["released", when(x)], ["maker", `<bdi>${x.by}</bdi>`], ["platforms", `<bdi>${x.on}</bdi>`], ...(chain ? [["chains", `<a href="#s-${chain.id}">${name(chain)}</a>`]] : [])].map(([k, v]) => `<div><dt>${t(k)}</dt><dd>${v}</dd></div>`).join("")}</dl></div>
      <h2>${t("trailer")}</h2>${INSIDE ? `<button class="film-box play" data-trailer="${x.trailer}" aria-label="${t("trailer")}">${pic(x.id)}</button>` : `<a class="film-box play" href="${YT}/watch?v=${x.trailer}" target="_blank" rel="noopener" aria-label="${t("onTube")}">${pic(x.id)}</a>`}
      ${kin.length ? `<h2>${t("before2")}</h2>${fold("kin", cards(sorted(kin, "new"), "new"), kin.length, 4)}` : ""}
      ${sources([...(x.src ? [[t("dateFrom"), x.src]] : []), ...(steam ? [[t(x.src ? "images" : "dateFrom"), steam]] : []), [t("trailer"), `${YT}/watch?v=${x.trailer}`]])}
    </section>`;
  };

  const soldNote = () => `${t("dealsText")} ${t("updated")}: ${liveTime({ id: "" }, LIVE.sold)}.`;
  // یاریی بەخۆڕایی ئەمڕۆ لە Epic Games
  const epicNow = () => {
    const now = Date.now() / 1000, list = (UPDATES.epic || []).filter(x => x[2] > now), time = at => { const d = new Date(at * 1000); return `${date(dayOf(at * 1000)).replace(/ \d{4}$/, "")} ${num(`${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`)}`; };
    return list.length ? `<div class="gift"><h2>${t("epicFree")}</h2>${list.map(([title, from, until]) => `<p><b>${/^Mystery/.test(title) ? t("mystery") : `<bdi>${safe(title)}</bdi>`}</b><small>${from <= now ? `${t("until2")} ${time(until)}` : `${t("from2")} ${time(from)}`}</small></p>`).join("")}<a href="https://store.epicgames.com/free-games" target="_blank" rel="noopener">${t("epicOpen")}</a></div>` : "";
  };
  const deals = () => {
    const list = GAMES.filter(off).sort((a, b) => off(b) - off(a) || (b.rating || 0) - (a.rating || 0)), free = sorted(GAMES.filter(g => g.free), "live");
    return `<section><h1>${t("deals")}</h1>${chips("deals")}<p class="lead">${soldNote()}</p>
      ${epicNow()}
      ${list.length ? fold("deals", cards(list, "off"), list.length, 12) : `<div class="empty"><p>${t("noDeals")}</p></div>`}
      <h2 class="gap">${t("alwaysFree")} <small>${num(free.length)}</small></h2>${fold("free", cards(free, "live"), free.length, 4)}</section>`;
  };

  const minePage = () => {
    const half = halfway(), any = half.length || mineCount();
    const part = key => {
      const list = MINE[key].map(id => gameOf(id) || soonOf(id)).filter(Boolean).reverse(), old = list.filter(x => x.c), next = list.filter(x => !x.c);
      return list.length ? `<h2 class="gap">${t(key)} <small>${num(list.length)}</small></h2>${next.length ? `<div class="nexts">${next.map(soonCard).join("")}</div>` : ""}${old.length ? `<div class="covers">${old.map(g => card(g, price(g) ? priceTag(g) : date(g.date.slice(0, 4)))).join("")}</div>` : ""}` : "";
    };
    return `<section class="mine"><h1>${t("mine")}</h1><p class="lead">${t("mineText")}</p>
      ${half.length ? `<h2 class="gap">${t("resume")} <small>${num(half.length)}</small></h2><div class="nexts">${half.map(halfCard).join("")}</div>` : ""}
      ${["love", "want", "played"].map(part).join("")}
      ${any ? "" : `<div class="empty"><p>${t("mineEmpty")}</p><a class="button" href="#games">${t("games")}</a></div>`}</section>`;
  };

  const companies = () => `<section><h1>${t("companies")}</h1>${studios()}</section>`;

  // زنجیرە یاری: هەموو زنجیرەکان، لەگەڵ گەڕان
  const chainList = q => {
    const words = plain(q).split(/\s+/).filter(Boolean);
    const list = SERIES.filter(s => { const text = plain(`${s.name} ${s.games.map(id => `${gameOf(id).name} ${AKA[id]}`).join(" ")} ${s.rest.map(x => x[0]).join(" ")}`); return words.every(w => text.includes(w)); });
    return list.length ? words.length ? chainCards(list) : fold("chains", chainCards(list), list.length, 12) : `<div class="empty"><p>${t("noChain")}</p></div>`;
  };
  const chains = () => `<section><h1>${t("chainsAll")}</h1><p class="lead">${t("chainsText")}</p>
    <input id="sq" type="search" autocomplete="off" placeholder="${t("seekChain")}" aria-label="${t("seekChain")}">
    <p class="note">${num(SERIES.length)} ${t("chainsCount")}</p><div id="chainlist" aria-live="polite">${chainList("")}</div></section>`;

  const chain = s => {
    const all = partsOf(s), main = poster(s);
    const row = ({ g, name: title, year }) => g
      ? `<li><a href="#g-${g.id}">${num(year)}${pic(g.id)}<span><b>${name(g)}</b><small>${[name(g.c), g.rating && num(`${g.rating}/100`)].filter(Boolean).join(comma())}</small></span></a></li>`
      : `<li><div>${num(year)}<i></i><span><b><bdi>${title}</bdi></b></span></div></li>`;
    return `${hero(main.id, name(s), `${num(all.length)} ${t(all.length > 10 ? "parts" : "partsFew")}${comma()}${span(all)}`)}<section class="game">
      ${crumbs([["chains", t("chainsAll")]])}<p class="lead">${say(s.about)}</p>
      <h2>${t("inOrder")}</h2>${fold("parts", `<ol class="line">${all.map(row).join("")}</ol>`, all.length, 12)}
      <p class="note">${t("chainNote")}</p>
    </section>`;
  };

  // سەرچاوەکان: [ناو، لینک]
  const sources = list => `<h2>${t("sources")}</h2>${fold("sources", `<ul class="sources">${list.map(([text, url]) => `<li>${text}: <a href="${url}" target="_blank" rel="noopener"><bdi>${new URL(url).hostname.replace("www.", "")}</bdi></a></li>`).join("")}</ul>`, list.length, 4)}`;
  // rest تەنها دوای "زیاتر ببینە" دەردەکەوێت
  const box = (title, value, text, rest) => `<div><h3>${title}</h3><strong>${value}</strong>${text ? `<p>${text}</p>` : ""}${rest ? `<p class="rest">${rest}</p>` : ""}</div>`;

  // پارە: 0.424 تریلیۆن دەکات بە 424 ملیار
  const cash = (n, of, kind) => {
    const steps = ["mn", "bn", "tn"], low = Math.abs(n) < 1 && of !== "mn";
    return `${num(+(Math.abs(n) * (low ? 1000 : 1)).toFixed(2))} ${SCALE[low ? steps[steps.indexOf(of) - 1] : of][L]} ${MONEY[kind][L]}`;
  };
  const age = d => { const [y, m = 1, day = 1] = d.split("-").map(Number), n = new Date(); return n.getFullYear() - y - (n < new Date(n.getFullYear(), m - 1, day)); };

  const company = c => {
    const about = crumbs([["companies", t("companies")]]);
    // کۆمەڵەی ستۆدیۆکانی تر: کۆمپانیا نییە، بۆیە تەنها یارییەکان و ناوی دروستکەرەکانیان
    if (!FIRMS[c.id]) { const own = sorted(gamesOf(c), "rating"); return `${hero(c.games[0].id, name(c), `${num(own.length)} ${t("found")}`)}<section class="game">${about}<p class="lead">${t("othersText")}</p>
      ${fold("games", `<div class="covers">${own.map(g => card(g, `<bdi>${g.by}</bdi>${comma()}${num(g.date.slice(0, 4))}`)).join("")}</div>`, own.length, 12)}</section>`; }
    const f = FIRMS[c.id], m = f.money, [n, when, , how] = f.staff || [];
    const word = { about: "approx", over: "over" };
    const latin = x => x && `<bdi>${x}</bdi>`;
    const facts = [["fullName", latin(f.full)], ["owner", say(f.owner)], ["kind", t(f.kind)], ["market", latin(f.market)], ["born", date(f.founded)], ["founders", latin(f.by)],
      ["boss", latin(f.boss)], ["hq", say(f.hq)], ["series", latin(f.series)], ["products", latin(f.products)], ["teams", latin(f.studios)], ["oldNames", latin(f.old)],
      ["website", `<a href="${f.site}" target="_blank" rel="noopener"><bdi>${new URL(f.site).hostname.replace("www.", "")}</bdi></a>`]].filter(x => x[1]);
    const care = !m ? [] : [m.who && `${t("alone")} ${t("group")} <bdi>${m.who}</bdi>`, m.guess && t("guess")];   // ئەمە هەمیشە دیارە، بۆ ئەوەی ژمارەکە بە هەڵە تێنەگەیت
    const income = !m ? [] : [m.note && say(m.note),
      m.usd && `${t("approx")} ${cash(m.usd, "bn", "usd")}`,
      m.net && `${t(m.net < 0 ? "loss" : "profit")}: ${cash(m.net, m.of, m.in)}`, `${t("yearTo")} ${date(m.to)}`];

    const own = sorted(gamesOf(c), "new");

    return `${hero(c.games[0].id, `${badge(c)}${name(c)}`, `${LANDS[c.land][L]}${comma()}${t("since")} ${num(f.founded.slice(0, 4))}`)}<section class="game">
      ${about}<p class="lead">${say(f.about)}</p>
      <h2>${t("numbers")}</h2>${fold("numbers", `<div class="figures">
        ${!m ? box(t("revenue"), "—", t("norevenue")) : box(t("revenue"), `${m.over ? `${t("over")} ` : m.guess ? `${t("approx")} ` : ""}${cash(m.n, m.of, m.in)}`, care.filter(Boolean).join("<br>"), income.filter(Boolean).join("<br>"))}
        ${n ? box(t("staff"), `${how ? `${t(word[how])} ` : ""}${big(n)}`, "", `${t("asof")} ${date(when)}`) : box(t("staff"), "—", t("nostaff"))}
        ${box(t("age"), `${num(age(f.founded))} ${t("years")}`, "", `${t("born")}: ${date(f.founded)}`)}
      </div>`)}
      <h2>${t("itsGames")} <small>${num(own.length)}</small></h2>${fold("games", `<div class="covers">${own.map(g => card(g, `${num(g.date.slice(0, 4))}${g.rating ? `${comma()}${SORTS.rating.show(g)}` : ""}`)).join("")}</div>`, own.length, 4)}
      <h2>${t("facts")}</h2>${fold("facts", `<dl class="facts">${facts.map(([k, v]) => `<div><dt>${t(k)}</dt><dd>${v}</dd></div>`).join("")}</dl>`, facts.length, 4)}
      <h2>${t("history")}</h2>${fold("history", `<ol class="history">${f.past.map(([y, ...text]) => `<li>${num(y)}<p>${say(text)}</p></li>`).join("")}</ol>`, f.past.length, 2)}
      ${sources([...(m ? [[t("revenue"), m.src]] : []), ...(f.staff ? [[t("staff"), f.staff[2]]] : []), ...(f.ownerSrc ? [[t("owner"), f.ownerSrc]] : []),
        ...(f.more || []).map(u => [t("news2"), u]), [t("general"), WIKI + f.wiki]])}
    </section>`;
  };

  const awardLink = a => a[3] || `https://thegameawards.com/${a[1] === 2026 ? "winners/game-of-the-year" : `rewind/year-${a[1]}`}`;

  const pictures = g => g.art ? g.art : SHOTS[g.id] ? `https://store.steampowered.com/app/${g.req || (g.steam || [252950])[0]}` : `https://www.metacritic.com/game/${g.mc}/`;

  /* لەسەر کام ئامێر بەردەستە. یاریی PS4 لەسەر PS5 کار دەکات و یاریی Xbox One لەسەر Xbox Series X|S. لە یارییەکانی Xbox 360 تەنها ئەوانەی لەم لیستەدان
     لەسەر ئامێرە نوێیەکان کار دەکەن (لیستی فەرمیی Microsoft، پشکنراو لە کانوونی یەکەمی 2026) */
  const OLD360 = new Set(["gta-4", "max-payne-3", "bully", "cod-4", "cod-waw", "cod-mw2", "cod-bo1", "cod-mw3", "cod-bo2", "witcher-2", "half-life-2", "tf-2", "portal-1", "portal-2", "left-4-dead-2", "gears-1", "fallout-3", "fallout-nv", "battlefield-3", "dead-space-2", "pvz", "ac-1", "splinter-cell", "mk-9", "arkham-origins", "cod-2"]);
  const MAKERS = [["PlayStation", /^PS/, "PS"], ["Xbox", /^Xbox/, ""], ["Nintendo", /^(Switch|Wii|DS|3DS)/, ""], ["PC", /^(PC|Mac)/, ""], ["mobile", /^(Mobile|iPhone|iPad|Android)/, ""]];
  const devices = g => {
    const all = g.on.split(", "), has = x => all.includes(x), left = all.filter(x => !MAKERS.some(m => m[1].test(x)));
    const order = ["PS5", "PS4", "PS3", "PS2", "PS1", "PS Vita", "PSP", "Xbox Series X|S", "Xbox One", "Xbox 360", "Xbox (2001)", "Switch 2", "Switch"], at = x => (order.indexOf(x) + 1) || 99;
    const also = maker => maker === "PlayStation" && has("PS4") && !has("PS5") ? t("onPs5") : maker !== "Xbox" || has("Xbox Series X|S") ? "" : has("Xbox One") ? t("onSeries") : OLD360.has(g.id) ? t("onNewXbox") : "";
    const line = (label, list, note) => list.length ? `<li><b>${label}</b><span>${list.sort((a, b) => at(a) - at(b)).map(x => `<i><bdi>${x === "PC" ? "Windows" : x === "Mobile" ? "iPhone, Android" : x.replace(/^PS(\d)$/, "PlayStation $1").replace("PS Vita", "PlayStation Vita")}</bdi></i>`).join("")}${note ? `<small>${note}</small>` : ""}</span></li>` : "";
    return `<ul class="devices">${MAKERS.map(([maker, re]) => line(maker === "mobile" ? t("phones") : `<bdi>${maker}</bdi>`, all.filter(x => re.test(x)), also(maker))).join("")}${line(t("oldMachines"), left)}</ul>`;
  };

  const game = g => {
    const s = g.sales, users = s && s[1] === "users";
    const links = [
      ...(live(g) ? [[t("players"), `https://store.steampowered.com/app/${g.steam[0]}`]] : []),
      ...(s ? [[t(users ? "audience" : "sales"), s[3]]] : []),
      ...(g.rating ? [[t("rating"), `https://www.metacritic.com/game/${g.mc}/`]] : []),
      ...g.awards.map(a => [`<bdi>${a[0]} ${a[1]}</bdi>`, awardLink(a)]),
      [t("images"), pictures(g)],
      ...((g.req || g.steam) && (typeof PC === "undefined" || PC[g.id]) ? [[t("needs"), `https://store.steampowered.com/app/${g.req || g.steam[0]}`]] : []),
    ];
    const kin = g.chain ? partsOf(g.chain).filter(x => x.g && x.g.id !== g.id).map(x => x.g) : [];   // بەشەکانی تری هەمان زنجیرە
    const more = GAMES.filter(x => x.c.id === g.c.id && x.id !== g.id && !kin.includes(x));
    const prizes = g.awards.flatMap(a => a[2].map(p => `<li><b>${say(PRIZES[p])}</b><small><bdi>${a[0]}</bdi> ${num(a[1])}</small></li>`));

    const shots = Array.from({ length: SHOTS[g.id] }, (_, i) => `<img src="img/${g.id}-${i + 1}.webp" width="1100" height="619" alt="" loading="lazy">`);

    // ڤیدیۆی تەواوی یارییەکە، و ناودارەکانی. لینکەکان یەکسەر لە YouTube یان Twitch دەکرێنەوە
    const out = (url, inside) => `<li><a href="${url}" target="_blank" rel="noopener">${inside}</a></li>`;
    const watch = (WATCH[g.id] || []).map(([x, lang, id, n, some], i) => {
      const old = WATCHED[id.slice(0, 11)], left = old && old.at[old.id];
      return `<li><a href="#v-${i}-${g.id}"><span class="play">${pic(g.id)}</span><span><b>${who(x)}${tag(lang)}</b>
      <small>${[lang === "no" && SPOKEN.no[L], n && countParts(n), !INSIDE && "<bdi>YouTube</bdi>"].filter(Boolean).join(comma()) || t("oneVideo")}</small>${some ? `<small>${t(some === "online" ? "netOnly" : "someOf")}</small>` : ""}
      ${old ? `<small class="back">${t("goOn")}: ${[n && `${t("part")} ${num(old.i + 1)}`, left > 0 && clock(left)].filter(Boolean).join(comma()) || t("again")}</small>` : ""}</span></a></li>`;
    });
    const stars = (STARS[g.id] || []).map(([x, job, id, lang = "en"]) => out(/^http/.test(id) ? id : `https://www.youtube.com/@${id}`, `<b>${who(x)}${tag(lang)}</b><small>${JOBS[job][L]}${comma()}<bdi>${/twitch/.test(id) ? "Twitch" : "YouTube"}</bdi></small>`));

    const ups = patchesOf(g);
    return `${hero(g.id, name(g), `${MODES[MODE[g.id]][L]}<span class="seen" id="seen" data-id="${g.id}">${seenText(g)}</span>`)}<section class="game">
      ${crumbs([["companies", t("companies")], [`c-${g.c.id}`, name(g.c)]])}
      <div class="intro"><div><p class="lead" data-late="intro ${g.id}">${intro(g)}</p>${marks(g.id, ["love", "want", "played"])}<button class="button" data-duel="${g.id}">${t("vs")}</button></div>
        <dl>${[["maker", g.by ? `<bdi>${g.by}</bdi>` : `<a class="firm" href="#c-${g.c.id}">${badge(g.c)}${name(g.c)}</a>`], ...(g.chain ? [["chains", `<a href="#s-${g.chain.id}">${name(g.chain)}</a>`]] : []), ["released", date(g.date)], ["genre", GENRES[g.genre][L]], ["platforms", `<bdi>${g.on}</bdi>`], ["price", g.free ? t("free") : price(g) ? priceTag(g) : t("paid")]]
          .map(([k, v]) => `<div><dt>${t(k)}</dt><dd>${v}</dd></div>`).join("")}</dl></div>

      ${watch.length ? `<h2>${t(MODE[g.id] === "multi" ? "videos" : "watch")}</h2><ul class="watch">${watch.join("")}</ul>` : ""}

      <h2>${t("numbers")}</h2><div class="figures">
        ${live(g) ? box(t("players"), big(live(g)), `${t("steam")}${comma()}${liveTime(g)}${g.hub ? `<br>${t("hub")}` : g.pair ? `<br>${t("pair")}` : ""}`) : box(t("players"), "—", t(g.steam ? "steamless" : "nolive"))}
        ${s ? box(t(users ? "audience" : "sales"), amount(s), `${t(s[1])}${comma()}${t("asof")} ${date(s[2])}${s[4] === "guess" ? `<br>${t("salesGuess")}` : ""}`) : box(t("sales"), "—", t(g.free ? "freenote" : "nosales"))}
        ${!g.rating ? box(t("rating"), "—", t("nocritics")) : box(t("rating"), num(g.rating), `${t("critics")}<span class="bar"><span style="width:${g.rating}%"></span></span>`)}
        ${price(g) ? box(t("onSteam"), dollars(price(g)[0]), `${off(g) ? `<i class="off">−${off(g)}%</i> <s>${dollars(price(g)[1])}</s><br>` : ""}<a href="https://store.steampowered.com/app/${g.req || g.steam[0]}/" target="_blank" rel="noopener">${t("buy")}</a>`)
          : box(t("price"), g.free ? t("free") : "—", g.free ? "" : t(g.steam ? "noprice" : "notsold"))}
      </div>

      ${ups.length ? `<div class="head up-head"><h2>${t("updateOf")}</h2>${ups.length > 1 ? `<a href="#p-${g.id}">${t("seeAll")}</a>` : ""}</div>${patchBox(ups[0], true)}` : ""}

      ${stars.length ? `<h2>${t("stars")}</h2><ul class="stars">${stars.join("")}</ul>` : ""}

      ${shots.length ? `<h2>${t("shots")}</h2><div class="shots">${shots.join("")}</div>` : ""}

      <h2>${t("awards")}</h2>${prizes.length ? fold("awards", `<ul class="prizes">${prizes.join("")}</ul>`, prizes.length, 4) : `<p class="lead">${t(g.date < "2013-11" ? "noawards2" : "noawards")}</p>`}

      <h2>${t("devices")}</h2>${devices(g)}

      <h2>${t("needs")}</h2><div data-late="needs ${g.id}">${needs(g)}</div>

      ${kin.length ? `${head("sameChain", `s-${g.chain.id}`)}${fold("kin", cards(kin, "new"), kin.length, 4)}` : ""}
      ${more.length ? `<h2>${t("more")}</h2>${fold("games", cards(more, "rating"), more.length, 4)}` : ""}
      ${sources(links)}
    </section>`;
  };

  /* ٥.١ پەڕەی ڤیدیۆ: لێدەرەکە لە سەرەوە، هەموو بەشەکان لە ژێریدا */
  const YT = "https://www.youtube.com";

  // چیت سەیر کردووە: { یەکەم ڤیدیۆی لیستەکە: { i: کام بەش, id: ڤیدیۆکەی, at: { ڤیدیۆ: چرکە، یان -1 ئەگەر تەواو بووبێت } } }
  const WATCHED = Object.fromEntries(Object.entries(saved("watched")).filter(([, x]) => x && x.i >= 0 && typeof x.id === "string" && x.at && typeof x.at === "object"));
  const keep = () => { try { localStorage.setItem("watched", JSON.stringify(WATCHED)); } catch {} };
  const clock = s => { const two = n => String(n).padStart(2, "0"), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return num(h ? `${h}:${two(m)}:${two(Math.floor(s % 60))}` : `${m}:${two(Math.floor(s % 60))}`); };

  const filmPage = (g, [x, lang, , n, some]) => `<section class="film">
    ${crumbs([[`c-${g.c.id}`, name(g.c)], [`g-${g.id}`, name(g)]])}
    <h1>${who(x)}${tag(lang)}</h1>
    <div class="cinema${n ? "" : " one"}">
      <div class="stage"><div id="player"></div></div>
      <div class="about"><p id="now" aria-live="polite"></p><p id="oops" class="note" hidden>${t("oops")}</p>
        <div class="keys">${n ? `<button data-go="-1">${t("before")}</button><button data-go="1">${t("after")}</button>` : ""}<button id="big" hidden>${t("bigger")}</button><a id="tube" target="_blank" rel="noopener">${t("onTube")}</a></div>
        ${INSIDE ? "" : `<p class="note">${t("outside")}</p>`}${some ? `<p class="note">${t(some === "online" ? "netOnly" : "someOf")}</p>` : ""}</div>
      ${n ? `<div class="all"><h2>${t("allParts")} <small>${num(n)}</small></h2><div id="parts"></div></div>` : ""}
    </div></section>`;

  let film = null;                                                         // ئەو ڤیدیۆیەی ئێستا کراوەیە
  const memory = () => WATCHED[film.first] ||= { i: 0, id: film.first, at: {} };
  const partName = i => film.list[i][1] ? `<bdi>${film.list[i][1].replace(/&/g, "&amp;").replace(/</g, "&lt;")}</bdi>` : `${t("part")} ${num(i + 1)}`;
  const tubeLink = i => { const [id] = film.list[i], list = film.w[2].split("&")[1], at = WATCHED[film.first]?.at[id]; return `${YT}/watch?v=${id}${list ? "&" + list : ""}${at > 0 ? `&t=${at}s` : ""}`; };

  // هێڵی سوور و ناوی بەشی ئێستا نوێ دەکاتەوە
  const mark = () => {
    const { list, i } = film, at = WATCHED[film.first]?.at || {};
    find("now").innerHTML = list.length > 1 ? `<small>${t("part")} ${num(i + 1)} ${t("outOf")} ${num(list.length)}</small> <b>${partName(i)}</b>` : "";
    find("tube").href = tubeLink(i);
    page.querySelectorAll("[data-go]").forEach(b => b.disabled = !list[i + +b.dataset.go]);
    page.querySelectorAll("[data-part]").forEach((b, k) => {
      const [id, , sec] = list[k], s = at[id] || 0;
      k === i ? b.setAttribute("aria-current", "true") : b.removeAttribute("aria-current");
      b.querySelector(".bar span").style.width = `${s < 0 ? 100 : sec ? Math.min(100, s / sec * 100) : 0}%`;
      b.querySelector(".bar").hidden = !s;
      b.querySelector(".done").textContent = s < 0 ? t("done") : "";
    });
  };

  const order = (func, ...args) => find("tv") && find("tv").contentWindow.postMessage(JSON.stringify({ event: "command", func, args, id: "tv", channel: "widget" }), YT);
  // بەشی i دادەنێت، لەو شوێنەوە کە بەجێت هێشت. go: یەکسەر لێی بدات
  const put = (i, go) => {
    const [id] = film.list[i], was = WATCHED[film.first]?.at[id], at = was > 5 ? was - 3 : 0;
    Object.assign(film, { i, on: null, played: false });
    if (go) { Object.assign(memory(), { i, id, when: Date.now() }); keep(); }
    find("oops").hidden = true;
    if (!INSIDE) find("player").innerHTML = `<a href="${tubeLink(i)}" target="_blank" rel="noopener" class="play" aria-label="${t("onTube")}">${pic(film.g.id)}</a>`;
    else if (film.live) order("loadVideoById", { videoId: id, startSeconds: at });
    else find("player").innerHTML = `<iframe id="tv" src="${YT}/embed/${id}?enablejsapi=1&playsinline=1&rel=0&start=${at}${go ? "&autoplay=1" : ""}${/^http/.test(location.origin) ? `&origin=${location.origin}` : ""}" title="${film.g.name}" allow="autoplay; encrypted-media; fullscreen; picture-in-picture; web-share" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe><button id="small" aria-label="${t("smaller")}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5"/></svg></button>`;
    mark();
  };

  const files = {};
  const loadFile = file => files[file] ||= new Promise(done => { const s = document.createElement("script"); s.src = file; s.onload = done; s.onerror = () => { delete files[file]; done(); }; document.head.append(s); });
  const loadParts = (lang, first) => loadFile(`parts-${lang}-${(first.charCodeAt(0) + first.charCodeAt(5)) & 3}.js`);
  const openFilm = async (g, w) => {
    const [, lang, id, n] = w, my = film = { g, w, first: id.slice(0, 11), i: 0, live: false, on: null };
    if (n) await loadParts(lang, my.first);
    if (film !== my) return;                                               // لەو کاتەدا پەڕەکە گۆڕا
    const list = my.list = n && PARTS[lang] && PARTS[lang][my.first] || [[my.first, "", 0]], old = WATCHED[my.first];
    let i = old ? Math.max(0, list.findIndex(x => x[0] === old.id)) : 0;
    if (old && old.at[list[i][0]] < 0 && list[i + 1]) i++;                 // ئەو بەشەی تەواوت کردووە، دواتر دەستت پێ دەکات
    if (find("parts")) {
      if (i > 11) opened.add(spot("parts"));
      find("parts").innerHTML = fold("parts", `<ol class="parts">${list.map(([, , sec], k) => {
        const inner = `<i class="n">${k + 1}</i><span><b>${partName(k)}</b><small>${sec ? clock(sec) : ""} <em class="done"></em></small><span class="bar" hidden><span></span></span></span>`;
        return `<li>${INSIDE ? `<button data-part="${k}">${inner}</button>` : `<a data-part="${k}" href="${tubeLink(k)}" target="_blank" rel="noopener">${inner}</a>`}</li>`;
      }).join("")}</ol>`, list.length, 12);
    }
    find("big").hidden = !INSIDE || !(document.fullscreenEnabled || document.webkitFullscreenEnabled);
    put(i);
  };

  // لێدەرەکە پێمان دەڵێت ڤیدیۆکە لە کام چرکەدایە و کەی تەواو بوو
  addEventListener("message", e => {
    const tv = find("tv");
    if (!film || !tv || e.source !== tv.contentWindow || e.origin !== YT) return;
    let m; try { m = JSON.parse(e.data); } catch { return; }
    const info = m.info && typeof m.info === "object" ? m.info : {}, [id, , sec] = film.list[film.i];
    if (!film.live && /^(initialDelivery|onReady)$/.test(m.event)) { film.live = true; order("addEventListener", "onError"); }
    if (m.event === "onError") find("oops").hidden = false;
    if (info.videoData && info.videoData.video_id) film.on = info.videoData.video_id;
    if (film.on !== id) return;                                            // هێشتا باسی بەشی پێشوو دەکات
    if (info.playerState === 1) film.played = true;
    if (!film.played) return;
    const at = Math.floor(info.currentTime), long = info.duration || sec, old = Object.assign(memory(), { i: film.i, id, when: Date.now() });
    if (at > 5) {
      old.at[id] = long && at > long - 15 ? -1 : at;
      if (Date.now() - (film.kept || 0) > 5000) { film.kept = Date.now(); keep(); mark(); }   // هەر 5 چرکە جارێک پاشەکەوت دەکرێت
    }
    if (info.playerState === 0) {
      old.at[id] = -1; film.played = false; keep();
      film.list[film.i + 1] ? put(film.i + 1, true) : mark();
    }
  });
  addEventListener("pagehide", keep);
  document.addEventListener("visibilitychange", () => document.hidden && keep());

  // گەورەکردن بۆ هەموو شاشەکە، و بچووککردنەوە
  const bigger = on => {
    const box = find("player");
    if (!on) return (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    const done = (box.requestFullscreen || box.webkitRequestFullscreen).call(box);
    if (done) done.then(() => screen.orientation.lock("landscape")).catch(() => {});   // مۆبایل: بە پانی
  };

  const rankings = () => `<section><h1>${t("rankings")}</h1>
    <div class="tabs"><i class="mark"></i>${RANKS.map(k => `<button data-rank="${k}" aria-pressed="${k === rank}">${t(SORTS[k].text)}</button>`).join("")}</div>
    <div id="ranked">${ranks(20)}</div></section>`;

  const face = g => `${cover(g.id)}<b>${name(g)}</b>`;
  const versus = () => {
    const [a, b] = duel.map(gameOf);
    const row = (label, value, show) => {
      const [x, y] = [value(a), value(b)];
      const cell = (g, me, other, i) => `<p class="p${i}${x && y && me > other ? " win" : ""}">${show(g) || t("unknown")}</p>`;
      return `<div class="row"><h3>${t(label)}</h3>${cell(a, x, y, 1)}${cell(b, y, x, 2)}</div>`;
    };
    const plainRow = (label, show) => row(label, () => 0, show);
    return `${row("players", live, g => live(g) && big(live(g)))}
      ${row("sales", copies, g => copies(g) ? amount(g.sales) : g.free ? t("free") : "")}
      ${row("rating", g => g.rating, g => g.rating && num(g.rating))}
      ${row("tgaWins", wins, g => g.awards.length ? cups(g) : num(0))}
      ${plainRow("maker", g => name(g.c))}${plainRow("released", g => date(g.date))}${plainRow("genre", g => GENRES[g.genre][L])}${plainRow("mode", g => MODES[MODE[g.id]][L])}
      ${plainRow("price", g => t(g.free ? "free" : "paid"))}${plainRow("platforms", g => `<bdi>${g.on}</bdi>`)}`;
  };
  const compare = () => {
    const all = COMPANIES.flatMap(c => [[null, c.name], ...c.games.map(g => [g.id, g.name])]);
    return `<section><h1>${t("compare")}</h1><p class="lead">${t("pick")}</p>
      <div class="duel">${[0, 1].map(i => `<div><div class="face">${face(gameOf(duel[i]))}</div>${field("duel" + i, all, duel[i], t(i ? "p2" : "p1"))}</div>`).join("")}</div>
      <div class="versus">${versus()}</div><p class="note">${t("steam")}${comma()}${liveTime()}</p></section>`;
  };

  // هەواڵی فەرمیی Xbox و PlayStation، هەموو کاتژمێرێک خۆی نوێ دەبێتەوە (بە ئینگلیزی)
  const wire = who => UPDATES.wire.filter(x => !who || x[3] === who);
  const wireList = list => fold("wire", `<ul class="wire">${list.map(([at, title, url, who]) => `<li><a href="${web(url)}" target="_blank" rel="noopener"><b lang="en"><bdi>${safe(title)}</bdi></b><small><bdi>${who === "ps" ? "PlayStation Blog" : "Xbox Wire"}</bdi>${comma()}${ago(dayOf(at * 1000))}</small></a></li>`).join("")}</ul>`, list.length, 4);
  const articles = () => `<section class="paper"><h1>${t("articles")}</h1>${newsChips("articles")}${posts(NEWS)}
    <h2 class="gap">${t("official")}</h2><p class="note">${t("officialText")}</p>${wireList(wire())}</section>`;

  const updates = () => {
    const all = latest(), ids = new Set(Object.values(MINE).flat()), own = all.filter(x => ids.has(x.g.id)), told = all.filter(x => x.more), rest = all.filter(x => !x.more);
    return `<section class="paper"><h1>${t("updates")}</h1>${newsChips("updates")}<p class="lead">${t("updatesText")} ${t("updated")}: ${liveTime({ id: "" }, UPDATES.at)}.</p>
      ${own.length ? `<h2 class="gap">${t("mineUpdates")}</h2><div class="ups">${own.slice(0, 6).map(patchRow).join("")}</div>` : ""}
      <h2 class="gap">${t("explained")}</h2><div class="ups">${told.map(patchRow).join("")}</div>
      <h2 class="gap">${t("allUpdates")} <small>${num(rest.length)}</small></h2>${fold("ups", `<div class="ups">${rest.map(patchRow).join("")}</div>`, rest.length, 12)}</section>`;
  };
  const patchPage = g => { const list = patchesOf(g); return `${hero(g.id, name(g), t("updateOf"))}<section class="game">${crumbs([["updates", t("updates")], [`g-${g.id}`, name(g)]])}${list.map(x => patchBox(x, true)).join("") || `<p class="lead">${t("noUpdates")}</p>`}</section>`; };

  const consolePage = key => {
    const c = CONSOLES[key], own = GAMES.filter(g => key === "ps" ? /PS5/.test(g.on) : /Xbox/.test(g.on)).length;
    return `${hero(c.img, `<bdi>${c.name}</bdi>`, t(key + "Text"))}<section class="game">${newsChips(key)}
      ${c.blocks.map(b => `<section class="block"><h2>${say(b.title)}</h2>${b.date ? `<p class="note">${ago(b.date)}</p>` : ""}${b.text ? `<p class="lead">${say(b.text)}</p>` : ""}
        ${b.games ? `<ul class="plus">${b.games.map(([title, note, id]) => { const tail = /^\d\d-\d\d$/.test(note) ? date(`${c.checked.slice(0, 4)}-${note}`).replace(/ \d{4}$/, "") : note ? `<bdi>${note}</bdi>` : ""; const inner = `<b><bdi>${title}</bdi></b>${tail ? `<small>${tail}</small>` : ""}`; return `<li>${id ? `<a href="#g-${id}">${inner}</a>` : `<div>${inner}</div>`}</li>`; }).join("")}</ul>` : ""}
        ${b.list ? `<ul class="dots">${b.list[L].map(x => `<li>${say([x, x, x, x])}</li>`).join("")}</ul>` : ""}
        <p class="note">${t("sources")}: <a href="${b.src[1]}" target="_blank" rel="noopener"><bdi>${b.src[0]}</bdi></a></p></section>`).join("")}
      <h2>${t("official")}</h2><p class="note">${t("officialText")}</p>${wireList(wire(key))}
      <p class="note">${t("checked")}: ${date(c.checked)}. ${num(own)} ${t("onThis")} <bdi>${c.name}</bdi>.</p></section>`;
  };

  const about = () => `${hero("tsushima", t("aboutUs"), t("aboutLine"))}<section class="game">
    <p class="lead">${t("aboutText")}</p>
    <div class="person"><small>${t("founder")}</small><h2>${t("founderName")}</h2><p>${t("founderText")}</p></div>
    <h2>${t("mission")}</h2><p class="lead">${t("missionText")}</p>
    <h2>${t("switches")}</h2><p class="lead">${t("moreWork")}. ${t("switchesText")}</p>${sky()}<a class="button" href="https://claude.ai/artifact/SjwMd8vSE3CbTTSoa8vzgV" target="_blank" rel="noopener">${t("openPage")}</a>
    <h2>${t("inNumbers")}</h2><div class="figures four">${[[GAMES.length, "found"], [COMPANIES.length, "companies"], [SERIES.length, "chains"], [LANGS.length, "langCount"]].map(([n, k]) => `<div><strong><span class="n">${num(n)}</span></strong><p>${t(k)}</p></div>`).join("")}</div>
    <h2>${t("how")}</h2><p class="lead">${t("howText")}</p>
    <h2>${t("rights")}</h2><p class="lead">${t("art")}</p></section>`;

  const tga = () => {
    const to = id => id && (id.startsWith("u-") ? `#${id}` : `#g-${id}`), img = id => id ? id.replace(/^u-/, "") : "";
    return `${hero("gta-6", `<bdi>The Game Awards ${TGA_YEAR}</bdi>`, t("tgaText"))}<section class="game">${newsChips("tga")}
      <h2>${t("winners")} <small>${num(WINNERS.length)}</small></h2>${fold("winners", `<ul class="wins">${WINNERS.map(([cat, win, by, id, others]) => { const inner = `${id ? pic(img(id)) : `<i></i>`}<span><small>${say(PRIZES[cat] || cat)}</small><b><bdi>${win}</bdi></b>${by ? `<small><bdi>${by}</bdi></small>` : ""}<small class="lost">${t("beat")}: <bdi>${others}</bdi></small></span>`; return `<li>${id ? `<a href="${to(id)}">${inner}</a>` : `<div>${inner}</div>`}</li>`; }).join("")}</ul>`, WINNERS.length, 12)}
      <h2>${t("bestYears")}</h2><ol class="line">${BEST.map(([y, title, id]) => id ? `<li><a href="#g-${id}">${num(y)}${pic(id)}<span><b><bdi>${title}</bdi></b></span></a></li>` : `<li><div>${num(y)}<i></i><span><b><bdi>${title}</bdi></b></span></div></li>`).join("")}</ol>
      ${sources([[`<bdi>The Game Awards</bdi>`, "https://thegameawards.com/winners/game-of-the-year"]])}</section>`;
  };

  // دوگمەی خوارەوەی هەواڵ: دەچێتە سەر یارییەکە، یارییە داهاتووەکە یان داشکاندن
  const linkName = link => TEXT[{ deals: "deals", ps: "psName", xbox: "xboxName", tga: "tgaName", updates: "updates" }[link]] ? t({ deals: "deals", ps: "psName", xbox: "xboxName", tga: "tgaName", updates: "updates" }[link]) : name(gameOf(link.slice(2)) || soonOf(link.slice(2)));
  const story = a => `${hero(a.img, say(a.title), `${t(a.kind)}${a.date ? `${comma()}${date(a.date)}` : ""}`, true)}
    <section class="story">${crumbs([["articles", t("articles")]])}${a.body[L].map(p => `<p>${say([p, p, p, p])}</p>`).join("")}${a.link ? `<a class="button" href="#${a.link}">${linkName(a.link)}</a>` : ""}
      ${a.src ? `<p class="note">${t("sources")}: ${a.src.map(([text, url]) => `<a href="${url}" target="_blank" rel="noopener"><bdi>${text}</bdi></a>`).join(comma())}</p>` : ""}</section>
    <section><h2>${t("moreNews")}</h2>${posts(NEWS.filter(x => x !== a).slice(0, 4))}</section>`;

  /* ٦. ناوی سایتەکە و جوڵەکان */
  let drawn;                                                               // ناوەکە بە کام زمان کێشراوە
  const logo = () => {
    const { box, d, dots, r } = LOGO[["kurdish", "kurdish", "arabic", "english"][L]];
    return `<svg viewBox="${box.join(" ")}" style="--h:${box[3]}" role="img" aria-label="${t("brand")}"><path d="${d}"/>${dots.map(([x, y], i) => `<path class="dot" style="--i:${i}" d="M${x} ${(y - r).toFixed(1)}l${r} ${r} ${-r} ${r} ${-r} ${-r}z"/>`).join("")}</svg>`;
  };

  const calm = matchMedia("(prefers-reduced-motion: reduce)");             // بەکارهێنەر جوڵەی کەمی دەوێت
  let play = !calm.matches;                                                // وێنەکانی سەرەوە خۆیان بگۆڕێن؟

  // نیشانە سوورەکە دەخلیسکێت بۆ لای ئەوەی هەڵبژێردراوە
  const glide = (box, jump) => {
    const on = box.querySelector("[aria-current], [aria-pressed=true]"), mark = box.querySelector(".mark").style;
    mark.opacity = on ? 1 : 0;                                             // "لیستی من" لە مێنیوی خوارەوەدا نییە
    if (!on) return box.at = "";
    const at = [on.offsetLeft, on.offsetTop, on.offsetWidth, on.offsetHeight].join();
    if (jump && box.at === at) return;                                     // لە شوێنی خۆیەتی
    box.at = at;
    mark.transition = jump || !mark.width ? "none" : "";
    mark.width = on.offsetWidth + "px";
    mark.height = on.offsetHeight + "px";
    mark.translate = `${on.offsetLeft}px ${on.offsetTop}px`;
    mark.setProperty("--turn", `${Math.round(on.offsetLeft / on.offsetWidth) * 90}deg`);
  };
  const sizes = new ResizeObserver(list => list.forEach(e => e.target.isConnected && glide(e.target.closest("#menu, .tabs"), true)));   // فۆنت یان پانیی شاشە گۆڕا

  // ناوەڕۆکی نوێ دادەنێت، و ئەوانەی پێشتر هەبوون لە شوێنی کۆنەوە دەخلیسکێن بۆ شوێنی نوێ
  const swap = (box, html) => {
    const items = () => [...box.querySelectorAll(".scores a, .cover")];
    const old = new Map(items().map(a => [a.hash, [a.getBoundingClientRect(), a.querySelector("img")]]));
    box.innerHTML = html;
    if (!old.size) return;
    const now = items().map(a => [a, a.getBoundingClientRect()]);
    now.forEach(([a, to], i) => {
      const [from, img] = old.get(a.hash) || [];
      if (img) a.querySelector("img").replaceWith(img);                    // هەمان وێنە بەکار دێتەوە، بۆ ئەوەی نەترووکێت
      if (calm.matches || to.top > innerHeight) return;
      a.animate(from ? { translate: [`${from.left - to.left}px ${from.top - to.top}px`, "0 0"] } : { translate: ["0 22px", "0 0"], opacity: [0, 1] },
        { duration: 480, delay: from ? 0 : Math.min(i, 9) * 35, easing: "cubic-bezier(.2, .8, .2, 1)", fill: "backwards" });
    });
  };

  // پەڕە نوێیەکە بە نەرمی دێت. ئەگەر وێنەیەک لە هەردوو پەڕەکەدا هەبێت، خۆی گەورە یان بچووک دەبێتەوە
  const seen = img => { const r = img && img.getBoundingClientRect(); return r && r.width && r.bottom > 0 && r.top < innerHeight ? img : null; };
  const turn = (change, from, to) => {
    if (calm.matches || !document.startViewTransition) return change();
    let end;
    if (seen(from)) from.style.viewTransitionName = "pic";
    const move = document.startViewTransition(() => {
      change();
      end = seen(from && to && to());
      if (end) end.style.viewTransitionName = "pic";
    });
    move.ready.catch(() => {});
    move.finished.catch(() => {}).then(() => { if (end) end.style.viewTransitionName = ""; });
  };

  /* ٧. کام پەڕە پیشان بدرێت؟ لە #ـی لینکەکەوە دەیزانین */
  const filmOf = hash => { const [, i, id] = hash.match(/^v-(\d+)-(.+)$/) || [], g = id && gameOf(id), w = g && (WATCH[id] || [])[i]; return w && [g, w]; };
  const PAGES = { __proto__: null, about, updates, ps: () => consolePage("ps"), xbox: () => consolePage("xbox"), tga, games, soon: soonPage, deals, mine: minePage, companies, chains, rankings, compare, articles };
  const isPage = hash => { const id = hash.slice(2); return !!({ "c-": COMPANIES.some(c => c.id === id), "g-": gameOf(id), "v-": filmOf(hash), "s-": SERIES.some(x => x.id === id), "p-": gameOf(id), "u-": soonOf(id), "a-": ARTICLES.some(a => a.id === id) }[hash.slice(0, 2)] || PAGES[hash]); };
  const pageFor = hash => {
    if (PAGES[hash]) return PAGES[hash]();
    const id = hash.slice(2), kind = hash.slice(0, 2);
    const c = kind === "c-" && COMPANIES.find(x => x.id === id); if (c) return company(c);
    const g = kind === "g-" && gameOf(id); if (g) return game(g);
    const v = filmOf(hash); if (v) return filmPage(...v);
    const s = kind === "s-" && SERIES.find(x => x.id === id); if (s) return chain(s);
    const p = kind === "p-" && gameOf(id); if (p) return patchPage(p);
    const u = kind === "u-" && soonOf(id); if (u) return upcoming(u);
    const a = kind === "a-" && ARTICLES.find(x => x.id === id); if (a) return story(a);
    return home();
  };

  // مێنیوی مۆبایل: نووسینی ئایکۆنە هەڵبژێردراوەکە بچووک دەبێتەوە، و ئایکۆنەکانی تر دەخلیسکێن و شوێنەکەی پڕ دەکەنەوە
  const menu = [...document.querySelectorAll("#menu a")];
  const places = () => menu.map(a => { const r = a.getBoundingClientRect(); return [r.left + r.width / 2, parseFloat(getComputedStyle(a.lastElementChild).fontSize)]; });
  const settle = was => {
    const now = places(), how = { duration: 420, easing: "cubic-bezier(.2, .8, .2, 1)" };
    menu.forEach((a, i) => {
      const x = was[i][0] - now[i][0], size = was[i][1] / now[i][1];
      if (Math.abs(x) > .5) a.moving = a.animate({ translate: [`${x}px`, "0px"] }, how);
      if (size !== 1) a.lastElementChild.animate({ scale: [size, 1] }, how);
    });
  };

  let clockwork;                                                           // ڕۆژژمێری پەڕەی یارییە داهاتووەکان
  const badgeMine = () => { const n = mineCount(); const b = find("mine"); if (!b.firstChild) b.innerHTML = RIBBON; b.querySelector("i")?.remove(); if (n) b.insertAdjacentHTML("beforeend", `<i class="n">${n > 99 ? "99" : n}</i>`); };
  const show = () => {
    const hash = location.hash.slice(1), was = drawn === L && !calm.matches && places();
    document.documentElement.lang = ["ckb", "kmr-Arab", "ar", "en"][L];
    document.documentElement.dir = LANGS[L][2];
    document.querySelectorAll("[data-t]").forEach(e => e.textContent = t(e.dataset.t));
    if (drawn !== L) document.querySelectorAll(".logo").forEach(e => e.innerHTML = logo());
    drawn = L;
    const at = !isPage(hash) ? "home" : /^(u-|soon$|deals$)/.test(hash) ? "games" : /^[cgv]-/.test(hash) ? "companies" : /^s-/.test(hash) ? "chains" : /^(a-|p-|updates$|ps$|xbox$|tga$)/.test(hash) ? "articles" : PAGES[hash] ? hash : "home";
    document.querySelectorAll("#menu a").forEach(a => {
      a.lastElementChild.textContent = t(a.dataset.icon);
      a.dataset.icon === at ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current");
    });
    menu.forEach(a => a.moving && a.moving.cancel());
    glide(find("menu"));
    if (was) settle(was);
    if (!find("ask").firstChild) find("ask").innerHTML = LENS; find("ask").ariaLabel = t("searchGo");
    find("mine").ariaLabel = t("mine"); hash === "mine" ? find("mine").setAttribute("aria-current", "page") : find("mine").removeAttribute("aria-current");
    find("back").hidden = !hash || hash === "home"; find("back").ariaLabel = t("back");
    find("word").placeholder = find("word").ariaLabel = t("ask"); find("shut").textContent = t("close");
    badgeMine();
    drawLooks();
    find("lang").ariaLabel = `${t("language")}: ${LANGS[L][1]}`;
    if (film) keep();
    film = null;
    try { find("page").innerHTML = pageFor(hash); }
    catch (e) { console.error(e); find("page").innerHTML = `<section class="paper"><h1>${t("broken")}</h1><p class="lead">${t("brokenText")}</p><a class="button" href="#home">${t("home")}</a></section>`; }
    const v = filmOf(hash); if (v) openFilm(...v);
    const g = hash.startsWith("g-") && gameOf(hash.slice(2)); if (g) visit(g);
    if (hash === "updates") store("seenUpdates", Date.now());
    const chip = page.querySelector("nav.chips [aria-current]"); if (chip) chip.parentElement.scrollLeft = chip.offsetLeft - (innerWidth - chip.offsetWidth) / 2;   // چیپی ئێستا دیار بێت
    const c = find("count") && soonOf(hash.slice(2));
    clearInterval(clockwork); if (c) clockwork = setInterval(() => { find("count").innerHTML = countdown(c); }, 6e4);
    const tabs = document.querySelector(".tabs"); if (tabs) { glide(tabs); sizes.observe(tabs); }
    if (find("q")) { find("q").placeholder = find("q").ariaLabel = t("search"); find("q").value = F.q; }
    if (find("list")) drawList(true);
  };

  /* ٧.١ گەڕان لە هەموو سایتەکەدا: یاری، داهاتوو، زنجیرە، کۆمپانیا، یوتوبەر و هەواڵ */
  let index;
  const buildIndex = () => {
    const people = {};
    Object.entries(WATCH).forEach(([id, list]) => list.forEach(([x, lang]) => { if (lang !== "no") (people[x] ||= { lang, ids: new Set() }).ids.add(id); }));
    const all = (names, extra = "") => plain(`${names.filter(Boolean).join(" ")} ${extra}`);
    return [
      ...GAMES.map(g => ({ kind: "games", text: all([g.name], `${AKA[g.id]} ${g.chain ? g.chain.name : ""}`), first: plain(g.name), title: () => name(g), sub: () => `${name(g.c)}${comma()}${num(g.date.slice(0, 4))}`, img: g.id, to: `#g-${g.id}`, rank: (g.rating || 50) + Math.log10(live(g) + 1) * 8 })),
      ...coming().map(x => ({ kind: "soonShort", text: all([x.name, x.by]), first: plain(x.name), title: () => name(x), sub: () => when(x), img: x.id, to: `#u-${x.id}`, rank: 90 })),
      ...SERIES.map(s => ({ kind: "chains", text: all([s.name], s.games.map(id => AKA[id]).join(" ")), first: plain(s.name), title: () => name(s), sub: () => countParts(s.games.length + s.rest.length), img: poster(s).id, to: `#s-${s.id}`, rank: 85 })),
      ...COMPANIES.map(c => ({ kind: "companies", text: all([c.name, ...(c.names || []), ...(FIRMS[c.id] ? [FIRMS[c.id].full, FIRMS[c.id].studios] : [])]), first: plain(c.name), title: () => name(c), sub: () => `${num(gamesOf(c).length)} ${t("found")}`, img: c.games[0].id, to: `#c-${c.id}`, rank: 95 })),
      ...Object.entries(people).map(([x, p]) => ({ kind: "person", text: all(WHO[x] || [x], x), first: plain((WHO[x] || [x])[0]), title: () => `${who(x)}${tag(p.lang)}`, sub: () => `${num(p.ids.size)} ${t("found")}`, img: [...p.ids][0], q: WHO[x] ? WHO[x][3] : x, rank: 60 + p.ids.size })),
      ...[["ps", "ps plus playstation ps5 پلەیستەیشن بلايستيشن"], ["xbox", "xbox game pass گەیم پاس ئێکسبۆکس اكسبوكس قيم باس"], ["tga", "the game awards خەڵات خەلات جوائز goty"], ["updates", "update patch وەشان نوێکردنەوە نویکرن تحديث"]].map(([id, text]) => ({ kind: "articles", text: plain(text), first: plain(text).split(" ")[0], title: () => t({ ps: "psName", xbox: "xboxName", tga: "tgaName", updates: "updates" }[id]), sub: () => t(id === "updates" ? "updatesShort" : id + "Text"), img: { ps: "god-of-war", xbox: "gears-1", tga: "gta-6", updates: "cs-2" }[id], to: `#${id}`, rank: 120 })),
      ...NEWS.map(a => ({ kind: "articles", text: all(a.title), first: "", title: () => say(a.title), sub: () => a.date ? ago(a.date) : t(a.kind), img: a.img, to: `#a-${a.id}`, rank: 40 })),
    ];
  };
  // جیاوازیی دوو وشە: چەند پیت دەبێت بگۆڕدرێت. بۆ ئەوەی هەڵەی نووسین ڕێگر نەبێت
  const gap = (a, b) => {
    let row = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) row = row.reduce((out, _, j) => { out.push(j ? Math.min(out[j - 1] + 1, row[j] + 1, row[j - 1] + (a[i - 1] !== b[j - 1])) : i); return out; }, []);
    return row[b.length];
  };
  const seekAll = q => {
    index ||= buildIndex();
    const words = plain(q).split(/\s+/).filter(Boolean), whole = words.join(" ");
    const score = x => x.rank + (x.first === whole ? 400 : x.first.startsWith(whole) ? 200 : ` ${x.text}`.includes(` ${whole}`) ? 100 : 0);
    let hits = index.filter(x => words.every(w => x.text.includes(w))), near = false;
    if (!hits.length && words.some(w => w.length > 3)) {
      near = true;
      hits = index.filter(x => { const list = x.text.split(/\s+/); return words.every(w => list.some(y => y.includes(w) || w.length > 3 && Math.abs(y.length - w.length) < 3 && gap(w, y) <= (w.length > 6 ? 2 : 1))); });
    }
    return [hits.sort((a, b) => score(b) - score(a)), near];
  };
  const hit = x => `<a class="hit" ${x.to ? `href="${x.to}"` : `href="#games" data-q="${x.q}"`}>${pic(x.img)}<span><b>${x.title()}</b><small>${x.sub()}</small></span></a>`;
  const drawHits = () => {
    const q = find("word").value.trim(), box = find("hits");
    if (!q) {
      const old = strings(store("asked"));
      return box.innerHTML = `${old.length ? `<h2>${t("recent")}</h2><div class="chips">${old.map(x => `<button data-word="${safe(x)}"><bdi>${safe(x)}</bdi></button>`).join("")}</div>` : ""}
        <h2>${t("byViews")}</h2>${mostSeen(6).map(g => hit({ to: `#g-${g.id}`, img: g.id, title: () => name(g), sub: () => SORTS.views.show(g) })).join("") || `<p class="note">${t("noVisitsYet")}</p>`}${INSIDE || !mostSeen(1).length ? "" : `<p class="note">${t("ownVisits")}</p>`}
        <h2>${t("popular")}</h2>${ranked("live").slice(0, 6).map(g => hit({ to: `#g-${g.id}`, img: g.id, title: () => name(g), sub: () => SORTS.live.show(g) })).join("")}`;
    }
    const [hits, near] = seekAll(q), kinds = [...new Set(hits.map(x => x.kind))], most = { games: 6 };
    box.innerHTML = hits.length ? `${near ? `<p class="note">${t("closest")}</p>` : ""}${kinds.map(k => { const list = hits.filter(x => x.kind === k); return `<h2>${t(k)}</h2>${list.slice(0, most[k] || 3).map(hit).join("")}${k === "games" && list.length > 6 ? `<a class="more" href="#games" data-q="${safe(q)}">${t("allHits")} <bdi>${safe(q)}</bdi></a>` : ""}`; }).join("")}` : `<div class="empty"><p>${t("nothing").split(". ")[0]}.</p></div>`;
    box.scrollTop = 0;
  };
  const askOpen = (from = find("ask")) => {
    const r = from.getBoundingClientRect(), box = find("search");
    find("word").value = ""; drawHits(); box.showModal(); find("word").focus(); document.documentElement.classList.add("still");
    if (calm.matches) return;
    // لە مۆبایل: پەڕەی گەڕان لە نیشانەکەوە وەک بازنەیەک دەکرێتەوە. لە شاشەی گەورە: بەرز دەبێتەوە
    if (innerWidth >= 700) return box.animate({ opacity: [0, 1], translate: ["0 14px", "0 0"] }, { duration: 320, easing: "cubic-bezier(.2, .8, .2, 1)" });
    const x = r.x + r.width / 2, y = r.y + r.height / 2;
    box.animate({ clipPath: [`circle(23px at ${x}px ${y}px)`, `circle(${Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))}px at ${x}px ${y}px)`] }, { duration: 480, easing: "cubic-bezier(.4, 0, .3, 1)" });
  };
  // خەڵاتەکانی یارییەک لە پەنجەرەیەکی بچووکدا
  const sheet = find("sheet");
  const openCups = g => {
    const row = (p, a) => `<li><b>${say(PRIZES[p])}</b><small><bdi>${a[0]}</bdi> ${num(a[1])}</small></li>`, of = mine => g.awards.filter(a => (a[0] === TGA) === mine).flatMap(a => a[2].map(p => row(p, a))).join(""), other = of(false);
    sheet.innerHTML = `<div class="sheet-head"><h2>${t("awardsOf")} ${name(g)}</h2><button data-shut>${t("close")}</button></div>${wins(g) ? `<ul class="prizes">${of(true)}</ul>` : ""}${other ? `<h3>${t("otherAwards")}</h3><ul class="prizes">${other}</ul>` : ""}<a class="button" href="#g-${g.id}">${t("gamePage")}</a>`;
    sheet.showModal(); document.documentElement.classList.add("still");
  };
  sheet.addEventListener("close", () => document.documentElement.classList.remove("still"));
  sheet.addEventListener("click", e => { if (e.target === sheet || e.target.closest("[data-shut], a")) sheet.close(); });
  find("search").addEventListener("close", () => { document.documentElement.classList.remove("still"); glow(find("ask")); });
  find("word").addEventListener("input", drawHits);
  find("search").addEventListener("keydown", e => {
    const step = { ArrowDown: 1, ArrowUp: -1 }[e.key], list = [...find("hits").querySelectorAll("a, button")], at = list.indexOf(document.activeElement);
    if (step) { e.preventDefault(); (list[at + step] || (step < 0 ? find("word") : list[0]))?.focus(); }
    if (e.key === "Enter" && e.target === find("word") && find("word").value.trim()) { e.preventDefault(); list[0]?.click(); }
  });
  find("search").addEventListener("click", e => {
    if (e.target === find("search") || e.target.id === "shut") return find("search").close();
    const old = e.target.closest("[data-word]"), a = e.target.closest("a");
    if (old) { find("word").value = old.dataset.word; drawHits(); find("word").focus(); }
    if (!a) return;
    const q = find("word").value.trim();
    if (q) store("asked", [q, ...strings(store("asked")).filter(x => x !== q)].slice(0, 6));
    if (a.dataset.q) { Object.assign(F, { q: a.dataset.q, genre: "", mode: "", studio: "", sort: "live", free: false }); if (location.hash === "#games") show(); }
    find("search").close();
  });
  addEventListener("keydown", e => { if ((e.key === "/" || e.key === "k" && (e.ctrlKey || e.metaKey)) && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); askOpen(); } });

  /* ٨. ئایکۆنەکانی مێنیو */
  const ICONS = {
    home:      "m3 11 9-8 9 8M6 9v11h4v-6h4v6h4V9",
    games:     "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
    companies: "M5 21V4h9v17M14 9h5v12M3 21h18M8 8h3M8 12h3M8 16h3",
    chains:    "M3 9h12v12H3zM7 9V6h11v11h-3M11 6V3h10v11h-3",
    rankings:  "M5 20v-7M12 20V4M19 20v-11",
    compare:   "M8 4 4 8l4 4M4 8h16M16 12l4 4-4 4M20 16H4",
    articles:  "M5 3h14v18H5zM9 8h6M9 12h6M9 16h3",
  };
  document.querySelectorAll("#menu a").forEach(a => a.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path pathLength="1" d="${ICONS[a.dataset.icon]}"/></svg><span></span>`);

  /* ٩. دەستپێکردن و گوێگرتن لە بەکارهێنەر */
  const page = find("page");
  find("tongue").innerHTML = pop("lang", LANGS.map((l, i) => [i, l[1]]), L);
  // هەڵبژاردنی ڕەنگ: لە لیستی زمانەکان و لە خوارەوەی پەڕەکە
  const drops = l => `<span class="drops" aria-hidden="true">${l[2].map(c => `<i style="background:${c}"></i>`).join("")}</span>`;
  const sky = (size = "") => `<button class="sky ${size}" role="switch" dir="ltr" aria-checked="${LOOK !== "light"}" aria-label="${t("night")}"><i></i><b><svg viewBox="-50 -50 100 100" aria-hidden="true"><path d="M0-34v-10M0 34v10M34 0h10M-34 0h-10M24-24l7-7M-24 24l-7 7M24 24l7 7M-24-24l-7-7"/></svg><span class="sun"></span><span class="ring"></span><span class="moon"></span></b></button>`;
  const drawLooks = () => {
    const all = LOOKS.map(l => `<button data-look="${l[0]}" aria-pressed="${l[0] === LOOK}">${drops(l)}<span>${say(l[1])}</span></button>`).join("");
    find("looks").innerHTML = all;
    const list = find("tongue").querySelector(".list"); list.querySelectorAll("p, [data-look]").forEach(x => x.remove());
    if (!list.querySelector(".sky")) { list.insertAdjacentHTML("beforeend", sky("small")); find("looks").insertAdjacentHTML("beforebegin", sky()); find("tongue").insertAdjacentHTML("beforebegin", sky("orb")); }
    list.querySelector(".sky").insertAdjacentHTML("beforebegin", `<p>${t("look")}</p>`); list.insertAdjacentHTML("beforeend", all);
    document.querySelectorAll(".sky").forEach(b => { b.setAttribute("aria-checked", LOOK !== "light"); b.ariaLabel = t("night"); b.style.removeProperty("--p"); });
  };
  const dress = look => { wear(look); try { localStorage.setItem("look", LOOK); localStorage.setItem("night", NIGHT); } catch {} drawLooks(); };
  // دوگمەی ڕۆژ و شەو: ڕەنگە نوێیەکە لە دوگمەکەوە بڵاو دەبێتەوە. ئەگەر وێبگەڕەکە کۆن بێت، یەکسەر دەگۆڕێت
  const flip = b => {
    const change = () => dress(LOOK === "light" ? NIGHT : "light"), root = document.documentElement;
    if (calm.matches || !document.startViewTransition || root.matches(".dawn")) return change();
    const r = b.lastElementChild.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2, far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    root.classList.add("dawn");
    b.classList.add("now");
    const move = document.startViewTransition(change);
    move.ready.then(() => root.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${far}px at ${x}px ${y}px)`] }, { duration: 1100, easing: "cubic-bezier(.5, 0, .3, 1)", pseudoElement: "::view-transition-new(root)" })).catch(() => {});
    move.finished.finally(() => { root.classList.remove("dawn"); b.classList.remove("now"); glow(find("mine"), find("lang"), find("ask")); });   // پاشان تیشکەکە بەسەر نیشانەکانی تەنیشتیدا تێدەپەڕێت
  };
  // بە پەنجە ڕاکێشان: تۆپەکە لەگەڵ پەنجە دەڕوات، و کە بەری دەدەیت دەچێتە لای نزیکتر
  let slid = false;
  document.addEventListener("pointerdown", e => {
    const b = e.target.closest(".sky:not(.orb)"); slid = false; if (!b || e.button) return;
    const from = +(LOOK !== "light"), all = b.offsetWidth * .58; let p = from;
    const drag = m => { const d = m.clientX - e.clientX; if (!slid && Math.abs(d) < 6) return; slid = true; b.classList.add("held"); b.style.setProperty("--p", p = Math.max(0, Math.min(1, from + d / all))); };
    const drop = m => {
      for (const [k, f] of [["pointermove", drag], ["pointerup", drop], ["pointercancel", drop]]) b.removeEventListener(k, f);
      b.classList.remove("held");
      if (slid && m.type === "pointerup" && +(p > .5) !== from) flip(b); else b.style.removeProperty("--p");
    };
    for (const [k, f] of [["pointermove", drag], ["pointerup", drop], ["pointercancel", drop]]) b.addEventListener(k, f);
    b.setPointerCapture(e.pointerId);
  });
  // لە مۆبایل تەنها گۆی زەوی دیارە، بۆ ئەوەی جێگە بۆ گەڕان و لیستی من هەبێت
  find("lang").insertAdjacentHTML("beforeend", GLOBE);

  // لیستەکان: کردنەوە و داخستن
  const shut = except => document.querySelectorAll(".open[aria-expanded=true]").forEach(b => b !== except && b.setAttribute("aria-expanded", false));
  const unfold = b => {
    const list = b.nextElementSibling, on = list.querySelector("[aria-pressed=true]");
    const seek = list.querySelector(".seek");
    if (seek && seek.value) { seek.value = ""; seek.dispatchEvent(new Event("input", { bubbles: true })); }
    b.setAttribute("aria-expanded", true);
    list.scrollTop = on.offsetTop - list.clientHeight / 2;
    if (!b.closest("header")) list.scrollIntoView({ block: "nearest", behavior: calm.matches ? "auto" : "smooth" });
  };

  // چی ڕوودەدات کاتێک شتێک لە لیستێک هەڵدەبژێردرێت
  const filter = (k, v) => { F[k] = v; drawList(); };
  const fight = (i, v) => { duel[i] = v; turn(() => { const box = page.querySelectorAll(".face")[i]; if (!box) return; box.innerHTML = face(gameOf(v)); page.querySelector(".versus").innerHTML = versus(); }); };
  const PICK = {
    lang: v => { L = +v; try { localStorage.setItem("lang", LANGS[L][0]); } catch {} turn(show); },
    best: v => { rank = v; swap(find("ranked"), ranks(6, 3)); },
    genre: v => filter("genre", v), mode: v => filter("mode", v), studio: v => filter("studio", v), sort: v => filter("sort", v),
    duel0: v => fight(0, v), duel1: v => fight(1, v),
  };

  // لینک: پەڕەی نوێ لە سەرەوە دەست پێ دەکات. دوگمەی گەڕانەوە: دەتباتەوە هەمان شوێن کە لێی بوویت
  const spots = {};
  let link = null;
  const go = hash => { link = {}; location.hash = hash; };
  const heroPic = () => page.querySelector(".hero.small .over img") || page.querySelector(".hero:not(.first) > img");
  try { history.scrollRestoration = "manual"; } catch {}

  // "زیاتر ببینە": بەرزییەکەی بە نەرمی زیاد دەبێت و دانە نوێیەکان یەک یەک دێن
  const reveal = b => {
    const box = b.previousElementSibling, from = box.offsetHeight, at = b.getBoundingClientRect().top;
    const rest = [...box.querySelectorAll(".rest, :scope > * > *")].filter(x => !x.offsetHeight);
    const open = box.classList.toggle("on");
    b.setAttribute("aria-expanded", open);
    b.firstChild.textContent = t(open ? "seeLess" : "seeMore");
    opened[open ? "add" : "delete"](spot(b.dataset.fold));
    if (!open) scrollBy(0, b.getBoundingClientRect().top - at);            // داخستن: دوگمەکە لە ژێر پەنجەت دەمێنێتەوە
    if (calm.matches) return;
    const easing = "cubic-bezier(.2, .8, .2, 1)";
    if (!open) return box.animate({ opacity: [.3, 1] }, 260);
    box.animate({ height: [from + "px", box.offsetHeight + "px"], overflow: ["clip", "clip"] }, { duration: 460, easing });
    rest.forEach((x, i) => x.animate({ opacity: [0, 1], translate: ["0 16px", "0 0"] }, { duration: 420, delay: Math.min(i, 9) * 40, easing, fill: "backwards" }));
  };

  document.addEventListener("click", e => {
    if (e.target.matches(".seek")) return;
    const b = e.target.closest("button"), a = e.target.closest("a");
    const open = b && b.matches(".open") && b.getAttribute("aria-expanded") === "false";
    if (b && b.matches(".sky")) { if (!slid) flip(b); return slid = false; }
    shut(open && b);
    if (open) unfold(b);
    const orb = e.target.closest("#mine, #lang"); if (orb) glow(orb);   // گەڕان: کە پەڕەکەی دادەخرێت
    if (b && (b.id === "ask" || "ask" in b.dataset)) askOpen(b);
    if (b && b.dataset.look) { const at = b.closest("#tongue") ? "#tongue" : "#looks"; dress(b.dataset.look); document.querySelector(`${at} [data-look=${LOOK}]`).focus({ preventScroll: true }); }
    if (b && b.dataset.cups) openCups(gameOf(b.dataset.cups));
    if (b && b.dataset.pick) {
      const button = b.parentElement.previousElementSibling;
      b.parentElement.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b));
      button.firstChild.innerHTML = b.innerHTML;
      if (button.ariaLabel) button.ariaLabel = button.ariaLabel.replace(/: .*/, ": " + b.textContent);
      button.focus({ preventScroll: true });
      PICK[b.dataset.pick](b.dataset.v);
    }
    if (a && a.dataset.see) Object.assign(F, { q: "", genre: "", mode: a.dataset.see, studio: "", sort: "new", free: false });
    if (a && a.hash && !a.target) {
      if (a.hash === location.hash) scrollTo({ top: 0, behavior: calm.matches ? "auto" : "smooth" });   // لینکی هەمان پەڕە: دەگەڕێتەوە سەرەوە
      else link = { img: a.querySelector("img") };
    }
  });
  addEventListener("keydown", e => {
    const b = document.querySelector(".open[aria-expanded=true]"); if (!b) return;
    if (e.key === "Escape") { shut(); b.focus(); }
    const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];                     // بە کیبۆرد بەناو لیستەکەدا بڕۆ
    if (step) {
      const all = [...b.nextElementSibling.querySelectorAll("button:not([hidden])")], at = all.indexOf(document.activeElement);
      e.preventDefault();
      if (all.length) all[at < 0 ? Math.max(0, all.findIndex(x => x.ariaPressed === "true")) : Math.max(0, Math.min(all.length - 1, at + step))].focus();
    }
  });

  page.addEventListener("input", e => {
    if (e.target.id === "sq") find("chainlist").innerHTML = chainList(e.target.value);
    if (e.target.matches(".seek")) {                                       // گەڕان لەناو لیستی یارییەکاندا
      const words = plain(e.target.value).split(/\s+/).filter(Boolean);
      let title, any;
      [...e.target.parentElement.children, null].forEach(x => {
        if (!x || x.matches("p")) { if (title) title.hidden = !any; title = x; any = false; }
        else if (x.matches("button")) { const g = gameOf(x.dataset.v), text = plain(`${g.name} ${g.c.name} ${AKA[g.id]}`); x.hidden = !words.every(w => text.includes(w)); any ||= !x.hidden; }
      });
    }
    if (e.target.id === "q") { F.q = e.target.value; if (find("list")) drawList(); }
  });
  page.addEventListener("change", e => { if (e.target.id === "free") filter("free", e.target.checked); });
  page.addEventListener("load", e => {                                      // لێدەرەکە کرایەوە: داوای لێ دەکەین هەواڵمان بداتێ
    if (e.target.id !== "tv") return;
    const tv = e.target, my = film;
    let n = 0;
    const ask = setInterval(() => {
      if (film !== my || film.live || !tv.isConnected || ++n > 40) return clearInterval(ask);
      tv.contentWindow.postMessage(JSON.stringify({ event: "listening", id: "tv", channel: "widget" }), YT);
    }, 250);
  }, true);
  page.addEventListener("click", e => {
    const p = e.target.closest("a[data-part]"); if (p) { put(+p.dataset.part, true); return; }   // claude.ai: بیری دەمێنێت کام بەشت کردەوە
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.show) { play = false; b.parentElement.classList.remove("auto"); project(+b.dataset.show); }
    if (b.dataset.fold) reveal(b);
    if (b.dataset.mark) {
      const { mark: k, id } = b.dataset, on = !MINE[k].includes(id);
      MINE[k] = on ? [...MINE[k], id] : MINE[k].filter(x => x !== id);
      const other = { want: "played", played: "want" }[k];                 // یان دەتەوێت یاری بکەیت، یان یاریت پێ کردووە
      if (on && other) MINE[other] = MINE[other].filter(x => x !== id);
      store("mine", MINE);
      b.parentElement.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", MINE[x.dataset.mark].includes(id)));
      if (on && !calm.matches) b.querySelector("svg").animate({ scale: [1, 1.45, 1] }, { duration: 420, easing: "cubic-bezier(.3, 1.5, .5, 1)" });
      badgeMine();
    }
    if (b.dataset.trailer) b.outerHTML = `<div class="film-box"><iframe src="${YT}/embed/${b.dataset.trailer}?autoplay=1&playsinline=1&rel=0" title="${t("trailer")}" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>`;
    if (b.dataset.part && film.i !== +b.dataset.part) put(+b.dataset.part, true);
    if (b.dataset.go && film?.list?.[film.i + +b.dataset.go]) put(film.i + +b.dataset.go, true);   // پێش ئەوەی لیستی بەشەکان بگات، هیچ ناکات
    if (b.id === "big") bigger(true);
    if (b.id === "small") bigger(false);
    if (b.id === "next") { shown += STEP; drawList(true); find("list").querySelectorAll(".cover")[shown - STEP].focus({ preventScroll: true }); }
    if (b.id === "clear") { Object.assign(F, { q: "", genre: "", mode: "", studio: "", free: false }); show(); }
    if (b.dataset.rank) {
      rank = b.dataset.rank;
      b.parentElement.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b));
      glide(b.parentElement);
      swap(find("ranked"), ranks(20));
    }
    if (b.dataset.duel) { const id = b.dataset.duel; duel[0] = id; if (duel[1] === id) duel[1] = id === "gta-5" ? "rdr-2" : "gta-5"; go("compare"); }
  });

  // دوگمەی گەڕانەوە: هەنگاوێک دەگەڕێتەوە. ئەگەر یەکەم پەڕە بوو کە کردتەوە، دەچێتە پەڕەی سەرەکی
  let depth = 0;                                                           // چەند هەنگاو بەناو سایتەکەدا ڕۆیشتوویت
  try { depth = history.state?.depth || 0; } catch {}
  find("back").addEventListener("click", () => depth > 0 ? history.back() : go("home"));

  addEventListener("hashchange", e => {
    try { link ? history.replaceState({ depth: ++depth }, "") : depth = history.state?.depth || 0; } catch {}
    const old = new URL(e.oldURL).hash, way = link, y = way ? 0 : spots[location.hash] || 0;
    if (way) { shown = STEP; opened.forEach(k => k.startsWith(spot("")) && opened.delete(k)); }   // لە لینکەوە هاتووی: هەموو بەشەکان داخراون
    link = null;
    spots[old] = scrollY;
    turn(() => { show(); scrollTo(0, y); page.focus({ preventScroll: true }); },
      way ? way.img : heroPic(), way ? heroPic : () => page.querySelector(`a[href="${old}"] img`));
  });

  // هەر 8 چرکە یارییەکی تر دێتە سەرەوە، تا بەکارهێنەر خۆی یەکێک هەڵدەبژێرێت. کاتەکە هێڵە سوورەکەی ژێر وێنەکانە
  const project = i => {
    const screen = page.querySelector(".screen"), id = SHOW[now = i];
    if (!screen) return;
    screen.style.backgroundImage = `url(${screen.querySelector("img").src})`;   // وێنە کۆنەکە لە پشتەوە دەمێنێتەوە
    screen.href = "#g-" + id;
    screen.innerHTML = scene(gameOf(id));
    page.querySelectorAll("[data-show]").forEach((b, j) => b.setAttribute("aria-pressed", j === i));
  };
  page.addEventListener("animationiteration", e => {
    if (e.animationName === "run" && scrollY < 300 && !page.querySelector(".hero :focus")) project((now + 1) % SHOW.length);
  });

  show();
  document.querySelectorAll("#menu a").forEach(a => sizes.observe(a));
  for (const file of ["intro.js", "pc.js"]) loadFile(file).then(late);
  // بێ ئینتەرنێتیش دەکرێتەوە و جاری دووەم خێراترە (sw.js)
  if (INSIDE && location.protocol === "https:" && "serviceWorker" in navigator) addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
}
