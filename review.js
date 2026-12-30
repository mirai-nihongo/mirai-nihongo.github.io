// Bugungi takrorlash (復習): kanji, so'z va harflardan muddati kelganlari aralash test bo'lib chiqadi. Mehmon sinovi ham shu yerda.
import { art, tint } from "./art.js?v=c97209e2";
import { KANJI } from "./kanji-data.js?v=6cd21747";
import { VOCAB, LESSONS } from "./vocab-data.js?v=866ecc5e";
import { CMAP } from "./kana-data.js?v=044e2dc0";
import { VMAP, vocabMaker, runQuiz, registerKind, loadStats, saveAttempt } from "./practice.js?v=55d05dc6";
import { kanaQ } from "./kanapage.js?v=7e7c1054";
import { similarKanji, fakeKanjiReadings } from "./distract.js?v=4f706aba";
import { dueList, nextDue } from "./srs.js?v=f4d8e9ee";
import { addPractice } from "./daily.js?v=42e3411f";
import { t, addT } from "./i18n.js?v=e1123362";
import { esc, shuffle } from "./ui.js?v=87d3199f";

let C;
export function initReview(ctx) { C = ctx; }
const NS = [10, 20, 30, 50], KINDS = [["kanji", "nav_kanji", "漢字"], ["vocab", "nav_vocab", "語"], ["kana", "nav_kana", "あ"]];
// Oxirgi tanlov shu qurilmada saqlanadi: nechta savol va qaysi turlar
const conf = () => { let c = {}; try { c = JSON.parse(localStorage.getItem("rvConf") || "{}") || {}; } catch (e) {} return { n: NS.includes(c.n) ? c.n : 20, off: Array.isArray(c.off) ? c.off : [] }; };
addT({
  uz: { nav_review: "Takrorlash", rv_done: "Takrorlash tugadi", rv_left: "Yana {0} ta narsa kutmoqda", rv_none: "Bugunga hammasi takrorlandi", rv_none_d: "Yangi so'z yoki kanji yodlasangiz, u 1, 3, 7, 16 kundan keyin shu yerda o'zi qaytadi.", rv_tom: "Ertaga: {0} ta", rv_more: "Yana {0} tasi", rv_h: "Bugun {0} ta narsa takrorlashni kutmoqda", rv_what: "Nimani takrorlaymiz?", rv_go: "Boshlash", rv_sel: "{0} ta savol", rv_pick: "Kamida bittasini tanlang", rv_zero: "hammasi takrorlangan", rv_wait: "ta kutmoqda", rv_wrong: "Ertaga yana so'raladi",
    try_t: "Kirmasdan sinab ko'ring", try_btn: "Kirmasdan sinab ko'rish", try_sub: "Ro'yxatdan o'tmasdan shular ochiq. Yoqsa, hisob ochasiz.", try_q: "Tezkor test", try_qd: "10 ta savol: eng oson kanji va so'zlar", try_l: "1-mavzu", try_ld: "Video dars, grammatika va so'zlar", try_k: "Harflar", try_kd: "Hiragana va katakana: ovoz va test", try_w: "Yozish", try_wd: "Barmoq bilan yozib ko'ring",
    try_res: "{1} tadan {0} ta to'g'ri!", try_cta: "Hisob ochsangiz, harflardagi natijangiz saqlanib qoladi va 12 ta mavzu, 112 ta kanji hamda jonli o'yin ochiladi.", try_need: "Bu bo'lim uchun hisob kerak. Ochish bir daqiqa, faqat login va parol.", try_have: "Hisobim bor" },
  en: { nav_review: "Review", rv_done: "Review finished", rv_left: "{0} more waiting", rv_none: "All reviewed for today", rv_none_d: "Each new word or kanji you learn comes back here by itself after 1, 3, 7 and 16 days.", rv_tom: "Tomorrow: {0}", rv_more: "{0} more", rv_h: "{0} items are waiting for review today", rv_what: "What shall we review?", rv_go: "Start", rv_sel: "Questions: {0}", rv_pick: "Choose at least one", rv_zero: "all reviewed", rv_wait: "waiting", rv_wrong: "Will come back tomorrow",
    try_t: "Try it without an account", try_btn: "Try without an account", try_sub: "These are open to everyone. If you like it, create an account.", try_q: "Quick test", try_qd: "10 questions: the easiest kanji and words", try_l: "Lesson 1", try_ld: "Video lesson, grammar and words", try_k: "Letters", try_kd: "Hiragana and katakana: sound and test", try_w: "Writing", try_wd: "Write with your finger",
    try_res: "{0} of {1} correct!", try_cta: "Create an account to keep your letter progress and open 12 lessons, 112 kanji and live games.", try_need: "This section needs an account. It takes a minute: just a username and a password.", try_have: "I have an account" },
  ru: { nav_review: "Повторение", rv_done: "Повторение окончено", rv_left: "Ещё ждут: {0}", rv_none: "На сегодня всё повторено", rv_none_d: "Каждое новое слово или кандзи само вернётся сюда через 1, 3, 7 и 16 дней.", rv_tom: "Завтра: {0}", rv_more: "Ещё {0}", rv_h: "Сегодня ждут повторения: {0}", rv_what: "Что повторим?", rv_go: "Начать", rv_sel: "Вопросов: {0}", rv_pick: "Выберите хотя бы одно", rv_zero: "всё повторено", rv_wait: "ждут", rv_wrong: "Спросим завтра ещё раз",
    try_t: "Попробуйте без регистрации", try_btn: "Попробовать без регистрации", try_sub: "Это открыто для всех. Понравится — создадите аккаунт.", try_q: "Быстрый тест", try_qd: "10 вопросов: самые простые кандзи и слова", try_l: "Урок 1", try_ld: "Видеоурок, грамматика и слова", try_k: "Буквы", try_kd: "Хирагана и катакана: звук и тест", try_w: "Письмо", try_wd: "Напишите пальцем",
    try_res: "Верно {0} из {1}!", try_cta: "Создайте аккаунт: прогресс по буквам сохранится, откроются 12 уроков, 112 кандзи и живая игра.", try_need: "Для этого раздела нужен аккаунт. Это минута: только логин и пароль.", try_have: "У меня есть аккаунт" },
});
registerKind("srs", { page: "review", home: "#/review", label: () => t("nav_review"), col: () => t("word") });
const KMAP = {}; KANJI.forEach(k => KMAP[k.id] = k);
const rd = k => k.kun.length ? k.on.join("・") + " ／ " + k.kun.join("・") : k.on.join("・");

// Bitta kanjidan savol (app.js dagi test bilan bir xil turlar)
export function kanjiQ(k, nOpt = 6) {
  const tp = ["k2h", "h2k", "p2k", "k2m"][Math.floor(Math.random() * 4)];
  const ans = x => tp === "k2h" ? rd(x) : tp === "k2m" ? x.m : x.k, toKanji = tp === "h2k" || tp === "p2k";
  const seen = new Set([ans(k)]), out = [];
  const fakes = tp === "k2h" ? fakeKanjiReadings(k, 1).filter(f => !seen.has(f)) : []; fakes.forEach(f => seen.add(f));
  const add = c => { if (out.length < nOpt - 1 - fakes.length && c.id !== k.id && !seen.has(ans(c)) && !(tp === "h2k" && rd(c) === rd(k)) && !(tp === "p2k" && c.m === k.m)) { seen.add(ans(c)); out.push(c); } };
  const sim = similarKanji(k, tp); sim.filter(c => c.u <= k.u).forEach(add); sim.forEach(add); shuffle(KANJI).forEach(add);
  return { k: k.id, qt: tp, kind: "choice", answer: ans(k), label: t("kq_" + tp), optClass: toKanji ? "kanji-opts" : tp === "k2h" ? "read-opts" : "mean-opts",
    prompt: tp === "h2k" ? `<div class="p-read">${esc(rd(k))}</div>` : tp === "p2k" ? `<div class="p-pic">${k.p}</div><div class="p-mean">${esc(k.m)}</div>` : `<div class="p-kanji">${k.k}</div>`,
    options: shuffle([k, ...out].map(c => ({ key: ans(c), text: ans(c) })).concat(fakes.map(f => ({ key: f, text: f })))), explain: `<div class="kcard">${C.cardHTML(k)}</div>` };
}

// Barcha bo'limlardan muddati kelganlar
export async function loadDue(pre = {}) {
  const [ks, vs, ka] = await Promise.all([pre.kanji || C.loadKstats(), pre.vocab || loadStats("vocab"), pre.kana || loadStats("kana")]);
  const list = [...dueList(ks, KMAP).map(x => ({ ...x, kd: "kanji" })), ...dueList(vs, VMAP).map(x => ({ ...x, kd: "vocab" })), ...dueList(ka, CMAP).map(x => ({ ...x, kd: "kana" }))];
  return { list, tomorrow: nextDue([ks, vs, ka]) };
}
export async function viewReview(params) {
  C.loading();
  const { list, tomorrow } = await loadDue();
  let last = null; try { last = JSON.parse(sessionStorage.getItem("rvLast") || "null"); sessionStorage.removeItem("rvLast"); } catch (e) {}
  if (last || !list.length) return C.page(`${last ? `<section class="card result-head"><div class="ring" style="--p:${last.p}"><div><b>${last.p}%</b><span>${last.ok}/${last.n}</span></div></div>
      <div class="rh-text"><h1>${t("rv_done")}</h1><p class="muted">${list.length ? t("rv_left", list.length) : t("rv_none")}${tomorrow ? " · " + t("rv_tom", tomorrow) : ""}</p>
      <div class="actions">${list.length ? `<a class="btn primary" href="#/review?go=1">${t("rv_more", Math.min(conf().n, pool(list).length || list.length))}</a>` : `<a class="btn primary" href="#/learn">${t("d_new")}</a>`}<a class="btn ghost" href="#/">${t("to_home")}</a></div></div></section>
      ${last.bad.length ? `<h2 class="sec">${t("rv_wrong")}</h2><div class="kanji-chips">${last.bad.map(x => `<span class="kchip"><b>${esc(x[0])}</b><small>${esc(x[1])}</small></span>`).join("")}</div>` : ""}`
    : `<section class="card narrow center"><div class="big-kanji">済</div><h1>${t("rv_none")}</h1><p class="muted">${t("rv_none_d")}</p>${tomorrow ? `<p><b>${t("rv_tom", tomorrow)}</b></p>` : ""}<a class="btn primary" href="#/learn">${t("d_new")}</a></section>`}`, "review");
  if (!params || !params.get("go")) return setup(list);   // bosilgan zahoti boshlanmaydi: avval nimani va nechtasini tanlaydi
  // Bo'limlar navbat bilan: bir seansda hammasi kanji bo'lib qolmasin
  const MAX = conf().n, by = { kanji: [], vocab: [], kana: [] }; (pool(list).length ? pool(list) : list).forEach(x => by[x.kd].push(x));
  const pick = []; while (pick.length < MAX && Object.values(by).some(a => a.length)) for (const k of Object.keys(by)) if (by[k].length && pick.length < MAX) pick.push(by[k].shift());
  const mk = vocabMaker({ mode: "mix", nOpt: 6, lessons: LESSONS }), KT = ["read", "find", "listen"];
  const qs = shuffle(pick).map((x, i) => ({ ...(x.kd === "kanji" ? kanjiQ(KMAP[x.id]) : x.kd === "vocab" ? mk(VMAP[x.id]) : kanaQ(CMAP[x.id], KT[i % 3])), kd: x.kd }));
  runQuiz("srs", { onSave: saveReview }, qs, t("nav_review"));
}
const pool = list => { const { off } = conf(); return list.filter(x => !off.includes(x.kd)); };
function setup(list) {
  const cnt = k => list.filter(x => x.kd === k).length, c = conf(); if (!pool(list).length) c.off = [];
  C.page(`<section class="hero"><div><h1>${t("nav_review")}</h1><p class="muted">${t("rv_h", list.length)}</p></div></section>
  <form class="card setup" id="rvs"><h2>${t("rv_what")}</h2>
    <div class="rv-k">${KINDS.map(([k, l, j]) => { const n = cnt(k); return `<label class="mode"><input type="checkbox" name="k" value="${k}" ${n && !c.off.includes(k) ? "checked" : ""} ${n ? "" : "disabled"}>
      <span class="mode-box"><b class="rv-j" lang="ja">${j}</b><strong>${t(l)}</strong><small>${n ? `<b>${n}</b> ${t("rv_wait")}` : t("rv_zero")}</small></span></label>`; }).join("")}</div>
    <h2>${t("n_questions")}</h2>
    <div class="seg">${NS.map(n => `<label><input type="radio" name="n" value="${n}" ${n === c.n ? "checked" : ""}><span>${n}</span></label>`).join("")}</div>
    <p class="hint">${t("rv_none_d")}</p>
    <div class="setup-go"><span class="muted" id="rv-info" aria-live="polite"></span><button class="btn primary big">${t("rv_go")}</button></div>
  </form>`, "review");
  const f = document.getElementById("rvs"), info = f.querySelector("#rv-info"), go = f.querySelector(".btn");
  const sum = () => { const on = [...f.querySelectorAll("[name=k]:checked")].map(i => i.value), n = +f.querySelector("[name=n]:checked").value, tot = Math.min(n, on.reduce((a, k) => a + cnt(k), 0));
    go.disabled = !tot; info.textContent = tot ? t("rv_sel", tot) : t("rv_pick"); return { on, n }; };
  sum(); f.onchange = sum;
  f.onsubmit = e => { e.preventDefault(); const { on, n } = sum(); if (!on.length) return;
    try { localStorage.setItem("rvConf", JSON.stringify({ n, off: KINDS.map(x => x[0]).filter(k => cnt(k) && !on.includes(k)) })); } catch (er) {}
    location.hash = "#/review?go=1"; };
}
const DONE = new WeakMap();   // natija -> saqlangan bo'limlar (qayta urinishda ikki marta yozilmasin)
async function saveReview(results, dur) {
  const kinds = [...new Set(results.map(r => r.kd))];
  const done = DONE.get(results) || {}; DONE.set(results, done);
  for (const kd of kinds) {
    const pt = done[kd] || (done[kd] = { rs: results.filter(r => r.kd === kd).map(({ kd: _, ...r }) => r) }); if (pt.ok) continue;
    const rs = pt.rs, d = Math.round(dur * rs.length / results.length);
    const cfg = { mode: "srs", units: [], lessons: [], opts: 6, review: true, noDaily: true };
    await (kd === "kanji" ? C.saveKanji(cfg, rs, d) : saveAttempt(kd, cfg, rs, d)); pt.ok = 1;
  }
  await Promise.race([addPractice(results.length), new Promise(r => setTimeout(r, 4000))]);
  const ok = results.filter(r => r.ok).length;
  const name = r => r.kd === "kanji" ? [KMAP[r.k].k, KMAP[r.k].m] : r.kd === "vocab" ? [VMAP[r.k].kana, VMAP[r.k].uz] : [r.k, CMAP[r.k].r];
  try { sessionStorage.setItem("rvLast", JSON.stringify({ ok, n: results.length, p: Math.round(100 * ok / results.length), bad: results.filter(r => !r.ok).map(name) })); } catch (e) {}
  return location.hash.includes("?") ? "#/review" : "#/review?r=1";
}

// ---------- Mehmon: kirmasdan sinash ----------
export function viewTry(params) {
  const ok = params.get("ok"), n = params.get("n"), has = ok != null && +n > 0;
  C.page(`${has ? `<section class="card result-head"><div class="ring" style="--p:${Math.round(100 * ok / n)}"><div><b>${Math.round(100 * ok / n)}%</b><span>${+ok}/${+n}</span></div></div>
      <div class="rh-text"><h1>${t("try_res", +ok, +n)}</h1><p class="muted">${t("try_cta")}</p><div class="actions"><a class="btn primary" href="#/register">${t("register")}</a><a class="btn ghost" href="#/login">${t("try_have")}</a></div></div></section>`
    : `<section class="hero"><div><h1>${t("try_t")}</h1><p class="muted">${t("try_sub")}</p></div></section>`}
  <div class="hub-grid c4">${[["#/trytest", "試", "try_q", "try_qd", "kanji"], ["#/kana", "あ", "try_k", "try_kd", "kana"], ["#/learn/1", "学", "try_l", "try_ld", "l1"], ["#/write?s=h", "書", "try_w", "try_wd", "write"]]
    .map(([h, k, a, b, i]) => `<a class="card hub-card acard keep-d" href="${h}"${tint(i)}><span class="hc-t">${t(a)}</span><span class="hc-k" lang="ja">${k}</span><span class="hc-d">${t(b)}</span>${art(i)}</a>`).join("")}</div>
  ${has ? "" : `<p class="center"><a class="btn primary" href="#/register">${t("register")}</a> <a class="btn ghost" href="#/login">${t("try_have")}</a></p>`}`, "try");
}
export function viewTryTest() {
  const ks = shuffle(KANJI.filter(k => k.u === 1)).slice(0, 5).map(k => kanjiQ(k, 4));
  const vs = shuffle(VOCAB.filter(v => v.l === 1 && v.p)).slice(0, 5).map(vocabMaker({ mode: "w2m", nOpt: 4, lessons: [1] }));
  runQuiz("srs", { onSave: async r => `#/try?ok=${r.filter(x => x.ok).length}&n=${r.length}` }, shuffle([...ks, ...vs]), t("try_q"));
}
