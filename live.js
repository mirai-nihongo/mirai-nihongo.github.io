// 対戦 Jonli o'yin (Kahoot uslubida): bir xona — hammaga bir xil savollar va variantlar,
// to'g'ri javob uchun 1000 ballgacha (vaqt o'tishi bilan kamayadi, oxirida 500).
import { ic } from "./icons.js?v=d0b6658f";
import {
  doc, getDoc, getDocs, setDoc, updateDoc, addDoc, collection, query, where, onSnapshot, arrayUnion, deleteField, increment,
  orderBy, limitToLast,
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";
import { KANJI } from "./kanji-data.js?v=6cd21747";
import { VOCAB } from "./vocab-data.js?v=866ecc5e";
import { SENTENCES } from "./sentence-data.js?v=9111a773";
import { GQ, GQMAP } from "./grammar-data.js?v=46210d02";
import { VMAP, SMAP, jpText } from "./practice.js?v=cc655263";
import { promptHTML, optText } from "./drills.js?v=db249542";
import { t, addT } from "./i18n.js?v=42455904";
import { similarKanji, similarVocab, similarSentences, sentenceVariants } from "./distract.js?v=4f706aba";
import { isOnline, dotHTML, avaHTML, ONLINE_MS } from "./social.js?v=f59bff14";

let C;
export function initLive(ctx) { C = ctx; }

const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = a => a[Math.floor(Math.random() * a.length)];
const readings = k => k.kun.length ? k.on.join("・") + " ／ " + k.kun.join("・") : k.on.join("・");
const KMAP = {}; KANJI.forEach(k => KMAP[k.id] = k);
const LS_ALL = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
const KINDS = [["mix", ic("mix")], ["kanji", "漢字"], ["vocab", "語彙"], ["sent", "文"], ["gram", "文法"]];
const NS = [5, 10, 15, 20, 30], SECS = [5, 10, 15, 20, 30, 60];
const SHAPES = ["▲", "◆", "●", "■"];
const REVEAL_MS = 5500;
const DEF_CFG = { kind: "mix", ls: LS_ALL, n: 10, sec: 20 };
const prefCfg = () => { try { const c = JSON.parse(localStorage.getItem("liveCfg") || "null"); if (c && c.kind) return { ...DEF_CFG, ...c }; } catch (e) {} return { ...DEF_CFG }; };
const savePref = c => { try { localStorage.setItem("liveCfg", JSON.stringify(c)); } catch (e) {} };
// Kahoot formulasi: darhol topsa 1000, vaqt oxirida 500, xato/javobsiz — 0
export const points = (ok, el, sec) => ok ? Math.round(1000 * (1 - Math.min(Math.max(el, 0), sec * 1000) / (sec * 1000) / 2)) : 0;

// ---------------- Savollar ----------------
function pools(ls) {
  return {
    kanji: KANJI.filter(k => ls.includes(k.u)),
    vocab: VOCAB.filter(v => ls.includes(v.l)),
    sent: SENTENCES.filter(s => ls.includes(s.l)),
    gram: GQ.filter(q => ls.includes(q.l) && q.o && q.o.length >= 2),
    ls,
  };
}
// avval o'xshash (chalg'ituvchi) variantlar, keyin tanlangan mavzulardan, keyin hammasidan
function opts4(item, sim, pool, all, key) {
  const seen = new Set([key(item)]), out = [item];
  for (const src of [sim, shuffle(pool), shuffle(all)]) for (const x of src) {
    if (out.length >= 4) break;
    const k = key(x); if (seen.has(k)) continue; seen.add(k); out.push(x);
  }
  return shuffle(out);
}
function makeQ(kind, it, P) {
  if (kind === "kanji") {
    const tp = pick(["k2h", "h2k", "k2m"]);
    const os = opts4(it, similarKanji(it, tp), P.kanji, KANJI, tp === "k2m" ? (x => x.m) : readings);
    return { k: kind, t: tp, id: it.id, o: os.map(x => x.id), a: os.indexOf(it) };
  }
  if (kind === "vocab") {
    const tp = pick(["j2u", "u2j"]);
    const os = opts4(it, similarVocab(it, tp === "j2u" ? "w2m" : "m2w"), P.vocab, VOCAB, x => x.uz);
    return { k: kind, t: tp, id: it.id, o: os.map(x => x.id), a: os.indexOf(it) };
  }
  if (kind === "sent") {
    const tp = pick(["j2u", "u2j"]);
    if (tp === "u2j") {   // bitta detali o'zgargan gaplar
      const key = ch => ch.join(""), seen = new Set([key(it.chunks), ...it.alt.map(key)]), vs = [];
      for (const ch of sentenceVariants(it, { maxL: Math.max(...P.ls) })) { if (vs.length >= 3) break; if (!seen.has(key(ch))) { seen.add(key(ch)); vs.push({ c: ch }); } }
      for (const x of [...similarSentences(it), ...shuffle(P.sent)]) { if (vs.length >= 3) break; if (!seen.has(key(x.chunks))) { seen.add(key(x.chunks)); vs.push({ c: x.chunks }); } }
      const o = shuffle([{ c: it.chunks }, ...vs]);
      return { k: kind, t: tp, id: it.id, o, a: o.findIndex(x => key(x.c) === key(it.chunks)) };
    }
    const os = opts4(it, similarSentences(it), P.sent, SENTENCES, x => x.uz);
    return { k: kind, t: tp, id: it.id, o: os.map(x => x.id), a: os.indexOf(it) };
  }
  const idx = [0, ...shuffle(it.o.map((_, i) => i).slice(1)).slice(0, 3)];
  const o = shuffle(idx);
  return { k: "gram", id: it.id, o, a: o.indexOf(0) };
}
export function buildQs(cfg) {
  const P = pools(cfg.ls && cfg.ls.length ? cfg.ls : LS_ALL);
  const kinds = (cfg.kind === "mix" ? ["kanji", "vocab", "sent", "gram"] : [cfg.kind]).filter(k => P[k] && P[k].length);
  if (!kinds.length) return [];
  const bags = {}; kinds.forEach(k => bags[k] = shuffle(P[k]));
  const order = []; while (order.length < cfg.n) order.push(...shuffle(kinds));
  return order.slice(0, cfg.n).map(k => {
    if (!bags[k].length) bags[k] = shuffle(P[k]);
    return makeQ(k, bags[k].pop(), P);
  });
}
const wordJP = v => `<span class="jp">${esc(v.kanji || v.kana)}</span>${v.kanji ? `<small class="jp muted"> ${esc(v.kana)}</small>` : ""}`;
function qView(q) {
  if (q.k === "kanji") {
    const k = KMAP[q.id], O = q.o.map(id => KMAP[id]);
    if (q.t === "k2h") return { lbl: t("kq_k2h"), p: `<div class="lq-big jp">${k.k}</div>`, o: O.map(x => `<span class="jp">${esc(readings(x))}</span>`) };
    if (q.t === "h2k") return { lbl: t("kq_h2k"), p: `<div class="lq-mid jp">${esc(readings(k))}</div>`, o: O.map(x => `<span class="jp lq-ok">${x.k}</span>`) };
    return { lbl: t("kq_k2m"), p: `<div class="lq-big jp">${k.k}</div>`, o: O.map(x => esc(x.m)) };
  }
  if (q.k === "vocab") {
    const v = VMAP[q.id], O = q.o.map(id => VMAP[id]);
    if (q.t === "j2u") return { lbl: t("lq_vj2u"), p: `<div class="lq-mid">${wordJP(v)}</div>`, o: O.map(x => esc(x.uz)) };
    return { lbl: t("lq_vu2j"), p: `<div class="lq-mid">${esc(v.uz)}</div>`, o: O.map(wordJP) };
  }
  if (q.k === "sent") {
    const s = SMAP[q.id], O = q.o.map(x => typeof x === "object" ? { chunks: x.c } : SMAP[x]);
    if (q.t === "j2u") return { lbl: t("lq_sj2u"), p: `<div class="lq-sent jp">${esc(jpText(s.chunks))}</div>`, o: O.map(x => esc(x.uz)) };
    return { lbl: t("lq_su2j"), p: `<div class="lq-sent">${esc(s.uz)}</div>`, o: O.map(x => `<span class="jp">${esc(jpText(x.chunks))}</span>`) };
  }
  const g = GQMAP[q.id];
  return { lbl: t("gq_" + g.type), p: `<div class="lq-sent jp gq-prompt">${promptHTML(g)}</div>`, o: q.o.map(i => `<span class="jp">${esc(optText(g.o[i]))}</span>`) };
}
const cfgLine = c => `${esc(t("live_k_" + c.kind))} · ${t("lessons_n", (c.ls || LS_ALL).length === LS_ALL.length ? `1–${LS_ALL.length}` : (c.ls || []).join(", "))} · ${t("live_n_q", c.n)} · ${t("live_sec_q", c.sec)}`;

// ---------------- Kirish sahifasi ----------------
export async function viewLive() {
  C.page(`
  <section class="hero live-hero">
    <div><h1>${t("nav_live")} <span class="h-jp" lang="ja">対戦</span></h1><p class="muted">${t("live_sub")}</p></div>
    <button class="btn primary big" id="mkroom">${t("live_new")}</button>
  </section>
  <form class="card code-join" id="codef">
    <div><h2>${t("live_join_code")}</h2><p class="muted small">${t("live_join_code_d")}</p></div>
    <div class="code-row"><input name="code" inputmode="numeric" maxlength="6" placeholder="123456" autocomplete="off" class="code-inp">
      <button class="btn primary">${t("live_join")}</button></div>
    <div id="codemsg"></div>
  </form>
  <div class="live-how">
    <div class="card"><b>1</b><h3>${t("live_h1")}</h3><p class="muted">${t("live_h1d")}</p></div>
    <div class="card"><b>2</b><h3>${t("live_h2")}</h3><p class="muted">${t("live_h2d")}</p></div>
    <div class="card"><b>3</b><h3>${t("live_h3")}</h3><p class="muted">${t("live_h3d")}</p></div>
  </div>`, "live");
  const cf = $("#codef");
  cf.code.oninput = () => { cf.code.value = cf.code.value.replace(/\D/g, "").slice(0, 6); };
  cf.onsubmit = async e => {
    e.preventDefault();
    const msg = m => { $("#codemsg").innerHTML = `<div class="flash error">${esc(m)}</div>`; };
    const code = cf.code.value.trim();
    if (!/^\d{6}$/.test(code)) return msg(t("live_code_bad"));
    try { await joinByCode(code); } catch (er) { msg(er.message === "NOROOM" ? t("live_code_none") : er.message === "STARTED" ? t("live_started") : t("error") + ": " + er.message); }
  };
  $("#mkroom").onclick = async e => { e.target.disabled = true; try { await createRoom(); } catch (er) { e.target.disabled = false; alert(t("error") + ": " + er.message); } };
}

const meP = () => ({ n: C.S.profile.username, pv: C.S.profile.photoV || 0 });
export async function joinByCode(code) {
  const c = await getDoc(doc(C.db, "codes", code));
  if (!c.exists()) throw new Error("NOROOM");
  const rid = c.data().room, r = await getDoc(doc(C.db, "rooms", rid));
  if (!r.exists() || r.data().code !== code || r.data().st === "closed") throw new Error("NOROOM");
  const uid = C.S.user.uid;
  if (!(uid in (r.data().players || {}))) {
    if (r.data().st !== "lobby") throw new Error("STARTED");
    await updateDoc(doc(C.db, "rooms", rid), { [`players.${uid}`]: { ...meP(), c: code } });
  }
  C.go("#/live/" + rid);
}
export async function createRoom(inviteUser) {
  const uid = C.S.user.uid, me = C.S.profile, cfg = prefCfg();
  const ref = await addDoc(collection(C.db, "rooms"), {
    host: uid, hostName: me.username, st: "lobby", cfg, players: { [uid]: meP() },
    inv: [], qs: [], qi: -1, round: 0, at: Date.now(), code: "",
  });
  // 6 raqamli kirish kodi (band bo'lsa — boshqasi)
  for (let i = 0; i < 6; i++) {
    const code = String(Math.floor(100000 + Math.random() * 900000));
    try { await setDoc(doc(C.db, "codes", code), { room: ref.id, host: uid, at: Date.now() }); await updateDoc(ref, { code }); break; }
    catch (e) { console.warn("code busy", code); }
  }
  if (inviteUser) await sendInvite(ref.id, cfg, inviteUser);
  C.go("#/live/" + ref.id);
}
async function sendInvite(rid, cfg, u) {
  const uid = C.S.user.uid;
  await updateDoc(doc(C.db, "rooms", rid), { inv: arrayUnion(u.uid) });
  await setDoc(doc(C.db, "invites", `${rid}_${u.uid}`), {
    from: uid, fromName: C.S.profile.username, to: u.uid, toName: u.username, room: rid, st: "p", at: Date.now(),
    kind: cfg.kind, n: cfg.n, sec: cfg.sec,
  });
}

// ---------------- Xona ----------------
export async function viewRoom(rid) {
  C.loading();
  const db = C.db, uid = C.S.user.uid, me = C.S.profile;
  const rref = doc(db, "rooms", rid);
  let R = null, ANS = {}, INV = {}, ONL = [], lastKey = "", ansRound = -1, unsubAns = null, dead = false;
  const qStart = {}, myAns = {}, T = {};
  const subs = [];
  const clear = k => { if (T[k]) { clearTimeout(T[k]); clearInterval(T[k]); T[k] = null; } };
  const isHost = () => R && R.host === uid;
  const inRoom = () => R && R.players && uid in R.players;
  const pids = () => Object.keys((R && R.players) || {});
  const ranking = () => pids().map(p => ({ uid: p, pv: (R.players[p] || {}).pv || 0, n: (R.players[p] || {}).n || (ANS[p] || {}).n || "?", s: (ANS[p] || {}).s || 0, a: (ANS[p] || {}).a || {} }))
    .sort((a, b) => b.s - a.s || a.n.localeCompare(b.n));

  // ---- Xona chati (Telegram guruhidek): har holatda yonda turadi ----
  let chatEl = null, chatUnsub = null, chatN = 0, chatSeen = 0, chatOpen = innerWidth >= 1100;
  function startChat() {
    if (chatEl) return;
    chatEl = document.createElement("div");
    chatEl.className = "room-chat" + (chatOpen ? " open" : "");
    chatEl.innerHTML = `<button class="rc-fab" title="${esc(t("chat"))}" aria-label="${esc(t("chat"))}">${ic("chat")}<i class="rc-badge" hidden></i></button>
      <div class="rc-panel"><div class="rc-head"><b>${t("chat")}</b><button class="rc-x" title="${esc(t("close"))}">${ic("x")}</button></div>
      <div class="rc-list"><p class="muted small center">${t("chat_empty")}</p></div>
      <form class="rc-form"><input maxlength="300" placeholder="${esc(t("chat_ph"))}" autocomplete="off"><button class="btn primary sm" aria-label="OK">${ic("send")}</button></form></div>`;
    document.body.append(chatEl);
    const list = $(".rc-list", chatEl), badge = $(".rc-badge", chatEl), inp = $("input", chatEl);
    // keng ekranda chat yonda "qotib" turadi, sahifa mazmuni chapga suriladi (ustiga chiqmaydi)
    const dock = () => { const d = chatOpen && innerWidth >= 1100; chatEl.classList.toggle("docked", d); document.body.classList.toggle("chat-docked", d); };
    const setOpen = o => { chatOpen = o; chatEl.classList.toggle("open", o); dock(); if (o) { chatSeen = chatN; badge.hidden = true; list.scrollTop = list.scrollHeight; } };
    addEventListener("resize", dock); chatEl._undock = () => { removeEventListener("resize", dock); document.body.classList.remove("chat-docked"); };
    dock();
    $(".rc-fab", chatEl).onclick = () => setOpen(!chatOpen);
    $(".rc-x", chatEl).onclick = () => setOpen(false);
    $(".rc-form", chatEl).onsubmit = async e => {
      e.preventDefault();
      const txt = inp.value.trim().slice(0, 300); if (!txt) return;
      inp.value = "";
      try { await addDoc(collection(db, "rooms", rid, "chat"), { u: uid, n: me.username, t: txt, at: Date.now() }); }
      catch (er) { inp.value = txt; alert(t("error") + ": " + er.message); }
    };
    inp.addEventListener("keydown", e => e.stopPropagation());   // 1-4 tugmalari javob tanlamasin
    chatUnsub = onSnapshot(query(collection(db, "rooms", rid, "chat"), orderBy("at"), limitToLast(150)), s => {
      const msgs = s.docs.map(d => d.data());
      chatN = msgs.length;
      const atBottom = list.scrollHeight - list.scrollTop - list.clientHeight < 60;
      list.innerHTML = msgs.length ? msgs.map((m, i) => {
        const mine = m.u === uid, cont = i && msgs[i - 1].u === m.u && m.at - msgs[i - 1].at < 120000;
        const p = (R && R.players && R.players[m.u]) || {};
        return `<div class="rc-m ${mine ? "me" : ""} ${cont ? "cont" : ""}">${!mine && !cont ? avaHTML({ uid: m.u, username: m.n, photoV: p.pv }, "sm") : `<span class="ava-sp"></span>`}
          <div class="rc-b">${!mine && !cont ? `<b>${esc(m.n)}</b>` : ""}<span>${esc(m.t)}</span><small>${new Date(m.at).toTimeString().slice(0, 5)}</small></div></div>`;
      }).join("") : `<p class="muted small center">${t("chat_empty")}</p>`;
      if (chatOpen) { chatSeen = chatN; if (atBottom || msgs.length && msgs[msgs.length - 1].u === uid) list.scrollTop = list.scrollHeight; }
      else if (chatN > chatSeen) { badge.hidden = false; badge.textContent = chatN - chatSeen; }
    }, e => console.warn("chat", e));
  }

  C.setCleanup(() => {
    dead = true;
    if (chatUnsub) chatUnsub(); if (chatEl) { chatEl._undock && chatEl._undock(); chatEl.remove(); }
    subs.forEach(f => f()); if (unsubAns) unsubAns();
    Object.keys(T).forEach(clear);
    document.removeEventListener("keydown", onKey);
    if (!R) return;
    if (isHost() && R.st !== "end" && R.st !== "closed") updateDoc(rref, { st: "closed" }).catch(() => {});
    else if (!isHost() && R.st === "lobby" && inRoom()) updateDoc(rref, { [`players.${uid}`]: deleteField() }).catch(() => {});
  });

  subs.push(onSnapshot(rref, s => {
    if (dead) return;
    R = s.exists() ? s.data() : null;
    if (!R) return C.errorPage(t("live_gone"), "空");
    subAns();
    if (isHost() && !subs.hostInv) {
      subs.hostInv = true;
      subs.push(onSnapshot(query(collection(db, "invites"), where("from", "==", uid), where("room", "==", rid)), s2 => {
        INV = {}; s2.forEach(d => { const x = d.data(); INV[x.to] = x; });
        if (R && R.st === "lobby") lobbyParts();
      }, e => console.warn("inv", e)));
    }
    render();
  }, e => { console.error(e); C.errorPage(t("error") + ": " + e.message); }));

  function subAns() {
    if (ansRound === R.round) return;
    if (unsubAns) unsubAns();
    ansRound = R.round; ANS = {};
    unsubAns = onSnapshot(query(collection(db, "rooms", rid, "ans"), where("r", "==", R.round)), s => {
      ANS = {}; s.forEach(d => { const x = d.data(); ANS[x.u] = x; });
      onAns();
    }, e => console.warn("ans", e));
  }

  function render() {
    const key = `${R.st}:${R.qi}:${R.round}:${inRoom()}`;
    if (key === lastKey) { if (R.st === "lobby") lobbyParts(); return; }
    lastKey = key;
    ["tick", "hostQ", "hostRev", "onl", "save"].forEach(clear);
    if (R.st === "closed") return C.page(`<div class="card narrow center"><div class="big-kanji">閉</div><p>${t("live_closed")}</p><a class="btn" href="#/live">${t("live_new")}</a> <a class="btn ghost" href="#/">${t("to_home")}</a></div>`, "live");
    if (!inRoom()) return renderOutsider();
    startChat();
    if (R.st === "lobby") return renderLobby();
    if (R.st === "q") return renderQ();
    if (R.st === "rev") return renderRev();
    if (R.st === "end") return renderEnd();
  }

  // ---- Lobby ----
  function renderOutsider() {
    const invited = (R.inv || []).includes(uid) && R.st === "lobby";
    C.page(`<div class="card narrow center"><div class="big-kanji">対</div>
      <h2>${t("live_room_of", esc(R.hostName))}</h2><p class="muted">${cfgLine(R.cfg)}</p>
      ${invited ? `<button class="btn primary" id="joinb">✓ ${t("inv_accept")}</button>` : `<p>${t(R.st === "lobby" ? "live_not_inv" : "live_started")}</p>`}
      <p><a href="#/">${t("to_home")}</a></p></div>`, "live");
    const jb = $("#joinb");
    if (jb) jb.onclick = async () => {
      jb.disabled = true;
      try {
        await updateDoc(rref, { [`players.${uid}`]: meP() });
        setDoc(doc(db, "invites", `${rid}_${uid}`), { st: "a" }, { merge: true }).catch(() => {});
      } catch (e) { jb.disabled = false; alert(t("error") + ": " + e.message); }
    };
  }
  function renderLobby() {
    const host = isHost();
    C.page(`
    <section class="hero live-hero sm">
      <div><h1>${t("live_lobby")} <span class="h-jp" lang="ja">対戦</span></h1><p class="muted">${t("live_room_of", `<b>${esc(R.hostName)}</b>`)}</p></div>
      <div class="live-acts">${host ? `<button class="btn primary big" id="startb">${t("live_start")}</button>` : ""}
        <button class="btn ghost" id="leaveb">${t(host ? "live_close" : "live_leave")}</button></div>
    </section>
    ${R.code ? `<div class="room-code"><span>${t("live_code")}</span><b id="rcode">${R.code.slice(0, 3)} ${R.code.slice(3)}</b>
      <button class="btn sm ghost" id="rcopy">${t("rc_copy_code")}</button><small class="muted">${t("live_code_d")}</small></div>` : ""}
    <div class="live-grid">
      <section class="card" id="lb-cfg"></section>
      <section class="card"><h2>${t("live_players")} <small class="muted" id="lb-pn"></small></h2><div id="lb-players"></div>
        ${host ? `<p class="muted small" id="lb-hint"></p>` : `<p class="live-wait"><span class="dots"><i></i><i></i><i></i></span> ${t("live_wait_host")}</p>`}</section>
      ${host ? `<section class="card"><h2>${t("live_online")}</h2><p class="muted small">${t("live_online_d")}</p><div id="lb-online"><p class="muted">${t("loading")}</p></div></section>` : ""}
    </div>`, "live");
    $("#leaveb").onclick = () => C.go(host ? "#/live" : "#/");
    const rc = $("#rcopy");
    if (rc) rc.onclick = async () => { try { await navigator.clipboard.writeText(R.code); rc.textContent = "✓ " + t("rc_copied"); } catch (e) {} };
    if (host) {
      $("#startb").onclick = startGame;
      loadOnline(); T.onl = setInterval(loadOnline, 15000);
    }
    lobbyParts();
  }
  function lobbyParts() {
    if (!$("#lb-cfg")) return;
    const host = isHost(), c = R.cfg;
    // sozlamalar
    const cfgEl = $("#lb-cfg");
    if (host) {
      if (!cfgEl.dataset.built) {
        cfgEl.dataset.built = 1;
        cfgEl.innerHTML = `<h2>${t("live_settings")}</h2>
          <h3>${t("live_kind")}</h3><div class="chips" id="c-kind">${KINDS.map(([k, j]) => `<button type="button" data-v="${k}"><b class="jp">${j}</b> ${esc(t("live_k_" + k))}</button>`).join("")}</div>
          <h3>${t("units")}</h3><div class="chips" id="c-ls">${LS_ALL.map(l => `<button type="button" data-v="${l}">${l}</button>`).join("")}<button type="button" data-v="all" class="ghost">${t("all")}</button></div>
          <h3>${t("n_questions")}</h3><div class="chips" id="c-n">${NS.map(n => `<button type="button" data-v="${n}">${n}</button>`).join("")}</div>
          <h3>${t("live_sec")}</h3><div class="chips" id="c-sec">${SECS.map(n => `<button type="button" data-v="${n}">${n}s</button>`).join("")}</div>
          <p class="muted small">${t("live_pts_hint")}</p>`;
        const upd = async patch => { const nc = { ...R.cfg, ...patch }; if (!nc.ls.length) return; savePref(nc); R.cfg = nc; lobbyParts(); try { await updateDoc(rref, { cfg: nc }); } catch (e) { console.warn(e); } };
        $("#c-kind").onclick = e => { const b = e.target.closest("[data-v]"); if (b) upd({ kind: b.dataset.v }); };
        $("#c-n").onclick = e => { const b = e.target.closest("[data-v]"); if (b) upd({ n: +b.dataset.v }); };
        $("#c-sec").onclick = e => { const b = e.target.closest("[data-v]"); if (b) upd({ sec: +b.dataset.v }); };
        $("#c-ls").onclick = e => {
          const b = e.target.closest("[data-v]"); if (!b) return;
          if (b.dataset.v === "all") return upd({ ls: R.cfg.ls.length === LS_ALL.length ? [1] : LS_ALL.slice() });
          const v = +b.dataset.v, s = new Set(R.cfg.ls); s.has(v) ? s.delete(v) : s.add(v);
          upd({ ls: [...s].sort((a, b2) => a - b2) });
        };
      }
      cfgEl.querySelectorAll("#c-kind [data-v]").forEach(b => b.classList.toggle("on", b.dataset.v === c.kind));
      cfgEl.querySelectorAll("#c-ls [data-v]").forEach(b => b.classList.toggle("on", b.dataset.v === "all" ? c.ls.length === LS_ALL.length : c.ls.includes(+b.dataset.v)));
      cfgEl.querySelectorAll("#c-n [data-v]").forEach(b => b.classList.toggle("on", +b.dataset.v === c.n));
      cfgEl.querySelectorAll("#c-sec [data-v]").forEach(b => b.classList.toggle("on", +b.dataset.v === c.sec));
    } else {
      cfgEl.innerHTML = `<h2>${t("live_settings")}</h2><p class="cfg-line">${cfgLine(c)}</p><p class="muted small">${t("live_pts_hint")}</p>`;
    }
    // o'yinchilar
    const ps = pids();
    $("#lb-pn").textContent = `(${ps.length})`;
    const pend = host ? Object.values(INV).filter(i => !ps.includes(i.to) && i.st !== "a") : [];
    $("#lb-players").innerHTML = ps.map(p => `<div class="pl-row">${avaHTML({ uid: p, username: R.players[p].n, photoV: R.players[p].pv })}<b class="pl-n">${esc(R.players[p].n)}</b>${p === R.host ? ` <span title="host">${ic("crown")}</span>` : ""}${p === uid ? ` <small class="muted">(${t("you")})</small>` : ""}${host && p !== uid ? `<button class="btn sm ghost kick-b" data-k="${p}" title="${esc(t("live_kick"))}">${ic("x")}</button>` : ""}</div>`).join("")
      + pend.map(i => `<div class="pl-row dim">${avaHTML({ username: i.toName })}<b>${esc(i.toName)}</b> <small class="muted">${i.st === "d" ? "✗ " + t("live_declined") : i.st === "x" ? "— " + t("live_expired") : "" + t("live_pending")}</small></div>`).join("");
    $("#lb-players").querySelectorAll(".kick-b").forEach(b => b.onclick = () => updateDoc(rref, { [`players.${b.dataset.k}`]: deleteField() }).catch(e => alert(e.message)));
    if (host) {
      const sb = $("#startb"); if (sb) sb.disabled = ps.length < 2;
      const h = $("#lb-hint"); if (h) h.textContent = ps.length < 2 ? t("live_need2") : t("live_ready", ps.length);
      onlineList();
    }
  }
  async function loadOnline() {
    try {
      const s = await getDocs(query(collection(db, "users"), where("lastSeen", ">", Date.now() - ONLINE_MS)));
      ONL = s.docs.map(d => ({ uid: d.id, ...d.data() })).filter(u => u.uid !== uid && !u.disabled && !u.moved && isOnline(u));
    } catch (e) { console.warn("online", e); ONL = []; }
    onlineList();
  }
  function onlineList() {
    const el = $("#lb-online"); if (!el) return;
    const ps = pids(), list = ONL.filter(u => !ps.includes(u.uid));
    el.innerHTML = list.length ? list.map(u => {
      const i = INV[u.uid], st = i && i.st;
      const btn = st === "p" ? `<span class="muted small">${t("live_pending")}</span>`
        : `<button class="btn sm primary inv-b" data-u="${u.uid}" title="${esc(t("live_invite"))}">＋ ${st === "d" ? t("live_again") : t("live_invite")}</button>`;
      return `<div class="pl-row">${dotHTML(u)}${avaHTML(u)}<span class="pl-n"><b>${esc(u.username)}</b>${u.bio ? `<small class="muted">${esc(u.bio.slice(0, 60))}</small>` : ""}</span>${btn}</div>`;
    }).join("") : `<p class="muted">${t("live_no_online")}</p>`;
    el.querySelectorAll(".inv-b").forEach(b => b.onclick = async () => {
      b.disabled = true;
      const u = ONL.find(x => x.uid === b.dataset.u);
      try { await sendInvite(rid, R.cfg, u); } catch (e) { b.disabled = false; alert(t("error") + ": " + e.message); }
    });
  }
  async function startGame() {
    const qs = buildQs(R.cfg);
    if (!qs.length) return alert(t("no_questions"));
    $("#startb").disabled = true;
    try { await updateDoc(rref, { qs, qi: 0, st: "q", round: (R.round || 0) + 1, startedAt: Date.now() }); }
    catch (e) { $("#startb").disabled = false; alert(t("error") + ": " + e.message); }
  }

  // ---- Savol ----
  function renderQ() {
    const qi = R.qi, q = R.qs[qi], v = qView(q), sec = R.cfg.sec, host = isHost();
    if (qStart[qi] == null) qStart[qi] = performance.now();
    C.page(`
    <div class="lq-top"><span class="lq-n">${t("live_q_of", qi + 1, R.qs.length)}</span>
      <span class="lq-pts" id="lqpts" title="${esc(t("live_pts_now"))}">1000</span><span class="lq-sec" id="lqsec">${sec}</span></div>
    <div class="lq-bar"><i id="lqbar"></i></div>
    <section class="card lq-card"><div class="lq-lbl muted">${esc(v.lbl)}</div>${v.p}</section>
    <div class="lq-opts">${v.o.map((o, i) => `<button class="lq-o c${i}" data-i="${i}"><span class="lq-sh">${SHAPES[i]}</span><span class="lq-t">${o}</span></button>`).join("")}</div>
    <p class="lq-state muted" id="lqstate"></p>
    ${host ? `<div class="host-bar"><button class="btn ghost sm" id="skipb">${t("live_skip")}</button></div>` : ""}`, "live");
    app().querySelectorAll(".lq-o").forEach(b => b.onclick = () => answer(+b.dataset.i));
    const sk = $("#skipb"); if (sk) sk.onclick = () => endQ(qi);
    if (myAns[qi]) markChosen(myAns[qi].c);
    const tick = () => {
      const el = performance.now() - qStart[qi], left = Math.max(0, sec * 1000 - el);
      const b = $("#lqbar"); if (!b) return;
      b.style.transform = `scaleX(${left / (sec * 1000)})`;
      $("#lqsec").textContent = Math.ceil(left / 1000);
      $("#lqpts").textContent = myAns[qi] ? (myAns[qi].p ? "+" + myAns[qi].p : "0") : points(true, el, sec);
      if (left <= 0 && !myAns[qi]) { lockOpts(); $("#lqstate").textContent = "" + t("live_timeup"); }
    };
    tick(); T.tick = setInterval(tick, 100);
    if (host) T.hostQ = setTimeout(() => endQ(qi), sec * 1000 + 800);
    onAns();
  }
  const app = () => document.getElementById("app");
  function lockOpts() { app().querySelectorAll(".lq-o").forEach(b => b.disabled = true); }
  function markChosen(i) {
    lockOpts();
    app().querySelectorAll(".lq-o").forEach(b => b.classList.toggle("chosen", +b.dataset.i === i));
    app().querySelector(".lq-opts")?.classList.add("answered");
  }
  async function answer(i) {
    const qi = R.qi, q = R.qs[qi], sec = R.cfg.sec;
    if (R.st !== "q" || myAns[qi]) return;
    const el = performance.now() - qStart[qi];
    if (el > sec * 1000) return;
    const ok = i === q.a, p = points(ok, el, sec);
    myAns[qi] = { c: i, p };
    markChosen(i);
    $("#lqstate").textContent = "✓ " + t("live_got");
    try {
      await setDoc(doc(db, "rooms", rid, "ans", `${R.round}_${uid}`),
        { u: uid, r: R.round, n: me.username, s: increment(p), a: { [qi]: { c: i, ms: Math.round(el), p } } }, { merge: true });
    } catch (e) { console.error(e); $("#lqstate").textContent = t("error") + ": " + e.message; }
  }
  function onAns() {
    if (!R) return;
    if (R.st === "q") {
      const ps = pids(), done = ps.filter(p => ANS[p] && ANS[p].a && ANS[p].a[R.qi] != null).length;
      const st = $("#lqstate");
      if (st) st.textContent = (myAns[R.qi] ? "✓ " + t("live_got") + " · " : "") + t("live_answered", done, ps.length);
      if (isHost() && done >= ps.length && ps.length) { clear("hostQ"); T.hostQ = setTimeout(() => endQ(R.qi), 600); }
    } else if (R.st === "rev" || R.st === "end") {
      const el = $("#scoreb"); if (el) el.innerHTML = boardHTML(R.st === "end");
    }
  }
  async function endQ(qi) {
    if (!isHost() || R.st !== "q" || R.qi !== qi) return;
    try { await updateDoc(rref, { st: "rev" }); } catch (e) { console.warn(e); }
  }
  async function nextQ() {
    if (!isHost() || R.st !== "rev") return;
    const last = R.qi + 1 >= R.qs.length;
    try { await updateDoc(rref, last ? { st: "end" } : { st: "q", qi: R.qi + 1 }); } catch (e) { console.warn(e); }
  }

  // ---- Javob ko'rsatish ----
  function boardHTML(final) {
    const rk = ranking(), qi = R.qi;
    const list = final ? rk : rk.slice(0, 5);
    const meI = rk.findIndex(x => x.uid === uid);
    const row = (x, i) => { const d = x.a[qi] ? x.a[qi].p : null;
      return `<div class="sb-row ${x.uid === uid ? "me" : ""}"><span class="sb-r">${i < 3 ? `<span class="medal m${i + 1}">${i + 1}</span>` : i + 1}</span><b class="sb-n">${esc(x.n)}</b>
        ${!final && d != null ? `<span class="sb-d ${d ? "up" : ""}">${d ? "+" + d : "0"}</span>` : ""}<span class="sb-s">${x.s.toLocaleString()}</span></div>`; };
    return list.map(row).join("") + (!final && meI >= 5 ? `<div class="sb-gap">⋯</div>` + row(rk[meI], meI) : "");
  }
  function renderRev() {
    const qi = R.qi, q = R.qs[qi], v = qView(q), host = isHost();
    const mine = myAns[qi] || (ANS[uid] && ANS[uid].a && ANS[uid].a[qi]);
    const ok = mine && mine.c === q.a;
    C.page(`
    <div class="lq-top"><span class="lq-n">${t("live_q_of", qi + 1, R.qs.length)}</span></div>
    <div class="rev-banner ${ok ? "ok" : "bad"}">${mine ? (ok ? `✓ ${t("live_right")} <b>+${mine.p}</b>` : `✗ ${t("live_wrong")}`) : `${t("live_noans")}`}</div>
    <section class="card lq-card sm"><div class="lq-lbl muted">${esc(v.lbl)}</div>${v.p}</section>
    <div class="lq-opts rev">${v.o.map((o, i) => `<div class="lq-o c${i} ${i === q.a ? "right" : "dim"} ${mine && mine.c === i ? "chosen" : ""}"><span class="lq-sh">${SHAPES[i]}</span><span class="lq-t">${o}</span>${i === q.a ? `<span class="lq-mark">✓</span>` : ""}</div>`).join("")}</div>
    <section class="card"><h2>${t("live_board")}</h2><div class="scoreb" id="scoreb">${boardHTML(false)}</div></section>
    ${host ? `<div class="host-bar"><span class="muted small" id="nxt"></span><button class="btn primary" id="nextb">${t(qi + 1 >= R.qs.length ? "live_results" : "next")}</button></div>` : `<p class="muted center small">${t("live_next_soon")}</p>`}`, "live");
    if (host) {
      $("#nextb").onclick = nextQ;
      const until = Date.now() + REVEAL_MS;
      T.hostRev = setInterval(() => {
        const l = Math.ceil((until - Date.now()) / 1000), n = $("#nxt");
        if (n) n.textContent = t("live_auto", Math.max(l, 0));
        if (l <= 0) { clear("hostRev"); nextQ(); }
      }, 250);
    }
  }

  // ---- Yakun ----
  function renderEnd() {
    const rk = ranking(), host = isHost(), meI = rk.findIndex(x => x.uid === uid);
    const pod = [rk[1], rk[0], rk[2]];
    C.page(`
    <section class="podium-wrap">
      <h1 class="center">${t("live_over")}</h1>
      <div class="podium">${pod.map((x, j) => x ? `<div class="pod p${[2, 1, 3][j]}">${avaHTML({ uid: x.uid, username: x.n, photoV: x.pv }, "lg")}<b>${esc(x.n)}</b><span>${x.s.toLocaleString()}</span><div class="pod-bar">${[2, 1, 3][j]}</div></div>` : `<div class="pod empty"></div>`).join("")}</div>
      ${meI >= 0 ? `<p class="center big-p">${t("live_your_place", meI + 1, rk.length, (rk[meI].s || 0).toLocaleString())}</p>` : ""}
    </section>
    <section class="card"><h2>${t("live_final")}</h2><div class="scoreb" id="scoreb">${boardHTML(true)}</div></section>
    <div class="host-bar center">${host ? `<button class="btn primary" id="againb">${t("live_again_game")}</button>` : `<span class="muted small">${t("live_host_again")}</span>`}
      <a class="btn ghost" href="#/">${t("to_home")}</a></div>`, "live");
    const ag = $("#againb"); if (ag) ag.onclick = () => updateDoc(rref, { st: "lobby", qs: [], qi: -1 }).catch(e => alert(e.message));
    T.save = setTimeout(saveStats, 1500);
  }
  async function saveStats() {
    const key = `live_${rid}_${R.round}`;
    try { if (sessionStorage.getItem(key)) return; sessionStorage.setItem(key, 1); } catch (e) {}
    const rk = ranking(), meI = rk.findIndex(x => x.uid === uid); if (meI < 0) return;
    const win = meI === 0 && rk.length >= 2 && rk[0].s > 0 ? 1 : 0, p = rk[meI].s || 0;
    try {
      await updateDoc(doc(db, "users", uid), { "live.g": increment(1), "live.w": increment(win), "live.p": increment(p) });
      const L = me.live || (me.live = { g: 0, w: 0, p: 0 }); L.g = (L.g || 0) + 1; L.w = (L.w || 0) + win; L.p = (L.p || 0) + p;
    } catch (e) { console.warn("live stats", e); }
  }

  function onKey(e) {
    if (!R || R.st !== "q" || e.target.matches("input,textarea")) return;
    const n = +e.key; if (n >= 1 && n <= 4) answer(n - 1);
  }
  document.addEventListener("keydown", onKey);
}

// ---------------- Tarjimalar ----------------
addT({
  uz: {
    live_sub: "Do'stlaringiz bilan bir xil savollarga javob bering. Tez va to'g'ri topgan ko'proq ball oladi.",
    live_new: "Yangi xona ochish", live_h1: "Xona oching", live_h1d: "Test turi, mavzular, savollar soni va har savolga vaqtni o'zingiz tanlaysiz.",
    live_h2: "Do'stlarni chaqiring", live_h2d: "Onlayn foydalanuvchilar ro'yxatidan ＋ tugmasi bilan taklif yuboring — ular qo'shiladi yoki rad etadi.",
    live_h3: "Bellashing!", live_h3d: "Darhol to'g'ri topilsa — 1000 ball, vaqt o'tgan sari kamayadi (oxirida 500). Xato — 0.",
    live_lobby: "Kutish xonasi", live_room_of: "{0} ning xonasi", live_start: "Boshlash", live_close: "Xonani yopish", live_leave: "Chiqish",
    live_players: "O'yinchilar", live_online: "Onlayn foydalanuvchilar", live_online_d: "＋ tugmasini bosing — taklif o'sha zahoti boradi.",
    live_settings: "O'yin sozlamalari", live_kind: "Test turi", live_sec: "Har savolga vaqt",
    live_k_mix: "Aralash", live_k_kanji: "Kanji", live_k_vocab: "Lug'at", live_k_sent: "Gaplar", live_k_gram: "Grammatika",
    live_n_q: "{0} savol", live_sec_q: "{0} soniya", live_pts_hint: "Ball: to'g'ri javob darhol — 1000, vaqt oxirida — 500; xato — 0.",
    live_wait_host: "Host o'yinni boshlashini kuting…", live_need2: "Boshlash uchun kamida 2 o'yinchi kerak — do'stlaringizni chaqiring.",
    live_ready: "{0} o'yinchi tayyor — boshlashingiz mumkin!", live_pending: "javob kutilmoqda", live_declined: "rad etdi", live_expired: "kech qoldi",
    live_invite: "Chaqirish", live_again: "Qayta chaqirish", live_no_online: "Hozir boshqa onlayn foydalanuvchi yo'q.", you: "siz",
    live_q_of: "Savol {0} / {1}", live_pts_now: "Hozir to'g'ri topsangiz shuncha ball olasiz", live_skip: "Keyingisi", live_timeup: "Vaqt tugadi",
    live_got: "Javobingiz qabul qilindi", live_answered: "{0}/{1} javob berdi", live_right: "To'g'ri!", live_wrong: "Xato", live_noans: "Javob berilmadi",
    live_board: "Natijalar", live_results: "Yakuniy natija", live_next_soon: "Keyingi savol tez orada…", live_auto: "{0} soniyadan keyin avtomatik",
    live_over: "O'yin tugadi!", live_your_place: "Siz {0}-o'rin ({1} kishidan) — {2} ball", live_final: "Yakuniy jadval",
    live_again_game: "Yana o'ynash", live_host_again: "Host yana o'ynashni bossa, shu xonada davom etasiz.", live_pts: "ball",
    live_closed: "Xona yopildi.", live_gone: "Xona topilmadi.", live_not_inv: "Bu xonaga taklif qilinmagansiz.", live_started: "Bu o'yin allaqachon boshlangan.",
    lq_vj2u: "Bu so'zning ma'nosi?", lq_vu2j: "Yaponchasi qaysi?", lq_sj2u: "Bu gapning tarjimasi?", lq_su2j: "Yaponchasi qaysi?",
    live_join_code: "Kod bilan kirish", live_join_code_d: "Do'stingiz ochgan xonaning 6 raqamli kodini kiriting.", live_join: "Kirish",
    live_code_bad: "Kod 6 ta raqamdan iborat bo'lishi kerak.", live_code_none: "Bunday kodli xona topilmadi yoki yopilgan.",
    live_code: "Xona kodi", live_code_d: "Bu kod bilan istalgan o'yinchi xonaga kira oladi.", rc_copy_code: "Nusxalash", rc_copied: "Nusxalandi", live_kick: "Xonadan chiqarish",
    chat: "Xona chati", chat_ph: "Xabar yozing…", chat_empty: "Hali xabar yo'q — birinchi bo'lib yozing!", close: "Yopish",
  },
  en: {
    live_sub: "Answer the same questions as your friends. Fast, correct answers score more.",
    live_new: "Open a new room", live_h1: "Open a room", live_h1d: "You choose the test type, lessons, number of questions and time per question.",
    live_h2: "Invite friends", live_h2d: "Send invites with ＋ from the list of online users — they join or decline.",
    live_h3: "Compete!", live_h3d: "Instant correct answer — 1000 points, falling as time passes (500 at the end). Wrong — 0.",
    live_lobby: "Lobby", live_room_of: "{0}'s room", live_start: "Start", live_close: "Close room", live_leave: "Leave",
    live_players: "Players", live_online: "Online users", live_online_d: "Press ＋ — the invite arrives instantly.",
    live_settings: "Game settings", live_kind: "Test type", live_sec: "Time per question",
    live_k_mix: "Mixed", live_k_kanji: "Kanji", live_k_vocab: "Vocabulary", live_k_sent: "Sentences", live_k_gram: "Grammar",
    live_n_q: "{0} questions", live_sec_q: "{0} s", live_pts_hint: "Points: instant correct answer — 1000, at the last second — 500; wrong — 0.",
    live_wait_host: "Waiting for the host to start…", live_need2: "You need at least 2 players — invite your friends.",
    live_ready: "{0} players ready — you can start!", live_pending: "waiting for reply", live_declined: "declined", live_expired: "too late",
    live_invite: "Invite", live_again: "Invite again", live_no_online: "No other users online right now.", you: "you",
    live_q_of: "Question {0} / {1}", live_pts_now: "Points you get if you answer correctly now", live_skip: "Skip", live_timeup: "Time's up",
    live_got: "Answer received", live_answered: "{0}/{1} answered", live_right: "Correct!", live_wrong: "Wrong", live_noans: "No answer",
    live_board: "Scores", live_results: "Final results", live_next_soon: "Next question coming up…", live_auto: "auto in {0} s",
    live_over: "Game over!", live_your_place: "You're #{0} of {1} — {2} points", live_final: "Final table",
    live_again_game: "Play again", live_host_again: "If the host presses Play again, you'll continue in this room.", live_pts: "points",
    live_closed: "The room was closed.", live_gone: "Room not found.", live_not_inv: "You weren't invited to this room.", live_started: "This game has already started.",
    lq_vj2u: "What does this word mean?", lq_vu2j: "Which is the Japanese?", lq_sj2u: "Translate this sentence", lq_su2j: "Which is the Japanese?",
    live_join_code: "Join with a code", live_join_code_d: "Enter the 6-digit code of a room your friend opened.", live_join: "Join",
    live_code_bad: "The code must be 6 digits.", live_code_none: "No open room with this code.",
    live_code: "Room code", live_code_d: "Anyone with this code can join the room.", rc_copy_code: "Copy", rc_copied: "Copied", live_kick: "Remove from room",
    chat: "Room chat", chat_ph: "Write a message…", chat_empty: "No messages yet — be the first!", close: "Close",
  },
  ru: {
    live_sub: "Отвечайте на те же вопросы, что и друзья. Кто верно и быстрее, тот получает больше очков.",
    live_new: "Открыть комнату", live_h1: "Откройте комнату", live_h1d: "Вы выбираете тип теста, уроки, число вопросов и время на вопрос.",
    live_h2: "Позовите друзей", live_h2d: "Отправьте приглашение кнопкой ＋ из списка пользователей в сети — они примут или откажутся.",
    live_h3: "Соревнуйтесь!", live_h3d: "Мгновенный верный ответ — 1000 очков, со временем меньше (в конце 500). Ошибка — 0.",
    live_lobby: "Комната ожидания", live_room_of: "Комната {0}", live_start: "Начать", live_close: "Закрыть комнату", live_leave: "Выйти",
    live_players: "Игроки", live_online: "Пользователи в сети", live_online_d: "Нажмите ＋ — приглашение придёт сразу.",
    live_settings: "Настройки игры", live_kind: "Тип теста", live_sec: "Время на вопрос",
    live_k_mix: "Смешанный", live_k_kanji: "Кандзи", live_k_vocab: "Слова", live_k_sent: "Предложения", live_k_gram: "Грамматика",
    live_n_q: "{0} вопросов", live_sec_q: "{0} с", live_pts_hint: "Очки: мгновенный верный ответ — 1000, в последнюю секунду — 500; ошибка — 0.",
    live_wait_host: "Ждём, когда хост начнёт…", live_need2: "Нужно минимум 2 игрока — позовите друзей.",
    live_ready: "Игроков: {0} — можно начинать!", live_pending: "ждём ответа", live_declined: "отказался", live_expired: "опоздал",
    live_invite: "Позвать", live_again: "Позвать снова", live_no_online: "Сейчас других пользователей в сети нет.", you: "вы",
    live_q_of: "Вопрос {0} / {1}", live_pts_now: "Столько очков получите, если ответите верно сейчас", live_skip: "Дальше", live_timeup: "Время вышло",
    live_got: "Ответ принят", live_answered: "Ответили: {0}/{1}", live_right: "Верно!", live_wrong: "Неверно", live_noans: "Нет ответа",
    live_board: "Счёт", live_results: "Итоги", live_next_soon: "Следующий вопрос скоро…", live_auto: "авто через {0} с",
    live_over: "Игра окончена!", live_your_place: "Вы на {0}-м месте из {1} — {2} очков", live_final: "Итоговая таблица",
    live_again_game: "Играть ещё", live_host_again: "Если хост нажмёт «Играть ещё», вы продолжите в этой комнате.", live_pts: "очков",
    live_closed: "Комната закрыта.", live_gone: "Комната не найдена.", live_not_inv: "Вас не приглашали в эту комнату.", live_started: "Эта игра уже началась.",
    lq_vj2u: "Что значит это слово?", lq_vu2j: "Как это по-японски?", lq_sj2u: "Переведите предложение", lq_su2j: "Как это по-японски?",
    live_join_code: "Войти по коду", live_join_code_d: "Введите 6-значный код комнаты, которую открыл друг.", live_join: "Войти",
    live_code_bad: "Код должен состоять из 6 цифр.", live_code_none: "Открытой комнаты с таким кодом нет.",
    live_code: "Код комнаты", live_code_d: "По этому коду в комнату может войти любой игрок.", rc_copy_code: "Копировать", rc_copied: "Скопировано", live_kick: "Убрать из комнаты",
    chat: "Чат комнаты", chat_ph: "Напишите сообщение…", chat_empty: "Сообщений пока нет — напишите первым!", close: "Закрыть",
  },
});
