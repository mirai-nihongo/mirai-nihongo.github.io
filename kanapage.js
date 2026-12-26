// Harflar (あ / ア): jadval, talaffuz, eslab qolish usuli va testlar.
import { ic, icT } from "./icons.js?v=d0b6658f";
import { TABLE, KANA, CMAP, mnemo, looksLike, sndOf } from "./kana-data.js?v=044e2dc0";
import { runQuiz, registerKind, registerQt, loadStats, seg } from "./practice.js?v=cc655263";
import { t, addT, LANG } from "./i18n.js?v=42455904";
import { sheet, esc, shuffle, playFile } from "./ui.js?v=87d3199f";
import { slide } from "./fx.js?v=918ac88e";

let C;
export function initKana(ctx) { C = ctx; }
addT({
  uz: { nav_kana: "Harflar", k_chart: "Jadval", k_test: "Test", k_h: "Hiragana", k_k: "Katakana", k_both: "Ikkalasi", k_sub_h: "Yaponcha so'zlar shu harflar bilan yoziladi. Shundan boshlang.", k_sub_k: "Chet tilidan kirgan so'zlar va ismlar shu harflar bilan yoziladi.",
    k_base: "Asosiy harflar", k_daku: "Belgili harflar (゛ va ゜)", k_yoon: "Qo'shma tovushlar", k_row: "Qatorni mashq qilish", k_like: "Adashtirmang", k_tap: "Harfni bosing: ovozi va eslab qolish usuli chiqadi. Chapdagi tugma qatorni mashq qildiradi.",
    k_rows: "Qatorlar", k_types: "Mashq turi", kt_read: "O'qish", ktd_read: "あ → a", kt_find: "Topish", ktd_find: "a → あ", kt_listen: "Tinglab topish", ktd_listen: "🔊 → あ", kt_pair: "Juftini topish", ktd_pair: "あ → ア",
    kq_read: "Bu harf qanday o'qiladi?", kq_find: "Shu tovushni toping", kq_listen: "Tinglang va harfni toping", kq_pairk: "Katakanasini toping", kq_pairh: "Hiraganasini toping", k_mist: "{0} ta harfda xato bor", k_col: "Harf", hub_kana_d: "Hiragana va katakana: ovoz, rasm, test",
    k_first: "Yapon harflarini bilmaysizmi?", k_first_d: "Mavzulardan oldin hiragananing 46 ta harfini o'rganing", k_go: "Harflardan boshlash", k_none: "Kamida bitta qator va mashq turini tanlang", k_no_mist: "Harflarda xato yo'q" },
  en: { nav_kana: "Letters", k_chart: "Chart", k_test: "Test", k_h: "Hiragana", k_k: "Katakana", k_both: "Both", k_sub_h: "Japanese words are written with these. Start here.", k_sub_k: "Used for foreign words and names.",
    k_base: "Basic letters", k_daku: "Letters with marks (゛ and ゜)", k_yoon: "Combined sounds", k_row: "Practise this row", k_like: "Don't mix up with", k_tap: "Tap a letter to hear it and see a memory trick. The button on the left practises the row.",
    k_rows: "Rows", k_types: "Exercise type", kt_read: "Read", ktd_read: "あ → a", kt_find: "Find", ktd_find: "a → あ", kt_listen: "Listen and find", ktd_listen: "🔊 → あ", kt_pair: "Match the pair", ktd_pair: "あ → ア",
    kq_read: "How is this letter read?", kq_find: "Find this sound", kq_listen: "Listen and find the letter", kq_pairk: "Find the katakana", kq_pairh: "Find the hiragana", k_mist: "Mistakes in {0} letters", k_col: "Letter", hub_kana_d: "Hiragana and katakana: sound, picture, test",
    k_first: "New to Japanese letters?", k_first_d: "Learn the 46 hiragana before the lessons", k_go: "Start with letters", k_none: "Choose at least one row and one exercise type", k_no_mist: "No mistakes in letters" },
  ru: { nav_kana: "Буквы", k_chart: "Таблица", k_test: "Тест", k_h: "Хирагана", k_k: "Катакана", k_both: "Обе", k_sub_h: "Этими знаками пишут японские слова. Начните с них.", k_sub_k: "Этими знаками пишут заимствованные слова и имена.",
    k_base: "Основные знаки", k_daku: "Знаки с ゛ и ゜", k_yoon: "Сочетания", k_row: "Тренировать ряд", k_like: "Не путайте", k_tap: "Нажмите на знак: услышите звук и увидите подсказку. Кнопка слева запускает тренировку ряда.",
    k_rows: "Ряды", k_types: "Тип задания", kt_read: "Чтение", ktd_read: "あ → a", kt_find: "Найти", ktd_find: "a → あ", kt_listen: "Услышать и найти", ktd_listen: "🔊 → あ", kt_pair: "Найти пару", ktd_pair: "あ → ア",
    kq_read: "Как читается этот знак?", kq_find: "Найдите этот звук", kq_listen: "Послушайте и найдите знак", kq_pairk: "Найдите катакану", kq_pairh: "Найдите хирагану", k_mist: "Ошибки в {0} знаках", k_col: "Знак", hub_kana_d: "Хирагана и катакана: звук, картинка, тест",
    k_first: "Не знаете японских букв?", k_first_d: "Выучите 46 знаков хираганы до начала уроков", k_go: "Начать с букв", k_none: "Выберите хотя бы один ряд и тип задания", k_no_mist: "В буквах ошибок нет" },
});
const TYPES = ["read", "find", "listen", "pair"], MASTER = 3;
registerQt(Object.fromEntries(TYPES.map(k => ["k" + k, "kt_" + k])));
registerKind("kana", { meta: "kanastats", page: "kana-test", home: "#/kana", label: () => t("nav_kana"), col: () => t("k_col"),
  again: a => `#/kquiz?u=${(a.units || []).join(",")}&t=${a.mode}&n=${a.total}`, review: "#/kquiz?review=1&n=30",
  describe: a => { const k = CMAP[a.k]; return k ? { main: k.c, sub: k.r } : { main: esc(a.k), sub: "" }; } });

const flat = (p, s) => TABLE[p][s].flatMap(g => g.v.filter(Boolean));
// Qator kaliti: "h:ka", "k:sa", "h:daku", "h:yoon"
const unitItems = u => { const [s, g] = u.split(":"); if (!TABLE.base[s]) return []; if (g === "daku" || g === "yoon") return flat(g, s);
  return KANA.filter(k => k.set === s && k.g === g); };
const pairOf = k => KANA.find(x => x.set !== k.set && x.g === k.g && x.r === k.r && x.ext === k.ext && (k.g !== "da" || true));

export async function viewKana(params) {
  const s = params.get("s") === "k" ? "k" : "h", v = params.get("v");
  C.loading(); const st = await loadStats("kana");
  const mist = KANA.filter(k => (st[k.c] || {}).rv).length;
  const tabs = `<div class="k-sets">${[["h", "あ", t("k_h")], ["k", "ア", t("k_k")]].map(([x, j, l]) => `<a class="${x === s ? "on" : ""}" href="#/kana?${v ? "v=" + v + "&" : ""}s=${x}"><b class="jp">${j}</b> ${l}</a>`).join("")}</div>`;
  if (v === "test") return setup(s, st, mist);
  const all = KANA.filter(k => k.set === s), done = all.filter(k => (st[k.c] || {}).s >= MASTER && !st[k.c].rv).length;
  const cell = k => k ? `<button type="button" class="kc ${(x => !x ? "" : x.rv ? "rv" : x.s >= MASTER ? "ms" : "")(st[k.c])}" data-c="${k.c}"><b class="jp">${k.c}</b><small>${k.r}</small></button>` : `<span></span>`;
  const block = (p, n) => `<h2 class="sec">${t("k_" + p)}</h2><div class="k-tab n${n}">${TABLE[p][s].map(g => `<a class="k-go" href="#/kquiz?u=${s}:${g.id}&t=read,find,listen&n=10" title="${t("k_row")}" aria-label="${t("k_row")}: ${g.v[0].c}">${ic("play")}</a>${g.v.map(cell).join("")}`).join("")}</div>`;
  C.page(`<section class="hero"><div><h1>${t(s === "h" ? "k_h" : "k_k")} <span class="h-jp" lang="ja">${s === "h" ? "ひらがな" : "カタカナ"}</span></h1><p class="muted">${t("k_sub_" + s)}</p></div>
    <div class="kpis"><div class="kpi"><b>${done}<small>/${all.length}</small></b><span>${t("mastered")}</span></div></div></section>
  ${tabs}
  ${mist ? `<a class="review-banner" href="#/kquiz?review=1&n=30"><div class="rb-text"><b>${t("work_mistakes")}</b><span>${t("k_mist", mist)}</span></div><span class="btn primary">${t("start")}</span></a>` : ""}
  <p class="muted k-tip">${t("k_tap")}</p>
  ${block("base", 5)}${block("daku", 5)}${block("yoon", 3)}`, "kana");
  document.getElementById("app").querySelectorAll(".k-tab").forEach(e => e.onclick = ev => { const b = ev.target.closest(".kc"); if (b) card(all, all.findIndex(k => k.c === b.dataset.c)); });
}

function card(list, i) {
  const m = sheet("", { cls: "k-card" });
  const draw = (dir = 0) => {
    const k = list[i], mn = mnemo(k.c, LANG()), like = looksLike(k.c);
    m.body.innerHTML = `<div class="kcd"><button type="button" class="kcd-c jp" data-snd="${k.r}" aria-label="${k.r}">${k.c}</button>
      <div class="kcd-r"><b>${k.r}</b> <button type="button" class="btn sm ghost" data-snd="${k.r}" aria-label="${t("listen")}">${ic("sound")}</button></div>
      ${mn ? `<p class="kcd-m">${esc(mn)}</p>` : ""}
      ${like.length ? `<p class="kcd-l"><span class="muted">${t("k_like")}:</span> ${like.map(c => `<button type="button" class="chip-btn" data-c="${c}"><b class="jp">${c}</b> ${CMAP[c].r}</button>`).join("")}</p>` : ""}
      ${[...k.c].length === 1 ? `<button type="button" class="btn" data-write="${k.c}">${t("w_btn")}</button>` : ""}</div>
      <div class="modal-nav"><button class="btn ghost" id="kp">←</button><span class="muted">${i + 1} / ${list.length}</span><button class="btn ghost" id="kn">→</button></div>`;
    m.querySelector("#kp").onclick = () => { i = (i - 1 + list.length) % list.length; draw(-1); };
    m.querySelector("#kn").onclick = () => { i = (i + 1) % list.length; draw(1); };
    m.querySelectorAll("[data-c]").forEach(b => b.onclick = () => { const j = list.findIndex(x => x.c === b.dataset.c); if (j >= 0) { i = j; draw(1); } });
    if (dir) slide([m.querySelector(".kcd")], dir);
    playFile(sndOf(k.r));
  };
  draw();
}
document.addEventListener("click", e => { const b = e.target.closest("[data-snd]"); if (b) playFile(sndOf(b.dataset.snd)); });

function setup(s, st, mist) {
  let sv = {}; try { sv = JSON.parse(localStorage.getItem("kanaSetup") || "{}"); } catch (e) {}
  const gs = [...TABLE.base.h.map(g => [g.id, g.v[0].c]), ["daku", "が ぱ"], ["yoon", "きゃ"]];
  const cs = sv.s || s, g0 = sv.g || ["a", "ka"], t0 = sv.t || ["read", "find", "listen"];
  C.page(`<section class="hero"><div><h1>${t("nav_kana")} · ${t("k_test")}</h1></div></section>
  ${mist ? `<a class="review-banner" href="#/kquiz?review=1&n=30"><div class="rb-text"><b>${t("work_mistakes")}</b><span>${t("k_mist", mist)}</span></div><span class="btn primary">${t("start")}</span></a>` : ""}
  <form class="card setup" id="ks">${seg("s", [["h", "あ " + t("k_h")], ["k", "ア " + t("k_k")], ["b", t("k_both")]], cs)}
    <div class="setup-head"><h2>1. ${t("k_rows")}</h2><div class="quick"><button type="button" class="chip-btn" data-a="1">${t("all")}</button><button type="button" class="chip-btn ghost" data-a="0">${t("clear")}</button></div></div>
    <div class="lesson-chips">${gs.map(([id, c]) => `<label class="lchip"><input type="checkbox" name="g" value="${id}" ${g0.includes(id) ? "checked" : ""}><span class="jp">${c}</span></label>`).join("")}</div>
    <h2>2. ${t("k_types")}</h2>
    <div class="modes">${TYPES.map(k => `<label class="mode"><input type="checkbox" name="t" value="${k}" ${t0.includes(k) ? "checked" : ""}><span class="mode-box"><span class="mode-demo"><b>${icT(t("ktd_" + k))}</b></span><strong>${t("kt_" + k)}</strong></span></label>`).join("")}</div>
    <h2>3. ${t("n_questions")}</h2>${seg("n", [[10, 10], [20, 20], [40, 40]], sv.n || 20)}
    <div class="setup-go"><span class="muted" id="k-inf"></span><button class="btn primary big" id="kgo">${t("start_test")}</button></div></form>`, "kana-test");
  const f = document.getElementById("ks");
  const get = () => { const d = new FormData(f); return { s: d.get("s"), g: d.getAll("g"), t: d.getAll("t"), n: +d.get("n") }; };
  const upd = () => { const v = get(), ok = v.g.length && v.t.length; f.querySelector("#kgo").disabled = !ok; f.querySelector("#k-inf").textContent = ok ? "" : t("k_none"); };
  f.querySelectorAll("[data-a]").forEach(b => b.onclick = () => { f.querySelectorAll("[name=g]").forEach(x => x.checked = b.dataset.a === "1"); upd(); });
  f.onchange = upd; upd();
  f.onsubmit = e => { e.preventDefault(); const v = get(); try { localStorage.setItem("kanaSetup", JSON.stringify(v)); } catch (x) {}
    const u = (v.s === "b" ? ["h", "k"] : [v.s]).flatMap(x => v.g.map(g => `${x}:${g}`));
    C.go(`#/kquiz?u=${u.join(",")}&t=${v.t.join(",")}&n=${v.n}`); };
}

// Bitta harfdan savol
export function kanaQ(k, type, nOpt = 6) {
  const same = c => sndOf(c.r) === sndOf(k.r), used = new Set(), opts = [];
  if (type === "pair" && !pairOf(k)) type = "read";
  const tgt = type === "pair" ? pairOf(k) : k;
  const key = x => type === "read" ? x.r : x.c;
  const add = x => { if (x && opts.length < nOpt && !used.has(key(x)) && (x === tgt || !same(x))) { used.add(key(x)); opts.push(x); } };
  add(tgt);
  const like = shuffle([...looksLike(tgt.c), ...(type === "listen" ? [] : looksLike(k.c))].map(c => CMAP[c]).filter(x => type === "read" || x.set === tgt.set)).slice(0, 3); like.forEach(add);
  shuffle(KANA.filter(x => x.set === tgt.set && x.ext === tgt.ext && (x.g === tgt.g || x.r.slice(-1) === tgt.r.slice(-1)))).forEach(add);
  shuffle(KANA.filter(x => x.set === tgt.set && x.ext === tgt.ext)).forEach(add);
  const mn = mnemo(k.c, LANG()), big = `<span class="kq-c jp">`;
  return { k: k.c, qt: "k" + type, kind: "choice", answer: key(tgt), optClass: type === "read" ? "word-opts" : "kanji-opts",
    label: t(type === "pair" ? (k.set === "h" ? "kq_pairk" : "kq_pairh") : "kq_" + type),
    prompt: type === "listen" ? `<button type="button" class="kq-snd" data-snd="${k.r}" aria-label="${t("listen")}">${ic("sound")}</button>` : type === "find" ? `<div class="kq-r">${k.r}</div>` : `<div class="p-kanji">${k.c}</div>`,
    options: shuffle(opts).map(x => ({ key: key(x), text: key(x), html: type === "read" ? esc(x.r) : `${big}${x.c}</span>` })),
    onShow: type === "listen" ? () => playFile(sndOf(k.r)) : undefined,
    explain: `<div class="kq-ex"><b class="jp">${k.c}</b><span><b>${k.r}</b> <button type="button" class="btn sm ghost" data-snd="${k.r}" aria-label="${t("listen")}">${ic("sound")}</button>${mn ? `<small>${esc(mn)}</small>` : ""}</span></div>` };
}
export async function viewKanaQuiz(params) {
  const review = params.get("review") === "1", n = Math.max(5, Math.min(60, +params.get("n") || 20));
  let types = (params.get("t") || "read,find").split(",").filter(x => TYPES.includes(x)); if (!types.length) types = ["read"];
  let units = (params.get("u") || "h:a").split(",").filter(u => unitItems(u).length), pool;
  if (review) {
    C.loading(); const st = await loadStats("kana"); pool = KANA.filter(k => (st[k.c] || {}).rv);
    if (!pool.length) { C.flash(t("k_no_mist")); return C.go("#/kana"); }
    units = [];
  } else pool = units.flatMap(unitItems);
  if (!pool.length) return C.go("#/kana");
  // Kichik qatorda har harf bir necha marta, har safar boshqa turda so'raladi
  const qs = []; let r = 0;
  while (qs.length < n && r < (review ? 2 : 4)) { const sh = shuffle(pool); sh.forEach((k, i) => { if (qs.length < n) qs.push(kanaQ(k, types[(i + r + (r ? 1 : 0)) % types.length])); }); r++; }
  runQuiz("kana", { mode: types.join(","), lessons: units, opts: 6, review }, qs, review ? `${t("nav_kana")} · ${t("mistakes_l")}` : t("nav_kana"));
}
