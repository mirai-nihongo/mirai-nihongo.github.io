// O'rganish (学ぶ) bo'limi: mavzular bo'yicha video darslar, grammatika, mavzu lug'atlari, misol gaplar va mashqlar.
import { ic } from "./icons.js?v=ef52a50b";
import { VOCAB, LESSONS } from "./vocab-data.js?v=866ecc5e";
import { SENTENCES, GRAMMAR } from "./sentence-data.js?v=9111a773";
import { GQ } from "./grammar-data.js?v=46210d02";
import { LISTEN } from "./listen-data.js?v=7b07e2d5";
import { art, tint } from "./art.js?v=c97209e2";
import { jpText } from "./practice.js?v=35a0870d";
import { t, addT, LANG } from "./i18n.js?v=42455904";

let C;
export function initLearn(ctx) { C = ctx; }
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const say = text => `<button type="button" class="btn sm ghost" data-speak="${esc(text)}" aria-label="${t("listen")}">${ic("sound")}</button>`;

// Video darslar (video/L<N>.mp4). Tayyor bo'lganlari ro'yxatda.
export const VIDEOS = { 1: "2:37", 2: "2:14", 3: "2:11", 4: "2:18", 5: "3:04", 6: "2:08", 7: "2:05", 8: "2:34", 9: "2:06", 10: "2:21", 11: "2:24", 12: "2:29" };
const VV = {1: 2};
// Til bo'yicha videolar: video/<til>/L<N>.mp4 — sayt tili qaysi bo'lsa, o'sha; yo'q bo'lsa inglizchasi
export const VIDL = {"uz":{"1":"2:58","2":"2:31","3":"2:26","4":"2:32","5":"4:02","6":"2:24","7":"2:20","8":"2:51","9":"2:22","10":"2:41","11":"2:42","12":"2:44"},"ru":{"1":"3:10","2":"2:41","3":"2:30","4":"2:48","5":"4:20","6":"2:31","7":"2:30","8":"3:07","9":"2:35","10":"2:51","11":"2:52","12":"2:56"},"en":{"1":"2:50","2":"2:21","3":"2:18","4":"2:26","5":"3:44","6":"2:14","7":"2:12","8":"2:46","9":"2:13","10":"2:32","11":"2:33","12":"2:39"}};
const VVER = 1;
function vid(n) {
  for (const l of [LANG(), "en"]) if (VIDL[l] && VIDL[l][n]) return { src: `video/${l}/L${n}.mp4?v=${VVER}`, poster: `video/${l}/L${n}.jpg?v=${VVER}`, dur: VIDL[l][n] };
  return VIDEOS[n] ? { src: `video/L${n}.mp4?v=${VV[n] || 1}`, poster: `video/L${n}.jpg?v=${VV[n] || 1}`, dur: VIDEOS[n] } : null;
}

const TITLES = {
  uz: ["Tanishuv", "Bu, u, anavi", "Joylar: bu yer, u yer", "Vaqt va fe'llar", "Borish va kelish", "Harakatlar va taklif", "Berish va olish", "Sifatlar", "Yoqtirish va qobiliyat", "Bor va yo'q, joylashuv", "Sanash va miqdor", "O'tgan zamon va qiyoslash"],
  en: ["Introductions", "This, that, that over there", "Places: here and there", "Time and verbs", "Going places", "Actions and invitations", "Giving and receiving", "Adjectives", "Likes and abilities", "There is / there are", "Counting things", "Past tense and comparison"],
  ru: ["Знакомство", "Это, то, вон то", "Места: здесь и там", "Время и глаголы", "Куда и как идти", "Действия и приглашения", "Давать и получать", "Прилагательные", "Нравится и умею", "Есть / нет, расположение", "Счёт предметов", "Прошедшее время и сравнение"],
};
addT({
  uz: { nav_learn: "O'rganish", learn_sub: "Mavzuma-mavzu: video dars, grammatika, so'zlar, misollar va mashq.", learn_lessons: "Mavzular", learn_by_sec: "Bo'limlar bo'yicha",
    learn_kanji: "Kanji kartochkalari", learn_kanji_d: "112 ta kanji: rasm, o'qilishi, misol", learn_vocab: "Barcha so'zlar", learn_vocab_d: "Mavzular bo'yicha so'zlar ro'yxati",
    learn_sent: "Grammatika va gaplar", learn_sent_d: "Qoidalar va misol gaplar", learn_gram: "Grammatika savollari", learn_gram_d: "練習A qoidalari ro'yxati",
    learn_video: "Video dars", learn_video_soon: "Video tez orada qo'shiladi", learn_grammar: "Grammatika", learn_words: "Mavzu lug'atlari", learn_words_d: "{0} ta so'z — ochish uchun bosing",
    learn_sents: "Misol gaplar", learn_sents_d: "{0} ta gap — ochish uchun bosing", learn_practice: "Mashq qilish", learn_pr_vocab: "So'zlar testi", learn_pr_sent: "Gaplar testi",
    learn_pr_gram: "Grammatika testi", learn_pr_listen: "Tinglash", learn_prev: "Oldingi mavzu", learn_next: "Keyingi mavzu", learn_back: "Barcha mavzular", learn_words_n: "{0} so'z", learn_video_badge: "Video",
    learn_open_all: "Hammasini ochish", hub_learn_d: "12 ta mavzu · video darslar, grammatika va so'zlar", hub_learn_go: "O'rganishni boshlash" },
  en: { nav_learn: "Learn", learn_sub: "Lesson by lesson: video lesson, grammar, words, examples and practice.", learn_lessons: "Lessons", learn_by_sec: "By section",
    learn_kanji: "Kanji flashcards", learn_kanji_d: "112 kanji: picture, readings, example", learn_vocab: "All words", learn_vocab_d: "Word lists by lesson",
    learn_sent: "Grammar & sentences", learn_sent_d: "Rules and example sentences", learn_gram: "Grammar drills", learn_gram_d: "練習A rules list",
    learn_video: "Video lesson", learn_video_soon: "Video coming soon", learn_grammar: "Grammar", learn_words: "Lesson vocabulary", learn_words_d: "{0} words — tap to open",
    learn_sents: "Example sentences", learn_sents_d: "{0} sentences — tap to open", learn_practice: "Practice", learn_pr_vocab: "Word test", learn_pr_sent: "Sentence test",
    learn_pr_gram: "Grammar test", learn_pr_listen: "Listening", learn_prev: "Previous lesson", learn_next: "Next lesson", learn_back: "All lessons", learn_words_n: "{0} words", learn_video_badge: "Video",
    learn_open_all: "Open all", hub_learn_d: "12 lessons · video lessons, grammar and words", hub_learn_go: "Start learning" },
  ru: { nav_learn: "Обучение", learn_sub: "Урок за уроком: видео, грамматика, слова, примеры и практика.", learn_lessons: "Уроки", learn_by_sec: "По разделам",
    learn_kanji: "Карточки кандзи", learn_kanji_d: "112 кандзи: картинка, чтения, пример", learn_vocab: "Все слова", learn_vocab_d: "Списки слов по урокам",
    learn_sent: "Грамматика и предложения", learn_sent_d: "Правила и примеры", learn_gram: "Грамматические упражнения", learn_gram_d: "Правила 練習A",
    learn_video: "Видеоурок", learn_video_soon: "Видео скоро появится", learn_grammar: "Грамматика", learn_words: "Слова урока", learn_words_d: "{0} слов — нажмите, чтобы открыть",
    learn_sents: "Примеры предложений", learn_sents_d: "{0} предложений — нажмите, чтобы открыть", learn_practice: "Практика", learn_pr_vocab: "Тест по словам", learn_pr_sent: "Тест по предложениям",
    learn_pr_gram: "Тест по грамматике", learn_pr_listen: "Аудирование", learn_prev: "Предыдущий урок", learn_next: "Следующий урок", learn_back: "Все уроки", learn_words_n: "{0} слов", learn_video_badge: "Видео",
    learn_open_all: "Открыть всё", hub_learn_d: "12 уроков · видеоуроки, грамматика и слова", hub_learn_go: "Начать обучение" },
});
const L = () => LANG();
export const lessonTitle = n => (TITLES[L()] || TITLES.uz)[n - 1] || "";

async function loadStats(meta) {
  try { const { getDoc, doc } = await import("https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js");
    const s = await getDoc(doc(C.db, "users", C.S.user.uid, "meta", meta)); return s.exists() ? s.data().k || {} : {}; } catch (e) { return {}; }
}

export async function viewLearn() {
  C.loading();
  const vs = await loadStats("vstats");
  const cards = LESSONS.map(n => {
    const words = VOCAB.filter(v => v.l === n), done = words.filter(v => (vs[v.id] || {}).s >= 3).length;
    const g = (GRAMMAR[n] || [])[0];
    return `<a class="card hub-card ln-card acard" href="#/learn/${n}"${tint("l" + n)}>
      <span class="hc-t"><b class="ln-n">${n}</b> ${esc(lessonTitle(n))}</span>
      <span class="hc-d jpf">${g ? esc(g.p) : ""}</span>
      <span class="hc-f"><span class="hc-p"><b>${done}/${words.length}</b> <i>${t("mastered")}</i></span><span class="bar"><i style="width:${Math.round(done / (words.length || 1) * 100)}%"></i></span></span>
      ${art("l" + n)}</a>`;
  }).join("");
  C.page(`
  <section class="hero"><div><h1>${t("nav_learn")} <span class="h-jp" lang="ja">学ぶ</span></h1><p class="muted">${t("learn_sub")}</p></div></section>
  <a class="card k-first acard" href="#/kana"${tint("kana")}>${art("kana", "", true)}<span><b>${t("k_first")}</b><small>${t("k_first_d")}</small></span><span class="btn sm">${t("k_go")}</span></a>
  <h2 class="sec">${t("learn_lessons")}</h2>
  <div class="hub-grid c4">${cards}</div>
  <h2 class="sec">${t("learn_by_sec")}</h2>
  <div class="hub-grid c4">
    ${[["#/study", "kanji", t("learn_kanji"), t("learn_kanji_d")], ["#/vocab?v=list", "vocab", t("learn_vocab"), t("learn_vocab_d")],
       ["#/sent?v=list", "sent", t("learn_sent"), t("learn_sent_d")], ["#/gram?v=list", "gram", t("learn_gram"), t("learn_gram_d")]]
      .map(([h, k, ti, d]) => `<a class="card hub-card acard keep-d" href="${h}"${tint(k)}><span class="hc-t">${esc(ti)}</span><span class="hc-d">${esc(d)}</span>${art(k)}</a>`).join("")}
  </div>`, "learn");
}

export async function viewLesson(n) {
  n = parseInt(n, 10);
  if (!LESSONS.includes(n)) return C.go("#/learn");
  C.loading();
  const vs = await loadStats("vstats");
  const words = VOCAB.filter(v => v.l === n), sents = SENTENCES.filter(s => s.l === n);
  const gq = GQ.filter(q => q.l === n).length, lq = LISTEN.filter(x => x.l === n).length;
  const V = vid(n);
  const prev = LESSONS.includes(n - 1) ? n - 1 : 0, next = LESSONS.includes(n + 1) ? n + 1 : 0;
  C.page(`
  <div class="ln-top"><a href="${C.S.user ? "#/learn" : "#/try"}" class="btn ghost sm">← ${t("learn_back")}</a></div>
  <section class="hero ln-hero"><div><div class="ln-kicker">${t("lesson_n", n)} · 第${n}課</div><h1>${esc(lessonTitle(n))}</h1></div></section>
  <section class="card ln-video">
    <h2>${t("learn_video")}${V ? ` <small class="muted">${V.dur}</small>` : ""}</h2>
    ${V ? `<video controls preload="metadata" playsinline poster="${V.poster}" src="${V.src}"></video>`
      : `<div class="ln-soon">${t("learn_video_soon")}</div>`}
  </section>
  <section class="card">
    <h2>${t("learn_grammar")}</h2>
    <div class="gr-list">${(GRAMMAR[n] || []).map(g => `<div class="gr-card"><div class="gr-p">${esc(g.p)}</div><p>${esc(g.uz)}</p>
      ${g.ex.map(x => `<div class="gr-ex">${esc(x)} ${say(x)}</div>`).join("")}</div>`).join("")}</div>
  </section>
  <details class="card ln-det" id="ln-words">
    <summary><span><b>${t("learn_words")}</b></span><small class="muted">${t("learn_words_d", words.length)}</small></summary>
    <div class="tbl-wrap"><table class="tbl vtable"><tr><th></th><th>${t("word")}</th><th>Kanji</th><th>${t("meaning")}</th><th></th></tr>
      ${words.map(v => { const s = vs[v.id];
        return `<tr><td class="vp">${v.p || ""}</td><td class="jk2">${esc(v.kana)}${v.na ? "<small>[な]</small>" : ""}</td><td class="jk">${esc(v.kanji)}</td>
          <td>${esc(v.uz)} ${s ? (s.rv ? `<span class="tag bad">${t("mistake_tag")}</span>` : s.s >= 3 ? `<span class="tag ok">✓</span>` : "") : ""}</td><td class="r">${say(v.kana)}</td></tr>`; }).join("")}
    </table></div>
  </details>
  <details class="card ln-det">
    <summary><span><b>${t("learn_sents")}</b></span><small class="muted">${t("learn_sents_d", sents.length)}</small></summary>
    <div class="tbl-wrap"><table class="tbl stable">${sents.map(s => `<tr><td class="jp-s">${esc(jpText(s.chunks))}</td><td>${esc(s.uz)}</td><td class="r">${say(jpText(s.chunks))}</td></tr>`).join("")}</table></div>
  </details>
  <section class="card">
    <h2>${t("learn_practice")}</h2>
    <div class="ln-pr">
      <a class="btn primary" href="#/vquiz?l=${n}&mode=mix&opts=8&n=20">語彙 · ${t("learn_pr_vocab")}</a>
      <a class="btn" href="#/squiz?l=${n}&t=u2j,j2u,order,fill&opts=6&n=20">文 · ${t("learn_pr_sent")}</a>
      ${gq ? `<a class="btn" href="#/gquiz?l=${n}&n=${Math.min(gq, 20)}">文法 · ${t("learn_pr_gram")}</a>` : ""}
      ${lq ? `<a class="btn" href="#/lquiz?l=${n}&n=${lq}">聴解 · ${t("learn_pr_listen")}</a>` : ""}
      ${C.S.user && localStorage.getItem("talkOn") !== "0" ? `<a class="btn" href="#/talk?l=${n}">話 · ${t("nav_talk")}</a>` : ""}
    </div>
  </section>
  <div class="ln-nav">
    ${prev ? `<a class="btn ghost" href="#/learn/${prev}">← ${t("learn_prev")}: ${prev}</a>` : "<span></span>"}
    ${next ? `<a class="btn ghost" href="#/learn/${next}">${t("learn_next")}: ${next}</a>` : "<span></span>"}
  </div>`, "learn-lesson");
}
