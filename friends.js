// Do'stlar: qidirish, so'rov yuborish/qabul qilish, shaxsiy chat (DM). Admin istalgan foydalanuvchi bilan chat ochadi.
// Chatlarda "admin" belgisi faqat asosiy admin — kenjayev — yonida ko'rinadi.
import { ic } from "./icons.js?v=d0b6658f";
import {
  doc, getDoc, getDocs, setDoc, updateDoc, deleteDoc, collection, query, where, onSnapshot, orderBy, limit, limitToLast,
  addDoc, writeBatch,
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";
import { t, addT } from "./i18n.js?v=42455904";
import { art } from "./art.js?v=b8cff6bc";
import { botPing } from "./tgbot.js?v=2d92b648";
import { avaHTML, dotHTML, isOnline, statusText, agoText } from "./social.js?v=f59bff14";

let C;
export function initFriends(ctx) { C = ctx; }

const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export const MAIN_ADMIN = "kenjayev";
export const isMainAdmin = u => !!u && (u.username_lc || String(u.username || "").toLowerCase()) === MAIN_ADMIN;
const adminTag = u => isMainAdmin(u) ? ` <span class="tag adm">admin</span>` : "";
export const pairId = (a, b) => a < b ? `${a}_${b}` : `${b}_${a}`;
const other = (m, me) => m.find(x => x !== me);
const hm = ts => { const d = new Date(ts), p = n => String(n).padStart(2, "0"); return `${p(d.getHours())}:${p(d.getMinutes())}`; };
const dayKey = ts => new Date(ts).toDateString();
function toast(m) {
  const d = document.createElement("div"); d.className = "toast"; d.textContent = m;
  document.body.append(d); setTimeout(() => d.remove(), 3500);
}

addT({
  uz: { nav_friends: "Do'stlar", fr_search: "Foydalanuvchini qidirish", fr_search_ph: "Login yozing…", fr_none_found: "Hech kim topilmadi",
    fr_add: "Do'st qo'shish", fr_sent: "So'rov yuborildi", fr_cancel: "Bekor qilish", fr_accept: "Qabul qilish", fr_decline: "Rad etish",
    fr_friends: "Do'stlarim", fr_in: "Kelgan so'rovlar", fr_out: "Yuborilgan so'rovlar", fr_empty: "Hali do'stlaringiz yo'q — yuqoridan qidirib qo'shing!",
    fr_is_friend: "Do'stingiz", fr_remove: "Do'stlikdan chiqarish", fr_remove_q: "{0} ni do'stlar ro'yxatidan chiqarasizmi?",
    fr_write: "Yozish", fr_chats: "Suhbatlar", fr_no_chats: "Hali suhbatlar yo'q", ch_ph: "Xabar yozing…", ch_send: "Yuborish",
    ch_empty: "Suhbatni boshlang — birinchi xabarni yozing", ch_need_friend: "Yozish uchun avval do'st bo'lishingiz kerak.",
    ch_you: "Siz: ", fr_req_new: "{0} sizga do'stlik so'rovini yubordi", ch_admin_note: "Bu suhbatni admin ochdi",
    fr_all_users: "Barcha foydalanuvchilar", fr_more: "Yana", us_hint: "Login boshini yozing — masalan: ali", fs_sub: "Do'stlarni toping, so'rov yuboring va suhbatlashing" },
  en: { nav_friends: "Friends", fr_search: "Find a user", fr_search_ph: "Type a username…", fr_none_found: "Nobody found",
    fr_add: "Add friend", fr_sent: "Request sent", fr_cancel: "Cancel", fr_accept: "Accept", fr_decline: "Decline",
    fr_friends: "My friends", fr_in: "Incoming requests", fr_out: "Sent requests", fr_empty: "No friends yet — search above and add some!",
    fr_is_friend: "Friend", fr_remove: "Remove friend", fr_remove_q: "Remove {0} from your friends?",
    fr_write: "Message", fr_chats: "Chats", fr_no_chats: "No chats yet", ch_ph: "Write a message…", ch_send: "Send",
    ch_empty: "Start the conversation — say hi", ch_need_friend: "You need to be friends to send messages.",
    ch_you: "You: ", fr_req_new: "{0} sent you a friend request", ch_admin_note: "This chat was opened by the admin",
    fr_all_users: "All users", fr_more: "More", us_hint: "Type the start of a username — e.g. ali", fs_sub: "Find friends, send requests and chat" },
  ru: { nav_friends: "Друзья", fr_search: "Найти пользователя", fr_search_ph: "Введите логин…", fr_none_found: "Никого не найдено",
    fr_add: "Добавить в друзья", fr_sent: "Запрос отправлен", fr_cancel: "Отменить", fr_accept: "Принять", fr_decline: "Отклонить",
    fr_friends: "Мои друзья", fr_in: "Входящие запросы", fr_out: "Отправленные запросы", fr_empty: "Друзей пока нет — найдите и добавьте выше!",
    fr_is_friend: "Друг", fr_remove: "Удалить из друзей", fr_remove_q: "Удалить {0} из друзей?",
    fr_write: "Написать", fr_chats: "Чаты", fr_no_chats: "Чатов пока нет", ch_ph: "Напишите сообщение…", ch_send: "Отправить",
    ch_empty: "Начните разговор — напишите первым", ch_need_friend: "Чтобы писать, нужно быть друзьями.",
    ch_you: "Вы: ", fr_req_new: "{0} отправил(а) вам запрос в друзья", ch_admin_note: "Этот чат открыл администратор",
    fr_all_users: "Все пользователи", fr_more: "Ещё", us_hint: "Введите начало логина — например: ali", fs_sub: "Находите друзей, отправляйте запросы и общайтесь" },
});

// ---------------- Kuzatuv: do'stlik va chatlar (sarlavhadagi belgi uchun) ----------------
const F = { fr: [], chats: [], unsub: [] };
const uCache = {};
async function userOf(uid) {
  if (uCache[uid]) return uCache[uid];
  try { const s = await getDoc(doc(C.db, "users", uid)); uCache[uid] = s.exists() ? { uid, ...s.data() } : { uid, username: "?" }; }
  catch (e) { uCache[uid] = { uid, username: "?" }; }
  return uCache[uid];
}
export function startFriends() {
  stopFriends();
  const me = C.S.user.uid;
  F.unsub.push(onSnapshot(query(collection(C.db, "friends"), where("m", "array-contains", me)), s => {
    F.fr = s.docs.map(d => ({ id: d.id, ...d.data() })); badge(); if (location.hash.startsWith("#/friends")) renderFriendsLists();
  }, e => console.warn("friends", e)));
  F.unsub.push(onSnapshot(query(collection(C.db, "chats"), where("m", "array-contains", me)), s => {
    F.chats = s.docs.map(d => ({ id: d.id, ...d.data() })); badge(); if (location.hash.startsWith("#/friends")) renderChatList();
  }, e => console.warn("chats", e)));
}
export function stopFriends() { F.unsub.forEach(u => u()); F.unsub = []; F.fr = []; F.chats = []; badge(); }
const unreadChat = c => { const me = C.S.user && C.S.user.uid; return !!me && c.lastBy && c.lastBy !== me && (c.lastAt || 0) > ((c.seen || {})[me] || 0); };
export function badge() {
  const b = document.getElementById("fr-btn"); if (!b) return;
  const me = C.S.user && C.S.user.uid;
  const n = !me ? 0 : F.fr.filter(f => f.st === "p" && f.to === me).length + F.chats.filter(unreadChat).length;
  b.hidden = !C.S.profile;
  b.innerHTML = `${ic("chat")}<span class="lbl">${esc(t("nav_friends"))}</span>${n ? `<i class="nb">${n > 9 ? "9+" : n}</i>` : ""}`;
  b.title = t("nav_friends");
  const tb = document.querySelector('#tabbar [data-k="friends"]'); if (tb) { if (n) tb.dataset.n = n > 9 ? "9+" : n; else delete tb.dataset.n; }
}
export function friendState(uid) {
  const me = C.S.user.uid, f = F.fr.find(x => x.id === pairId(me, uid));
  if (!f) return "none";
  if (f.st === "a") return "friend";
  return f.from === me ? "out" : "in";
}

// ---------------- Amallar ----------------
export async function addFriend(uid) {
  const me = C.S.user.uid;
  await setDoc(doc(C.db, "friends", pairId(me, uid)), { m: [me, uid], from: me, to: uid, st: "p", at: Date.now() });
  botPing();
}
export async function acceptFriend(uid) { await updateDoc(doc(C.db, "friends", pairId(C.S.user.uid, uid)), { st: "a" }); }
export async function removeFriend(uid) { await deleteDoc(doc(C.db, "friends", pairId(C.S.user.uid, uid))); }
// Chat ochish: do'st bo'lsa yoki admin bo'lsa yangi chat yaratiladi
export async function openChat(uid) {
  const me = C.S.user.uid, id = pairId(me, uid), ref = doc(C.db, "chats", id);
  let s = null;
  try { s = await getDoc(ref); } catch (e) { s = null; }
  if (!s || !s.exists()) {
    await setDoc(ref, { m: [me, uid].sort(), by: me, at: Date.now(), last: "", lastAt: 0, lastBy: "", seen: {},
      ...(C.S.profile.isAdmin ? { adm: true } : {}) });
  }
  C.go("#/chat/" + id);
}

// ---------------- Sahifa: Do'stlar ----------------
export async function viewFriends() {
  const me = C.S.profile;
  C.page(`
  <section class="card fr-search">
    <div class="fs-head">${art("friends", "fs-art", true)}
      <div><h1>${t("nav_friends")}</h1><p class="muted">${t("fs_sub")}</p></div></div>
    <div class="sbar">
      <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
      <input id="fr-q" type="search" autocomplete="off" placeholder="${esc(t("fr_search_ph"))}" maxlength="20" aria-label="${esc(t("fr_search"))}">
    </div>
    <div id="fr-res" class="fr-list"><p class="muted small fs-hint">${t("us_hint")}</p></div>
  </section>
  <div class="fr-grid">
    <section class="card"><h2>${t("fr_chats")}</h2><div id="ch-list" class="fr-list"></div></section>
    <section class="card"><div id="fr-lists"></div></section>
  </div>
  ${me.isAdmin ? `<section class="card"><h2>${t("fr_all_users")}</h2><div id="fr-all" class="fr-list"></div></section>` : ""}`, "friends");
  renderFriendsLists(); renderChatList();
  let tm = null;
  $("#fr-q").addEventListener("input", e => { clearTimeout(tm); tm = setTimeout(() => search(e.target.value), 250); });
  if (me.isAdmin) adminAll();
}
function rowHTML(u, acts) {
  return `<div class="fr-row" data-uid="${u.uid}">
    <a class="fr-who" href="#/u/${u.uid}">${avaHTML(u, "sm")}<span><b>${C.nameHTML(u)}${adminTag(u)}</b><small class="muted">${dotHTML(u)} ${esc(statusText(u))}</small></span></a>
    <div class="fr-acts">${acts}</div></div>`;
}
function actsFor(uid) {
  const st = friendState(uid), meAdmin = C.S.profile.isAdmin;
  const write = `<button class="btn sm primary" data-act="chat">${t("fr_write")}</button>`;
  if (st === "friend") return write;
  if (st === "in") return `<button class="btn sm primary" data-act="acc">${t("fr_accept")}</button><button class="btn sm ghost" data-act="rm">${t("fr_decline")}</button>`;
  if (st === "out") return `<span class="muted small">${t("fr_sent")}</span><button class="btn sm ghost" data-act="rm">${t("fr_cancel")}</button>${meAdmin ? write : ""}`;
  return `<button class="btn sm" data-act="add">${t("fr_add")}</button>${meAdmin ? write : ""}`;
}
function wire(root) {
  root.querySelectorAll("[data-act]").forEach(b => b.onclick = async e => {
    e.preventDefault();
    const uid = b.closest("[data-uid]").dataset.uid, act = b.dataset.act;
    b.disabled = true;
    try {
      if (act === "add") await addFriend(uid);
      else if (act === "acc") await acceptFriend(uid);
      else if (act === "rm") await removeFriend(uid);
      else if (act === "chat") return await openChat(uid);
      const row = b.closest(".fr-row");
      if (row && row.closest("#fr-res,#fr-all,#us-res")) row.querySelector(".fr-acts").innerHTML = actsFor(uid), wire(row);
    } catch (err) { b.disabled = false; toast(t("error") + ": " + err.message); }
  });
}
// Sarlavhadagi qidiruv: istalgan sahifadan foydalanuvchini topish
export function initSearch() {
  const btn = document.getElementById("us-btn"), pop = document.getElementById("us-pop");
  if (!btn || btn.dataset.ok) return; btn.dataset.ok = 1;
  const close = () => { pop.hidden = true; };
  btn.onclick = e => {
    e.stopPropagation();
    if (!pop.hidden) return close();
    pop.innerHTML = `<div class="sbar sm"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
      <input id="us-q" type="search" autocomplete="off" maxlength="20" placeholder="${esc(t("fr_search_ph"))}"></div>
      <div id="us-res" class="fr-list"><p class="muted small">${esc(t("us_hint"))}</p></div>`;
    pop.hidden = false;
    const inp = $("#us-q"); inp.focus();
    let tm = null;
    inp.addEventListener("input", () => { clearTimeout(tm); tm = setTimeout(() => search(inp.value, "#us-res"), 250); });
  };
  document.addEventListener("click", e => { if (!pop.hidden && !pop.contains(e.target) && e.target !== btn) close(); });
  addEventListener("hashchange", close);
  addEventListener("keydown", e => { if (e.key === "Escape") close(); });
}
export function searchBtn() {
  const b = document.getElementById("us-btn"); if (!b) return;
  b.hidden = !C.S.profile; b.title = t("fr_search");
}
async function search(q, sel = "#fr-res") {
  const box = $(sel); if (!box) return;
  q = q.trim().toLowerCase();
  if (q.length < 1) { box.innerHTML = `<p class="muted small fs-hint">${esc(t("us_hint"))}</p>`; return; }
  const s = await getDocs(query(collection(C.db, "users"), where("username_lc", ">=", q), where("username_lc", "<", q + ""), limit(12)));
  const list = s.docs.map(d => ({ uid: d.id, ...d.data() })).filter(u => u.uid !== C.S.user.uid && !u.moved && !u.disabled);
  list.forEach(u => uCache[u.uid] = u);
  box.innerHTML = list.length ? list.map(u => rowHTML(u, actsFor(u.uid))).join("") : `<p class="muted small fs-hint">${t("fr_none_found")}</p>`;
  wire(box); C.hydrate && C.hydrate(box);
}
async function adminAll() {
  const box = $("#fr-all"); if (!box) return;
  const s = await getDocs(query(collection(C.db, "users"), orderBy("lastSeen", "desc"), limit(60)));
  const list = s.docs.map(d => ({ uid: d.id, ...d.data() })).filter(u => u.uid !== C.S.user.uid && !u.moved);
  list.forEach(u => uCache[u.uid] = u);
  box.innerHTML = list.map(u => rowHTML(u, actsFor(u.uid))).join("");
  wire(box); C.hydrate && C.hydrate(box);
}
async function renderFriendsLists() {
  const box = $("#fr-lists"); if (!box) return;
  const me = C.S.user.uid;
  const ids = F.fr.map(f => other(f.m, me));
  const users = Object.fromEntries(await Promise.all(ids.map(async id => [id, await userOf(id)])));
  if (!$("#fr-lists")) return;
  const grp = (title, arr) => arr.length ? `<h2>${title} <small class="muted">${arr.length}</small></h2>` +
    arr.map(f => { const u = users[other(f.m, me)]; return rowHTML(u, actsFor(u.uid)); }).join("") : "";
  const inc = F.fr.filter(f => f.st === "p" && f.to === me), out = F.fr.filter(f => f.st === "p" && f.from === me),
    fr = F.fr.filter(f => f.st === "a").sort((a, b) => (isOnline(users[other(b.m, me)]) - isOnline(users[other(a.m, me)])));
  box.innerHTML = grp("" + t("fr_in"), inc) + `<h2>${t("fr_friends")} <small class="muted">${fr.length}</small></h2>` +
    (fr.length ? fr.map(f => { const u = users[other(f.m, me)]; return rowHTML(u, actsFor(u.uid) + `<button class="btn sm ghost" data-act="rmq" title="${esc(t("fr_remove"))}">${ic("x")}</button>`); }).join("") : `<p class="muted small">${t("fr_empty")}</p>`) +
    grp("" + t("fr_out"), out);
  wire(box);
  box.querySelectorAll("[data-act=rmq]").forEach(b => b.onclick = async () => {
    const uid = b.closest("[data-uid]").dataset.uid;
    if (!confirm(t("fr_remove_q", users[uid].username))) return;
    try { await removeFriend(uid); } catch (e) { toast(e.message); }
  });
  C.hydrate && C.hydrate(box);
}
async function renderChatList() {
  const box = $("#ch-list"); if (!box) return;
  const me = C.S.user.uid;
  const list = F.chats.filter(c => c.lastAt || c.by === me).sort((a, b) => (b.lastAt || b.at || 0) - (a.lastAt || a.at || 0));
  const users = Object.fromEntries(await Promise.all(list.map(async c => [c.id, await userOf(other(c.m, me))])));
  if (!$("#ch-list")) return;
  box.innerHTML = list.length ? list.map(c => { const u = users[c.id], un = unreadChat(c);
    return `<a class="fr-row ch-row ${un ? "unread" : ""}" href="#/chat/${c.id}">
      <span class="fr-who">${avaHTML(u, "sm")}<span><b>${C.nameHTML(u)}${adminTag(u)}</b>
      <small class="muted ch-last">${c.lastBy === me ? esc(t("ch_you")) : ""}${esc(c.last || "…")}</small></span></span>
      <span class="ch-meta">${c.lastAt ? `<small class="muted">${esc(agoText(c.lastAt))}</small>` : ""}${un ? `<i class="nb">●</i>` : ""}</span></a>`; }).join("")
    : `<p class="muted small">${t("fr_no_chats")}</p>`;
  C.hydrate && C.hydrate(box);
}

// ---------------- Sahifa: Chat ----------------
export async function viewChat(id) {
  C.loading();
  const me = C.S.user.uid;
  const ref = doc(C.db, "chats", id);
  let snap;
  try { snap = await getDoc(ref); } catch (e) { return C.errorPage(t("no_access_result"), "禁"); }
  if (!snap.exists() || !snap.data().m.includes(me)) return C.errorPage(t("page_not_found"));
  const ch = snap.data(), ouid = other(ch.m, me), u = await userOf(ouid);
  C.page(`
  <section class="card chat-pg">
    <div class="chat-hd">
      <a href="#/friends" class="btn ghost sm">←</a>
      <a class="fr-who" href="#/u/${ouid}">${avaHTML(u, "sm")}<span><b>${C.nameHTML(u)}${adminTag(u)}</b><small class="muted">${dotHTML(u)} ${esc(statusText(u))}</small></span></a>
    </div>
    ${ch.adm && ch.by !== me ? `<p class="muted small center">${t("ch_admin_note")}</p>` : ""}
    <div class="chat-body" id="ch-body"><p class="muted small center">…</p></div>
    <form class="chat-in" id="ch-form" autocomplete="off">
      <input id="ch-text" maxlength="1000" placeholder="${esc(t("ch_ph"))}" required>
      <button class="btn primary" id="ch-send">${t("ch_send")}</button>
    </form>
  </section>`, "friends");
  C.hydrate && C.hydrate();
  const meU = { uid: me, ...C.S.profile };
  const body = $("#ch-body");
  const markSeen = () => updateDoc(ref, { [`seen.${me}`]: Date.now() }).catch(() => {});
  const un = onSnapshot(query(collection(ref, "msgs"), orderBy("at"), limitToLast(200)), s => {
    if (!document.body.contains(body)) return;
    const msgs = s.docs.map(d => ({ id: d.id, ...d.data() }));
    let lastDay = "";
    body.innerHTML = msgs.length ? msgs.map(m => {
      const mine = m.u === me, who = mine ? meU : u;
      const sep = dayKey(m.at) !== lastDay ? `<div class="ch-day">${new Date(m.at).toLocaleDateString()}</div>` : "";
      lastDay = dayKey(m.at);
      return `${sep}<div class="msg ${mine ? "me" : ""}">${mine ? "" : avaHTML(who, "xs")}<div class="bub">
        ${mine ? "" : `<b class="mn">${esc(who.username)}${adminTag(who)}</b>`}<span>${esc(m.t)}</span><small>${hm(m.at)}</small></div></div>`;
    }).join("") : `<p class="muted small center">${t("ch_empty")}</p>`;
    body.scrollTop = body.scrollHeight;
    C.hydrate && C.hydrate(body);
    markSeen();
  }, e => { body.innerHTML = `<p class="muted small center">${esc(e.message)}</p>`; });
  C.setCleanup(() => un());
  $("#ch-form").onsubmit = async e => {
    e.preventDefault();
    const inp = $("#ch-text"), txt = inp.value.trim(); if (!txt) return;
    inp.value = ""; inp.focus();
    const at = Date.now();
    try {
      const b = writeBatch(C.db);
      b.set(doc(collection(ref, "msgs")), { u: me, t: txt, at });
      b.update(ref, { last: txt.slice(0, 80), lastAt: at, lastBy: me, [`seen.${me}`]: at });
      await b.commit();
      botPing();
    } catch (err) { inp.value = txt; toast(String(err.code).includes("permission") ? t("ch_need_friend") : t("error") + ": " + err.message); }
  };
  $("#ch-text").focus();
}
