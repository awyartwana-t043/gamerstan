/* ئەم فایلە بە tools/update.py دروست دەکرێت، بە دەست مەیگۆڕە */
const UPDATES = {
"at": "2026-12-23T08:09Z",
"list": {
  "gta-sa": [[1731493264, "Title Update Notes 1.112", "1783238125175422", "1.112"]],
  "gta-vc": [[1731493286, "Title Update Notes 1.112", "1783238125175423", "1.112"]],
  "gta-3": [[1731493248, "Title Update Notes 1.112", "1783238125175421", "1.112"]],
  "fc-27": [[1796915940, "EA SPORTS FC 27 version 1.3.1", "1851729137114972", "1.3.1"], [1795691059, "EA SPORTS FC 27 v.1.3.0 Patch Notes", "1850460852985018", "1.3.0"], [1795622690, "EA SPORTS FC™ 27 | Title Update v1.3.0 Pitch Notes", "1850460852981841", "1.3.0"]],
  "battlefield-6": [[1796745698, "Battlefield 6 | REDSEC Season 5 Frozen Aces Live Now", "1851095567591900", ""], [1796659379, "BATTLEFIELD 6 GAME UPDATE 2.1.3.0", "1851095567588007", "2.1.3.0"], [1795622574, "BATTLEFIELD 6 GAME UPDATE 2.1.2.5", "1850460852981829", "2.1.2.5"]],
  "apex": [[1797396166, "Apex Legends: Latest Update 12/15/2026", "1852363463723110", ""], [1797276245, "Apex Legends: Latest Update 12/14/2026", "1851729137130705", ""], [1797271102, "Apex Legends: Latest Update - 12/14/2026", "1851729137130380", ""]],
  "it-takes-two": [[1792079844, "It Takes Two now has cross-platform play!", "1846651706678297", ""]],
  "split-fiction": [[1742213062, "Split Fiction - Update Notes 17/03", "1794102528202110", ""]],
  "jedi-2": [[1726149615, "Star Wars Jedi: Survivor™ - Patch 9 Details", "6250522009513265005", ""], [1704985310, "Star Wars Jedi: Survivor™ - Patch 8 Details", "6300039510119999182", ""], [1696946471, "Star Wars Jedi: Survivor™ - Patch 7.5 Details", "5220292521199002861", "7.5"]],
  "zero-company": [[1792077972, "Star Wars Zero Company 1.2 Patch Notes", "1846651706678178", "1.2"], [1788958871, "STAR WARS Zero Company™ 1.1 Patch Notes", "1843481262688958", "1.1"]],
  "sims-4": [[1796925822, "Simmer Feedback Reports Fixes", "1851729137115659", ""]],
  "nfs-heat": [[1687222877, "NFS Unbound - Vol.3 Patch Notes", "5896948309855788497", ""]],
  "nfs-unbound": [[1733244253, "Need for Speed™ Unbound Vol. 9.0.2 Patch Notes", "1784506359182260", "9.0.2"], [1718270497, "Vol. 7.1.0 Patch Notes", "6890025005348329770", "7.1.0"], [1716284228, "Need for Speed™ Unbound Vol. 7.0.1 Patch Notes", "5747233970436194831", "7.0.1"]],
  "dead-space": [[1676673280, "Patch Notes!", "5059268099241476272", ""]],
  "cod-mw4": [[1796310893, "Call of Duty: Modern Warfare 4 Season 1 Reloaded Patch Notes", "1851095567573506", ""], [1796238762, "Call of Duty: Warzone Season 1 Reloaded Patch Notes", "1851095567569924", ""]],
  "warzone": [[1796310893, "Call of Duty: Modern Warfare 4 Season 1 Reloaded Patch Notes", "1851095567573506", ""], [1796238762, "Call of Duty: Warzone Season 1 Reloaded Patch Notes", "1851095567569924", ""]],
  "cod-ww2": [[1530581637, "Call of Duty: WWII - Game Update July 2 (PC)", "2499943313671694006", ""], [1528163193, "Hot Fix Update June 4 (PC)", "2396358622013601275", ""], [1527628102, "Call of Duty: WWII - Game Update May 29 (PC)", "2394106369063976728", ""]],
  "cod-bo3": [[1532995150, "Update 30 - Patch Notes", "2462791699386316005", ""], [1528771034, "Update 29 - Patch Notes", "2431262152951258653", ""], [1527097709, "Update 28 - Patch Notes", "2394106188075280004", ""]],
  "ac-black-flag": [[1796662852, "Assassin’s Creed Black Flag Resynced 1.0.9 - Release Notes", "1851095567588220", "1.0.9"], [1793034041, "AC Black Flag Resynced Title Update 1.0.8 – Patch Notes", "1847286114045760", "1.0.8"], [1788192035, "AC Black Flag Resynced Title Update 1.0.7 – Patch Notes", "1842212951310701", "1.0.7"]],
  "ac-shadows": [[1787666404, "AC Shadows Title Update 1.1.13", "1841579228678387", "1.1.13"], [1785168656, "AC Shadows Title Update 1.1.12 - Release Notes", "1839041357036052", "1.1.12"], [1781539210, "AC Shadows Title Update 1.1.11 - Release Notes", "1835236783570940", "1.1.11"]],
  "ac-valhalla": [[1793887258, "Assassin’s Creed Valhalla - Title Update 1.8.0 - The Most Requested Update!", "1848664643341476", "1.8.0"], [1736865149, "Assassin's Creed Valhalla - Title Update 1.7.0 (Windows 11 update 24H2)", "1788311419178861", "1.7.0"]],
  "r6-siege": [[1796140833, "Operation Vital Signal Is Live", "1850460853004016", ""], [1792070101, "PATCH NOTES: Y11S3 MID-SEASON UPDATE", "1846651706677678", ""]],
  "ac-unity": [[1424440615, "Patch 5 Is Now Available", "515997419753393222", ""], [1424440615, "Patch 5 Is Now Available", "3819571572131206923", ""], [1418941958, "Patch 4 Is Live On Steam", "524998829115777966", ""]],
  "ac-origins": [[1736865260, "Assassin's Creed Origins - Title Update 1.62 (Windows 11 update 24H2)", "1788311419178864", "1.62"], [1647360131, "Connect installer update", "5631194088576806392", ""], [1526396521, "Assassin's Creed Origins - 1.5.1 Patch Notes", "3822871998328221996", "1.5.1"]],
  "ac-odyssey": [[1680013195, "Installer update", "5143713753747035115", ""], [1558628918, "Assassin's Creed Odyssey - 1.3.0 Patch Notes", "2408775863519617151", "1.3.0"], [1548368747, "[SPOILERS] Legacy of the First Blade DLC 1.2 - Production Update", "2425653583383584128", "1.2"]],
  "ac-mirage": [[1765991121, "AC Mirage Title Update 1.1.1 - Release Notes", "1819386365087421", "1.1.1"], [1765486811, "AC Mirage: An Update on Motion Blur Toggle and Upcoming Title Update", "1818752592124992", ""], [1763382448, "AC Mirage Title Update 1.1.0 - Release Notes", "1816307528970395", "1.1.0"]],
  "far-cry-3": [[1686071567, "Bug fix", "5151601211244908040", ""]],
  "far-cry-4": [[1423078887, "PC Patch 1.8.0 - Custom Map Co-Op Now Available!", "511492468637486920", "1.8.0"], [1423078887, "PC Patch 1.8.0 - Custom Map Co-Op Now Available!", "4249665521680680542", "1.8.0"]],
  "watch-dogs-2": [[1501765919, "Watch Dogs 2 – 1.17 Patch Notes – Bug Fix Patch", "2093464278157149061", "1.17"], [1501765919, "Watch Dogs 2 – 1.17 Patch Notes – Bug Fix Patch", "4249665521684255121", "1.17"], [1501064003, "NVIDIA GeForce Game Ready Driver 384.94 (Released 7-24-17)", "2093463643447958326", "384.94"]],
  "spider-man-2": [[1786435620, "Marvel's Spider-Man 2 PC - Hotfix", "1840310314353431", ""], [1783502127, "Improved DualSense Edge support for Marvel's Spider-Man 2", "1836506165580062", ""], [1748427083, "Marvel's Spider-Man 2 PC - Patch 10 Hotfix", "1800991756274052", ""]],
  "tsushima": [[1796313692, "Ghost of Tsushima Director's Cut Patch 9 Release Notes", "1851095567573691", ""], [1783501704, "Improved DualSense Edge support for Ghost of Tsushima DIRECTOR'S CUT", "1836506165580043", ""], [1765892446, "Ghost of Tsushima Director's Cut PC now supports ML-based FSR Frame Generation", "1818752592135878", ""]],
  "spider-man": [[1783501829, "Improved DualSense Edge support for Marvel's Spider-Man Remastered", "1836506165580047", ""], [1719500538, "AMD FSR 3.1 is now available in Marvel's Spider-Man Remastered", "5842939267309823501", "3.1"], [1697623253, "Marvel’s Spider-Man Remastered v.2.1012.0.0 Patch Notes", "5218041989038822361", "2.1012.0.0"]],
  "miles-morales": [[1783501932, "Improved DualSense Edge support for Marvel's Spider-Man: Miles Morales", "1836506165580052", ""], [1719500803, "AMD FSR 3.1 is now available in Marvel's Spider-Man: Miles Morales", "5842939267309834625", "3.1"], [1697623437, "Marvel’s Spider-Man: Miles Morales v.2.1012.0.0 Patch Notes", "5218041989038830043", "2.1012.0.0"]],
  "horizon-1": [[1643191734, "Horizon Zero Dawn for PC - Version 1.11.2", "4237326104315385768", "1.11.2"], [1639655921, "Horizon Zero Dawn for PC – Version 1.11.1", "5320438099035705214", "1.11.1"], [1638957642, "Horizon Zero Dawn Complete Edition for PC - Patch 1.11 is now available", "4224936215405053336", "1.11"]],
  "horizon-2": [[1719500322, "AMD FSR 3.1 is now available in Horizon Forbidden West Complete Edition", "5842939267309814449", "3.1"], [1714652665, "Horizon Forbidden West Complete Edition 1.4.59.0 Release Notes", "5766372999943484262", "1.4.59.0"], [1714045414, "Horizon Forbidden West Complete Edition Hotfix 1.3.57.0", "5759616966664333869", "1.3.57.0"]],
  "days-gone": [[1753124410, "Days Gone Patch 1.13 Notes", "1805431065473321", "1.13"], [1750802434, "Days Gone Patch 1.12 Notes", "1802893906903578", "1.12"], [1749161175, "Days Gone Patch 1.11 Notes", "1801617199404704", "1.11"]],
  "ratchet": [[1783502022, "Improved DualSense Edge support for Ratchet & Clank: Rift Apart", "1836506165580058", ""], [1719500703, "AMD FSR 3.1 is now available in Ratchet & Clank: Rift Apart", "5842939267309830441", "3.1"], [1695632004, "Ratchet & Clank: Rift Apart v1.922.0.0 Patch Notes", "5219165352637664902", "1.922.0.0"]],
  "helldivers-2": [[1796907643, "Wings of Annihilation: 8.0.1", "1851729137114402", "8.0.1"], [1796724025, "Wings of Annihilation: 8.0.0", "1851095567590636", "8.0.0"], [1794392410, "Devoid of Liberty: 7.2.3", "1849192144178073", "7.2.3"]],
  "last-of-us-2": [[1753178543, "The Last of Us Part II Remastered PC – Patch 1.6 Release Notes", "1805431065493415", "1.6"], [1747648561, "The Last of Us Part II Remastered PC - Patch 1.4 Release Notes", "1799817379592058", "1.4"], [1746095942, "The Last of Us Part II Remastered PC – Patch 1.3 Release Notes", "1798454487600460", "1.3"]],
  "uncharted-4": [[1688666537, "UNCHARTED: Legacy of Thieves Collection v1.4 Patch Notes", "5124582150157022931", "1.4"]],
  "last-of-us-1": [[1751562085, "The Last of Us Part I v1.1.5 Patch Notes", "1803527891742010", "1.1.5"], [1737741703, "The Last of Us Part I v1.1.4 Patch Notes", "1789580505346761", "1.1.4"], [1714065686, "The Last of Us Part I v1.1.3.1 Patch Notes", "5759616966665189692", "1.1.3.1"]],
  "uncharted-ll": [[1688666537, "UNCHARTED: Legacy of Thieves Collection v1.4 Patch Notes", "5124582150157022931", "1.4"]],
  "god-of-war": [[1755704345, "Patch 9.1 Released", "1808601382414204", "9.1"], [1744316924, "Hotfix for Game Launch Issues", "1796631172256222", ""], [1743190116, "Black Screen Launch Issue Hotfix", "1795283637861864", ""]],
  "gow-2018": [[1684780234, "Patch v01.0.13 Released [Change to Credits Only]", "5140340943320592425", "01.0.13"], [1654017137, "Patch v1.0.12 Released", "4437747060845316157", "1.0.12"], [1648244974, "Patch v1.0.11 Released", "4258723269513021019", "1.0.11"]],
  "witcher-3": [[1795698354, "Patch 5.02 for The Witcher 3: Wild Hunt — Remastered is live!", "1850460852985444", "5.02"], [1791460971, "Patch 5.01 is live!", "1846018067929400", "5.01"], [1790864588, "Hotfix 5.00c is out now!", "1845383656381526", "5.00c"]],
  "cyberpunk-2077": [[1796728272, "Patch 2.51 hits Cyberpunk 2077!", "1851095567590846", "2.51"], [1792663614, "Cyberpunk 2077's Edgerunners 2 Update (2.5) is out now!", "1847286114032016", "2.5"], [1792597515, "Check out what's coming to Cyberpunk 2077 in the Edgerunners 2 Update!", "1847286114029307", ""]],
  "elden-ring": [[1787839222, "Patch Notes Version 1.17", "1842212951300120", "1.17"], [1765868757, "Release Note for 2025/12/16", "1818752592134836", ""], [1755778145, "ELDEN RING - Patch Notes Version 1.16.1", "1808601382443022", "1.16.1"]],
  "dark-souls-1": [[1668000008, "Online features for the PC version have been reactivated.", "4732747437223828442", ""]],
  "dark-souls-3": [[1673518531, "Patch 1.15.2 Patch Notes", "5035620840530596356", "1.15.2"], [1497447167, "Dark Souls III regulation update 1.35", "4249665521682947397", "1.35"], [1497447167, "Dark Souls III regulation update 1.35", "3044845282383816896", "1.35"]],
  "nightreign": [[1768555442, "ELDEN RING NIGHTREIGN – PATCH NOTES VERSION 1.03.2", "1821922921815369", "1.03.2"], [1765869057, "Release Note for 2025/12/16", "1818752592134846", ""], [1764759722, "ELDEN RING NIGHTREIGN - Patch Notes 1.03", "1818118366169784", "1.03"]],
  "armored-core-6": [[1765868862, "Release Note for 2025/12/16", "1818752592134841", ""], [1747817154, "Update distribution notice", "1800357164368331", ""], [1730193046, "Update release notice 1.07.2", "6212245217911979421", "1.07.2"]],
  "re-requiem": [[1782363840, "Notice of Update Distribution", "1836506165547879", ""], [1780471444, "Resident Evil Requiem demo: replacing incorrect version", "1834602721184083", ""]],
  "mh-world": [[1765174996, "UPDATE - Postponed: Monster Hunter Showcase coming Dec. 8 at 10 p.m. UTC!", "1818118366181856", ""]],
  "re-3": [[1790557965, "Notice of Update Distribution", "1844751498230230", ""]],
  "re-5": [[1677551514, "Update to Resident Evil 5", "5059268543373482924", ""], [1642987843, "For Windows🄬 7 operating systems (OS) users", "4237325463684063974", ""], [1431390607, "Patch #1 Now Available", "518256108464108629", ""]],
  "re-6": [[1642987843, "For Windows🄬 XP, Windows Vista🄬 and Windows🄬 7 operating systems (OS) users", "4237325463684063994", ""], [1365128630, "L4D2 Content and New Patch Available", "3819571572130083105", ""], [1365128630, "L4D2 Content and New Patch Available", "1478591738299332669", ""]],
  "re-7": [[1778468380, "Notice of Update Distribution", "1832065502820278", ""], [1683521156, "Notice of Update Distribution", "5138087875092765535", ""], [1681289151, "Notice on the End of Technical support for DirectX 11 Non-Ray Tracing Versions", "5132456474582688044", ""]],
  "pragmata": [[1781841764, "New Title Update adds Hugh's Scribble Suit!", "1835871199306078", ""]],
  "mh-wilds": [[1796292008, "Update Summary (Ver.1.043.00.00)", "1851095567572276", "1.043.00.00"], [1793184879, "Update Summary (Ver.1.042.00.03)", "1847920302230509", "1.042.00.03"]],
  "dmc-5": [[1790557475, "Notice of Update Distribution", "1844751498230222", ""]],
  "dragons-dogma-2": [[1788314473, "Arise Again – Title Update 3.2 Live & New Relic Expedition Video!", "1842846814439031", "3.2"]],
  "baldurs-gate-3": [[1774536005, "Hotfix #36 Now Live!", "1827626365770693", ""], [1763645045, "Hotfix #35 Now Live!", "1816849002010720", ""], [1758639980, "Hotfix #34 Now Live!", "1811138915557937", ""]],
  "divinity-2": [[1597328040, "Update 3.6.69.4648 - The Cake Is No Longer A Lie", "4828375451919214173", "3.6.69.4648"], [1582047318, "Update 3.6.58.1306 - Haymaker Tooltip Fixed", "3183419193846082888", "3.6.58.1306"], [1579790583, "Gift Bag 4: Sourceror Secrets", "2597949245047342302", ""]],
  "divinity-1": [[1665155186, "Divinity: Original Sin is now available in Brazilian Portuguese!", "4613399405944113872", ""], [1459433215, "Free VR Mode and the Divinity Engine: Enhanced Edition have landed!", "4249665521682939456", ""], [1457608765, "Patch Version 2.0.113.775", "295355928883456332", "2.0.113.775"]],
  "minecraft-dungeons": [[1669822615, "1.17.0.0 Patch Notes", "4979322040013434597", "1.17.0.0"], [1666712038, "1.16.3.0 Hotfix Patch Notes", "4714731755430779804", "1.16.3.0"], [1666165991, "1.16.2.0 Patch Notes", "4714731755407745921", "1.16.2.0"]],
  "minecraft-legends": [[1693513165, "Minecraft Legends - Update 1.17.53059", "5141476355658687880", "1.17.53059"], [1691082156, "Minecraft Legends Update 1.17.44512", "5124585319849776677", "1.17.44512"], [1687276978, "Modding Hotfix", "5896948309858071268", ""]],
  "cs-2": [[1797462593, "Counter-Strike 2 Update", "1852363463726828", ""], [1795474927, "Counter-Strike 2 Update", "1849827110444052", ""], [1795049879, "Counter-Strike 2 Update", "1849827110426557", ""]],
  "dota-2": [[1796687563, "Dota 2 Update - 12/7/2026", "1851095567589435", ""], [1795563544, "7.42a Gameplay Patch", "1850460852979142", "7.42a"], [1795032046, "7.42 Gameplay Update", "1849827110425804", "7.42"]],
  "half-life-1": [[1727884366, "October 2, 2024 Update", "6350729003490961054", ""], [1703279403, "December 22, 2023 Update", "5410576585134818897", ""], [1702398938, "December 12, 2023 Update", "5395938616813181561", ""]],
  "half-life-2": [[1753292228, "July 23, 2025 Update", "1806064758583508", ""], [1739299667, "Half-Life 2 - Update", "1790848102791710", ""], [1732664432, "November 26, 2024 Update", "1784506358959321", ""]],
  "half-life-alyx": [[1793054978, "October 26, 2026 Update", "1847286114046999", ""], [1790354997, "September 25, 2026 Update", "1844751498225257", ""], [1789662231, "September 17, 2026 Update", "1844115010492617", ""]],
  "portal-1": [[1751034429, "Portal - Update", "1803527891545131", ""], [1748461929, "Portal - Update", "1800991756287870", ""], [1748029192, "Portal - Update", "1800357164449400", ""]],
  "portal-2": [[1796626365, "Portal 2 - Update", "1851095567586325", ""], [1790707799, "Portal 2 - Update", "1844751498235199", ""], [1782771997, "Portal 2 - Update", "1836506165561121", ""]],
  "left-4-dead-2": [[1795550497, "Left 4 Dead 2 - Update", "1849827110447685", ""], [1782853115, "Left 4 Dead 2 - Update", "1836506165563584", ""], [1782493444, "Left 4 Dead 2 - Update", "1836506165554677", ""]],
  "tf-2": [[1797385215, "Team Fortress 2 Update Released", "1852363463722683", ""], [1797031761, "Team Fortress 2 Update Released", "1851729137121631", ""], [1796943024, "Team Fortress 2 Update Released", "1851729137116521", ""]],
  "skyrim": [[1787237737, "The Elder Scrolls V: Skyrim Anniversary Edition - Update 1.7.99 (Updated Aug 27)", "1841579228665884", "1.7.99"], [1663698048, "The Elder Scrolls V: Skyrim Anniversary Edition - Update 1.6.640", "6258337460562640347", "1.6.640"], [1663240145, "The Elder Scrolls V: Skyrim Anniversary Edition - Update 1.6.629", "6258337460543332485", "1.6.629"]],
  "fallout-4": [[1792074913, "Fallout 4 Creation Kit Update - October 15", "1846651706677951", ""], [1787069541, "Fallout 4 Update - August 18th", "1840944183789236", ""], [1779891482, "Fallout 4 Update - May 27th", "1833968530885542", ""]],
  "starfield": [[1781190906, "Starfield Update 1.16.244 – June 11, 2026", "1835236783560763", "1.16.244"], [1779468689, "Starfield Update 1.16.242 – May 14, 2026", "1833334318572332", "1.16.242"], [1775575690, "Starfield Update 1.16.236 – April 7, 2026", "1828894815567746", "1.16.236"]],
  "fallout-3": [[1717518390, "Fallout 3: Game of the Year - Launcher Update", "5742731639348787794", ""], [1634048046, "Fallout 3: Game of the Year - Update 1.7.0.4", "4069556867222645513", "1.7.0.4"]],
  "fallout-76": [[1796148465, "Fallout 76: World Pets Release Notes", "1850460853004567", ""]],
  "oblivion": [[1752070027, "The Elder Scrolls IV: Oblivion Remastered - Update 1.2", "1803527891930139", "1.2"], [1749064717, "The Elder Scrolls IV: Oblivion Remastered - Update 1.1", "1801617199368160", "1.1"]],
  "doom-2016": [[1712853769, "Minor Update", "5762993398273447525", ""], [1500571552, "DOOM – Update 6.66, All DLC Unlocked + Free Weekend", "4249665521683001627", "6.66"], [1481735080, "DOOM - Bloodfall Available Now!", "4249665521683001841", ""]],
  "doom-eternal": [[1723148665, "DOOM Eternal: PC Mod Preview", "5963414363391572844", ""], [1723144810, "Update 6.66 Rev 3 Release Notes", "5963414363391410265", "6.66"], [1693936794, "Update 6.66 Rev 2.2 Release Notes", "5141476355676560483", "6.66"]],
  "doom-dark-ages": [[1795113062, "Slaughter Mode Update 5 Hotfix 1, 1.1, & 1.2", "1849827110429494", "1.1"], [1794848421, "Slaughter Mode Update 5", "1849458702690373", ""], [1785338217, "Update 4 Hotfix 2", "1839676055882825", ""]],
  "indiana-jones": [[1781190384, "Indiana Jones and the Great Circle™ – Update 8 – Hotfix 1", "1835236783560726", ""], [1778599030, "Indiana Jones and the Great Circle™ – Update 8", "1832065502824193", ""], [1765296301, "Indiana Jones and the Great Circle™ – Update 7", "1818118366185804", ""]],
  "wolfenstein-2": [[1542650064, "Patch for November 19, 2018: NVIDIA Adaptive Shading", "3316234163929162127", ""], [1535386466, "Video Memory Error Hotfix - August 27", "2444779293802029842", ""], [1535142402, "Video Memory Error - Beta Hotfix (8/24/2018)", "2444779293791822560", ""]],
  "evil-within-1": [[1418243199, "The Evil Within 1.03 Update Released", "524998195134614098", "1.03"], [1418243199, "The Evil Within 1.03 Update Released", "3819571572130911355", "1.03"]],
  "evil-within-2": [[1518620696, "The Evil Within 2 | Update 1.04 Featuring First-Person Mode – Now Available", "2363698013321536196", "1.04"], [1518620696, "The Evil Within 2 | Update 1.04 Featuring First-Person Mode – Now Available", "4249665521687239665", "1.04"], [1509983377, "The Evil Within 2 | Update v1.03 - Patch Notes", "2140760316604747616", "1.03"]],
  "eso": [[1792681383, "ESO Season Two: Echoes of Skyrim Now Live", "1847286114033073", ""]],
  "overwatch": [[1796756709, "Overwatch Reign of Talon - Season 6: Chasing Shadows Now Live", "1851095567592703", ""], [1791309903, "Overwatch Reign of Talon - Season 5: A Grim Doctrine Now Live!", "1845383656397269", ""], [1786470921, "Overwatch Reign of Talon - Season 4: Heroes of Busan Now Live!", "1840310314354805", ""]],
  "diablo-4": [[1796149900, "Diablo IV | Season of Tyrael's Gambit | Season 16 Now Live!", "1850460853004681", ""], [1789509609, "Season of Hell’s Legacy Is Live — Play for Free", "1843481262705771", ""], [1782841549, "Diablo IV | Season of Death Awakening | Season 14 Now Live!", "1836506165563287", ""]],
  "persona-5": [[1725580814, "Persona 5 Royal Ver. 1.04", "6242640076598367138", "1.04"]],
  "persona-4": [[1681961400, "Persona 4 Golden Ver. 1.05", "5133583099793972212", "1.05"], [1634256241, "Minor Update", "4698935641756858860", ""], [1599023470, "Persona 4 Golden, Version 1.1", "3819570936610169394", "1.1"]],
  "metaphor": [[1761609644, "Patch Update 10/27/2025 - Security Update", "1814309641585550", ""], [1747876367, "LATAM Spanish Subtitles Now Available! (Patch 1.0.13.0)", "1800357164390918", "1.0.13.0"]],
  "sonic-frontiers": [[1692738015, "Sonic Frontiers – The Final Horizon Update arrives September 28", "5127964289192316802", ""], [1669955206, "Patch Notes - Version 1.10", "4979322040019028145", "1.10"]],
  "sonic-racing": [[1796771971, "Sonic Racing: CrossWorlds Ver.2.0.1 Patch Notes", "1851729137108377", "2.0.1"], [1793752166, "Sonic Racing: CrossWorlds Ver. 2.0.0 Patch Notes", "1848557880477277", "2.0.0"]],
  "total-war-3": [[1796727815, "Patch 9.0.6", "1851095567590825", "9.0.6"], [1793703515, "Patch 9.0.5", "1847920302251502", "9.0.5"], [1792072759, "Patch 9.0.4", "1846651706677832", "9.0.4"]],
  "ff7-rebirth": [[1780446139, "Version 1.005 Release Notice", "1834602721183357", "1.005"], [1762274621, "Version 1.004 Release Notice", "1815034433038722", "1.004"], [1741256662, "Version 1.003 Release Notice", "1793384379368914", "1.003"]],
  "ff14": [[1794307268, "Patch 7.58 Notes", "1848664643358872", "7.58"], [1791887629, "Patch 7.57 Notes", "1846018067943613", "7.57"]],
  "ff7-remake": [[1771389794, "Announcing the release of version 1.007", "1825093633181521", "1.007"], [1769072966, "Announcing the release of version 1.006", "1822556746158427", "1.006"], [1735016586, "Announcing the release of version 1.005", "1786573930772523", "1.005"]],
  "ff16": [[1741059116, "Version Update 1.03", "1792751526158883", "1.03"], [1729163658, "Version Update 1.02", "6212244583175576257", "1.02"], [1727431550, "Version Update 1.01", "6339469370185173766", "1.01"]],
  "ff10": [[1790828926, "Update Content", "1845383656379744", ""]],
  "nier-automata": [[1794212106, "Bug Fix Notice", "1848664643354633", ""]],
  "dq-3": [[1747991151, "Ver. 1.2.0.0 Update Content", "1800357164434598", "1.2.0.0"]],
  "lol": [[1796756400, "League of Legends Patch 26.24 Notes", "https://www.leagueoflegends.com/en-us/news/game-updates/league-of-legends-patch-26-24-notes", "26.24"], [1794942000, "League of Legends Patch 26.23 Notes", "https://www.leagueoflegends.com/en-us/news/game-updates/league-of-legends-patch-26-23-notes", "26.23"], [1793732400, "League of Legends Patch 26.22 Notes", "https://www.leagueoflegends.com/en-us/news/game-updates/league-of-legends-patch-26-22-notes", "26.22"]],
  "valorant": [[1796133600, "VALORANT Patch Notes 13.11", "https://playvalorant.com/en-us/news/game-updates/valorant-patch-notes-13-11", "13.11"], [1794319200, "VALORANT Patch Notes 13.10", "https://playvalorant.com/en-us/news/game-updates/valorant-patch-notes-13-10", "13.10"], [1793106000, "VALORANT Patch Notes 13.09", "https://playvalorant.com/en-us/news/game-updates/valorant-patch-notes-1309", "13.09"]],
  "minecraft": [[1797248617, "Minecraft: Bedrock Edition 26.71 Hotfix Changelog", "https://feedback.minecraft.net/hc/en-us/articles/51139845580557-Minecraft-Bedrock-Edition-26-71-Hotfix-Changelog", "26.71"], [1796748613, "Minecraft Java Edition - 26.4", "https://feedback.minecraft.net/hc/en-us/articles/51002078163085-Minecraft-Java-Edition-26-4", "26.4"], [1795992321, "Minecraft Dungeons II - 1.2.2.0 - The Humblers Awaken", "https://feedback.minecraft.net/hc/en-us/articles/50772984290445-Minecraft-Dungeons-II-1-2-2-0-The-Humblers-Awaken", "1.2.2.0"]]
},
"epic": [["Dungeon Clawler", 1797955200, 1798041600], ["Mystery Game 8 - Holiday Sale 2026", 1798041600, 1798128000]],
"wire": [
 [
  1797984000,
  "Inside Echoes of Spencer with Resident Evil Requiem’s producer, pre-orders live today",
  "https://blog.playstation.com/2026/12/22/inside-echoes-of-spencer-with-resident-evil-requiems-producer-pre-orders-live-today/",
  "ps"
 ],
 [
  1797964200,
  "Cast n Chill is a Fishing Game in No Hurry – Out Now on XBOX Series X|S",
  "https://news.xbox.com/en-us/2026/12/22/cast-n-chill-is-a-fishing-game-in-no-hurry/",
  "xbox"
 ],
 [
  1797958800,
  "Simple Tools, Impossible Creations",
  "https://news.xbox.com/en-us/2026/12/22/simple-tools-impossible-creations/",
  "xbox"
 ],
 [
  1797955212,
  "10 PlayStation PS Plus Classics added in 2026 worth revisiting",
  "https://blog.playstation.com/2026/12/22/10-playstation-ps-plus-classics-added-in-2026-worth-revisiting/",
  "ps"
 ],
 [
  1797876300,
  "2026 XBOX Console Experience Wrap Up | Official XBOX Podcast",
  "https://news.xbox.com/en-us/2026/12/21/2026-xbox-console-experience-wrap-up-official-xbox-podcast/",
  "xbox"
 ],
 [
  1797872440,
  "Tagah Joins Avatar Legends: The Fighting Game on PS5",
  "https://blog.playstation.com/2026/12/21/tagah-joins-avatar-legends-the-fighting-game-on-ps5/",
  "ps"
 ],
 [
  1797865228,
  "S.T.A.L.K.E.R. 2 mods arrive on PS5, ready to install today",
  "https://blog.playstation.com/2026/12/21/s-t-a-l-k-e-r-2-mods-arrive-on-ps5-ready-to-install-today/",
  "ps"
 ],
 [
  1797861600,
  "Four Generations of XBOX, One Game Pass Subscription, and Countless Ways to Play This Holiday",
  "https://news.xbox.com/en-us/2026/12/21/four-generations-xbox-game-pass-holiday/",
  "xbox"
 ],
 [
  1797858013,
  "PlayStation Store’s Holiday Sale promotion starts December 21",
  "https://blog.playstation.com/2026/12/21/playstation-stores-holiday-sale-promotion-starts-december-21/",
  "ps"
 ],
 [
  1797858000,
  "Gear Up For The Holidays With XBOX Accessories",
  "https://news.xbox.com/en-us/2026/12/21/designed-for-xbox-holiday-gift-guide-2026/",
  "xbox"
 ],
 [
  1797644520,
  "Expanding the Worlds of Halo and Warcraft with Skydance",
  "https://news.xbox.com/en-us/2026/12/18/expanding-the-worlds-of-halo-and-warcraft-with-skydance/",
  "xbox"
 ],
 [
  1797634800,
  "Dumpster Gang on PC: “Trash Talking” With Creators of the Viral Raccoon Game",
  "https://news.xbox.com/en-us/2026/12/18/dumpster-gang-on-pc/",
  "xbox"
 ],
 [
  1797625800,
  "Take on the Horde in Arcade Slay-Em-Up Outbreak Vengeance, Available Now",
  "https://news.xbox.com/en-us/2026/12/18/take-on-the-horde-in-arcade-slay-em-up-outbreak-vengeance/",
  "xbox"
 ],
 [
  1797624000,
  "CarX Street Beyond the Limits Arrives with Elite Tournaments",
  "https://news.xbox.com/en-us/2026/12/18/carx-street-beyond-the-limits-arrives-with-elite-tournaments/",
  "xbox"
 ],
 [
  1797622341,
  "Official PlayStation Podcast Episode 555: GOTY and Holiday Cheer",
  "https://blog.playstation.com/2026/12/18/official-playstation-podcast-episode-555-goty-and-holiday-cheer/",
  "ps"
 ],
 [
  1797616835,
  "Share of the Week: Grand Theft Auto VI – Jason and Lucia",
  "https://blog.playstation.com/2026/12/18/share-of-the-week-grand-theft-auto-vi-jason-and-lucia/",
  "ps"
 ],
 [
  1797613200,
  "3.5 Ounces of Fun: The Making of the XBOX Nano Controller",
  "https://news.xbox.com/en-us/2026/12/18/xbox-nano-controller-making-of/",
  "xbox"
 ],
 [
  1797606066,
  "Fate/Extra Record demo launches on PS5 today",
  "https://blog.playstation.com/2026/12/18/fate-extra-record-demo-launches-on-ps5-today/",
  "ps"
 ],
 [
  1797602500,
  "Final Fantasy X: 25th Anniversary Interview",
  "https://blog.playstation.com/2026/12/18/final-fantasy-x-25th-anniversary-interview/",
  "ps"
 ],
 [
  1797598909,
  "PS Blog Game of the Year 2026: The Winners",
  "https://blog.playstation.com/2026/12/18/ps-blog-game-of-the-year-2026-the-winners/",
  "ps"
 ]
]
};
