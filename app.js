{
  /* ١. زمان و یارمەتیدەرەکان */
  const find = id => document.getElementById(id);
  let L = 0;
  try { L = Math.max(0, LANGS.findIndex(l => l[0] === localStorage.getItem("lang"))); } catch {}

  // دوای وشەی لاتینی نیشانەیەکی نەبینراو دادەنێین، بۆ ئەوەی ڕستەی کوردی و عەرەبی تێک نەچێت
  const say = list => L === 3 ? list[L] : list[L].replace(/\p{Script=Latin}(?:[\p{Script=Latin}\d .:'’&+|-]*[\p{Script=Latin}\d])?/gu, "$&\u200f");
  const t = key => say(TEXT[key]);
  const comma = () => L === 3 ? ", " : "، ";
  const num = s => `<bdi dir="ltr" class="n">${s}</bdi>`;
  const big = n => num(n.toLocaleString("en-US"));
  const name = x => `<bdi>${x.name}</bdi>`;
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
  const liveTime = g => {
    const d = new Date(g && LIVE.old[g.id] || LIVE.at), two = n => String(n).padStart(2, "0");
    return `${d.getDate()} ${MONTHS[L][d.getMonth()]} ${d.getFullYear()} ${num(two(d.getHours()) + ":" + two(d.getMinutes()))}`;
  };

  /* ٢. یارییەکان لە یەک لیستدا، لەگەڵ کۆمپانیاکەیان */
  const GAMES = COMPANIES.flatMap(c => c.games.map(g => ({ ...g, c, chain: SERIES.find(s => s.games.includes(g.id)) })));
  const gameOf = id => GAMES.find(g => g.id === id);
  const isKurdish = w => w[1] === "ku" && !w[4];
  const kurdish = GAMES.filter(g => (WATCH[g.id] || []).some(isKurdish));   // ئەوانەی چیرۆکی تەواویان بە کوردی هەیە
  const live = g => LIVE.now[g.id] || 0;
  const gamesOf = c => GAMES.filter(g => g.c === c || (c.also || []).includes(g.c.id));   // also: ستۆدیۆکانی خۆی کە پەڕەی جیایان هەیە
  const wins = g => g.awards.reduce((n, a) => n + (a[0] === TGA ? a[2].length : 0), 0);
  const copies = g => g.sales && g.sales[1] !== "users" ? g.sales[0] : 0;
  const units = n => n < 1 ? big(Math.round(n * 1e6)) : `${num(n)} ${t("million")}`;
  const amount = s => `${{ about: t("approx") + " ", guess: t("approx") + " ", over: t("over") + " " }[s[4]] || ""}${units(s[0])}`;
  const who = x => say(WHO[x] || [x, x, x, x]);                            // ناوی یوتوبەر

  // هەر پێوەرێک: چۆن بەهاکەی دەخوێنینەوە و چۆن پیشانی دەدەین
  const SORTS = {
    live:   { text: "byLive",   get: live,            show: g => live(g) ? `${big(live(g))} <small>${t("online")}</small>` : t("unknown") },
    new:    { text: "byNew",    get: g => Date.parse(g.date), show: g => date(g.date.slice(0, 7)) },
    rating: { text: "byRating", get: g => g.rating || 0, show: g => g.rating ? num(`${g.rating}/100`) : t("unknown") },
    sales:  { text: "bySales",  get: copies,          show: g => copies(g) ? `${units(copies(g))}${g.sales[4] === "guess" ? ` <small>${t("estimate")}</small>` : ""}` : t(g.free ? "free" : "unknown") },
    awards: { text: "byAwards", get: wins,            show: g => `${num(wins(g))} ${t("trophies")}` },
  };
  const sorted = (list, by) => [...list].sort((a, b) => SORTS[by].get(b) - SORTS[by].get(a));

  /* ٣. پارچەکان کە لە چەند پەڕەیەکدا بەکار دێن */
  const crumbs = list => `<nav class="crumbs">${list.map(([href, text]) => `<a href="#${href}">${text}</a>`).join("")}</nav>`;

  const card = (g, text) => `<a class="cover" href="#g-${g.id}">${cover(g.id)}<b>${name(g)}</b><small>${text}</small></a>`;
  const cards = (list, by) => `<div class="covers">${list.map(g => card(g, by === "live" && g.hub ? `${big(live(g))} <small>${t("hubShort")}</small>` : SORTS[by].show(g))).join("")}</div>`;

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
    return `<ol class="scores">${list.map((g, i) => `<li><a href="#g-${g.id}">
      <i class="n">${i + 1}</i>${pic(g.id)}
      <span><b>${by === "live" && g.hub ? "<bdi>Call of Duty</bdi>" : name(g)}</b><span class="bar"><span style="width:${SORTS[by].get(g) / max * 100}%"></span></span></span>
      <strong>${SORTS[by].show(g)}</strong></a></li>`).join("")}</ol>`;
  };
  // هەموو یارییەکانی Call of Duty یەک ژمارەیان هەیە، بۆیە تەنها جارێک دەردەکەون
  const ranked = by => sorted(GAMES.filter(g => SORTS[by].get(g) > 0 && !(by === "live" && (g.hub === 2 || g.pair === 2))), by);

  // زمانی ڤیدیۆ، لە تەنیشت ناوی یوتوبەرەکە
  const tag = lang => lang === "no" ? "" : `<i class="tag">${SPOKEN[lang][L]}</i>`;
  const countParts = n => `${num(n)} ${t(n > 10 ? "parts" : "partsFew")}`;

  // لۆگۆی کۆمپانیا، لە logos.js
  const badge = c => LOGOS[c.id] ? `<svg class="badge" viewBox="${LOGOS[c.id][0]}" aria-hidden="true">${LOGOS[c.id][1]}</svg>` : "";

  const studios = n => `<div class="studios">${COMPANIES.slice(0, n).map(c => `
    <a href="#c-${c.id}">${pic(c.games[0].id)}<span class="firm">${badge(c)}<b>${name(c)}</b></span><small>${LANDS[c.land][L]}${comma()}${num(FIRMS[c.id].founded.slice(0, 4))}</small><small>${num(gamesOf(c).length)} ${t("found")}</small></a>`).join("")}</div>`;

  // زنجیرە یارییەکان: بەشەکانی هەر زنجیرەیەک بە ڕیزی دەرچوون. ئەوەی پەڕەی هەبێت g ـی هەیە، ئەوانی تر تەنها ناو و ساڵ
  const partsOf = s => [...s.games.map(gameOf).map(g => ({ g, year: +g.date.slice(0, 4), at: +g.date.slice(0, 4) + (g.date.slice(5, 7) || 6) / 13 })),
    ...s.rest.map(([name, year]) => ({ name, year, at: year + .5 }))].sort((a, b) => a.at - b.at);
  const span = list => { const a = list[0].year, b = list.at(-1).year; return num(a === b ? a : `${a}–${b}`); };
  // وێنەی زنجیرەکە: نوێترین بەش کە نمرەی باش بێت
  const poster = s => { const list = sorted(s.games.map(gameOf), "new").filter(g => !SMALL.includes(g.id)); return list.find(g => g.rating >= 80) || list[0] || gameOf(s.games[0]); };
  const chainCard = s => { const all = partsOf(s); return `<a href="#s-${s.id}">${pic(poster(s).id)}<b>${name(s)}</b><small>${num(all.length)} ${t(all.length > 10 ? "parts" : "partsFew")}${comma()}${span(all)}</small></a>`; };
  const chainCards = list => `<div class="studios">${list.map(chainCard).join("")}</div>`;

  const posts = () => `<div class="posts">${ARTICLES.map(a => `
    <a href="#a-${a.id}">${pic(a.img)}<small>${t(a.kind)}</small><h3>${say(a.title)}</h3></a>`).join("")}</div>`;

  // وێنەی گەورەی سەرەوەی پەڕە، لەگەڵ ناو و دەقێکی کورت لەسەری
  const hero = (id, title, text, long) => `<section class="hero${SMALL.includes(id) ? " small" : ""}${long ? " long" : ""}">${wide(id)}<div class="over">${SMALL.includes(id) ? cover(id) : ""}<h1>${title}</h1>${text ? `<p>${text}</p>` : ""}</div></section>`;

  // یەکەم ڕستەی ناساندنەکە
  const line = g => say(INTRO[g.id]).match(/^.*?[.؟?!](?=\s|$)/)?.[0] || say(INTRO[g.id]);
  const scene = g => `${wide(g.id)}<span class="over"><b>${name(g)}</b><span>${line(g)}</span></span>`;

  // سەردێڕی بەشێک، لەگەڵ لینکی "هەمووی ببینە"
  const head = (title, link) => `<div class="head"><h2>${t(title)}</h2><a href="#${link}">${t("seeAll")}</a></div>`;

  const searchBox = `<input id="q" name="q" type="search" autocomplete="off" placeholder="" aria-label="">`;

  // لیستێک کە لە شوێنی خۆی دەکرێتەوە. what ناوی لیستەکەیە، و ئەوەی بەهای نییە (null) سەردێڕی بەشێکە
  // لیستی زۆر درێژ خانەیەکی گەڕانی لە سەرەوە هەیە
  const pop = (what, list, now, label) => `<button class="open" id="${what}" aria-expanded="false"${label ? ` aria-label="${label}: ${list.find(x => x[0] === now)[1]}"` : ""}><span dir="auto">${list.find(x => x[0] === now)[1]}</span>${arrow}</button>
    <div class="list">${list.length > 40 ? `<input type="search" class="seek" autocomplete="off" placeholder="${t("seek")}" aria-label="${t("seek")}">` : ""}${list.map(([v, text], i) => v === null ? `<p>${text}</p>` : `<button data-pick="${what}" data-v="${v}" aria-pressed="${v === now}" style="--i:${Math.min(i, 9)}">${text}</button>`).join("")}</div>`;
  const field = (what, list, now, label) => `<div class="pop field">${pop(what, list, now, label)}</div>`;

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

  const home = () => `
    <section class="hero first"><a class="screen" href="#g-${SHOW[now]}">${scene(gameOf(SHOW[now]))}</a>
      <div class="picks${play ? " auto" : ""}">${SHOW.map((id, i) => `<button data-show="${i}" aria-pressed="${i === now}" aria-label="${gameOf(id).name}">${pic(id)}</button>`).join("")}</div></section>
    <section class="find"><h1>${t("tagline")}</h1><form id="find">${searchBox}<button class="button">${t("searchGo")}</button></form></section>
    <section>${best()}</section>
    <section><div class="head"><h2>${t("watchKurd")}</h2><a href="#games" data-see="kurd">${t("seeAll")}</a></div>
      <div class="covers">${sorted(kurdish, "new").slice(0, 6).map(g => card(g, WATCH[g.id].filter(isKurdish).map(w => who(w[0])).join(comma()))).join("")}</div></section>
    <section>${head("chainsAll", "chains")}<p class="lead">${t("chainsText")}</p>${chainCards(SERIES.slice(0, 6))}</section>
    <section>${head("fresh", "games")}${cards(sorted(GAMES, "new").slice(0, 6), "new")}</section>
    <section>${head("companies", "companies")}${studios(6)}</section>
    <section>${head("latest", "articles")}${posts()}</section>`;

  const games = () => `<section><h1>${t("games")}</h1>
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
      const text = plain(`${g.name} ${g.c.name} ${AKA[g.id]} ${GENRES[g.genre].join(" ")}`);
      return words.every(w => text.includes(w)) && (!F.genre || g.genre === F.genre) && (!F.mode || (F.mode === "kurd" ? kurdish.includes(g) : MODE[g.id] !== (F.mode === "story" ? "multi" : "story"))) && (!F.studio || gamesOf(COMPANIES.find(c => c.id === F.studio)).includes(g)) && (!F.free || g.free);
    }), F.sort);
    swap(find("list"), list.length
      ? `<p class="note">${num(list.length)} ${t("found")}</p>${cards(list.slice(0, shown), F.sort)}${list.length > shown ? `<button class="more" id="next"><span>${t("seeMore")}</span>${arrow}</button>` : ""}`
      : `<div class="empty"><p>${t("nothing")}</p><button id="clear" class="button">${t("clear")}</button></div>`);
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
      ${crumbs([["companies", t("companies")]])}<p class="lead">${say(f.about)}</p>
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

  const game = g => {
    const s = g.sales, users = s && s[1] === "users", pc = PC[g.id];
    const need = (label, i) => pc.min[i] && `<div><h3>${t(label)}</h3><p>${`<bdi>${pc.min[i]}</bdi>`}</p>${pc.rec ? `<p><bdi>${pc.rec[i]}</bdi></p>` : ""}</div>`;
    const links = [
      ...(live(g) ? [[t("players"), `https://store.steampowered.com/app/${g.steam[0]}`]] : []),
      ...(s ? [[t(users ? "audience" : "sales"), s[3]]] : []),
      ...(g.rating ? [[t("rating"), `https://www.metacritic.com/game/${g.mc}/`]] : []),
      ...g.awards.map(a => [`<bdi>${a[0]} ${a[1]}</bdi>`, awardLink(a)]),
      [t("images"), pictures(g)],
      ...(pc ? [[t("needs"), `https://store.steampowered.com/app/${g.req || g.steam[0]}`]] : []),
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
      <small>${[lang === "no" && SPOKEN.no[L], n && countParts(n), !INSIDE && "<bdi>YouTube</bdi>"].filter(Boolean).join(comma()) || t("oneVideo")}</small>${some ? `<small>${t("someOf")}</small>` : ""}
      ${old ? `<small class="back">${t("goOn")}: ${[n && `${t("part")} ${num(old.i + 1)}`, left > 0 && clock(left)].filter(Boolean).join(comma()) || t("again")}</small>` : ""}</span></a></li>`;
    });
    const stars = (STARS[g.id] || []).map(([x, job, id, lang = "en"]) => out(/^http/.test(id) ? id : `https://www.youtube.com/@${id}`, `<b>${who(x)}${tag(lang)}</b><small>${JOBS[job][L]}${comma()}<bdi>${/twitch/.test(id) ? "Twitch" : "YouTube"}</bdi></small>`));

    return `${hero(g.id, name(g), MODES[MODE[g.id]][L])}<section class="game">
      ${crumbs([["companies", t("companies")], [`c-${g.c.id}`, name(g.c)]])}
      <div class="intro"><div><p class="lead">${say(INTRO[g.id])}</p><button class="button" data-duel="${g.id}">${t("vs")}</button></div>
        <dl>${[["maker", `<a class="firm" href="#c-${g.c.id}">${badge(g.c)}${name(g.c)}</a>`], ...(g.chain ? [["chains", `<a href="#s-${g.chain.id}">${name(g.chain)}</a>`]] : []), ["released", date(g.date)], ["genre", GENRES[g.genre][L]], ["platforms", `<bdi>${g.on}</bdi>`], ["price", t(g.free ? "free" : "paid")]]
          .map(([k, v]) => `<div><dt>${t(k)}</dt><dd>${v}</dd></div>`).join("")}</dl></div>

      ${watch.length ? `<h2>${t("watch")}</h2><ul class="watch">${watch.join("")}</ul>` : ""}

      <h2>${t("numbers")}</h2><div class="figures">
        ${live(g) ? box(t("players"), big(live(g)), `${t("steam")}${comma()}${liveTime(g)}${g.hub ? `<br>${t("hub")}` : g.pair ? `<br>${t("pair")}` : ""}`) : box(t("players"), "—", t(g.steam ? "steamless" : "nolive"))}
        ${s ? box(t(users ? "audience" : "sales"), amount(s), `${t(s[1])}${comma()}${t("asof")} ${date(s[2])}${s[4] === "guess" ? `<br>${t("salesGuess")}` : ""}`) : box(t("sales"), "—", t(g.free ? "freenote" : "nosales"))}
        ${!g.rating ? box(t("rating"), "—", t("nocritics")) : box(t("rating"), num(g.rating), `${t("critics")}<span class="bar"><span style="width:${g.rating}%"></span></span>`)}
      </div>

      ${stars.length ? `<h2>${t("stars")}</h2><ul class="stars">${stars.join("")}</ul>` : ""}

      ${shots.length ? `<h2>${t("shots")}</h2><div class="shots">${shots.join("")}</div>` : ""}

      <h2>${t("awards")}</h2>${prizes.length ? fold("awards", `<ul class="prizes">${prizes.join("")}</ul>`, prizes.length, 4) : `<p class="lead">${t(g.date < "2013-11" ? "noawards2" : "noawards")}</p>`}

      <h2>${t("needs")}</h2>${pc ? `<div class="needs"><div><h3></h3><p>${t("min")}</p>${pc.rec ? `<p>${t("rec")}</p>` : ""}</div>
        ${["cpu", "gpu", "ram", "disk"].map(need).filter(Boolean).join("")}</div>` : `<p class="lead">${t(g.steam ? "noneeds" : /PC/.test(g.on) ? "notsteam" : /DOS/.test(g.on) ? "olddos" : "nopc")}</p>`}

      ${kin.length ? `${head("sameChain", `s-${g.chain.id}`)}${fold("kin", cards(kin, "new"), kin.length, 4)}` : ""}
      ${more.length ? `<h2>${t("more")}</h2>${fold("games", cards(more, "rating"), more.length, 4)}` : ""}
      ${sources(links)}
    </section>`;
  };

  /* ٥.١ پەڕەی ڤیدیۆ: لێدەرەکە لە سەرەوە، هەموو بەشەکان لە ژێریدا */
  const INSIDE = true;                                                     // claude.ai ڕێگە بە لێدەری YouTube نادات، بۆیە tools/claude.js لەوێ دەیکات بە false
  const YT = "https://www.youtube.com";

  // چیت سەیر کردووە: { یەکەم ڤیدیۆی لیستەکە: { i: کام بەش, id: ڤیدیۆکەی, at: { ڤیدیۆ: چرکە، یان -1 ئەگەر تەواو بووبێت } } }
  let WATCHED = {};
  try { WATCHED = JSON.parse(localStorage.getItem("watched")) || {}; } catch {}
  const keep = () => { try { localStorage.setItem("watched", JSON.stringify(WATCHED)); } catch {} };
  const clock = s => { const two = n => String(n).padStart(2, "0"), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return num(h ? `${h}:${two(m)}:${two(Math.floor(s % 60))}` : `${m}:${two(Math.floor(s % 60))}`); };

  const filmPage = (g, [x, lang, , n, some]) => `<section class="film">
    ${crumbs([[`c-${g.c.id}`, name(g.c)], [`g-${g.id}`, name(g)]])}
    <h1>${who(x)}${tag(lang)}</h1>
    <div class="cinema${n ? "" : " one"}">
      <div class="stage"><div id="player"></div></div>
      <div class="about"><p id="now" aria-live="polite"></p><p id="oops" class="note" hidden>${t("oops")}</p>
        <div class="keys">${n ? `<button data-go="-1">${t("before")}</button><button data-go="1">${t("after")}</button>` : ""}<button id="big" hidden>${t("bigger")}</button><a id="tube" target="_blank" rel="noopener">${t("onTube")}</a></div>
        ${INSIDE ? "" : `<p class="note">${t("outside")}</p>`}${some ? `<p class="note">${t("someOf")}</p>` : ""}</div>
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
    if (go) { Object.assign(memory(), { i, id }); keep(); }
    find("oops").hidden = true;
    if (!INSIDE) find("player").innerHTML = `<a href="${tubeLink(i)}" target="_blank" rel="noopener" class="play" aria-label="${t("onTube")}">${pic(film.g.id)}</a>`;
    else if (film.live) order("loadVideoById", { videoId: id, startSeconds: at });
    else find("player").innerHTML = `<iframe id="tv" src="${YT}/embed/${id}?enablejsapi=1&playsinline=1&rel=0&start=${at}${go ? "&autoplay=1" : ""}${/^http/.test(location.origin) ? `&origin=${location.origin}` : ""}" title="${film.g.name}" allow="autoplay; encrypted-media; fullscreen; picture-in-picture; web-share" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe><button id="small" aria-label="${t("smaller")}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5"/></svg></button>`;
    mark();
  };

  const loadParts = lang => PARTS[lang] ? null : new Promise(done => { const s = document.createElement("script"); s.src = `parts-${lang}.js`; s.onload = s.onerror = done; document.head.append(s); });
  const openFilm = async (g, w) => {
    const [, lang, id, n] = w, my = film = { g, w, first: id.slice(0, 11), i: 0, live: false, on: null };
    if (n) await loadParts(lang);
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
    const at = Math.floor(info.currentTime), long = info.duration || sec, old = Object.assign(memory(), { i: film.i, id });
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
      ${row("tgaWins", wins, g => num(wins(g)))}
      ${plainRow("maker", g => name(g.c))}${plainRow("released", g => date(g.date))}${plainRow("genre", g => GENRES[g.genre][L])}${plainRow("mode", g => MODES[MODE[g.id]][L])}
      ${plainRow("price", g => t(g.free ? "free" : "paid"))}${plainRow("platforms", g => `<bdi>${g.on}</bdi>`)}`;
  };
  const compare = () => {
    const all = COMPANIES.flatMap(c => [[null, c.name], ...c.games.map(g => [g.id, g.name])]);
    return `<section><h1>${t("compare")}</h1><p class="lead">${t("pick")}</p>
      <div class="duel">${[0, 1].map(i => `<div><div class="face">${face(gameOf(duel[i]))}</div>${field("duel" + i, all, duel[i], t(i ? "p2" : "p1"))}</div>`).join("")}</div>
      <div class="versus">${versus()}</div><p class="note">${t("steam")}${comma()}${liveTime()}</p></section>`;
  };

  const articles = () => `<section><h1>${t("articles")}</h1>${posts()}</section>`;

  const story = a => `${hero(a.img, say(a.title), "", true)}
    <section class="story">${crumbs([["articles", t("articles")]])}${a.body[L].map(p => `<p>${say([p, p, p, p])}</p>`).join("")}${a.link ? `<a class="button" href="#${a.link}">${name(gameOf(a.link.slice(2)))}</a>` : ""}</section>`;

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
  const PAGES = { games, companies, chains, rankings, compare, articles };
  const pageFor = hash => {
    if (PAGES[hash]) return PAGES[hash]();
    const id = hash.slice(2), kind = hash.slice(0, 2);
    const c = kind === "c-" && COMPANIES.find(x => x.id === id); if (c) return company(c);
    const g = kind === "g-" && gameOf(id); if (g) return game(g);
    const v = filmOf(hash); if (v) return filmPage(...v);
    const s = kind === "s-" && SERIES.find(x => x.id === id); if (s) return chain(s);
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

  const show = () => {
    const hash = location.hash.slice(1), was = drawn === L && !calm.matches && places();
    document.documentElement.lang = ["ckb", "kmr-Arab", "ar", "en"][L];
    document.documentElement.dir = LANGS[L][2];
    document.querySelectorAll("[data-t]").forEach(e => e.textContent = t(e.dataset.t));
    if (drawn !== L) document.querySelectorAll(".logo").forEach(e => e.innerHTML = logo());
    drawn = L;
    const at = /^[cgv]-/.test(hash) ? "companies" : /^s-/.test(hash) ? "chains" : /^a-/.test(hash) ? "articles" : PAGES[hash] ? hash : "home";
    document.querySelectorAll("#menu a").forEach(a => {
      a.lastElementChild.textContent = t(a.dataset.icon);
      a.dataset.icon === at ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current");
    });
    menu.forEach(a => a.moving && a.moving.cancel());
    glide(find("menu"));
    if (was) settle(was);
    find("lang").ariaLabel = `${t("language")}: ${LANGS[L][1]}`;
    if (film) keep();
    film = null;
    find("page").innerHTML = pageFor(hash);
    const v = filmOf(hash); if (v) openFilm(...v);
    const tabs = document.querySelector(".tabs"); if (tabs) { glide(tabs); sizes.observe(tabs); }
    if (find("q")) { find("q").placeholder = find("q").ariaLabel = t("search"); find("q").value = F.q; }
    if (find("list")) drawList(true);
  };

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
  const fight = (i, v) => { duel[i] = v; turn(() => { page.querySelectorAll(".face")[i].innerHTML = face(gameOf(v)); page.querySelector(".versus").innerHTML = versus(); }); };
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
    shut(open && b);
    if (open) unfold(b);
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
  page.addEventListener("submit", e => { e.preventDefault(); go("games"); });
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
    if (b.dataset.part && film.i !== +b.dataset.part) put(+b.dataset.part, true);
    if (b.dataset.go) put(film.i + +b.dataset.go, true);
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

  addEventListener("hashchange", e => {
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
}
