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
  const wide = id => `<img src="img/${id}.webp" width="1600" height="900" alt="">`;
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
  const GAMES = COMPANIES.flatMap(c => c.games.map(g => ({ ...g, c })));
  const gameOf = id => GAMES.find(g => g.id === id);
  const live = g => LIVE.now[g.id] || 0;
  const wins = g => g.awards.reduce((n, a) => n + (a[0] === TGA ? a[2].length : 0), 0);
  const copies = g => g.sales && g.sales[1] !== "users" ? g.sales[0] : 0;
  const amount = s => `${s[4] === "about" ? t("approx") + " " : s[4] === "over" ? t("over") + " " : ""}${num(s[0])} ${t("million")}`;

  // هەر پێوەرێک: چۆن بەهاکەی دەخوێنینەوە و چۆن پیشانی دەدەین
  const SORTS = {
    live:   { text: "byLive",   get: live,            show: g => live(g) ? `${big(live(g))} <small>${t("online")}</small>` : t("unknown") },
    new:    { text: "byNew",    get: g => Date.parse(g.date), show: g => date(g.date.slice(0, 7)) },
    rating: { text: "byRating", get: g => g.rating,   show: g => num(`${g.rating}/100`) },
    sales:  { text: "bySales",  get: copies,          show: g => copies(g) ? `${num(copies(g))} ${t("million")}` : t(g.free ? "free" : "unknown") },
    awards: { text: "byAwards", get: wins,            show: g => `${num(wins(g))} ${t("trophies")}` },
  };
  const sorted = (list, by) => [...list].sort((a, b) => SORTS[by].get(b) - SORTS[by].get(a));

  /* ٣. پارچەکان کە لە چەند پەڕەیەکدا بەکار دێن */
  const crumbs = list => `<nav class="crumbs">${list.map(([href, text]) => `<a href="#${href}">${text}</a>`).join("")}</nav>`;

  const card = (g, by = "rating") => `<a class="cover" href="#g-${g.id}">${cover(g.id)}<b>${name(g)}</b><small>${SORTS[by].show(g)}</small></a>`;
  const cards = (list, by) => `<div class="covers">${list.map(g => card(g, by)).join("")}</div>`;

  // لیستی باشترینەکان: ژمارە، وێنە، ناو، هێڵ، بەها
  const table = (list, by) => {
    const max = by === "rating" ? 100 : Math.max(...list.map(SORTS[by].get));
    return `<ol class="scores">${list.map((g, i) => `<li><a href="#g-${g.id}">
      <i class="n">${i + 1}</i>${pic(g.id)}
      <span><b>${by === "live" && g.hub ? "<bdi>Call of Duty</bdi>" : name(g)}</b><span class="bar"><span style="width:${SORTS[by].get(g) / max * 100}%"></span></span></span>
      <strong>${SORTS[by].show(g)}</strong></a></li>`).join("")}</ol>`;
  };
  // هەموو یارییەکانی Call of Duty یەک ژمارەیان هەیە، بۆیە تەنها جارێک دەردەکەون
  const ranked = by => sorted(GAMES.filter(g => SORTS[by].get(g) > 0 && !(by === "live" && g.id === "cod-bo6")), by);

  const studios = () => `<div class="studios">${COMPANIES.map(c => `
    <a href="#c-${c.id}">${pic(c.games[0].id)}<b>${name(c)}</b><small>${LANDS[c.land][L]}${comma()}${num(FIRMS[c.id].founded.slice(0, 4))}</small><small>${num(c.games.length)} ${t("found")}</small></a>`).join("")}</div>`;

  const posts = () => `<div class="posts">${ARTICLES.map(a => `
    <a href="#a-${a.id}">${pic(a.img)}<small>${t(a.kind)}</small><h3>${say(a.title)}</h3></a>`).join("")}</div>`;

  // وێنەی گەورەی سەرەوەی پەڕە، لەگەڵ ناو و دەقێکی کورت لەسەری
  const hero = (id, title, text) => `<section class="hero${SMALL.includes(id) ? " small" : ""}">${wide(id)}<div class="over">${SMALL.includes(id) ? cover(id) : ""}<h1>${title}</h1>${text ? `<p>${text}</p>` : ""}</div></section>`;

  // یەکەم ڕستەی ناساندنەکە
  const line = g => say(INTRO[g.id]).match(/^.*?[.؟?!](?=\s|$)/)?.[0] || say(INTRO[g.id]);
  const scene = g => `${wide(g.id)}<span class="over"><b>${name(g)}</b><span>${line(g)}</span></span>`;

  // سەردێڕی بەشێک، لەگەڵ لینکی "هەمووی ببینە"
  const head = (title, link) => `<div class="head"><h2>${t(title)}</h2><a href="#${link}">${t("seeAll")}</a></div>`;

  const searchBox = `<input id="q" name="q" type="search" autocomplete="off" placeholder="" aria-label="">`;
  const options = (list, now) => list.map(([v, text]) => `<option value="${v}"${v === now ? " selected" : ""}>${text}</option>`).join("");

  /* ٤. ئەوەی بەکارهێنەر هەڵیبژاردووە */
  const F = { q: "", genre: "", studio: "", sort: "live", free: false };  // فلتەرەکانی پەڕەی یارییەکان
  let rank = "live";                                                       // جۆری ڕیزبەندی
  const duel = ["gta-5", "rdr-2"];                                         // دوو یارییەکەی بەراورد
  const SHOW = ["rdr-2", "tsushima", "cyberpunk-2077", "god-of-war", "battlefield-6", "elden-ring"];
  let now = 0;                                                             // کام یاری لە سەرەوەیە

  /* ٥. پەڕەکان */
  const home = () => `
    <section class="hero first"><a class="screen" href="#g-${SHOW[now]}">${scene(gameOf(SHOW[now]))}</a>
      <div class="picks">${SHOW.map((id, i) => `<button data-show="${i}" aria-pressed="${i === now}" aria-label="${gameOf(id).name}">${pic(id)}</button>`).join("")}</div></section>
    <section class="find"><h1>${t("tagline")}</h1><form id="find">${searchBox}<button class="button">${t("searchGo")}</button></form></section>
    <section>${head("top", "rankings")}${table(ranked("live").slice(0, 5), "live")}<p class="note">${t("steam")}${comma()}${liveTime()}</p></section>
    <section>${head("fresh", "games")}${cards(sorted(GAMES, "new").slice(0, 6), "new")}</section>
    <section>${head("companies", "companies")}${studios()}</section>
    <section>${head("latest", "articles")}${posts()}</section>`;

  const games = () => `<section><h1>${t("games")}</h1>
    <div class="filters">
      ${searchBox}
      <select id="genre" aria-label="${t("genre")}">${options([["", t("allGenres")], ...Object.keys(GENRES).map(k => [k, GENRES[k][L]])], F.genre)}</select>
      <select id="studio" aria-label="${t("maker")}">${options([["", t("allStudios")], ...COMPANIES.map(c => [c.id, c.name])], F.studio)}</select>
      <select id="sort" aria-label="${t("sort")}">${options(Object.keys(SORTS).map(k => [k, t(SORTS[k].text)]), F.sort)}</select>
      <label class="check"><input type="checkbox" id="free"${F.free ? " checked" : ""}> ${t("onlyFree")}</label>
    </div>
    <div id="list" aria-live="polite"></div></section>`;

  // پیتەکان یەک دەخەین بۆ ئەوەی گەڕان بە کیبۆردی عەرەبی و کوردی هەردوو کار بکات
  const plain = s => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f'’:.\u200c]/g, "")
    .replace(/[يىێ]/g, "ی").replace(/ك/g, "ک").replace(/[هةە]/g, "ه").replace(/ڵ/g, "ل").replace(/ڕ/g, "ر").replace(/[ۆؤ]/g, "و")
    .replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[۰-۹]/g, d => "۰۱۲۳۴۵۶۷۸۹".indexOf(d));

  const drawList = () => {
    const words = plain(F.q).split(/\s+/).filter(Boolean);
    const list = sorted(GAMES.filter(g => {
      const text = plain(`${g.name} ${g.c.name} ${AKA[g.id]} ${GENRES[g.genre].join(" ")}`);
      return words.every(w => text.includes(w)) && (!F.genre || g.genre === F.genre) && (!F.studio || g.c.id === F.studio) && (!F.free || g.free);
    }), F.sort);
    find("list").innerHTML = list.length
      ? `<p class="note">${num(list.length)} ${t("found")}</p>${cards(list, F.sort)}`
      : `<div class="empty"><p>${t("nothing")}</p><button id="clear" class="button">${t("clear")}</button></div>`;
  };

  const companies = () => `<section><h1>${t("companies")}</h1>${studios()}</section>`;

  // سەرچاوەکان: [ناو، لینک]
  const sources = list => `<h2>${t("sources")}</h2><ul class="sources">${list.map(([text, url]) => `<li>${text}: <a href="${url}" target="_blank" rel="noopener"><bdi>${new URL(url).hostname.replace("www.", "")}</bdi></a></li>`).join("")}</ul>`;
  const box = (title, value, text) => `<div><h3>${title}</h3><strong>${value}</strong><p>${text}</p></div>`;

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
    const income = [
      m.who && `${t("alone")} ${t("group")} <bdi>${m.who}</bdi>`, m.guess && t("guess"), m.note && say(m.note),
      m.usd && `${t("approx")} ${cash(m.usd, "bn", "usd")}`,
      m.net && `${t(m.net < 0 ? "loss" : "profit")}: ${cash(m.net, m.of, m.in)}`, `${t("yearTo")} ${date(m.to)}`];

    return `${hero(c.games[0].id, name(c), `${LANDS[c.land][L]}${comma()}${t("since")} ${num(f.founded.slice(0, 4))}`)}<section class="game">
      ${crumbs([["companies", t("companies")]])}<p class="lead">${say(f.about)}</p>
      <h2>${t("numbers")}</h2><div class="figures">
        ${box(t("revenue"), `${m.over ? `${t("over")} ` : m.guess ? `${t("approx")} ` : ""}${cash(m.n, m.of, m.in)}`, income.filter(Boolean).join("<br>"))}
        ${n ? box(t("staff"), `${how ? `${t(word[how])} ` : ""}${big(n)}`, `${t("asof")} ${date(when)}`) : box(t("staff"), "—", t("nostaff"))}
        ${box(t("age"), `${num(age(f.founded))} ${t("years")}`, `${t("born")}: ${date(f.founded)}`)}
      </div>
      <h2>${t("facts")}</h2><dl class="facts">${facts.map(([k, v]) => `<div><dt>${t(k)}</dt><dd>${v}</dd></div>`).join("")}</dl>
      <h2>${t("history")}</h2><ol class="history">${f.past.map(([y, ...text]) => `<li>${num(y)}<p>${say(text)}</p></li>`).join("")}</ol>
      <h2>${t("itsGames")}</h2><div class="films">${GAMES.filter(g => g.c.id === c.id).map(g => `<a href="#g-${g.id}">${pic(g.id)}
        <span><b>${name(g)}</b><small>${GENRES[g.genre][L]}${comma()}${num(g.date.slice(0, 4))}</small>
          <small>${t("rating")} ${num(g.rating)}${live(g) ? `${comma()}${big(live(g))} ${t("online")}` : ""}</small></span></a>`).join("")}</div>
      ${sources([[t("revenue"), m.src], ...(f.staff ? [[t("staff"), f.staff[2]]] : []), ...(f.ownerSrc ? [[t("owner"), f.ownerSrc]] : []),
        ...(f.more || []).map(u => [t("news2"), u]), [t("general"), WIKI + f.wiki]])}
    </section>`;
  };

  const awardLink = a => a[3] || `https://thegameawards.com/${a[1] === 2026 ? "winners/game-of-the-year" : `rewind/year-${a[1]}`}`;

  const pictures = g => SHOTS[g.id] ? `https://store.steampowered.com/app/${g.req || (g.steam || [252950])[0]}` : `https://www.metacritic.com/game/${g.mc}/`;

  const game = g => {
    const s = g.sales, users = s && s[1] === "users", pc = PC[g.id];
    const need = (label, i) => pc.min[i] && `<div><h3>${t(label)}</h3><p>${`<bdi>${pc.min[i]}</bdi>`}</p>${pc.rec ? `<p><bdi>${pc.rec[i]}</bdi></p>` : ""}</div>`;
    const links = [
      ...(live(g) ? [[t("players"), `https://store.steampowered.com/app/${g.steam[0]}`]] : []),
      ...(s ? [[t(users ? "audience" : "sales"), s[3]]] : []),
      [t("rating"), `https://www.metacritic.com/game/${g.mc}/`],
      ...g.awards.map(a => [`<bdi>${a[0]} ${a[1]}</bdi>`, awardLink(a)]),
      [t("images"), pictures(g)],
      ...(pc ? [[t("needs"), `https://store.steampowered.com/app/${g.req || g.steam[0]}`]] : []),
    ];
    const more = GAMES.filter(x => x.c.id === g.c.id && x.id !== g.id);

    const shots = Array.from({ length: SHOTS[g.id] }, (_, i) => `<img src="img/${g.id}-${i + 1}.webp" width="1100" height="619" alt="" loading="lazy">`);

    return `${hero(g.id, name(g))}<section class="game">
      ${crumbs([["companies", t("companies")], [`c-${g.c.id}`, name(g.c)]])}
      <div class="intro"><div><p class="lead">${say(INTRO[g.id])}</p><button class="button" data-duel="${g.id}">${t("vs")}</button></div>
        <dl>${[["maker", `<a href="#c-${g.c.id}">${name(g.c)}</a>`], ["released", date(g.date)], ["genre", GENRES[g.genre][L]], ["platforms", `<bdi>${g.on}</bdi>`], ["price", t(g.free ? "free" : "paid")]]
          .map(([k, v]) => `<div><dt>${t(k)}</dt><dd>${v}</dd></div>`).join("")}</dl></div>

      <h2>${t("numbers")}</h2><div class="figures">
        ${live(g) ? box(t("players"), big(live(g)), `${t("steam")}${comma()}${liveTime(g)}${g.hub ? `<br>${t("hub")}` : ""}`) : box(t("players"), "—", t("nolive"))}
        ${s ? box(t(users ? "audience" : "sales"), amount(s), `${t(s[1])}${comma()}${t("asof")} ${date(s[2])}`) : box(t("sales"), "—", t(g.free ? "freenote" : "nosales"))}
        ${box(t("rating"), num(g.rating), `${t("critics")}<span class="bar"><span style="width:${g.rating}%"></span></span>`)}
      </div>

      ${shots.length ? `<h2>${t("shots")}</h2><div class="shots">${shots.join("")}</div>` : ""}

      <h2>${t("awards")}</h2>${g.awards.length ? `<ul class="prizes">${g.awards.flatMap(a => a[2].map(p => `<li><b>${say(PRIZES[p])}</b><small><bdi>${a[0]}</bdi> ${num(a[1])}</small></li>`)).join("")}</ul>` : `<p class="lead">${t("noawards")}</p>`}

      <h2>${t("needs")}</h2>${pc ? `<div class="needs"><div><h3></h3><p>${t("min")}</p>${pc.rec ? `<p>${t("rec")}</p>` : ""}</div>
        ${["cpu", "gpu", "ram", "disk"].map(need).filter(Boolean).join("")}</div>` : `<p class="lead">${t(/PC/.test(g.on) ? "notsteam" : "nopc")}</p>`}

      ${more.length ? `<h2>${t("more")}</h2>${cards(more, "rating")}` : ""}
      ${sources(links)}
    </section>`;
  };

  const rankings = () => `<section><h1>${t("rankings")}</h1>
    <div class="tabs">${["live", "rating", "sales", "awards"].map(k => `<button data-rank="${k}" aria-pressed="${k === rank}">${t(SORTS[k].text)}</button>`).join("")}</div>
    ${table(ranked(rank).slice(0, 20), rank)}
    <p class="note">${rank === "live" ? `${t("steam")}${comma()}${liveTime()}. ` : rank === "awards" ? `${t("tgaWins")}. ` : rank === "rating" ? `${t("critics")}. ` : ""}${rank === "rating" ? "" : t("rankNote")}</p></section>`;

  const compare = () => {
    const [a, b] = duel.map(gameOf);
    const choose = (i, g) => `<div class="p${i + 1}">${cover(g.id)}<b>${name(g)}</b>
      <select id="duel${i}" dir="ltr" aria-label="${t(i ? "p2" : "p1")}">${COMPANIES.map(c => `<optgroup label="${c.name}">${options(c.games.map(x => [x.id, x.name]), g.id)}</optgroup>`).join("")}</select></div>`;
    const row = (label, value, show) => {
      const [x, y] = [value(a), value(b)];
      const cell = (g, me, other, i) => `<p class="p${i}${x && y && me > other ? " win" : ""}">${show(g) || t("unknown")}</p>`;
      return `<div class="row"><h3>${t(label)}</h3>${cell(a, x, y, 1)}${cell(b, y, x, 2)}</div>`;
    };
    const plainRow = (label, show) => row(label, () => 0, show);
    return `<section><h1>${t("compare")}</h1><p class="lead">${t("pick")}</p>
      <div class="duel">${choose(0, a)}${choose(1, b)}</div>
      <div class="versus">
        ${row("players", live, g => live(g) && big(live(g)))}
        ${row("sales", copies, g => copies(g) ? amount(g.sales) : g.free ? t("free") : "")}
        ${row("rating", g => g.rating, g => num(g.rating))}
        ${row("tgaWins", wins, g => num(wins(g)))}
        ${plainRow("maker", g => name(g.c))}${plainRow("released", g => date(g.date))}${plainRow("genre", g => GENRES[g.genre][L])}
        ${plainRow("price", g => t(g.free ? "free" : "paid"))}${plainRow("platforms", g => `<bdi>${g.on}</bdi>`)}
      </div><p class="note">${t("steam")}${comma()}${liveTime()}</p></section>`;
  };

  const articles = () => `<section><h1>${t("articles")}</h1>${posts()}</section>`;

  const story = a => `${hero(a.img, say(a.title))}
    <section class="story">${crumbs([["articles", t("articles")]])}${a.body[L].map(p => `<p>${say([p, p, p, p])}</p>`).join("")}${a.link ? `<a class="button" href="#${a.link}">${name(gameOf(a.link.slice(2)))}</a>` : ""}</section>`;

  /* ٦. کام پەڕە پیشان بدرێت؟ لە #ـی لینکەکەوە دەیزانین */
  const PAGES = { games, companies, rankings, compare, articles };
  const pageFor = hash => {
    if (PAGES[hash]) return PAGES[hash]();
    const id = hash.slice(2), kind = hash.slice(0, 2);
    const c = kind === "c-" && COMPANIES.find(x => x.id === id); if (c) return company(c);
    const g = kind === "g-" && gameOf(id); if (g) return game(g);
    const a = kind === "a-" && ARTICLES.find(x => x.id === id); if (a) return story(a);
    return home();
  };

  const show = () => {
    const hash = location.hash.slice(1);
    document.documentElement.lang = ["ckb", "kmr-Arab", "ar", "en"][L];
    document.documentElement.dir = LANGS[L][2];
    document.querySelectorAll("[data-t]").forEach(e => e.textContent = t(e.dataset.t));
    const at = /^[cg]-/.test(hash) ? "companies" : /^a-/.test(hash) ? "articles" : hash;
    document.querySelectorAll("#menu a").forEach(a => {
      a.lastElementChild.textContent = t(a.dataset.icon);
      a.dataset.icon === at ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current");
    });
    find("lang").ariaLabel = t("language");
    find("page").innerHTML = pageFor(hash);
    if (find("q")) { find("q").placeholder = find("q").ariaLabel = t("search"); find("q").value = F.q; }
    if (find("list")) drawList();
  };

  /* ٧. ئایکۆنەکانی مێنیو */
  const ICONS = {
    games:     "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
    companies: "M5 21V4h9v17M14 9h5v12M3 21h18M8 8h3M8 12h3M8 16h3",
    rankings:  "M5 20v-7M12 20V4M19 20v-11",
    compare:   "M8 4 4 8l4 4M4 8h16M16 12l4 4-4 4M20 16H4",
    articles:  "M5 3h14v18H5zM9 8h6M9 12h6M9 16h3",
  };
  document.querySelectorAll("#menu a").forEach(a => a.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[a.dataset.icon]}"/></svg><span></span>`);

  /* ٨. دەستپێکردن و گوێگرتن لە بەکارهێنەر */
  find("lang").innerHTML = LANGS.map((l, i) => `<option value="${i}">${l[1]}</option>`).join("");
  find("lang").value = L;
  find("lang").addEventListener("change", e => {
    L = +e.target.value;
    try { localStorage.setItem("lang", LANGS[L][0]); } catch {}
    show();
  });

  const page = find("page");
  page.addEventListener("input", e => {
    if (e.target.id === "q") { F.q = e.target.value; if (find("list")) drawList(); }
  });
  page.addEventListener("change", e => {
    const { id, value, checked } = e.target;
    if (id === "free") { F.free = checked; drawList(); }
    if (["genre", "studio", "sort"].includes(id)) { F[id] = value; drawList(); }
    if (id === "duel0" || id === "duel1") { duel[+id[4]] = value; show(); find(id).focus({ preventScroll: true }); }
  });
  page.addEventListener("submit", e => { e.preventDefault(); location.hash = "games"; });
  page.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.show) { play = false; project(+b.dataset.show); }
    if (b.id === "clear") { Object.assign(F, { q: "", genre: "", studio: "", free: false }); show(); }
    if (b.dataset.rank) { rank = b.dataset.rank; show(); page.querySelector(`[data-rank=${rank}]`).focus({ preventScroll: true }); }
    if (b.dataset.duel) { const id = b.dataset.duel; duel[0] = id; if (duel[1] === id) duel[1] = id === "gta-5" ? "rdr-2" : "gta-5"; location.hash = "compare"; }
  });

  addEventListener("hashchange", () => { show(); scrollTo(0, 0); page.focus({ preventScroll: true }); });

  // هەر 8 چرکە یارییەکی تر دێتە سەرەوە، تا بەکارهێنەر خۆی یەکێک هەڵدەبژێرێت
  let play = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  const project = i => {
    const screen = page.querySelector(".screen"), id = SHOW[now = i];
    screen.style.backgroundImage = `url(${screen.querySelector("img").src})`;   // وێنە کۆنەکە لە پشتەوە دەمێنێتەوە
    screen.href = "#g-" + id;
    screen.innerHTML = scene(gameOf(id));
    page.querySelectorAll("[data-show]").forEach((b, j) => b.setAttribute("aria-pressed", j === i));
  };
  setInterval(() => {
    if (play && !document.hidden && page.querySelector(".picks") && scrollY < 300 && !page.querySelector(".hero :focus")) project((now + 1) % SHOW.length);
  }, 8000);

  show();
}
