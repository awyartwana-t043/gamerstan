/* ڕەنگەکانی ماڵپەڕەکە. یەکەمیان سەرەکییە. بەکارهێنەر دەتوانێت یەکێکی تر هەڵبژێرێت و لەسەر ئامێرەکەی پاشەکەوت دەکرێت.
   [ناو لە style.css، ناوەکەی بە چوار زمان، ڕەنگەکان بۆ پیشاندان: پشتەوە، بەش، ڕەنگی تایبەت]                        */
const LOOKS = [
  ["main",  ["ڕەش و سوور (سەرەکی)", "ڕەش و سۆر (سەرەکی)", "أسود وأحمر (الأساسي)", "Black and red (main)"], ["#121212", "#3a3a3a", "#e23b32"]],
  ["blue",  ["شینی تۆخ و شین", "شینێ تاری و شین", "كحلي وأزرق", "Navy and blue"],        ["#0d1524", "#32415f", "#2b6fe0"]],
  ["green", ["ڕەش و سەوز", "ڕەش و کەسک", "أسود وأخضر", "Black and green"],             ["#0f1412", "#35433b", "#17834a"]],
  ["gold",  ["ڕەش و زێڕین", "ڕەش و زێڕین", "أسود وذهبي", "Black and gold"],             ["#14120e", "#423a2b", "#d9a52b"]],
  ["light", ["سپی و سوور", "سپی و سۆر", "أبيض وأحمر", "White and red"],                  ["#f6f5f2", "#cbc8c1", "#c92a22"]],
];
let LOOK = "main", NIGHT = "main";   // NIGHT: دوا ڕەنگی تۆخ، بۆ ئەوەی دوگمەی ڕۆژ و شەو بگەڕێتەوە سەری
const wear = key => {
  LOOK = LOOKS.some(l => l[0] === key) ? key : "main";
  if (LOOK !== "light") NIGHT = LOOK;
  document.documentElement.dataset.look = LOOK;
  document.querySelector("meta[name=theme-color]").content = LOOKS.find(l => l[0] === LOOK)[2][0];
};
try { wear(localStorage.getItem("night")); wear(localStorage.getItem("look")); } catch { wear("main"); }

/* ئەو فایلانەی خۆیان نوێ دەبنەوە: ئەگەر یەکێکیان نەهات یان تێکچوو، ماڵپەڕەکە بەبێ ئەو کار دەکات (ناوەڕۆکی ڕاستەقینە شوێنی ئەمانە دەگرێتەوە) */
const NONE = { LIVE: { at: "", now: {}, old: {}, sold: "", price: {} }, UPDATES: { at: "", list: {}, epic: [], wire: [] }, VIEWS: { at: "", list: {} }, PATCHES: {}, SHOTS: {}, LOGOS: {} };
for (const name in NONE) window[name] = NONE[name];

/* ئەگەر هێڵەکە پچڕا و فایلێک نەهات، سەردانیکەر بە پەڕەی بەتاڵ نامێنێتەوە */
addEventListener("load", () => {
  const wait = document.querySelector("#page .wait");
  if (wait) wait.outerHTML = `<section class="paper"><p class="lead">هێڵی ئینتەرنێت لاوازە و پەڕەکە تەواو نەهات.</p><p class="lead">انقطع الاتصال ولم تكتمل الصفحة.</p><p class="lead" lang="en" dir="ltr">The connection dropped before the page was ready.</p><a class="button" href="./">دووبارە هەوڵ بدەرەوە · أعد المحاولة · <bdi>Try again</bdi></a></section>`;
});
