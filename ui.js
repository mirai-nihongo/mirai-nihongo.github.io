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
