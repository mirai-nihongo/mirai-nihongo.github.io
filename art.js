// Bo'lim va mavzu rasmlari (img/art/*.webp, shaffof fonli). Har birining o'z rangi (--c) bor: kartochka bir qarashda ajraladi.
export const TINT = { kana: "#F5D06C", talk: "#8CCFBF", kanji: "#F7AFA2", vocab: "#C8B8E6", sent: "#AED69B", read: "#9CCBEE", listen: "#FBC17C", gram: "#E6C3A0", live: "#A8B7E2", history: "#D3DC7C", admin: "#C9D5DD", write: "#C6D99B", learn: "#F9CDC8",
  l1: "#A8C6E0", l2: "#E6C3A0", l3: "#F7AFA2", l4: "#FBC17C", l5: "#9CCBEE", l6: "#F0B79B", l7: "#C8B8E6", l8: "#F6C1D1", l9: "#F5D06C", l10: "#C6D99B", l11: "#FBB98F", l12: "#AED69B" };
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
