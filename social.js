// Profil (bio, login, parol), onlayn holat, parolni admin kodi bilan tiklash, o'yinga taklif oynasi
import {
  doc, getDoc, getDocs, setDoc, updateDoc, deleteDoc, collection, query, where, onSnapshot, writeBatch,
  serverTimestamp, Timestamp,
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";
import { createUserWithEmailAndPassword, deleteUser } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
import { t, addT } from "./i18n.js?v=19";

let C;
export function initSocial(ctx) { C = ctx; }

const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const pct = (a, b) => b ? Math.round(100 * a / b) : 0;
const USERNAME_RE = /^[A-Za-z0-9_.]{3,20}$/;
const ms = v => !v ? 0 : typeof v === "number" ? v : v.toMillis ? v.toMillis() : 0;
const fmtDt = ts => {
  if (!ts) return "—";
  const d = new Date(ms(ts)); const p = n => String(n).padStart(2, "0");
  return `${p(d.getDate())}.${p(d.getMonth() + 1)}.${d.getFullYear()} ${p(d.getHours())}:${p(d.getMinutes())}`;
};

// ---------------- Onlayn holat ----------------
export const ONLINE_MS = 200000;          // oxirgi 3 daqiqa 20 soniyada signal bergan bo'lsa — onlayn
const BEAT_MS = 75000;
export const isOnline = u => !!u && u.on !== false && !!u.lastSeen && Date.now() - u.lastSeen < ONLINE_MS;
export function agoText(ts) {
  if (!ts) return "—";
  const s = Math.max(0, (Date.now() - ts) / 1000);
  if (s < 60) return t("ago_now");
  if (s < 3600) return t("ago_m", Math.floor(s / 60));
  if (s < 86400) return t("ago_h", Math.floor(s / 3600));
  if (s < 86400 * 30) return t("ago_d", Math.floor(s / 86400));
  return fmtDt(ts);
}
export const statusText = u => isOnline(u) ? t("online") : `${t("last_active")}: ${agoText(u.lastSeen)}`;
export const dotHTML = u => `<i class="odot${isOnline(u) ? " on" : ""}" title="${esc(statusText(u))}"></i>`;

let beatTimer = null;
function beat() {
  if (!C || !C.S.user || !C.S.profile || document.visibilityState === "hidden") return;
  const now = Date.now();
  C.S.profile.lastSeen = now; C.S.profile.on = true;
  updateDoc(doc(C.db, "users", C.S.user.uid), { lastSeen: now, on: true }).catch(() => {});
}
export function startPresence() {
  if (beatTimer) return;
  beat();
  beatTimer = setInterval(beat, BEAT_MS);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") beat(); });
  addEventListener("pagehide", () => {
    if (C.S.user && C.S.profile) updateDoc(doc(C.db, "users", C.S.user.uid), { on: false }).catch(() => {});
  });
}
export async function goOffline() {
  try { if (C.S.user && C.S.profile) await updateDoc(doc(C.db, "users", C.S.user.uid), { on: false }); } catch (e) {}
}

// ---------------- O'yinga taklif (har qanday sahifada chiqadi) ----------------
let unsubInv = null, shownInv = null;
export function startInvites() {
  stopInvites();
  if (!C.S.user) return;
  const q = query(collection(C.db, "invites"), where("to", "==", C.S.user.uid), where("st", "==", "p"));
  unsubInv = onSnapshot(q, snap => {
    const list = snap.docs.map(d => ({ id: d.id, ...d.data() }))
      .filter(i => Date.now() - (i.at || 0) < 10 * 60000 && !location.hash.startsWith("#/live/" + i.room))
      .sort((a, b) => b.at - a.at);
    if (!list.length) { if (shownInv) closeInvite(); return; }
    if (!shownInv || shownInv.id !== list[0].id) showInvite(list[0]);
  }, e => console.warn("invites", e));
}
export function stopInvites() { if (unsubInv) { unsubInv(); unsubInv = null; } closeInvite(); }
function closeInvite() { document.getElementById("invm")?.remove(); shownInv = null; }
function showInvite(inv) {
  closeInvite(); shownInv = inv;
  const m = document.createElement("div");
  m.className = "modal inv-modal"; m.id = "invm";
  m.innerHTML = `<div class="modal-box inv-box">
    <div class="inv-ico">🎮</div>
    <h2>${esc(t("inv_title"))}</h2>
    <p>${t("inv_text", `<b>${esc(inv.fromName)}</b>`)}</p>
    <p class="muted small">${esc(t("live_k_" + (inv.kind || "mix")))} · ${t("live_n_q", inv.n || 10)} · ${t("live_sec_q", inv.sec || 20)}</p>
    <div class="modal-acts"><button class="btn primary" id="inv-ok">✓ ${t("inv_accept")}</button><button class="btn ghost" id="inv-no">✕ ${t("inv_decline")}</button></div>
  </div>`;
  document.body.append(m);
  const ref = doc(C.db, "invites", inv.id);
  $("#inv-no", m).onclick = async () => { closeInvite(); try { await updateDoc(ref, { st: "d" }); } catch (e) {} };
  $("#inv-ok", m).onclick = async () => {
    $("#inv-ok", m).disabled = true;
    try {
      const r = await getDoc(doc(C.db, "rooms", inv.room));
      if (!r.exists() || r.data().st !== "lobby") {
        await updateDoc(ref, { st: "x" }).catch(() => {});
        closeInvite(); alert(t("inv_expired")); return;
      }
      await updateDoc(doc(C.db, "rooms", inv.room), { [`players.${C.S.user.uid}`]: { n: C.S.profile.username } });
      await updateDoc(ref, { st: "a" });
      closeInvite();
      C.go("#/live/" + inv.room);
    } catch (e) { console.error(e); closeInvite(); alert(t("error") + ": " + e.message); }
  };
}

// ---------------- Profil ----------------
const AVA_HUE = s => [...String(s)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 7);
export const avaHTML = (u, cls = "") => `<span class="ava ${cls}" style="--ah:${AVA_HUE(u.username_lc || u.username || "?")}">${esc((u.username || "?")[0].toUpperCase())}</span>`;
const KIND_JP = [["kanji", "漢字"], ["vocab", "語彙"], ["sent", "文"], ["read", "読解"], ["listen", "聴解"], ["gram", "文法"]];

export async function viewUser(uid) {
  C.loading();
  const snap = await getDoc(doc(C.db, "users", uid));
  if (!snap.exists() || snap.data().moved) return C.errorPage(t("user_not_found"));
  const u = { uid, ...snap.data() }, self = uid === C.S.user.uid, me = C.S.profile;
  if (self) Object.assign(u, me);
  const kinds = u.kinds || {}, live = u.live || {};
  C.page(`
  <section class="card prof-head">
    ${avaHTML(u, "lg")}
    <div class="ph-main">
      <h1>${C.nameHTML(u)} ${u.isAdmin ? `<span class="tag">admin</span>` : ""}</h1>
      <p class="ph-status ${isOnline(u) ? "on" : ""}">${dotHTML(u)} ${esc(statusText(u))}</p>
      ${u.bio ? `<p class="ph-bio">${esc(u.bio)}</p>` : `<p class="ph-bio muted">${t(self ? "bio_empty_me" : "bio_empty")}</p>`}
      <p class="muted small">${t("registered")}: ${fmtDt(u.createdAt)}</p>
    </div>
    <div class="ph-acts">
      ${self ? `<a class="btn" href="#/profile">✏️ ${t("prof_edit")}</a>` : ""}
      ${!self ? `<button class="btn primary" id="ph-inv">🎮 ${t("prof_invite")}</button>` : ""}
      ${!self && me.isAdmin ? `<a class="btn ghost sm" href="#/admin/user/${uid}">⚙️ ${t("details")}</a>` : ""}
    </div>
  </section>
  <div class="kpis row">
    <div class="kpi"><b>${u.attempts || 0}</b><span>${t("tests_done")}</span></div>
    <div class="kpi"><b>${u.mastered || 0}<small>/112</small></b><span>${t("mastered_kanji")}</span></div>
    <div class="kpi"><b>${pct(u.correct, u.total)}<small>%</small></b><span>${t("accuracy")}</span></div>
    <div class="kpi"><b>${live.w || 0}<small>/${live.g || 0}</small></b><span>${t("prof_live_w")}</span></div>
  </div>
  <section class="card"><h2>${t("prof_by_sec")}</h2>
    <div class="prof-kinds">${KIND_JP.map(([k, jp]) => { const x = kinds[k] || { n: 0, q: 0, c: 0 };
      return `<div class="pk"><b class="jp">${jp}</b><span>${esc(t("nav_" + k))}</span><em>${t("prof_tests_n", x.n || 0)}</em><small class="muted">${x.q ? pct(x.c, x.q) + "%" : "—"}</small></div>`; }).join("")}
      <div class="pk"><b class="jp">対戦</b><span>${esc(t("nav_live"))}</span><em>${t("prof_games_n", live.g || 0)}</em><small class="muted">${(live.p || 0).toLocaleString()} ${t("live_pts")}</small></div>
    </div>
  </section>`, self ? "profile" : "user");
  const ib = $("#ph-inv");
  if (ib) ib.onclick = async () => { ib.disabled = true; try { await C.createRoom(u); } catch (e) { ib.disabled = false; alert(t("error") + ": " + e.message); } };
}

export async function viewMyProfile() {
  const me = C.S.profile, uid = C.S.user.uid;
  const next = ms(me.unameAt) ? ms(me.unameAt) + 864e5 : 0;
  const canRename = Date.now() >= next;
  C.page(`
  <h1>${t("prof_my")}</h1>
  <section class="card prof-head sm">
    ${avaHTML(me, "lg")}
    <div class="ph-main"><h2>${C.nameHTML({ uid, ...me })}</h2><p class="ph-status on">${dotHTML(me)} ${esc(statusText(me))}</p></div>
    <div class="ph-acts"><a class="btn ghost" href="#/u/${uid}">👁 ${t("prof_public")}</a></div>
  </section>
  <form class="card" id="biof"><h2>📝 ${t("bio")}</h2>
    <p class="muted small">${t("bio_hint")}</p>
    <textarea name="bio" maxlength="200" rows="3" placeholder="${esc(t("bio_ph"))}">${esc(me.bio || "")}</textarea>
    <div class="row-end"><small class="muted" id="biocnt">${(me.bio || "").length}/200</small><button class="btn primary">${t("save")}</button></div>
  </form>
  <form class="card" id="unf"><h2>🪪 ${t("uname_change")}</h2>
    <p class="muted small">${t("uname_hint")}</p><div id="unerr"></div>
    <label>${t("uname_new")}<input name="un" value="${esc(me.username)}" autocomplete="off" ${canRename ? "" : "disabled"} maxlength="20"></label>
    ${canRename ? `<button class="btn primary">${t("save")}</button>` : `<p class="muted">⏳ ${t("uname_wait", fmtDt(next))}</p>`}
  </form>
  <section class="card"><h2>🔒 ${t("password")}</h2>
    <p class="muted small">${t("pw_prof_hint")}</p>
    <a class="btn" href="#/password">${t("change_pw")}</a>
  </section>`, "profile");
  const bf = $("#biof");
  bf.bio.oninput = () => { $("#biocnt").textContent = `${bf.bio.value.length}/200`; };
  bf.onsubmit = async e => {
    e.preventDefault();
    const bio = bf.bio.value.trim().slice(0, 200);
    try { await updateDoc(doc(C.db, "users", uid), { bio }); me.bio = bio; C.flash(t("bio_saved")); C.route(); }
    catch (er) { alert(t("error") + ": " + er.message); }
  };
  const uf = $("#unf");
  uf.onsubmit = async e => {
    e.preventDefault();
    const err = m => { $("#unerr").innerHTML = `<div class="flash error">${esc(m)}</div>`; };
    const nu = uf.un.value.trim(), lc = nu.toLowerCase(), old = me.username_lc;
    if (!canRename) return;
    if (nu === me.username) return err(t("uname_same"));
    if (!USERNAME_RE.test(nu)) return err(t("err_username"));
    try {
      if (lc !== old) {
        if (lc === "kenjayev") return err(t("err_taken"));
        const ex = await getDoc(doc(C.db, "usernames", lc));
        if (ex.exists()) return err(t("err_taken"));
      }
      if (!confirm(t("uname_confirm", nu))) return;
      const b = writeBatch(C.db);
      if (lc !== old) {
        b.set(doc(C.db, "usernames", lc), { uid, email: C.S.user.email });
        if (old !== "kenjayev") b.delete(doc(C.db, "usernames", old));
      }
      b.update(doc(C.db, "users", uid), { username: nu, username_lc: lc, unameAt: serverTimestamp() });
      await b.commit();
      Object.assign(me, { username: nu, username_lc: lc, unameAt: Timestamp.now() });
      C.flash(t("uname_done", nu)); C.route();
    } catch (er) {
      console.error(er);
      err((er.code || "").includes("permission") ? t("uname_fail") : t("error") + ": " + er.message);
    }
  };
}

// ---------------- Parolni tiklash (kirish sahifasidan) ----------------
const CODE_ABC = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const newCode = () => { const a = new Uint32Array(8); crypto.getRandomValues(a); return [...a].map(x => CODE_ABC[x % CODE_ABC.length]).join(""); };
const normCode = s => String(s || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
const META = ["kstats", "vstats", "sstats", "rstats", "gstats", "lstats"];

export function viewForgot() {
  C.page(`
  <div class="card narrow forgot">
    <div class="kicker jp">パスワード</div>
    <h1>${t("fp_title")}</h1>
    <p class="muted">${t("fp_intro")}</p>
    <ol class="fp-steps"><li>${t("fp_s1")}</li><li>${t("fp_s2")}</li><li>${t("fp_s3")}</li></ol>
    <div class="seg fp-tabs" id="fptabs"><button type="button" data-t="req" class="on">1. ${t("fp_tab_req")}</button><button type="button" data-t="code">2. ${t("fp_tab_code")}</button></div>
    <form id="fpreq">
      <div id="fpmsg1"></div>
      <label>${t("username")}<input name="un" autocomplete="username" required></label>
      <label>${t("fp_note")} <small class="muted">${t("optional")}</small><input name="note" maxlength="200" placeholder="${esc(t("fp_note_ph"))}"></label>
      <button class="btn primary wide">${t("fp_send")}</button>
    </form>
    <form id="fpcode" hidden>
      <div id="fpmsg2"></div>
      <label>${t("username")}<input name="un" autocomplete="username" required></label>
      <label>${t("fp_code")}<input name="code" autocomplete="one-time-code" required placeholder="XXXX-XXXX" class="code-inp"></label>
      <label>${t("pw_new")}<input type="password" name="n1" required autocomplete="new-password"></label>
      <label>${t("pw_new2")}<input type="password" name="n2" required autocomplete="new-password"></label>
      <button class="btn primary wide" id="fpbtn">${t("fp_reset")}</button>
    </form>
    <p class="switch"><a href="#/login">← ${t("login")}</a></p>
  </div>`, "forgot");
  $("#fptabs").onclick = e => {
    const b = e.target.closest("[data-t]"); if (!b) return;
    $("#fptabs").querySelectorAll("button").forEach(x => x.classList.toggle("on", x === b));
    $("#fpreq").hidden = b.dataset.t !== "req"; $("#fpcode").hidden = b.dataset.t !== "code";
  };
  const msg = (id, m, cat = "error") => { $(id).innerHTML = `<div class="flash ${cat}">${esc(m)}</div>`; };
  const fr = $("#fpreq");
  fr.onsubmit = async e => {
    e.preventDefault();
    const lc = fr.un.value.trim().toLowerCase();
    if (!USERNAME_RE.test(lc)) return msg("#fpmsg1", t("err_username"));
    try {
      const un = await getDoc(doc(C.db, "usernames", lc));
      if (!un.exists()) return msg("#fpmsg1", t("fp_no_user"));
      await setDoc(doc(C.db, "resetReq", lc), { lc, note: fr.note.value.trim().slice(0, 200), at: Date.now() });
      fr.reset(); msg("#fpmsg1", t("fp_sent"), "ok");
    } catch (er) {
      console.warn(er);
      msg("#fpmsg1", (er.code || "").includes("permission") ? t("fp_already") : t("error") + ": " + er.message);
    }
  };
  const fc = $("#fpcode");
  fc.onsubmit = async e => {
    e.preventDefault();
    const lc = fc.un.value.trim().toLowerCase(), code = normCode(fc.code.value), pw = fc.n1.value;
    if (!USERNAME_RE.test(lc)) return msg("#fpmsg2", t("err_username"));
    if (code.length !== 8) return msg("#fpmsg2", t("fp_bad_code"));
    if (pw.length < 6) return msg("#fpmsg2", t("err_pw_short"));
    if (pw !== fc.n2.value) return msg("#fpmsg2", t("err_pw_mismatch"));
    $("#fpbtn").disabled = true; msg("#fpmsg2", t("fp_working"), "ok");
    try { await resetWithCode(lc, code, pw); }
    catch (er) {
      console.error(er);
      $("#fpbtn").disabled = false;
      msg("#fpmsg2", er.message === "BADCODE" ? t("fp_bad_code") : er.message === "NOUSER" ? t("fp_no_user") : t("error") + ": " + er.message);
    }
  };
}

// Yangi akkaunt ochiladi, kod tekshiriladi va eski profil (natijalar bilan) unga ko'chiriladi
async function resetWithCode(lc, code, pw) {
  const { db, auth, S } = C;
  const un = await getDoc(doc(db, "usernames", lc));
  if (!un.exists()) throw new Error("NOUSER");
  const old = un.data().uid;
  const email = `${lc}-${Math.random().toString(36).slice(2, 8)}@${C.EMAIL_DOMAIN}`;
  S.registering = true;
  let cred;
  try { cred = await createUserWithEmailAndPassword(auth, email, pw); }
  catch (e) { S.registering = false; throw e; }
  const nu = cred.user.uid;
  try {
    try { await setDoc(doc(db, "claims", nu), { lc, code, old, at: Date.now() }); }
    catch (e) { throw new Error("BADCODE"); }
    const [osnap, asnap, ...metas] = await Promise.all([
      getDoc(doc(db, "users", old)), getDocs(collection(db, "users", old, "attempts")),
      ...META.map(m => getDoc(doc(db, "users", old, "meta", m))),
    ]);
    if (!osnap.exists()) throw new Error("NOUSER");
    // 1) natijalar va statistika yangi akkauntga
    const writes = [...asnap.docs.map(d => [doc(db, "users", nu, "attempts", d.id), d.data()]),
      ...metas.filter(m => m.exists()).map((m, i) => [doc(db, "users", nu, "meta", m.id), m.data()])];
    for (let i = 0; i < writes.length; i += 400) {
      const b = writeBatch(db); writes.slice(i, i + 400).forEach(([r, d]) => b.set(r, d)); await b.commit();
    }
    // 2) profil, login va eski profilni yopish — bitta tranzaksiyada
    const o = osnap.data();
    const prof = { ...o, email, isAdmin: lc === "kenjayev", disabled: false, lastSeen: Date.now(), on: true };
    delete prof.moved;
    const b = writeBatch(db);
    b.update(doc(db, "usernames", lc), { uid: nu, email });
    b.set(doc(db, "users", nu), prof);
    b.update(doc(db, "users", old), { disabled: true, moved: nu });
    b.delete(doc(db, "resets", lc));
    await b.commit();
  } catch (e) {
    await deleteUser(cred.user).catch(() => {});
    S.registering = false;
    throw e;
  }
  S.registering = false;
  C.flash(t("fp_done"));
  await C.onAuth(cred.user);
}

// ---------------- Admin: tiklash kodi ----------------
export async function adminResetCode(lc, uid, username) {
  const code = newCode();
  await setDoc(doc(C.db, "resets", lc), { uid, code, exp: Timestamp.fromMillis(Date.now() + 864e5), at: Date.now() });
  deleteDoc(doc(C.db, "resetReq", lc)).catch(() => {});
  const pretty = code.slice(0, 4) + "-" + code.slice(4);
  const text = t("rc_msg", username, pretty, location.origin + location.pathname + "#/forgot");
  document.getElementById("rcm")?.remove();
  const m = document.createElement("div");
  m.className = "modal"; m.id = "rcm";
  m.innerHTML = `<div class="modal-box">
    <h2>🔑 ${t("rc_title", esc(username))}</h2>
    <div class="rc-code">${pretty}</div>
    <p class="muted small">${t("rc_hint")}</p>
    <textarea readonly rows="4" class="rc-text">${esc(text)}</textarea>
    <div class="modal-acts"><button class="btn primary" id="rc-copy">📋 ${t("rc_copy")}</button><button class="btn ghost" id="rc-close">${t("close")}</button></div>
  </div>`;
  document.body.append(m);
  $("#rc-close", m).onclick = () => m.remove();
  $("#rc-copy", m).onclick = async () => {
    try { await navigator.clipboard.writeText(text); } catch (e) { $(".rc-text", m).select(); document.execCommand("copy"); }
    $("#rc-copy", m).textContent = "✓ " + t("rc_copied");
  };
}
export async function loadResetReqs() {
  try { const s = await getDocs(collection(C.db, "resetReq")); return s.docs.map(d => d.data()).sort((a, b) => b.at - a.at); }
  catch (e) { return []; }
}
export async function dismissResetReq(lc) { await deleteDoc(doc(C.db, "resetReq", lc)); }

// ---------------- Tarjimalar ----------------
addT({
  uz: {
    online: "Onlayn", ago_now: "hozirgina", ago_m: "{0} daqiqa oldin", ago_h: "{0} soat oldin", ago_d: "{0} kun oldin",
    nav_live: "Jonli o'yin", nav_profile: "Profilim", prof_my: "Profilim", prof_edit: "Profilni tahrirlash", prof_public: "Boshqalarga ko'rinishi",
    prof_invite: "O'yinga chaqirish", prof_live_w: "g'alaba / o'yin", prof_by_sec: "Bo'limlar bo'yicha", prof_tests_n: "{0} ta test",
    prof_games_n: "{0} ta o'yin", bio: "Bio (o'zingiz haqingizda)", bio_hint: "Profilingizni ochgan har bir kishi ko'radi. 200 belgigacha.",
    bio_ph: "Masalan: JLPT N5 ga tayyorlanyapman 🌸", bio_empty: "Bio yozilmagan.", bio_empty_me: "Bio yozilmagan — profilni tahrirlab qo'shing.",
    bio_saved: "Bio saqlandi.", uname_change: "Loginni o'zgartirish", uname_hint: "Loginni kuniga 1 marta o'zgartirish mumkin. Natijalaringiz saqlanib qoladi; keyin yangi login bilan kirasiz.",
    uname_new: "Yangi login", uname_wait: "Keyingi o'zgartirish: {0}", uname_same: "Bu hozirgi loginingiz.",
    uname_confirm: "Loginingiz \"{0}\" ga o'zgarsinmi? Keyingi 24 soat ichida yana o'zgartira olmaysiz.", uname_done: "Login o'zgardi: {0}. Endi shu login bilan kirasiz.",
    uname_fail: "Login o'zgartirilmadi (24 soat o'tmagan yoki login band).", pw_prof_hint: "Hozirgi parolingizni bilsangiz — shu yerdan yangisini qo'ying.",
    forgot_link: "Parolni unutdingizmi?", fp_title: "Parolni tiklash", fp_intro: "Parolni faqat admin (kenjayev) tiklay oladi. Tartibi:",
    fp_s1: "Pastda loginingizni yozib so'rov yuboring.", fp_s2: "Admin sizga 8 belgili tiklash kodini beradi (24 soat amal qiladi).",
    fp_s3: "\"Kod bor\" bo'limida kodni kiriting va yangi parol qo'ying — natijalaringiz saqlanadi.",
    fp_tab_req: "So'rov yuborish", fp_tab_code: "Kod bor", fp_note: "Admin uchun izoh", optional: "(ixtiyoriy)", fp_note_ph: "Masalan: Telegram @username",
    fp_send: "So'rov yuborish", fp_sent: "So'rov adminga yuborildi. Admin sizga tiklash kodini beradi.", fp_already: "So'rovingiz allaqachon yuborilgan — admin javobini kuting.",
    fp_no_user: "Bunday login topilmadi.", fp_code: "Tiklash kodi", fp_reset: "Parolni yangilash", fp_bad_code: "Kod noto'g'ri yoki muddati o'tgan. Admindan yangi kod so'rang.",
    fp_working: "Profilingiz yangilanmoqda… sahifani yopmang.", fp_done: "Parol yangilandi! Natijalaringiz joyida.", account_moved: "Parolingiz yangilangan — yangi parol bilan kiring.",
    rc_title: "{0} uchun tiklash kodi", rc_hint: "Kodni foydalanuvchiga bering. 24 soat amal qiladi va faqat bir marta ishlatiladi.",
    rc_msg: "Salom, {0}! MIRAI parolingizni tiklash kodi: {1}\nSaytda: Kirish → \"Parolni unutdingizmi?\" → \"Kod bor\" → login, kod va yangi parolni kiriting.\n{2}",
    rc_copy: "Xabarni nusxalash", rc_copied: "Nusxalandi", close: "Yopish", admin_reset_pw: "Parolni tiklash kodi",
    reset_reqs: "Parolni tiklash so'rovlari", rr_give: "Kod berish", rr_dismiss: "O'chirish",
    inv_title: "O'yinga taklif!", inv_text: "{0} sizni jonli o'yinga chaqiryapti.", inv_accept: "Qo'shilish", inv_decline: "Rad etish",
    inv_expired: "Bu o'yin allaqachon boshlangan yoki yopilgan.", hub_live_d: "Do'stlar bilan bir xil savollarga bellashing — tezroq topgan ko'proq ball oladi",
    hub_online_n: "🟢 {0} kishi onlayn",
  },
  en: {
    online: "Online", ago_now: "just now", ago_m: "{0} min ago", ago_h: "{0} h ago", ago_d: "{0} days ago",
    nav_live: "Live battle", nav_profile: "My profile", prof_my: "My profile", prof_edit: "Edit profile", prof_public: "Public view",
    prof_invite: "Invite to a game", prof_live_w: "wins / games", prof_by_sec: "By section", prof_tests_n: "{0} tests",
    prof_games_n: "{0} games", bio: "Bio (about you)", bio_hint: "Everyone who opens your profile sees it. Up to 200 characters.",
    bio_ph: "E.g.: preparing for JLPT N5 🌸", bio_empty: "No bio yet.", bio_empty_me: "No bio yet — add one in your profile settings.",
    bio_saved: "Bio saved.", uname_change: "Change login", uname_hint: "You can change your login once a day. Your results stay; afterwards sign in with the new login.",
    uname_new: "New login", uname_wait: "Next change: {0}", uname_same: "That's your current login.",
    uname_confirm: "Change your login to \"{0}\"? You won't be able to change it again for 24 hours.", uname_done: "Login changed: {0}. Sign in with it from now on.",
    uname_fail: "Login not changed (24 hours haven't passed or it's taken).", pw_prof_hint: "If you know your current password, set a new one here.",
    forgot_link: "Forgot password?", fp_title: "Reset password", fp_intro: "Only the admin (kenjayev) can reset passwords. How it works:",
    fp_s1: "Enter your login below and send a request.", fp_s2: "The admin gives you an 8-character reset code (valid for 24 hours).",
    fp_s3: "In \"I have a code\", enter the code and a new password — your results are kept.",
    fp_tab_req: "Send request", fp_tab_code: "I have a code", fp_note: "Note for the admin", optional: "(optional)", fp_note_ph: "E.g.: Telegram @username",
    fp_send: "Send request", fp_sent: "Request sent to the admin. They'll give you a reset code.", fp_already: "Your request was already sent — wait for the admin.",
    fp_no_user: "No such login.", fp_code: "Reset code", fp_reset: "Set new password", fp_bad_code: "The code is wrong or expired. Ask the admin for a new one.",
    fp_working: "Updating your profile… don't close the page.", fp_done: "Password updated! Your results are all here.", account_moved: "Your password was reset — sign in with the new one.",
    rc_title: "Reset code for {0}", rc_hint: "Give the code to the user. Valid for 24 hours, single use.",
    rc_msg: "Hi {0}! Your MIRAI password reset code: {1}\nOn the site: Sign in → \"Forgot password?\" → \"I have a code\" → enter login, code and new password.\n{2}",
    rc_copy: "Copy message", rc_copied: "Copied", close: "Close", admin_reset_pw: "Password reset code",
    reset_reqs: "Password reset requests", rr_give: "Give code", rr_dismiss: "Dismiss",
    inv_title: "Game invite!", inv_text: "{0} invites you to a live game.", inv_accept: "Join", inv_decline: "Decline",
    inv_expired: "This game has already started or was closed.", hub_live_d: "Answer the same questions as your friends — faster correct answers score more",
    hub_online_n: "🟢 {0} online",
  },
  ru: {
    online: "В сети", ago_now: "только что", ago_m: "{0} мин назад", ago_h: "{0} ч назад", ago_d: "{0} дн. назад",
    nav_live: "Живая игра", nav_profile: "Мой профиль", prof_my: "Мой профиль", prof_edit: "Редактировать профиль", prof_public: "Как видят другие",
    prof_invite: "Позвать в игру", prof_live_w: "победы / игры", prof_by_sec: "По разделам", prof_tests_n: "тестов: {0}",
    prof_games_n: "игр: {0}", bio: "Био (о себе)", bio_hint: "Видно всем, кто откроет ваш профиль. До 200 символов.",
    bio_ph: "Например: готовлюсь к JLPT N5 🌸", bio_empty: "Био не заполнено.", bio_empty_me: "Био не заполнено — добавьте его в настройках профиля.",
    bio_saved: "Био сохранено.", uname_change: "Сменить логин", uname_hint: "Логин можно менять раз в сутки. Результаты сохраняются; входите потом с новым логином.",
    uname_new: "Новый логин", uname_wait: "Следующая смена: {0}", uname_same: "Это ваш текущий логин.",
    uname_confirm: "Сменить логин на «{0}»? Следующие 24 часа сменить его снова будет нельзя.", uname_done: "Логин изменён: {0}. Теперь входите с ним.",
    uname_fail: "Логин не изменён (не прошло 24 часа или он занят).", pw_prof_hint: "Если помните текущий пароль — задайте новый здесь.",
    forgot_link: "Забыли пароль?", fp_title: "Восстановление пароля", fp_intro: "Пароль может восстановить только админ (kenjayev). Порядок:",
    fp_s1: "Введите логин ниже и отправьте запрос.", fp_s2: "Админ даст вам 8-значный код восстановления (действует 24 часа).",
    fp_s3: "Во вкладке «Есть код» введите код и новый пароль — результаты сохранятся.",
    fp_tab_req: "Отправить запрос", fp_tab_code: "Есть код", fp_note: "Комментарий для админа", optional: "(необязательно)", fp_note_ph: "Например: Telegram @username",
    fp_send: "Отправить запрос", fp_sent: "Запрос отправлен админу. Он даст вам код восстановления.", fp_already: "Запрос уже отправлен — дождитесь ответа админа.",
    fp_no_user: "Такой логин не найден.", fp_code: "Код восстановления", fp_reset: "Задать новый пароль", fp_bad_code: "Код неверный или истёк. Попросите у админа новый.",
    fp_working: "Обновляем профиль… не закрывайте страницу.", fp_done: "Пароль обновлён! Все результаты на месте.", account_moved: "Пароль был восстановлен — войдите с новым паролем.",
    rc_title: "Код восстановления для {0}", rc_hint: "Передайте код пользователю. Действует 24 часа, одноразовый.",
    rc_msg: "Привет, {0}! Код восстановления пароля MIRAI: {1}\nНа сайте: Вход → «Забыли пароль?» → «Есть код» → логин, код и новый пароль.\n{2}",
    rc_copy: "Скопировать сообщение", rc_copied: "Скопировано", close: "Закрыть", admin_reset_pw: "Код восстановления пароля",
    reset_reqs: "Запросы на восстановление пароля", rr_give: "Дать код", rr_dismiss: "Удалить",
    inv_title: "Приглашение в игру!", inv_text: "{0} зовёт вас в живую игру.", inv_accept: "Присоединиться", inv_decline: "Отказаться",
    inv_expired: "Эта игра уже началась или закрыта.", hub_live_d: "Отвечайте на одни и те же вопросы с друзьями — кто быстрее и верно, тот получает больше",
    hub_online_n: "🟢 в сети: {0}",
  },
});
