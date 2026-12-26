// Umumiy oyna (modal): sheet(html) → element. Fon, ×, Esc yoki sahifa almashganda yopiladi.
export function sheet(html, { cls = "", onClose } = {}) {
  const m = document.createElement("div"); m.className = "modal " + cls;
  m.innerHTML = `<div class="modal-bg" data-close></div><div class="modal-box" role="dialog" aria-modal="true"><button class="modal-x" data-close aria-label="×">×</button><div class="sh-body">${html}</div></div>`;
  let gone = false;
  const close = () => { if (gone) return; gone = true; m.remove(); removeEventListener("keydown", key); removeEventListener("hashchange", close); onClose && onClose(); };
  const key = e => { if (e.key === "Escape") { e.stopPropagation(); close(); } };
  m.addEventListener("click", e => { if (e.target.closest("[data-close]")) close(); });
  addEventListener("keydown", key); addEventListener("hashchange", close);
  document.body.append(m); m.close = close; m.body = m.querySelector(".sh-body");
  return m;
}
export const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
let snd = null;
export function playFile(src) { try { if (snd) snd.pause(); snd = new Audio(src); snd.play().catch(() => {}); } catch (e) {} }
// Yuklanish belgisi: logodagi torii qismma-qism yig'iladi, ichidan quyosh chiqadi va aylanaveradi (nusxasi index.html da ham bor)
export const loader = (text = "", cls = "") => `<div class="ld ${cls}" role="status"><span class="ld-g" aria-hidden="true"><i></i><svg class="l1" viewBox="0 0 100 100"><path d="M27 35h9l1.5 50h-12z"/></svg><svg class="l2" viewBox="0 0 100 100"><path d="M64 35h9l1.5 50h-12z"/></svg><svg class="l3" viewBox="0 0 100 100"><rect x="17" y="46" width="66" height="7" rx="1"/></svg><svg class="l4" viewBox="0 0 100 100"><rect x="46.5" y="36" width="7" height="11"/></svg><svg class="l5" viewBox="0 0 100 100"><path d="M8 24Q50 35 92 24L90 33Q50 42 10 33Z"/></svg></span><span class="ld-n" aria-hidden="true"><b>M</b><b>I</b><b>R</b><b>A</b><b>I</b></span><p class="${text ? "" : "sr"}">${text || "…"}</p></div>`;
