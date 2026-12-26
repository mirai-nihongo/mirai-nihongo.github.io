// Bo'lim ilovadek ochiladi: kartochka butun ekranga kattalashadi, orqaga qaytganda o'z joyiga kichrayadi.
// Faqat transform/opacity: sahifa yuklanib, protsessor band bo'lsa ham harakat silliq qoladi.
const CALM = matchMedia("(prefers-reduced-motion:reduce)"), HOME = h => h === "" || h === "#" ? "#/" : h;
let Z = null, last = null;
const ease = x => 1 - Math.pow(1 - x, 3.6), wait = ms => new Promise(r => setTimeout(r, ms));
function layer(a) {
  const z = document.createElement("div"), k = a.querySelector(".hc-k,.jp"), n = a.querySelector(".hc-t,b"), im = a.querySelector("img.art");
  z.className = "zo"; z.setAttribute("aria-hidden", "true"); z.style.cssText = a.getAttribute("style") || "";
  z.innerHTML = `<div class="zo-in">${im ? `<img src="${im.getAttribute("src")}" alt="">` : ""}<div class="zo-s"></div><div class="zo-t"><b lang="ja"></b><span></span></div><div class="zo-p"></div></div>`;
  z.querySelector("b").textContent = k ? k.textContent : "";
  if (n) { const c = n.cloneNode(true); c.querySelectorAll(".jp,svg,button").forEach(x => x.remove()); z.querySelector("span").textContent = c.textContent.trim(); }
  document.body.append(z); return z;
}
// Kartochka o'lchamidan ekran o'lchamigacha kadrlar; ichidagi rasm cho'zilib ketmasligi uchun teskari masshtab oladi
function play(z, r, back, ms) {
  const W = innerWidth, H = innerHeight, P = 26, out = [], inn = [], N = 24;
  for (let i = 0; i <= N; i++) {
    const p = ease(i / N), e = back ? 1 - p : p, L = (a, b) => a + (b - a) * e;
    const w = L(r.width, W + 2 * P), h = L(r.height, H + 2 * P), x = L(r.left, -P), y = L(r.top, -P), s = Math.max(w / W, h / H);
    out.push({ transform: `translate(${x}px,${y}px) scale(${w / W},${h / H})` });
    inn.push({ transform: `translate(${(w - W * s) / 2 * W / w}px,${(h - H * s) / 2 * H / h}px) scale(${s * W / w},${s * H / h})` });
  }
  const o = { duration: ms, fill: "both" };
  z.firstChild.animate(inn, o); return z.animate(out, o);
}
const fade = (z, ms) => { z.style.pointerEvents = "none"; z.animate([{ opacity: 1 }, { opacity: 0 }], { duration: ms, fill: "both" }).onfinish = () => z.remove(); setTimeout(() => z.remove(), ms + 300); };
function open(a) {
  if (Z) Z.end();
  const z = layer(a), an = play(z, a.getBoundingClientRect(), false, 400), me = { an, gone: false };
  last = { from: HOME(location.hash), href: a.getAttribute("href"), y: scrollY }; Z = me;
  z.querySelector(".zo-t").animate([{ opacity: 0, transform: "scale(.7)" }, { opacity: 1, transform: "none" }], { duration: 300, delay: 60, fill: "both", easing: "cubic-bezier(.2,1.2,.4,1)" });
  me.end = () => { if (me.gone) return; me.gone = true; if (Z === me) Z = null; fade(z, 200); };
  setTimeout(me.end, 1100);                       // sahifa kechiksa parda ochiladi, ostida yuklanish belgisi turadi
}
// page() har chizilganda chaqiradi: ochilish tugasa parda ko'tariladi; oldingi sahifaga qaytilsa kartochka o'z joyiga kichrayadi
export function zoomPage() {
  if (Z) { Promise.race([Z.an.finished, wait(450)]).then(Z.end, Z.end); return true; }
  if (!last || HOME(location.hash) !== last.from) return false;
  const l = last; last = null; scrollTo(0, l.y);
  const a = [...document.querySelectorAll("a.acard")].find(x => x.getAttribute("href") === l.href); if (!a || CALM.matches) return false;
  const r = a.getBoundingClientRect(); if (r.bottom < 40 || r.top > innerHeight - 40) return false;
  const z = layer(a), an = play(z, r, true, 360), off = () => fade(z, 130); z.style.pointerEvents = "none";
  z.querySelector(".zo-p").animate([{ opacity: 1 }, { opacity: 0, offset: .5 }, { opacity: 0 }], { duration: 360, fill: "both" });
  z.querySelector(".zo-t").animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: "both" });
  Promise.race([an.finished, wait(420)]).then(off, off); return true;
}
addEventListener("click", e => {
  const a = e.target.closest && e.target.closest("a.acard");
  if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || CALM.matches || e.target.closest("button")) return;
  const h = a.getAttribute("href"); if (!h || h[0] !== "#" || h === location.hash) return;
  e.preventDefault(); open(a);
  // Yangi sahifa kartochka ekranni deyarli yopgandan keyin chiziladi (umumiy vaqtga qo'shilmaydi: parda baribir 400 ms turadi)
  setTimeout(() => { location.hash = h.slice(1); }, 140);
});
