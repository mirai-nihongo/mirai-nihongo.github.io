// Bo'lim ilovadek ochiladi: kartochka butun ekranga kattalashadi, orqaga qaytganda o'z joyiga kichrayadi.
// Faqat transform/opacity: sahifa yuklanib, protsessor band bo'lsa ham harakat silliq qoladi.
const CALM = matchMedia("(prefers-reduced-motion:reduce)"), HOME = h => h === "" || h === "#" ? "#/" : h;
let Z = null, last = null;
const wait = ms => new Promise(r => setTimeout(r, ms));
const bez = (x1, y1, x2, y2) => x => { let a = 0, b = 1, u = x; const f = (p, q) => 3 * (1 - u) * (1 - u) * u * p + 3 * (1 - u) * u * u * q + u * u * u;
  for (let i = 0; i < 18; i++) { u = (a + b) / 2; if (f(x1, x2) < x) a = u; else b = u; } return f(y1, y2); };
const IN = bez(.3, .5, .1, 1), OUT = bez(.42, 0, .12, 1);      // ochilish; yopilish (yumshoq boshlanib, yumshoq to'xtaydi)
// Parda ichida kartochkaning AYNAN nusxasi turadi: yopilish oxirida asl kartochka bilan ustma-ust tushadi, almashgani bilinmaydi
function layer(a, r) {
  const z = document.createElement("div"), k = a.querySelector(".hc-k,.jp"), n = a.querySelector(".hc-t,b"), c = a.cloneNode(true), g = document.createElement("div");
  z.className = "zo"; z.setAttribute("aria-hidden", "true");
  z.innerHTML = `<div class="zo-in"><div class="zo-p"></div><div class="zo-q acard"></div><div class="zo-t"><b lang="ja"></b><span></span></div></div>`;
  z.querySelector(".zo-q").style.cssText = a.getAttribute("style") || ""; z.querySelector(".zo-q").style.visibility = "";
  z.querySelector("b").textContent = k ? k.textContent : "";
  if (n) { const t = n.cloneNode(true); t.querySelectorAll(".jp,svg,button").forEach(x => x.remove()); z.querySelector(".zo-t span").textContent = t.textContent.trim(); }
  // Joylashuvga bog'liq qoidalar (masalan, :last-child) nusxada boshqacha ishlaydi: foto o'lchami asl kartochkadan olinadi
  const im = a.querySelector("img.art"), im2 = c.querySelector("img.art"); if (im && im2) { const q = getComputedStyle(im); im2.style.width = q.width; im2.style.height = q.height; im2.style.right = q.right; }
  c.style.visibility = ""; c.removeAttribute("href"); c.querySelectorAll("img").forEach(x => { x.loading = "eager"; x.decoding = "sync"; });
  g.className = (a.parentElement.className || "") + " zo-c"; g.style.cssText = `left:${(innerWidth - r.width) / 2}px;top:${(innerHeight - r.height) / 2}px;width:${r.width}px;height:${r.height}px`;
  g.append(c); z.firstChild.append(g); document.body.append(z); return z;
}
// Kartochka ekran o'lchamigacha ochiladi (yoki teskarisi). Ichidagilar cho'zilmaydi: teskari masshtab oladi
function play(z, a, r, back, ms) {
  const W = innerWidth, H = innerHeight, P = back ? 0 : 26, out = [], inn = [], rad = [], cl = [], N = 30, R0 = parseFloat(getComputedStyle(a).borderRadius) || 16, ez = back ? OUT : IN;
  for (let i = 0; i <= N; i++) {
    const p = ez(i / N), e = back ? 1 - p : p, L = (x, y) => x + (y - x) * e;
    const eh = back ? Math.pow(e, 1.7) : e, M = (a, b) => a + (b - a) * eh;      // yopilishda balandlik tezroq yig'iladi: panel tezda kartochka shakliga keladi
    const w = L(r.width, W + 2 * P), h = back ? Math.max(M(r.height, H + 2 * P), w * r.height / r.width) : M(r.height, H + 2 * P), x = L(r.left, -P), y = back ? r.top + (h - r.height) / (H + 2 * P - r.height) * (-P - r.top) : M(r.top, -P), q = L(R0, 40); cl.push({ transform: `scale(${w / r.width})` });
    out.push({ transform: `translate(${x}px,${y}px) scale(${w / W},${h / H})` });
    inn.push({ transform: `translate(${(w - W) / 2 * W / w}px,${(h - H) / 2 * H / h}px) scale(${W / w},${H / h})` });
    rad.push({ borderRadius: `${q * W / w}px / ${q * H / h}px` });
  }
  const o = { duration: ms, fill: "both" }, A = (el, k, d, dl, e) => el.animate(k, { duration: ms * d, delay: ms * dl, fill: "both", easing: e || "ease-in-out" }), q = s => z.querySelector(s);
  const v0 = { opacity: 0 }, v1 = { opacity: 1 }, an = [z.animate(out, o), z.firstChild.animate(inn, o), z.animate(rad, o)];
  if (back) an.push(z.querySelector(".zo-c").animate(cl, o), A(q(".zo-q"), [v0, v1], .3, .1), A(q(".zo-t"), [v1, v0], .26, 0), A(q(".zo-c"), [v0, v1], .34, .14), A(q(".zo-p"), [v1, v0], .2, .55));
  else an.push(A(q(".zo-c"), [v1, v0], .4, 0), A(q(".zo-q"), [v1, v0], .5, .05), A(q(".zo-p"), [v0, v1], .12, 0), A(q(".zo-t"), [{ opacity: 0, transform: "scale(.86)" }, { opacity: 1, transform: "none" }], .6, .28, "cubic-bezier(.2,.8,.3,1)"));
  return an;
}
// iPhone'dagidek: bo'lim ochilayotganda qolgan ekran biroz orqaga ketib xiralashadi, yopilganda oldinga qaytadi
function recede(back, ms) {
  const o = { duration: ms, fill: "both", easing: back ? "cubic-bezier(.42,0,.12,1)" : "cubic-bezier(.3,.5,.1,1)" }, W = innerWidth, H = innerHeight;
  const els = [...document.querySelectorAll(".top,#app,.foot,#tabbar")].filter(x => x.offsetWidth), was = els.map(x => x.getBoundingClientRect());
  const an = els.map((x, i) => { x.style.transformOrigin = `${W / 2 - was[i].left}px ${H / 2 - was[i].top}px`; const f = [{ transform: "none" }, { transform: "scale(.9)" }]; return x.animate(back ? f.reverse() : f, o); });
  const d = document.createElement("div"); d.className = "zo-bd"; document.body.append(d);
  const g = [{ opacity: 0 }, { opacity: 1 }]; an.push(d.animate(back ? g.reverse() : g, o));
  let gone = false; const end = () => { if (gone) return; gone = true; an.forEach(x => x.cancel()); els.forEach(x => { x.style.transformOrigin = ""; }); d.remove(); };
  return { an, end };
}
const fade = (z, ms) => { z.style.pointerEvents = "none"; z.animate([{ opacity: 1 }, { opacity: 0 }], { duration: ms, fill: "both" }).onfinish = () => z.remove(); setTimeout(() => z.remove(), ms + 300); };
function open(a, r) {
  if (Z) Z.end();
  const z = layer(a, r), an = play(z, a, r, false, 460)[0], front = recede(false, 460).end, me = { an, gone: false }; Z = me; a.style.visibility = "hidden";
  me.end = () => { if (me.gone) return; me.gone = true; if (Z === me) Z = null; front(); a.style.visibility = ""; fade(z, 220); };
  setTimeout(me.end, 1100);                       // sahifa kechiksa parda ochiladi, ostida yuklanish belgisi turadi
}
// page() har chizilganda chaqiradi: ochilish tugasa parda ko'tariladi; oldingi sahifaga qaytilsa kartochka o'z joyiga kichrayadi
export function zoomPage() {
  if (Z) { Promise.race([Z.an.finished, wait(560)]).then(Z.end, Z.end); return true; }
  if (!last || HOME(location.hash) !== last.from) return false;
  const l = last; last = null; scrollTo(0, l.y);
  // Barmoq bilan surib qaytilganda telefon o'zi animatsiya qiladi: ustiga ikkinchisini qo'shmaymiz
  if (ua || (IOS && Date.now() - tapped > 1500)) return true;
  const a = [...document.querySelectorAll("a.acard")].find(x => x.getAttribute("href") === l.href); if (!a || CALM.matches) return false;
  const r = a.getBoundingClientRect(); if (r.bottom < 40 || r.top > innerHeight - 40) return false;
  const MS = 480, z = layer(a, r), an = play(z, a, r, true, MS), front = recede(true, MS); an.push(...front.an);
  a.style.visibility = "hidden"; z.style.pointerEvents = "none";
  // Bosh sahifa parda ostida chizilib bo'lguncha kutamiz: birinchi kadrlar tushib qolmaydi
  an.forEach(x => x.pause()); let on = false; const go = () => { if (on) return; on = true; an.forEach(x => x.play()); };
  requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(go))); setTimeout(go, 160);
  let done = false; const off = () => { if (done) return; done = true; a.style.visibility = ""; front.end(); requestAnimationFrame(() => requestAnimationFrame(() => z.remove())); };
  an[0].finished.then(off, off); setTimeout(off, MS + 400); return true;
}
const IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
let tapped = 0, ua = false, hold = null;
addEventListener("popstate", e => { ua = !!e.hasUAVisualTransition; });
// Manzil almashdi, lekin yangi sahifa kartochka ekranni yopguncha kutib turadi (app.js shu va'dadan keyin chizadi)
export const zoomHold = () => { const h = hold; hold = null; return h; };
addEventListener("click", e => {
  if (e.target.closest && e.target.closest("a[href],#bk")) { tapped = Date.now(); ua = false; }
  const a = e.target.closest && e.target.closest("a.acard");
  if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || CALM.matches || e.target.closest("button")) return;
  const h = a.getAttribute("href"); if (!h || h[0] !== "#" || h === location.hash) return;
  e.preventDefault();
  const r = a.getBoundingClientRect(); last = { from: HOME(location.hash), href: h, y: scrollY };
  // iPhone manzil almashganda ekranni suratga oladi va orqaga surilganda o'shani ko'rsatadi.
  // Shuning uchun avval manzil almashadi (surat toza sahifadan olinadi), parda esa bir necha kadr keyin chiqadi
  hold = new Promise(ok => setTimeout(() => { open(a, r); setTimeout(ok, 170); }, 60));
  location.hash = h.slice(1);
});
