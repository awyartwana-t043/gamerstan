/* ڕەنگەکانی ماڵپەڕەکە. یەکەمیان سەرەکییە. بەکارهێنەر دەتوانێت یەکێکی تر هەڵبژێرێت و لەسەر ئامێرەکەی پاشەکەوت دەکرێت.
   [ناو لە style.css، ناوەکەی بە چوار زمان، ڕەنگەکان بۆ پیشاندان: پشتەوە، بەش، ڕەنگی تایبەت]                        */
const LOOKS = [
  ["main",  ["ڕەش و سوور (سەرەکی)", "ڕەش و سۆر (سەرەکی)", "أسود وأحمر (الأساسي)", "Black and red (main)"], ["#121212", "#3a3a3a", "#e23b32"]],
  ["blue",  ["شینی تۆخ و شین", "شینێ تاری و شین", "كحلي وأزرق", "Navy and blue"],        ["#0d1524", "#32415f", "#2b6fe0"]],
  ["green", ["ڕەش و سەوز", "ڕەش و کەسک", "أسود وأخضر", "Black and green"],             ["#0f1412", "#35433b", "#17834a"]],
  ["gold",  ["ڕەش و زێڕین", "ڕەش و زێڕین", "أسود وذهبي", "Black and gold"],             ["#14120e", "#423a2b", "#d9a52b"]],
  ["light", ["سپی و سوور", "سپی و سۆر", "أبيض وأحمر", "White and red"],                  ["#f6f5f2", "#cbc8c1", "#c92a22"]],
];
let LOOK = "main";
const wear = key => {
  LOOK = LOOKS.some(l => l[0] === key) ? key : "main";
  document.documentElement.dataset.look = LOOK;
  document.querySelector("meta[name=theme-color]").content = LOOKS.find(l => l[0] === LOOK)[2][0];
};
try { wear(localStorage.getItem("look")); } catch { wear("main"); }
