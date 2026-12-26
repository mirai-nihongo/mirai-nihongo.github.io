// Yangi yil archasi (願い): har kim tilak yozib o'yinchoq iladi.
// tree/{id}: { s, c, at, h } — o'yinchoq (hamma ko'radi) · wishes/{id}: { t } — matn (faqat o'zi ham ilganlar o'qiydi)
// wishOwn/{uid}: { ids } — kimniki ekani (faqat o'zi). Muallif hech bir ochiq hujjatda yo'q.
import { ic } from "./icons.js?v=d0b6658f";
import { doc, getDoc, updateDoc, deleteField, writeBatch, getDocs, collection, query, orderBy, limit, serverTimestamp, getCountFromServer } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";
import { art } from "./art.js?v=b8cff6bc";
import { t, addT, LANG } from "./i18n.js?v=42455904";
import { sheet, esc } from "./ui.js?v=87d3199f";

let C;
export function initTree(ctx) { C = ctx; }
addT({
  uz: { tr_nav: "Tilaklar archasi", tr_h: "Tilaklar archasi", tr_sub: "Tilagingizni yozib, archaga iling. O'yinchoqni bossangiz, ichidagi tilak ochiladi.", tr_add: "Tilak ilish", tr_more: "Yana tilak ilish", tr_full: "Siz 3 ta tilak ildingiz", tr_ban: "Archaga tilak iling", tr_ban_n: "{0} ta tilak osilgan. Siznikini kutyapmiz!", tr_ban_0: "Archa hali bo'sh. Birinchi tilak siznikidan boshlansin!",
    tr_t: "Tilagingiz", tr_ph: "Hammaga yakuniy imtihonlarda omad!", tr_see: "Kim yozgani saytda hech kimga ko'rinmaydi. Ism yoki guruhingizni aytmoqchi bo'lsangiz, matnning o'ziga yozing.", tr_shape: "O'yinchoq", tr_color: "Rangi", tr_hang: "Archaga ilish", tr_lock: "Ichida tilak bor", tr_lock_d: "O'qish uchun avval o'zingiz ham bitta tilak iling.", tr_toy: "O'yinchoq", tr_locked: "Boshqalarning tilaklari o'zingiznikini ilganingizdan keyin ochiladi.",
    tr_gift: "Tilagingiz ilindi! Sizga ham bir tilak:", tr_first: "Tilagingiz ilindi! Siz birinchilardansiz. Do'stlaringizni ham chaqiring.", tr_rnd: "Tasodifiy tilak", tr_share: "Do'stlarni chaqirish", tr_share_t: "MIRAI archasiga tilak ildim. Sen ham il!", tr_del: "O'chirish", tr_del_q: "Tilak o'chirilsinmi? Qaytarib bo'lmaydi.", tr_edit: "Tahrirlash", tr_save: "Saqlash",
    tr_g0: "Yana {0} ta tilak: archada chiroqlar yonadi", tr_g1: "Yana {0} ta tilak: tepadagi yulduz yonadi", tr_g2: "Yana {0} ta tilak: mushak otiladi", tr_g3: "{0} ta tilak! Archa to'liq yondi", tr_link: "Havola va @ belgisini yozib bo'lmaydi", tr_empty: "Avval tilakni yozing", tr_err: "Ilinmadi: {0}", tr_off: "Archa hozircha ochilmadi. Birozdan keyin qayta kiring.", tr_mine: "Sizniki", tr_like: "Yoqdi", tr_older: "Oldingi tilaklar", tr_newer: "Yangi tilaklar", tr_prev: "Archada shunday ko'rinadi" },
  en: { tr_nav: "Wish tree", tr_h: "Wish tree", tr_sub: "Write a wish and hang it on the tree. Tap an ornament to read the wish inside.", tr_add: "Hang a wish", tr_more: "Hang another wish", tr_full: "You have hung 3 wishes", tr_ban: "Hang a wish on the tree", tr_ban_n: "{0} wishes so far. Yours is missing!", tr_ban_0: "The tree is still empty. Be the first!",
    tr_t: "Your wish", tr_ph: "Good luck to everyone in the finals!", tr_see: "Nobody on the site sees who wrote it. If you want to mention your name or group, put it in the text itself.", tr_shape: "Ornament", tr_color: "Colour", tr_hang: "Hang on the tree", tr_lock: "There is a wish inside", tr_lock_d: "Hang a wish of your own to read it.", tr_toy: "Ornament", tr_locked: "Other people's wishes open once you hang your own.",
    tr_gift: "Your wish is up! Here is one for you:", tr_first: "Your wish is up! You are one of the first. Invite your friends too.", tr_rnd: "Random wish", tr_share: "Invite friends", tr_share_t: "I hung a wish on the MIRAI tree. Add yours!", tr_del: "Delete", tr_del_q: "Delete this wish? This can't be undone.", tr_edit: "Edit", tr_save: "Save",
    tr_g0: "{0} more wishes to switch on the lights", tr_g1: "{0} more wishes to light the star", tr_g2: "{0} more wishes for fireworks", tr_g3: "{0} wishes! The whole tree is lit", tr_link: "Links and @ are not allowed", tr_empty: "Write your wish first", tr_err: "Couldn't hang it: {0}", tr_off: "The tree isn't available yet. Please come back a bit later.", tr_mine: "Yours", tr_like: "Like", tr_older: "Older wishes", tr_newer: "Newer wishes", tr_prev: "How it looks on the tree" },
  ru: { tr_nav: "Ёлка желаний", tr_h: "Ёлка желаний", tr_sub: "Напишите пожелание и повесьте на ёлку. Нажмите на игрушку — откроется пожелание.", tr_add: "Повесить пожелание", tr_more: "Повесить ещё одно", tr_full: "Вы повесили 3 пожелания", tr_ban: "Повесьте пожелание на ёлку", tr_ban_n: "Уже пожеланий: {0}. Ждём ваше!", tr_ban_0: "Ёлка пока пустая. Начните первым!",
    tr_t: "Ваше пожелание", tr_ph: "Всем удачи на итоговых экзаменах!", tr_see: "На сайте никто не увидит, кто написал. Если хотите назвать имя или группу, напишите это в самом тексте.", tr_shape: "Игрушка", tr_color: "Цвет", tr_hang: "Повесить на ёлку", tr_lock: "Внутри пожелание", tr_lock_d: "Чтобы прочитать, сначала повесьте своё.", tr_toy: "Игрушка", tr_locked: "Чужие пожелания откроются, когда вы повесите своё.",
    tr_gift: "Пожелание на ёлке! А это — вам:", tr_first: "Пожелание на ёлке! Вы среди первых. Позовите друзей.", tr_rnd: "Случайное пожелание", tr_share: "Позвать друзей", tr_share_t: "Я повесил пожелание на ёлку MIRAI. Повесь и ты!", tr_del: "Удалить", tr_del_q: "Удалить пожелание? Вернуть его нельзя.", tr_edit: "Изменить", tr_save: "Сохранить",
    tr_g0: "Ещё {0} — и на ёлке загорятся огни", tr_g1: "Ещё {0} — и загорится звезда", tr_g2: "Ещё {0} — и будет салют", tr_g3: "Пожеланий: {0}! Ёлка горит целиком", tr_link: "Ссылки и @ писать нельзя", tr_empty: "Сначала напишите пожелание", tr_err: "Не получилось: {0}", tr_off: "Ёлка пока недоступна. Загляните чуть позже.", tr_mine: "Ваше", tr_like: "Нравится", tr_older: "Более ранние", tr_newer: "Более новые", tr_prev: "Так это выглядит на ёлке" },
});
const GOALS = [10, 30, 60], MAXW = 3;
const TPL = {
  uz: ["Hammaga yakuniy imtihonlarda omad!", "Yangi yilda hammaga sog'liq va omad!", "___-guruhdan hammaga salom!"],
  en: ["Good luck to everyone in the finals!", "Health and luck to all in the new year!", "Hello to everyone from group ___!"],
  ru: ["Всем удачи на итоговых экзаменах!", "Всем здоровья и удачи в новом году!", "Всем привет от группы ___!"],
};
const TPJ = [["合格祈願！", { uz: "imtihondan o'tish tilagi", en: "a wish to pass the exam", ru: "пожелание сдать экзамен" }], ["みんな、がんばって！", { uz: "hammaga omad, bo'sh kelmang", en: "do your best, everyone", ru: "все, держитесь" }], ["今年も よろしく！", { uz: "bu yil ham birga bo'laylik", en: "let's get along this year too", ru: "и в этом году будем вместе" }]];

// ---------- O'yinchoqlar ----------
const COL = ["#E4574D", "#F2B63C", "#4FA3E3", "#59B36B", "#B57BE0", "#F08BB4"];
const cap = `<path d="M17 7h6v5h-6z" fill="#E8D6A0"/><path d="M20 7V3" stroke="#E8D6A0" stroke-width="1.6"/>`;
const SHAPES = [
  c => `${cap}<circle cx="20" cy="25" r="13" fill="${c}"/><path d="M8 24q12 6 24 0" stroke="#fff" stroke-opacity=".75" stroke-width="2.4" fill="none"/><circle cx="15" cy="19" r="3" fill="#fff" opacity=".55"/>`,
  c => `<path d="M20 6V2" stroke="#E8D6A0" stroke-width="1.6"/><path d="M20 5l4.7 10 10.8 1.3-8 7.5 2.1 10.8L20 29.2l-9.6 5.4 2.1-10.8-8-7.5L15.3 15z" fill="${c}"/><path d="M20 11l2.6 5.7-5 0z" fill="#fff" opacity=".5"/>`,
  c => `${cap}<path d="M9 30c3-3 3-6 3-10 0-6 4-9 8-9s8 3 8 9c0 4 0 7 3 10z" fill="${c}"/><circle cx="20" cy="33" r="3" fill="#E8D6A0"/><path d="M12.5 23h15" stroke="#fff" stroke-opacity=".7" stroke-width="2"/>`,
  c => `<path d="M20 9V2" stroke="${c}" stroke-width="2"/><path d="M4 17L20 8l16 9v18H4z" fill="#D9A86C"/><path d="M4 17L20 8l16 9" fill="none" stroke="${c}" stroke-width="3" stroke-linejoin="round"/><text x="20" y="31" text-anchor="middle" font-size="14" font-weight="700" fill="#5a3a18" font-family="Noto Serif JP,serif">願</text>`,
  c => `<path d="M20 6V2" stroke="#E8D6A0" stroke-width="1.6"/><path d="M20 5c10 0 15 8 15 17s-6 14-15 14S5 31 5 22 10 5 20 5z" fill="${c}"/><ellipse cx="20" cy="18" rx="10" ry="8" fill="#FFF4E2"/><circle cx="16" cy="18" r="2" fill="#222"/><circle cx="24" cy="18" r="2" fill="#222"/><path d="M17 23q3 2 6 0" stroke="#222" stroke-width="1.4" fill="none"/><path d="M14 31h12" stroke="#F6D77A" stroke-width="2.4"/>`,
  c => `<path d="M20 6V2" stroke="#E8D6A0" stroke-width="1.6"/><rect x="13" y="5" width="14" height="4" rx="1" fill="#3a2a20"/><rect x="8" y="9" width="24" height="22" rx="9" fill="${c}"/><path d="M9 15h22M8 20h24M9 25h22" stroke="#fff" stroke-opacity=".45" stroke-width="1.3"/><rect x="13" y="31" width="14" height="4" rx="1" fill="#3a2a20"/>`,
];
const toy = (s, c) => `<svg viewBox="0 0 40 40" aria-hidden="true">${(SHAPES[s] || SHAPES[0])(COL[c] || COL[0])}</svg>`;

// Archadagi o'rinlar: pastga qarab kengayib boradi
const SLOTS = (() => { const rows = [[24, 2, 6], [31, 3, 11], [39.5, 3, 12], [46.5, 4, 18], [55, 4, 19], [62, 5, 25], [70, 6, 28], [77.5, 6, 33], [85, 7, 37]], o = [];
  rows.forEach(([y, n, half]) => { for (let i = 0; i < n; i++) { const k = i / (n - 1) * 2 - 1; o.push([50 + k * half, y + (k * k) * 1.8]); } });
  const out = []; let j = 11; while (out.length < o.length) { while (!o[j % o.length] || out.includes(o[j % o.length])) j++; out.push(o[j % o.length]); j += 17; } return out; })();
const PER = SLOTS.length;
// Shoxlar: har qavat — tishli etak, yorug' chap tomoni va uchlaridagi qor
const tier = (y, w, h, a, b, id) => {
  const n = 7, pts = []; for (let i = 0; i <= n; i++) { const k = i / n * 2 - 1; pts.push([50 + k * w, y + h + (1 - k * k) * 5]); }
  let e = ""; for (let i = n; i > 0; i--) { const [x1, y1] = pts[i], [x0, y0] = pts[i - 1]; e += `Q${((x1 + x0) / 2 + 1).toFixed(1)} ${((y1 + y0) / 2 - 3.6).toFixed(1)} ${x0.toFixed(1)} ${y0.toFixed(1)}`; }
  const body = `M50 ${y}C${50 + w * .22} ${y + h * .42} ${50 + w * .55} ${y + h * .8} ${50 + w} ${y + h}${e}C${50 - w * .55} ${y + h * .8} ${50 - w * .22} ${y + h * .42} 50 ${y}Z`;
  const snow = pts.map(([x, yy], i) => i === 0 || i === n ? `<ellipse cx="${(x + (i ? -1.7 : 1.7)).toFixed(1)}" cy="${(yy - .9).toFixed(1)}" rx="2.1" ry=".8" transform="rotate(${i ? 24 : -24} ${x.toFixed(1)} ${yy.toFixed(1)})"/>` : "").join("");
  const br = [-.62, -.3, .05, .36, .66].map(k => `M${(50 + k * w * .55).toFixed(1)} ${(y + h * (.42 + Math.abs(k) * .3)).toFixed(1)}q${(k * 5).toFixed(1)} 3 ${(k * 9).toFixed(1)} ${(h * .3).toFixed(1)}`).join("");
  return `<g><path d="${body}" fill="url(#${id})"/><path d="${br}" stroke="#fff" stroke-opacity=".09" stroke-width="1.3" fill="none" stroke-linecap="round"/><path d="M50 ${y}C${50 - w * .22} ${y + h * .42} ${50 - w * .55} ${y + h * .8} ${50 - w} ${y + h}" stroke="#A9E6C4" stroke-opacity=".35" stroke-width=".8" fill="none"/><g fill="#F4F8FF">${snow}</g></g>`; };
const GARL = [[33, 12, 5], [49, 20, 6], [65, 29, 7], [81, 37, 7]];
const garland = GARL.map(([y, w, d], i) => { const s = i % 2 ? -1 : 1; return `M${50 - w * s} ${y - 2}Q50 ${y + d} ${50 + w * s} ${y - 3}`; });
const LIGHTS = GARL.flatMap(([y, w, d], i) => { const s = i % 2 ? -1 : 1, n = 5 + i * 2; return Array.from({ length: n }, (_, j) => { const k = (j + .5) / n, x0 = 50 - w * s, x1 = 50 + w * s, q = 1 - k; return [q * q * x0 + 2 * q * k * 50 + k * k * x1, q * q * (y - 2) + 2 * q * k * (y + d) + k * k * (y - 3)]; }); });
const STAR = `M50 2.200l2.5 5.3 5.8.7-4.3 4 1.1 5.700L50 15l-5.1 2.9 1.1-5.7-4.3-4 5.8-.7z`;
const TREE = n => `<svg class="tr-svg" viewBox="0 0 100 112" aria-hidden="true"><defs>
    ${[["a", "#2F9068", "#1B6147"], ["b", "#27805C", "#17553F"], ["c", "#207150", "#134A37"], ["d", "#1A6146", "#0F3E2F"]].map(([i, x, y]) => `<linearGradient id="tg${i}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${x}"/><stop offset="1" stop-color="${y}"/></linearGradient>`).join("")}
    <radialGradient id="tgl"><stop offset="0" stop-color="#FFE9A8" stop-opacity=".95"/><stop offset="1" stop-color="#FFE9A8" stop-opacity="0"/></radialGradient></defs>
  <path d="M45.5 90h9l1.5 14h-12z" fill="#6B4630"/><path d="M45.5 90h3l-.5 14h-4z" fill="#8A5E42"/>
  ${tier(58, 43, 32, 0, 0, "tgd")}${tier(42, 34, 28, 0, 0, "tgc")}${tier(26, 25, 25, 0, 0, "tgb")}${tier(12, 16, 22, 0, 0, "tga")}
  <path d="${garland.join("")}" fill="none" stroke="#F3D27A" stroke-opacity=".75" stroke-width=".7"/>
  <g class="tr-l ${n >= GOALS[0] ? "on" : ""}">${LIGHTS.map(([x, y], i) => `<circle cx="${x.toFixed(1)}" cy="${(y + .9).toFixed(1)}" r="1.150" class="l${i % 3}"/>`).join("")}</g>
  <g class="tr-star ${n >= GOALS[1] ? "on" : ""}"><circle cx="50" cy="10.5" r="15" fill="url(#tgl)" class="gl"/><path d="${STAR}"/><path d="M50 2.200V11l2.5-3.500z" class="hl"/></g></svg>`;
// Manzara: oy, Fudzi, torii va qor uyumlari
const SCENE = `<svg class="tr-bg" viewBox="0 0 400 480" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs>
    <linearGradient id="ts" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#101B3F"/><stop offset=".6" stop-color="#31457F"/><stop offset="1" stop-color="#8A8FBF"/></linearGradient>
    <radialGradient id="tm"><stop offset="0" stop-color="#FFF6DC" stop-opacity=".5"/><stop offset="1" stop-color="#FFF6DC" stop-opacity="0"/></radialGradient>
    <linearGradient id="tf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5A68A3"/><stop offset="1" stop-color="#7E88BB"/></linearGradient></defs>
  <rect width="400" height="480" fill="url(#ts)"/><circle cx="322" cy="78" r="80" fill="url(#tm)"/><circle cx="322" cy="78" r="26" fill="#FFF3D0"/>
  <g fill="#fff">${[[38, 42, 1.4], [82, 96, 1], [130, 34, 1.1], [58, 160, 1], [178, 70, .9], [246, 40, 1.3], [270, 128, 1], [366, 150, 1.2], [22, 232, 1], [384, 214, .9], [120, 140, .8], [214, 22, .9]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" opacity=".8"/>`).join("")}</g>
  <path d="M-20 400L108 262Q126 250 144 262L280 400Z" fill="url(#tf)"/><path d="M86 286L108 262Q126 250 144 262L168 286L154 281L142 293L127 281L113 294L100 281Z" fill="#EEF2FF"/>
  <path d="M0 392Q100 366 210 384T400 372V480H0Z" fill="#B9C3E6"/>
  <g transform="translate(308 322)" fill="#C8443B"><path d="M0 4Q34 10 68 4L66 11Q34 17 2 11Z"/><rect x="8" y="20" width="52" height="5"/><path d="M14 13h6l1 52h-8zM48 13h6l1 52h-8z"/></g>
  <path d="M0 418Q90 392 200 408T400 402V480H0Z" fill="#DCE4F6"/><path d="M0 446Q120 424 230 438T400 434V480H0Z" fill="#fff"/></svg>`;
const GIFTS = `<svg class="tr-gifts" viewBox="0 0 100 20" aria-hidden="true"><g><rect x="20" y="7" width="13" height="11" rx="1" fill="#D73A31"/><path d="M25.5 7h2v11h-2zM20 11.500h13v1.600H20z" fill="#F6D77A"/><path d="M26.5 7c-4-5-6-1 0 0 4-5 6-1 0 0" fill="none" stroke="#F6D77A" stroke-width="1.3"/></g><g><rect x="64" y="9" width="11" height="9" rx="1" fill="#3E7BC0"/><path d="M68.6 9h1.800v9h-1.800z" fill="#fff"/></g><g><rect x="74" y="11.5" width="9" height="7" rx="1" fill="#E9B23C"/><path d="M74 14.200h9v1.500h-9z" fill="#C8443B"/></g></svg>`;
const FIRE = `<div class="tr-fire" aria-hidden="true">${[[15, 14, "#F6D77A"], [83, 27, "#F08BB4"], [90, 46, "#7FC8F8"], [9, 40, "#8FE3A2"]].map(([x, y, c], i) => `<svg viewBox="-20 -20 40 40" style="left:${x}%;top:${y}%;--d:${i * .9}s">${Array.from({ length: 12 }, (_, k) => { const a = k * 30 * Math.PI / 180; return `<path d="M${(5 * Math.cos(a)).toFixed(1)} ${(5 * Math.sin(a)).toFixed(1)}L${(15 * Math.cos(a)).toFixed(1)} ${(15 * Math.sin(a)).toFixed(1)}" stroke="${c}" stroke-width="1.6" stroke-linecap="round"/>`; }).join("")}</svg>`).join("")}</div>`;

// ---------- Ma'lumot ----------
const D = (...p) => doc(C.db, ...p);
let own = [], texts = {};
const ms = x => x && x.toMillis ? x.toMillis() : Date.now();
async function load() {
  const [s, o] = await Promise.all([getDocs(query(collection(C.db, "tree"), orderBy("at", "desc"), limit(200))), getDoc(D("wishOwn", C.S.user.uid))]);
  const W = s.docs.map(d => { const x = d.data({ serverTimestamps: "estimate" }); return { id: d.id, ...x, at: ms(x.at), h: x.h || {} }; }).sort((a, b) => a.at - b.at);
  own = o.exists() ? o.data().ids || [] : [];
  // admin o'chirgan tilagimiz ro'yxatda qolmasin
  if (W.length < 200) for (const id of own.filter(x => !W.some(w => w.id === x))) { try { const b = writeBatch(C.db); b.set(D("wishOwn", C.S.user.uid), { ids: own.filter(x => x !== id) }); await b.commit(); own = own.filter(x => x !== id); } catch (e) {} }
  return W;
}
const textOf = async id => texts[id] ?? (texts[id] = ((await getDoc(D("wishes", id))).data() || {}).t || "");
export const season = () => { const d = new Date(), m = d.getMonth(), x = d.getDate(); return m === 11 || (m === 0 && x <= 15); };
export async function treeBanner() {
  if (!season()) return "";
  try { const n = (await getCountFromServer(collection(C.db, "tree"))).data().count;
    return `<a class="tr-ban" href="#/tree">${art("tree", "strip-art")}<span><b>${t("tr_ban")}</b><small>${n ? t("tr_ban_n", n) : t("tr_ban_0")}</small></span><span class="btn sm">${t("tr_add")}</span></a>`;
  } catch (e) { return ""; }
}

// ---------- Sahifa ----------
let pageNo = 0, NOW = [];
export async function viewTree() {
  pageNo = 0; texts = {}; C.loading();
  try { NOW = await load(); } catch (e) { console.warn("tree", e); return C.page(`<section class="card narrow center"><div class="big-kanji">願</div><p>${t("tr_off")}</p><a class="btn" href="#/">${t("to_home")}</a></section>`, "tree"); }
  draw();
}
const q = s => document.querySelector(s);
function draw(fresh) {
  const W = NOW, n = W.length, g = GOALS.findIndex(x => n < x), mine = W.filter(w => own.includes(w.id));
  const pages = Math.max(1, Math.ceil(n / PER)), end = n - pageNo * PER, from = Math.max(0, end - PER), show = W.slice(from, end), y = window.scrollY;
  C.page(`<section class="tr-top"><h1>${t("tr_h")} <span class="h-jp" lang="ja">願いの木</span></h1><p class="muted">${t("tr_sub")}</p></section>
  <div class="tr-wrap"><div class="tr-scene" id="tr-scene"><div class="tr-cam" id="tr-cam">${SCENE}${n >= GOALS[2] ? FIRE : ""}<div class="tr-tree">${TREE(n)}
    ${show.map((w, i) => { const [x, yy] = SLOTS[(from + i) % PER]; return `<button type="button" class="tr-toy ${own.includes(w.id) ? "me" : ""} ${w.id === fresh ? "new" : ""}" data-w="${w.id}" style="left:${x.toFixed(1)}%;top:${(yy / 1.12).toFixed(1)}%;--t:${(3.4 + (i * 37 % 20) / 10).toFixed(1)}s;--o:-${(i * 53 % 40) / 10}s" aria-label="${t("tr_toy")} ${from + i + 1}">${toy(w.s, w.c)}</button>`; }).join("")}</div>${GIFTS}</div>
    <div class="tr-over" id="tr-over" hidden></div>
    ${pages > 1 ? `<div class="tr-pg"><button class="btn sm" id="tr-o" ${pageNo + 1 >= pages ? "disabled" : ""}>← ${t("tr_older")}</button><button class="btn sm" id="tr-nw" ${pageNo ? "" : "disabled"}>${t("tr_newer")}</button></div>` : ""}</div>
  <aside class="tr-side"><div class="card"><b>${g < 0 ? t("tr_g3", n) : t("tr_g" + g, GOALS[g] - n)}</b><span class="bar"><i style="width:${g < 0 ? 100 : Math.round(100 * n / GOALS[g])}%"></i></span>
      ${own.length ? "" : `<p class="muted small">${t("tr_locked")}</p>`}
      ${own.length < MAXW ? `<button class="btn primary wide" id="tr-add">${t(own.length ? "tr_more" : "tr_add")}</button>` : `<p class="muted small">${t("tr_full")}</p>`}
      ${own.length && n > mine.length ? `<button class="btn wide" id="tr-r">${t("tr_rnd")}</button>` : ""}<button class="btn ghost wide" id="tr-s">${t("tr_share")}</button></div>
    ${mine.length ? `<div class="card tr-mine">${mine.map(w => `<button type="button" data-w="${w.id}">${toy(w.s, w.c)}<span data-mt="${w.id}">${t("tr_mine")}</span><b>${ic("heart")} ${Object.keys(w.h).length}</b></button>`).join("")}</div>` : ""}</aside></div>`, "tree");
  if (fresh || pageNo) window.scrollTo(0, y);
  mine.forEach(async w => { try { const x = await textOf(w.id), e = q(`[data-mt="${w.id}"]`); if (e && x) e.textContent = x; } catch (e) {} });
  document.querySelectorAll("[data-w]").forEach(b => b.onclick = () => zoom(b.dataset.w));
  if (q("#tr-add")) q("#tr-add").onclick = () => edit();
  if (q("#tr-r")) q("#tr-r").onclick = () => zoom(rnd());
  q("#tr-s").onclick = share;
  if (q("#tr-o")) { q("#tr-o").onclick = () => { pageNo++; draw(); }; q("#tr-nw").onclick = () => { pageNo--; draw(); }; }
}
const rnd = () => { const o = NOW.filter(w => !own.includes(w.id)); return o.length ? o[Math.floor(Math.random() * o.length)].id : null; };
function share() {
  const url = "https://mirai-nihongo.github.io/?go=/tree", text = t("tr_share_t");
  if (navigator.share) navigator.share({ text, url }).catch(() => {}); else window.open(`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`, "_blank", "noopener");
}

// O'yinchoqqa yaqinlashish: kamera shu nuqtaga suriladi, keyin tilak taxtachasi osilib tushadi
let zid = 0;
async function zoom(id, head = "") {
  const w = NOW.find(x => x.id === id); if (!w) return; const my = ++zid;
  const at = NOW.indexOf(w), pg = Math.floor((NOW.length - 1 - at) / PER);
  if (!q(`.tr-toy[data-w="${id}"]`)) { pageNo = Math.min(pg, Math.ceil(NOW.length / PER) - 1); draw(); }
  const b = q(`.tr-toy[data-w="${id}"]`), sc = q("#tr-scene"), cam = q("#tr-cam"), ov = q("#tr-over"); if (!b) return;
  const top = q(".top").offsetHeight + 8, sr = sc.getBoundingClientRect(); if (sr.top < top || sr.bottom > innerHeight) window.scrollBy({ top: sr.top - top, behavior: "auto" });
  const r = b.getBoundingClientRect(), s = sc.getBoundingClientRect(), K = 3.4;
  const m = new DOMMatrix(getComputedStyle(cam).transform), cx = (r.left + r.width / 2 - s.left - m.e) / m.a, cy = (r.top + r.height / 2 - s.top - m.f) / m.a;
  sc.classList.add("zoomed"); cam.style.transform = `translate(${s.width / 2 - cx * K}px,${s.height * .2 - cy * K}px) scale(${K})`;
  const locked = !own.length; ov.hidden = false; ov.innerHTML = "";
  let tx = ""; const wait = new Promise(f => setTimeout(f, matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 520));
  try { if (!locked) tx = await textOf(id); } catch (e) { tx = t("error"); }
  await wait; if (my !== zid || !ov.isConnected) return;
  const mine = own.includes(id), me = C.S.user.uid;
  const put = (first) => {
    const n = Object.keys(w.h).length;
    ov.innerHTML = `<button type="button" class="tr-x" data-close aria-label="×">×</button>${head ? `<h2 class="tr-hd">${head}</h2>` : ""}<div class="tr-ema ${first ? "in" : ""}"><i aria-hidden="true"></i>${locked ? `<p class="lk">${t("tr_lock")}</p><small>${t("tr_lock_d")}</small>` : `<p>${esc(tx)}</p>`}</div>
      <div class="tr-act">${locked ? `<button class="btn primary" data-a>${t("tr_add")}</button>` : mine ? `<span class="tr-ct">${ic("heart")} ${n}</span><button class="btn sm" data-e>${t("tr_edit")}</button>` : `<button class="btn ${w.h[me] ? "primary" : ""}" data-h aria-pressed="${!!w.h[me]}">${ic("heart")} ${n || t("tr_like")}</button><button class="btn" data-r>${t("tr_rnd")}</button>`}
      ${mine || C.S.profile.isAdmin ? `<button class="btn sm ghost" data-d>${t("tr_del")}</button>` : ""}</div>`;
    const on = (k, f) => { const e = ov.querySelector(`[data-${k}]`); if (e) e.onclick = f; };
    on("a", () => edit()); on("e", () => edit(w, tx)); on("r", () => { let x = rnd(), i = 0; while (x === id && i++ < 9) x = rnd(); zoom(x); });
    on("h", async () => { const add = !w.h[me]; if (add) w.h[me] = true; else delete w.h[me]; put(); if (add) burst(ov.querySelector("[data-h]")); try { await updateDoc(D("tree", id), { ["h." + me]: add ? true : deleteField() }); } catch (x) { if (add) delete w.h[me]; else w.h[me] = true; put(); } });
    on("d", async () => { if (!confirm(t("tr_del_q"))) return; try { const bt = writeBatch(C.db); bt.delete(D("tree", id)); bt.delete(D("wishes", id)); if (mine) bt.set(D("wishOwn", me), { ids: own.filter(x => x !== id) }); await bt.commit(); NOW = await load(); draw(); } catch (x) { alert(t("error") + ": " + x.message); } });
  };
  put(true);
  const close = () => { zid++; ov.hidden = true; ov.innerHTML = ""; cam.style.transform = ""; sc.classList.remove("zoomed"); };
  ov.onclick = e => { if (e.target === ov || e.target.closest("[data-close]")) close(); };
}
function burst(b) { if (!b || !b.animate || document.documentElement.classList.contains("lite")) return; for (let i = 0; i < 6; i++) { const e = document.createElement("span"); e.className = "tr-hrt"; e.innerHTML = ic("heart"); b.append(e); e.animate([{ transform: "translate(-50%,0) scale(.6)", opacity: 1 }, { transform: `translate(${-50 + (i - 2.5) * 46}%,${-46 - (i % 3) * 16}px) scale(1)`, opacity: 0 }], { duration: 800 + i * 60, easing: "ease-out" }).onfinish = () => e.remove(); } }

// ---------- Yozish ----------
function edit(w, old = "") {
  let s = w ? w.s : Math.floor(Math.random() * 6), c = w ? w.c : Math.floor(Math.random() * 6);
  const m = sheet(`<h2>${t(w ? "tr_edit" : "tr_add")}</h2><form id="tr-f">
    <div class="tr-pick"><span class="tr-pv" id="tr-pv" title="${t("tr_prev")}"></span><div><div class="tr-sh" role="group" aria-label="${t("tr_shape")}">${SHAPES.map((_, i) => `<button type="button" data-s="${i}" aria-label="${t("tr_shape")} ${i + 1}"></button>`).join("")}</div>
      <div class="tr-co" role="group" aria-label="${t("tr_color")}">${COL.map((x, i) => `<button type="button" data-c="${i}" style="--c:${x}" aria-label="${t("tr_color")} ${i + 1}"></button>`).join("")}</div></div></div>
    <label>${t("tr_t")}<textarea name="t" maxlength="140" rows="3" placeholder="${esc(t("tr_ph"))}">${esc(old)}</textarea></label>
    <div class="tr-tpl">${(TPL[LANG()] || TPL.uz).map(x => `<button type="button" class="chip-btn" data-x="${esc(x)}">${esc(x)}</button>`).join("")}${TPJ.map(([x, g]) => `<button type="button" class="chip-btn" data-x="${esc(x)}"><b class="jp">${x}</b> <small>${esc(g[LANG()] || g.uz)}</small></button>`).join("")}</div>
    <p class="muted small">${t("tr_see")}</p><div id="tr-e"></div><button class="btn primary wide">${t(w ? "tr_save" : "tr_hang")}</button></form>`, { cls: "tr-m" });
  const f = m.querySelector("#tr-f"), pv = () => { m.querySelector("#tr-pv").innerHTML = toy(s, c); f.querySelectorAll("[data-s]").forEach(b => { b.classList.toggle("on", +b.dataset.s === s); b.innerHTML = toy(+b.dataset.s, c); }); f.querySelectorAll("[data-c]").forEach(b => b.classList.toggle("on", +b.dataset.c === c)); };
  pv();
  f.onclick = e => { const b = e.target.closest("[data-s],[data-c],[data-x]"); if (!b) return; if (b.dataset.s) s = +b.dataset.s; if (b.dataset.c) c = +b.dataset.c;
    if (b.dataset.x) { f.t.value = b.dataset.x; const i = b.dataset.x.indexOf("___"); f.t.focus(); if (i >= 0) f.t.setSelectionRange(i, i + 3); } pv(); };
  f.onsubmit = async e => {
    e.preventDefault(); const tx = f.t.value.trim(), err = x => { m.querySelector("#tr-e").innerHTML = `<div class="flash error">${esc(x)}</div>`; };
    if (!tx || /^_+$/.test(tx)) return err(t("tr_empty"));
    if (/https?:|www\.|t\.me|@/i.test(tx)) return err(t("tr_link"));
    const go = f.querySelector(".btn.wide"); go.disabled = true;
    try {
      const b = writeBatch(C.db), id = w ? w.id : doc(collection(C.db, "tree")).id;
      if (w) { b.update(D("tree", id), { s, c }); b.set(D("wishes", id), { t: tx }); }
      else { b.set(D("tree", id), { s, c, at: serverTimestamp(), h: {} }); b.set(D("wishes", id), { t: tx }); b.set(D("wishOwn", C.S.user.uid), { ids: [...own, id] }); }
      await b.commit(); texts[id] = tx; m.close(); pageNo = 0; NOW = await load(); draw(id);
      if (!w) setTimeout(() => { if (!q("#tr-scene") || q(".modal")) return; const r = rnd(); if (r) zoom(r, t("tr_gift")); else { const k = sheet(`<div class="center"><h2>${t("tr_first")}</h2><button class="btn primary" id="tr-s2">${t("tr_share")}</button></div>`); k.querySelector("#tr-s2").onclick = share; } }, 1900);
    } catch (x) { go.disabled = false; err(t("tr_err", x.message)); }
  };
}
