// Harakatlar (animatsiya) — faqat transform/opacity, shuning uchun kuchsiz telefonda ham silliq.
// Sekin qurilma aniqlansa <html class="lite"> qo'yiladi: qor va bezak harakatlari to'xtaydi, sayt o'zi to'liq ishlaydi.
const root = document.documentElement;
const RM = (() => { try { return matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; } })();
export const lite = () => root.classList.contains("lite");
const EASE = "cubic-bezier(.2,.8,.2,1)";
const can = el => el && el.animate && !RM;

const LK = "liteUntil", DAY = 864e5;
function setLite(save) {
  root.classList.add("lite");
  if (save) try { localStorage.setItem(LK, Date.now() + 14 * DAY); } catch (e) {}
}
// 1) qurilma ma'lumoti bo'yicha darrov, 2) keyin haqiqiy kadr tezligini o'lchab
export function initLite() {
  try {
    const c = navigator.connection;
    if (+localStorage.getItem(LK) > Date.now() || navigator.deviceMemory <= 2 || navigator.hardwareConcurrency <= 2 || (c && c.saveData)) return setLite(false);
  } catch (e) {}
  setTimeout(() => {
    if (document.hidden || RM) return;
    const d = []; let last = 0;
    const f = ts => {
      if (last) d.push(ts - last); last = ts;
      if (d.length < 80) return requestAnimationFrame(f);
      d.sort((a, b) => a - b);
      if (!document.hidden && d[40] > 24) setLite(true);   // o'rtacha kadr 40 fps dan sekin
    };
    requestAnimationFrame(f);
  }, 5000);
}

// Yangi sahifa ochilganda
export function enter(el) { if (can(el) && !lite()) el.animate([{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }], { duration: 200, easing: EASE }); }
// Yonga surilib kirish: keyingi savol, keyingi kanji
export function slide(els, dir = 1) {
  els.forEach(el => can(el) && el.animate([{ opacity: 0, transform: `translateX(${18 * dir}px)` }, { opacity: 1, transform: "none" }], { duration: 190, easing: EASE }));
}
// To'g'ri javob ustidan ustoz qalami bilan 丸 (doira) chiziladi
export function maru(btn) {
  if (!btn) return;
  const w = btn.offsetWidth, h = btn.offsetHeight, x = w / 2, y = h / 2, rx = Math.min(w / 2 - 6, h * 1.15), ry = h / 2 - 4;
  const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  s.setAttribute("class", "maru"); s.setAttribute("viewBox", `0 0 ${w} ${h}`); s.setAttribute("aria-hidden", "true");
  s.innerHTML = `<path pathLength="1" d="M${x + rx * .3} ${y - ry * .96}C${x - rx * .7} ${y - ry * 1.15} ${x - rx * 1.12} ${y - ry * .2} ${x - rx * .92} ${y + ry * .45}S${x + rx * .2} ${y + ry * 1.12} ${x + rx * .8} ${y + ry * .6}S${x + rx * .95} ${y - ry * .85} ${x - rx * .05} ${y - ry * .92}"/>`;
  btn.append(s);
}
// Javobdan keyin: to'g'ri variant ekranda qolsin, izoh ham imkon qadar ko'rinsin
export function reveal(right, explain) {
  const top = (document.querySelector(".top")?.offsetHeight || 60) + 12, foot = innerWidth <= 640 ? 84 : 16;
  const end = innerWidth <= 640 ? explain : explain.closest(".qcard") || explain;
  const need = end.getBoundingClientRect().bottom - (innerHeight - foot);
  const max = right ? right.getBoundingClientRect().top - top : need;
  const dy = Math.min(need, max);
  if (dy > 4) window.scrollBy({ top: dy, behavior: RM || lite() ? "auto" : "smooth" });
}
// はなまる — 90% va undan yuqori natijaga yaponcha "a'lo" belgisi
const HANA = (() => {
  let sp = "M50 50"; for (let a = 0; a <= 900; a += 20) { const r = 1 + a / 900 * 23, q = a * Math.PI / 180; sp += `L${(50 + r * Math.cos(q)).toFixed(1)} ${(50 + r * Math.sin(q)).toFixed(1)}`; }
  let pt = ""; const n = 7, p = i => { const q = (i / n) * 2 * Math.PI - .3; return [50 + 27 * Math.cos(q), 50 + 27 * Math.sin(q)]; };
  for (let i = 0; i < n; i++) { const a = p(i), b = p(i + 1); pt += `${i ? "" : `M${a[0].toFixed(1)} ${a[1].toFixed(1)}`}A13.5 13.5 0 0 1 ${b[0].toFixed(1)} ${b[1].toFixed(1)}`; }
  return `<svg class="hanamaru" viewBox="5 5 90 90" role="img" aria-label="はなまる"><path pathLength="1" d="${sp}"/><path pathLength="1" class="pt" d="${pt}"/></svg>`;
})();
// Natija sahifasi: halqa to'ladi, foiz sanaladi
export function result(app) {
  const ring = app.querySelector(".ring"); if (!ring) return;
  const p = parseInt(ring.style.getPropertyValue("--p")) || 0, b = ring.querySelector("b");
  const head = ring.closest(".result-head");
  if (p >= 90 && head) head.insertAdjacentHTML("beforeend", HANA);
  if (RM || lite() || !p) return;
  const t0 = performance.now(), D = 700;
  const f = ts => {
    const k = Math.min(1, Math.max(0, (ts - t0) / D)), v = Math.round(p * (1 - Math.pow(1 - k, 3)));
    ring.style.setProperty("--p", v); if (b) b.textContent = v + "%";
    if (k < 1 && ring.isConnected) requestAnimationFrame(f);
  };
  requestAnimationFrame(f);
}

// ---------- Tanlash: bitta tanlanadigan qatorda belgi eskisidan yangisiga surilib boradi, ko'p tanlanadiganda rang bosilgan nuqtadan yoyiladi ----------
const ONE = ".seg,#c-kind,#c-n,#c-sec,.lb-tabs2", MARK = "input:checked+span,button.on";
addEventListener("pointerdown", e => {
  const b = e.target.closest && e.target.closest("#c-ls button,.unit,.mode,.lchip"); if (!b) return;
  const x = b.querySelector(".unit-box,.mode-box") || (b.matches(".lchip") ? b.querySelector("span") : b), r = x.getBoundingClientRect();
  x.style.setProperty("--tx", e.clientX - r.left + "px"); x.style.setProperty("--ty", e.clientY - r.top + "px");
}, { passive: true, capture: true });
addEventListener("click", e => {
  const g = e.target.closest && e.target.closest(ONE); if (!g || e.target.matches("input") || RM) return;
  const old = g.querySelector(MARK); if (!old) return;
  const a = old.getBoundingClientRect(), cs = getComputedStyle(old), bg = cs.backgroundColor, rad = cs.borderRadius;
  requestAnimationFrame(() => {
    const now = g.isConnected && g.querySelector(MARK); if (!now || now === old) return;
    g.querySelectorAll(".sl").forEach(x => x.remove());
    const b = now.getBoundingClientRect(), p = g.getBoundingClientRect(), i = document.createElement("i");
    i.className = "sl"; i.style.cssText = `left:${b.left - p.left + g.scrollLeft - g.clientLeft}px;top:${b.top - p.top - g.clientTop}px;width:${b.width}px;height:${b.height}px;background:${bg};border-radius:${rad}`;
    g.classList.add("sliding"); g.append(i);
    const end = () => { i.remove(); if (!g.querySelector(".sl")) g.classList.remove("sliding"); };
    i.animate([{ transform: `translate(${a.left - b.left}px,${a.top - b.top}px) scale(${a.width / b.width},${a.height / b.height})` }, { transform: "none" }], { duration: 340, easing: "cubic-bezier(.3,1.35,.45,1)" }).onfinish = end;
    setTimeout(end, 500);
  });
}, true);
