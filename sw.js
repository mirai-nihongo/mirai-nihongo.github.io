// MIRAI service worker: versiyali fayllar keshdan (tez ochiladi), sahifa esa avval tarmoqdan (yangilanish darrov ko'rinadi).
const CACHE = "mirai-?v=61";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
const put = (req, res) => { if (res.ok && res.status === 200) { const c = res.clone(); caches.open(CACHE).then(x => x.put(req, c)).catch(() => {}); } return res; };
self.addEventListener("fetch", e => {
  const r = e.request; if (r.method !== "GET" || r.headers.has("range")) return;
  const u = new URL(r.url), own = u.origin === location.origin;
  if (own && (u.pathname.endsWith(".apk") || u.pathname.startsWith("/.well-known/"))) return;
  if (own && r.mode === "navigate") return e.respondWith(fetch(r).then(x => u.pathname === "/" ? put("/", x) : x).catch(() => caches.match("/").then(x => x || Response.error())));
  const fixed = own ? (/[?&]v=\d+/.test(u.search) && !u.pathname.startsWith("/video/")) || /^\/(img|audio\/kana)\//.test(u.pathname)
    : u.host === "fonts.gstatic.com" || (u.host === "www.gstatic.com" && u.pathname.startsWith("/firebasejs/"));
  if (fixed) e.respondWith(caches.match(r).then(x => x || fetch(r).then(y => put(r, y))));
});
