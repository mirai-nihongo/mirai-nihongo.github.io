// Bo'lim ilovadek ochiladi: kartochka butun ekranga kattalashadi, orqaga qaytganda o'z joyiga kichrayadi.
// Faqat transform/opacity: sahifa yuklanib, protsessor band bo'lsa ham harakat silliq qoladi.
const CALM = matchMedia("(prefers-reduced-motion:reduce)"), HOME = h => h === "" || h === "#" ? "#/" : h;
let Z = null, last = null;
const ease = x => 1 - Math.pow(1 - x, 3.6), wait = ms => new Promise(r => setTimeout(r, ms));
function layer(a) {
  const z = document.createElement("div"), k = a.querySelector(".hc-k,.jp"), n = a.querySelector(".hc-t,b"), im = a.querySelector("img.art");
  z.className = "zo"; z.setAttribute("aria-hidden", "true"); z.style.cssText = a.getAttribute("style") || "";
  z.innerHTML = `<div class="zo-in"><div class="zo-t"><b lang="ja"></b><span></span></div>${im ? `<img src="${im.getAttribute("src")}" alt="">` : ""}</div>`;
  z.querySelector("b").textContent = k ? k.textContent : "";
  if (n) { const c = n.cloneNode(true); c.querySelectorAll(".jp,svg,button").forEach(x => x.remove()); z.querySelector("span").textContent = c.textContent.trim(); }
  document.body.append(z); return z;
}
// Kartochka ekran o'lchamigacha ochiladi. Foto kattalashmaydi: kartochka o'lchamida turib asta yo'qoladi, o'rnida bo'lim nomi qoladi
function play(z, r, back, ms) {
  const W = innerWidth, H = innerHeight, P = 26, out = [], inn = [], N = 24, im = z.querySelector("img");
  for (let i = 0; i <= N; i++) {
    const p = ease(i / N), e = back ? 1 - p : p, L = (a, b) => a + (b - a) * e;
    const w = L(r.width, W + 2 * P), h = L(r.height, H + 2 * P), x = L(r.left, -P), y = L(r.top, -P);
    out.push({ transform: `translate(${x}px,${y}px) scale(${w / W},${h / H})` });
    inn.push({ transform: `translate(${(w - W) / 2 * W / w}px,${(h - H) / 2 * H / h}px) scale(${W / w},${H / h})` });
  }
  const o = { duration: ms, fill: "both" }, dir = back ? "reverse" : "normal";
  if (im) { im.style.cssText = `left:${(W - r.width) / 2}px;top:${(H - r.height) / 2}px;width:${r.width}px;height:${r.height}px`;
    im.animate([{ opacity: 1 }, { opacity: 0 }], { duration: ms * .75, delay: back ? ms * .25 : 0, fill: "both", easing: "ease-in-out", direction: dir }); }
  z.querySelector(".zo-t").animate([{ opacity: 0, transform: "scale(.86)" }, { opacity: 1, transform: "none" }], { duration: back ? ms * .5 : ms * .7, delay: back ? 0 : ms * .2, fill: "both", easing: "cubic-bezier(.2,.8,.3,1)", direction: dir });
  z.firstChild.animate(inn, o); return z.animate(out, o);
}
// iPhone'dagidek: bo'lim ochilayotganda qolgan ekran biroz orqaga ketib xiralashadi, yopilganda oldinga qaytadi
function recede(back, ms) {
  const o = { duration: ms, fill: "both", easing: back ? "cubic-bezier(.3,.7,.3,1)" : "cubic-bezier(.25,.8,.3,1)" }, W = innerWidth, H = innerHeight;
  const els = [...document.querySelectorAll(".top,#app,.foot,#tabbar")].filter(x => x.offsetWidth), was = els.map(x => x.getBoundingClientRect());
  const an = els.map((x, i) => { x.style.transformOrigin = `${W / 2 - was[i].left}px ${H / 2 - was[i].top}px`; const f = [{ transform: "none" }, { transform: "scale(.9)" }]; return x.animate(back ? f.reverse() : f, o); });
  const d = document.createElement("div"); d.className = "zo-bd"; document.body.append(d);
  const g = [{ opacity: 0 }, { opacity: 1 }]; d.animate(back ? g.reverse() : g, o);
  let gone = false; return () => { if (gone) return; gone = true; an.forEach(x => x.cancel()); els.forEach(x => { x.style.transformOrigin = ""; }); d.remove(); };
}
const fade = (z, ms) => { z.style.pointerEvents = "none"; z.animate([{ opacity: 1 }, { opacity: 0 }], { duration: ms, fill: "both" }).onfinish = () => z.remove(); setTimeout(() => z.remove(), ms + 300); };
function open(a, r) {
  if (Z) Z.end();
  const z = layer(a), an = play(z, r, false, 460), front = recede(false, 460), me = { an, gone: false }; Z = me; a.style.visibility = "hidden";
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
  const z = layer(a), an = play(z, r, true, 400), front = recede(true, 400), off = () => { front(); a.style.visibility = ""; fade(z, 130); }; a.style.visibility = "hidden"; z.style.pointerEvents = "none";
  Promise.race([an.finished, wait(460)]).then(off, off); return true;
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
