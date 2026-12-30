// MOD 1 — vaqtinchalik grammatika ishi (16 savol × 0.5 ball). Olib tashlash uchun: MOD1_ON = false.
import { addPractice } from "./daily.js?v=42e3411f";
import { doc, getDoc, setDoc, collection, commitSafe } from "./fs.js?v=bad7808f";
import { t, addT } from "./i18n.js?v=e1123362";
import { attachKana, normJP, toHira } from "./kana.js?v=b3afe61c";
import { attemptPoints } from "./scoring.js?v=249f037d";
import { kindUpd, kindLocal } from "./stats.js?v=96763e4e";

export const MOD1_ON = false;
let C;
export function initMod1(ctx) { C = ctx; }
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

addT({
  uz: { m1_banner: "MOD 1 tayyorgarlik: 16 ta grammatika savoli — o'zingizni sinab ko'ring!", m1_go: "Boshlash →", m1_title: "MOD 1 — grammatika ishi",
    m1_desc: "16 savol, har biri 0.5 ball (jami 8). Javoblarni klaviaturada yozing (romaji avtomatik kanaga aylanadi). Zarrachani qo'yish shart bo'lmasa — bo'sh qoldiring yoki × yozing.",
    m1_s1: "Qavslar ichiga mos zarrachani yozing", m1_s2: "Ramkadagi ravishlardan mosini yozing", m1_s3: "Ramkadagi fe'llardan mosini to'g'ri shaklda yozing",
    m1_s4: "Ramkadagi so'roq so'zlardan mosini yozing", m1_s5: "Sifatni to'g'ri inkor shaklda yozing",
    m1_check: "Tekshirish", m1_score: "Natija: {0} / 8 ball ({1} / 16 to'g'ri)", m1_again: "Qaytadan ishlash", m1_right: "To'g'ri javob",
    m1_empty_q: "Ba'zi kataklar bo'sh. Baribir tekshirilsinmi?", m1_best: "Eng yaxshi natijangiz: {0} / 8" },
  en: { m1_banner: "MOD 1 prep: 16 grammar questions — test yourself!", m1_go: "Start →", m1_title: "MOD 1 — grammar worksheet",
    m1_desc: "16 questions, 0.5 points each (8 total). Type your answers (romaji turns into kana automatically). If no particle is needed — leave it empty or type ×.",
    m1_s1: "Write the right particle in the brackets", m1_s2: "Write the right adverb from the box", m1_s3: "Write the right verb from the box in the correct form",
    m1_s4: "Write the right question word from the box", m1_s5: "Write the adjective in the correct negative form",
    m1_check: "Check", m1_score: "Result: {0} / 8 points ({1} / 16 correct)", m1_again: "Try again", m1_right: "Correct answer",
    m1_empty_q: "Some blanks are empty. Check anyway?", m1_best: "Your best: {0} / 8" },
  ru: { m1_banner: "Подготовка к MOD 1: 16 вопросов по грамматике — проверьте себя!", m1_go: "Начать →", m1_title: "MOD 1 — работа по грамматике",
    m1_desc: "16 вопросов, по 0.5 балла (всего 8). Пишите ответы с клавиатуры (ромадзи автоматически станет каной). Если частица не нужна — оставьте пустым или напишите ×.",
    m1_s1: "Впишите нужную частицу в скобки", m1_s2: "Впишите подходящее наречие из рамки", m1_s3: "Впишите глагол из рамки в правильной форме",
    m1_s4: "Впишите вопросительное слово из рамки", m1_s5: "Впишите прилагательное в правильной отрицательной форме",
    m1_check: "Проверить", m1_score: "Результат: {0} / 8 баллов ({1} / 16 верно)", m1_again: "Пройти заново", m1_right: "Правильный ответ",
    m1_empty_q: "Некоторые поля пустые. Всё равно проверить?", m1_best: "Ваш лучший результат: {0} / 8" },
});

// "_" — bo'sh joy. Har bir bo'sh joy uchun qabul qilinadigan javoblar ("" = × / hech narsa)
const X = ["", "×"];
const SECS = [
  { s: "m1_s1", qs: [
    { q: "わたしは 来週[らいしゅう] 家族[かぞく]_飛行機[ひこうき]_フランス_行[い]きます。", a: [["と"], ["で"], ["へ", "に"]] },
    { q: "昨日[きのう]_どこ_行[い]きませんでした。休[やす]みました。", a: [["は", ...X], ["へも", "にも", "も"]] },
    { q: "スーパー_パン_スイス_チョコレートを買[か]いました。", a: [["で"], ["と", "や"], ["の"]] },
    { q: "ナルギザさんは日本語[にほんご]の辞書[じしょ]_ありません_、ときどき_友達[ともだち]_借[か]ります。", a: [["が"], ["から"], X, ["に"]] },
  ] },
  { s: "m1_s2", box: "たくさん、よく、とても、すこし、だいたい、あまり、はやく", qs: [
    { q: "かんじが_わかります。", a: [["よく", "だいたい", "すこし", "少し", "とても", "たくさん"]] },
    { q: "日曜日[にちようび]_べんきょうしませんでした。", a: [["あまり"]] },
    { q: "今日[きょう]用事[ようじ]がありますから、_帰[かえ]ります。", a: [["はやく", "早く"]] },
  ] },
  { s: "m1_s3", box: "買[か]います、行[い]きます、書[か]きます、食[た]べます、来[き]ます、もらいます", qs: [
    { q: "A：一緒[いっしょ]にコンサートに_。　B：はい、いいですね。", a: [["行きませんか", "いきませんか"]] },
    { q: "お金[かね]がありませんから、なにも_。", a: [["買いませんでした", "かいませんでした", "買いません", "かいません"]] },
    { q: "A：ラーノさん、このかばん、すてきですね。　B：これですか。誕生日[たんじょうび]に ちちに_。", a: [["もらいました"]] },
  ] },
  { s: "m1_s4", box: "どう、どんな、なん、なに、どこ", qs: [
    { q: "Samsungのスマホは_電話[でんわ]ですか。…便利[べんり]な電話[でんわ]です。", a: [["どんな"]] },
    { q: "ご主人[しゅじん]は_が好[す]きですか。…スポーツが好[す]きです。", a: [["なに", "何"]] },
    { q: "大学[だいがく]の食堂[しょくどう]は_にありますか。…地下[ちか]1かいにあります。", a: [["どこ"]] },
    { q: "お仕事[しごと]は_ですか。…忙[いそが]しいですが、面白[おもしろ]いです。", a: [["どう"]] },
  ] },
  { s: "m1_s5", qs: [
    { q: "トルコ語[ご]は難[むずか]しいですか。…いいえ、あまり_。", a: [["むずかしくないです", "難しくないです", "むずかしくありません", "難しくありません"]] },
    { q: "この本[ほん]は有名[ゆうめい]ですか。…いいえ、ぜんぜん_。", a: [["ゆうめいじゃありません", "有名じゃありません", "ゆうめいではありません", "有名ではありません", "ゆうめいじゃないです", "有名じゃないです"]] },
  ] },
];
const ALL = SECS.flatMap(s => s.qs);
// "漢字[よみ]" → kanji ustida kichik o'qilishi (furigana)
const ruby = s => esc(s).replace(/([\u4E00-\u9FFF々]+)\[([^\]]+)\]/g, "<ruby>$1<rt>$2</rt></ruby>");
const plain = s => s.replace(/\[[^\]]+\]/g, "");
const nrm = s => { const v = toHira(normJP(s)); return /^(x|×|ｘ|✕|なし|-)$/i.test(v) ? "" : v.replace(/[×✕]/g, ""); };
const blankOk = (val, acc) => acc.some(a => nrm(a) === nrm(val));

export function mod1Banner(active) {
  if (!MOD1_ON || active === "mod1") return "";
  return `<a class="mod1-bar" href="#/mod1"><b>MOD 1</b><span>${esc(t("m1_banner"))}</span><em>${esc(t("m1_go"))}</em></a>`;
}

export async function viewMod1() {
  if (!MOD1_ON) return C.errorPage(t("page_not_found"));
  const uid = C.S.user.uid;
  let best = null;
  try { const s = await getDoc(doc(C.db, "users", uid, "meta", "mod1")); if (s.exists()) best = s.data().best; } catch (e) {}
  let n = 0, bi = 0;
  C.page(`
  <section class="card m1-head"><h1>${t("m1_title")}</h1><p class="muted">${t("m1_desc")}</p>
    ${best != null ? `<p class="small"><b>${t("m1_best", best)}</b></p>` : ""}</section>
  <form id="m1" autocomplete="off">
  ${SECS.map((sec, si) => `<section class="card m1-sec"><h2>${si + 1}. ${t(sec.s)}</h2>
    ${sec.box ? `<div class="m1-box jp">${ruby(sec.box)}</div>` : ""}
    ${sec.qs.map(q => { n++; const parts = q.q.split("_");
      return `<div class="m1-q" data-q="${n - 1}"><span class="m1-n">${n}.</span><div class="m1-t jp">${parts.map((p, i) =>
        ruby(p) + (i < parts.length - 1 ? `<input class="m1-in" data-b="${bi++}" lang="ja" style="width:${q.a[i][0].length > 3 ? 9.5 : 3.6}em">` : "")).join("")}</div>
        <div class="m1-fb"></div><div class="m1-kb"></div></div>`; }).join("")}
  </section>`).join("")}
  <div class="actions center m1-act"><button class="btn primary lg" id="m1-check">${t("m1_check")}</button></div>
  </form>
  <div id="m1-res"></div>`, "mod1");
  const t0 = Date.now();
  // Har bir katakka o'z klaviaturasi (faqat fokusdagisi ko'rinadi); romaji avtomatik kanaga aylanadi
  document.querySelectorAll(".m1-q").forEach(qd => {
    const box = qd.querySelector(".m1-kb");
    qd.querySelectorAll(".m1-in").forEach(inp => {
      const h = document.createElement("div"); h.className = "m1-kbh"; box.append(h);
      attachKana(inp, h, { onEnter: () => { const all = [...document.querySelectorAll(".m1-in")]; const nx = all[all.indexOf(inp) + 1]; if (nx) nx.focus(); } });
      inp.addEventListener("focus", () => {
        document.querySelectorAll(".m1-kbh.on").forEach(x => x.classList.remove("on"));
        h.classList.add("on");
      });
    });
  });
  $("#m1").onsubmit = async e => {
    e.preventDefault();
    const ins = [...document.querySelectorAll(".m1-in")];
    if (ins.some(i => !i.value.trim()) && !confirm(t("m1_empty_q"))) return;
    ins.forEach(i => i.dispatchEvent(new Event("blur")));
    const answers = [];
    let ok = 0;
    document.querySelectorAll(".m1-q").forEach(qd => {
      const qi = +qd.dataset.q, q = ALL[qi], vals = [...qd.querySelectorAll(".m1-in")].map(i => i.value);
      const good = vals.map((v, i) => blankOk(v, q.a[i]));
      const all = good.every(Boolean); if (all) ok++;
      qd.querySelectorAll(".m1-in").forEach((i, j) => { i.classList.toggle("ok", good[j]); i.classList.toggle("bad", !good[j]); i.readOnly = true; });
      qd.classList.add(all ? "ok" : "bad");
      qd.querySelector(".m1-kb").remove();
      qd.querySelector(".m1-fb").innerHTML = all ? `<span class="tag ok">✓ +0.5</span>`
        : `<span class="tag bad">✗</span> <small>${t("m1_right")}: <b class="jp">${q.a.map(a => a[0] === "" ? "×" : a.join(" / ")).join(" · ")}</b></small>`;
      answers.push({ k: "mod1-" + (qi + 1), qt: "mod", ok: all, ch: vals.map(v => v.trim() || "×").join(" · ") });
    });
    const score = ok / 2;
    $("#m1-check").hidden = true;
    $("#m1-res").innerHTML = `<section class="card m1-score"><h2>${t("m1_score", score, ok)}</h2>
      <div class="actions"><a class="btn primary" href="#/mod1" id="m1-again">${t("m1_again")}</a><a class="btn ghost" href="#/">${t("to_home")}</a></div></section>`;
    $("#m1-again").onclick = ev => { ev.preventDefault(); viewMod1(); };
    $("#m1-res").scrollIntoView({ behavior: "smooth" });
    try { await save(answers, ok, Math.round((Date.now() - t0) / 1000), score, best); } catch (err) { console.warn("mod1 save", err); }
  };
}

async function save(answers, correct, duration, score, best) {
  const uid = C.S.user.uid, now = Date.now();
  const mref = doc(C.db, "users", uid, "meta", "mod1");
  let st = {};
  try { const s = await getDoc(mref); if (s.exists()) st = s.data().k || {}; } catch (e) {}
  const pts = attemptPoints({ kind: "gram", answers, opts: 0 }, k => st[k] || 0);
  answers.forEach(a => { st[a.k] = a.ok ? (st[a.k] || 0) + 1 : 0; });
  const p = C.S.profile, aref = doc(collection(C.db, "users", uid, "attempts")), ops = [];
  ops.push(["set", aref, { kind: "gram", createdAt: now, mode: "mod1", units: [], opts: 0,
    total: answers.length, correct, duration, review: false, answers, pts }]);
  ops.push(["set", mref, { k: st, best: Math.max(score, best || 0) }]);
  const upd = { attempts: (p.attempts || 0) + 1, total: (p.total || 0) + answers.length, correct: (p.correct || 0) + correct, lastSeen: now };
  ops.push(["update", doc(C.db, "users", uid), { ...upd, ...kindUpd("gram", answers.length, correct, pts) }]);
  await commitSafe(C.db, ops, aref);
  Object.assign(p, upd); kindLocal(p, "gram", answers.length, correct, pts);
  await addPractice(answers.length);
}

// Natija sahifasi (tarixdan ochilganda)
export function mod1Describe(x) {
  const i = parseInt(String(x.k).split("-")[1], 10) - 1, q = ALL[i];
  if (!q) return { main: esc(x.k), sub: "" };
  return { main: ruby(q.q.replace(/_/g, "（　）")), sub: esc(q.a.map(a => a[0] === "" ? "×" : a[0]).join(" · ")) };
}
