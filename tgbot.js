// Telegram bot bilan bog'lanish: Mini App ichida avtomatik ulash, saytdan esa "Telegramga ulash" tugmasi
import { ic } from "./icons.js?v=ef52a50b";
import { doc, getDoc, setDoc, updateDoc, deleteDoc } from "./fs.js?v=bad7808f";
import { t, addT } from "./i18n.js?v=e1123362";

export const BOT_USER = "learn_mirai_bot";   // @ belgisisiz
export const BOT_URL = "https://mirai-bot.okabrat707.workers.dev";
// Botga "tekshir" signali: oflayn odamga Telegram bildirishnomasi darhol ketadi
export function botPing() { try { fetch(BOT_URL + "/ping", { method: "POST", keepalive: true }).catch(() => {}); } catch (e) {} }
let C;
export function initTg(ctx) { C = ctx; }
const TW = () => window.Telegram && window.Telegram.WebApp;
export const inTelegram = () => !!(TW() && TW().initData);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

addT({
  uz: { tg_big: "Keng ekran", tg_small: "Kichik oyna", tg_title: "Telegram bildirishnomalari", tg_desc: "Yangi xabarlar va do'stlik so'rovlari Telegram'ga keladi. Kunlik eslatmani botda o'zingiz yoqasiz yoki o'chirasiz: /eslatma",
    tg_link: "Telegramga ulash", tg_linked: "Ulangan", tg_off: "O'chirilgan", tg_turn_on: "Yoqish", tg_turn_off: "O'chirish", tg_unlink: "Uzish",
    tg_wait: "Botda «Start» ni bosing — ulanish darhol tasdiqlanadi.", tg_open_bot: "Botni ochish" },
  en: { tg_big: "Full screen", tg_small: "Small window", tg_title: "Telegram notifications", tg_desc: "New messages and friend requests are sent to Telegram. You turn the daily reminder on or off yourself in the bot: /eslatma",
    tg_link: "Connect Telegram", tg_linked: "Connected", tg_off: "Off", tg_turn_on: "Turn on", tg_turn_off: "Turn off", tg_unlink: "Disconnect",
    tg_wait: "Press «Start» in the bot — the connection is confirmed instantly.", tg_open_bot: "Open bot" },
  ru: { tg_big: "На весь экран", tg_small: "Маленькое окно", tg_title: "Уведомления в Telegram", tg_desc: "Новые сообщения и запросы в друзья приходят в Telegram. Ежедневное напоминание вы включаете и выключаете сами в боте: /eslatma",
    tg_link: "Подключить Telegram", tg_linked: "Подключено", tg_off: "Выключено", tg_turn_on: "Включить", tg_turn_off: "Выключить", tg_unlink: "Отключить",
    tg_wait: "Нажмите «Start» в боте — подключение подтвердится сразу.", tg_open_bot: "Открыть бота" },
});

// Mini App: sahifa ochilganda
export function tgReady() {
  const w = TW(); if (!w || !w.initData) return;
  document.documentElement.classList.add("in-tg");
  try { w.ready(); w.expand(); } catch (e) {}
  if (/^(tdesktop|macos|unigram|web|weba|webk)$/i.test(w.platform || "")) tgDesktop(w);
}
// Kompyuterdagi Telegram Mini App'ni telefon o'lchamidagi oynada ochadi: keng ekranga o'tkazamiz, tanlov eslab qolinadi
function tgDesktop(w) {
  const root = document.documentElement; root.classList.add("tg-pc");
  const can = !!w.requestFullscreen && (!w.isVersionAtLeast || w.isVersionAtLeast("8.0"));
  const b = document.createElement("button"); b.type = "button"; b.id = "tg-full"; b.className = "themesw";
  const draw = () => { const on = !!w.isFullscreen, l = t(on ? "tg_small" : "tg_big"); b.innerHTML = ic(on ? "shrink" : "expand"); b.title = l; b.setAttribute("aria-label", l); root.classList.toggle("tg-full", on); };
  const browser = () => { const u = location.origin + "/"; try { w.openLink(u); } catch (e) { window.open(u, "_blank"); } };
  const big = () => { try { w.requestFullscreen(); } catch (e) { bad = true; } };
  let bad = !can, mine = false;
  b.onclick = () => {
    if (bad) return browser();                      // eski Telegram: keng ko'rinish faqat brauzerda bor
    mine = true; try { localStorage.setItem("tgFull", w.isFullscreen ? "0" : "1"); } catch (e) {}
    if (w.isFullscreen) w.exitFullscreen(); else big();
  };
  try { w.onEvent("fullscreenChanged", draw); w.onEvent("fullscreenFailed", e => { if (e && e.error === "ALREADY_FULLSCREEN") return draw(); bad = true; if (mine) browser(); }); } catch (e) {}
  const s = document.getElementById("hd-search"); s.after(b); draw();
  document.getElementById("langsw").addEventListener("click", () => setTimeout(draw, 0));
  let off = false; try { off = localStorage.getItem("tgFull") === "0"; } catch (e) {}
  if (can && !off && !w.isFullscreen) big();
}
// Kirgandan keyin: initData ni yozamiz — bot imzoni tekshirib hisobni bog'laydi
export async function tgAutoLink() {
  const w = TW(); if (!w || !w.initData || !C.S.user) return;
  const uid = C.S.user.uid, key = "tgl_" + uid;
  try {
    if (sessionStorage.getItem(key)) return;
    await setDoc(doc(C.db, "tglink", uid), { uid, init: w.initData, at: Date.now() });
    sessionStorage.setItem(key, 1);
    botPing();
  } catch (e) { console.warn("tg link", e); }
}

// Profil sahifasidagi karta
export function tgCardHTML() {
  return `<section class="card tg-card" id="tg-card"><div class="tg-row">
    <span class="tg-ico">${ic("send")}</span><div><h2>${t("tg_title")}</h2><p class="muted small">${t("tg_desc")}</p></div></div>
    <div class="tg-act" id="tg-act"><span class="muted small">…</span></div></section>`;
}
export async function tgCardWire() {
  const box = document.getElementById("tg-act"); if (!box) return;
  const uid = C.S.user.uid, ref = doc(C.db, "tgusers", uid);
  let u = null;
  try { const s = await getDoc(ref); u = s.exists() ? s.data() : null; } catch (e) {}
  if (u) {
    box.innerHTML = `<span class="tag ${u.on ? "ok" : ""}">${u.on ? t("tg_linked") : t("tg_off")}</span>
      ${u.tgName ? `<span class="muted small">${esc(u.tgName)}</span>` : ""}
      <button class="btn sm" id="tg-tog">${u.on ? t("tg_turn_off") : t("tg_turn_on")}</button>
      <button class="btn sm ghost" id="tg-un">${t("tg_unlink")}</button>`;
    document.getElementById("tg-tog").onclick = async () => { await updateDoc(ref, { on: !u.on }); tgCardWire(); };
    document.getElementById("tg-un").onclick = async () => { await deleteDoc(ref); tgCardWire(); };
    return;
  }
  box.innerHTML = `<button class="btn primary" id="tg-go">${t("tg_link")}</button>`;
  document.getElementById("tg-go").onclick = async () => {
    const code = [...crypto.getRandomValues(new Uint8Array(12))].map(b => b.toString(16).padStart(2, "0")).join("");
    const url = `https://t.me/${BOT_USER}?start=${code}`;
    const win = window.open("about:blank", "_blank");
    try {
      await setDoc(doc(C.db, "tglink", code), { uid, at: Date.now() });
      if (win) win.location = url; else location.href = url;
      box.innerHTML = `<p class="small">${t("tg_wait")}</p><a class="btn sm" href="${url}" target="_blank" rel="noopener">${t("tg_open_bot")}</a>`;
    } catch (e) { if (win) win.close(); alert(t("error") + ": " + e.message); }
  };
}
