/* داتای سایت: کۆمپانیاکان و یارییەکانیان.
   بۆ زیادکردنی یاری، یەکێک لە بلۆکەکانی خوارەوە کۆپی بکە و بیگۆڕە.

   sales:   m = ملیۆن، k = جۆر: off (فەرمی) est (خەمڵاندن) pre (فەرمی، پێش دەرچوون) users (یاریزان) series (هەموو زنجیرەکە)
   players: n = زۆرترین یاریزانی هاوکات لە ڕۆژێکدا لەسەر Steam، یان "hidden" / "none"
   awards:  [بۆنە، ساڵ، خەڵاتەکان]                                             */
const TGA = "The Game Awards";

const COMPANIES = [
  { id: "rockstar", name: "Rockstar Games", land: "us", color: "#ffb92e", games: [
    { id: "gta-6", name: "Grand Theft Auto VI", date: "2026-11-19", on: "PS5, Xbox Series X|S", genre: "open",
      sales: [{ m: 61.1, k: "est", d: "2026-12-14" }, { m: 32.5, k: "pre", d: "2026-11-19" }],
      players: "hidden", rating: 98,
      awards: [[TGA, 2026, ["goty", "direction", "narrative", "performance", "score", "audio", "adventure", "voice"]]],
      src: ["https://www.npr.org/2026/12/10/g-s1-158848/game-awards-2026-winners-nominees", "https://gtavigalaxy.com/gta-vi-sales-and-pre-order-numbers/", "https://tldrdailynews.com/news/technology/gaming/gta-6-metacritic-score-drops-to-98-after-first-mixed-review-n9fxfjfj5f"] },
    { id: "gta-5", name: "Grand Theft Auto V", date: "2013-09-17", on: "PS3–PS5, Xbox, PC", genre: "open",
      sales: [{ m: 235, k: "off", about: 1, d: "2026-09-30" }],
      players: { n: 87308, d: "2026-12-22" }, rating: 97,
      awards: [["Golden Joystick", 2013, ["goty"]], ["VGX", 2013, ["goty"]]],
      src: ["https://www.vgchartz.com/article/469605/gta-series-sales-near-480m-rdr-series-tops-118m-gta5-nears-235m/", "https://store.steampowered.com/stats/stats/", "https://gameinformer.com/b/news/archive/2013/12/07/grand-theft-auto-v-wins-vgx-game-of-the-year.aspx"] },
    { id: "rdr-2", name: "Red Dead Redemption 2", date: "2018-10-26", on: "PS4, Xbox One, PC", genre: "open",
      sales: [{ m: 89, k: "off", d: "2026-09-30" }],
      players: { n: 60042, d: "2026-12-22" }, rating: 97,
      awards: [[TGA, 2018, ["narrative", "performance", "score", "audio"]]],
      src: ["https://www.vgchartz.com/article/469605/gta-series-sales-near-480m-rdr-series-tops-118m-gta5-nears-235m/", "https://store.steampowered.com/stats/stats/", "https://thegameawards.com/news/god-war-wins-game-year"] } ] },

  { id: "ea", name: "EA", land: "us", color: "#ff7272", games: [
    { id: "fc-27", name: "EA Sports FC 27", date: "2026-09-25", on: "PS4, PS5, Xbox, PC, Switch, Switch 2", genre: "sport",
      sales: [{ m: 7.9, k: "est", d: "2026-10" }],
      players: { n: 62337, d: "2026-12-22" }, rating: 75, awards: [],
      src: ["https://alineaanalytics.substack.com/p/fc-27-is-now-2026s-top-seller", "https://coilr.org/game/4080220"] },
    { id: "battlefield-6", name: "Battlefield 6", date: "2025-10-10", on: "PS5, Xbox Series X|S, PC", genre: "shooter",
      sales: [{ m: 7, k: "off", d: "2025-10" }],
      players: { n: 37806, d: "2026-12-13" }, rating: 83,
      awards: [[TGA, 2025, ["audio"]]],
      src: ["https://news.ea.com/press-releases/press-releases-details/2025/Battlefield-6-Shatters-Records-Becoming-the-Biggest-Launch-in-Franchise-History/default.aspx", "https://www.metacritic.com/game/battlefield-6/", "https://www.ea.com/news/ea-the-game-awards-2025"] } ] },

  { id: "activision", name: "Activision", land: "us", color: "#9ddb5e", games: [
    { id: "cod-mw4", name: "Call of Duty: Modern Warfare 4", date: "2026-10-23", on: "PS5, Xbox Series X|S, PC, Switch 2", genre: "shooter",
      sales: [], players: { n: 71669, d: "2026-12-22", hub: 1 }, rating: 86, awards: [],
      src: ["https://www.playstationlifestyle.net/2026/10/23/most-anticipated-ps5-shooter-year-best-metacritic-score-15-years", "https://store.steampowered.com/stats/stats/"] },
    { id: "cod-bo6", name: "Call of Duty: Black Ops 6", date: "2024-10-25", on: "PS4, PS5, Xbox, PC", genre: "shooter",
      sales: [{ m: 500, k: "series", d: "2024-10" }], players: "none", rating: 82, awards: [],
      src: ["https://gameworldobserver.com/2024/10/31/cod-500-million-copies-sold-bo6-record-launch", "https://www.metacritic.com/game/call-of-duty-black-ops-6/critic-reviews/"] } ] },

  { id: "ubisoft", name: "Ubisoft", land: "fr", color: "#7fb4ff", games: [
    { id: "ac-black-flag", name: "Assassin's Creed Black Flag Resynced", date: "2026-07-09", on: "PS5, Xbox Series X|S, PC", genre: "open",
      sales: [{ m: 3.5, k: "off", d: "2026-07" }],
      players: { n: 2366, d: "2026-12-12" }, rating: 83, awards: [],
      src: ["https://www.vgchartz.com/article/468569/assassins-creed-black-flag-resynced-sales-top-35-million-units/", "https://www.metacritic.com/game/assassins-creed-black-flag-resynced/critic-reviews/?platform=playstation-5"] },
    { id: "ac-shadows", name: "Assassin's Creed Shadows", date: "2025-03-20", on: "PS5, Xbox Series X|S, PC, Switch 2", genre: "open",
      sales: [{ m: 5, k: "users", d: "2025-07" }], players: "none", rating: 81, awards: [],
      src: ["https://nationalreport.uk/blog/assassins-creed-shadows-reviews/", "https://parrystack.com/review-ac-shadows"] },
    { id: "ac-valhalla", name: "Assassin's Creed Valhalla", date: "2020-11-10", on: "PS4, PS5, Xbox, PC", genre: "open",
      sales: [{ m: 20, k: "users", about: 1 }], players: "none", rating: 80, awards: [],
      src: ["https://www.metacritic.com/game/assassins-creed-valhalla/", "https://statista.com/statistics/1423305/assassin-s-creed-players"] } ] },

  { id: "nintendo", name: "Nintendo", land: "jp", color: "#ff8a80", games: [
    { id: "mario-kart-8", name: "Mario Kart 8 Deluxe", date: "2017-04-28", on: "Switch", genre: "race",
      sales: [{ m: 72, k: "off", about: 1, d: "2026-09-30" }], players: "hidden", rating: 92, awards: [],
      src: ["https://gameconsolesales.com/nintendo/switch/games", "https://www.metacritic.com/game/mario-kart-8-deluxe/"] },
    { id: "animal-crossing", name: "Animal Crossing: New Horizons", date: "2020-03-20", on: "Switch", genre: "life",
      sales: [{ m: 50.6, k: "off", about: 1, d: "2026-09-30" }], players: "hidden", rating: 90,
      awards: [[TGA, 2020, ["family"]]],
      src: ["https://gameconsolesales.com/nintendo/switch/games", "https://nintendosoup.com/animal-crossing-new-horizons-wins-best-family-game-at-the-game-awards-2020/"] },
    { id: "zelda-botw", name: "Zelda: Breath of the Wild", date: "2017-03-03", on: "Switch, Wii U", genre: "adventure",
      sales: [{ m: 34.3, k: "off", about: 1, d: "2026-09-30" }], players: "hidden", rating: 97,
      awards: [[TGA, 2017, ["goty", "direction", "adventure"]], ["Golden Joystick", 2017, ["goty"]]],
      src: ["https://gameconsolesales.com/nintendo/switch/games", "https://thegameawards.com/rewind/year-2017"] } ] },

  { id: "playstation", name: "PlayStation Studios", land: "us", color: "#8ea2ff", games: [
    { id: "god-of-war", name: "God of War Ragnarök", date: "2022-11-09", on: "PS4, PS5, PC", genre: "adventure",
      sales: [{ m: 21.6, k: "est", d: "2026" }, { m: 11, k: "off", d: "2023-02" }], players: "none", rating: 94,
      awards: [[TGA, 2022, ["narrative", "score", "audio", "performance", "access", "adventure"]]],
      src: ["https://news.instant-gaming.com/en/articles/22866-god-of-war-ragnarok-has-sold-approximately-21-6-million-copies", "https://en.wikipedia.org/wiki/The_Game_Awards_2022"] },
    { id: "last-of-us-2", name: "The Last of Us Part II", date: "2020-06-19", on: "PS4, PS5, PC", genre: "adventure",
      sales: [{ m: 10, k: "off", d: "2022-06" }], players: "none", rating: 93,
      awards: [[TGA, 2020, ["goty", "direction", "narrative", "performance", "audio", "adventure", "access"]]],
      src: ["https://www.nme.com/news/the-last-of-us-part-2-has-reached-10million-copies-sold-3244686", "https://www.rappler.com/technology/gaming/the-last-of-us-part-ii-dominates-game-awards-2020/"] } ] },

  { id: "cdpr", name: "CD Projekt Red", land: "pl", color: "#f6e04b", games: [
    { id: "witcher-3", name: "The Witcher 3: Wild Hunt", date: "2015-05-19", on: "PS4, PS5, Xbox, PC, Switch", genre: "rpg",
      sales: [{ m: 65, k: "off", d: "2026-05" }],
      players: { n: 39997, d: "2026-12-13" }, rating: 92,
      awards: [[TGA, 2015, ["goty"]], [TGA, 2026, ["ongoing"]]],
      src: ["https://egw.news/gaming/news/37047/cd-projekt-red-revealed-updated-sales-of-the-witch-YQ2ba2LfN", "https://variety.com/2026/gaming/awards/game-awards-2026-winners-list-1236968937/", "https://www.metacritic.com/company/cd-projekt-red-studio/"] },
    { id: "cyberpunk-2077", name: "Cyberpunk 2077", date: "2020-12-10", on: "PS4, PS5, Xbox, PC, Switch 2", genre: "rpg",
      sales: [{ m: 40, k: "off", d: "2026-07-03" }],
      players: { n: 58127, d: "2026-12-22" }, rating: 86,
      awards: [[TGA, 2023, ["ongoing"]]],
      src: ["https://gamers-now.com/news/cyberpunk-2077-40-million-sales", "https://www.metacritic.com/game/cyberpunk-2077/", "https://press.cdprojektred.com/news/1522/cyberpunk-2077-crowned-at-the-game-awards-2023"] } ] },

  { id: "fromsoftware", name: "FromSoftware", land: "jp", color: "#e3b778", games: [
    { id: "elden-ring", name: "Elden Ring", date: "2022-02-25", on: "PS4, PS5, Xbox, PC", genre: "rpg",
      sales: [{ m: 36.4, k: "est", d: "2026-10" }, { m: 30, k: "off", d: "2025" }],
      players: { n: 40634, d: "2026-12-22" }, rating: 96,
      awards: [[TGA, 2022, ["goty", "direction", "rpg", "art"]]],
      src: ["https://www.yorogaming.com/2026/10/elden-ring-sales-reach-364-million.html", "https://store.steampowered.com/stats/stats/", "https://en.wikipedia.org/wiki/The_Game_Awards_2022"] },
    { id: "sekiro", name: "Sekiro: Shadows Die Twice", date: "2019-03-22", on: "PS4, Xbox One, PC", genre: "adventure",
      sales: [{ m: 10, k: "off", d: "2023-09" }], players: "none", rating: 90,
      awards: [[TGA, 2019, ["goty"]]],
      src: ["https://www.fromsoftware.jp/ww/pressrelease/20230926_sekiro_salesdata.html", "https://en.wikipedia.org/wiki/Sekiro:_Shadows_Die_Twice"] } ] },

  { id: "capcom", name: "Capcom", land: "jp", color: "#ffd45c", games: [
    { id: "re-4", name: "Resident Evil 4", date: "2023-03-24", on: "PS4, PS5, Xbox Series X|S, PC", genre: "horror",
      sales: [{ m: 17.1, k: "off", d: "2026-09-30" }], players: "none", rating: 93, awards: [],
      src: ["https://www.gematsu.com/2026/11/capcom-platinum-titles-sales-update-as-of-september-30-2026", "https://tech.yahoo.com/gaming/articles/resident-evil-requiem-metacritic-score-152525302.html"] },
    { id: "re-requiem", name: "Resident Evil Requiem", date: "2026-02-27", on: "PS5, Xbox Series X|S, PC, Switch 2", genre: "horror",
      sales: [{ m: 8.5, k: "off", d: "2026-09-30" }], players: "none", rating: 89, awards: [],
      src: ["https://www.gematsu.com/2026/11/capcom-platinum-titles-sales-update-as-of-september-30-2026", "https://residentevil.site/news/re9-requiem-metacritic-score/"] } ] },

  { id: "larian", name: "Larian Studios", land: "be", color: "#d79bff", games: [
    { id: "baldurs-gate-3", name: "Baldur's Gate 3", date: "2023-08-03", on: "PC, PS5, Xbox Series X|S", genre: "rpg",
      sales: [{ m: 23.2, k: "est", d: "2026" }, { m: 20, k: "off", d: "2025-12" }],
      players: { n: 40000, d: "2026-12-19" }, rating: 96,
      awards: [[TGA, 2023, ["goty"]], ["D.I.C.E.", 2024, ["goty"]], ["BAFTA Games", 2024, ["goty"]]],
      src: ["https://www.notebookcheck.net/Baldur-s-Gate-3-has-surpassed-23-million-copies-sold-generating-over-1-2-billion-in-revenue.1431435.0.html", "https://www.vgchartz.com/article/466573/baldurs-gate-3-has-sold-over-20-million-units/", "https://www.notebookcheck.net/This-RPG-is-drowning-in-awards-and-it-s-now-cheaper-than-ever-on-Steam.1356863.0.html"] } ] },

  { id: "mojang", name: "Mojang", land: "se", color: "#7bd88f", games: [
    { id: "minecraft", name: "Minecraft", date: "2011-11-18", on: "PC, Mobile, PlayStation, Xbox, Switch", genre: "sandbox",
      sales: [{ m: 425, k: "off", d: "2026-09-26" }],
      players: { month: 155, d: "2025-09" }, rating: 93, awards: [],
      src: ["https://hosthavoc.com/blog/minecraft-statistics", "https://www.virtwave.com/industry-news/minecraft-statistics", "https://www.metacritic.com/game/minecraft/"] } ] },

  { id: "valve", name: "Valve", land: "us", color: "#8fd3e8", games: [
    { id: "cs-2", name: "Counter-Strike 2", date: "2023-09-27", on: "PC", genre: "shooter", free: 1,
      sales: [], players: { n: 1211235, d: "2026-12-22" }, rating: 82,
      awards: [[TGA, 2025, ["esports"]]],
      src: ["https://store.steampowered.com/stats/stats/", "https://dotesports.com/league-of-legends/news/lol-best-esports-game-the-game-awards-2026"] },
    { id: "dota-2", name: "Dota 2", date: "2013-07-09", on: "PC", genre: "moba", free: 1,
      sales: [], players: { n: 766594, d: "2026-12-22" }, rating: 90, awards: [],
      src: ["https://store.steampowered.com/stats/stats/", "https://www.metacritic.com/game/dota-2/critic-reviews/"] } ] },
];
