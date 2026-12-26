// Grammatika (文法) va Tinglash (聴解) bo'limlari. Test dvigateli — practice.js dagi runQuiz.
import { ic, icT } from "./icons.js?v=ef52a50b";
import { doc, getDoc, setDoc, deleteDoc, deleteField } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";
import { runQuiz, lessonPicker, wirePicker, parseLs, seg, loadStats, summarize, grammarHTML, registerKind, registerQt } from "./practice.js?v=35a0870d";
import { GQ, GQMAP, GQ_LESSONS, GQ_TYPES } from "./grammar-data.js?v=46210d02";
import { LISTEN, LMAP, L_LESSONS } from "./listen-data.js?v=7b07e2d5";
import { GRAMMAR } from "./sentence-data.js?v=9111a773";
import { t, LANG } from "./i18n.js?v=42455904";

let C;
export function initDrills(ctx) { C = ctx; }

const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const li = () => ({ uz: 0, en: 1, ru: 2 }[LANG()] || 0);
const pref = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || "null") || d; } catch (e) { return d; } };
const setPref = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const AUDIO_V = 1;

// =====================================================================
//                              GRAMMATIKA
// =====================================================================
export const promptHTML = q => q.type === "correct" ? esc(t("gq_correct_p"))
  : esc(q.q).replace(/\{NEG\}/g, `<span class="gform">${esc(t("gf_neg"))}</span>`).replace(/\{PASTNEG\}/g, `<span class="gform">${esc(t("gf_pastneg"))}</span>`)
    .replace(/\{PAST\}/g, `<span class="gform">${esc(t("gf_past"))}</span>`).replace(/\{H:(\w+)\}/g, (m, k) => `<span class="ghint">(${esc(t("gh_" + k))})</span>`)
    .replace(/＿＿/g, `<span class="gblank">＿＿</span>`).replace(/\n/g, "<br>");
export const optText = x => x === "—" ? t("g_none") : x;
const plainQ = q => q.type === "correct" ? t("gq_correct_p") : q.q.replace(/\{(NEG|PAST|PASTNEG)\}/g, (m, k) => t("gf_" + k.toLowerCase())).replace(/\{H:(\w+)\}/g, (m, k) => `(${t("gh_" + k)})`).replace(/\n/g, " ");
const gAnswer = q => q.o ? optText(q.o[0]) : q.w[0];

registerKind("gram", {
  meta: "gstats", page: "gram", home: "#/gram", label: () => t("nav_gram"), col: () => t("g_col"),
  again: a => `#/gquiz?l=${(a.units || []).join(",")}&t=${a.mode}&n=${a.total}`, review: "#/gquiz?review=1&n=100",
  describe: a => { const q = GQMAP[a.k]; if (!q) return { main: esc(a.k), sub: "" };
    return { main: esc(plainQ(q)), sub: `✓ ${esc(gAnswer(q))}`, gram: grammarHTML([q.g]) }; },
});
registerQt(Object.fromEntries(GQ_TYPES.map(k => [k === "write" ? "gwrite" : k === "correct" ? "gcorrect" : "g" + k, "gq_" + k])));
const gqt = type => type === "write" ? "gwrite" : type === "correct" ? "gcorrect" : "g" + type;

export async function viewGramHome(params) {
  C.loading();
  const stats = await loadStats("gram");
  const sum = summarize(stats, GQ);
  const saved = pref("gramSetup", {});
  const savedL = saved.l || [String(GQ_LESSONS[0])];
  const savedT = saved.t || GQ_TYPES;
  const isList = params.get("v") === "list";
  const tab = Math.max(1, Math.min(10, parseInt(params.get("tab")) || 1));
  C.page(`
  <section class="hero"><div><h1>${t("nav_gram")} <span class="h-jp" lang="ja">文法</span></h1><p class="muted">${t("gram_sub")}</p></div>
    <div class="kpis"><div class="kpi"><b>${sum.mastered}<small>/${GQ.length}</small></b><span>${t("mastered")}</span></div>
    <div class="kpi"><b>${sum.acc}<small>%</small></b><span>${t("accuracy")}</span></div></div></section>
  ${!isList && sum.review.length ? `<a class="review-banner" href="#/gquiz?review=1&n=100">
    <div class="rb-text"><b>${t("work_mistakes")}</b><span>${t("g_mistakes_n", sum.review.length)}</span></div><span class="btn primary">${t("start")}</span></a>` : ""}
  ${isList ? `<section class="card">
    <div class="sec-head"><h2>${t("sub_rules")}</h2></div>
    <div class="unit-tabs">${GQ_LESSONS.map(l => `<a class="${l === tab ? "on" : ""}" href="#/gram?v=list&tab=${l}">${t("lesson_n", l)}</a>`).join("")}</div>
    <div class="gr-list">${(GRAMMAR[tab] || []).map(g => `<div class="gr-card"><div class="gr-p">${esc(g.p)}</div><p>${esc(g.uz)}</p>
      ${g.ex.map(x => `<div class="gr-ex">${esc(x)}</div>`).join("")}</div>`).join("")}</div>
    <div class="setup-go"><span class="muted">${t("g_in_lesson", GQ.filter(q => q.l === tab).length)}</span><a class="btn primary" href="#/gquiz?l=${tab}&t=${GQ_TYPES.join(",")}&n=200">${t("g_test_lesson")}</a></div>
  </section>` : `<form class="card setup" id="gsetup">
    ${lessonPicker(GQ_LESSONS, savedL)}
    <h2>2. ${t("task_types")} <small class="muted">${t("multi_ok")}</small></h2>
    <div class="modes">${GQ_TYPES.map(k => `<label class="mode"><input type="checkbox" name="t" value="${k}" ${savedT.includes(k) ? "checked" : ""}>
      <span class="mode-box"><span class="mode-demo"><b>${icT(esc(t("gqd_" + k)))}</b></span><strong>${t("gq_" + k)}</strong><small>${t("gqx_" + k)}</small></span></label>`).join("")}</div>
    <h2>3. ${t("n_questions")}</h2>${seg("n", [[10, 10], [20, 20], [30, 30], [200, t("all")]], saved.n || 20)}
    <div class="setup-go"><span id="sel-info" class="muted"></span><button class="btn primary big" id="go">${t("start")}</button></div>
  </form>`}`, isList ? "gram-list" : "gram");
  const form = $("#gsetup"); if (!form) return;
  wirePicker(form);
  const upd = () => {
    const ls = [...form.querySelectorAll("input[name=l]:checked")].map(x => +x.value);
    const ts = [...form.querySelectorAll("input[name=t]:checked")].map(x => x.value);
    const n = GQ.filter(q => ls.includes(q.l) && ts.includes(q.type)).length;
    $("#sel-info").textContent = t("g_sel", n); $("#go").disabled = !n;
  };
  form.addEventListener("change", upd); upd();
  form.onsubmit = e => {
    e.preventDefault();
    const l = [...form.querySelectorAll("input[name=l]:checked")].map(x => x.value);
    const ts = [...form.querySelectorAll("input[name=t]:checked")].map(x => x.value);
    const n = form.querySelector("input[name=n]:checked").value;
    setPref("gramSetup", { l, t: ts, n });
    C.go(`#/gquiz?l=${l.join(",")}&t=${ts.join(",")}&n=${n}`);
  };
}

export async function viewGramQuiz(params) {
  const review = params.get("review") === "1";
  let pool, lessons = parseLs(params.get("l"));
  const types = String(params.get("t") || GQ_TYPES.join(",")).split(",").filter(x => GQ_TYPES.includes(x));
  if (review) {
    C.loading();
    const stats = await loadStats("gram");
    pool = GQ.filter(q => stats[q.id] && stats[q.id].rv);
    lessons = [...new Set(pool.map(q => q.l))].sort((a, b) => a - b);
    if (!pool.length) { C.flash(t("no_mistakes_kanji")); return C.go("#/gram"); }
  } else pool = GQ.filter(q => lessons.includes(q.l) && types.includes(q.type));
  const n = Math.max(1, parseInt(params.get("n")) || 20);
  const questions = shuffle(pool).slice(0, n).map(q => {
    const base = { k: q.id, qt: gqt(q.type), label: t("gq_" + q.type), prompt: `<div class="gq-prompt jp-s">${promptHTML(q)}</div>`,
      explain: `<div class="kc-ans">✓ <b class="jp-s">${esc(gAnswer(q))}</b></div>${grammarHTML([q.g])}` };
    if (q.w) return { ...base, kind: "type", accepted: q.w };
    const long = q.o.some(x => x.length > 7);
    return { ...base, kind: "choice", answer: 0, optClass: long ? "sent-opts" : "gram-opts",
      options: shuffle(q.o.map((x, i) => ({ key: i, text: optText(x), html: `<span class="jp-s">${esc(optText(x))}</span>` }))) };
  });
  runQuiz("gram", { mode: review ? "mix" : types.join(","), lessons, opts: 4, review }, questions,
    review ? `${t("nav_gram")} · ${t("mistakes_l")}` : `${t("nav_gram")} · ${t("lessons_n", lessons.join(", "))}`);
}

// =====================================================================
//                              TINGLASH
// =====================================================================
const L_TYPES = ["pic", "tf", "write", "resp", "mc"];
const PLAYS = { 1: Infinity, 2: 3, 3: 2 };
const STARS = lv => "★".repeat(lv) + `<i>${"★".repeat(3 - lv)}</i>`;

registerKind("listen", {
  meta: "lstats", page: "listen", home: "#/listen", label: () => t("nav_listen"), col: () => t("l_col"),
  again: a => `#/lquiz?l=${(a.units || []).join(",")}&t=${a.mode}&n=${a.total}`, review: "#/lquiz?review=1&n=100",
  describe: a => { const it = LMAP[a.k]; if (!it) return { main: esc(a.k), sub: "" };
    return { main: esc(it.lines.map(l => l[1]).join(" ")), sub: esc(it.tr[li()]) }; },
});
registerQt(Object.fromEntries(L_TYPES.map(k => ["l" + k, "lt_" + k])));

// --- Rasmlar (emoji / soat / narx / qavat / taqvim / joylashuv) ---
function clockSVG(hm) {
  const [h, m] = hm.split(":").map(Number);
  const ha = ((h % 12) + m / 60) * 30, ma = m * 6;
  const hand = (a, len, w, c) => { const r = (a - 90) * Math.PI / 180; return `<line x1="50" y1="50" x2="${50 + len * Math.cos(r)}" y2="${50 + len * Math.sin(r)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`; };
  const ticks = Array.from({ length: 12 }, (_, i) => { const r = (i * 30 - 90) * Math.PI / 180; return `<line x1="${50 + 38 * Math.cos(r)}" y1="${50 + 38 * Math.sin(r)}" x2="${50 + 43 * Math.cos(r)}" y2="${50 + 43 * Math.sin(r)}" stroke="currentColor" stroke-width="${i % 3 ? 1.5 : 3}"/>`; }).join("");
  return `<svg viewBox="0 0 100 100" class="pic-clock"><circle cx="50" cy="50" r="46" fill="var(--field)" stroke="currentColor" stroke-width="3"/>${ticks}${hand(ha, 24, 5, "currentColor")}${hand(ma, 35, 3, "var(--red)")}<circle cx="50" cy="50" r="3.5" fill="var(--red)"/></svg>`;
}
const POS = { うえ: "top", した: "bottom", みぎ: "right", ひだり: "left", なか: "inside" };
function picHTML(spec) {
  const [kind, ...rest] = spec.split(":"); const v = rest.join(":");
  if (kind === "e") { const [em, cap] = v.split("|"); return `<span class="pic-e">${em}</span>${cap ? `<span class="pic-cap">${esc(cap)}</span>` : ""}`; }
  if (kind === "clock") return clockSVG(v);
  if (kind === "price") return `<span class="pic-price">¥${Number(v).toLocaleString("en-US")}</span>`;
  if (kind === "floor") { const f = +v; return `<span class="pic-bld">${[5, 4, 3, 2, 1].map(i => `<i class="${i === f ? "on" : ""}">${i === f ? ic("user") : ""}<b>${i}F</b></i>`).join("")}</span>`; }
  if (kind === "day") return `<span class="pic-cal"><b>12</b><span>${esc(v)}</span></span>`;
  if (kind === "pos") { const [ref, rel, obj] = v.split("|"); return `<span class="pic-pos pos-${POS[rel] || "top"}"><span class="pp-ref">${ref}</span><span class="pp-obj">${obj}</span></span>`; }
  return esc(v);
}

// --- Audio: inson ovozi (admin yozgan, Firestore) bo'lsa — o'sha, bo'lmasa Kokoro mp3 ---
let humanIdx = null, cur = null;
async function loadHumanIdx() {
  if (humanIdx) return humanIdx;
  try { const s = await getDoc(doc(C.db, "audio", "_index")); humanIdx = s.exists() ? (s.data().ids || {}) : {}; } catch (e) { humanIdx = {}; }
  return humanIdx;
}
const humanCache = {};
async function audioSrc(id) {
  if (humanIdx && humanIdx[id]) {
    if (!humanCache[id]) { try { const s = await getDoc(doc(C.db, "audio", id)); if (s.exists()) humanCache[id] = s.data().d; } catch (e) {} }
    if (humanCache[id]) return { src: humanCache[id], human: true };
  }
  return { src: `audio/${id}.mp3?v=${AUDIO_V}`, human: false };
}
function stopAudio() { if (cur) { try { cur.pause(); } catch (e) {} cur = null; } document.querySelectorAll(".lplay.playing").forEach(b => b.classList.remove("playing")); }
addEventListener("hashchange", stopAudio);
async function playItem(btn, { count = true } = {}) {
  const box = btn.closest(".lplayer"); const id = box.dataset.id;
  if (btn.classList.contains("playing")) { stopAudio(); return; }
  let left = +box.dataset.left;
  if (count && left <= 0) return;
  stopAudio();
  const { src, human } = await audioSrc(id);
  const a = new Audio(src); cur = a;
  const rate = box.dataset.slow === "1" ? 0.8 : 1; a.playbackRate = rate;
  btn.classList.add("playing");
  a.onended = a.onerror = () => { btn.classList.remove("playing"); if (cur === a) cur = null; };
  try { await a.play(); } catch (e) { btn.classList.remove("playing"); return; }
  if (count && Number.isFinite(left)) { left--; box.dataset.left = left; }
  const pl = box.querySelector(".lplays"); if (pl) pl.textContent = playsText(+box.dataset.left);
  const src2 = box.querySelector(".lsrc"); if (src2) src2.textContent = human ? t("l_human") : t("l_bot");
  if (count && Number.isFinite(left) && left <= 0) box.classList.add("spent");
}
const playsText = left => !Number.isFinite(left) ? t("l_plays_inf") : left > 0 ? t("l_plays_left", left) : t("l_no_plays");
document.addEventListener("click", e => {
  const b = e.target.closest(".lplay"); if (b) { e.preventDefault(); playItem(b, { count: !b.closest(".explain") && !b.closest(".rec-row") }); }
  const s = e.target.closest(".lslow"); if (s) { const box = s.closest(".lplayer"); box.dataset.slow = box.dataset.slow === "1" ? "0" : "1"; s.classList.toggle("on", box.dataset.slow === "1"); }
});
const playerHTML = (it, { explain = false } = {}) => `<div class="lplayer" data-id="${it.id}" data-left="${explain ? Infinity : PLAYS[it.lv]}">
  <button type="button" class="lplay" aria-label="${esc(t("l_play"))}"><span class="lp-i">${ic("play")}</span></button>
  <div class="lmeta"><span class="lstars">${STARS(it.lv)}</span>${explain ? "" : `<span class="lplays">${playsText(PLAYS[it.lv])}</span>`}
    <span class="lsrc muted">${humanIdx && humanIdx[it.id] ? t("l_human") : t("l_bot")}</span></div>
  ${it.lv === 1 || explain ? `<button type="button" class="lslow" title="${esc(t("l_slow"))}">${ic("slow")}</button>` : ""}
</div>`;
const transcriptHTML = it => `<div class="ltrans"><div class="lt-h">${t("l_transcript")}</div>${it.lines.map(([s, x]) =>
  `<div class="lt-line"><b>${s === "m" ? "男" : s === "f" ? "女" : "人"}</b><span class="jp-s">${esc(x)}</span></div>`).join("")}<div class="lt-tr muted">${esc(it.tr[li()])}</div></div>`;

registerQt({ ltf: "lt_tf" });
export async function viewListenHome(params) {
  C.loading();
  const [stats] = await Promise.all([loadStats("listen"), loadHumanIdx()]);
  const sum = summarize(stats, LISTEN);
  const saved = pref("listenSetup", {});
  const savedL = saved.l || [String(L_LESSONS[0])];
  const savedV = saved.v || ["1", "2", "3"], savedT = saved.t || L_TYPES;
  const isRec = params.get("v") === "rec" && C.S.profile.isAdmin;
  const nHuman = Object.keys(humanIdx || {}).length;
  C.page(`
  <section class="hero"><div><h1>${t("nav_listen")} <span class="h-jp" lang="ja">聴解</span></h1><p class="muted">${t("listen_sub")}</p></div>
    <div class="kpis"><div class="kpi"><b>${sum.mastered}<small>/${LISTEN.length}</small></b><span>${t("mastered")}</span></div>
    <div class="kpi"><b>${sum.acc}<small>%</small></b><span>${t("accuracy")}</span></div></div></section>
  ${!isRec && sum.review.length ? `<a class="review-banner" href="#/lquiz?review=1&n=100">
    <div class="rb-text"><b>${t("work_mistakes")}</b><span>${t("l_mistakes_n", sum.review.length)}</span></div><span class="btn primary">${t("start")}</span></a>` : ""}
  ${isRec ? recHTML() : `<form class="card setup" id="lsetup">
    ${lessonPicker(L_LESSONS, savedL)}
    <h2>2. ${t("l_levels")}</h2>
    <div class="modes lv-modes">${[1, 2, 3].map(v => `<label class="mode"><input type="checkbox" name="v" value="${v}" ${savedV.includes(String(v)) ? "checked" : ""}>
      <span class="mode-box"><span class="mode-demo"><b class="lstars">${STARS(v)}</b></span><strong>${t("l_lv" + v)}</strong><small>${t("l_lvd" + v)}</small></span></label>`).join("")}</div>
    <h2>3. ${t("task_types")} <small class="muted">${t("multi_ok")}</small></h2>
    <div class="modes">${L_TYPES.map(k => `<label class="mode"><input type="checkbox" name="t" value="${k}" ${savedT.includes(k) ? "checked" : ""}>
      <span class="mode-box"><span class="mode-demo"><b>${icT(t("ltd_" + k))}</b></span><strong>${t("lt_" + k)}</strong><small>${t("ltx_" + k)}</small></span></label>`).join("")}</div>
    <h2>4. ${t("n_questions")}</h2>${seg("n", [[5, 5], [10, 10], [20, 20], [200, t("all")]], saved.n || 10)}
    <p class="hint">${t("l_hint")} ${nHuman ? `<b>${t("l_human_n", nHuman)}</b>` : ""}</p>
    <div class="setup-go"><span id="sel-info" class="muted"></span><button class="btn primary big" id="go">${t("start")}</button></div>
  </form>`}`, isRec ? "listen-rec" : "listen");
  if (isRec) return wireRec();
  const form = $("#lsetup"); wirePicker(form);
  const val = name => [...form.querySelectorAll(`input[name=${name}]:checked`)].map(x => x.value);
  const upd = () => {
    const ls = val("l").map(Number), vs = val("v").map(Number), ts = val("t");
    const n = LISTEN.filter(x => ls.includes(x.l) && vs.includes(x.lv) && ts.includes(x.t)).length;
    $("#sel-info").textContent = t("l_sel", n); $("#go").disabled = !n;
  };
  form.addEventListener("change", upd); upd();
  form.onsubmit = e => {
    e.preventDefault();
    const l = val("l"), v = val("v"), ts = val("t"), n = form.querySelector("input[name=n]:checked").value;
    setPref("listenSetup", { l, v, t: ts, n });
    C.go(`#/lquiz?l=${l.join(",")}&lv=${v.join(",")}&t=${ts.join(",")}&n=${n}`);
  };
}

export async function viewListenQuiz(params) {
  C.loading();
  await loadHumanIdx();
  const review = params.get("review") === "1";
  let pool, lessons = parseLs(params.get("l"));
  const lvs = String(params.get("lv") || "1,2,3").split(",").map(Number);
  const types = String(params.get("t") || L_TYPES.join(",")).split(",").filter(x => L_TYPES.includes(x));
  if (review) {
    const stats = await loadStats("listen");
    pool = LISTEN.filter(x => stats[x.id] && stats[x.id].rv);
    lessons = [...new Set(pool.map(x => x.l))].sort((a, b) => a - b);
    if (!pool.length) { C.flash(t("no_mistakes_kanji")); return C.go("#/listen"); }
  } else pool = LISTEN.filter(x => lessons.includes(x.l) && lvs.includes(x.lv) && types.includes(x.t));
  const n = Math.max(1, parseInt(params.get("n")) || 10);
  // osondan qiyinga: daraja bo'yicha tartib, bir daraja ichida aralash
  const pick = shuffle(pool).slice(0, n).sort((a, b) => a.lv - b.lv);
  const questions = pick.map(it => {
    const qtext = it.q ? `<div class="lq-q jp-s">${esc(it.q)}</div>${it.qtr && it.lv < 3 ? `<div class="lq-tr muted">${esc(it.qtr[li()])}</div>` : ""}` : "";
    const head = `<div class="lq-task">${t("l_" + it.t + "_q")}</div>`;
    let body = "", extra = {};
    if (it.t === "tf") {
      body = it.pic ? `<div class="lq-pic">${picHTML(it.pic)}</div>` : `<div class="lq-st jp-s">「${esc(it.st)}」</div>`;
      extra = { kind: "choice", answer: it.a ? 1 : 0, optClass: "tf-opts",
        options: [{ key: 1, text: "○", html: `<span class="tf-big">○</span><span>${t("l_true")}</span>` }, { key: 0, text: "×", html: `<span class="tf-big">×</span><span>${t("l_false")}</span>` }] };
    } else if (it.t === "pic") {
      extra = { kind: "choice", answer: 0, optClass: "pic-opts", options: shuffle(it.o.map((s, i) => ({ key: i, text: s.replace(/^\w+:/, ""), html: `<span class="pic">${picHTML(s)}</span>` }))) };
    } else if (it.t === "write") {
      extra = { kind: "type", accepted: it.w };
    } else {
      extra = { kind: "choice", answer: 0, optClass: "sent-opts", options: shuffle(it.o.map((x, i) => ({ key: i, text: x, html: `<span class="jp-s">${esc(x)}</span>` }))) };
    }
    const right = it.t === "tf" ? (it.a ? "○" : "×") : it.t === "write" ? it.w[0] : it.t === "pic" ? "" : it.o[0];
    const rightHTML = it.t === "pic" ? `<div class="kc-ans">✓ <span class="pic sm">${picHTML(it.o[0])}</span></div>` : `<div class="kc-ans">✓ <b class="jp-s">${esc(right)}</b></div>`;
    return { k: it.id, qt: "l" + it.t, label: `${t("lt_" + it.t)} · ${t("lesson_n", it.l)}`,
      prompt: `${head}${playerHTML(it)}${body}${qtext}`,
      explain: `${rightHTML}${playerHTML(it, { explain: true })}${transcriptHTML(it)}`,
      onShow: () => { const b = document.querySelector("#q-prompt .lplay"); if (b) setTimeout(() => playItem(b), 350); },
      ...extra };
  });
  if (!questions.length) { C.flash(t("no_questions")); return C.go("#/listen"); }
  runQuiz("listen", { mode: review ? "mix" : types.join(","), lessons, opts: lvs.join(""), review }, questions,
    review ? `${t("nav_listen")} · ${t("mistakes_l")}` : `${t("nav_listen")} · ${t("lessons_n", lessons.join(", "))}`);
}

// --- Admin: inson ovozini yozib qo'yish ---
function recHTML() {
  const by = {}; LISTEN.forEach(x => (by[x.l] = by[x.l] || []).push(x));
  return `<section class="card">
    <div class="sec-head"><h2>${t("rec_title")}</h2></div>
    <p class="muted">${t("rec_hint")}</p>
    ${Object.keys(by).map(l => `<h3 class="sec">${t("lesson_n", l)}</h3>
      ${by[l].map(it => `<div class="rec-row" data-id="${it.id}">
        <div class="rr-main"><div class="rr-top"><b>${it.id}</b> <span class="lstars">${STARS(it.lv)}</span> <span class="tag">${t("lt_" + it.t)}</span>
          ${humanIdx[it.id] ? `<span class="tag ok">${t("rec_has")}</span>` : ""}</div>
          <div class="rr-text jp-s">${it.lines.map(([s, x]) => `<span>${s === "m" ? "男" : s === "f" ? "女" : "人"} ${esc(x)}</span>`).join("")}</div></div>
        <div class="rr-act">${playerHTML(it, { explain: true })}
          <button type="button" class="btn sm" data-rec="${it.id}">${t("rec_start")}</button>
          ${humanIdx[it.id] ? `<button type="button" class="btn sm ghost" data-rdel="${it.id}" aria-label="${esc(t("delete"))}">${ic("trash")}</button>` : ""}</div>
      </div>`).join("")}`).join("")}
  </section>`;
}
function wireRec() {
  let mr = null, chunks = [], recId = null;
  const blobToData = b => new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(b); });
  document.getElementById("app").addEventListener("click", async e => {
    const rb = e.target.closest("[data-rec]");
    if (rb) {
      if (mr && mr.state === "recording") { if (recId === rb.dataset.rec) mr.stop(); return; }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
        const mime = ["audio/webm;codecs=opus", "audio/mp4", "audio/webm"].find(m => window.MediaRecorder && MediaRecorder.isTypeSupported(m)) || "";
        mr = new MediaRecorder(stream, { mimeType: mime || undefined, audioBitsPerSecond: 32000 });
        chunks = []; recId = rb.dataset.rec;
        mr.ondataavailable = ev => chunks.push(ev.data);
        mr.onstop = async () => {
          stream.getTracks().forEach(tr => tr.stop());
          rb.textContent = "…"; rb.classList.remove("rec-on");
          const blob = new Blob(chunks, { type: mr.mimeType || "audio/webm" });
          const data = await blobToData(blob);
          if (data.length > 900000) { alert(t("rec_long")); rb.textContent = "" + t("rec_start"); return; }
          try {
            await setDoc(doc(C.db, "audio", recId), { d: data, mime: blob.type, by: C.S.profile.username, at: Date.now() });
            await setDoc(doc(C.db, "audio", "_index"), { ids: { [recId]: Date.now() } }, { merge: true });
            humanIdx = null; delete humanCache[recId];
            C.flash(t("rec_saved")); C.go(location.hash);
          } catch (err) { alert(t("error") + ": " + err.message); rb.textContent = "" + t("rec_start"); }
        };
        mr.start(); rb.textContent = "" + t("rec_stop"); rb.classList.add("rec-on");
      } catch (err) { alert(t("rec_mic") + "\n" + err.message); }
      return;
    }
    const db = e.target.closest("[data-rdel]");
    if (db && confirm(t("rec_del_q"))) {
      const id = db.dataset.rdel;
      await deleteDoc(doc(C.db, "audio", id));
      await setDoc(doc(C.db, "audio", "_index"), { ids: { [id]: deleteField() } }, { merge: true });
      humanIdx = null; delete humanCache[id]; C.go(location.hash);
    }
  });
}
