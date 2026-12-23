{
  /* ١. زمان */
  const find = id => document.getElementById(id);
  let L = 0;
  try { L = Math.max(0, LANGS.findIndex(l => l[0] === localStorage.getItem("lang"))); } catch {}

  const t = key => TEXT[key][L];
  const num = s => `<bdi dir="ltr">${s}</bdi>`;
  const big = n => num(n.toLocaleString("en-US"));

  // "2026-12-22" دەکات بە "22 کانوونی یەکەم 2026"
  const date = d => {
    const [y, m, day] = d.split("-");
    return [day && +day, m && MONTHS[L][m - 1], y].filter(Boolean).join(" ");
  };
  const asof = d => d ? `${L === 3 ? "," : "،"} ${t("asof")} ${date(d)}` : "";

  /* ٢. پارچەکان */
  const amount = s => {
    const word = s.about || s.k === "est" ? t("approx") : s.k === "pre" ? "" : t("over");
    return `${word} ${num(s.m)} ${t("million")}`;
  };

  const crumbs = list => `<nav class="crumbs">${list.map(([href, name]) =>
    `<a href="#${href}">${name}</a>`).join("<span>/</span>")}</nav>`;

  const studios = () => `<div class="studios">${COMPANIES.map(c => `
    <a href="#c-${c.id}" style="--c:${c.color}">
      <b><bdi>${c.name}</bdi></b>
      <span>${LANDS[c.land][L]}<br>${t("games")}: ${c.games.length}</span>
    </a>`).join("")}</div>`;

  const posts = () => `<div class="posts">${ARTICLES.map(a => `
    <a href="#a-${a.id}"><span class="tag ${a.kind}">${t(a.kind)}</span><h3>${a.title[L]}</h3></a>`).join("")}</div>`;

  // دەستەی یاری
  const pad = `<svg viewBox="0 0 560 380" aria-hidden="true">
    <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#4a5499"/><stop offset="1" stop-color="#2a3063"/></linearGradient></defs>
    <path d="M118 92q12-34 52-34h34v30h-86zM442 92q-12-34-52-34h-34v30h86z" fill="#232857"/>
    <path d="M150 78h260c60 0 92 40 106 110l22 104c9 50-46 78-82 38l-50-58H154l-50 58c-36 40-91 12-82-38l22-104C58 118 90 78 150 78z" fill="url(#g)"/>
    <path d="M150 78h260c60 0 92 40 106 110l2 10C502 134 470 94 410 94H150C90 94 58 134 42 198l2-10C58 118 90 78 150 78z" fill="#7480cf"/>
    <path d="M136 122h28v26h26v28h-26v26h-28v-26h-26v-28h26z" fill="#12152a"/>
    <circle cx="214" cy="224" r="38" fill="#12152a"/><circle cx="214" cy="218" r="27" fill="#39407a"/>
    <circle cx="346" cy="224" r="38" fill="#12152a"/><circle cx="346" cy="218" r="27" fill="#39407a"/>
    <rect x="232" y="116" width="96" height="52" rx="10" fill="#12152a"/>
    <path d="M248 152v-10h14v10zM270 152v-18h14v18zM292 152v-26h14v26z" fill="#3ddbb4"/>
    <g fill="#12152a"><circle cx="412" cy="118" r="21"/><circle cx="412" cy="206" r="21"/><circle cx="368" cy="162" r="21"/><circle cx="456" cy="162" r="21"/></g>
    <path d="M412 107l11 19h-22z" fill="#3ddbb4"/><rect x="359" y="153" width="18" height="18" fill="#6ab8ff"/><circle cx="456" cy="162" r="10" fill="#ff7b7b"/>
    <path d="M404 198l16 16M420 198l-16 16" stroke="#ffd45c" stroke-width="5"/>
  </svg>`;

  /* ٣. پەڕەکان */
  const home = () => `
    <section class="hero">
      <div><h1>${t("brand")}</h1><p class="lead">${t("tagline")}</p><a class="button" href="#gaming">${t("open")}</a></div>
      ${pad}
    </section>
    <section><h2>${t("companies")}</h2>${studios()}</section>
    <section><h2>${t("latest")}</h2>${posts()}</section>`;

  const gaming = () => `<section>${crumbs([["home", t("home")]])}
    <h1>${t("gaming")}</h1><p class="lead">${t("tagline")}</p>${studios()}</section>`;

  const articles = () => `<section>${crumbs([["home", t("home")]])}<h1>${t("articles")}</h1>${posts()}</section>`;

  const company = c => `<section style="--c:${c.color}">
    ${crumbs([["home", t("home")], ["gaming", t("gaming")]])}
    <h1><bdi>${c.name}</bdi></h1><p class="lead">${LANDS[c.land][L]}</p>
    <div class="games">${c.games.map(g => {
      const s = g.sales[0], most = Math.max(...c.games.map(x => x.sales[0]?.k === "series" ? 0 : x.sales[0]?.m || 0));
      const own = s && s.k !== "series";
      return `<a href="#g-${g.id}"><b><bdi>${g.name}</bdi></b>
        ${own ? `<div class="bar"><i style="width:${s.m / most * 100}%"></i></div>` : ""}
        <small>${own ? `${amount(s)} ${t(s.k)}` : g.free ? t("free") : t("nosales")}<br>${t("rating")}: ${num(g.rating + "/100")}</small></a>`;
    }).join("")}</div></section>`;

  const game = (g, c) => {
    const p = g.players;
    const players = p === "hidden" || p === "none" ? `<strong>—</strong><p>${t(p)}</p>`
      : p.month ? `<strong>${num(p.month)} ${t("million")}</strong><p>${t("monthly")}${asof(p.d)}</p>`
      : `<strong>${big(p.n)}</strong><p>${t("steam")}${asof(p.d)}</p>${p.hub ? `<p>${t("hub")}</p>` : ""}`;
    const sales = g.free ? `<strong>${t("free")}</strong><p>${t("freenote")}</p>`
      : g.sales.map(s => `<strong>${amount(s)}</strong><p>${t(s.k)}${asof(s.d)}</p>`).join("") || `<strong>—</strong><p>${t("nosales")}</p>`;
    const awards = g.awards.map(([event, year, list]) =>
      `<h3><bdi>${event} ${year}</bdi></h3><ul>${list.map(a => `<li>${PRIZES[a][L]}</li>`).join("")}</ul>`).join("") || `<p>${t("noawards")}</p>`;

    return `<section style="--c:${c.color}">
      ${crumbs([["home", t("home")], ["gaming", t("gaming")], [`c-${c.id}`, `<bdi>${c.name}</bdi>`]])}
      <h1><bdi>${g.name}</bdi></h1>
      <dl class="facts">
        ${[["maker", `<bdi>${c.name}</bdi>`], ["released", date(g.date)], ["genre", GENRES[g.genre][L]], ["platforms", `<bdi>${g.on}</bdi>`]]
          .map(([k, v]) => `<div><dt>${t(k)}</dt><dd>${v}</dd></div>`).join("")}
      </dl>
      <div class="stats">
        <div class="stat"><h2>${t("players")}</h2>${players}</div>
        <div class="stat"><h2>${t("sales")}</h2>${sales}</div>
        <div class="stat"><h2>${t("rating")}</h2><strong>${num(g.rating)}</strong><div class="bar"><i style="width:${g.rating}%"></i></div><p>${t("critics")}</p></div>
        <div class="stat"><h2>${t("awards")}</h2>${awards}</div>
      </div>
      <p class="sources">${t("sources")}:<br>${g.src.map(u => `<a href="${u}"><bdi>${new URL(u).hostname.replace("www.", "")}</bdi></a>`).join("")}</p>
    </section>`;
  };

  const story = a => `<section class="story">${crumbs([["home", t("home")], ["articles", t("articles")]])}
    <h1>${a.title[L]}</h1>${a.body[L].map(p => `<p>${p}</p>`).join("")}
    ${a.link ? `<a class="button" href="#${a.link}"><bdi>GTA VI</bdi></a>` : ""}</section>`;

  /* ٤. کام پەڕە پیشان بدرێت؟ لە #ـی لینکەکەوە دەیزانین */
  const pageFor = hash => {
    if (hash === "gaming") return gaming();
    if (hash === "articles") return articles();
    const id = hash.slice(2);
    if (hash.startsWith("c-")) { const c = COMPANIES.find(c => c.id === id); if (c) return company(c); }
    if (hash.startsWith("g-")) for (const c of COMPANIES) { const g = c.games.find(g => g.id === id); if (g) return game(g, c); }
    if (hash.startsWith("a-")) { const a = ARTICLES.find(a => a.id === id); if (a) return story(a); }
    return home();
  };

  const show = () => {
    const hash = location.hash.slice(1);
    document.documentElement.lang = ["ckb", "kmr-Arab", "ar", "en"][L];
    document.documentElement.dir = LANGS[L][2];
    document.querySelectorAll("[data-t]").forEach(e => e.textContent = t(e.dataset.t));
    document.querySelectorAll("header nav a").forEach(a => {
      const on = a.hash === "#gaming" ? /^(gaming|[cg]-)/.test(hash) : /^(articles|a-)/.test(hash);
      on ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current");
    });
    find("lang").ariaLabel = t("language");
    find("page").innerHTML = pageFor(hash);
  };

  /* ٥. دەستپێکردن */
  find("lang").innerHTML = LANGS.map((l, i) => `<option value="${i}">${l[1]}</option>`).join("");
  find("lang").value = L;
  find("lang").addEventListener("change", e => {
    L = +e.target.value;
    try { localStorage.setItem("lang", LANGS[L][0]); } catch {}
    show();
  });
  addEventListener("hashchange", () => { show(); scrollTo(0, 0); find("page").focus({ preventScroll: true }); });
  show();
}
