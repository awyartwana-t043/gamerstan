/* داتای سایت: کۆمپانیاکان و یارییەکانیان.
   بۆ زیادکردنی یاری: یەکێک لە بلۆکەکان کۆپی بکە، بیگۆڕە، وێنەیەک بە هەمان id بخەرە img/ و ناساندنەکەی لە intro.js بنووسە.

   steam:  ژمارەی یارییەکە لەسەر Steam. ژمارەی یاریزانان لە live.js ـەوە دێت.
   rating: نمرەی Metacritic، و mc ناوی لاپەڕەکەیەتی لەوێ.
   sales:  [ملیۆن، جۆر، بەروار، سەرچاوە]  جۆر: sold (فرۆشراو) pre (پێش دەرچوون) users (یاریزان). about / over = نزیکەی / زیاتر لە
   awards: [بۆنە، ساڵ، خەڵاتەکان، سەرچاوە]                                                                  */
const TGA = "The Game Awards", DICE = "D.I.C.E. Awards", BAFTA = "BAFTA Games Awards", JOY = "Golden Joystick Awards";
const WIKI = "https://en.wikipedia.org/wiki/";
const NIN = "https://www.nintendo.co.jp/ir/en/finance/software/switch.html";
const T2 = "https://ir.take2games.com/static-files/c4c4f7f0-6a7c-4159-b97f-089a76580c38";

const COMPANIES = [
  { id: "rockstar", name: "Rockstar Games", land: "us", since: 1998, color: "#ffc21f", games: [
    { id: "gta-6", name: "Grand Theft Auto VI", date: "2026-11-19", on: "PS5, Xbox Series X|S", genre: "open", rating: 98, mc: "grand-theft-auto-vi",
      sales: [32.5, "pre", "2026-11-19", "http://www.take2games.com/ir/news/grand-theft-auto-vi-shatters-entertainment-box-office-records"],
      awards: [[TGA, 2026, ["goty", "direction", "narrative", "performance", "score", "audio", "adventure", "voice"]], [TGA, 2025, ["anticipated"]], [TGA, 2024, ["anticipated"]]] },
    { id: "gta-5", name: "Grand Theft Auto V", date: "2013-09-17", on: "PS3, PS4, PS5, Xbox, PC", genre: "open", rating: 97, mc: "grand-theft-auto-v", steam: [3240220, 271590],
      sales: [235, "sold", "2026-11", T2, "about"],
      awards: [[JOY, 2013, ["goty"], WIKI + "Grand_Theft_Auto_V"], ["VGX", 2013, ["goty"], WIKI + "Grand_Theft_Auto_V"]] },
    { id: "rdr-2", name: "Red Dead Redemption 2", date: "2018-10-26", on: "PS4, Xbox One, PC", genre: "open", rating: 97, mc: "red-dead-redemption-2", steam: [1174180],
      sales: [89, "sold", "2026-11", T2, "over"], awards: [[TGA, 2018, ["narrative", "performance", "score", "audio"]]] } ] },

  { id: "ea", name: "EA", land: "us", since: 1982, color: "#ff5a4f", games: [
    { id: "fc-27", name: "EA Sports FC 27", date: "2026-09-25", on: "PS4, PS5, Xbox, PC, Switch, Switch 2", genre: "sport", rating: 74, mc: "ea-sports-fc-27", steam: [4080220], awards: [] },
    { id: "battlefield-6", name: "Battlefield 6", date: "2025-10-10", on: "PS5, Xbox Series X|S, PC", genre: "shooter", rating: 83, mc: "battlefield-6", steam: [2807960],
      sales: [7, "sold", "2025-10-16", "https://news.ea.com/press-releases/press-releases-details/2025/Battlefield-6-Shatters-Records-Becoming-the-Biggest-Launch-in-Franchise-History/default.aspx", "over"],
      awards: [[TGA, 2025, ["audio"]]] },
    { id: "apex", name: "Apex Legends", date: "2019-02-04", on: "PS4, PS5, Xbox, PC, Switch, Switch 2", genre: "royale", free: 1, rating: 89, mc: "apex-legends", steam: [1172470],
      sales: [100, "users", "2021-04", "https://www.engadget.com/apex-legends-100-million-players-193445914.html"], awards: [[TGA, 2019, ["multi"]]] },
    { id: "it-takes-two", name: "It Takes Two", date: "2021-03-26", on: "PS4, PS5, Xbox, PC, Switch, Switch 2", genre: "adventure", rating: 88, mc: "it-takes-two", steam: [1426210],
      sales: [30, "sold", "2026-04", "https://techraptor.net/gaming/news/it-takes-two-sales-30m-split-fiction-7m", "over"],
      awards: [[TGA, 2021, ["goty", "family", "multi"]], [DICE, 2022, ["goty"], WIKI + "It_Takes_Two_(video_game)"]] } ] },

  { id: "activision", name: "Activision", land: "us", since: 1979, color: "#8ef03e", games: [
    { id: "cod-mw4", name: "Call of Duty: Modern Warfare 4", date: "2026-10-23", on: "PS5, Xbox Series X|S, PC, Switch 2", genre: "shooter", rating: 84, mc: "call-of-duty-modern-warfare-4", steam: [1938090], hub: 1, req: 4435490, awards: [] },
    { id: "cod-bo6", name: "Call of Duty: Black Ops 6", date: "2024-10-25", on: "PS4, PS5, Xbox, PC", genre: "shooter", rating: 82, mc: "call-of-duty-black-ops-6", steam: [1938090], hub: 1, req: 2933620,
      sales: [50, "users", "2025-07", "https://www.gamesindustry.biz/xbox-content-and-services-revenue-up-13-year-on-year"], awards: [] } ] },

  { id: "ubisoft", name: "Ubisoft", land: "fr", since: 1986, color: "#45b6ff", games: [
    { id: "ac-black-flag", name: "Assassin's Creed Black Flag Resynced", date: "2026-07-09", on: "PS5, Xbox Series X|S, PC", genre: "adventure", rating: 83, mc: "assassins-creed-black-flag-resynced", steam: [3751950],
      sales: [3.5, "sold", "2026-07-24", "https://www.eurogamer.net/assassins-creed-black-flag-sales-exceed-annual-expectations", "over"], awards: [] },
    { id: "ac-shadows", name: "Assassin's Creed Shadows", date: "2025-03-20", on: "PS5, Xbox Series X|S, PC, Switch 2", genre: "adventure", rating: 81, mc: "assassins-creed-shadows", steam: [3159330],
      sales: [5, "users", "2025-07", "https://www.ign.com/articles/ubisoft-suffers-mixed-results-as-assassins-creed-shadows-hits-5-million-players-while-rainbow-six-siege-x-struggles"], awards: [] },
    { id: "ac-valhalla", name: "Assassin's Creed Valhalla", date: "2020-11-10", on: "PS4, PS5, Xbox, PC", genre: "adventure", rating: 80, mc: "assassins-creed-valhalla", steam: [2208920],
      awards: [["Grammy Awards", 2023, ["gamescore"], WIKI + "Assassin%27s_Creed_Valhalla"]] },
    { id: "r6-siege", name: "Rainbow Six Siege", date: "2015-12-01", on: "PS4, PS5, Xbox, PC", genre: "shooter", free: 1, rating: 73, mc: "tom-clancys-rainbow-six-siege", steam: [359550],
      sales: [70, "users", "2020-12", "https://www.pcgamer.com/rainbow-six-quarantines-title-may-be-overdue-a-rethink/", "over"], awards: [] } ] },

  { id: "nintendo", name: "Nintendo", land: "jp", since: 1889, color: "#ff3b4e", games: [
    { id: "mario-kart-8", name: "Mario Kart 8 Deluxe", date: "2017-04-28", on: "Switch", genre: "race", rating: 92, mc: "mario-kart-8-deluxe",
      sales: [72, "sold", "2026-09-30", NIN], awards: [[TGA, 2014, ["family", "sports"], WIKI + "The_Game_Awards_2014"]] },
    { id: "animal-crossing", name: "Animal Crossing: New Horizons", date: "2020-03-20", on: "Switch, Switch 2", genre: "life", rating: 90, mc: "animal-crossing-new-horizons",
      sales: [50.63, "sold", "2026-09-30", NIN], awards: [[TGA, 2020, ["family"]]] },
    { id: "zelda-botw", name: "Zelda: Breath of the Wild", date: "2017-03-03", on: "Switch, Switch 2, Wii U", genre: "adventure", rating: 97, mc: "the-legend-of-zelda-breath-of-the-wild",
      sales: [34.28, "sold", "2026-09-30", NIN], awards: [[TGA, 2017, ["goty", "direction", "adventure"], WIKI + "The_Game_Awards_2017"], [TGA, 2016, ["anticipated"], WIKI + "The_Game_Awards_2016"], [DICE, 2018, ["goty"], WIKI + "The_Legend_of_Zelda:_Breath_of_the_Wild"]] },
    { id: "zelda-totk", name: "Zelda: Tears of the Kingdom", date: "2023-05-12", on: "Switch, Switch 2", genre: "adventure", rating: 96, mc: "the-legend-of-zelda-tears-of-the-kingdom",
      sales: [22.9, "sold", "2026-09-30", NIN], awards: [[TGA, 2023, ["adventure"]], [TGA, 2022, ["anticipated"]]] },
    { id: "mario-odyssey", name: "Super Mario Odyssey", date: "2017-10-27", on: "Switch", genre: "platform", rating: 97, mc: "super-mario-odyssey",
      sales: [31.06, "sold", "2026-09-30", NIN], awards: [[TGA, 2017, ["family"], WIKI + "The_Game_Awards_2017"]] } ] },

  { id: "playstation", name: "PlayStation Studios", land: "jp", since: 1993, color: "#5a8bff", games: [
    { id: "god-of-war", name: "God of War Ragnarök", date: "2022-11-09", on: "PS4, PS5, PC", genre: "adventure", rating: 94, mc: "god-of-war-ragnarok", steam: [2322010],
      sales: [15, "sold", "2023-11-19", "https://blog.playstation.com/2023/12/07/god-of-war-ragnarok-valhalla-dlc-revealed-coming-december-12/", "over"],
      awards: [[TGA, 2022, ["narrative", "score", "audio", "performance", "access", "adventure"]]] },
    { id: "last-of-us-2", name: "The Last of Us Part II", date: "2020-06-19", on: "PS4, PS5, PC", genre: "adventure", rating: 93, mc: "the-last-of-us-part-ii", steam: [2531310],
      sales: [10, "sold", "2022-06-09", "https://blog.playstation.com/2022/06/09/the-growing-future-of-the-last-of-us/", "over"],
      awards: [[TGA, 2020, ["goty", "direction", "narrative", "audio", "performance", "access", "adventure"]], [TGA, 2017, ["anticipated"], WIKI + "The_Game_Awards_2017"], [JOY, 2020, ["goty"], WIKI + "The_Last_of_Us_Part_II"]] },
    { id: "spider-man-2", name: "Marvel's Spider-Man 2", date: "2023-10-20", on: "PS5, PC", genre: "adventure", rating: 90, mc: "marvels-spider-man-2", steam: [2651280],
      sales: [11, "sold", "2024-04-20", "https://www.gematsu.com/2024/05/marvels-spider-man-2-sales-top-11-million", "over"],
      awards: [[DICE, 2024, ["action"], WIKI + "Spider-Man_2_(2023_video_game)"], [BAFTA, 2024, ["performance"], WIKI + "Spider-Man_2_(2023_video_game)"]] },
    { id: "tsushima", name: "Ghost of Tsushima", date: "2020-07-17", on: "PS4, PS5, PC", genre: "adventure", rating: 83, mc: "ghost-of-tsushima", steam: [2215430],
      sales: [13, "sold", "2024-09", "https://www.nytimes.com/2024/09/24/arts/ghost-of-yotei-tsushima-sequel-playstation.html", "over"], awards: [[TGA, 2020, ["art", "voice"]]] } ] },

  { id: "cdpr", name: "CD Projekt Red", land: "pl", since: 2002, color: "#ff4d6a", games: [
    { id: "witcher-3", name: "The Witcher 3: Wild Hunt", date: "2015-05-19", on: "PS4, PS5, Xbox, PC, Switch", genre: "rpg", rating: 92, mc: "the-witcher-3-wild-hunt", steam: [292030],
      sales: [65, "sold", "2026-05", "https://www.gamesindustry.biz/witcher-3-surpasses-65m-lifetime-sales-as-cd-projekt-announces-third-expansion", "over"],
      awards: [[TGA, 2026, ["ongoing"]], [TGA, 2016, ["rpg"], WIKI + "The_Game_Awards_2016"], [TGA, 2015, ["goty", "rpg"], WIKI + "The_Game_Awards_2015"]] },
    { id: "cyberpunk-2077", name: "Cyberpunk 2077", date: "2020-12-10", on: "PS4, PS5, Xbox, PC, Switch 2", genre: "rpg", rating: 86, mc: "cyberpunk-2077", steam: [1091500],
      sales: [40, "sold", "2026-11", "https://www.cdprojekt.com/en/wp-content/uploads-en/2026/11/transcript-of-audio-webcast-on-cd-projekt-red-group-q3-2026-earnings.pdf", "over"], awards: [[TGA, 2023, ["ongoing"]]] } ] },

  { id: "fromsoftware", name: "FromSoftware", land: "jp", since: 1986, color: "#ffb52e", games: [
    { id: "elden-ring", name: "Elden Ring", date: "2022-02-25", on: "PS4, PS5, Xbox, PC, Switch 2", genre: "rpg", rating: 96, mc: "elden-ring", steam: [1245620],
      sales: [30, "sold", "2025-03", "https://www.fromsoftware.jp/ww/pressrelease/20250724_eldenring_nightreign_salesdata.html", "over"],
      awards: [[TGA, 2022, ["goty", "direction", "art", "rpg"]], [TGA, 2021, ["anticipated"]], [TGA, 2020, ["anticipated"]]] },
    { id: "sekiro", name: "Sekiro: Shadows Die Twice", date: "2019-03-22", on: "PS4, Xbox One, PC", genre: "adventure", rating: 90, mc: "sekiro-shadows-die-twice", steam: [814380],
      sales: [10, "sold", "2023-09", "https://www.fromsoftware.jp/ww/pressrelease/20230926_sekiro_salesdata.html", "over"], awards: [[TGA, 2019, ["goty", "adventure"]]] } ] },

  { id: "capcom", name: "Capcom", land: "jp", since: 1979, color: "#ffe033", games: [
    { id: "re-4", name: "Resident Evil 4", date: "2023-03-24", on: "PS4, PS5, Xbox Series X|S, PC, Mobile", genre: "horror", rating: 93, mc: "resident-evil-4-2023", steam: [2050650],
      sales: [17.1, "sold", "2026-09-30", "https://www.capcom.co.jp/ir/english/business/million.html"], awards: [] },
    { id: "re-requiem", name: "Resident Evil Requiem", date: "2026-02-27", on: "PS5, Xbox Series X|S, PC, Switch 2", genre: "horror", rating: 89, mc: "resident-evil-requiem", steam: [3764200],
      sales: [8.5, "sold", "2026-09-30", "https://www.capcom.co.jp/ir/english/business/million.html"], awards: [] },
    { id: "mh-world", name: "Monster Hunter: World", date: "2018-01-26", on: "PS4, Xbox One, PC", genre: "rpg", rating: 90, mc: "monster-hunter-world", steam: [582010],
      sales: [30, "sold", "2026-07", "https://store.steampowered.com/news/app/582010/view/669497052089026339", "over"], awards: [[TGA, 2018, ["rpg"]]] },
    { id: "sf-6", name: "Street Fighter 6", date: "2023-06-02", on: "PS4, PS5, Xbox Series X|S, PC, Switch 2", genre: "fight", rating: 92, mc: "street-fighter-6", steam: [1364780],
      sales: [8, "sold", "2026-12", "https://www.gematsu.com/2026/12/street-fighter-6-sales-top-eight-million", "over"], awards: [[TGA, 2023, ["fighting"]]] } ] },

  { id: "larian", name: "Larian Studios", land: "be", since: 1996, color: "#d77bff", games: [
    { id: "baldurs-gate-3", name: "Baldur's Gate 3", date: "2023-08-03", on: "PS5, Xbox Series X|S, PC, Mac", genre: "rpg", rating: 96, mc: "baldurs-gate-3", steam: [1086940],
      sales: [20, "sold", "2025-12", "https://www.bloomberg.com/news/newsletters/2025-12-16/-baldur-s-gate-3-maker-promises-divinity-will-be-next-level", "over"],
      awards: [[TGA, 2025, ["community"]], [TGA, 2024, ["community"]], [TGA, 2023, ["goty", "performance", "community", "rpg", "multi", "voice"]], [DICE, 2024, ["goty"], WIKI + "Baldur%27s_Gate_3"], [BAFTA, 2024, ["goty"], WIKI + "Baldur%27s_Gate_3"]] } ] },

  { id: "mojang", name: "Mojang", land: "se", since: 2009, color: "#6bdc4a", games: [
    { id: "minecraft", name: "Minecraft", date: "2011-11-18", on: "PC, PlayStation, Xbox, Switch, Switch 2, Mobile", genre: "sandbox", rating: 93, mc: "minecraft",
      sales: [425, "sold", "2026-09", "https://www.gamesradar.com/games/minecraft/as-minecraft-sells-over-425-million-copies-and-attracts-300-000-new-players-a-day-the-evergreen-sandbox-game-is-getting-its-first-dimension-in-14-years/", "over"],
      awards: [["World Video Game Hall of Fame", 2020, ["hall"], "https://www.pcgamer.com/minecraft-inducted-into-the-world-video-game-hall-of-fame/"]] } ] },

  { id: "valve", name: "Valve", land: "us", since: 1996, color: "#ff8a2b", games: [
    { id: "cs-2", name: "Counter-Strike 2", date: "2023-09-27", on: "PC", genre: "shooter", free: 1, rating: 82, mc: "counter-strike-2", steam: [730], awards: [[TGA, 2025, ["esports"]]] },
    { id: "dota-2", name: "Dota 2", date: "2013-07-09", on: "PC, Mac", genre: "moba", free: 1, rating: 90, mc: "dota-2", steam: [570], awards: [] } ] },

  { id: "epic", name: "Epic Games", land: "us", since: 1991, color: "#3fe0d0", games: [
    { id: "fortnite", name: "Fortnite", date: "2017-09-26", on: "PC, PS4, PS5, Xbox, Switch, Switch 2, Mobile", genre: "royale", free: 1, rating: 78, mc: "fortnite",
      sales: [350, "users", "2020-05", "https://www.theverge.com/2020/5/6/21249497/fortnite-350-million-registered-players-hours-played-april", "over"],
      awards: [[TGA, 2019, ["ongoing"]], [TGA, 2018, ["ongoing", "multi"]]] },
    { id: "rocket-league", name: "Rocket League", date: "2015-07-07", on: "PC, PS4, PS5, Xbox, Switch", genre: "sport", free: 1, rating: 85, mc: "rocket-league",
      sales: [50, "users", "2018-09", "https://www.gamesindustry.biz/articles/2018-09-19-rocket-league-reaches-50-million-players-worldwide"], awards: [[TGA, 2015, ["indie", "sports"], WIKI + "The_Game_Awards_2015"]] } ] },

  { id: "riot", name: "Riot Games", land: "us", since: 2006, color: "#ff4655", games: [
    { id: "lol", name: "League of Legends", date: "2009-10-27", on: "PC, Mac", genre: "moba", free: 1, rating: 78, mc: "league-of-legends",
      awards: [2026, 2024, 2021, 2020, 2019].map(y => [TGA, y, ["esports"]]) },
    { id: "valorant", name: "Valorant", date: "2020-06-02", on: "PC, PS5, Xbox Series X|S", genre: "shooter", free: 1, rating: 80, mc: "valorant", awards: [[TGA, 2023, ["esports"]], [TGA, 2022, ["esports"]]] } ] },

  { id: "bethesda", name: "Bethesda", land: "us", since: 1986, color: "#c9d6e6", games: [
    { id: "skyrim", name: "The Elder Scrolls V: Skyrim", date: "2011-11-11", on: "PC, PS3, PS4, PS5, Xbox, Switch", genre: "rpg", rating: 96, mc: "the-elder-scrolls-v-skyrim", steam: [489830],
      sales: [65, "sold", "2026-07", "https://www.gamesradar.com/games/the-elder-scrolls/skyrim-and-the-witcher-3-have-both-sold-65-million-copies-but-cd-projekt-red-got-there-faster-than-bethesda/"],
      awards: [[DICE, 2012, ["goty"], WIKI + "The_Elder_Scrolls_V:_Skyrim"]] },
    { id: "fallout-4", name: "Fallout 4", date: "2015-11-10", on: "PS4, PS5, Xbox, PC", genre: "rpg", rating: 87, mc: "fallout-4", steam: [377160],
      sales: [35, "sold", "2026-07", "https://bethesda.net/en/article/7wrffyXajE4BmCLJVpOkcN/a-note-from-bethesda-game-studios", "over"],
      awards: [[DICE, 2016, ["goty"], WIKI + "Fallout_4"], [BAFTA, 2016, ["goty"], WIKI + "Fallout_4"]] },
    { id: "starfield", name: "Starfield", date: "2023-09-06", on: "Xbox Series X|S, PS5, PC", genre: "rpg", rating: 83, mc: "starfield", steam: [1716740],
      sales: [15, "users", "2024-11-19", "https://bethesda.net/en/game/starfield/article/mqjRpu4DgOPKOdHE20SC1/starfields-november-update-is-now-live", "over"], awards: [] } ] },

  { id: "blizzard", name: "Blizzard", land: "us", since: 1991, color: "#38c8ff", games: [
    { id: "wow", name: "World of Warcraft", date: "2004-11-23", on: "PC, Mac", genre: "mmo", rating: 93, mc: "world-of-warcraft",
      sales: [100, "users", "2014-01-28", "http://www.polygon.com/2014/1/28/5354856/world-of-warcraft-100m-accounts-lifetime"], awards: [[DICE, 2005, ["mmo"], WIKI + "World_of_Warcraft"]] },
    { id: "overwatch", name: "Overwatch", date: "2023-08-10", on: "PC, PS4, PS5, Xbox, Switch, Switch 2", genre: "shooter", free: 1, rating: 79, mc: "overwatch-2", steam: [2357570],
      sales: [100, "users", "2024-07", "https://www.pcgamer.com/games/fps/overwatch-has-managed-to-snag-a-whopping-100-million-players-in-8-years-and-is-slapping-your-terrible-kd-ratio-into-a-fun-montage-to-celebrate/", "over"],
      awards: [[TGA, 2018, ["esports"]], [TGA, 2017, ["ongoing", "esports"], WIKI + "The_Game_Awards_2017"], [TGA, 2016, ["goty", "direction", "multi", "esports"], WIKI + "The_Game_Awards_2016"]] },
    { id: "diablo-4", name: "Diablo IV", date: "2023-06-05", on: "PC, PS4, PS5, Xbox", genre: "rpg", rating: 86, mc: "diablo-iv", steam: [2344520],
      sales: [12, "users", "2023-08", "https://gaminglyfe.com/diablo-iv-unveils-season-of-blood-featuring-actress-gemma-chan-at-gamescom-2023/"], awards: [] } ] },

  { id: "sega", name: "Sega", land: "jp", since: 1960, color: "#4a9bff", games: [
    { id: "persona-5", name: "Persona 5 Royal", date: "2019-10-31", on: "PS4, PS5, Xbox, PC, Switch", genre: "rpg", rating: 95, mc: "persona-5-royal", steam: [1687950],
      sales: [8.6, "sold", "2026-03-31", "https://www.segasammy.co.jp/cms/wp-content/uploads/pdf/en/ir/20260615_ManagementMTG_2026_Entertainment_e.pdf"], awards: [[TGA, 2017, ["rpg"], WIKI + "The_Game_Awards_2017"]] },
    { id: "yakuza-iw", name: "Like a Dragon: Infinite Wealth", date: "2024-01-26", on: "PS4, PS5, Xbox, PC", genre: "rpg", rating: 89, mc: "like-a-dragon-infinite-wealth", steam: [2072450],
      sales: [1, "sold", "2024-02", "https://www.gematsu.com/2024/02/like-a-dragon-infinite-wealth-shipments-and-digital-sales-top-one-million", "over"], awards: [] } ] },

  { id: "squareenix", name: "Square Enix", land: "jp", since: 2003, color: "#ff6fb0", games: [
    { id: "ff7-rebirth", name: "Final Fantasy VII Rebirth", date: "2024-02-29", on: "PS5, PC, Switch 2, Xbox Series X|S", genre: "rpg", rating: 92, mc: "final-fantasy-vii-rebirth", steam: [2909400], awards: [[TGA, 2024, ["score"]], [TGA, 2023, ["anticipated"]]] },
    { id: "ff14", name: "Final Fantasy XIV Online", date: "2013-08-27", on: "PC, Mac, PS4, PS5, Xbox Series X|S, Switch 2", genre: "mmo", rating: 86, mc: "final-fantasy-xiv-online-a-realm-reborn", steam: [39210],
      sales: [30, "users", "2024-01", "https://techraptor.net/gaming/news/final-fantasy-xiv-passes-30-million-players-as-xbox-open-beta-gets-tentative-release"],
      awards: [[TGA, 2022, ["ongoing", "community"]], [TGA, 2021, ["ongoing", "community"]]] } ] },
];

/* ناوی تر بۆ گەڕان: کوردی، عەرەبی و کورتکراوە */
const AKA = {
  "gta-6": "gta vi 6 جی تی ئەی ٦ شەش جتا قراند", "gta-5": "gta v 5 جی تی ئەی ٥ پێنج جتا قراند", "rdr-2": "rdr2 rdr ڕێد دێد رید دید کاوبۆی",
  "fc-27": "fifa fc27 فیفا تۆپی پێ تەپا پێ فوتبۆڵ كرة", "battlefield-6": "bf6 باتڵفیڵد باتلفیلد", "apex": "ئەیپێکس ايبكس", "it-takes-two": "ئیت تەیکس توو",
  "cod-mw4": "cod mw4 warzone کۆڵ ئۆف دیوتی كول اوف ديوتي", "cod-bo6": "cod bo6 warzone کۆڵ ئۆف دیوتی كول اوف ديوتي بلاک ئۆپس", "ac-black-flag": "ac ئەساسنز کرید اساسن کوژەر",
  "ac-shadows": "ac ئەساسنز کرید اساسن سامورای", "ac-valhalla": "ac ئەساسنز کرید اساسن ڤایکینگ", "r6-siege": "r6 ڕەینبۆ سیکس رينبو", "mario-kart-8": "mk8 ماریۆ کارت ماريو",
  "animal-crossing": "acnh ئەنیماڵ کرۆسینگ", "zelda-botw": "botw legend زێڵدا زيلدا", "zelda-totk": "totk legend زێڵدا زيلدا", "mario-odyssey": "ماریۆ ئۆدیسی ماريو",
  "god-of-war": "gow گۆد ئۆف وۆر قود اوف وار کرەیتۆس", "last-of-us-2": "tlou2 لاست ئۆف ئەس", "spider-man-2": "سپایدەرمان سبايدرمان", "tsushima": "تسوشیما سامورای",
  "witcher-3": "ویچەر ويتشر", "cyberpunk-2077": "سایبەرپەنک سايبربنك", "elden-ring": "ئێڵدن ڕینگ الدن رينغ", "sekiro": "سێکیرۆ سيكيرو", "re-4": "re4 ڕێزیدێنت ئیڤڵ ريزدنت", "re-requiem": "re9 ڕێزیدێنت ئیڤڵ ريزدنت",
  "mh-world": "mhw مۆنستەر هەنتەر", "sf-6": "sf6 ستریت فایتەر", "baldurs-gate-3": "bg3 باڵدەرز گەیت بلدرز", "minecraft": "ماینکرافت ماين كرافت", "cs-2": "cs2 csgo کاونتەر سترایک كاونتر",
  "dota-2": "دۆتا دوتا", "fortnite": "فۆرتنایت فورتنايت", "rocket-league": "ڕۆکێت لیگ روكيت", "lol": "lol لیگ ئۆف لێجندز ليج", "valorant": "ڤالۆرانت فالورانت", "skyrim": "tes5 سکایریم سكايرم",
  "fallout-4": "فۆڵئاوت فولاوت", "starfield": "ستارفیڵد", "wow": "wow وۆرڵد ئۆف وۆرکرافت", "overwatch": "ow2 overwatch 2 ئۆڤەرواچ اوفرواتش", "diablo-4": "d4 دیابلۆ ديابلو",
  "persona-5": "p5r پێرسۆنا بيرسونا", "yakuza-iw": "yakuza یاکوزا ياكوزا", "ff7-rebirth": "ff7 فاینەڵ فانتەسی فاينل", "ff14": "ffxiv فاینەڵ فانتەسی فاينل",
};
