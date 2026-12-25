// Bugungi takrorlash (復習): kanji, so'z va harflardan muddati kelganlari aralash test bo'lib chiqadi. Mehmon sinovi ham shu yerda.
import { art, tint } from "./art.js?v=61";
import { KANJI } from "./kanji-data.js?v=61";
import { VOCAB, LESSONS } from "./vocab-data.js?v=61";
import { CMAP } from "./kana-data.js?v=61";
import { VMAP, vocabMaker, runQuiz, registerKind, loadStats, saveAttempt } from "./practice.js?v=61";
import { kanaQ } from "./kanapage.js?v=61";
import { similarKanji, fakeKanjiReadings } from "./distract.js?v=61";
import { dueList, nextDue } from "./srs.js?v=61";
import { addPractice } from "./daily.js?v=61";
import { t, addT } from "./i18n.js?v=61";
import { esc, shuffle } from "./ui.js?v=61";

let C;
export function initReview(ctx) { C = ctx; }
const MAX = 20;
addT({
  uz: { nav_review: "Takrorlash", rv_done: "Takrorlash tugadi", rv_left: "Yana {0} ta narsa kutmoqda", rv_none: "Bugunga hammasi takrorlandi", rv_none_d: "Yangi so'z yoki kanji yodlasangiz, u 1, 3, 7, 16 kundan keyin shu yerda o'zi qaytadi.", rv_tom: "Ertaga: {0} ta", rv_more: "Yana 20 tasi", rv_wrong: "Ertaga yana so'raladi",
    try_t: "Kirmasdan sinab ko'ring", try_btn: "Kirmasdan sinab ko'rish", try_sub: "Ro'yxatdan o'tmasdan shular ochiq. Yoqsa, hisob ochasiz.", try_q: "Tezkor test", try_qd: "10 ta savol: eng oson kanji va so'zlar", try_l: "1-mavzu", try_ld: "Video dars, grammatika va so'zlar", try_k: "Harflar", try_kd: "Hiragana va katakana: ovoz va test", try_w: "Yozish", try_wd: "Barmoq bilan yozib ko'ring",
    try_res: "{1} tadan {0} ta to'g'ri!", try_cta: "Hisob ochsangiz, harflardagi natijangiz saqlanib qoladi va 12 ta mavzu, 112 ta kanji hamda jonli o'yin ochiladi.", try_need: "Bu bo'lim uchun hisob kerak. Ochish bir daqiqa, faqat login va parol.", try_have: "Hisobim bor" },
  en: { nav_review: "Review", rv_done: "Review finished", rv_left: "{0} more waiting", rv_none: "All reviewed for today", rv_none_d: "Each new word or kanji you learn comes back here by itself after 1, 3, 7 and 16 days.", rv_tom: "Tomorrow: {0}", rv_more: "20 more", rv_wrong: "Will come back tomorrow",
    try_t: "Try it without an account", try_btn: "Try without an account", try_sub: "These are open to everyone. If you like it, create an account.", try_q: "Quick test", try_qd: "10 questions: the easiest kanji and words", try_l: "Lesson 1", try_ld: "Video lesson, grammar and words", try_k: "Letters", try_kd: "Hiragana and katakana: sound and test", try_w: "Writing", try_wd: "Write with your finger",
    try_res: "{0} of {1} correct!", try_cta: "Create an account to keep your letter progress and open 12 lessons, 112 kanji and live games.", try_need: "This section needs an account. It takes a minute: just a username and a password.", try_have: "I have an account" },
  ru: { nav_review: "Повторение", rv_done: "Повторение окончено", rv_left: "Ещё ждут: {0}", rv_none: "На сегодня всё повторено", rv_none_d: "Каждое новое слово или кандзи само вернётся сюда через 1, 3, 7 и 16 дней.", rv_tom: "Завтра: {0}", rv_more: "Ещё 20", rv_wrong: "Спросим завтра ещё раз",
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
export async function viewReview() {
  C.loading();
  const { list, tomorrow } = await loadDue();
  let last = null; try { last = JSON.parse(sessionStorage.getItem("rvLast") || "null"); sessionStorage.removeItem("rvLast"); } catch (e) {}
  if (last || !list.length) return C.page(`${last ? `<section class="card result-head"><div class="ring" style="--p:${last.p}"><div><b>${last.p}%</b><span>${last.ok}/${last.n}</span></div></div>
      <div class="rh-text"><h1>${t("rv_done")}</h1><p class="muted">${list.length ? t("rv_left", list.length) : t("rv_none")}${tomorrow ? " · " + t("rv_tom", tomorrow) : ""}</p>
      <div class="actions">${list.length ? `<a class="btn primary" href="#/review?go=1">${t("rv_more")}</a>` : `<a class="btn primary" href="#/learn">${t("d_new")}</a>`}<a class="btn ghost" href="#/">${t("to_home")}</a></div></div></section>
      ${last.bad.length ? `<h2 class="sec">${t("rv_wrong")}</h2><div class="kanji-chips">${last.bad.map(x => `<span class="kchip"><b>${esc(x[0])}</b><small>${esc(x[1])}</small></span>`).join("")}</div>` : ""}`
    : `<section class="card narrow center"><div class="big-kanji">済</div><h1>${t("rv_none")}</h1><p class="muted">${t("rv_none_d")}</p>${tomorrow ? `<p><b>${t("rv_tom", tomorrow)}</b></p>` : ""}<a class="btn primary" href="#/learn">${t("d_new")}</a></section>`}`, "review");
  // Bo'limlar navbat bilan: bir seansda hammasi kanji bo'lib qolmasin
  const by = { kanji: [], vocab: [], kana: [] }; list.forEach(x => by[x.kd].push(x));
  const pick = []; while (pick.length < MAX && Object.values(by).some(a => a.length)) for (const k of Object.keys(by)) if (by[k].length && pick.length < MAX) pick.push(by[k].shift());
  const mk = vocabMaker({ mode: "mix", nOpt: 6, lessons: LESSONS }), KT = ["read", "find", "listen"];
  const qs = shuffle(pick).map((x, i) => ({ ...(x.kd === "kanji" ? kanjiQ(KMAP[x.id]) : x.kd === "vocab" ? mk(VMAP[x.id]) : kanaQ(CMAP[x.id], KT[i % 3])), kd: x.kd }));
  runQuiz("srs", { onSave: saveReview }, qs, t("nav_review"));
}
async function saveReview(results, dur) {
  const kinds = [...new Set(results.map(r => r.kd))];
  for (const kd of kinds) {
    const rs = results.filter(r => r.kd === kd).map(({ kd: _, ...r }) => r), d = Math.round(dur * rs.length / results.length);
    const cfg = { mode: "srs", units: [], lessons: [], opts: 6, review: true, noDaily: true };
    await (kd === "kanji" ? C.saveKanji(cfg, rs, d) : saveAttempt(kd, cfg, rs, d));
  }
  await addPractice(results.length);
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
