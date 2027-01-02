// MIRAI 未来 — GitHub Pages + Firebase (Auth + Firestore)
import { ic } from "./icons.js?v=ef52a50b";
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import {
  initializeAuth, connectAuthEmulator, onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword,
  signOut, updatePassword, reauthenticateWithCredential, EmailAuthProvider, deleteUser,
  browserLocalPersistence,
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
import {
  openDb, atMost, commitSafe, saveLater, obKeep, obDone, obFail, obWaiting, obDrop, warm, connectFirestoreEmulator, doc, getDoc, getDocs, updateDoc, setDoc, collection, query, orderBy, limit, writeBatch,
} from "./fs.js?v=bad7808f";
import { firebaseConfig, ADMIN_USERNAME, SITE_NAME } from "./firebase-config.js?v=7cd8775a";
import { KANJI } from "./kanji-data.js?v=6cd21747";
import { t, LANG, LANGS, setLang, addT } from "./i18n.js?v=e1123362";
import { READINGS } from "./reading-data.js?v=0de32016";
import { GQ } from "./grammar-data.js?v=46210d02";
import { LISTEN } from "./listen-data.js?v=7b07e2d5";
import { VOCAB } from "./vocab-data.js?v=866ecc5e";
import { SENTENCES } from "./sentence-data.js?v=9111a773";
import { KINDS, kindUpd, kindLocal, syncStats, startTimeTracker } from "./stats.js?v=96763e4e";
import { initDrills, viewGramHome, viewGramQuiz, viewListenHome, viewListenQuiz } from "./drills.js?v=f2a83503";
import { initReading, viewReadHome, viewReadQuiz, viewReadResult, readLabel, saveRead } from "./reading.js?v=5b5ef60d";
import { attemptPoints, recomputeAll, SCORE_V } from "./scoring.js?v=249f037d";
import { similarKanji, fakeKanjiReadings } from "./distract.js?v=4f706aba";
import { initSocial, startPresence, startInvites, stopInvites, goOffline, viewUser, viewMyProfile, viewForgot, adminResetCode, loadResetReqs, dismissResetReq, dotHTML, isOnline,
  avaHTML, viewContact, checkReplies, loadMessages, messagesHTML, wireMessages, maybePhotoTip } from "./social.js?v=a878badf";
import { initFriends, startFriends, stopFriends, badge as frBadge, viewFriends, viewChat, openChat, initSearch, searchBtn } from "./friends.js?v=a878badf";
import { initTg, tgReady, tgAutoLink, tgCardHTML, tgCardWire } from "./tgbot.js?v=d43ab242";
import { initLearn, viewLearn, viewLesson, VIDEOS, lessonTitle } from "./learn.js?v=6f82808e";
import * as fx from "./fx.js?v=2db7846f";
import { initMod1, mod1Banner, viewMod1, mod1Describe } from "./mod1.js?v=7e59009e";
import { initLive, viewLive, viewRoom, createRoom } from "./live.js?v=9f671887";
import { initDaily, loadDaily, addPractice, todayHTML, wireToday } from "./daily.js?v=42e3411f";
import { initKana, viewKana, viewKanaQuiz } from "./kanapage.js?v=7e7c1054";
import { initWrite, viewWrite } from "./write.js?v=0fa9cf2f";
import { initReview, viewReview, viewTry, viewTryTest, loadDue } from "./review.js?v=847e4e87";
import { initSearch2, viewSearch, searchBox, wireSearchBox } from "./search.js?v=dcf87ae7";
import { initTree, viewTree, treeBanner } from "./tree.js?v=0eddb72d";
import { installed, initPwa, viewApp, appStrip, wireStrip } from "./pwa.js?v=1d5862b5";
import { art, tint, heroArt } from "./art.js?v=c97209e2";
import { zoomPage, zoomHold } from "./zoom.js?v=c6da9e1a";
import { initFav, loadFav, starTitle, favHead } from "./fav.js?v=0e58aec8";
import { initTalk, viewTalk, talkOn, checkTalk, adminTalk } from "./talk.js?v=6ae01586";
import { sheet, loader } from "./ui.js?v=87d3199f";
import { KANA } from "./kana-data.js?v=044e2dc0";
import { initPractice, viewVocabHome, viewVocabQuiz, viewSentHome, viewSentQuiz, describeAnswer, qtLabel, kindLabel, lessonsLabel, practiceSummaries, PKIND, updStats, registerQt, saveAttempt as savePractice } from "./practice.js?v=55d05dc6";
// Qish / Yangi yil mavsumi: 10-dekabrdan 15-yanvargacha
const WINTER = (() => { const d = new Date(), m = d.getMonth() + 1, day = d.getDate(); return (m === 12 && day >= 10) || (m === 1 && day <= 15); })();
const NEWYEAR = (() => { const d = new Date(); return d.getMonth() === 0; })();
addT({
  uz: { ny_before: "Yangi yil yaqin! Yaponlar shunday tilaydi: «Yaxshi yil kutib oling». Bayram oldidan bir-ikki test yechib qo'ying", ny_after: "Yangi yil muborak! Yaponcha tabrik shunday. Yangi yilda har kuni ozgina — kanji o'zi yodlanib boradi" },
  en: { ny_before: "New Year is close! This is how Japanese wish “have a good year”. Squeeze in a test or two before the holidays", ny_after: "Happy New Year! That's the Japanese greeting. A little every day this year and the kanji will stick" },
  ru: { ny_before: "Скоро Новый год! Так японцы желают «хорошо встретить год». Пройдите пару тестов перед праздником", ny_after: "С Новым годом! Так звучит японское поздравление. Понемногу каждый день — и кандзи запомнятся сами" },
});

// ---------------- Sozlamalar ----------------
const VOCAB_N = VOCAB.length, SENT_N = SENTENCES.length;
const LESSON_NS = [...new Set(VOCAB.map(v => v.l))].sort((a, b) => a - b);
const MASTER_STREAK = 3;   // ketma-ket 3 marta to'g'ri = o'zlashtirilgan
const EMAIL_DOMAIN = "kanjidojo.app";
const UNITS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const MODE_KEYS = ["k2h", "h2k", "p2k", "k2m", "mix"];
const modeName = m => t("km_" + m);
const KMAP = {}; KANJI.forEach(k => KMAP[k.id] = k);
const UNIT_IDS = {}; UNITS.forEach(u => UNIT_IDS[u] = KANJI.filter(k => k.u === u).map(k => k.id));

const fbApp = initializeApp(firebaseConfig);
// Google oynasi bilan kirish yo'q: shuning uchun getAuth() yuklaydigan qo'shimcha iframe va skriptlarsiz
window.__st = "A";                      // ochilish bosqichi (index.html dagi xabarda kod bo'lib chiqadi)
// Kirish serveriga so'rov ba'zan javobsiz osilib qoladi (telefon uyqudan turganda): 6 soniyadan keyin uzib, qayta so'raladi
{ const F = window.fetch.bind(window);
  window.fetch = async (u, o = {}) => {
    const s = typeof u === "string" ? u : (u && u.url) || "";
    if (!/accounts:lookup|securetoken\.googleapis\.com/.test(s) || (o && o.signal && o.signal.aborted)) return F(u, o);
    for (let i = 0; ; i++) { const c = new AbortController(), t = setTimeout(() => c.abort(), 6000 + i * 3000);
      try { return await F(u, { ...o, signal: c.signal }); } catch (e) { if (i >= 2 || !navigator.onLine) throw e; } finally { clearTimeout(t); } }
  }; }
const auth = initializeAuth(fbApp, { persistence: browserLocalPersistence });
const db = openDb(fbApp);
// Faqat dasturchi sinovi: localhost + localStorage.emu bo'lsa mahalliy Firebase emulyatoriga ulanadi
if (location.hostname === "localhost" && localStorage.getItem("emu")) { connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true }); connectFirestoreEmulator(db, "127.0.0.1", 8085); }

// ---------------- Yordamchilar ----------------
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const pct = (a, b) => b ? Math.round(100 * a / b) : 0;
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const readings = k => k.kun.length ? k.on.join("・") + " ／ " + k.kun.join("・") : k.on.join("・");
const fmtDt = ts => {
  if (!ts) return "—";
  const d = new Date(ts); const p = n => String(n).padStart(2, "0");
  return `${p(d.getDate())}.${p(d.getMonth() + 1)}.${d.getFullYear()} ${p(d.getHours())}:${p(d.getMinutes())}`;
};
const fmtDur = s => `${Math.floor((s || 0) / 60)}:${String((s || 0) % 60).padStart(2, "0")}`;
const unitsLabel = u => (!u || u.length === 10) ? t("units_all") : u.join(", ");
const scoreCls = (c, tt) => "s" + Math.floor(pct(c, tt) / 25);
const parseUnits = s => { const u = [...new Set(String(s || "").split(/[^0-9]+/).map(Number).filter(n => n >= 1 && n <= 10))].sort((a, b) => a - b); return u.length ? u : UNITS.slice(); };
const USERNAME_RE = /^[A-Za-z0-9_.]{3,20}$/;
const resultTitle = p => p >= 90 ? t("res_90") : p >= 70 ? t("res_70") : p >= 50 ? t("res_50") : t("res_0");

const app = $("#app");
let flashMsg = null;
const flash = (m, cat = "ok") => { flashMsg = { m, cat }; };
const go = h => { if (location.hash === h) route(); else location.hash = h; };

// ---------------- Holat ----------------
const S = { user: null, profile: null, kstats: null, ready: false };

async function loadProfile() {
  const snap = await getDoc(doc(db, "users", S.user.uid));
  S.profile = snap.exists() ? snap.data() : null;
  return S.profile;
}
async function loadKstats(uid = S.user.uid) {
  const snap = await getDoc(doc(db, "users", uid, "meta", "kstats"));
  const k = snap.exists() ? (snap.data().k || {}) : {};
  if (uid === S.user.uid) S.kstats = k;
  return k;
}

function overview(ks) {
  ks = ks || {};
  const units = UNITS.map(u => {
    const ids = UNIT_IDS[u]; let right = 0, tot = 0, mastered = 0, review = 0;
    ids.forEach(i => { const s = ks[i]; if (!s) return; right += s.r; tot += s.seen;
      if (s.s >= MASTER_STREAK && !s.rv) mastered++; if (s.rv) review++; });
    return { u, n: ids.length, mastered, review, acc: pct(right, tot), tried: tot > 0 };
  });
  const review = Object.keys(ks).filter(i => ks[i].rv && KMAP[i]).map(i => KMAP[i]).sort((a, b) => ks[b.id].w - ks[a.id].w);
  const weak = Object.keys(ks).filter(i => ks[i].w && KMAP[i]).sort((a, b) => (ks[b].w - ks[a].w) || (ks[a].r - ks[b].r)).slice(0, 15).map(i => [KMAP[i], ks[i]]);
  let right = 0, tot = 0; Object.values(ks).forEach(s => { right += s.r; tot += s.seen; });
  return { units, review, weak, mastered: units.reduce((a, x) => a + x.mastered, 0), acc: pct(right, tot), answered: tot };
}

// ---------------- Header ----------------
const PH = matchMedia("(max-width:640px)"); PH.addEventListener("change", () => renderHeader(curActive));
function renderHeader(active) {
  const me = S.profile;
  // Asosiy sahifada menyu yo'q; bo'lim ichida — "← Asosiy", bo'lim nomi va bo'lim ichki qismlari
  const SEC = {
    learn: ["学", t("nav_learn"), [["learn", "#/learn", t("learn_lessons")], ["kana", "#/kana", t("nav_kana")], ["study", "#/study", t("learn_kanji")], ["vocab-list", "#/vocab?v=list", t("sub_words")], ["sent-list", "#/sent?v=list", t("sub_grammar")], ["gram-list", "#/gram?v=list", t("sub_rules")]]],
    kanji: ["漢字", t("nav_kanji"), [["kanji", "#/kanji", t("sub_test")], ["study", "#/study", t("nav_study")], ["write", "#/write", t("w_nav")]]],
    kana: ["あ", t("nav_kana"), [["kana", "#/kana", t("k_chart")], ["kana-test", "#/kana?v=test", t("k_test")], ["kana-write", "#/write?s=h", t("w_nav")]]],
    review: ["復習", t("nav_review"), []],
    search: ["探", t("s_h"), []],
    tree: ["願", t("tr_nav"), []],
    talk: ["話", t("nav_talk"), []],
    try: ["試", t("try_btn"), []],
    app: ["未", t("pwa_btn"), []],
    vocab: ["語彙", t("nav_vocab"), [["vocab", "#/vocab", t("sub_test")], ["vocab-list", "#/vocab?v=list", t("sub_words")]]],
    sent: ["文", t("nav_sent"), [["sent", "#/sent", t("sub_test")], ["sent-list", "#/sent?v=list", t("sub_grammar")]]],
    read: ["読解", t("nav_read"), []],
    gram: ["文法", t("nav_gram"), [["gram", "#/gram", t("sub_test")], ["gram-list", "#/gram?v=list", t("sub_rules")]]],
    listen: ["聴解", t("nav_listen"), [["listen", "#/listen", t("sub_test")], ...(S.profile && S.profile.isAdmin ? [["listen-rec", "#/listen?v=rec", t("sub_rec")]] : [])]],
    history: ["成績", t("nav_history"), []],
    admin: ["管理", t("nav_admin"), []],
    live: ["対戦", t("nav_live"), []],
    profile: ["人", t("nav_profile"), []],
    contact: ["便", t("nav_contact"), []],
    friends: ["友", t("nav_friends"), []],
    mod1: ["試", "Mod 1", []],
  };
  const secOf = { learn: "learn", "learn-lesson": "learn", kanji: "kanji", study: "kanji", vocab: "vocab", "vocab-list": "vocab", sent: "sent", "sent-list": "sent", read: "read", history: "history", admin: "admin", gram: "gram", "gram-list": "gram", listen: "listen", "listen-rec": "listen", live: "live", profile: "profile", user: "profile", contact: "contact", friends: "friends", mod1: "mod1",
    kana: "kana", "kana-test": "kana", "kana-write": "kana", write: "kanji", review: "review", search: "search", tree: "tree", try: "try", app: "app", talk: "talk" };
  // Yodlash sahifalari ikkala joyda ham bor: o'z bo'limida (Kanji, Lug'at...) va «O'rganish»da.
  // Qaysi bo'limdan kirilgan bo'lsa, menyu o'sha bo'limniki bo'lib qoladi.
  const DUAL = { kana: 1, study: 1, "vocab-list": 1, "sent-list": 1, "gram-list": 1 };
  let secName = secOf[active];
  if (DUAL[active] && sessionStorage.getItem("lastSec") === "learn") secName = "learn";
  if (active) { try { sessionStorage.setItem("lastSec", secName || ""); } catch (e) {} }
  const sec = me ? SEC[secName] : S.ready && secName ? (secName === "learn" ? ["学", t("nav_learn"), []] : SEC[secName]) : null;
  $("#nav").innerHTML = sec ? `
    <a href="${me ? "#/" : "#/try"}" class="nav-back">${ic("left")}${t("nav_home")}</a>
    <span class="nav-sec"><b>${sec[0]}</b><span class="lbl">${esc(sec[1])}</span></span>
    ${sec[2].map(([k, h, l]) => `<a href="${h}" class="nav-sub ${active === k ? "on" : ""}">${l}</a>`).join("")}` : "";
  $("#nav").classList.toggle("empty", !sec); $("#nav").classList.toggle("one", !!sec && !sec[2].length);
  // Telefonda asosiy bo'limlar pastki menyuda, til va mavzu esa foydalanuvchi menyusida
  const TAB = [["hub", "#/", "home", t("nav_home")], ["learn", "#/learn", "learn", t("nav_learn")], ["review", "#/review", "review", t("nav_review")], ["friends", "#/friends", "friends", t("nav_friends")], ["profile", "#/profile", "user", t("nav_me")]];
  const cur = active === "hub" ? "hub" : secName;
  const tb = $("#tabbar"), tkey = me ? LANG() : "";   // qayta chizilmaydi: belgi bir bo'limdan ikkinchisiga silliq surilsin
  if (tb.dataset.key !== tkey) { tb.dataset.key = tkey; tb.innerHTML = me ? `<i class="tb-ind" aria-hidden="true"></i>` + TAB.map(([k, h, i, l]) => `<a href="${h}" data-k="${k}">${ic(i)}<span>${l}</span></a>`).join("") : ""; }
  tabMark(cur);
  if (me && PH.matches) $("#um-set").append($("#langsw"), $("#themesw")); else { $("#nav").after($("#langsw")); $("#fr-btn").before($("#themesw")); }
  $("#bk span").textContent = t("bk");
  navFit();
  $("#usermenu").hidden = !me;
  const hl = $("#hd-login"); hl.hidden = !!me || !S.ready || !active; hl.textContent = t("login");
  $("#hd-search").hidden = !me; $("#hd-search").title = t("s_h"); $("#hd-search").setAttribute("aria-label", t("s_h"));
  $("#um-app").textContent = t("pwa_btn"); $("#um-app").hidden = installed();
  document.documentElement.style.setProperty("--hh", $(".top").offsetHeight + "px"); // o'qish testidagi yopishqoq panel uchun
  $("#fb-link").hidden = !me; $("#fb-link").textContent = t("fb_link");
  $("#um-hist").textContent = t("nav_history");
  $("#um-pfx").hidden = !(me && me.top3); $("#um-pfx").textContent = t("pfx_menu");
  if (me) $("#um-name").innerHTML = avaHTML({ uid: S.user.uid, ...me }, "xs") + `<span>${esc(me.username)}</span>`;
  $("#um-pw").textContent = t("change_pw");
  $("#um-prof").textContent = t("nav_profile");
  $("#um-ct").textContent = t("nav_contact");
  $("#um-fr").textContent = t("nav_friends");
  frBadge();
  $("#logout").textContent = t("logout");
  const dark = document.documentElement.dataset.theme === "dark";
  $("#themesw").innerHTML = ic(dark ? "sun" : "moon"); $("#themesw").setAttribute("aria-label", t(dark ? "theme_light" : "theme_dark"));
  document.querySelector('meta[name="theme-color"]').content = dark ? "#13202C" : "#FFFFFF";
  $("#themesw").title = t(dark ? "theme_light" : "theme_dark");
  $("#langsw").innerHTML = LANGS.map(l => `<button type="button" data-lang="${l}" class="${l === LANG() ? "on" : ""}">${l.toUpperCase()}</button>`).join("");
}

// Telefonda bo'lim menyusi sahifadan kengayib ketmasin: o'zi gorizontal suriladi,
// tanlangan band ko'rinib turadi, chetlarida "yana bor" degan xira soya chiqadi
function tabMark(k) {
  const tb = $("#tabbar"), as = [...tb.querySelectorAll("a")], i = as.findIndex(a => a.dataset.k === k);
  as.forEach((a, j) => { a.classList.toggle("on", j === i); if (j === i) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
  if (i >= 0) tb.style.setProperty("--i", i); tb.classList.toggle("none", i < 0);
}
// Bosilgan zahoti belgilanadi (sahifa yuklanishini kutmaydi); ochiq bo'lim qayta bosilsa, u boshidan ochiladi
$("#tabbar").addEventListener("click", e => {
  const a = e.target.closest("a"); if (!a || e.metaKey || e.ctrlKey) return;
  tabMark(a.dataset.k); a.classList.remove("hit"); void a.offsetWidth; a.classList.add("hit");
  if (location.hash === a.getAttribute("href")) { e.preventDefault(); route(); }
});
// ---------- Orqaga ----------
addT({ uz: { bk: "Orqaga" }, en: { bk: "Back" }, ru: { bk: "Назад" } });
const norm = h => h === "" || h === "#" ? "#/" : h, trail = [norm(location.hash)];
addEventListener("hashchange", () => { const h = norm(location.hash); if (trail[trail.length - 2] === h) trail.pop(); else if (trail[trail.length - 1] !== h) { trail.push(h); if (trail.length > 60) trail.shift(); } });
const QZ = { quiz: "kanji", vquiz: "vocab", squiz: "sent", gquiz: "gram", lquiz: "listen", rquiz: "read", kquiz: "kana" };
const p0 = h => h.slice(2).split(/[/?]/)[0];
function parentOf(h) {
  const k = p0(h), sub = h.split("?")[0].split("/")[2], prev = trail[trail.length - 2];
  if (QZ[k]) return "#/" + QZ[k];
  if (k === "review") return h.includes("?go") ? "#/review" : "#/";
  if (sub && (k === "learn" || k === "live" || k === "admin")) return "#/" + k;
  if (k === "chat" || k === "u") return prev && !["chat", "u"].includes(p0(prev)) ? prev : "#/friends";
  if (k === "result") return prev && ["history", "admin"].includes(p0(prev)) ? prev : "#/history";
  if (["kana", "study", "vocab", "sent", "gram", "write"].includes(k) && sessionStorage.getItem("lastSec") === "learn") return "#/learn";
  if (["contact", "history", "password", "app", "tree", "search"].includes(k) && prev && ["", "profile", "friends", "learn", "admin"].includes(p0(prev))) return prev;
  return "#/";
}
// Oldingi sahifa aynan o'sha bo'lsa tarix bo'yicha qaytadi (iPhone'da surib qaytish ham to'g'ri ishlayveradi)
$("#bk").onclick = () => { if ((app.querySelector("#quiz .opt.right,#quiz .opt.wrong") || !/^[^0-9]*0$/.test(($("#q-ok") || {}).textContent || "0") || !/^[^0-9]*0$/.test(($("#q-bad") || {}).textContent || "0")) && !confirm(t("r_leave"))) return; const p = parentOf(norm(location.hash)); if (trail[trail.length - 2] === p) history.back(); else location.hash = p.slice(1); };

// ---------- Yangi versiya: ekranga qo'shilgan ilova fonda kunlab ochiq turadi va eskiligicha qoladi ----------
const MYV = (import.meta.url.match(/app\.(\w+)\.js/) || [])[1] || ""; let upAt = Date.now();
async function checkUpdate() {
  if (document.hidden || Date.now() - upAt < 2e4 || MYV.length < 4) return; upAt = Date.now();
  try {
    const m = (await (await fetch("/?u=" + upAt, { cache: "no-store" })).text()).match(/src="v\/app\.(\w+)\.js"/);
    if (!m || m[1] === MYV || sessionStorage.getItem("upv") === m[1]) return;
    if (/^#\/(quiz|\w?quiz|review\?go|trytest|live\/|talk|chat|write|tree|contact)/.test(location.hash) || document.querySelector(".modal:not([hidden])") || (document.activeElement && document.activeElement.matches("input,textarea"))) return;
    sessionStorage.setItem("upv", m[1]); location.reload();
  } catch (e) {}
}
addEventListener("visibilitychange", checkUpdate, true); addEventListener("pageshow", checkUpdate);
function navFit() {
  const n = $("#nav"); if (!n) return;
  const row = n.parentElement;
  row.classList.remove("navrow");
  if (n.classList.contains("empty")) return;
  if (innerWidth > 640 && n.scrollWidth > n.clientWidth + 2) row.classList.add("navrow");
  const on = n.querySelector(".nav-sub.on");
  if (on && n.scrollWidth > n.clientWidth + 2) {
    const nr = n.getBoundingClientRect(), or = on.getBoundingClientRect();
    if (or.left < nr.left || or.right > nr.right - 30) n.scrollLeft += (or.left + or.width / 2) - (nr.left + nr.width / 2);
  }
  navFade();
}
function navFade() {
  const n = $("#nav"); if (!n) return;
  const max = n.scrollWidth - n.clientWidth;
  n.classList.toggle("fl", max > 2 && n.scrollLeft > 2);
  n.classList.toggle("fr", max > 2 && n.scrollLeft < max - 2);
}

// Darajalar: 0 foydalanuvchi < 1 admin < 2 yuqori admin < 3 owner (firestore.rules bilan bir xil)
const rankOf = u => !u ? 0 : u.username_lc === ADMIN_USERNAME.toLowerCase() ? 3 : u.role === "senior" ? 2 : u.isAdmin ? 1 : 0;
const roleTag = u => { const r = rankOf(u); return r === 3 ? `<span class="tag role-own">${t("role_owner")}</span>` : r === 2 ? `<span class="tag role-sr">${t("role_senior")}</span>` : r === 1 ? `<span class="tag">${t("role_admin")}</span>` : ""; };
addT({
  uz: { role_user: "Foydalanuvchi", role_admin: "admin", role_senior: "yuqori admin", role_owner: "owner", role_h: "Daraja", role_admin_c: "Admin", role_senior_c: "Yuqori admin",
        role_locked: "Bu foydalanuvchi sizdan yuqori yoki siz bilan bir darajada — uni o'zgartira olmaysiz.", role_changed: "Daraja o'zgartirildi: {0}",
        role_hint: "Adminni faqat yuqori admin yoki owner tayinlaydi/olib tashlaydi. Yuqori adminni faqat owner tayinlaydi." },
  en: { role_user: "User", role_admin: "admin", role_senior: "senior admin", role_owner: "owner", role_h: "Role", role_admin_c: "Admin", role_senior_c: "Senior admin",
        role_locked: "This user is above you or at your level — you can't change them.", role_changed: "Role changed: {0}",
        role_hint: "Only a senior admin or the owner can add/remove admins. Only the owner can appoint senior admins." },
  ru: { role_user: "Пользователь", role_admin: "админ", role_senior: "старший админ", role_owner: "владелец", role_h: "Роль", role_admin_c: "Админ", role_senior_c: "Старший админ",
        role_locked: "Этот пользователь выше вас или на вашем уровне — изменить его нельзя.", role_changed: "Роль изменена: {0}",
        role_hint: "Назначать и снимать админов может только старший админ или владелец. Старших админов назначает только владелец." },
});

addT({
  uz: { slow_d: "Javob kechikyapti. Kutishingiz yoki qayta urinishingiz mumkin.", off_h2: "Ma'lumot kelmadi", off_h: "Internet yo'q", off_d: "Ulanishni tekshiring. Internet qaytsa, sahifa o'zi ochiladi.", off_r: "Qayta urinish" },
  en: { slow_d: "The reply is taking long. You can wait or try again.", off_h2: "Your data did not load", off_h: "No internet", off_d: "Check your connection. The page will open by itself when you are back online.", off_r: "Try again" },
  ru: { slow_d: "Ответ задерживается. Подождите или попробуйте снова.", off_h2: "Данные не загрузились", off_h: "Нет интернета", off_d: "Проверьте подключение. Когда связь вернётся, страница откроется сама.", off_r: "Попробовать снова" },
});
// Bir marta ochilgan fotolar qayta yaratilmaydi: sahifaga qaytilganda o'sha rasmning o'zi qo'yiladi, lip etmaydi
const ART = new Map();
const keepArt = () => app.querySelectorAll("img.art").forEach(x => { if (x.complete && x.naturalWidth) ART.set(x.getAttribute("src"), x); });
const reuseArt = () => app.querySelectorAll("img.art").forEach(x => { const p = ART.get(x.getAttribute("src")); if (!p || p.isConnected) return; p.className = x.className; p.loading = "eager"; p.decoding = "sync"; x.replaceWith(p); });
// Eski va yangi ko'rinishni solishtirib, sahifada faqat o'zgargan joyni almashtiradi
function patch(live, o, n) {
  if (o.isEqualNode(n)) return;
  if (live.nodeName !== n.nodeName || o.nodeName !== n.nodeName) return live.replaceWith(n.cloneNode(true));
  if (n.nodeType !== 1) { live.nodeValue = n.nodeValue; return; }
  for (const x of n.attributes) if (o.getAttribute(x.name) !== x.value) live.setAttribute(x.name, x.value);
  for (const x of [...o.attributes]) if (!n.hasAttribute(x.name)) live.removeAttribute(x.name);
  const L = [...live.childNodes], O = [...o.childNodes], N = [...n.childNodes];
  if (L.length === N.length && O.length === N.length) N.forEach((x, i) => patch(L[i], O[i], x));
  else live.replaceChildren(...N.map(x => x.cloneNode(true)));
}
function patchHub(old, html) {
  const T = s => { const t = document.createElement("template"); t.innerHTML = s; return [...t.content.children]; }, O = T(old), N = T(html), L = [];
  for (let x = app.querySelector(":scope > .hub-scene"); x; x = x.nextElementSibling) L.push(x);
  if (L.length !== N.length || O.length !== N.length) return false;
  N.forEach((x, i) => patch(L[i], O[i], x)); return true;
}
let curActive = null, lastHash = null, loadT = null;
function page(html, active) {
  clearTimeout(loadT); document.documentElement.classList.remove("busy");
  curActive = active;
  renderHeader(active);
  const f = flashMsg ? `<div class="flash ${flashMsg.cat}">${esc(flashMsg.m)}</div>` : "";
  flashMsg = null;
  window.__ok = 1;
  keepArt();
  app.innerHTML = f + (S.profile ? mod1Banner(active) : "") + html;
  addEyes(app); heroArt(app); starTitle(app); reuseArt();
  window.scrollTo(0, 0);
  // Harakat faqat yangi sahifada: jonli o'yin xonasi kabi qayta chizilishlarda emas
  document.body.classList.toggle("in-quiz", /^#\/(quiz|vquiz|squiz|gquiz|lquiz|rquiz|kquiz|review\?go|trytest|live\/)/.test(location.hash));
  // Pastki menyu faqat beshta asosiy sahifada; bo'lim ichida o'rniga tepada «Orqaga» tugmasi turadi
  const [, p0 = "", p1] = location.hash.split("?")[0].split("/"), root = ["", "learn", "review", "friends", "profile"].includes(p0) && !p1 && !app.querySelector(".quiz,#quiz,.qcard");
  document.body.classList.toggle("has-tabs", !!S.profile && root); document.body.classList.toggle("sub", !!S.profile && !root);
  document.documentElement.style.setProperty("--hh", $(".top").offsetHeight + "px");
  const zoomed = zoomPage();
  if (lastHash !== location.hash) { lastHash = location.hash; if (!zoomed) fx.enter(app); fx.result(app); }
}
// Parol maydonlariga tugmasi: bosilsa yozilgan parol ko'rinadi
const EYE = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/></svg>`;
const EYE_OFF = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 19c-7 0-11-7-11-7a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19M14.12 14.12a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>`;
function addEyes(root) {
  root.querySelectorAll("input[type=password]").forEach(inp => {
    const w = document.createElement("span"); w.className = "pw-wrap";
    inp.replaceWith(w); w.append(inp);
    const b = document.createElement("button");
    b.type = "button"; b.className = "pw-eye"; b.innerHTML = EYE; b.title = t("pw_show"); b.setAttribute("aria-label", t("pw_show"));
    b.onclick = e => {
      e.preventDefault();
      const show = inp.type === "password";
      inp.type = show ? "text" : "password";
      b.innerHTML = show ? EYE_OFF : EYE; b.title = t(show ? "pw_hide" : "pw_show"); b.setAttribute("aria-label", b.title);
      b.classList.toggle("on", show);
    };
    w.append(b);
  });
}
// Yuklanish: avval tepada ingichka chiziq, faqat uzoqroq cho'zilsa torii animatsiyasi — sahifalar orasida miltillash bo'lmaydi
const loading = () => {
  clearTimeout(loadT); document.documentElement.classList.add("busy");
  loadT = setTimeout(() => { app.innerHTML = loader("", "ld-page"); scrollTo(0, 0);
    // Aloqa osilib qolsa cheksiz aylanmasin: tugma chiqadi, javob kelib qolsa sahifa baribir ochiladi
    loadT = setTimeout(() => { const l = app.querySelector(".ld-page"); if (!l) return; l.insertAdjacentHTML("beforeend", `<div class="center"><p class="muted">${t("slow_d")}</p><button type="button" class="btn primary" id="slow-r">${t("off_r")}</button></div>`); $("#slow-r").onclick = () => location.reload(); }, 9000);
  }, 450);
};
const errorPage = (msg, k = "無") => page(`<div class="card narrow center"><div class="big-kanji">${k}</div><p>${esc(msg)}</p><a class="btn" href="#/">${t("to_home")}</a></div>`);


// ---------------- Kirish / ro'yxatdan o'tish ----------------
addT({
  uz: { auth_about: "Yapon tilini noldan o'rganing: harflar, 112 ta kanji, video darslar va ovozli suhbat. Hammasi bepul.", nav_me: "Profil", hs_tests: "test", hs_rank: "-o'rin", um_lang: "Til", um_theme: "Mavzu" },
  en: { auth_about: "Learn Japanese from zero: letters, 112 kanji, video lessons and voice chat. All free.", nav_me: "Profile", hs_tests: "tests", hs_rank: "in the ranking", um_lang: "Language", um_theme: "Theme" },
  ru: { auth_about: "Японский с нуля: буквы, 112 кандзи, видеоуроки и голосовой чат. Всё бесплатно.", nav_me: "Профиль", hs_tests: "тестов", hs_rank: "место", um_lang: "Язык", um_theme: "Тема" },
});
function viewAuth(mode) {
  const reg = mode === "register";
  page(`
  <div class="auth">
    <div class="auth-scene"><p class="as-n">MIRAI <span lang="ja">未来</span></p><p class="as-t">${t("auth_about")}</p></div>
    <form class="card auth-card" id="authf">
      <h1>${reg ? t("register") : t("login")}</h1>
      <div id="autherr"></div>
      <label>${t("username")}<input name="username" autocomplete="username" required autofocus></label>
      <label>${t("password")}${reg ? ` <small>${t("min6")}</small>` : ""}<input type="password" name="password" autocomplete="${reg ? "new-password" : "current-password"}" required></label>
      ${reg ? `<label>${t("password2")}<input type="password" name="password2" autocomplete="new-password" required></label>` : ""}
      <button class="btn primary wide" id="authbtn">${reg ? t("create_profile") : t("login")}</button>
      ${reg ? "" : `<p class="forgot-l"><a href="#/forgot">${t("forgot_link")}</a></p>`}
      <p class="switch">${reg ? `${t("have_profile")} <a href="#/login">${t("login")}</a>` : `${t("no_profile")} <a href="#/register">${t("register_link")}</a>`}</p>
      <a class="btn ghost wide try-btn" href="#/try">${t("try_btn")}</a>
      ${installed() ? "" : `<p class="switch"><a href="#/app">${t("pwa_btn")}</a></p>`}
    </form>
  </div>`);
  const f = $("#authf"), err = m => { $("#autherr").innerHTML = `<div class="flash error">${esc(m)}</div>`; $("#authbtn").disabled = false; $("#authbtn").classList.remove("wait"); };
  f.onsubmit = async e => {
    e.preventDefault();
    const username = f.username.value.trim(), lc = username.toLowerCase(), pw = f.password.value;
    $("#authbtn").disabled = true; $("#authbtn").classList.add("wait");
    if (!USERNAME_RE.test(username)) return err(t("err_username"));
    try {
      const un = await getDoc(doc(db, "usernames", lc));
      if (reg) {
        if (pw.length < 6) return err(t("err_pw_short"));
        if (pw !== f.password2.value) return err(t("err_pw_mismatch"));
        if (un.exists()) return err(t("err_taken"));
        const email = `${lc}-${Math.random().toString(36).slice(2, 8)}@${EMAIL_DOMAIN}`;
        S.registering = true;
        let cred;
        try { cred = await createUserWithEmailAndPassword(auth, email, pw); }
        catch (e1) { S.registering = false; throw e1; }
        const uid = cred.user.uid, now = Date.now();
        const b = writeBatch(db);
        b.set(doc(db, "usernames", lc), { uid, email });
        b.set(doc(db, "users", uid), {
          username, username_lc: lc, email, isAdmin: lc === ADMIN_USERNAME.toLowerCase(), disabled: false,
          createdAt: now, lastSeen: now, attempts: 0, total: 0, correct: 0, mastered: 0, review: 0,
        });
        try { await b.commit(); }
        catch (e2) {
          console.error(e2); await deleteUser(cred.user).catch(() => {}); S.registering = false;
          return err(t("err_taken2"));
        }
        S.registering = false;
        flash(t("welcome", username));
        await onAuth(cred.user);
      } else {
        if (!un.exists()) return err(t("err_login"));
        await signInWithEmailAndPassword(auth, un.data().email, pw);
      }
    } catch (e) {
      console.error(e);
      const c = e.code || "";
      if (c.includes("invalid-credential") || c.includes("wrong-password") || c.includes("user-not-found")) err(t("err_login"));
      else if (c.includes("too-many-requests")) err(t("err_many"));
      else if (c.includes("network")) err(t("err_network"));
      else err(t("error") + ": " + (e.message || c));
    }
  };
}

function viewPassword() {
  page(`<form class="card narrow" id="pwf"><h1>${t("change_pw")}</h1><div id="pwerr"></div>
    <label>${t("pw_current")}<input type="password" name="old" required autocomplete="current-password"></label>
    <label>${t("pw_new")}<input type="password" name="n1" required autocomplete="new-password"></label>
    <label>${t("pw_new2")}<input type="password" name="n2" required autocomplete="new-password"></label>
    <button class="btn primary wide">${t("save")}</button></form>`);
  const f = $("#pwf"), err = m => $("#pwerr").innerHTML = `<div class="flash error">${esc(m)}</div>`;
  f.onsubmit = async e => {
    e.preventDefault();
    if (f.n1.value.length < 6) return err(t("err_pw_short"));
    if (f.n1.value !== f.n2.value) return err(t("err_pw_mismatch"));
    try {
      await reauthenticateWithCredential(S.user, EmailAuthProvider.credential(S.user.email, f.old.value));
      await updatePassword(S.user, f.n1.value);
      flash(t("pw_changed")); go("#/");
    } catch (e) { err((e.code || "").includes("credential") || (e.code || "").includes("wrong-password") ? t("err_pw_current") : t("error") + ": " + e.message); }
  };
}

// ---------------- Bosh sahifa ----------------
async function viewHome() {
  loading();
  const me = S.profile;
  const [ks, recentSnap, topSnap] = await Promise.all([
    loadKstats(),
    getDocs(query(collection(db, "users", S.user.uid, "attempts"), orderBy("createdAt", "desc"), limit(5))),
    getDocs(query(collection(db, "users"), orderBy("mastered", "desc"), limit(15))),
  ]);
  const ov = overview(ks);
  const recent = recentSnap.docs.map(d => ({ id: d.id, ...d.data() }));
  const top = topSnap.docs.map(d => d.data()).filter(u => u.attempts > 0 && !u.disabled)
    .sort((a, b) => (b.mastered - a.mastered) || (b.correct - a.correct)).slice(0, 10);
  const modeInfo = {
    k2h: ["日", "にち・ひ"], h2k: ["にち・ひ", "日"], p2k: [ic("sun"), "日"], k2m: ["日", t("demo_day")], mix: [ic("mix"), ""],
  };
  page(`
  <section class="hero">
    <div><h1>${t("nav_kanji")} <span class="h-jp" lang="ja">漢字</span></h1><p class="muted">${t("home_sub")}</p></div>
    <div class="kpis">
      <div class="kpi"><b>${ov.mastered}<small>/112</small></b><span>${t("mastered")}</span></div>
      <div class="kpi"><b>${ov.acc}<small>%</small></b><span>${t("accuracy")}</span></div>
      <div class="kpi"><b>${me.attempts || 0}</b><span>${t("tests_done")}</span></div>
    </div>
  </section>
  ${ov.review.length ? `
  <a class="review-banner" href="#/quiz?review=1&mode=mix&opts=8&n=112">
    <div class="rb-kanji">${ov.review.slice(0, 12).map(k => `<span>${k.k}</span>`).join("")}${ov.review.length > 12 ? `<em>+${ov.review.length - 12}</em>` : ""}</div>
    <div class="rb-text"><b>${t("work_mistakes")}</b><span>${t("kanji_mistakes_n", ov.review.length)}</span></div>
    <span class="btn primary">${t("start")}</span>
  </a>` : ""}
  <form class="card setup" id="setup">
    <div class="setup-head"><h2>1. ${t("units")}</h2>
      <div class="quick"><button type="button" data-sel="all" class="chip-btn">${t("all")}</button><button type="button" data-sel="1-5" class="chip-btn">1–5</button><button type="button" data-sel="6-10" class="chip-btn">6–10</button><button type="button" data-sel="none" class="chip-btn ghost">${t("clear")}</button></div>
    </div>
    <div class="units">${ov.units.map((u, i) => `
      <label class="unit"><input type="checkbox" name="u" value="${u.u}" ${i === 0 ? "checked" : ""}>
        <span class="unit-box">
          <span class="unit-top"><b>${t("unit")} ${u.u}</b><small>${t("n_items", u.n)}</small></span>
          <span class="unit-k">${UNIT_IDS[u.u].slice(0, 7).map(i => KMAP[i].k).join("")}${UNIT_IDS[u.u].length > 7 ? "…" : ""}</span>
          <span class="bar"><i style="width:${pct(u.mastered, u.n)}%"></i></span>
          <span class="unit-foot">${u.mastered}/${u.n} ${t("mastered")}${u.review ? ` · <em>${t("n_mistakes", u.review)}</em>` : ""}</span>
        </span></label>`).join("")}
    </div>
    <h2>2. ${t("q_type")}</h2>
    <div class="modes">${MODE_KEYS.map(key => `
      <label class="mode"><input type="radio" name="mode" value="${key}" ${key === "mix" ? "checked" : ""}>
        <span class="mode-box"><span class="mode-demo"><b>${modeInfo[key][0]}</b>${modeInfo[key][1] ? `<i>→</i><b>${modeInfo[key][1]}</b>` : ""}</span>
        <strong>${modeName(key)}</strong><small>${t("kmd_" + key)}</small></span></label>`).join("")}
    </div>
    <div class="two">
      <div><h2>3. ${t("n_options")}</h2>
        <div class="seg">${[4, 6, 8, 10, 12].map(n => `<label><input type="radio" name="opts" value="${n}" ${n === 8 ? "checked" : ""}><span>${n}</span></label>`).join("")}</div>
        <p class="hint">${t("opts_hint")}</p></div>
      <div><h2>4. ${t("n_questions")}</h2>
        <div class="seg">${[[10, "10"], [20, "20"], [30, "30"], [50, "50"], [112, t("all")]].map(([n, l]) => `<label><input type="radio" name="n" value="${n}" ${n === 20 ? "checked" : ""}><span>${l}</span></label>`).join("")}</div>
        <p class="hint">${t("nq_hint")}</p></div>
    </div>
    <div class="setup-go"><span id="sel-info" class="muted"></span><button class="btn primary big" id="go">${t("start_test")}</button></div>
  </form>
  <div class="two">
    <section class="card"><h2>${t("recent_tests")}</h2>
      ${recent.length ? `<table class="tbl">${recent.map(a => `<tr>
        <td><a href="#/result/${S.user.uid}/${a.id}">${fmtDt(a.createdAt)}</a></td>
        <td>${esc(attLabel(a))}</td>
        <td class="r"><span class="score ${scoreCls(a.correct, a.total)}">${a.correct}/${a.total}</span></td></tr>`).join("")}</table>`
      : `<p class="muted">${t("no_tests_yet")}</p>`}
    </section>
    <section class="card"><h2>${t("rating")}</h2>
      ${top.length ? `<table class="tbl">${top.map((x, i) => `<tr class="${x.username === me.username ? "me" : ""}">
        <td class="rank">${i + 1}</td><td>${esc(x.username)}</td>
        <td class="r"><b>${x.mastered}</b> <small class="muted">kanji · ${pct(x.correct, x.total)}%</small></td></tr>`).join("")}</table>`
      : `<p class="muted">${t("rating_empty")}</p>`}
    </section>
  </div>`, "kanji");

  const form = $("#setup"), boxes = [...form.querySelectorAll("input[name=u]")];
  try {
    const saved = JSON.parse(localStorage.getItem("kanjiSetup") || "null");
    if (saved) {
      boxes.forEach(b => b.checked = saved.u.includes(b.value));
      ["mode", "opts", "n"].forEach(k => { const el = form.querySelector(`input[name=${k}][value="${saved[k]}"]`); if (el) el.checked = true; });
    }
  } catch (e) {}
  const upd = () => {
    const sel = boxes.filter(b => b.checked).map(b => +b.value);
    const cnt = sel.reduce((s, u) => s + UNIT_IDS[u].length, 0);
    $("#sel-info").textContent = sel.length ? t("sel_units", sel.length, cnt) : t("pick_unit");
    $("#go").disabled = !sel.length;
  };
  form.querySelectorAll("[data-sel]").forEach(b => b.onclick = () => {
    const v = b.dataset.sel;
    boxes.forEach(x => { const u = +x.value; x.checked = v === "all" || (v === "1-5" && u <= 5) || (v === "6-10" && u >= 6); });
    upd();
  });
  form.onchange = upd;
  form.onsubmit = e => {
    e.preventDefault();
    const fd = new FormData(form), u = fd.getAll("u");
    try { localStorage.setItem("kanjiSetup", JSON.stringify({ u, mode: fd.get("mode"), opts: fd.get("opts"), n: fd.get("n") })); } catch (e2) {}
    go(`#/quiz?u=${u.join(",")}&mode=${fd.get("mode")}&opts=${fd.get("opts")}&n=${fd.get("n")}`);
  };
  upd();
}


// ---------------- Asosiy sahifa (hub): bo'limlar + liderlar ----------------
const FORM_URL = "https://docs.google.com/forms/d/e/1FAIpQLScRHQaIzMTQvO6BI21BFxOAA8Tra7fcvfBgtXlNr7_QSgtC5w/viewform?usp=publish-editor";
const fmtTime = sec => { const m = Math.round((sec || 0) / 60); return m >= 60 ? t("t_hm", Math.floor(m / 60), m % 60) : t("t_m", m); };
// Ball tizimi (v2) matnlari
addT({
  uz: {
    lb_d_overall: "Top 10 — jami ball bo'yicha. Ball har bir to'g'ri javob uchun beriladi: qiyin usul, yangi mavzu va yuqori aniqlik ko'proq ball olib keladi. Top 3 ga kirganlar prefiks oladi, 1 hafta 1-o'rinda turgan — oltin nom!",
    lb_d_kanji: "Kanji bo'yicha top 5 — kanji testlaridan yig'ilgan ball bo'yicha.", lb_d_vocab: "Lug'at bo'yicha top 5 — ball bo'yicha.", lb_d_sent: "Gaplar bo'yicha top 5 — ball bo'yicha.",
    lb_d_read: "O'qish bo'yicha top 5 — ball bo'yicha.", lb_d_listen: "Tinglash bo'yicha top 5 — ball bo'yicha.", lb_d_gram: "Grammatika bo'yicha top 5 — ball bo'yicha.",
    pts_how: "Ball qanday hisoblanadi?", res_pts: "+{0} ball",
    pts_rules: "<p>Har bir <b>to'g'ri javob</b> — 10 ball, keyin ko'paytiriladi:</p><ul><li><b>Javob usuli:</b> klaviaturada yozish ×1.8–2, so'z terish ×1.5, o'qilishni topish ×1.2–1.25, variant tanlash ×1.</li><li><b>Mavzu:</b> yangi mavzular qimmatroq — 1-mavzu ×0.75 … 12-mavzu ×1.25.</li><li><b>Variantlar soni:</b> 4 ta ×1, 6 ta ×1.1, 8 ta ×1.2 (○/× ×0.8).</li><li><b>Tinglash:</b> ★ ×1, ★★ ×1.25, ★★★ ×1.5. <b>O'qish:</b> matn qiyinligi va vaqt (5 daqiqa ×1.2).</li><li><b>O'zlashtirilgan</b> (ketma-ket 3 marta to'g'ri topilgan) narsa ×0.6 — yangisini o'rganish foydaliroq.</li><li><b>Aniqlik:</b> test balli ×(0.4 + 0.6 × aniqlik); 90% va undan yuqori bo'lsa +10% bonus. Tavakkal bosish foyda bermaydi.</li></ul><p>Ko'p savolli test — ko'p ball: 50 savollik test 5 savollikdan 10 barobar ko'p beradi.</p>",
  },
  en: {
    lb_d_overall: "Top 10 — by total points. Points are given for every correct answer: harder methods, newer lessons and higher accuracy earn more. The top 3 earn a prefix; a week at #1 earns a golden name!",
    lb_d_kanji: "Kanji top 5 — by points from kanji tests.", lb_d_vocab: "Vocabulary top 5 — by points.", lb_d_sent: "Sentences top 5 — by points.",
    lb_d_read: "Reading top 5 — by points.", lb_d_listen: "Listening top 5 — by points.", lb_d_gram: "Grammar top 5 — by points.",
    pts_how: "How are points calculated?", res_pts: "+{0} points",
    pts_rules: "<p>Every <b>correct answer</b> = 10 points, then multiplied:</p><ul><li><b>Answer method:</b> typing ×1.8–2, building a sentence ×1.5, readings ×1.2–1.25, choosing ×1.</li><li><b>Lesson:</b> newer lessons are worth more — lesson 1 ×0.75 … lesson 12 ×1.25.</li><li><b>Number of options:</b> 4 ×1, 6 ×1.1, 8 ×1.2 (○/× ×0.8).</li><li><b>Listening:</b> ★ ×1, ★★ ×1.25, ★★★ ×1.5. <b>Reading:</b> text difficulty and time limit (5 min ×1.2).</li><li><b>Already mastered</b> items (3 correct in a row) ×0.6 — learning new things pays more.</li><li><b>Accuracy:</b> test score ×(0.4 + 0.6 × accuracy); 90%+ gives a +10% bonus. Random clicking doesn't pay.</li></ul><p>More questions — more points: a 50-question test gives 10× a 5-question one.</p>",
  },
  ru: {
    lb_d_overall: "Топ-10 — по сумме баллов. Баллы даются за каждый верный ответ: сложный способ, новые уроки и высокая точность приносят больше. Топ-3 получают префикс, неделя на 1-м месте — золотое имя!",
    lb_d_kanji: "Топ-5 по кандзи — по баллам за тесты кандзи.", lb_d_vocab: "Топ-5 по словам — по баллам.", lb_d_sent: "Топ-5 по предложениям — по баллам.",
    lb_d_read: "Топ-5 по чтению — по баллам.", lb_d_listen: "Топ-5 по аудированию — по баллам.", lb_d_gram: "Топ-5 по грамматике — по баллам.",
    pts_how: "Как считаются баллы?", res_pts: "+{0} баллов",
    pts_rules: "<p>Каждый <b>верный ответ</b> = 10 баллов, затем умножается:</p><ul><li><b>Способ ответа:</b> ввод с клавиатуры ×1.8–2, сборка предложения ×1.5, чтения ×1.2–1.25, выбор ×1.</li><li><b>Урок:</b> новые уроки ценнее — урок 1 ×0.75 … урок 12 ×1.25.</li><li><b>Число вариантов:</b> 4 ×1, 6 ×1.1, 8 ×1.2 (○/× ×0.8).</li><li><b>Аудирование:</b> ★ ×1, ★★ ×1.25, ★★★ ×1.5. <b>Чтение:</b> сложность текста и лимит времени (5 мин ×1.2).</li><li><b>Уже освоенное</b> (3 раза подряд верно) ×0.6 — учить новое выгоднее.</li><li><b>Точность:</b> балл теста ×(0.4 + 0.6 × точность); от 90% — бонус +10%. Случайные нажатия не окупаются.</li></ul><p>Больше вопросов — больше баллов: тест из 50 вопросов даёт в 10 раз больше, чем из 5.</p>",
  },
});
const kd = (u, k) => ({ n: 0, q: 0, c: 0, p: 0, ...((u.kinds && u.kinds[k]) || {}) });
const totQ = u => Object.values(u.kinds || {}).reduce((s, k) => s + (k.q || 0), 0);
const totC = u => Object.values(u.kinds || {}).reduce((s, k) => s + (k.c || 0), 0);
const countMastered = ks => Object.values(ks || {}).filter(s => s.s >= MASTER_STREAK && !s.rv).length;
async function loadMeta(name) { try { const s = await getDoc(doc(db, "users", S.user.uid, "meta", name)); return s.exists() ? (s.data().k || {}) : {}; } catch (e) { return {}; } }

// Prefiks (laqab) va oltin nom
const PFX_COLORS = ["#D73A31", "#E0728A", "#E8833A", "#3F8A5F", "#2A8C8C", "#3B6FD8", "#7B52C9", "#5E5A54"];
const pfxColor = c => PFX_COLORS.includes(c) ? c : PFX_COLORS[0];
// Har bir kategoriya bo'yicha hozirgi 1-o'rin egasining nikidan keyin mos stiker
const LEAD_STK = { overall: "flame", kanji: "brush", vocab: "books", sent: "text", read: "book", listen: "ears", gram: "puzzle" };
let LEADERS = {};
function setLeaders(B) {
  LEADERS = {};
  Object.keys(LEAD_STK).forEach(k => { const u = (B[k] || [])[0]; if (u) (LEADERS[u.uid] = LEADERS[u.uid] || []).push(k); });
}
const leadHTML = u => (LEADERS[u.uid] || []).map(k => `<span class="lead-stk" title="${esc(t("lead_t", t(k === "overall" ? "lb_overall" : "nav_" + k)))}">${ic(LEAD_STK[k])}</span>`).join("");
function nameHTML(u) {
  const pf = u.prefix && u.top3 ? `<span class="pfx" style="--pc:${pfxColor(u.pfxColor)}">${esc(u.prefix)}</span>` : "";
  const nm = u.gold && u.goldOn ? `<span class="gold-name">${esc(u.username)}</span>` : esc(u.username);
  return pf + nm + leadHTML(u);
}

function boards(users) {
  // Ball tizimi v2: umumiy — jami ball, bo'limlar — shu bo'limdagi ball (scoring.js)
  const act = users.filter(u => !u.disabled && !u.moved && (u.pts || 0) > 0);
  const overall = act.slice().sort((a, b) => (b.pts || 0) - (a.pts || 0) || totC(b) - totC(a));
  const cat = k => act.filter(u => kd(u, k).p > 0).sort((a, b) => kd(b, k).p - kd(a, k).p || kd(b, k).c - kd(a, k).c);
  return { overall, kanji: cat("kanji"), vocab: cat("vocab"), sent: cat("sent"), read: cat("read"), listen: cat("listen"), gram: cat("gram") };
}
const MEDAL = [1, 2, 3].map(n => `<span class="medal m${n}">${n}</span>`);
function boardHTML(key, list) {
  const top = key === "overall" ? 10 : 5;
  const meIdx = list.findIndex(u => u.uid === S.user.uid);
  const row = (u, i) => {
    const k = kd(u, key);
    const val = key === "overall"
      ? `<td class="r"><b>${(u.pts || 0).toLocaleString()}</b><small>${t("lb_points")}</small></td><td class="r hide-m">${totQ(u)}<small>${t("lb_q")}</small></td><td class="r">${pct(totC(u), totQ(u))}%</td>`
      : key === "kanji"
        ? `<td class="r"><b>${k.p.toLocaleString()}</b><small>${t("lb_points")}</small></td><td class="r hide-m">${u.mastered || 0}<small>/112</small></td><td class="r">${pct(k.c, k.q)}%</td>`
        : `<td class="r"><b>${k.p.toLocaleString()}</b><small>${t("lb_points")}</small></td><td class="r hide-m">${k.q}<small>${t("lb_q")}</small></td><td class="r">${pct(k.c, k.q)}%</td>`;
    return `<tr class="${u.uid === S.user.uid ? "me" : ""}"><td class="rank">${MEDAL[i] || i + 1}</td><td class="lb-name"><a href="#/u/${u.uid}" class="ulink">${avaHTML(u, "xs")}${dotHTML(u)}${nameHTML(u)}</a></td>${val}</tr>`;
  };
  const head = key === "kanji"
    ? `<tr><th></th><th></th><th class="r">${t("lb_h_points")}</th><th class="r hide-m">${t("mastered")}</th><th class="r">${t("accuracy")}</th></tr>`
    : `<tr><th></th><th></th><th class="r">${t("lb_h_points")}</th><th class="r hide-m">${t("lb_h_q")}</th><th class="r">${t("accuracy")}</th></tr>`;
  if (!list.length) return `<p class="muted lb-empty">${t("lb_empty")}</p>`;
  return `<p class="muted lb-desc">${t("lb_d_" + key)}</p>
    <div class="tbl-wrap"><table class="tbl lb">${head}${list.slice(0, top).map(row).join("")}
    ${meIdx >= top ? `<tr class="lb-gap"><td colspan="5">⋯</td></tr>${row(list[meIdx], meIdx)}` : ""}</table></div>
    ${meIdx < 0 ? `<p class="muted small lb-you">${t("lb_not_yet")}</p>` : ""}
    <details class="pts-help"><summary>${t("pts_how")}</summary><div>${t("pts_rules")}</div></details>`;
}

// Admin kirganda: hali yig'ilmagan foydalanuvchilar statistikasini (bo'limlar, vaqt) eski testlardan to'ldirish
let backfillDone = false;
async function adminBackfill(users, onDone) {
  if (backfillDone || !S.profile.isAdmin) return;
  backfillDone = true;
  const todo = users.filter(u => (u.statsV || 0) < SCORE_V && (u.attempts || 0) > 0 && u.uid !== S.user.uid && !u.moved && rankOf(u) < rankOf(S.profile));
  let changed = 0;
  for (const u of todo) {
    try {
      const snap = await getDocs(collection(db, "users", u.uid, "attempts"));
      const all = snap.docs.map(d => d.data());
      const { kinds, pts } = recomputeAll(all);
      const upd = { kinds, pts, statsV: SCORE_V };
      if (!u.statsV) {
        let time = 0, last = 0; const days = new Set();
        all.forEach(a => { time += a.duration || 0; if (a.createdAt) { const dt = new Date(a.createdAt); days.add(dt.toDateString()); last = Math.max(last, a.createdAt); } });
        const ld = last ? new Date(last) : new Date();
        Object.assign(upd, { time: Math.max(time, u.time || 0), days: Math.max(days.size, 1),
          lastDay: `${ld.getFullYear()}-${String(ld.getMonth() + 1).padStart(2, "0")}-${String(ld.getDate()).padStart(2, "0")}` });
      }
      await updateDoc(doc(db, "users", u.uid), upd);
      Object.assign(u, upd); changed++;
    } catch (e) { console.warn("backfill", u.username, e); }
  }
  if (changed && onDone) onDone();
}

// Reyting kuzatuvi: top 3 ga kirish (prefiks huquqi) va 1-o'rinda 1 hafta turish (oltin nom)
async function trackRanks(B) {
  const me = S.profile, uref = doc(db, "users", S.user.uid);
  const idx = B.overall.findIndex(u => u.uid === S.user.uid);
  if (idx >= 0 && idx < 3 && !me.top3) { await updateDoc(uref, { top3: true }); me.top3 = true; renderHeader(curActive); }
  const leader = B.overall[0]; if (!leader) return;
  const ref = doc(db, "board", "top1");
  const snap = await getDoc(ref); const d = snap.exists() ? snap.data() : null; const now = Date.now();
  if (!d || d.uid !== leader.uid) await setDoc(ref, { uid: leader.uid, since: now, name: leader.username });
  else if (leader.uid === S.user.uid && now - d.since >= 7 * 864e5 && !me.gold) { await updateDoc(uref, { gold: true }); me.gold = true; }
}
function pendingReward() {
  const me = S.profile;
  if (me.gold && !me.goldAsked) return showGold();
  let later = false; try { later = !!sessionStorage.getItem("pfxLater"); } catch (e) {}
  if (me.top3 && !me.prefix && !me.pfxAsked && !later) return showPrefix(true);
}

const hubLoad = () => Promise.all([getDocs(collection(db, "users")), loadKstats(), loadMeta("vstats"), loadMeta("sstats"), loadMeta("rstats"), loadMeta("gstats"), loadMeta("lstats"), loadMeta("kanastats"), loadDaily(), atMost(treeBanner(), 3000, ""), loadFav()]);
// Bosh sahifa: oldin ochilgan bo'lsa, o'sha holati darrov chiqadi, yangi ma'lumot kelgach faqat farqi bo'lsa qayta chiziladi
let hubPre = null, hubMem = null, hubNo = 0;
const onHub = () => /^(#\/?)?$/.test(location.hash);
async function viewHub() {
  const no = ++hubNo, uid = S.user.uid, mem = hubMem && hubMem.uid === uid && Date.now() - hubMem.at < 6e5 ? hubMem.d : null;
  const html = mem ? await drawHub(mem) : (loading(), "");
  const pre = hubPre; hubPre = null;
  let d; try { d = await (pre || hubLoad()); } catch (e) { if (mem) return console.warn("hub", e); throw e; }
  if (!S.user || S.user.uid !== uid) return;
  hubMem = { uid, at: Date.now(), d };
  if (no === hubNo && onHub()) await drawHub(d, true, html);
}
async function drawHub(d, fresh = false, old = "") {
  const me = S.profile;
  const [usnap, ks, vs, ss, rs, gs, ls, ka, daily, trH, favDb] = d, fav = await loadFav().catch(() => favDb);
  const due = (await loadDue({ kanji: ks, vocab: vs, kana: ka })).list.length;
  const users = usnap.docs.map(d => ({ uid: d.id, ...d.data() }));
  let B = boards(users); setLeaders(B);
  const myRank = B.overall.findIndex(u => u.uid === S.user.uid) + 1;
  const read = Object.keys(rs).filter(id => READINGS.some(r => r.id === id)).length;
  const secs = [
    ["kana", "あ", t("nav_kana"), t("hub_kana_d"), `${countMastered(ka)}/${KANA.length} ${t("mastered")}`, countMastered(ka) / KANA.length],
    ...(talkOn() ? [["talk", "話", t("nav_talk"), t("tk_d"), "", -1]] : []),
    ["kanji", "漢字", t("nav_kanji"), t("hub_kanji_d"), `${countMastered(ks)}/112 ${t("mastered")}`, countMastered(ks) / 112],
    ["vocab", "語彙", t("nav_vocab"), t("hub_vocab_d", VOCAB_N), `${countMastered(vs)}/${VOCAB_N} ${t("mastered")}`, countMastered(vs) / VOCAB_N],
    ["sent", "文", t("nav_sent"), t("hub_sent_d", SENT_N), `${countMastered(ss)}/${SENT_N} ${t("mastered")}`, countMastered(ss) / SENT_N],
    ["read", "読解", t("nav_read"), t("hub_read_d", READINGS.length), `${read}/${READINGS.length} ${t("r_done")}`, read / READINGS.length],
    ["listen", "聴解", t("nav_listen"), t("hub_listen_d", LISTEN.length), `${countMastered(ls)}/${LISTEN.length} ${t("mastered")}`, countMastered(ls) / LISTEN.length],
    ["gram", "文法", t("nav_gram"), t("hub_gram_d", GQ.length), `${countMastered(gs)}/${GQ.length} ${t("mastered")}`, countMastered(gs) / GQ.length],
    ["live", "対戦", t("nav_live"), t("hub_live_d"), t("hub_online_n", users.filter(u => isOnline(u) && !u.disabled).length), -1],
    ["history", "成績", t("nav_history"), t("hub_hist_d"), t("hub_tests_n", me.attempts || 0), -1],
  ];
  if (me.isAdmin) secs.push(["admin", "管理", t("nav_admin"), t("hub_admin_d", users.length), "", -1]);
  const tabs = [["overall", "総合", t("lb_overall")], ["kanji", "漢字", t("nav_kanji")], ["vocab", "語彙", t("nav_vocab")], ["sent", "文", t("nav_sent")],
    ["read", "読解", t("nav_read")], ["listen", "聴解", t("nav_listen")], ["gram", "文法", t("nav_gram")]];
  let curTab = "overall";
  // Yulduzcha qo'yilgan bo'limlar (oxirgi belgilangani birinchi) eng tepada chiqadi
  const favs = fav.slice(), favSecs = favs.map(k => secs.find(x => x[0] === k)).filter(Boolean);
  const learnCard = `<a class="card learn-hero acard" href="#/learn"${tint("learn")}>
    <span class="lh-b"><b>${t("nav_learn")} <i class="jp">学ぶ</i></b><small>${t("hub_learn_d")}</small>
      <span class="btn primary">${t("hub_learn_go")}</span></span>
    ${art("learn", "", true)}
  </a>`;
  const secCard = ([k, j, title, d, prog, f]) => `
    <a class="card hub-card acard" href="#/${k}"${tint(k)}>
      <span class="hc-t">${esc(title)}</span>
      <span class="hc-k">${j}</span>
      <span class="hc-d">${esc(d)}</span>
      <span class="hc-f"><span class="hc-p ${prog ? "" : "m-only"}">${prog ? esc(prog).replace(/^(\d+\/\d+) (.+)$/, "<b>$1</b> <i>$2</i>") : esc(d)}</span>${f >= 0 ? `<span class="bar"><i style="width:${Math.round(f * 100)}%"></i></span>` : ""}</span>
      ${art(k)}
    </a>`;
  const html = `
  <section class="hub-scene">
    <h1><small lang="ja">おかえり</small>${nameHTML(me)}</h1>
    <p class="hs-st"><span><b>${(me.pts || 0).toLocaleString()}</b> ${t("lb_points")}</span><span><b>${me.attempts || 0}</b> ${t("hs_tests")}</span>${myRank ? `<span><b>${myRank}</b>${t("hs_rank").startsWith("-") ? "" : " "}${t("hs_rank")}</span>` : ""}</p>
    ${me.top3 ? `<button type="button" class="link-btn" id="pfx-edit">${me.prefix ? t("pfx_menu") : t("pfx_set")}</button>` : ""}
  </section>
  ${todayHTML(daily, due)}
  ${searchBox()}
  ${favs.includes("learn") ? learnCard : ""}
  ${favSecs.length ? `${favHead()}<div class="hub-grid c5 fav-grid" style="--n:${Math.min(5, favSecs.length)}">${favSecs.map(secCard).join("")}</div>` : ""}
  ${favs.includes("learn") ? "" : learnCard}
  <div class="hub-grid c5" id="secs">${secs.filter(x => !favs.includes(x[0])).map(secCard).join("")}</div>
  <div class="hub-more">
  ${trH}
  ${appStrip()}
  ${!me.fbDone ? `<button type="button" class="fb-strip" id="fb-strip">${art("contact", "strip-art")}<span><b>${t("fb_strip_t")}</b><small>${t("fb_strip_d")}</small></span><span class="btn sm primary">${t("fb_open")}</span></button>` : ""}
  ${!trH && WINTER && localStorage.getItem("nyHide") !== String(new Date().getFullYear() + (NEWYEAR ? 0 : 1)) ? `<div class="ny-strip" id="ny-strip">
    <span><b>${NEWYEAR ? "あけましておめでとう！" : "よいお年を！"}</b><small>${t(NEWYEAR ? "ny_after" : "ny_before")}</small></span>
    <button type="button" class="ny-x" id="ny-x" aria-label="${t("ap_x")}">${ic("x")}</button></div>` : ""}
  </div>
  <section class="card lb-card">
    <div class="sec-head"><h2>${t("lb_title")} </h2></div>
    <div class="lb-tabs2" id="lbtabs">${tabs.map(([k, j, l], i) => `<button type="button" data-k="${k}" class="${i ? "" : "on"}"><b>${j}</b><span>${esc(l)}</span></button>`).join("")}</div>
    <div id="lb">${boardHTML("overall", B.overall)}</div>
  </section>`;
  if (html !== old && !(old && app.contains(document.activeElement) && document.activeElement.matches("input"))) {
  if (!old || !patchHub(old, html)) {
    const y = scrollY, fl = old && app.querySelector(":scope > .flash");
    page(html, "hub");
    if (old) { scrollTo(0, y); if (fl) app.prepend(fl); }
  }
  $("#lbtabs").onclick = e => {
    const a = e.target.closest("[data-k]"); if (!a) return;
    curTab = a.dataset.k;
    $("#lbtabs").querySelectorAll("button").forEach(x => x.classList.toggle("on", x === a));
    $("#lb").innerHTML = boardHTML(curTab, B[curTab]);
  };
  wireToday(due); wireSearchBox(app);
  wireStrip();
  const st = $("#fb-strip"); if (st) st.onclick = () => showFeedback(true);
  const nx = $("#ny-x"); if (nx) nx.onclick = () => { localStorage.setItem("nyHide", String(new Date().getFullYear() + (NEWYEAR ? 0 : 1))); $("#ny-strip").remove(); };
  const pe = $("#pfx-edit"); if (pe) pe.onclick = () => showPrefix(false);
  }
  if (!fresh) return html;
  setTimeout(checkTalk, 2500);
  adminBackfill(users, () => { B = boards(users); setLeaders(B); const el = $("#lb"); if (el) el.innerHTML = boardHTML(curTab, B[curTab]); });
  try { await trackRanks(B); pendingReward(); } catch (e) { console.warn("ranks", e); }
  checkReplies();
  if (me.isAdmin) loadMessages().then(ms => { const n = ms.filter(m => m.st === "new").length; if (n && location.hash.replace(/^#\/?$/, "") === "") { const a = document.createElement("a"); a.className = "reply-note"; a.href = "#/admin"; a.textContent = t("ct_admin_n", n); $("#app").prepend(a); } });
  setTimeout(maybePhotoTip, 1200);
}

function showPrefix(congrats) {
  const me = S.profile;
  document.getElementById("pfxm")?.remove();
  const cur = pfxColor(me.pfxColor);
  const m = document.createElement("div");
  m.className = "modal pfxm"; m.id = "pfxm";
  m.innerHTML = `<div class="modal-bg" data-x></div>
    <div class="modal-box fb-box pfx-box" role="dialog" aria-modal="true">
      ${congrats ? `<div class="kicker jp center">おめでとう</div><h2 class="center">${t("pfx_congrats_t", esc(me.username))}</h2><p class="center">${t("pfx_congrats")}</p>`
        : `<div class="fb-top"><span class="fb-seal">称</span><div><div class="kicker jp">称号</div><h2>${t("pfx_edit_t")}</h2></div></div>`}
      <label class="pfx-lab">${t("pfx_text")}<input id="pfx-in" maxlength="14" value="${esc(me.prefix || "")}" placeholder="${t("pfx_ph")}" autocomplete="off"></label>
      <div class="pfx-lab">${t("pfx_color")}</div>
      <div class="pfx-colors">${PFX_COLORS.map(c => `<label><input type="radio" name="pc" value="${c}" ${c === cur ? "checked" : ""}><span style="--pc:${c}"></span></label>`).join("")}</div>
      ${me.gold ? `<label class="toggle pfx-goldt"><input type="checkbox" id="pfx-gold" ${me.goldOn ? "checked" : ""}> ${t("pfx_gold_on")}</label>` : `<p class="muted small">${t("pfx_gold_hint")}</p>`}
      <div class="pfx-prev"><span class="muted small">${t("pfx_preview")}:</span> <span class="lb-name" id="pfx-prev"></span></div>
      <div class="fb-actions">
        <button type="button" class="btn primary" id="pfx-save">${t("save")}</button>
        ${me.prefix ? `<button type="button" class="btn ghost" id="pfx-del">${t("pfx_remove")}</button>` : ""}
        <button type="button" class="btn ghost" data-x>${congrats ? t("fb_later") : t("close")}</button>
      </div>
    </div>`;
  document.body.append(m);
  const inp = $("#pfx-in", m);
  const val = () => ({ prefix: inp.value.trim().slice(0, 14), pfxColor: (m.querySelector("input[name=pc]:checked") || {}).value || PFX_COLORS[0], goldOn: me.gold ? !!($("#pfx-gold", m) || {}).checked : false });
  const prev = () => { const v = val(); $("#pfx-prev", m).innerHTML = nameHTML({ ...me, ...v, prefix: v.prefix || "", top3: true }); };
  m.addEventListener("input", prev); m.addEventListener("change", prev); prev();
  m.querySelectorAll("[data-x]").forEach(x => x.onclick = () => { if (congrats) { try { sessionStorage.setItem("pfxLater", "1"); } catch (e) {} } m.remove(); });
  const save = async v => {
    try { await updateDoc(doc(db, "users", S.user.uid), { ...v, pfxAsked: true }); Object.assign(me, v, { pfxAsked: true }); m.remove(); flash(t("pfx_saved")); route(); }
    catch (e) { alert(t("error") + ": " + e.message); }
  };
  $("#pfx-save", m).onclick = () => save(val());
  const del = $("#pfx-del", m); if (del) del.onclick = () => save({ prefix: "", goldOn: val().goldOn });
  setTimeout(() => inp.focus(), 50);
}
function showGold() {
  const me = S.profile;
  const m = document.createElement("div");
  m.className = "modal pfxm"; m.id = "pfxm";
  m.innerHTML = `<div class="modal-bg"></div>
    <div class="modal-box fb-box pfx-box gold-box" role="dialog" aria-modal="true">
      <div class="kicker jp center">チャンピオン</div>
      <h2 class="center">${t("gold_t")}</h2><p class="center">${t("gold_text")}</p>
      <div class="pfx-prev center"><span class="lb-name">${nameHTML({ ...me, goldOn: true })}</span></div>
      <div class="fb-actions"><button type="button" class="btn primary" id="g-on">${t("gold_on")}</button><button type="button" class="btn ghost" id="g-off">${t("gold_off")}</button></div>
    </div>`;
  document.body.append(m);
  const set = async on => {
    try { await updateDoc(doc(db, "users", S.user.uid), { goldOn: on, goldAsked: true }); Object.assign(me, { goldOn: on, goldAsked: true }); } catch (e) { console.warn(e); }
    m.remove(); route();
  };
  $("#g-on", m).onclick = () => set(true); $("#g-off", m).onclick = () => set(false);
}

// ---------------- Fikr bildirish (Google Forma) ----------------
let fbShown = false;
function maybeFeedback() {
  if (location.hash.startsWith("#/talk")) return;   // suhbatni bo'lmaslik uchun
  if (fbShown || !S.profile || S.profile.fbDone || document.getElementById("pfxm")) return;
  if (/^#\/(quiz|vquiz|squiz|rquiz|gquiz|lquiz|kquiz|review|trytest)/.test(location.hash)) return;
  try { if (sessionStorage.getItem("fbLater")) return; } catch (e) {}
  showFeedback(false);
}
function showFeedback(manual) {
  fbShown = true;
  document.getElementById("fbm")?.remove();
  const done = !!S.profile.fbDone;
  const m = document.createElement("div");
  m.className = "modal fbm"; m.id = "fbm";
  m.innerHTML = `<div class="modal-bg" data-later></div>
    <div class="modal-box fb-box" role="dialog" aria-modal="true" aria-labelledby="fb-h">
      <div class="fb-top"><span class="fb-seal">声</span><div><div class="kicker jp">ご意見</div><h2 id="fb-h">${t("fb_title")}</h2></div></div>
      <p>${t("fb_text")}</p>
      <p class="muted small">${t("fb_optional")}</p>
      <div class="fb-actions">
        <a class="btn primary" id="fb-open" href="${FORM_URL}" target="_blank" rel="noopener">${t("fb_open")}</a>
        <button type="button" class="btn ok" id="fb-done" ${done ? "" : "hidden"}>✓ ${t("fb_done_btn")}</button>
        <button type="button" class="btn ghost" id="fb-later" data-later>${done || manual ? t("close") : t("fb_later")}</button>
      </div>
      <p class="muted small fb-after" id="fb-after" hidden>${t("fb_after")}</p>
    </div>`;
  document.body.append(m);
  const close = () => { m.remove(); };
  m.querySelectorAll("[data-later]").forEach(x => x.onclick = () => {
    if (!S.profile.fbDone) { try { sessionStorage.setItem("fbLater", "1"); } catch (e) {} }
    close();
  });
  $("#fb-open", m).onclick = () => {
    $("#fb-done", m).hidden = false; $("#fb-after", m).hidden = S.profile.fbDone;
    $("#fb-open", m).innerHTML = t("fb_reopen"); $("#fb-open", m).classList.remove("primary");
    $("#fb-done", m).classList.add("primary");
  };
  $("#fb-done", m).onclick = async () => {
    try { await updateDoc(doc(db, "users", S.user.uid), { fbDone: true }); S.profile.fbDone = true; } catch (e) { console.warn(e); }
    m.querySelector(".fb-box").innerHTML = `<div class="fb-thanks"><div class="fb-seal big">謝</div><h2>${t("fb_thanks_t")}</h2><p class="muted">${t("fb_thanks")}</p><button type="button" class="btn primary" id="fb-ok">OK</button></div>`;
    $("#fb-ok", m).onclick = () => { close(); if (!location.hash || location.hash === "#/") route(); };
  };
  const onKey = e => { if (e.key === "Escape" && document.getElementById("fbm")) { $("[data-later]", m).click(); removeEventListener("keydown", onKey); } };
  addEventListener("keydown", onKey);
}

// ---------------- Kanji kartochkasi ----------------
function cardHTML(k, extra = "", wr = false) {
  return `
    <div class="kc-main"><div class="kc-kanji">${esc(k.k)}</div><div class="kc-pic">${k.p}</div></div>
    <div class="kc-body">
      <div class="kc-mean">${esc(k.m)} <span class="kc-unit">${t("unit")} ${k.u} · №${k.id}</span></div>
      <div class="kc-read"><span class="lab">ON</span>${k.on.map(esc).join("・")}</div>
      <div class="kc-read"><span class="lab kun">KUN</span>${k.kun.length ? k.kun.map(esc).join("・") : "—"}</div>
      <div class="kc-ex"><b>${esc(k.ex.w)}</b> <span>${esc(k.ex.r)}</span> — ${esc(k.ex.m)}</div>
      <div class="kc-mn">${esc(k.mn)}</div>
      <button type="button" class="btn sm ghost kc-say" data-say="${k.id}">${t("listen")}</button>${wr ? ` <button type="button" class="btn sm ghost" data-write="${k.k}">${t("w_btn")}</button>` : ""}
      ${extra}
    </div>`;
}
function speak(k) {
  if (!("speechSynthesis" in window)) return;
  const parts = [...k.kun.map(x => x.replace(/[()]/g, "")), ...k.on].filter(x => x && x !== "だち");
  const u = new SpeechSynthesisUtterance(parts.join("、") + "。" + k.ex.r);
  u.lang = "ja-JP"; u.rate = 0.85;
  const v = speechSynthesis.getVoices().find(v => (v.lang || "").toLowerCase().startsWith("ja")); if (v) u.voice = v;
  speechSynthesis.cancel(); speechSynthesis.speak(u);
}
document.addEventListener("click", e => { const b = e.target.closest("[data-say]"); if (b) speak(KMAP[b.dataset.say]); });
if ("speechSynthesis" in window) speechSynthesis.getVoices();

// ---------------- Test ----------------
let quizCleanup = null;
async function viewQuiz(params) {
  loading();
  const review = params.get("review") === "1";
  const mode = MODE_KEYS.includes(params.get("mode")) ? params.get("mode") : "mix";
  const nOpt = Math.max(4, Math.min(12, parseInt(params.get("opts")) || 8));
  const nQ = Math.max(5, Math.min(112, parseInt(params.get("n")) || 20));
  let units = parseUnits(params.get("u"));
  let pool;
  if (review) {
    const ks = await loadKstats();
    pool = overview(ks).review;
    if (!pool.length) { flash(t("no_mistakes_kanji")); return go("#/kanji"); }
    units = [...new Set(pool.map(k => k.u))].sort((a, b) => a - b);
  } else pool = KANJI.filter(k => units.includes(k.u));
  const cfg = { mode, opts: nOpt, n: nQ, units, review };

  page(`
  <div class="quiz" id="quiz">
    <div class="qbar">
      <div class="qmeta"><span id="q-count">—</span><span class="dot">·</span><span>${review ? t("work_mistakes") : t("unit") + " " + units.join(", ")}</span></div>
      <div class="qmeta r"><span class="pill ok" id="q-ok">✓ 0</span><span class="pill bad" id="q-bad">✗ 0</span><span class="pill" id="q-time">0:00</span></div>
    </div>
    <div class="progress"><i id="q-prog"></i></div>
    <div class="card qcard">
      <div class="qtype" id="q-type"></div>
      <div class="prompt" id="q-prompt"></div>
      <div class="opts" id="q-opts"></div>
      <div class="explain" id="q-explain" hidden></div>
      <div class="qfoot">
        <label class="toggle"><input type="checkbox" id="auto" checked> ${t("auto_next")}</label>
        <div><button class="btn ghost" id="finish">${t("finish")}</button><button class="btn primary" id="next" disabled>${t("next")}</button></div>
      </div>
    </div>
    <p class="hint center">${t("kbd_hint")}</p>
  </div>
  <div class="card narrow center" id="saving" hidden>${loader(t("saving"))}</div>`, "kanji");

  const TYPES = ["k2h", "h2k", "p2k", "k2m"];
  const answerOf = (k, tp) => tp === "k2h" ? readings(k) : tp === "k2m" ? k.m : k.k;
  const promptOf = (k, tp) => tp === "h2k" ? readings(k) : tp === "p2k" ? k.p + k.m : k.k;
  const unitPool = KANJI.filter(k => units.includes(k.u));
  function buildOptions(k, tp) {
    const right = answerOf(k, tp), pkey = promptOf(k, tp), want = nOpt - 1, chosen = [], seen = new Set([right]);
    const tryAdd = c => {
      if (chosen.length >= want || c.id === k.id) return;
      const a = answerOf(c, tp);
      if (seen.has(a) || promptOf(c, tp) === pkey) return;
      if (tp === "h2k" && readings(c) === readings(k)) return;
      seen.add(a); chosen.push(c);
    };
    // 1) soxta o'qilishlar (faqat kanji → o'qilish), 2) o'xshash kanjilar (avval o'tilgan mavzulardan), 3) qolganlari
    const fakes = tp === "k2h" ? fakeKanjiReadings(k, want >= 7 ? 2 : 1).filter(f => !seen.has(f)) : [];
    fakes.forEach(f => seen.add(f));
    const sim = similarKanji(k, tp), maxU = Math.max(k.u, ...units);
    sim.filter(c => c.u <= maxU).forEach(tryAdd);
    sim.forEach(tryAdd);
    shuffle(unitPool).forEach(tryAdd);
    shuffle(KANJI).forEach(tryAdd);
    const real = chosen.slice(0, Math.max(0, want - fakes.length));
    return shuffle([{ id: k.id, text: answerOf(k, tp) }, ...real.map(c => ({ id: c.id, text: answerOf(c, tp) })), ...fakes.map((f, i) => ({ id: "f" + i, text: f, fake: true }))]);
  }
  const questions = shuffle(pool).slice(0, Math.min(nQ, pool.length)).map(k => {
    const tp = mode === "mix" ? TYPES[Math.floor(Math.random() * 4)] : mode;
    return { k, t: tp, options: buildOptions(k, tp) };
  });

  const el = { count: $("#q-count"), ok: $("#q-ok"), bad: $("#q-bad"), time: $("#q-time"), prog: $("#q-prog"), type: $("#q-type"),
    prompt: $("#q-prompt"), opts: $("#q-opts"), explain: $("#q-explain"), next: $("#next"), finish: $("#finish"), auto: $("#auto") };
  try { el.auto.checked = localStorage.getItem("kanjiAuto") !== "0"; } catch (e) {}
  el.auto.onchange = () => { try { localStorage.setItem("kanjiAuto", el.auto.checked ? "1" : "0"); } catch (e) {} };

  let idx = 0, answered = false, okN = 0, badN = 0, autoTimer = null, saving = false;
  const results = [], t0 = Date.now();
  const timer = setInterval(() => { el.time.textContent = fmtDur(Math.floor((Date.now() - t0) / 1000)); }, 1000);

  function render() {
    const q = questions[idx], k = q.k;
    answered = false; el.next.disabled = true; el.explain.hidden = true;
    el.count.textContent = `${idx + 1} / ${questions.length}`;
    el.prog.style.transform = `scaleX(${idx / questions.length})`;
    el.type.textContent = t("kq_" + q.t);
    if (q.t === "k2h" || q.t === "k2m") el.prompt.innerHTML = `<div class="p-kanji">${esc(k.k)}</div>`;
    else if (q.t === "h2k") el.prompt.innerHTML = `<div class="p-read">${esc(readings(k))}</div>`;
    else el.prompt.innerHTML = `<div class="p-pic">${k.p}</div><div class="p-mean">${esc(k.m)}</div>`;
    const big = q.t === "h2k" || q.t === "p2k";
    el.opts.className = "opts " + (big ? "kanji-opts" : q.t === "k2h" ? "read-opts" : "mean-opts") + " n" + q.options.length;
    el.opts.innerHTML = q.options.map((o, i) => `<button class="opt" data-i="${i}">${i < 10 ? `<kbd>${(i + 1) % 10}</kbd>` : ""}<span>${esc(o.text)}</span></button>`).join("");
    $("#quiz").classList.remove("answered");
    if (idx) { window.scrollTo(0, 0); fx.slide([el.prompt, el.opts]); }
  }
  function choose(i) {
    if (answered || saving) return;
    const q = questions[idx], opt = q.options[i]; if (!opt) return;
    answered = true;
    const ok = opt.id === q.k.id;
    ok ? okN++ : badN++;
    el.ok.textContent = `✓ ${okN}`; el.bad.textContent = `✗ ${badN}`;
    results.push({ k: q.k.id, qt: q.t, ok, ch: opt.text });
    [...el.opts.children].forEach((b, j) => { b.disabled = true;
      b.classList.add(q.options[j].id === q.k.id ? "right" : j === i ? "wrong" : "dim"); });
    const w = KMAP[opt.id];
    const extra = ok ? "" : opt.fake ? `<div class="kc-wrong">${t("you_chose")}: <b>${esc(opt.text)}</b> — ${t("fake_reading")}</div>`
      : `<div class="kc-wrong">${t("you_chose")}: <b>${esc(w.k)}</b> — ${esc(readings(w))} — ${esc(w.m)}</div>`;
    el.explain.className = "explain kcard " + (ok ? "is-ok" : "is-bad");
    el.explain.innerHTML = `<div class="verdict">${ok ? t("correct") : t("wrong_here")}</div>` + cardHTML(q.k, extra);
    el.explain.hidden = false; el.next.disabled = false;
    el.next.textContent = idx + 1 < questions.length ? t("next") : t("see_result");
    $("#quiz").classList.add("answered");
    const rb = el.opts.querySelector(".right"); if (ok) fx.maru(rb);
    if (ok && el.auto.checked) autoTimer = setTimeout(next, 1100); else { el.next.focus({ preventScroll: true }); fx.reveal(rb, el.explain); }
  }
  function next() {
    clearTimeout(autoTimer);
    if (!answered) return;
    if (idx + 1 < questions.length) { idx++; render(); } else finish();
  }
  async function finish() {
    if (saving) return;
    if (!results.length) return go("#/kanji");
    saving = true; clearInterval(timer);
    $("#quiz").hidden = true; $("#saving").hidden = false;
    try {
      const aid = await saveAttempt(cfg, results, Math.round((Date.now() - t0) / 1000));
      go(`#/result/${S.user.uid}/${aid}`);
    } catch (e) {
      console.error(e);
      $("#saving").innerHTML = `<p>${t(saveLater(e) ? "save_later" : "save_failed")}${saveLater(e) ? "" : ": " + esc(e.message)}</p><button class="btn primary" id="retry">${t("retry")}</button>`;
      $("#retry").onclick = () => { saving = false; $("#saving").innerHTML = `${loader(t("saving"))}`; finish(); };
    }
  }
  el.opts.onclick = e => { const b = e.target.closest(".opt"); if (b) choose(+b.dataset.i); };
  el.next.onclick = next;
  el.finish.onclick = () => { if (!results.length || confirm(t("confirm_finish"))) finish(); };
  const onKey = e => {
    if (e.target.tagName === "INPUT") return;
    if (e.key === "Enter") { e.preventDefault(); next(); return; }
    if (/^[0-9]$/.test(e.key)) choose(e.key === "0" ? 9 : +e.key - 1);
  };
  document.addEventListener("keydown", onKey);
  quizCleanup = () => { document.removeEventListener("keydown", onKey); clearInterval(timer); clearTimeout(autoTimer); };
  if (!questions.length) { el.prompt.textContent = t("no_questions"); return; }
  render();
}

async function saveAttempt(cfg, results, duration, re) {
  const rec = obKeep(S.user.uid, "kanji", { cfg, results, duration }, results, re);
  try { const id = await saveKanji(cfg, results, duration, rec); obDone(rec); return id; } catch (e) { obFail(rec); throw e; }
}
async function saveKanji(cfg, results, duration, rec) {
  const uid = S.user.uid, now = rec.at;
  const ks = await loadKstats();
  const pts = attemptPoints({ kind: "kanji", answers: results, opts: cfg.opts }, k => (ks[k] || {}).s || 0);
  updStats(ks, results, now);
  const ov = overview(ks);
  const correct = results.filter(a => a.ok).length;
  const aref = doc(db, "users", uid, "attempts", rec.id);
  const p = S.profile;
  const ops = [];
  ops.push(["set", aref, { createdAt: now, mode: cfg.mode, units: cfg.units, opts: cfg.opts, total: results.length, correct,
    duration, review: !!cfg.review, answers: results, pts }]);
  ops.push(["set", doc(db, "users", uid, "meta", "kstats"), { k: ks }]);
  const upd = { attempts: (p.attempts || 0) + 1, total: (p.total || 0) + results.length, correct: (p.correct || 0) + correct,
    mastered: ov.mastered, review: ov.review.length, lastSeen: now };
  ops.push(["update", doc(db, "users", uid), { ...upd, ...kindUpd("kanji", results.length, correct, pts) }]);
  await commitSafe(db, ops, aref);
  Object.assign(S.profile, upd); kindLocal(S.profile, "kanji", results.length, correct, pts);
  if (!cfg.noDaily && Date.now() - rec.at < 432e5) await atMost(addPractice(results.length), 4000);
  return aref.id;
}

// ---------------- Natija ----------------
function attLabel(a) {
  const k = a.kind || "kanji";
  if (k === "read") return t("nav_read") + " · " + (a.mode === "exam" ? t("r_exam") : readLabel(a));
  if (a.mode === "mod1") return "MOD 1";
  if (a.mode === "srs") return kindLabel(k) + " · " + t("nav_review");
  if (k === "kana") return kindLabel(k) + (a.review ? " · " + t("mistakes_l") : "");
  if (k === "kanji") return a.review ? "Kanji · " + t("mistakes_l") : "Kanji · " + t("unit") + " " + unitsLabel(a.units);
  return kindLabel(k) + (a.review ? " · " + t("mistakes_l") : " · " + t("lessons_n", lessonsLabel(a.units)));
}
const modeLabel = a => a.mode === "srs" ? t("nav_review") : a.mode === "mod1" ? "16 × 0.5" : a.kind === "read" ? `${a.tl || "—"} ${t("r_min_short")}${a.timeout ? " · 0:00" : ""}` : (a.kind || "kanji") === "kanji" ? (MODE_KEYS.includes(a.mode) ? modeName(a.mode) : a.mode)
  : String(a.mode || "").split(",").map(m => m === "mix" ? t("km_mix") : qtLabel(m)).join(", ");
const qtAny = qt => MODE_KEYS.includes(qt) ? modeName(qt) : qtLabel(qt);

async function viewPracticeResult(uid, aid, a, usnap) {
  const p = pct(a.correct, a.total), wrong = a.answers.filter(x => !x.ok), mine = uid === S.user.uid, kind = a.kind;
  const K = PKIND[kind] || PKIND.sent;
  const m1 = a.mode === "mod1", desc = x => m1 ? mod1Describe(x) : describeAnswer(kind, x);
  const again = m1 ? "#/mod1" : K.again(a), reviewUrl = m1 ? "#/mod1" : K.review;
  page(`
  <section class="card result-head">
    <div class="ring" style="--p:${p}"><div><b>${p}%</b><span>${a.correct}/${a.total}</span></div></div>
    <div class="rh-text"><h1>${resultTitle(p)}</h1>
      <p class="muted">${usnap ? `<b>${esc(usnap.data()?.username)}</b> · ` : ""}${fmtDt(a.createdAt)} · ${esc(attLabel(a))} · ${esc(modeLabel(a))} · ${t("time")} ${fmtDur(a.duration)}${a.pts != null ? ` · <b class="pts-badge">+${a.pts} ${t("lb_points").trim()}</b>` : ""}</p>
      <div class="actions">
        ${mine && wrong.length ? `<a class="btn primary" href="${reviewUrl}">${t("work_mistakes")}</a>` : ""}
        ${mine && !a.review ? `<a class="btn" href="${again}">${t("again")}</a>` : ""}
        <a class="btn ghost" href="${mine ? K.home : "#/admin/user/" + uid}">← ${t("back")}</a>
      </div></div>
  </section>
  ${wrong.length ? `<h2 class="sec">${t("mistakes_repeat")}</h2>
  <div class="wrong-list">${wrong.map(x => { const d = desc(x); return `
    <div class="card wcard2"><div class="w2-main">${d.main}</div><div class="w2-sub">${d.sub}</div>
      <div class="wc">${t("your_answer")}: <s>${esc(x.ch)}</s> · <span class="muted">${esc(qtLabel(x.qt))}</span></div>${d.gram || ""}</div>`; }).join("")}
  </div>` : ""}
  <h2 class="sec">${t("all_answers")}</h2>
  <div class="card"><div class="tbl-wrap"><table class="tbl"><tr><th>#</th><th>${K.col()}</th><th>${t("type")}</th><th>${t("answer")}</th><th class="r">${t("result")}</th></tr>
    ${a.answers.map((x, i) => { const d = desc(x); return `<tr><td class="muted">${i + 1}</td><td><div class="jp-s">${d.main}</div><small class="muted">${d.sub}</small></td>
      <td>${esc(qtLabel(x.qt))}</td><td>${esc(x.ch)}</td>
      <td class="r">${x.ok ? `<span class="tag ok">✓</span>` : `<span class="tag bad">✗</span>`}</td></tr>`; }).join("")}
  </table></div></div>`, mine ? "history" : "admin");
}

async function viewResult(uid, aid) {
  loading();
  if (uid !== S.user.uid && !S.profile.isAdmin) return errorPage(t("no_access_result"), "禁");
  const [snap, usnap] = await Promise.all([getDoc(doc(db, "users", uid, "attempts", aid)),
    uid === S.user.uid ? Promise.resolve(null) : getDoc(doc(db, "users", uid))]);
  if (!snap.exists()) return errorPage(t("result_not_found"));
  if (snap.data().kind === "read") return viewReadResult(uid, snap.data(), usnap, { resultTitle, fmtDt, fmtDur });
  if (snap.data().kind && snap.data().kind !== "kanji") return viewPracticeResult(uid, aid, snap.data(), usnap);
  const a = snap.data(), p = pct(a.correct, a.total), wrong = a.answers.filter(x => !x.ok), mine = uid === S.user.uid;
  page(`
  <section class="card result-head">
    <div class="ring" style="--p:${p}"><div><b>${p}%</b><span>${a.correct}/${a.total}</span></div></div>
    <div class="rh-text"><h1>${resultTitle(p)}</h1>
      <p class="muted">${usnap ? `<b>${esc(usnap.data()?.username)}</b> · ` : ""}${fmtDt(a.createdAt)} · ${esc(attLabel(a))} · ${esc(modeLabel(a))} · ${t("n_opts_short", a.opts)} · ${t("time")} ${fmtDur(a.duration)}${a.pts != null ? ` · <b class="pts-badge">+${a.pts} ${t("lb_points").trim()}</b>` : ""}</p>
      <div class="actions">
        ${mine && wrong.length ? `<a class="btn primary" href="#/quiz?review=1&mode=mix&opts=${a.opts}&n=112">${t("work_mistakes")} (${wrong.length})</a>` : ""}
        ${mine && !a.review ? `<a class="btn" href="#/quiz?u=${a.units.join(",")}&mode=${a.mode}&opts=${a.opts}&n=${a.total}">${t("again")}</a>` : ""}
        <a class="btn ghost" href="${mine ? "#/" : "#/admin/user/" + uid}">${mine ? t("to_home") : "← " + t("back")}</a>
      </div></div>
  </section>
  ${wrong.length ? `<h2 class="sec">${t("kanji_mistakes_repeat")}</h2>
  <div class="wrong-grid">${wrong.map(x => { const k = KMAP[x.k]; return `
    <div class="card wcard"><div class="wk">${k.k}</div><div>
      <div class="wm">${k.p} ${esc(k.m)}</div><div class="wr">${esc(readings(k))}</div>
      <div class="wc">${t("you_chose")}: <s>${esc(x.ch)}</s></div><div class="wmn">${esc(k.mn)}</div></div></div>`; }).join("")}
  </div>` : ""}
  <h2 class="sec">${t("all_answers")}</h2>
  <div class="card"><table class="tbl"><tr><th>#</th><th>Kanji</th><th>${t("q_type")}</th><th>${t("answer")}</th><th class="r">${t("result")}</th></tr>
    ${a.answers.map((x, i) => `<tr><td class="muted">${i + 1}</td><td class="jk">${KMAP[x.k].k}</td><td>${esc(qtAny(x.qt))}</td><td>${esc(x.ch)}</td>
      <td class="r">${x.ok ? `<span class="tag ok">✓</span>` : `<span class="tag bad">✗</span>`}</td></tr>`).join("")}
  </table></div>`, mine ? "history" : "admin");
}

// ---------------- Natijalar tarixi (o'zim yoki admin ko'rinishi) ----------------
async function viewHistory(uid) {
  loading();
  const adminView = uid !== S.user.uid;
  if (adminView && !S.profile.isAdmin) return errorPage(t("admin_only"), "禁");
  const [usnap, ks, asnap, ps] = await Promise.all([
    getDoc(doc(db, "users", uid)), loadKstats(uid),
    getDocs(query(collection(db, "users", uid, "attempts"), orderBy("createdAt", "desc"), limit(100))),
    practiceSummaries(uid),
  ]);
  if (!usnap.exists()) return errorPage(t("user_not_found"));
  const who = usnap.data(), ov = overview(ks), atts = asnap.docs.map(d => ({ id: d.id, ...d.data() }));
  page(`
  ${adminView ? `<p><a href="#/admin">← ${t("admin_panel")}</a></p>
  <section class="card admin-user">
    <div><h1>${esc(who.username)} ${roleTag(who)} ${who.disabled ? `<span class="tag bad">${t("blocked")}</span>` : ""}</h1>
      <p class="muted">${t("registered")}: ${fmtDt(who.createdAt)} · ${dotHTML(who)} ${isOnline(who) ? t("online") : `${t("last_active")}: ${fmtDt(who.lastSeen)}`}</p>
      ${who.bio ? `<p class="ph-bio">${esc(who.bio)}</p>` : ""}</div>
    ${(() => { const myR = rankOf(S.profile), tR = rankOf(who), can = uid !== S.user.uid && tR < myR;
      const roles = [[0, t("role_user")], [1, t("role_admin_c")], [2, t("role_senior_c")]].filter(([r]) => r < myR);
      return `<div class="admin-actions">
      ${can && myR >= 2 ? `<span class="role-pick" title="${esc(t("role_hint"))}"><b>${t("role_h")}:</b>${roles.map(([r, n]) => `<button class="btn sm ${r === tR ? "primary" : "ghost"}" data-act="role_${r}" ${r === tR ? "disabled" : ""}>${n}</button>`).join("")}</span>` : ""}
      ${can ? `<button class="btn sm ghost" data-act="toggle_block">${who.disabled ? t("unblock") : t("block")}</button>
      <button class="btn sm ghost" data-act="reset_pw">${t("admin_reset_pw")}</button>` : ""}
      <a class="btn sm ghost" href="#/u/${uid}">${t("nav_profile")}</a>
      <button class="btn sm primary" id="adm-chat">${t("fr_write")}</button>
      ${can || uid === S.user.uid ? `<button class="btn sm ghost" data-act="reset_stats">${t("reset_stats")}</button>` : ""}
      ${can && who.prefix ? `<button class="btn sm ghost" data-act="clear_prefix">${t("pfx_clear")}</button>` : ""}
      ${can ? `<button class="btn sm danger" data-act="delete">${t("delete")}</button>` : ""}
      ${!can && uid !== S.user.uid ? `<p class="muted small role-lock">${t("role_locked")}</p>` : ""}
    </div>`; })()}
  </section>` : `<h1>${t("nav_history")}</h1>`}
  <div class="kpis row">
    <div class="kpi"><b>${ov.mastered}<small>/112</small></b><span>${t("mastered")}</span></div>
    <div class="kpi"><b>${ov.acc}<small>%</small></b><span>${t("total_accuracy")}</span></div>
    <div class="kpi"><b>${ov.answered}</b><span>${t("answered")}</span></div>
    <div class="kpi"><b>${who.attempts || 0}</b><span>${t("tests")}</span></div>
  </div>
  <div class="two">
    ${[["vocab", t("nav_vocab"), ps.vocab, "#/vquiz?review=1&mode=mix&opts=8&n=100", "#/vocab"], ["sent", t("nav_sent"), ps.sent, "#/squiz?review=1&t=u2j,j2u,order,fill&opts=6&n=100", "#/sent"]].map(([k, title, sm, rv, home]) => `
    <section class="card"><div class="sec-head"><h2>${title}</h2>${!adminView ? `<a class="btn sm" href="${home}">${t("open")}</a>` : ""}</div>
      <p>${t("summary_line", sm.mastered, sm.acc, sm.answered)}</p>
      ${sm.review.length ? `<p class="muted">${t("in_mistakes", sm.review.length)} ${!adminView ? `· <a href="${rv}">${t("mistakes_test")}</a>` : ""}</p>
        <div class="kanji-chips small-chips">${sm.review.slice(0, 20).map(it => `<span class="kchip"><small>${esc(k === "vocab" ? it.kana : it.uz)}</small></span>`).join("")}</div>` : `<p class="muted">${t("no_mistakes")}</p>`}
    </section>`).join("")}
  </div>
  <section class="card"><h2>${t("kanji_by_unit")}</h2><div class="unit-rows">
    ${ov.units.map(u => `<div class="urow"><b>${t("unit")} ${u.u}</b><span class="bar"><i style="width:${pct(u.mastered, u.n)}%"></i></span>
      <span>${u.mastered}/${u.n}</span><span class="muted">${u.tried ? t("pct_accuracy", u.acc) : t("not_started")}</span>
      ${adminView ? "<span></span>" : `<a href="#/study?units=${u.u}">${t("study_l")}</a>`}</div>`).join("")}
  </div></section>
  <section class="card">
    <div class="sec-head"><h2>${t("kanji_mistakes_list")} <small class="muted">(${ov.review.length})</small></h2>
      ${ov.review.length && !adminView ? `<a class="btn primary sm" href="#/quiz?review=1&mode=mix&opts=8&n=112">${t("mistakes_test")}</a>` : ""}</div>
    ${ov.review.length ? `<div class="kanji-chips">${ov.review.map(k => `<span class="kchip" title="${esc(k.m)} — ${esc(readings(k))}"><b>${k.k}</b><small>${esc(k.m)}</small><em>✗${ks[k.id].w}</em></span>`).join("")}</div>
      <p class="hint">${t("kanji_clear_hint")}</p>` : `<p class="muted">${t("no_mistakes")}</p>`}
  </section>
  ${ov.weak.length ? `<section class="card"><h2>${t("weak_kanji")}</h2><table class="tbl">
    <tr><th>Kanji</th><th>${t("meaning")}</th><th>${t("reading")}</th><th class="r">${t("right_l")}</th><th class="r">${t("wrong_l")}</th></tr>
    ${ov.weak.map(([k, s]) => `<tr><td class="jk">${k.k}</td><td>${esc(k.m)}</td><td>${esc(readings(k))}</td><td class="r">${s.r}</td><td class="r"><b class="red">${s.w}</b></td></tr>`).join("")}
  </table></section>` : ""}
  <section class="card"><h2>${t("test_history")}</h2>
    ${atts.length ? `<div class="tbl-wrap"><table class="tbl"><tr><th>${t("date")}</th><th>${t("section")}</th><th>${t("type")}</th><th>${t("options")}</th><th>${t("time")}</th><th class="r">${t("result")}</th></tr>
      ${atts.map(a => `<tr><td><a href="#/result/${uid}/${a.id}">${fmtDt(a.createdAt)}</a></td><td>${esc(attLabel(a))}</td>
        <td>${esc(modeLabel(a))}</td><td>${a.opts}</td><td>${fmtDur(a.duration)}</td>
        <td class="r"><span class="score ${scoreCls(a.correct, a.total)}">${a.correct}/${a.total} · ${pct(a.correct, a.total)}%</span></td></tr>`).join("")}
    </table></div>` : `<p class="muted">${t("no_tests")}</p>`}
  </section>`, adminView ? "admin" : "history");

  if (adminView) app.querySelectorAll("[data-act]").forEach(b => b.onclick = () => adminAction(uid, who, b.dataset.act, atts));
  const ac = document.getElementById("adm-chat");
  if (ac) ac.onclick = async () => { ac.disabled = true; try { await openChat(uid); } catch (e) { ac.disabled = false; alert(t("error") + ": " + e.message); } };
}

async function adminAction(uid, who, act) {
  const self = uid === S.user.uid;
  try {
    if (act === "reset_pw") return await adminResetCode(who.username_lc, uid, who.username);
    if (act.startsWith("role_")) {
      const r = +act.slice(5);
      if (self || rankOf(who) >= rankOf(S.profile) || r >= rankOf(S.profile)) return alert(t("role_locked"));
      await updateDoc(doc(db, "users", uid), { isAdmin: r >= 1, role: r === 2 ? "senior" : "" });
      flash(t("role_changed", [t("role_user"), t("role_admin_c"), t("role_senior_c")][r]));
    } else if (act === "toggle_block") {
      if (self) return alert(t("err_self_block"));
      await updateDoc(doc(db, "users", uid), { disabled: !who.disabled });
      flash(who.disabled ? t("unblocked") : t("blocked_msg"));
    } else if (act === "clear_prefix") {
      await updateDoc(doc(db, "users", uid), { prefix: "", goldOn: false });
      flash(t("pfx_cleared", who.username));
    } else if (act === "reset_stats" || act === "delete") {
      if (act === "delete" && self) return alert(t("err_self_delete"));
      if (!confirm(act === "delete" ? t("confirm_delete", who.username) : t("confirm_reset", who.username))) return;
      const all = await getDocs(collection(db, "users", uid, "attempts"));
      const refs = [...all.docs.map(d => d.ref), ...["kstats", "vstats", "sstats", "rstats", "gstats", "lstats", "kanastats", "wstats"].map(m => doc(db, "users", uid, "meta", m))];
      for (let i = 0; i < refs.length; i += 400) {
        const b = writeBatch(db); refs.slice(i, i + 400).forEach(r => b.delete(r)); await b.commit();
      }
      if (act === "delete") {
        const b = writeBatch(db);
        b.delete(doc(db, "usernames", who.username_lc)); b.delete(doc(db, "users", uid));
        await b.commit();
        flash(t("deleted_msg", who.username));
        return go("#/admin");
      }
      await updateDoc(doc(db, "users", uid), { attempts: 0, total: 0, correct: 0, mastered: 0, review: 0, kinds: {}, pts: 0, statsV: SCORE_V });
      flash(t("reset_msg", who.username));
    }
    route();
  } catch (e) { console.error(e); alert(t("error") + ": " + e.message); }
}

// ---------------- Admin panel ----------------
async function viewAdmin() {
  if (!S.profile.isAdmin) return errorPage(t("admin_only"), "禁");
  loading();
  const snap = await getDocs(collection(db, "users"));
  const users = snap.docs.map(d => ({ uid: d.id, ...d.data() })).filter(u => !u.moved).sort((a, b) => (b.lastSeen || 0) - (a.lastSeen || 0));
  const reqs = await loadResetReqs();
  const msgs = await loadMessages();
  const tot = users.reduce((s, u) => ({ n: s.n + (u.attempts || 0), t: s.t + (u.total || 0), c: s.c + (u.correct || 0) }), { n: 0, t: 0, c: 0 });
  page(`<h1>${t("admin_panel")}</h1>
  <div class="kpis row">
    <div class="kpi"><b>${users.length}</b><span>${t("users_l")}</span></div>
    <div class="kpi"><b>${tot.n}</b><span>${t("tests_done")}</span></div>
    <div class="kpi"><b>${tot.t}</b><span>${t("answers_l")}</span></div>
    <div class="kpi"><b>${pct(tot.c, tot.t)}<small>%</small></b><span>${t("avg_accuracy")}</span></div>
  </div>
  ${messagesHTML(msgs)}
  ${reqs.length ? `<section class="card rr-card"><h2>${t("reset_reqs")} <span class="tag bad">${reqs.length}</span></h2>
    ${reqs.map(r => { const u = users.find(x => x.username_lc === r.lc); return `<div class="rr-row"><b>${esc(u ? u.username : r.lc)}</b>
      <span class="muted small">${fmtDt(r.at)}${r.note ? " · " + esc(r.note) : ""}</span>
      ${u && rankOf(u) < rankOf(S.profile) ? `<button class="btn sm primary" data-rr="${esc(r.lc)}" data-u="${u.uid}" data-n="${esc(u.username)}">${t("rr_give")}</button>` : ""}
      <button class="btn sm ghost" data-rx="${esc(r.lc)}">${t("rr_dismiss")}</button></div>`; }).join("")}</section>` : ""}
  <section class="card"><h2>${t("users")}</h2><div class="tbl-wrap"><table class="tbl">
    <tr><th>${t("username")}</th><th>${t("registered")}</th><th>${t("last_active")}</th><th class="r">${t("tests")}</th><th class="r">${t("accuracy")}</th><th class="r">${t("mastered_kanji")}</th><th class="r">${t("mistakes_h")}</th><th></th></tr>
    ${users.map(u => `<tr><td>${dotHTML(u)}<b>${nameHTML(u)}</b> ${roleTag(u)}${u.disabled ? ` <span class="tag bad">${t("blocked")}</span>` : ""}${u.fbDone ? ` <span class="tag ok" title="${t("fb_done")}">${ic("chat")}</span>` : ""}</td>
      <td class="muted">${fmtDt(u.createdAt)}</td><td>${fmtDt(u.lastSeen)}</td><td class="r">${u.attempts || 0}</td>
      <td class="r">${pct(u.correct, u.total)}%</td><td class="r">${u.mastered || 0}/112</td><td class="r">${u.review || 0}</td>
      <td class="r"><a class="btn sm" href="#/admin/user/${u.uid}">${t("details")}</a></td></tr>`).join("")}
  </table></div></section>
  <section class="card"><h2>${t("nav_talk")}</h2><div id="adm-talk"><p class="muted">${t("calculating")}</p></div></section>
  <section class="card"><div class="sec-head"><h2>${t("hardest_kanji")}</h2><button class="btn sm" id="hardbtn">${t("calculate")}</button></div>
    <div id="hard"><p class="muted">${t("hardest_hint")}</p></div></section>`, "admin");
  wireMessages(app);
  adminTalk(users, { nameHTML, fmtDt }).catch(e => { console.warn("adminTalk", e); const b = $("#adm-talk"); if (b) b.innerHTML = `<p class="muted">${t("tka_err")}</p>`; });
  app.querySelectorAll("[data-rr]").forEach(b => b.onclick = async () => { try { await adminResetCode(b.dataset.rr, b.dataset.u, b.dataset.n); b.closest(".rr-row").remove(); } catch (e) { alert(t("error") + ": " + e.message); } });
  app.querySelectorAll("[data-rx]").forEach(b => b.onclick = async () => { try { await dismissResetReq(b.dataset.rx); b.closest(".rr-row").remove(); } catch (e) { alert(t("error") + ": " + e.message); } });
  $("#hardbtn").onclick = async () => {
    $("#hard").innerHTML = `<p class="muted">${t("calculating")}</p>`;
    const agg = {};
    const all = await Promise.all(users.filter(u => u.attempts).map(u => loadKstats(u.uid).catch(() => ({}))));
    all.forEach(ks => Object.entries(ks).forEach(([id, s]) => { const a = agg[id] || (agg[id] = { w: 0, s: 0 }); a.w += s.w; a.s += s.seen; }));
    const hard = Object.entries(agg).filter(([, a]) => a.w).sort((x, y) => (y[1].w / y[1].s - x[1].w / x[1].s) || (y[1].w - x[1].w)).slice(0, 20);
    $("#hard").innerHTML = hard.length ? `<div class="kanji-chips">${hard.map(([id, a]) => `<span class="kchip"><b>${KMAP[id].k}</b><small>${esc(KMAP[id].m)}</small><em>${t("pct_wrong", pct(a.w, a.s))}</em></span>`).join("")}</div>` : `<p class="muted">${t("no_data")}</p>`;
  };
}

// ---------------- Yodlash ----------------
async function viewStudy(params) {
  loading();
  const ks = await loadKstats();
  let sel = new Set(parseUnits(params.get("units") || "1"));
  page(`
  <div class="study-head"><div><h1>${t("nav_study")}</h1><p class="muted">${t("study_sub")}</p></div>
    <div class="study-tools"><label class="toggle"><input type="checkbox" data-show="pic" checked> ${t("picture")}</label><label class="toggle"><input type="checkbox" data-show="read" checked> ${t("reading")}</label><label class="toggle"><input type="checkbox" data-show="mean" checked> ${t("meaning")}</label></div></div>
  <div class="unit-tabs" id="tabs">${UNITS.map(u => `<button type="button" data-u="${u}">${t("unit")} ${u}</button>`).join("")}<button type="button" data-u="all" class="ghost">${t("all")}</button></div>
  <div class="legend muted"><span class="dot-g"></span> ${t("mastered")} <span class="dot-r"></span> ${t("in_mistake_list")}</div>
  <div id="grid" class="study-grid show-pic show-read show-mean"></div>
  <div class="modal" id="modal" hidden><div class="modal-bg" data-close></div>
    <div class="modal-box kcard"><button class="modal-x" data-close aria-label="×">×</button><div id="modal-body"></div>
      <div class="modal-nav"><button class="btn ghost" id="prevk">← ${t("prev")}</button><span id="modal-pos" class="muted"></span><button class="btn ghost" id="nextk">${t("next")}</button></div></div></div>`, "study");
  const grid = $("#grid"), tabs = $("#tabs"), modal = $("#modal");
  let list = [], cur = 0;
  function draw() {
    tabs.querySelectorAll("button[data-u]").forEach(x => x.classList.toggle("on", sel.has(+x.dataset.u)));
    list = KANJI.filter(k => sel.has(k.u));
    let html = "", lastU = 0;
    list.forEach((k, i) => {
      if (k.u !== lastU) { html += `<div class="grid-unit">${t("unit")} ${k.u}</div>`; lastU = k.u; }
      const s = ks[k.id], cls = s ? (s.rv ? "rv" : s.s >= MASTER_STREAK ? "ms" : "") : "";
      html += `<button class="tile ${cls}" data-i="${i}"><span class="t-pic">${k.p}</span><span class="t-k">${k.k}</span><span class="t-read">${esc(readings(k))}</span><span class="t-mean">${esc(k.m)}</span></button>`;
    });
    grid.innerHTML = html || `<p class="muted">${t("pick_unit")}</p>`;
  }
  tabs.onclick = e => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.u === "all") sel = new Set(UNITS); else { const u = +b.dataset.u; sel.has(u) ? sel.delete(u) : sel.add(u); }
    draw();
  };
  app.querySelectorAll("[data-show]").forEach(c => c.onchange = () => grid.classList.toggle("show-" + c.dataset.show, c.checked));
  function open(i, dir = 0) {
    cur = (i + list.length) % list.length; const k = list[cur], s = ks[k.id];
    const st = s ? `<div class="kc-st">${t("you_stats")}: ✓ ${s.r} · ✗ ${s.w}${s.rv ? ` · <b class="red">${t("in_mistake_list")}</b>` : s.s >= MASTER_STREAK ? ` · <b class="green">${t("mastered")}</b>` : ""}</div>` : "";
    $("#modal-body").innerHTML = cardHTML(k, st, true);
    $("#modal-pos").textContent = `${cur + 1} / ${list.length}`;
    modal.hidden = false;
    if (dir) fx.slide([...$("#modal-body").children], dir);
  }
  grid.onclick = e => { const x = e.target.closest(".tile"); if (x) open(+x.dataset.i); };
  modal.onclick = e => { if (e.target.closest("[data-close]")) modal.hidden = true; };
  $("#prevk").onclick = () => open(cur - 1, -1);
  $("#nextk").onclick = () => open(cur + 1, 1);
  // Telefonda kartani barmoq bilan surib ham almashtirsa bo'ladi
  let tx = 0, ty = 0; const mb = modal.querySelector(".modal-box");
  mb.addEventListener("touchstart", e => { tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, { passive: true });
  mb.addEventListener("touchend", e => { const dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.6) open(cur + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1); }, { passive: true });
  const onKey = e => { if (modal.hidden) return; if (e.key === "Escape") modal.hidden = true; if (e.key === "ArrowRight") open(cur + 1, 1); if (e.key === "ArrowLeft") open(cur - 1, -1); };
  document.addEventListener("keydown", onKey);
  quizCleanup = () => document.removeEventListener("keydown", onKey);
  draw();
}

initPractice({ db, S, page, loading, flash, go, setCleanup: fn => { quizCleanup = fn; } });
initReading({ db, S, page, loading, flash, go, setCleanup: fn => { quizCleanup = fn; } });
initDrills({ db, S, page, loading, flash, go, setCleanup: fn => { quizCleanup = fn; } });
initTg({ db, S });
tgReady();
initLearn({ db, S, page, loading, go });
initMod1({ db, S, page, errorPage: (m, k) => errorPage(m, k) });
initFriends({ db, S, page, loading, flash, go, setCleanup: fn => { quizCleanup = fn; }, nameHTML: u => nameHTML(u), errorPage: (m, k) => errorPage(m, k) });
initSocial({ db, auth, S, page, loading, flash, go, setCleanup: fn => { quizCleanup = fn; }, nameHTML: u => nameHTML(u), errorPage: (m, k) => errorPage(m, k), route: () => route(), onAuth: u => onAuth(u), EMAIL_DOMAIN, createRoom: u => createRoom(u) });
const ctx2 = { db, S, page, loading, flash, go, setCleanup: fn => { quizCleanup = fn; }, loadKstats: () => loadKstats(), cardHTML: (k, x) => cardHTML(k, x), saveKanji: (c, r, d) => saveAttempt(c, r, d), rankOf: u => rankOf(u), nameHTML: u => nameHTML(u),
  showKanji: id => sheet(`<div class="kcard">${cardHTML(KMAP[id], "", true)}</div>`) };
initDaily(ctx2); initKana(ctx2); initWrite(ctx2); initReview(ctx2); initSearch2(ctx2); initTree(ctx2); initPwa(ctx2); initTalk(ctx2); initFav(ctx2);
initLive({ db, S, page, loading, flash, go, setCleanup: fn => { quizCleanup = fn; }, errorPage: (m, k) => errorPage(m, k) });

// ---------------- Router ----------------
async function route() {
  if (quizCleanup) { quizCleanup(); quizCleanup = null; }
  if (!S.ready) { renderHeader(); return; }
  const h = location.hash.replace(/^#/, "") || "/";
  const [path, qs] = h.split("?");
  const params = new URLSearchParams(qs || "");
  const parts = path.split("/").filter(Boolean);
  if (!S.profile) {
    if (parts[0] === "register") return viewAuth("register");
    if (parts[0] === "forgot") return viewForgot();
    if (S.user && S.loadErr) {            // kirilgan, lekin ma'lumot kelmadi: login sahifasi emas, qayta urinish
      page(`<div class="card narrow center"><div class="big-kanji">切</div><h1>${t("off_h2")}</h1><p class="muted">${t("slow_d")}</p><button type="button" class="btn primary" id="off-r">${t("off_r")}</button><p class="hint">P · ${esc(String(S.loadErr.code || "?"))}</p></div>`);
      const again = () => { removeEventListener("online", again); if (!$("#off-r")) return; S.ready = false; loading(); onAuth(S.user); };
      $("#off-r").onclick = again; addEventListener("online", again); return;
    }
    if (S.user) return viewAuth("login");
    // Mehmon: ro'yxatdan o'tmasdan ochiq bo'limlar
    try {
      const mark = () => { try { sessionStorage.setItem("guest", "1"); } catch (e) {} };
      if (parts[0] === "app") return viewApp();
      if (parts[0] === "try") { mark(); return viewTry(params); }
      if (parts[0] === "trytest") { mark(); return viewTryTest(); }
      if (parts[0] === "kana") return await viewKana(params);
      if (parts[0] === "kquiz") return await viewKanaQuiz(params);
      if (parts[0] === "write") return await viewWrite(params);
      if (parts[0] === "learn" && parts[1] === "1") return await viewLesson(1);
    } catch (e) { console.error(e); return errorPage(t("error_happened") + ": " + (e.message || e)); }
    if (parts[0] && parts[0] !== "login" && sessionStorage.getItem("guest")) { flash(t("try_need")); return viewAuth("register"); }
    return viewAuth("login");
  }
  try {
    switch (parts[0]) {
      case undefined: return await viewHub();
      case "kanji": return await viewHome();
      case "login": case "register": case "forgot": return go("#/");
      case "profile": { await viewMyProfile(); app.insertAdjacentHTML("beforeend", tgCardHTML()); return tgCardWire(); }
      case "contact": return await viewContact();
      case "learn": return parts[1] ? await viewLesson(parts[1]) : await viewLearn();
      case "friends": return await viewFriends();
      case "chat": return await viewChat(parts[1]);
      case "mod1": return await viewMod1();
      case "kana": return await viewKana(params);
      case "kquiz": return await viewKanaQuiz(params);
      case "write": return await viewWrite(params);
      case "review": return await viewReview(params);
      case "search": return viewSearch(params);
      case "tree": return await viewTree();
      case "app": return viewApp();
      case "talk": return await viewTalk(params);
      case "try": case "trytest": return go("#/");
      case "u": return await viewUser(parts[1]);
      case "live": return parts[1] ? await viewRoom(parts[1]) : await viewLive();
      case "study": return await viewStudy(params);
      case "vocab": return await viewVocabHome(params);
      case "vquiz": return await viewVocabQuiz(params);
      case "sent": return await viewSentHome(params);
      case "read": return await viewReadHome(params);
      case "rquiz": return viewReadQuiz(params);
      case "gram": return await viewGramHome(params);
      case "gquiz": return await viewGramQuiz(params);
      case "listen": return await viewListenHome(params);
      case "lquiz": return await viewListenQuiz(params);
      case "squiz": return await viewSentQuiz(params);
      case "quiz": return await viewQuiz(params);
      case "result": return await viewResult(parts[1], parts[2]);
      case "history": return await viewHistory(S.user.uid);
      case "password": return viewPassword();
      case "admin":
        if (parts[1] === "user" && parts[2]) return await viewHistory(parts[2]);
        return await viewAdmin();
      default: return errorPage(t("page_not_found"));
    }
  } catch (e) {
    console.error(e);
    // Internet uzilgan bo'lsa texnik xato o'rniga tushunarli xabar va qayta urinish tugmasi
    if (e.code === "unavailable" || !navigator.onLine || /offline/i.test(e.message || "")) {
      page(`<div class="card narrow center"><div class="big-kanji">切</div><h1>${t("off_h")}</h1><p class="muted">${t("off_d")}</p><button type="button" class="btn primary" id="off-r">${t("off_r")}</button></div>`);
      const again = () => { removeEventListener("online", again); if ($("#off-r")) route(); };
      $("#off-r").onclick = again; addEventListener("online", again);
    } else errorPage(t("error_happened") + ": " + (e.message || e));
    tabMark({ "": "hub" }[parts[0] || ""] || parts[0]);
  } finally {
    setTimeout(maybeFeedback, 600);
  }
}

window.addEventListener("hashchange", () => { const w = zoomHold(); w ? w.then(route) : route(); });
$("#logout").onclick = async () => { await goOffline(); stopInvites(); stopFriends(); await signOut(auth); location.hash = "#/login"; };
// Til almashtirish: test o'rtasida bo'lsa, qayta boshlanmasligi uchun faqat sarlavhani yangilaymiz
$("#langsw").addEventListener("click", e => {
  const b = e.target.closest("[data-lang]"); if (!b || b.dataset.lang === LANG()) return;
  if (location.hash.startsWith("#/live/")) { setLang(b.dataset.lang); renderHeader(curActive); return; } // jonli o'yin uzilmasin
  const inQuiz = /^#\/(quiz|vquiz|squiz|rquiz|gquiz|lquiz|kquiz|review|trytest)/.test(location.hash) && document.getElementById("quiz");
  setLang(b.dataset.lang);
  if (inQuiz && !confirm(t("lang_quiz_confirm"))) { renderHeader(curActive); return; }
  route();
});
// Tungi / kunduzgi rejim (tanlov brauzerda saqlanadi)
$("#themesw").addEventListener("click", () => {
  const th = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = th;
  try { localStorage.setItem("theme", th); } catch (e) {}
  renderHeader(curActive);
});
document.title = SITE_NAME;
// Sakura gulbarglari (harakatni kamaytirish yoqilgan bo'lsa — yo'q)
(function sakura() {
  if (WINTER) document.documentElement.classList.add("winter");
  fx.initLite();
  if (fx.lite()) return;
  try { if (matchMedia("(prefers-reduced-motion: reduce)").matches) return; } catch (e) {}
  const box = document.createElement("div"); box.className = "sakura" + (WINTER ? " snow" : ""); box.setAttribute("aria-hidden", "true");
  // qishda gulbarg o'rniga qor: oddiy doirachalar, faqat transform animatsiyasi — telefonni qiynamaydi
  const n = WINTER ? (innerWidth < 640 ? 12 : 22) : (innerWidth < 640 ? 8 : 14);
  for (let i = 0; i < n; i++) {
    const p = document.createElement("i"), d = (WINTER ? 13 : 11) + Math.random() * 10;
    p.style.cssText = `left:${Math.random() * 100}%;--s:${WINTER ? 3 + Math.random() * 5 : 8 + Math.random() * 7}px;--d:${d}s;--dl:${-Math.random() * d}s;--x:${-60 + Math.random() * 160}px;--r:${Math.random() > .5 ? 1 : -1}`;
    box.append(p);
  }
  document.body.prepend(box);
})();
renderHeader();
$("#nav").addEventListener("scroll", navFade, { passive: true });
// Sichqoncha g'ildiragi bilan ham menyuni yonga surish mumkin (oxiriga yetsa sahifa odatdagidek suriladi)
$("#nav").addEventListener("wheel", e => {
  const n = e.currentTarget;
  if (n.scrollWidth <= n.clientWidth + 2 || Math.abs(e.deltaX) >= Math.abs(e.deltaY)) return;
  const before = n.scrollLeft; n.scrollLeft += e.deltaY;
  if (n.scrollLeft !== before) e.preventDefault();
}, { passive: false });
let navRz = 0;
addEventListener("resize", () => { cancelAnimationFrame(navRz); navRz = requestAnimationFrame(navFit); });
if (document.fonts && document.fonts.ready) document.fonts.ready.then(navFit);
startTimeTracker(db, () => (S.user && S.profile ? { uid: S.user.uid, p: S.profile } : null));
$("#fb-link").onclick = e => { e.preventDefault(); if (S.profile) showFeedback(true); };
// Foydalanuvchi menyusi: bandni bosganda, sahifa almashganda yoki tashqariga bosganda yopiladi
$("#usermenu .menu").addEventListener("click", e => { if (e.target.closest("a,button")) $("#usermenu").open = false; });
addEventListener("hashchange", () => { $("#usermenu").open = false; });
document.addEventListener("click", e => { const m = $("#usermenu"); if (m.open && !m.contains(e.target)) m.open = false; });
$("#um-app").onclick = () => go("#/app");
$("#um-pfx").onclick = () => { $("#usermenu").open = false; if (S.profile && S.profile.top3) showPrefix(false); };

// Mehmon paytida yechilgan harf testlari hisobga ko'chadi (hisobda hali harf natijasi bo'lmasa)
async function mergeGuest(uid) {
  try {
    const g = JSON.parse(localStorage.getItem("guest_kana") || "null"); if (!g) return;
    const ref = doc(db, "users", uid, "meta", "kanastats"), s = await getDoc(ref);
    if (!s.exists()) await setDoc(ref, { k: g });
    localStorage.removeItem("guest_kana"); sessionStorage.removeItem("guest");
  } catch (e) { console.warn("guest", e); }
}
registerQt({ srs: "nav_review" });

let authNo = 0;
// Oldin saqlanmay qolgan natijalarni bazaga yuborish (kirishda, internet qaytganda, ilovaga qaytganda)
let flushing = false;
async function flushOutbox() {
  if (flushing || !S.user || !S.profile || navigator.onLine === false) return;
  const uid = S.user.uid, list = obWaiting(uid); if (!list.length) return;
  flushing = true; let ok = 0;
  try {
    for (const r of list) {
      if (!S.user || S.user.uid !== uid) break;
      const a = r.args || {};
      try {
        if (r.kind === "kanji") await saveAttempt(a.cfg, a.results, a.duration, r);
        else if (r.kind === "read") await saveRead(a, r);
        else await savePractice(r.kind, a.cfg, a.results, a.duration, r);
        ok++;
      } catch (e) {
        console.warn("outbox", e);
        if (e && (e.code === "permission-denied" || e.code === "invalid-argument" || e instanceof TypeError) && Date.now() - r.at > 3 * 864e5) obDrop(r);
        else if (e && e.code === "unavailable") break;
      }
    }
  } finally { flushing = false; }
  if (ok) flash(t("obx_ok", ok));
}
addEventListener("online", () => setTimeout(flushOutbox, 1500));
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") setTimeout(flushOutbox, 1500); });
async function onAuth(user) {
  const no = ++authNo; window.__st = user ? "P" : "H";
  S.user = user; S.profile = null; S.kstats = null; S.loadErr = null; hubPre = hubMem = null;
  if (user) {
    try {
      // Bosh sahifa ma'lumotlari profil bilan bir vaqtda so'raladi, navbat kutilmaydi
      if (onHub() && !localStorage.getItem("guest_kana")) { hubPre = hubLoad(); hubPre.catch(() => {}); }
      await loadProfile(); if (no !== authNo) return;
      if (!S.profile) { flash(t("account_deleted"), "error"); await signOut(auth); return; }
      if (S.profile.disabled) { flash(t(S.profile.moved ? "account_moved" : "account_blocked"), "error"); S.profile = null; await signOut(auth); return; }
      // Yozish ishlari orqa fonda tugayveradi: aloqa sekin bo'lsa ham sayt ochilishini to'xtatmaydi
      window.__st = "S";
      await atMost(syncStats(db, user.uid, S.profile).catch(e => console.warn("stats", e)), 1500);
      await atMost(mergeGuest(user.uid).catch(e => console.warn("guest", e)), 2500); if (no !== authNo) return;
      startPresence(); startInvites(); startFriends(); tgAutoLink();
      setTimeout(() => { warm(db); flushOutbox(); }, 2500);
    } catch (e) { console.error(e); if (no !== authNo) return; if (!S.profile) S.loadErr = e; }
    window.__st = "H";
  }
  S.ready = true;
  route();
}
onAuthStateChanged(auth, user => { if (!S.registering) onAuth(user); });

// Sichqoncha yoki barmoq bilan tanlanganda fokus ramkasi chiqmasin (Tab bosilsa qaytadi)
addEventListener("pointerdown", () => { document.documentElement.dataset.ptr = 1; }, true);
addEventListener("keydown", e => { if (e.key === "Tab" || e.key.startsWith("Arrow")) delete document.documentElement.dataset.ptr; }, true);
