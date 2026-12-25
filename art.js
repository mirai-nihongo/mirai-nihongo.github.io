// Bo'lim va mavzu rasmlari (img/art/*.webp, shaffof fonli). Har birining o'z rangi (--c) bor: kartochka bir qarashda ajraladi.
export const TINT = { kana: "#b98a4a", talk: "#2f8f86", kanji: "#d73a31", vocab: "#7a4a9a", sent: "#3f8a4c", read: "#2c6fb0", listen: "#d99a1c", gram: "#b0622a", live: "#33437f", history: "#c99a2e", admin: "#e07b3a", learn: "#d73a31", review: "#2c6fb0", friends: "#3f8a4c", contact: "#2c6fb0",
  l1: "#4a5a7c", l2: "#b0622a", l3: "#d73a31", l4: "#e07b3a", l5: "#2c6fb0", l6: "#a5502c", l7: "#7a4a9a", l8: "#d9708c", l9: "#c98a2a", l10: "#6d8a4f", l11: "#e0642a", l12: "#5b8a3a" };
export const art = (k, cls = "", eager) => `<img class="art ${cls}" src="img/art/${k}.webp" alt="" ${eager ? "" : `loading="lazy" `}decoding="async" draggable="false">`;
export const tint = k => TINT[k] ? ` style="--c:${TINT[k]}"` : "";
// Ichki sahifa sarlavhasi yonidagi rasm: manzil -> rasm
const PAGE = { kana: "kana", kquiz: "kana", write: "write", kanji: "kanji", study: "kanji", vocab: "vocab", sent: "sent", gram: "gram", read: "read", listen: "listen", live: "live", history: "history", learn: "learn", review: "review", friends: "friends", contact: "contact", search: "search", admin: "admin" };
export function heroArt(root) {
  const [, sec, sub] = location.hash.split("?")[0].split("/"); let k = PAGE[sec];
  if (sec === "learn" && +sub >= 1 && +sub <= 12) k = "l" + +sub;
  if (sec === "live" && sub) return;
  const h = k && root.querySelector(".hero");
  if (k && !h && k !== "friends") { const t = root.querySelector(":scope > h1, :scope > .study-head"); if (t && !root.querySelector(".hero-art")) { const w = document.createElement("div"); w.className = "hero has-art"; t.before(w); w.append(t); w.insertAdjacentHTML("beforeend", art(k, "hero-art", true)); } return; }
  if (!h || h.querySelector(".art") || !h.firstElementChild) return;
  h.classList.add("has-art"); h.firstElementChild.insertAdjacentHTML("afterend", art(k, "hero-art", true));
}
// Telefonda kartochka bosilganda rasm avval kattalashib ko'rinadi, keyin bo'lim ochiladi (juda qisqa, kutdirmaydi)
addEventListener("click", e => {
  const a = e.target.closest && e.target.closest("a.acard"); if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey) return;
  if (matchMedia("(hover:hover)").matches || matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  e.preventDefault(); a.classList.add("zoom"); setTimeout(() => { location.hash = a.getAttribute("href").slice(1); }, 150);
});
