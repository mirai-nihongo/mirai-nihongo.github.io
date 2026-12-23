// Ilova sifatida o'rnatish: service worker + "O'rnatish" tugmasi (iPhone'da — qo'llanma).
import { t, addT } from "./i18n.js?v=50";
import { sheet } from "./ui.js?v=50";
addT({
  uz: { pwa_btn: "Ilovani o'rnatish", pwa_h: "MIRAI ni telefonga o'rnatish", pwa_d: "Bosh ekranda belgisi chiqadi va brauzersiz, to'liq ekranda ochiladi. Joy deyarli egallamaydi.", pwa_i1: "Safari pastidagi «Ulashish» tugmasini bosing (yuqoriga strelkali kvadrat).", pwa_i2: "Ro'yxatdan «На экран „Домой“» (Add to Home Screen) ni tanlang.", pwa_i3: "«Добавить» (Add) ni bosing.", pwa_a1: "Brauzer menyusini oching (⋮).", pwa_a2: "«Ilovani o'rnatish» yoki «Bosh ekranga qo'shish» ni tanlang.", pwa_tg: "Avval saytni Chrome yoki Safari'da oching: mirai-nihongo.github.io" },
  en: { pwa_btn: "Install the app", pwa_h: "Install MIRAI on your phone", pwa_d: "You get an icon on the home screen and MIRAI opens full screen, without the browser. It takes almost no space.", pwa_i1: "Tap the Share button at the bottom of Safari (a square with an arrow).", pwa_i2: "Choose “Add to Home Screen”.", pwa_i3: "Tap “Add”.", pwa_a1: "Open the browser menu (⋮).", pwa_a2: "Choose “Install app” or “Add to Home screen”.", pwa_tg: "First open the site in Chrome or Safari: mirai-nihongo.github.io" },
  ru: { pwa_btn: "Установить приложение", pwa_h: "Установите MIRAI на телефон", pwa_d: "На главном экране появится значок, MIRAI откроется на весь экран, без браузера. Места почти не занимает.", pwa_i1: "Нажмите «Поделиться» внизу Safari (квадрат со стрелкой).", pwa_i2: "Выберите «На экран „Домой“».", pwa_i3: "Нажмите «Добавить».", pwa_a1: "Откройте меню браузера (⋮).", pwa_a2: "Выберите «Установить приложение» или «Добавить на главный экран».", pwa_tg: "Сначала откройте сайт в Chrome или Safari: mirai-nihongo.github.io" },
});
let ev = null;
addEventListener("beforeinstallprompt", e => { e.preventDefault(); ev = e; });
export const installed = () => { try { return matchMedia("(display-mode: standalone)").matches || navigator.standalone === true; } catch (e) { return false; } };
const inTg = () => !!(window.Telegram && window.Telegram.WebApp && window.Telegram.WebApp.initData);
export async function install() {
  if (ev) { const e = ev; ev = null; e.prompt(); await e.userChoice.catch(() => {}); return; }
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const steps = inTg() ? ["pwa_tg"] : ios ? ["pwa_i1", "pwa_i2", "pwa_i3"] : ["pwa_a1", "pwa_a2"];
  sheet(`<h2>${t("pwa_h")}</h2><p class="muted">${t("pwa_d")}</p>${steps.length > 1 ? `<ol class="pwa-st">${steps.map(s => `<li>${t(s)}</li>`).join("")}</ol>` : `<p>${t(steps[0])}</p>`}`);
}
if ("serviceWorker" in navigator && (location.protocol === "https:" || localStorage.getItem("swTest"))) addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
