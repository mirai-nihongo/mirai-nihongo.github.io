// MIRAI service worker: versiyali fayllar keshdan (tez ochiladi), sahifa esa avval tarmoqdan (yangilanish darrov ko'rinadi).
// Kesh yangilanishda o'chirilmaydi: har faylning versiyasi o'z mazmunidan (tools/version.py), eskisi yangisi kelganda almashadi.
const CACHE = "mirai-3", KEEP = /gstatic\.com\/|\/img\/|\/audio\/kana\//;
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil((async () => {
  const c = await caches.open(CACHE);
  for (const k of await caches.keys()) if (k !== CACHE) {      // eski keshdan rasm, shrift va Firebase ko'chiriladi
    try { const o = await caches.open(k); for (const r of await o.keys()) if (KEEP.test(r.url)) { const x = await o.match(r); if (x) await c.put(r, x); } } catch (er) {}
    await caches.delete(k);
  }
  await self.clients.claim();
})()));
// v/app.<hash>.js: yangisi kelganda o'sha faylning eski versiyalari keshdan o'chadi
const base = p => (p.match(/^\/v\/([\w-]+)\.\w+\.(?:js|css)$/) || [])[1];
const put = (req, res) => { if (res.ok && res.status === 200) { const c = res.clone(); caches.open(CACHE).then(async x => {
  await x.put(req, c); const u = new URL(req.url || req, location.href), b = u.origin === location.origin && base(u.pathname);
  if (b) for (const o of await x.keys()) if (o.url !== u.href && base(new URL(o.url).pathname) === b) await x.delete(o);
}).catch(() => {}); } return res; };
const home = () => caches.match("/").then(x => x || Response.error());
self.addEventListener("fetch", e => {
  const r = e.request; if (r.method !== "GET" || r.headers.has("range")) return;
  const u = new URL(r.url), own = u.origin === location.origin;
  if (own && (u.pathname.endsWith(".apk") || u.pathname.startsWith("/.well-known/"))) return;
  if (own && r.mode === "navigate") {      // tarmoq 5 soniyada javob bermasa saqlangan sahifa ochiladi
    const net = fetch(r).then(x => u.pathname === "/" ? put("/", x) : x);
    return e.respondWith(u.pathname !== "/" ? net.catch(home) : Promise.race([net, new Promise((_, no) => setTimeout(no, 5000))]).catch(() => caches.match("/").then(x => x || net)).catch(home));
  }
  const fixed = own ? !!base(u.pathname) || /^\/(img|audio\/kana)\//.test(u.pathname)
    : u.host === "fonts.gstatic.com" || (u.host === "www.gstatic.com" && u.pathname.startsWith("/firebasejs/"));
  // Kesh yoki tarmoq javobsiz osilib qolsa, qayta so'raladi
  const net = () => fetch(r).then(y => put(r, y)), late = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(no, ms, new Error("late")))]);
  if (fixed) e.respondWith(late(caches.match(r), 2000).catch(() => null).then(x => x || late(net(), 7000).catch(() => net())));
});
