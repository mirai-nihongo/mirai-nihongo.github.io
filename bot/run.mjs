// MIRAI Telegram bot — GitHub Actions har ~10 daqiqada ishga tushiradi (server kerak emas).
// 1) /start, /stop, /help javoblari  2) Telegram ↔ sayt hisobini bog'lash
// 3) yangi xabar / do'stlik so'rovi bildirishnomalari  4) kunlik eslatma (Toshkent 19:00 dan keyin)
// Maxfiy sozlama (GitHub Secrets): BOT_TOKEN
import { readFileSync } from "node:fs";
import { createHmac } from "node:crypto";

import { createHmac as _h } from "node:crypto";
// Faqat bitta maxfiy sozlama kerak: BOT_TOKEN. Botning Firebase paroli tokendan hosil qilinadi.
const TOKEN = process.env.BOT_TOKEN, EMAIL = process.env.BOT_EMAIL || "mirai-bot@kanjidojo.app",
  PASS = process.env.BOT_PASS || (TOKEN ? _h("sha256", TOKEN).update("mirai-firebase-bot").digest("base64url") : "");
const API_KEY = "AIzaSyBTOHbFPMPa9v-y9WAW5qSF8ibftyscTK4", PROJECT = "kanji-dojo-a6cd7";
const SITE = "https://mirai-nihongo.github.io/";
const REMIND_HOUR = 19;                    // Toshkent vaqti
const TZ_OFF = 5 * 3600e3;
if (!TOKEN || !EMAIL || !PASS) { console.error("BOT_TOKEN yo'q"); process.exit(1); }

// ---------------- Telegram ----------------
const EMU = process.env.EMU;   // mahalliy sinov: Firebase emulyator + Telegram o'rniga konsol
async function tg(method, body) {
  if (EMU) { if (method === "getUpdates") return { ok: true, result: JSON.parse(process.env.EMU_UPDATES || "[]") }; console.log("TG", method, JSON.stringify(body).slice(0, 300)); return { ok: true, result: true }; }
  const r = await fetch(`https://api.telegram.org/bot${TOKEN}/${method}`, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body || {}) });
  const j = await r.json();
  if (!j.ok) console.warn("tg", method, j.description);
  return j;
}
const appBtn = (text, path = "") => ({ text, web_app: { url: SITE + (path ? "?go=" + encodeURIComponent(path) : "") } });
const send = (chat, text, buttons) => tg("sendMessage", { chat_id: chat, text, parse_mode: "HTML", disable_web_page_preview: true,
  ...(buttons ? { reply_markup: { inline_keyboard: buttons } } : {}) });
const h = s => String(s ?? "").replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));

// ---------------- Firestore (REST) ----------------
let ID_TOKEN = "";
async function login() {
  const r = await fetch(`${EMU ? "http://127.0.0.1:9099/" : "https://"}identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${API_KEY}`, {
    method: "POST", headers: { "Content-Type": "application/json", Referer: SITE },
    body: JSON.stringify({ email: EMAIL, password: PASS, returnSecureToken: true }) });
  const j = await r.json();
  if (!j.idToken) throw new Error("Firebase login: " + JSON.stringify(j.error || j));
  ID_TOKEN = j.idToken;
}
const BASE = `${EMU ? "http://127.0.0.1:8085" : "https://firestore.googleapis.com"}/v1/projects/${PROJECT}/databases/(default)/documents`;
const fsReq = async (url, opt = {}) => {
  const r = await fetch(url, { ...opt, headers: { Authorization: "Bearer " + ID_TOKEN, "Content-Type": "application/json", Referer: SITE, ...(opt.headers || {}) } });
  if (r.status === 404) return null;
  const j = await r.json();
  if (!r.ok) throw new Error(`Firestore ${r.status}: ${JSON.stringify(j.error || j)}`);
  return j;
};
function dec(v) {
  if (!v) return null;
  if ("stringValue" in v) return v.stringValue;
  if ("integerValue" in v) return Number(v.integerValue);
  if ("doubleValue" in v) return v.doubleValue;
  if ("booleanValue" in v) return v.booleanValue;
  if ("nullValue" in v) return null;
  if ("timestampValue" in v) return Date.parse(v.timestampValue);
  if ("arrayValue" in v) return (v.arrayValue.values || []).map(dec);
  if ("mapValue" in v) return decF(v.mapValue.fields || {});
  return null;
}
const decF = f => Object.fromEntries(Object.entries(f).map(([k, v]) => [k, dec(v)]));
function enc(v) {
  if (v === null || v === undefined) return { nullValue: null };
  if (typeof v === "string") return { stringValue: v };
  if (typeof v === "boolean") return { booleanValue: v };
  if (typeof v === "number") return Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v };
  if (Array.isArray(v)) return { arrayValue: { values: v.map(enc) } };
  return { mapValue: { fields: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, enc(x)])) } };
}
const docOut = d => ({ id: d.name.split("/").pop(), ...decF(d.fields || {}) });
async function getDoc(path) { const d = await fsReq(`${BASE}/${path}`); return d ? docOut(d) : null; }
async function list(coll) {
  const out = []; let page = "";
  do {
    const j = await fsReq(`${BASE}/${coll}?pageSize=300${page ? "&pageToken=" + page : ""}`);
    (j && j.documents || []).forEach(d => out.push(docOut(d)));
    page = j && j.nextPageToken;
  } while (page);
  return out;
}
async function setDoc(path, data) {
  const mask = Object.keys(data).map(k => "updateMask.fieldPaths=" + encodeURIComponent("`" + k + "`")).join("&");
  return fsReq(`${BASE}/${path}?${mask}`, { method: "PATCH", body: JSON.stringify({ fields: Object.fromEntries(Object.entries(data).map(([k, v]) => [k, enc(v)])) }) });
}
const delDoc = path => fsReq(`${BASE}/${path}`, { method: "DELETE" });

// ---------------- Kunning kanjisi ----------------
const KANJI = new Function(readFileSync(new URL("../kanji-data.js", import.meta.url), "utf8").replace(/export const /g, "const ") + ";return KANJI;")();
const tashDay = (t = Date.now()) => new Date(t + TZ_OFF).toISOString().slice(0, 10);
function kanjiOfDay() {
  const n = Math.floor((Date.now() + TZ_OFF) / 864e5);
  return KANJI[n % KANJI.length];
}

// Telegram Mini App initData imzosini tekshirish
function checkInit(init) {
  try {
    const p = new URLSearchParams(init), hash = p.get("hash"); p.delete("hash");
    const dcs = [...p.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([k, v]) => `${k}=${v}`).join("\n");
    const secret = createHmac("sha256", "WebAppData").update(TOKEN).digest();
    if (createHmac("sha256", secret).update(dcs).digest("hex") !== hash) return null;
    if (Date.now() / 1000 - Number(p.get("auth_date")) > 86400 * 2) return null;
    return JSON.parse(p.get("user"));
  } catch (e) { return null; }
}

const WELCOME = `🌸 <b>MIRAI 未来</b> — yapon tilini o'rganish sayti botiga xush kelibsiz!

• Pastdagi <b>MIRAI</b> tugmasi saytni shu yerning o'zida ochadi
• Saytga kirsangiz, hisobingiz shu Telegram bilan avtomatik bog'lanadi
• Shundan keyin yangi xabarlar, do'stlik so'rovlari va kunlik eslatmalar shu yerga keladi

/stop — bildirishnomalarni o'chirish · /help — yordam`;

async function linkUser(uid, from) {
  const u = await getDoc(`users/${uid}`);
  if (!u) return null;
  await setDoc(`tgusers/${uid}`, { chat: from.id, tgName: [from.first_name, from.last_name].filter(Boolean).join(" "), on: true, at: Date.now() });
  return u;
}

async function handleUpdates(state) {
  const r = await tg("getUpdates", { offset: state.offset || 0, timeout: 0, allowed_updates: ["message"] });
  for (const up of r.result || []) {
    state.offset = up.update_id + 1;
    const m = up.message; if (!m || !m.text || m.chat.type !== "private") continue;
    const [cmd, arg] = m.text.trim().split(/\s+/);
    if (cmd === "/start") {
      if (arg && /^[A-Za-z0-9_-]{8,40}$/.test(arg)) {          // saytdan "Telegramga ulash" kodi
        const l = await getDoc(`tglink/${arg}`);
        if (l && Date.now() - (l.at || 0) < 3 * 3600e3) {
          const u = await linkUser(l.uid, m.from); await delDoc(`tglink/${arg}`);
          if (u) { await send(m.chat.id, `✅ Hisobingiz ulandi: <b>${h(u.username)}</b>\nEndi bildirishnomalar shu yerga keladi.`, [[appBtn("🌸 MIRAI ni ochish")]]); continue; }
        }
        await send(m.chat.id, "⚠️ Ulash kodi eskirgan yoki noto'g'ri. Saytdagi tugmani qayta bosing.");
        continue;
      }
      await send(m.chat.id, WELCOME, [[appBtn("🌸 MIRAI ni ochish")]]);
    } else if (cmd === "/stop") {
      const mine = (await list("tgusers")).filter(x => x.chat === m.chat.id);
      for (const x of mine) await setDoc(`tgusers/${x.id}`, { on: false });
      await send(m.chat.id, mine.length ? "🔕 Bildirishnomalar o'chirildi. Qayta yoqish: /on" : "Bu Telegram hech qaysi hisobga ulanmagan.");
    } else if (cmd === "/on") {
      const mine = (await list("tgusers")).filter(x => x.chat === m.chat.id);
      for (const x of mine) await setDoc(`tgusers/${x.id}`, { on: true });
      await send(m.chat.id, mine.length ? "🔔 Bildirishnomalar yoqildi." : "Avval saytga shu bot orqali kiring — hisob avtomatik ulanadi.", [[appBtn("🌸 MIRAI ni ochish")]]);
    } else {
      await send(m.chat.id, `ℹ️ <b>Buyruqlar</b>\n/start — boshlash\n/on — bildirishnomalarni yoqish\n/stop — o'chirish\n\nSaytni ochish uchun pastdagi tugmani bosing.`, [[appBtn("🌸 MIRAI ni ochish")]]);
    }
  }
}

// Mini App orqali kirganlar: sayt tglink/{uid-tg} ga initData yozadi → shu yerda tekshirib bog'laymiz
async function linkFromMiniApp(links) {
  for (const l of links) {
    if (!l.init) { if (Date.now() - (l.at || 0) > 3 * 3600e3) await delDoc(`tglink/${l.id}`); continue; }
    const from = checkInit(l.init);
    if (from) {
      const was = await getDoc(`tgusers/${l.uid}`);
      const u = await linkUser(l.uid, from);
      if (u && (!was || was.chat !== from.id)) await send(from.id, `✅ Hisobingiz ulandi: <b>${h(u.username)}</b>\nYangi xabarlar, do'stlik so'rovlari va kunlik eslatmalar shu yerga keladi. O'chirish: /stop`);
    }
    await delDoc(`tglink/${l.id}`);
  }
}

async function notify(tgu, users, chats, friends, states) {
  const today = tashDay(), hour = new Date(Date.now() + TZ_OFF).getUTCHours();
  for (const t of tgu) {
    if (!t.on || !t.chat) continue;
    const uid = t.id, me = users[uid]; if (!me) continue;
    const st = states[uid] || {};
    const upd = {};
    const since = st.since || t.at || 0;
    // 1) yangi xabarlar
    let lastMsg = st.msg || since;
    for (const c of chats.filter(c => (c.m || []).includes(uid))) {
      const seen = (c.seen || {})[uid] || 0;
      if (c.lastBy && c.lastBy !== uid && c.lastAt > seen && c.lastAt > (st.msg || since)) {
        const o = users[c.lastBy] || {};
        await send(t.chat, `✉️ <b>${h(o.username || "?")}</b>${o.username_lc === "kenjayev" ? " (admin)" : ""}:\n${h(c.last)}`, [[appBtn("💬 Javob yozish", "/chat/" + c.id)]]);
        lastMsg = Math.max(lastMsg, c.lastAt);
      }
    }
    if (lastMsg !== (st.msg || since)) upd.msg = lastMsg;
    // 2) do'stlik so'rovlari
    let lastFr = st.fr || since;
    for (const f of friends.filter(f => f.to === uid && f.st === "p" && f.at > (st.fr || since))) {
      const o = users[f.from] || {};
      await send(t.chat, `👥 <b>${h(o.username || "?")}</b> sizga do'stlik so'rovini yubordi.`, [[appBtn("✅ Ko'rish", "/friends")]]);
      lastFr = Math.max(lastFr, f.at);
    }
    if (lastFr !== (st.fr || since)) upd.fr = lastFr;
    // 3) kunlik eslatma: bugun hali mashq qilmagan bo'lsa
    if (hour >= REMIND_HOUR && st.day !== today) {
      upd.day = today;
      if (me.lastDay !== today) {
        const k = kanjiOfDay();
        await send(t.chat, `🌙 <b>Bugun hali mashq qilmadingiz!</b>\nKuniga 10 daqiqa ham katta natija beradi 💪\n\n📖 <b>Kunning kanjisi: ${h(k.k)}</b> — ${h(k.m)}\n音: ${h((k.on || []).join("、") || "—")}　訓: ${h((k.kun || []).join("、") || "—")}\n${k.ex ? `Misol: ${h(k.ex.w)}（${h(k.ex.r)}）— ${h(k.ex.m)}` : ""}`,
          [[appBtn("🎯 Mashq qilish")]]);
      }
    }
    if (!st.since) upd.since = Date.now();
    if (Object.keys(upd).length) await setDoc(`botstate/${uid}`, upd);
  }
}

async function main() {
  await login();
  const state = (await getDoc("botmeta/state")) || {};
  if (!state.setup) {                       // bir marta: menyu tugmasi va buyruqlar
    await tg("setChatMenuButton", { menu_button: { type: "web_app", text: "MIRAI", web_app: { url: SITE } } });
    await tg("setMyCommands", { commands: [{ command: "start", description: "Boshlash" }, { command: "on", description: "Bildirishnomalarni yoqish" },
      { command: "stop", description: "Bildirishnomalarni o'chirish" }, { command: "help", description: "Yordam" }] });
    await tg("setMyDescription", { description: "MIRAI 未来 — yapon tili (kanji, lug'at, grammatika, tinglash) o'rganish sayti. Saytni shu yerda oching va yangi xabarlar, do'stlik so'rovlari hamda kunlik eslatmalarni oling." });
    await tg("setMyShortDescription", { short_description: "Yapon tilini o'rganish — MIRAI 未来" });
    state.setup = 1;
  }
  await handleUpdates(state);
  const links = await list("tglink");
  await linkFromMiniApp(links);
  const [tgu, ulist, chats, friends, sts] = await Promise.all([list("tgusers"), list("users"), list("chats"), list("friends"), list("botstate")]);
  const users = Object.fromEntries(ulist.map(u => [u.id, u])), states = Object.fromEntries(sts.map(s => [s.id, s]));
  await notify(tgu, users, chats, friends, states);
  await setDoc("botmeta/state", { offset: state.offset || 0, setup: state.setup, ran: Date.now() });
  console.log(`ok: ${tgu.length} ulangan, ${links.length} yangi ulanish`);
}
main().catch(e => { console.error(e); process.exit(1); });
