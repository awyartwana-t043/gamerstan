/* ماڵپەڕەکە بێ ئینتەرنێتیش دەکرێتەوە (دوا وەشانی دابەزیو)، و وێنەکان جاری دووەم یەکسەر دێن.
   پەڕە و کۆد: هەمیشە لە ئینتەرنێتەوە، تەنها ئەگەر هێڵ نەبوو لە بیرگەوە. وێنە: لە بیرگەوە و لە پشتەوە نوێ دەبێتەوە. */
const PAGES = "pages-1", PICTURES = "pictures-1", MOST = 500;
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil((async () => {
  for (const key of await caches.keys()) if (![PAGES, PICTURES].includes(key)) await caches.delete(key);
  await self.clients.claim();
})()));
const keep = async (box, request, answer) => {
  if (!answer.ok || answer.type !== "basic") return;
  const cache = await caches.open(box); await cache.put(request, answer);
  if (box === PICTURES) { const all = await cache.keys(); for (const old of all.slice(0, Math.max(0, all.length - MOST))) await cache.delete(old); }
};
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  if (url.pathname.includes("/img/")) return e.respondWith((async () => {
    const old = await caches.match(e.request), get = fetch(e.request).then(a => { e.waitUntil(keep(PICTURES, e.request, a.clone()).catch(() => {})); return a; });
    if (old) { e.waitUntil(get.catch(() => {})); return old; }
    return get;
  })());
  e.respondWith(fetch(e.request).then(a => { e.waitUntil(keep(PAGES, e.request, a.clone()).catch(() => {})); return a; })
    .catch(async err => { const old = await caches.match(e.request, { ignoreSearch: true }); if (old) return old; throw err; }));
});
