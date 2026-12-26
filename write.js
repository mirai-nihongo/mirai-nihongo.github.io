// Yozish (書く): chiziqlar tartibini ko'rsatish va barmoq/sichqoncha bilan chizdirib tekshirish.
import { ic } from "./icons.js?v=ef52a50b";
import { doc, getDoc, setDoc } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";
import { KANJI } from "./kanji-data.js?v=6cd21747";
import { TABLE, CMAP, sndOf } from "./kana-data.js?v=044e2dc0";
import { t, addT } from "./i18n.js?v=42455904";
import { addPractice } from "./daily.js?v=078ab9f1";
import { sheet, esc, shuffle, playFile } from "./ui.js?v=87d3199f";
import { slide } from "./fx.js?v=2db7846f";

let C;
export function initWrite(ctx) { C = ctx; }
addT({
  uz: { w_nav: "Yozish", w_title: "Yozish", w_sub: "Belgini bosing: chiziqlar tartibini ko'ring va barmog'ingiz bilan yozing.", w_btn: "Yozib ko'rish", w_show: "Tartibini ko'rsatish", w_again: "Tozalash", w_guide: "Yordam chiziqlari",
    w_n: "{0}-chiziq, jami {1}", w_ok: "To'g'ri yozdingiz!", w_ok_m: "Yozdingiz, {0} ta xato bilan. Yana bir marta?", w_miss: "Joyi yoki shakli boshqacha, yana urinib ko'ring", w_dir: "Yo'nalishi teskari: nuqtadan boshlang", w_order: "Bu chiziq keyinroq keladi. Avval qizil chiziq",
    w_start: "Yoddan yozish: {0} ta belgi", w_mem: "Yoddan yozing", w_done_t: "Mashq tugadi", w_done: "{1} ta belgidan {0} tasini xatosiz yozdingiz", w_next: "Keyingisi", w_skip: "Bilmayman, ko'rsat", w_prog: "{0} / {1} yozildi", w_hira: "Hiragana", w_kata: "Katakana", w_src: "Chiziqlar tartibi", w_err: "Bu belgi uchun chiziqlar yo'q", w_finish: "Yozish bo'limiga" },
  en: { w_nav: "Writing", w_title: "Writing", w_sub: "Tap a character: watch the stroke order, then write it with your finger.", w_btn: "Try writing", w_show: "Show stroke order", w_again: "Clear", w_guide: "Guide lines",
    w_n: "Stroke {0} of {1}", w_ok: "Written correctly!", w_ok_m: "Done, with {0} mistakes. Once more?", w_miss: "Wrong place or shape, try again", w_dir: "Wrong direction: start from the dot", w_order: "That stroke comes later. First, the red one",
    w_start: "Write from memory: {0} characters", w_mem: "Write from memory", w_done_t: "Practice finished", w_done: "{0} of {1} characters without mistakes", w_next: "Next", w_skip: "I don't know, show me", w_prog: "{0} / {1} written", w_hira: "Hiragana", w_kata: "Katakana", w_src: "Stroke order", w_err: "No stroke data for this character", w_finish: "Back to writing" },
  ru: { w_nav: "Письмо", w_title: "Письмо", w_sub: "Нажмите на знак: посмотрите порядок черт и напишите пальцем.", w_btn: "Написать", w_show: "Показать порядок черт", w_again: "Очистить", w_guide: "Подсказка-контур",
    w_n: "Черта {0} из {1}", w_ok: "Написано верно!", w_ok_m: "Готово, ошибок: {0}. Ещё раз?", w_miss: "Не то место или форма, попробуйте ещё раз", w_dir: "Обратное направление: начните с точки", w_order: "Эта черта идёт позже. Сначала красная",
    w_start: "Писать по памяти: {0} знаков", w_mem: "Напишите по памяти", w_done_t: "Практика окончена", w_done: "{0} из {1} знаков без ошибок", w_next: "Дальше", w_skip: "Не знаю, покажите", w_prog: "{0} / {1} написано", w_hira: "Хирагана", w_kata: "Катакана", w_src: "Порядок черт", w_err: "Нет данных о чертах", w_finish: "К разделу «Письмо»" },
});

let STR = null;
const strokes = async () => STR || (STR = (await import("./strokes.js?v=722cc431")).STROKES);
const NS = "http://www.w3.org/2000/svg", N = 24;
const el = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); parent && parent.append(e); return e; };
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const lenOf = p => p.reduce((s, x, i) => i ? s + dist(p[i - 1], x) : 0, 0);
function resample(p, n = N) {
  const L = lenOf(p); if (!L) return Array(n).fill(p[0]);
  const out = [p[0]], step = L / (n - 1); let acc = 0;
  for (let i = 1, prev = p[0]; i < p.length;) {
    const d = dist(prev, p[i]);
    if (acc + d >= step - 1e-9 && d > 0) { const k = (step - acc) / d; prev = [prev[0] + (p[i][0] - prev[0]) * k, prev[1] + (p[i][1] - prev[1]) * k]; out.push(prev); acc = 0; if (out.length >= n) break; }
    else { acc += d; prev = p[i]; i++; }
  }
  while (out.length < n) out.push(p[p.length - 1]);
  return out;
}
// Chizilgan yo'lni kutilgan chiziq bilan solishtirish: "ok" | "dir" | ""
export function judge(user, path, loose) {
  const u = resample(user), e = path, k = loose ? 1.35 : 1;
  const L = lenOf(e), ul = lenOf(user);
  const avg = q => q.reduce((s, x, i) => s + dist(x, e[i]), 0) / N;
  const near = q => avg(q) < 13 * k && dist(q[0], e[0]) < 20 * k && dist(q[N - 1], e[N - 1]) < 22 * k;
  if (near(u) && ul > L * .4 && ul < L * 2.2 + 12) return "ok";
  if (L > 14 && near(u.slice().reverse())) return "dir";
  return "";
}

// Yozuv maydoni
export async function pad(box, ch, { guide = true, onDone, onMsg = () => {} } = {}) {
  const S = (await strokes())[ch];
  if (!S) { box.textContent = t("w_err"); return null; }
  box.innerHTML = "";
  const svg = el("svg", { viewBox: "0 0 109 109", class: "wpad", role: "img", "aria-label": ch }, box);
  el("path", { d: "M54.5 3V106M3 54.5H106", class: "wg" }, svg);
  const ghost = el("g", { class: "wgh" }, svg), ink = el("g", { class: "wink" }, svg), hint = el("g", { class: "whi" }, svg), top = el("g", {}, svg);
  const pts = S.map(d => { const p = el("path", { d, class: "w0" }, ghost), L = p.getTotalLength(); return Array.from({ length: N }, (_, i) => { const q = p.getPointAtLength(L * i / (N - 1)); return [q.x, q.y]; }); });
  let i = 0, miss = 0, bad = 0, run = 0, cur = null, line = null, done = false, g = guide;
  svg.classList.toggle("noguide", !g);
  const say = () => onMsg(t("w_n", Math.min(i + 1, S.length), S.length), "");
  const anim = (p, ms) => { const L = p.getTotalLength(); p.style.strokeDasharray = L + 1; return p.animate([{ strokeDashoffset: L + 1 }, { strokeDashoffset: 0 }], { duration: ms, easing: "ease-in-out", fill: "forwards" }); };
  function showHint() { hint.innerHTML = ""; const p = el("path", { d: S[i] }, hint), s = pts[i][0]; el("circle", { cx: s[0], cy: s[1], r: 3.4 }, hint); anim(p, 420 + lenOf(pts[i]) * 6); }
  async function demo() {
    const my = ++run; reset(true); hint.innerHTML = "";
    for (let j = 0; j < S.length; j++) {
      if (my !== run || !svg.isConnected) return;
      const p = el("path", { d: S[j] }, hint); const n = el("text", { x: pts[j][0][0] - 7, y: pts[j][0][1] - 2 }, hint); n.textContent = j + 1;
      try { await anim(p, 260 + lenOf(pts[j]) * 5).finished; } catch (e) { return; }
      await new Promise(r => setTimeout(r, 130));
    }
    await new Promise(r => setTimeout(r, 900));
    if (my === run) { hint.innerHTML = ""; say(); }
  }
  function reset(keep) { if (!keep) run++; i = 0; miss = 0; bad = 0; done = false; ink.innerHTML = ""; hint.innerHTML = ""; svg.classList.remove("done"); say(); }
  const at = e => { const r = svg.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 109, (e.clientY - r.top) / r.height * 109]; };
  svg.addEventListener("pointerdown", e => {
    if (done || !e.isPrimary) return; e.preventDefault();
    if (run && hint.querySelector("text")) { run++; hint.innerHTML = ""; }
    try { svg.setPointerCapture(e.pointerId); } catch (x) {}
    cur = [at(e)]; line = el("polyline", { class: "wu", points: cur[0].join() }, top);
  });
  svg.addEventListener("pointermove", e => {
    if (!cur) return;
    const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
    (evs.length ? evs : [e]).forEach(x => { const p = at(x); if (dist(p, cur[cur.length - 1]) > .6) cur.push(p); });
    line.setAttribute("points", cur.map(p => p.map(v => v.toFixed(1)).join()).join(" "));
  });
  const end = () => {
    if (!cur) return; const c = cur, l = line; cur = line = null;
    if (c.length < 2) c.push([c[0][0] + .5, c[0][1] + .5]);
    const r = judge(c, pts[i], !g);
    if (r === "ok") {
      l.remove(); hint.innerHTML = ""; miss = 0;
      el("path", { d: S[i], class: "wd" }, ink); i++;
      if (i < S.length) return say();
      done = true; svg.classList.add("done"); onMsg(bad ? t("w_ok_m", bad) : t("w_ok"), bad ? "" : "ok"); onDone && onDone(bad);
      return;
    }
    miss++; bad++;
    l.classList.add("no"); setTimeout(() => l.remove(), 320);
    const later = pts.findIndex((p, j) => j > i && judge(c, p, false) === "ok");
    onMsg(t(r === "dir" ? "w_dir" : later > 0 ? "w_order" : "w_miss"), "bad");
    if (r === "dir" || later > 0 || miss >= 2) showHint();
  };
  svg.addEventListener("pointerup", end); svg.addEventListener("pointercancel", end);
  say();
  return { demo, reset: () => reset(), hint: showHint, setGuide: v => { g = v; svg.classList.toggle("noguide", !v); }, stop: () => { run++; } };
}

// ---------- Natijalar: users/{uid}/meta/wstats { k: { 日: { n, ok, t } } } ----------
let W = null, Wuid = null, dirty = 0;
async function loadW() {
  if (!C.S.user) return W || (W = {});
  if (W && Wuid === C.S.user.uid) return W;
  Wuid = C.S.user.uid; W = {};
  try { const s = await getDoc(doc(C.db, "users", Wuid, "meta", "wstats")); if (s.exists()) W = s.data().k || {}; } catch (e) {}
  return W;
}
async function note(ch, bad) { const w = await loadW(), s = w[ch] || (w[ch] = { n: 0, ok: 0 }); s.n++; if (!bad) s.ok++; s.t = Date.now(); dirty++; }
async function flush() {
  if (!dirty || !C.S.user) return; const n = dirty; dirty = 0;
  try { await setDoc(doc(C.db, "users", C.S.user.uid, "meta", "wstats"), { k: W }); await addPractice(n); } catch (e) { console.warn("wstats", e); }
}
addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") flush(); });

const KM = {}; KANJI.forEach(k => KM[k.k] = k);
const about = ch => { const k = KM[ch], c = CMAP[ch]; return k ? { m: k.m, r: [...k.on, ...k.kun].join("・"), p: k.p } : c ? { m: c.r, r: "", p: "" } : { m: "", r: "", p: "" }; };

// Bitta belgini yozish oynasi (kanji kartasi, harflar jadvali va qidiruvdan ham ochiladi)
export function openWriter(list, at = 0) {
  list = [].concat(list);
  const m = sheet(`<div class="wbox"><div class="wh"><b class="jp" id="w-ch"></b><span id="w-ab"></span></div>
    <div id="w-pad" class="w-pad"></div><p class="w-msg" id="w-msg" aria-live="polite"></p>
    <div class="w-acts"><button type="button" class="btn primary" id="w-demo">${t("w_show")}</button><button type="button" class="btn ghost" id="w-re">↺ ${t("w_again")}</button></div>
    <label class="toggle"><input type="checkbox" id="w-g" checked> ${t("w_guide")}</label>
    ${list.length > 1 ? `<div class="modal-nav"><button class="btn ghost" id="w-p">←</button><span class="muted" id="w-pos"></span><button class="btn ghost" id="w-n">→</button></div>` : ""}</div>`,
    { cls: "wmodal", onClose: () => { P && P.stop(); flush(); document.dispatchEvent(new Event("w-saved")); } });
  const q = s => m.querySelector(s); let P = null;
  async function show(dir = 0) {
    P && P.stop(); const ch = list[at], a = about(ch);
    q("#w-ch").textContent = ch; q("#w-ab").innerHTML = `<b>${a.p ? a.p + " " : ""}${esc(a.m)}</b>${a.r ? `<small class="muted jp">${esc(a.r)}</small>` : ""}`;
    if (q("#w-pos")) q("#w-pos").textContent = `${at + 1} / ${list.length}`;
    P = await pad(q("#w-pad"), ch, { guide: q("#w-g").checked, onMsg: (x, c) => { const e = q("#w-msg"); e.textContent = x; e.className = "w-msg " + c; }, onDone: bad => note(ch, bad) });
    if (dir) slide([q("#w-pad")], dir); if (P && !dir) P.demo();
  }
  q("#w-demo").onclick = () => P && P.demo(); q("#w-re").onclick = () => P && P.reset(); q("#w-g").onchange = e => P && P.setGuide(e.target.checked);
  if (list.length > 1) { q("#w-p").onclick = () => { at = (at - 1 + list.length) % list.length; show(-1); }; q("#w-n").onclick = () => { at = (at + 1) % list.length; show(1); }; }
  show();
}
document.addEventListener("click", e => { const b = e.target.closest("[data-write]"); if (b) { e.preventDefault(); openWriter(b.dataset.write); } });

// ---------- Bo'lim sahifasi ----------
const setOf = s => s === "h" || s === "k" ? ["base", "daku"].flatMap(p => TABLE[p][s].flatMap(g => g.v.filter(Boolean).map(x => x.c))) : KANJI.filter(k => k.u === +s).map(k => k.k);
export async function viewWrite(params) {
  const s = /^(h|k|10|[1-9])$/.test(params.get("s") || "") ? params.get("s") : "1", list = setOf(s);
  if (params.get("go")) return session(s, list);
  C.loading(); const w = await loadW(); await strokes();
  const n = Math.min(10, list.length), did = list.filter(c => (w[c] || {}).ok).length;
  C.page(`<section class="hero"><div><h1>${t("w_title")} <span class="h-jp" lang="ja">書く</span></h1><p class="muted">${t("w_sub")}</p></div></section>
  <div class="unit-tabs">${[["h", t("w_hira")], ["k", t("w_kata")], ...Array.from({ length: 10 }, (_, i) => [String(i + 1), `${t("unit")} ${i + 1}`])].map(([v, l]) => `<a class="${v === s ? "on" : ""}" href="#/write?s=${v}">${l}</a>`).join("")}</div>
  <div class="w-top"><span class="muted">${t("w_prog", did, list.length)}</span><a class="btn primary" href="#/write?s=${s}&go=1">${t("w_start", n)}</a></div>
  <div class="w-grid" id="wgrid">${list.map((c, i) => `<button type="button" class="${(w[c] || {}).ok ? "ms" : ""}" data-i="${i}"><b class="jp">${c}</b><small>${esc(about(c).m)}</small></button>`).join("")}</div>
  <p class="muted small w-src">${t("w_src")}: <a href="https://kanjivg.tagaini.net" target="_blank" rel="noopener">KanjiVG</a>, © Ulrich Apel, <a href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noopener">CC BY-SA 3.0</a></p>`, s === "h" || s === "k" ? "kana-write" : "write");
  document.getElementById("wgrid").onclick = e => { const b = e.target.closest("button"); if (b) openWriter(list, +b.dataset.i); };
  const upd = () => document.querySelectorAll("#wgrid button").forEach((b, i) => b.classList.toggle("ms", !!(w[list[i]] || {}).ok));
  document.addEventListener("w-saved", upd); C.setCleanup(() => document.removeEventListener("w-saved", upd));
}

// Yoddan yozish mashqi: ma'no va o'qilish ko'rinadi, belgi — yo'q
async function session(s, list) {
  const w = await loadW();
  const qs = shuffle(list).sort((a, b) => ((w[a] || {}).ok || 0) - ((w[b] || {}).ok || 0)).slice(0, 10);
  let i = 0, clean = 0, P = null;
  C.page(`<div class="card qcard w-ses"><div class="qtype">${t("w_mem")} · <span id="w-c"></span></div>
    <div class="wh"><span id="w-ab"></span><button type="button" class="btn sm ghost" id="w-say" hidden aria-label="${t("listen")}">${ic("sound")}</button></div>
    <div id="w-pad" class="w-pad"></div><p class="w-msg" id="w-msg" aria-live="polite"></p>
    <div class="w-acts"><button class="btn ghost" id="w-skip">${t("w_skip")}</button><button class="btn primary" id="w-next" disabled>${t("w_next")}</button></div></div>`, s === "h" || s === "k" ? "kana-write" : "write");
  const q = x => document.querySelector(x);
  C.setCleanup(() => { P && P.stop(); flush(); });
  async function show() {
    const ch = qs[i], a = about(ch); let peek = false;
    q("#w-c").textContent = `${i + 1} / ${qs.length}`;
    q("#w-ab").innerHTML = `<b>${a.p ? a.p + " " : ""}${esc(a.m)}</b>${a.r ? `<small class="muted jp">${esc(a.r)}</small>` : ""}`;
    const c = CMAP[ch]; q("#w-say").hidden = !c; if (c) { q("#w-say").onclick = () => playFile(sndOf(c.r)); if (i) playFile(sndOf(c.r)); }
    q("#w-next").disabled = true; q("#w-skip").disabled = false;
    P = await pad(q("#w-pad"), ch, { guide: false, onMsg: (x, k) => { const e = q("#w-msg"); e.textContent = x; e.className = "w-msg " + k; },
      onDone: bad => { note(ch, bad + (peek ? 1 : 0)); if (!bad && !peek) clean++; q("#w-next").disabled = false; q("#w-skip").disabled = true; q("#w-next").focus({ preventScroll: true }); } });
    if (i) slide([q("#w-pad"), q("#w-ab")]);
    q("#w-skip").onclick = () => { peek = true; P.setGuide(true); P.demo(); };
  }
  q("#w-next").onclick = async () => {
    if (++i < qs.length) return show();
    P && P.stop(); await flush();
    C.page(`<section class="card result-head"><div class="ring" style="--p:${Math.round(100 * clean / qs.length)}"><div><b>${Math.round(100 * clean / qs.length)}%</b><span>${clean}/${qs.length}</span></div></div>
      <div class="rh-text"><h1>${t("w_done_t")}</h1><p class="muted">${t("w_done", clean, qs.length)}</p>
      <div class="actions"><button class="btn primary" id="w-ag">${t("again")}</button><a class="btn ghost" href="#/write?s=${s}">${t("w_finish")}</a></div></div></section>
      <div class="w-grid done">${qs.map(c => `<button type="button" data-write="${c}"><b class="jp">${c}</b><small>${esc(about(c).m)}</small></button>`).join("")}</div>`, s === "h" || s === "k" ? "kana-write" : "write");
    document.getElementById("w-ag").onclick = () => session(s, list);
  };
  show();
}
