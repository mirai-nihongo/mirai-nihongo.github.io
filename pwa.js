// Ilova: service worker + #/app sahifasi (Android: APK yoki bir bosishda o'rnatish, iPhone: bosh ekranga qo'shish yo'l-yo'rig'i).
import { ic } from "./icons.js?v=d0b6658f";
import { t, addT } from "./i18n.js?v=42455904";
addT({
  uz: { pwa_btn: "Ilovani o'rnatish", ap_h: "MIRAI telefoningizda", ap_d: "Bosh ekrandagi belgini bosasiz, sayt darrov to'liq ekranda ochiladi.",
    ap_a_h: "Android ilovasi", ap_a_dl: "Ilovani yuklab olish", ap_a_1: "Tugmani bosing. Brauzer fayl haqida ogohlantirsa, «Baribir yuklash» ni tanlang.", ap_a_2: "Yuklangan MIRAI.apk ni oching.", ap_a_3: "Telefon ruxsat so'rasa, shu brauzer uchun o'rnatishga ruxsat bering va «O'rnatish» ni bosing.", ap_a_up: "Yangilab turish shart emas: sayt yangilansa, ilova ham yangilanadi.",
    ap_q_h: "Faylsiz, bir bosishda", ap_q_d: "Chrome o'zi o'rnatadi, fayl yuklash va ruxsat kerak emas.", ap_q_b: "Bir bosishda o'rnatish",
    ap_i_h: "iPhone bosh ekraniga qo'yish", ap_i_t: "10 soniyalik ish",
    ap_i26_1: "Safari pastida, o'ng burchakdagi {dots} ni bosing", ap_i26_2: "{share} «Поделиться» (Share) ni tanlang", ap_i_1: "Safari pastidagi {share} «Поделиться» (Share) tugmasini bosing", ap_ipad: "Safari tepasidagi {share} «Поделиться» (Share) tugmasini bosing", ap_cr: "Chrome tepasidagi manzil yonida {share} «Поделиться» (Share) ni bosing",
    ap_i_2: "Pastroqqa tushib, {plus} «На экран „Домой“» (Add to Home Screen) ni tanlang", ap_i_3: "Tepada «Добавить» (Add) ni bosing. Tamom!", ap_here: "Shu yerni bosing",
    ap_i_no: "Bu qator ro'yxatda yo'qmi?", ap_i_no_d: "Ro'yxatning eng pastidagi «Изменить действия» (Edit Actions) ni bosib, uni qo'shing.", ap_i_login: "Belgidan birinchi ochganda bir marta login qilasiz. Keyin eslab qoladi.",
    ap_old: "Safari'da pastda {dots} yo'qmi? Unda pastdagi {share} ni bosing, keyingi qadamlar bir xil.",
    ap_out_h: "Avval Safari'da oching", ap_out_d: "Telegram yoki Instagram ichida bosh ekranga qo'shib bo'lmaydi.", ap_out_b: "Safari'da ochish", ap_outa_h: "Avval Chrome'da oching", ap_outa_b: "Brauzerda ochish", ap_copy: "Havolani nusxalash", ap_copied: "Havola nusxalandi. Uni brauzerga qo'ying.",
    ap_done: "Ilova o'rnatilgan", ap_done_d: "Siz hozir MIRAI ilovasi ichidasiz.", ap_qr: "Telefon kamerasi bilan skanerlang, shu sahifa telefonda ochiladi.", ap_s_t: "MIRAI ni bosh ekranga qo'ying", ap_s_d: "Bir bosishda ochiladi", ap_s_b: "O'rnatish", ap_x: "Yopish", ap_shot: "Bosh ekranda shunday turadi" },
  en: { pwa_btn: "Install the app", ap_h: "MIRAI on your phone", ap_d: "Tap the icon on your home screen and the site opens full screen right away.",
    ap_a_h: "Android app", ap_a_dl: "Download the app", ap_a_1: "Tap the button. If the browser warns about the file, choose “Download anyway”.", ap_a_2: "Open the downloaded MIRAI.apk.", ap_a_3: "If the phone asks, allow installs from this browser, then tap “Install”.", ap_a_up: "No updates to install: when the site changes, the app changes too.",
    ap_q_h: "One tap, no file", ap_q_d: "Chrome installs it for you, with no file and no extra permission.", ap_q_b: "Install in one tap",
    ap_i_h: "Put it on the iPhone home screen", ap_i_t: "Takes 10 seconds",
    ap_i26_1: "Tap {dots} in the bottom right corner of Safari", ap_i26_2: "Choose {share} “Share”", ap_i_1: "Tap {share} “Share” at the bottom of Safari", ap_ipad: "Tap {share} “Share” at the top of Safari", ap_cr: "Tap {share} “Share” next to the address at the top of Chrome",
    ap_i_2: "Scroll down and choose {plus} “Add to Home Screen”", ap_i_3: "Tap “Add” at the top. Done!", ap_here: "Tap here",
    ap_i_no: "Don't see it in the list?", ap_i_no_d: "Tap “Edit Actions” at the very bottom of the list and add it.", ap_i_login: "The first time you open it from the icon, you log in once. After that it remembers you.",
    ap_old: "No {dots} at the bottom of Safari? Tap {share} there instead; the next steps are the same.",
    ap_out_h: "Open it in Safari first", ap_out_d: "You can't add to the home screen from inside Telegram or Instagram.", ap_out_b: "Open in Safari", ap_outa_h: "Open it in Chrome first", ap_outa_b: "Open in browser", ap_copy: "Copy the link", ap_copied: "Link copied. Paste it into your browser.",
    ap_done: "The app is installed", ap_done_d: "You are inside the MIRAI app right now.", ap_qr: "Scan with your phone camera to open this page on the phone.", ap_s_t: "Put MIRAI on your home screen", ap_s_d: "Opens in one tap", ap_s_b: "Install", ap_x: "Close", ap_shot: "How it looks on the home screen" },
  ru: { pwa_btn: "Установить приложение", ap_h: "MIRAI на вашем телефоне", ap_d: "Нажимаете значок на главном экране, и сайт сразу открывается на весь экран.",
    ap_a_h: "Приложение для Android", ap_a_dl: "Скачать приложение", ap_a_1: "Нажмите кнопку. Если браузер предупредит о файле, выберите «Всё равно скачать».", ap_a_2: "Откройте скачанный MIRAI.apk.", ap_a_3: "Если телефон спросит, разрешите установку из этого браузера и нажмите «Установить».", ap_a_up: "Обновлять не нужно: когда меняется сайт, меняется и приложение.",
    ap_q_h: "Без файла, в одно нажатие", ap_q_d: "Chrome установит сам, без файла и лишних разрешений.", ap_q_b: "Установить в одно нажатие",
    ap_i_h: "На главный экран iPhone", ap_i_t: "Займёт 10 секунд",
    ap_i26_1: "Нажмите {dots} в правом нижнем углу Safari", ap_i26_2: "Выберите {share} «Поделиться»", ap_i_1: "Нажмите {share} «Поделиться» внизу Safari", ap_ipad: "Нажмите {share} «Поделиться» вверху Safari", ap_cr: "Нажмите {share} «Поделиться» рядом с адресом вверху Chrome",
    ap_i_2: "Прокрутите вниз и выберите {plus} «На экран „Домой“»", ap_i_3: "Нажмите «Добавить» вверху. Готово!", ap_here: "Нажмите сюда",
    ap_i_no: "Нет такой строки в списке?", ap_i_no_d: "Нажмите «Изменить действия» в самом низу списка и добавьте её.", ap_i_login: "При первом открытии со значка нужно один раз войти. Потом вход сохранится.",
    ap_old: "Внизу Safari нет {dots}? Тогда нажмите там {share}, дальше всё так же.",
    ap_out_h: "Сначала откройте в Safari", ap_out_d: "Изнутри Telegram или Instagram добавить на главный экран нельзя.", ap_out_b: "Открыть в Safari", ap_outa_h: "Сначала откройте в Chrome", ap_outa_b: "Открыть в браузере", ap_copy: "Скопировать ссылку", ap_copied: "Ссылка скопирована. Вставьте её в браузер.",
    ap_done: "Приложение установлено", ap_done_d: "Вы сейчас внутри приложения MIRAI.", ap_qr: "Наведите камеру телефона, и эта страница откроется на нём.", ap_s_t: "Добавьте MIRAI на главный экран", ap_s_d: "Открывается в одно нажатие", ap_s_b: "Установить", ap_x: "Закрыть", ap_shot: "Так это выглядит на главном экране" },
});
const URL_APP = "https://mirai-nihongo.github.io/?go=/app";
const ua = navigator.userAgent, tg = () => window.Telegram && window.Telegram.WebApp;
const inTg = () => !!(tg() && tg().initData);
const IPAD = /iPad/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const IOS = IPAD || /iPhone|iPod/.test(ua), ANDROID = /Android/.test(ua);
const INAPP = () => inTg() || /Instagram|FBAN|FBAV|FB_IAB|Line\/|Telegram/i.test(ua) || (ANDROID && /; wv\)/.test(ua)) || (IOS && !/Safari\//.test(ua));
const CRIOS = /CriOS|FxiOS|EdgiOS|YaBrowser/.test(ua), SAF = +((ua.match(/Version\/(\d+)/) || [])[1] || 0);
export const installed = () => { try { return matchMedia("(display-mode: standalone)").matches || navigator.standalone === true || document.referrer.startsWith("android-app://uz.mirainihongo.app"); } catch (e) { return false; } };

let ev = null, C = null;
const onApp = () => location.hash.startsWith("#/app");
addEventListener("beforeinstallprompt", e => { e.preventDefault(); ev = e; if (C && onApp()) viewApp(); });
addEventListener("appinstalled", () => { ev = null; if (C && onApp()) viewApp(); });
export const initPwa = c => { C = c; };

const I = {
  dots: `<i class="ap-ic" aria-label="⋯"><svg viewBox="0 0 24 24"><g fill="currentColor"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></g></svg></i>`,
  share: `<i class="ap-ic" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 15V3.5M8 7l4-4 4 4M8 10H6v11h12V10h-2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></i>`,
  plus: `<i class="ap-ic" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="3.5" y="3.5" width="17" height="17" rx="4.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 8v8M8 12h8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></i>`,
};
const stp = k => t(k).replace(/\{(\w+)\}/g, (_, n) => I[n] || "");
const steps = a => `<ol class="ap-steps">${a.map(k => `<li><span>${stp(k)}</span></li>`).join("")}</ol>`;

function androidHTML(own) {
  return `<section class="card ap-card"><h2>${t("ap_a_h")}</h2>
    <a class="btn primary wide ap-big" id="ap-dl" href="MIRAI.apk" download="MIRAI.apk">${t("ap_a_dl")}</a>
    ${steps(["ap_a_1", "ap_a_2", "ap_a_3"])}<p class="hint">${t("ap_a_up")}</p></section>
    ${own && ev ? `<section class="card ap-card"><h2>${t("ap_q_h")}</h2><p class="muted">${t("ap_q_d")}</p><button type="button" class="btn wide" id="ap-one">${t("ap_q_b")}</button></section>` : ""}`;
}
function iosHTML(own) {
  const new26 = !own || SAF >= 26 || !SAF, first = own && CRIOS ? ["ap_cr"] : own && IPAD ? ["ap_ipad"] : new26 ? ["ap_i26_1", "ap_i26_2"] : ["ap_i_1"];
  return `<section class="card ap-card"><h2>${t("ap_i_h")}</h2><p class="muted">${t("ap_i_t")}</p>
    ${steps([...first, "ap_i_2", "ap_i_3"])}
    ${first[0] === "ap_i26_1" ? `<p class="hint">${stp("ap_old")}</p>` : ""}
    <p class="hint"><b>${t("ap_i_no")}</b> ${t("ap_i_no_d")}</p><p class="hint">${t("ap_i_login")}</p></section>`;
}
function outHTML() {
  const a = !IOS;
  return `<section class="card ap-card ap-out"><h2>${t(a ? "ap_outa_h" : "ap_out_h")}</h2>${a ? "" : `<p class="muted">${t("ap_out_d")}</p>`}
    <button type="button" class="btn primary wide ap-big" id="ap-open">${t(a ? "ap_outa_b" : "ap_out_b")}</button>
    <button type="button" class="btn ghost wide" id="ap-copy">${t("ap_copy")}</button></section>`;
}
let tab = IOS ? "ios" : "and";
export function viewApp() {
  const own = tab === "ios" ? IOS : ANDROID, out = own && INAPP(), done = installed();
  const point = own && tab === "ios" && !out && !done && !CRIOS && !IPAD;
  C.page(`<div class="ap ${point ? "ap-pt" : ""}">
    <header class="ap-top"><div class="ap-phone" role="img" aria-label="${t("ap_shot")}"><span class="ap-app"><img src="img/icon-192.png" alt="" width="60" height="60"><b>MIRAI</b></span>${"<i></i>".repeat(7)}</div>
      <div><h1>${t("ap_h")}</h1><p class="muted">${t("ap_d")}</p></div></header>
    ${done ? `<section class="card ap-card ap-ok"><h2>✓ ${t("ap_done")}</h2><p class="muted">${t("ap_done_d")}</p></section>` : `
    <div class="seg ap-seg"><button type="button" data-t="and" class="${tab === "and" ? "on" : ""}">Android</button><button type="button" data-t="ios" class="${tab === "ios" ? "on" : ""}">iPhone</button></div>
    ${out ? outHTML() : ""}${tab === "ios" ? iosHTML(own) : androidHTML(own)}
    ${!IOS && !ANDROID ? `<section class="card ap-card ap-qr"><img src="img/app-qr.svg" alt="QR" width="132" height="132"><p>${t("ap_qr")}</p></section>` : ""}`}
  </div>${point ? `<div class="ap-arrow ${SAF >= 26 ? "r" : "c"}" aria-hidden="true"><b>${t("ap_here")}</b><svg viewBox="0 0 24 34"><path d="M12 2v28M3 21l9 10 9-10" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg></div>` : ""}`, "app");
  document.querySelectorAll(".ap-seg button").forEach(b => b.onclick = () => { tab = b.dataset.t; viewApp(); });
  const q = s => document.querySelector(s);
  if (q("#ap-one")) q("#ap-one").onclick = async () => { const e = ev; if (!e) return; ev = null; e.prompt(); await e.userChoice.catch(() => {}); viewApp(); };
  if (q("#ap-open")) q("#ap-open").onclick = () => {
    if (inTg()) return tg().openLink(URL_APP);
    if (IOS) location.href = "x-safari-" + URL_APP;
    else location.href = "intent://mirai-nihongo.github.io/?go=/app#Intent;scheme=https;action=android.intent.action.VIEW;category=android.intent.category.BROWSABLE;end";
  };
  if (q("#ap-copy")) q("#ap-copy").onclick = async () => {
    try { await navigator.clipboard.writeText(URL_APP); } catch (e) { const i = document.createElement("input"); i.value = URL_APP; document.body.append(i); i.select(); document.execCommand("copy"); i.remove(); }
    q("#ap-copy").textContent = "✓ " + t("ap_copied");
  };
}
// Bosh sahifadagi ixcham taklif: faqat telefonda, o'rnatilmagan bo'lsa; yopilsa qaytib chiqmaydi.
export const appStrip = () => !(IOS || ANDROID) || installed() || inTg() || localStorage.getItem("appHide") ? "" :
  `<div class="ap-strip" id="ap-strip"><a href="#/app"><img src="img/icon-192.png" alt="" width="40" height="40"><span><b>${t("ap_s_t")}</b><small>${t("ap_s_d")}</small></span><span class="btn sm primary">${t("ap_s_b")}</span></a><button type="button" id="ap-x" aria-label="${t("ap_x")}">${ic("x")}</button></div>`;
export const wireStrip = () => { const x = document.querySelector("#ap-x"); if (x) x.onclick = () => { localStorage.setItem("appHide", "1"); document.querySelector("#ap-strip").remove(); }; };
if ("serviceWorker" in navigator && (location.protocol === "https:" || localStorage.getItem("swTest"))) addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
