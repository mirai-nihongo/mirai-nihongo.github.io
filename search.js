// Umumiy qidiruv: kanji, so'z, qoida va gaplar. Yaponcha, romaji yoki tarjima bilan izlasa bo'ladi.
import { ic } from "./icons.js?v=ef52a50b";
import { KANJI } from "./kanji-data.js?v=6cd21747";
import { VOCAB } from "./vocab-data.js?v=866ecc5e";
import { SENTENCES, GRAMMAR } from "./sentence-data.js?v=9111a773";
import { CONTENT_EN } from "./content-en.js?v=a7dba20a";
import { CONTENT_RU } from "./content-ru.js?v=adeb5901";
import { romajiToKana, toHira } from "./kana.js?v=3a73291e";
import { jpText } from "./practice.js?v=35a0870d";
import { t, addT } from "./i18n.js?v=42455904";
import { esc } from "./ui.js?v=87d3199f";

let C;
export function initSearch2(ctx) { C = ctx; }
addT({
  uz: { s_ph: "Kanji, so'z yoki qoida qidiring", s_h: "Qidiruv", s_none: "«{0}» bo'yicha hech narsa topilmadi", s_none_d: "Yaponcha (たべます), lotincha (tabemasu) yoki tarjimasi (yemoq) bilan yozib ko'ring.", s_words: "So'zlar", s_rules: "Qoidalar", s_sents: "Gaplar", s_tip: "Yaponcha, lotincha yoki tarjimasi bilan yozing: 水, mizu, suv", s_more: "va yana {0} ta, so'rovni aniqroq yozing" },
  en: { s_ph: "Search kanji, words or rules", s_h: "Search", s_none: "Nothing found for “{0}”", s_none_d: "Try Japanese (たべます), romaji (tabemasu) or the meaning (eat).", s_words: "Words", s_rules: "Rules", s_sents: "Sentences", s_tip: "Type Japanese, romaji or a meaning: 水, mizu, water", s_more: "and {0} more, try a more exact query" },
  ru: { s_ph: "Поиск: кандзи, слово, правило", s_h: "Поиск", s_none: "По запросу «{0}» ничего не найдено", s_none_d: "Попробуйте по-японски (たべます), латиницей (tabemasu) или перевод (есть).", s_words: "Слова", s_rules: "Правила", s_sents: "Предложения", s_tip: "Пишите по-японски, латиницей или перевод: 水, mizu, вода", s_more: "и ещё {0}, уточните запрос" },
});
const norm = s => String(s || "").toLowerCase().normalize("NFKC").replace(/[ʻʼ‘’`´]/g, "'").replace(/ё/g, "е").replace(/[()～~〜\s・.。、]+/g, " ").trim();
let IDX = null;
function index() {
  if (IDX) return IDX;
  const all = (o, id) => [CONTENT_EN[o][id], CONTENT_RU[o][id]].map(x => Array.isArray(x) ? x[0] : x);
  IDX = {
    kanji: KANJI.map(k => ({ it: k, jp: [k.k, ...[...k.on, ...k.kun].map(x => toHira(norm(x)).replace(/ /g, "")), toHira(k.ex.r), k.ex.w], tr: [k.m, ...all("kanji", k.id)].map(norm) })),
    words: VOCAB.map(v => ({ it: v, jp: [toHira(norm(v.kana)).replace(/ /g, ""), v.kanji, ...(v.alt || []).map(x => toHira(norm(x)))], tr: [v.uz, ...all("vocab", v.id)].map(norm) })),
    rules: Object.entries(GRAMMAR).flatMap(([l, gs]) => gs.map(g => ({ it: { ...g, l: +l, g }, jp: [toHira(norm(g.p)).replace(/ /g, ""), ...g.ex.map(x => toHira(norm(x)).replace(/ /g, ""))], tr: [g.p, g.uz].map(norm) }))),
    sents: SENTENCES.map(s => ({ it: s, jp: [toHira(s.chunks.join(""))], tr: [s.uz, ...all("sent", s.id)].map(norm) })),
  };
  return IDX;
}
const JP = /[぀-ヿ一-鿿]/;
function find(q) {
  const n = norm(q), jp = JP.test(q), k = toHira(n.replace(/ /g, "")); if (!n) return null;
  // lotincha yozuv: romaji ham, tarjima ham bo'lishi mumkin
  let rom = ""; if (!jp && /^[a-z' -]+$/.test(n)) { const r = romajiToKana(n.replace(/[ ]/g, ""), { final: true }); const x = r.out + (r.rest || ""); if (!/[a-z]/i.test(x)) rom = toHira(x); }
  const key = jp ? k : rom;
  const score = e => {
    let s = 0;
    if (key) for (const x of e.jp) if (x) { if (x === key) s = Math.max(s, 100); else if (x.startsWith(key)) s = Math.max(s, 70); else if (key.length > 1 && x.includes(key)) s = Math.max(s, 40); }
    if (!jp) for (const x of e.tr) if (x) { const w = x.split(/[^\p{L}\p{N}']+/u); if (x === n || w.includes(n)) s = Math.max(s, x === n ? 95 : 85); else if (n.length > 1 && w.some(y => y.startsWith(n))) s = Math.max(s, 60); else if (n.length > 2 && x.includes(n)) s = Math.max(s, 30); }
    return s;
  };
  const I = index(), out = {};
  for (const c in I) out[c] = I[c].map(e => [score(e), e.it]).filter(x => x[0]).sort((a, b) => b[0] - a[0]).map(x => x[1]);
  return out;
}
const say = x => `<button type="button" class="btn sm ghost" data-speak="${esc(x)}" aria-label="${t("listen")}">${ic("sound")}</button>`;
const LIM = { kanji: 12, words: 15, rules: 6, sents: 8 };
function html(q) {
  const r = find(q); if (!r) return `<p class="muted">${t("s_tip")}</p>`;
  if (!r.kanji.length && !r.words.length && !r.rules.length && !r.sents.length) return `<div class="center s-none"><p><b>${t("s_none", esc(q))}</b></p><p class="muted">${t("s_none_d")}</p></div>`;
  const more = c => r[c].length > LIM[c] ? `<p class="muted small">${t("s_more", r[c].length - LIM[c])}</p>` : "";
  return `${r.kanji.length ? `<h2 class="sec">${t("nav_kanji")}</h2><div class="w-grid">${r.kanji.slice(0, LIM.kanji).map(k => `<button type="button" data-kc="${k.id}"><b class="jp">${k.k}</b><small>${esc(k.m)}</small></button>`).join("")}</div>${more("kanji")}` : ""}
  ${r.words.length ? `<h2 class="sec">${t("s_words")}</h2><div class="card s-list">${r.words.slice(0, LIM.words).map(v => `<div class="s-row"><span class="s-p">${v.p || ""}</span><span class="s-m"><b class="jp">${esc(v.kana)}</b>${v.kanji ? ` <span class="jp muted">${esc(v.kanji)}</span>` : ""}<small>${esc(v.uz)}</small></span><a class="tag" href="#/learn/${v.l}">${t("lesson_n", v.l)}</a>${say(v.kana)}</div>`).join("")}${more("words")}</div>` : ""}
  ${r.rules.length ? `<h2 class="sec">${t("s_rules")}</h2><div class="gr-list">${r.rules.slice(0, LIM.rules).map(g => `<a class="gr-card s-rule" href="#/sent?v=list&tab=${g.l}"><div class="gr-p">${esc(g.g.p)}</div><p>${esc(g.g.uz)}</p></a>`).join("")}</div>${more("rules")}` : ""}
  ${r.sents.length ? `<h2 class="sec">${t("s_sents")}</h2><div class="card s-list">${r.sents.slice(0, LIM.sents).map(s => { const j = jpText(s.chunks); return `<div class="s-row"><span class="s-m"><b class="jp">${esc(j)}</b><small>${esc(s.uz)}</small></span><a class="tag" href="#/learn/${s.l}">${t("lesson_n", s.l)}</a>${say(j)}</div>`; }).join("")}${more("sents")}</div>` : ""}`;
}
export const searchBox = (q = "") => `<form class="s-box" role="search"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M15.5 15.5L21 21" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><input type="search" name="q" value="${esc(q)}" placeholder="${t("s_ph")}" aria-label="${t("s_ph")}" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search"></form>`;
export function wireSearchBox(root = document) { const f = root.querySelector(".s-box"); if (f) f.onsubmit = e => { e.preventDefault(); const q = f.q.value.trim(); if (q) C.go("#/search?q=" + encodeURIComponent(q)); }; }
export function viewSearch(params) {
  const q = params.get("q") || "";
  C.page(`<h1 class="s-h">${t("s_h")}</h1>${searchBox(q)}<div id="s-res">${html(q)}</div>`, "search");
  const f = document.querySelector(".s-box"), res = document.getElementById("s-res"); let tm;
  const run = () => { res.innerHTML = html(f.q.value.trim()); history.replaceState(null, "", "#/search" + (f.q.value.trim() ? "?q=" + encodeURIComponent(f.q.value.trim()) : "")); };
  f.q.oninput = () => { clearTimeout(tm); tm = setTimeout(run, 180); };
  f.onsubmit = e => { e.preventDefault(); clearTimeout(tm); run(); f.q.blur(); };
  if (!q) f.q.focus();
  res.onclick = e => { const b = e.target.closest("[data-kc]"); if (b) C.showKanji(+b.dataset.kc); };
}
