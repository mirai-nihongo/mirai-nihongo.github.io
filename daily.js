// Kunlik maqsad va ketma-ket kunlar (🔥). users/{uid}/meta/daily: { goal, day, n, streak, best, last, met:[kun raqamlari] }
import { ic } from "./icons.js?v=d0b6658f";
import { doc, getDoc, setDoc, updateDoc } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";
import { t, addT, LANG } from "./i18n.js?v=42455904";
import { art } from "./art.js?v=c97209e2";
import { dayNo } from "./srs.js?v=f4d8e9ee";

let C;
export function initDaily(ctx) { C = ctx; }
export const GOALS = [10, 20, 40];
const DEF = { goal: 10, day: 0, n: 0, streak: 0, best: 0, last: 0, met: [] };
const ref = () => doc(C.db, "users", C.S.user.uid, "meta", "daily");
addT({
  uz: { d_streak: "kun ketma-ket", d_streak0: "Maqsadni bajaring, olov yonadi", d_goal: "Bugungi maqsad", d_done: "Bugungi maqsad bajarildi!", d_ans: "{0} / {1} javob", d_goal_set: "Kunlik maqsad: {0} ta javob",
    d_change: "Maqsadni tanlash", d_toast: "Maqsad bajarildi! {0} kun ketma-ket", d_best: "Rekord: {0} kun", d_risk: "Seriya uzilmasin: yana {0} ta javob", d_review: "Takrorlash", d_none: "Bugun takrorlash yo'q", d_new: "Yangi mavzu" },
  en: { d_streak: "days in a row", d_streak0: "Reach the goal to light the fire", d_goal: "Today's goal", d_done: "Today's goal is done!", d_ans: "{0} / {1} answers", d_goal_set: "Daily goal: {0} answers",
    d_change: "Choose a goal", d_toast: "Goal reached! {0} days in a row", d_best: "Best: {0} days", d_risk: "Keep your streak: {0} more answers", d_review: "Review", d_none: "Nothing to review today", d_new: "New lesson" },
  ru: { d_streak: "дней подряд", d_streak0: "Выполните цель, и огонь загорится", d_goal: "Цель на сегодня", d_done: "Цель на сегодня выполнена!", d_ans: "{0} / {1} ответов", d_goal_set: "Цель на день: {0} ответов",
    d_change: "Выбрать цель", d_toast: "Цель выполнена! Дней подряд: {0}", d_best: "Рекорд: {0} дн.", d_risk: "Не прервите серию: ещё {0} ответов", d_review: "Повторить", d_none: "Сегодня повторять нечего", d_new: "Новый урок" },
});

export async function loadDaily() {
  if (!C.S.user) return { ...DEF };
  let d = { ...DEF };
  try { const s = await getDoc(ref()); if (s.exists()) d = { ...DEF, ...s.data() }; } catch (e) {}
  const today = dayNo();
  if (d.day !== today) { d.day = today; d.n = 0; }
  if (d.last < today - 1) d.streak = 0;           // bir kun o'tkazib yuborilgan
  return d;
}
function meet(d) {
  const today = dayNo();
  if (d.n < d.goal || d.last === today) return false;
  d.streak = d.last === today - 1 ? d.streak + 1 : 1;
  d.last = today; d.best = Math.max(d.best, d.streak); d.met = [...(d.met || []), today].slice(-60);
  return true;
}
async function save(d) {
  await setDoc(ref(), d);
  // Profil va bot uchun ochiq nusxa
  if (d.streak && (C.S.profile.streak !== d.streak || C.S.profile.sday !== d.last)) {
    try { await updateDoc(doc(C.db, "users", C.S.user.uid), { streak: d.streak, sday: d.last }); Object.assign(C.S.profile, { streak: d.streak, sday: d.last }); } catch (e) {}
  }
}
// Test/yozish saqlangach chaqiriladi: n — nechta javob berildi
export async function addPractice(n) {
  if (!C.S.user || !n) return;
  try {
    const d = await loadDaily(); d.n += n;
    const now = meet(d); await save(d);
    if (now) toast(d.streak);
  } catch (e) { console.warn("daily", e); }
}
export async function setGoal(g) { const d = await loadDaily(); d.goal = g; const now = meet(d); await save(d); if (now) toast(d.streak); return d; }
function toast(n) {
  document.getElementById("d-toast")?.remove();
  const el = document.createElement("div"); el.id = "d-toast"; el.className = "d-toast"; el.setAttribute("role", "status");
  el.innerHTML = `${ic("flame")}<span>${t("d_toast", n)}</span>`;
  document.body.append(el); setTimeout(() => el.remove(), 4200);
}
export const liveStreak = u => (u.streak && u.sday >= dayNo() - 1) ? u.streak : 0;

const WD = { uz: ["Du", "Se", "Ch", "Pa", "Ju", "Sh", "Ya"], en: ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"], ru: ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"] };
// Bosh sahifadagi «Bugun» kartasi. due — takrorlanadigan narsalar soni
export function todayHTML(d, due) {
  const today = dayNo(), monday = today - ((new Date().getDay() + 6) % 7), met = new Set(d.met || []), done = d.n >= d.goal;
  const p = Math.min(1, d.n / d.goal);
  return `<section class="card today ${done ? "done" : ""}" id="today">
    <div class="td-s"><span class="td-f ${d.streak ? "on" : ""}" aria-hidden="true">${ic("flame")}</span>
      <span>${d.streak ? `<b>${d.streak}</b> ${t("d_streak")}` : `<small>${t("d_streak0")}</small>`}
      ${d.best > 1 ? `<small class="muted">${t("d_best", d.best)}</small>` : ""}</span></div>
    <div class="td-w">${(WD[LANG()] || WD.uz).map((w, i) => { const x = monday + i; return `<span class="${met.has(x) ? "met" : ""} ${x === today ? "now" : ""}"><i>${met.has(x) ? "✓" : ""}</i>${w}</span>`; }).join("")}</div>
    <div class="td-g"><div class="td-gh"><b>${done ? t("d_done") : d.streak && d.last !== today ? t("d_risk", d.goal - d.n) : t("d_goal")}</b>
        <button type="button" class="link-btn" id="td-goal" title="${t("d_change")}">${t("d_ans", d.n, d.goal)} ${ic("gear")}</button></div>
      <span class="bar"><i style="width:${Math.round(p * 100)}%"></i></span>
      <div class="seg sm" id="td-goals" hidden>${GOALS.map(g => `<label><input type="radio" name="dg" value="${g}" ${g === d.goal ? "checked" : ""}><span>${g}</span></label>`).join("")}</div></div>
    ${due ? `<a class="btn primary td-r" href="#/review">${t("d_review")} · ${due > 99 ? "99+" : due}</a>` : C.S.profile.attempts ? `<a class="btn td-r" href="#/learn">${t("d_new")}</a>` : `<a class="btn primary td-r" href="#/kana">${t("k_go")}</a>`}
  </section>`;
}
export function wireToday(due) {
  const sec = document.getElementById("today"); if (!sec) return;
  sec.querySelector("#td-goal").onclick = () => { const g = sec.querySelector("#td-goals"); g.hidden = !g.hidden; };
  sec.querySelectorAll("input[name=dg]").forEach(i => i.onchange = async () => { const d = await setGoal(+i.value); sec.outerHTML = todayHTML(d, due); wireToday(due); });
}
