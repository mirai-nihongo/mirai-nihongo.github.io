// MIRAI service worker: versiyali fayllar keshdan (tez ochiladi), sahifa esa avval tarmoqdan (yangilanish darrov ko'rinadi).
// Kesh yangilanishda o'chirilmaydi: har faylning versiyasi o'z mazmunidan (tools/version.py), eskisi yangisi kelganda almashadi.
const CACHE = "mirai-2", KEEP = /gstatic\.com\/|\/img\/|\/audio\/kana\//;
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil((async () => {
  const c = await caches.open(CACHE);
  for (const k of await caches.keys()) if (k !== CACHE) {      // eski keshdan rasm, shrift va Firebase ko'chiriladi
    try { const o = await caches.open(k); for (const r of await o.keys()) if (KEEP.test(r.url)) { const x = await o.match(r); if (x) await c.put(r, x); } } catch (er) {}
    await caches.delete(k);
  }
  await self.clients.claim();
})()));
const put = (req, res) => { if (res.ok && res.status === 200) { const c = res.clone(); caches.open(CACHE).then(async x => {
  await x.put(req, c); const u = new URL(req.url || req, location.href);
  if (u.origin === location.origin && /[?&]v=/.test(u.search)) for (const o of await x.keys(req, { ignoreSearch: true })) if (o.url !== u.href) await x.delete(o);
}).catch(() => {}); } return res; };
self.addEventListener("fetch", e => {
  const r = e.request; if (r.method !== "GET" || r.headers.has("range")) return;
  const u = new URL(r.url), own = u.origin === location.origin;
  if (own && (u.pathname.endsWith(".apk") || u.pathname.startsWith("/.well-known/"))) return;
  if (own && r.mode === "navigate") return e.respondWith(fetch(r).then(x => u.pathname === "/" ? put("/", x) : x).catch(() => caches.match("/").then(x => x || Response.error())));
  const fixed = own ? (/[?&]v=\w+/.test(u.search) && !u.pathname.startsWith("/video/")) || /^\/(img|audio\/kana)\//.test(u.pathname)
    : u.host === "fonts.gstatic.com" || (u.host === "www.gstatic.com" && u.pathname.startsWith("/firebasejs/"));
  if (fixed) e.respondWith(caches.match(r).then(x => x || fetch(r).then(y => put(r, y))));
});
