/* شێوازی هەر یارییەک، ڤیدیۆی تەواوی یارییە چیرۆکییەکان، و یوتوبەر و ستریمەرەکانی یارییە مۆڵتیپلەیەرەکان.

   MODE:  story = چیرۆک بۆ یەک کەس، coop = چیرۆک لەگەڵ هاوڕێ، both = چیرۆک و مۆڵتیپلەیەر، multi = مۆڵتیپلەیەر
          (لە زانیاریی فەرمیی Steam ـەوە. ئەوانەی لەسەر Steam نین بە دەست نووسراون)
   WATCH: [کێ، زمان، ژمارەی ڤیدیۆکە لە YouTube، ژمارەی بەشەکان، "part" ئەگەر یارییەکە تەواو نەکرابێت]
          ژمارەی ڤیدیۆ ئەوەیە کە لە لینکەکەدا دوای watch?v= دێت. زمان: ku کوردی، no بێ قسەکردن
   STARS: [ناو، جۆر، ناوی کەناڵ لە YouTube یان لینکی تەواو]   جۆر: yt یوتوبەر، live ستریمەر، pro یاریزانی پیشەیی، ex پیشەیی پێشوو
          (لە کانوونی یەکەمی 2026 دا پشکنراون)                                                          */
const MODE = {
  "gta-6": "story", "gta-5": "both", "rdr-2": "both", "fc-27": "multi", "battlefield-6": "both", "apex": "multi", "it-takes-two": "coop",
  "cod-mw4": "both", "cod-bo6": "both", "ac-black-flag": "story", "ac-shadows": "story", "ac-valhalla": "story", "r6-siege": "multi",
  "mario-kart-8": "multi", "animal-crossing": "multi", "zelda-botw": "story", "zelda-totk": "story", "mario-odyssey": "story",
  "god-of-war": "story", "last-of-us-2": "story", "spider-man-2": "story", "tsushima": "both", "witcher-3": "story", "cyberpunk-2077": "story",
  "elden-ring": "coop", "sekiro": "story", "re-4": "story", "re-requiem": "story", "mh-world": "coop", "sf-6": "multi", "baldurs-gate-3": "coop",
  "minecraft": "multi", "cs-2": "multi", "dota-2": "multi", "fortnite": "multi", "rocket-league": "multi", "lol": "multi", "valorant": "multi",
  "skyrim": "story", "fallout-4": "story", "starfield": "story", "wow": "multi", "overwatch": "multi", "diablo-4": "both",
  "persona-5": "story", "yakuza-iw": "story", "ff7-rebirth": "story", "ff14": "both",
};
const WHO = {
  peshawa: ["پێشەوا بەرزنجی", "پێشەوا بەرزنجی", "بيشوا برزنجي", "Peshawa Barznji"],
  hama:    ["هەمە کوردش", "هەمە کوردش", "هما كوردش", "HaMa Kurdish"],
};
const WATCH = {
  "gta-6": [["peshawa", "ku", "BFsO61EcPp4&list=PLHs3AuWQQBlg", 40], ["hama", "ku", "XWA7h5x-Ym4&list=PLTGzEYs631j0", 5]],
  "gta-5": [["peshawa", "ku", "nYMOpLRu6lg&list=PL95xZFPtsBMIV10xiSTEj26ucwzPmpylw", 21], ["hama", "ku", "Cjg3vmnMHnI&list=PLF35wDMg8Ah4", 14]],
  "rdr-2": [["peshawa", "ku", "Oq2oV7FtNNY&list=PL95xZFPtsBMKBNwbGkFgZDN_OHwZ10C5_", 31], ["hama", "ku", "m1OkFrPBq5E&list=PLkO1HQuffuAPTbtcQN_cH9Bycdl08ctcx", 11, "part"]],
  "battlefield-6": [["House of Monsters Gaming", "no", "-a5LCeQHs50"]],
  "it-takes-two": [["Gamer's Little Playground", "no", "UDyJal3GT0w"], ["hama", "ku", "2B40mj1Us4k", 0, "part"]],
  "cod-mw4": [["peshawa", "ku", "HkVNUhj5Wbc", 0]],
  "cod-bo6": [["peshawa", "ku", "jVaz_sBiHfI&list=PL95xZFPtsBMKzNAAEJsXzAHBDx5il1-CW", 9], ["hama", "ku", "Lyx26_nlfJ0&list=PLkO1HQuffuAPCJcODRwidGPFle1kWbyY8", 7]],
  "ac-black-flag": [["hama", "ku", "LazC0AF9MKU&list=PLLz-WuMsqOlg", 5], ["peshawa", "ku", "hCC4cBh8klk&list=PLKIDsy4QNf4U", 4, "part"]],
  "ac-shadows": [["peshawa", "ku", "KLvkQxtLBos&list=PL95xZFPtsBMJk-_VSk905Y2KJPH7A2jVu", 6], ["hama", "ku", "H-qJRJ6jLjU&list=PLkO1HQuffuAOfvF_iyZR55v_FDGD41Wue", 5]],
  "ac-valhalla": [["peshawa", "ku", "rNUR9HOrSZ8&list=PL95xZFPtsBMKrcSWn1m7EJkjx536T1ScK", 26], ["hama", "ku", "UWg4a1mHS6s&list=PLkO1HQuffuAOY4welRv5r5Ea8lR6KH-Nc", 3, "part"]],
  "zelda-botw": [["BeardBear", "no", "f8ARKTrkdJc"]],
  "zelda-totk": [["BeardBear", "no", "xkZR-V0KXOg"]],
  "mario-odyssey": [["BeardBear", "no", "YLqNTBJR890"]],
  "god-of-war": [["peshawa", "ku", "84FOo7fr1tM&list=PL95xZFPtsBMIL_UPR4XU4jzHQS55NS-Fj", 30], ["hama", "ku", "DXEsm7KiHsA&list=PLkO1HQuffuAPT8KwnMFtbThly7dUiIOoA", 22]],
  "last-of-us-2": [["peshawa", "ku", "juip1anSnso&list=PL95xZFPtsBMIQWRlEVUQk8HnMo-lV4Jnm", 18]],
  "spider-man-2": [["peshawa", "ku", "VKTiLuJ6Gq8&list=PL95xZFPtsBMJURoF3ZF5wH727Gt3sFg8i", 15], ["hama", "ku", "lYOb6_pdz-k&list=PLkO1HQuffuANgTnqpmiYCBkX4DcDKs_kO", 14]],
  "tsushima": [["peshawa", "ku", "cR9lO09luCU&list=PL95xZFPtsBMJhUZKy3lWQ9ciw6IN5A9sV", 12], ["hama", "ku", "-Xc5xjonVmQ&list=PLkO1HQuffuAPnBwicMrbxUZRFqrczSdNr", 3, "part"]],
  "witcher-3": [["Lacry", "no", "cn_taKva-AQ"]],
  "cyberpunk-2077": [["Lacry", "no", "qOmhC7wPG6M"], ["hama", "ku", "AU4vKbmxVCY&list=PLkO1HQuffuAPnUvPmZg_dJY_C_I1tBUJ8", 10, "part"]],
  "elden-ring": [["MKIceAndFire", "no", "bg8i4CvE74M"]],
  "sekiro": [["MKIceAndFire", "no", "2N2jjHliYD0"]],
  "re-4": [["peshawa", "ku", "e9j9-Zra_ZM&list=PL95xZFPtsBMKbHr_1idTJ6j_aebFw3wyB", 24], ["hama", "ku", "SilfmzSvLH8&list=PLkO1HQuffuANr9UzC18grB5X6GodYIsXy", 16]],
  "re-requiem": [["peshawa", "ku", "eTC0GNaMD5U&list=PL95xZFPtsBMK1XrSqklOoLigEDuioHGRq", 19], ["hama", "ku", "VN4bZQP_OxI&list=PLkO1HQuffuAMWum5IZox7sPnH1u6VXqg6", 3]],
  "mh-world": [["Shirrako", "no", "_q1w8Iyjcp8"]],
  "baldurs-gate-3": [["BlackTorito", "no", "Md03Glo4Pog"]],
  "skyrim": [["Loopy Longplays", "no", "nr62-GnrrOs"]],
  "fallout-4": [["Lacry", "no", "EgbJEC_RLow"]],
  "starfield": [["Lacry", "no", "5EWZpnvcMJM"]],
  "diablo-4": [["Gamer's Little Playground", "no", "1KFp_2ME1XE"]],
  "persona-5": [["Weiss Network TV", "no", "RpvmE6W8tXk"]],
  "yakuza-iw": [["GamersPrey", "no", "lEw-3Jacn7I"]],
  "ff7-rebirth": [["Gamer's Little Playground", "no", "PmN4JquBask"]],
};
const STARS = {
  "gta-5": [["Typical Gamer", "live", "TypicalGamer"], ["MrBossFTW", "yt", "MrBossFTW"], ["DarkViperAU", "live", "DarkViperAU"], ["peshawa", "yt", "peshawabarznji"]],
  "fc-27": [["AuzioMF", "live", "AuzioMF"], ["Nick28T", "yt", "Nick28T"], ["DjMaRiiO", "yt", "DjMaRiiO"], ["hama", "yt", "HaMaKurdish"]],
  "battlefield-6": [["jackfrags", "yt", "jackfrags"], ["Stodeh", "live", "Stodeh"], ["Ravic", "yt", "ravic"]],
  "apex": [["ImperialHal", "pro", "https://www.twitch.tv/imperialhal__"], ["iiTzTimmy", "live", "iiTzTimmy"], ["aceu", "live", "aceu"], ["Faide", "live", "Faide"]],
  "cod-mw4": [["Scump", "ex", "https://www.twitch.tv/scump"], ["HusKerrs", "live", "HusKerrs"], ["TheXclusiveAce", "yt", "TheXclusiveAce"], ["JGOD", "yt", "JGOD"]],
  "cod-bo6": [["Scump", "ex", "https://www.twitch.tv/scump"], ["HusKerrs", "live", "HusKerrs"], ["TheXclusiveAce", "yt", "TheXclusiveAce"], ["JGOD", "yt", "JGOD"]],
  "r6-siege": [["Jynxzi", "live", "Jynxzi"], ["Beaulo", "ex", "Beaulo"], ["Macie Jay", "yt", "MacieJay"], ["VarsityGaming", "yt", "VarsityGaming"]],
  "mario-kart-8": [["TWD98", "yt", "TWD98"], ["Shortcat", "live", "shortcat321"]],
  "animal-crossing": [["Mayor Mori", "yt", "MayorMori"], ["Crossing Channel", "yt", "Crossingchannel"], ["froggycrossing", "yt", "froggycrossing"]],
  "mh-world": [["Gaijin Hunter", "yt", "Gaijinhunter"], ["Team Darkside", "yt", "TeamDarkside"]],
  "sf-6": [["Daigo Umehara", "pro", "daigothebeasTV"], ["Justin Wong", "pro", "JWonggg"], ["Brian_F", "yt", "Brian_F"]],
  "minecraft": [["Dream", "yt", "dream"], ["Grian", "yt", "Grian"], ["Mumbo Jumbo", "yt", "ThatMumboJumbo"], ["peshawa", "yt", "peshawabarznji"]],
  "cs-2": [["ohnePixel", "live", "ohnePixel"], ["Gaules", "live", "GAULES"], ["fl0m", "live", "fl0m"], ["TheWarOwl", "yt", "TheWarOwl"]],
  "dota-2": [["Gorgc", "live", "Gorgc"], ["Dendi", "ex", "Dendi"], ["BSJ", "yt", "BananaSlamJamma"]],
  "fortnite": [["Ninja", "live", "Ninja"], ["Clix", "pro", "Clix"], ["Bugha", "pro", "Bugha"], ["SypherPK", "yt", "SypherPK"]],
  "rocket-league": [["SunlessKhan", "yt", "SunlessKhan"], ["amustycow", "yt", "amustycow"], ["Lethamyr", "yt", "Lethamyr"], ["Rizzo", "ex", "Rizzo"]],
  "lol": [["Faker", "pro", "T1_Faker"], ["Caedrel", "live", "Caedrel"], ["Thebausffs", "live", "Thebausffs"], ["Tyler1", "live", "TYLER1LOL"]],
  "valorant": [["tarik", "live", "tarik"], ["TenZ", "ex", "TenZ"], ["FNS", "ex", "gofns"]],
  "wow": [["Asmongold", "live", "AsmonTV"], ["Venruki", "live", "Venruki"], ["Preach Gaming", "yt", "PreachGaming"]],
  "overwatch": [["Emongg", "live", "emongg"], ["Flats", "live", "Flats_OW"], ["mL7", "live", "mL7support"], ["KarQ", "yt", "KarQ"]],
  "diablo-4": [["Rob2628", "live", "Rob2628"], ["wudijo", "yt", "wudijo"], ["MacroBioBoi", "yt", "MacroBioBoi"]],
  "ff14": [["Zepla", "live", "Zeplahq"], ["Mrhappy", "yt", "MrHappy1227"], ["MTQcapture", "yt", "MTQcapture"]],
};
