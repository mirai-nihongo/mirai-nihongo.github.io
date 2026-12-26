// Sevimli bo'limlar: sarlavha yonidagi yulduzcha. users/{uid}/meta/fav: { list: ["kanji", ...] } — oxirgi belgilangani birinchi.
import { doc, getDoc, setDoc } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";
import { t, addT } from "./i18n.js?v=42455904";
addT({
  uz: { fv_h: "Sevimli bo'limlar", fv_add: "Bosh sahifada tepaga qo'yish", fv_del: "Tepadan olish", fv_on: "Bu bo'lim endi bosh sahifada eng tepada turadi", fv_off: "Bo'lim odatdagi joyiga qaytdi", fv_err: "Saqlanmadi. Internetni tekshirib, qayta bosing." },
  en: { fv_h: "Favourite sections", fv_add: "Put at the top of the home page", fv_del: "Remove from the top", fv_on: "This section is now at the top of the home page", fv_off: "The section is back in its usual place", fv_err: "Not saved. Check your internet and tap again." },
  ru: { fv_h: "Избранные разделы", fv_add: "Закрепить вверху главной", fv_del: "Убрать сверху", fv_on: "Теперь этот раздел вверху главной страницы", fv_off: "Раздел вернулся на обычное место", fv_err: "Не сохранено. Проверьте интернет и нажмите ещё раз." },
});
const SECS = ["learn", "kana", "talk", "kanji", "vocab", "sent", "read", "listen", "gram", "live", "history", "admin"];
const STAR = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.9l2.75 5.72 6.3.84-4.6 4.36 1.14 6.25L12 17.05l-5.59 3.02 1.14-6.25-4.6-4.36 6.3-.84z"/></svg>`;
let C, uid = "", list = null, wait = null;
export function initFav(ctx) { C = ctx; }
const ref = () => doc(C.db, "users", C.S.user.uid, "meta", "fav");
// Bir marta o'qiladi, keyin xotirada turadi (boshqa hisobga kirilsa qayta o'qiladi)
export async function loadFav() {
  if (!C.S.user) return [];
  if (uid !== C.S.user.uid) { uid = C.S.user.uid; list = null; wait = null; }
  if (list) return list;
  const me = uid;
  wait = wait || getDoc(ref()).then(d => (d.exists() && Array.isArray(d.data().list) ? d.data().list : []).filter(k => SECS.includes(k))).catch(() => null);
  const r = await wait; wait = null;
  if (me === uid && r) list = list || r;
  return list || [];
}
// Bo'lim sahifasining sarlavhasiga yulduzcha qo'yadi
export function starTitle(root) {
  const p = location.hash.split("?")[0].split("/"), k = p[1];
  if (!C || !C.S.user || !C.S.profile || p[2] || !SECS.includes(k)) return;
  const h = root.querySelector("h1"); if (!h || h.querySelector(".fv")) return;
  const b = document.createElement("button"); b.type = "button"; b.className = "fv"; b.innerHTML = STAR;
  const set = on => { b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); b.title = t(on ? "fv_del" : "fv_add"); b.setAttribute("aria-label", b.title); };
  set(!!list && uid === C.S.user.uid && list.includes(k)); h.append(" ", b);
  loadFav().then(l => set(l.includes(k)));
  b.onclick = async () => {
    b.disabled = true;
    const old = await loadFav(), on = !old.includes(k), next = on ? [k, ...old] : old.filter(x => x !== k);
    if (!list) { b.disabled = false; return note(t("fv_err")); }   // ro'yxat o'qilmagan bo'lsa ustidan yozib yubormaymiz
    set(on); b.classList.remove("pop2"); void b.offsetWidth; if (on) b.classList.add("pop2");
    try { await setDoc(ref(), { list: next }); list = next; note(t(on ? "fv_on" : "fv_off")); } catch (e) { set(!on); note(t("fv_err")); }
    b.disabled = false;
  };
}
let tm;
addEventListener("hashchange", () => document.getElementById("fv-note")?.remove());
function note(s) {
  document.getElementById("fv-note")?.remove(); clearTimeout(tm);
  const e = document.createElement("div"); e.id = "fv-note"; e.className = "fv-note"; e.setAttribute("role", "status"); e.textContent = s;
  document.body.append(e); tm = setTimeout(() => e.remove(), 2600);
}
export const favHead = () => `<h2 class="fv-h">${STAR}${t("fv_h")}</h2>`;
