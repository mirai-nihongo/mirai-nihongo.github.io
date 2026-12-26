// Foydalanuvchi faolligi: bo'limlar bo'yicha testlar (kinds), saytda o'tkazilgan vaqt, faol kunlar.
// Bu maydonlar users/{uid} hujjatida turadi — reyting (liderlar) shulardan tuziladi.
import { doc, getDocs, collection, updateDoc, increment } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";
import { SCORE_V, recomputeAll } from "./scoring.js?v=249f037d";

export const KINDS = ["kanji", "vocab", "sent", "read"];
export const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };

// Test saqlanganda users/{uid} ga qo'shiladigan maydonlar
export function kindUpd(kind, q, c, pts = 0) {
  return { [`kinds.${kind}.n`]: increment(1), [`kinds.${kind}.q`]: increment(q), [`kinds.${kind}.c`]: increment(c),
    [`kinds.${kind}.p`]: increment(pts), pts: increment(pts) };
}
export function kindLocal(p, kind, q, c, pts = 0) {
  p.kinds = p.kinds || {};
  const k = p.kinds[kind] || (p.kinds[kind] = { n: 0, q: 0, c: 0, p: 0 });
  k.n++; k.q += q; k.c += c; k.p = (k.p || 0) + pts; p.pts = (p.pts || 0) + pts;
}
// Ball tizimi yangilanganda: barcha eski testlardan qayta hisoblash (o'zi yoki admin)
export async function rescore(db, uid, p) {
  const snap = await getDocs(collection(db, "users", uid, "attempts"));
  const { kinds, pts } = recomputeAll(snap.docs.map(d => d.data()));
  const upd = { kinds, pts, statsV: SCORE_V };
  await updateDoc(doc(db, "users", uid), upd);
  Object.assign(p, upd);
  return snap;
}

// Kirishda: eski testlardan statistikani bir marta yig'ish (statsV yo'q bo'lsa) va faol kunni sanash
export async function syncStats(db, uid, p) {
  const ref = doc(db, "users", uid);
  const day = today();
  if ((p.statsV || 0) < SCORE_V) {
    const first = !p.statsV;
    const snap = await rescore(db, uid, p);
    if (first) {   // vaqt va faol kunlar ham bir marta yig'iladi
      let time = 0; const days = new Set([day]);
      snap.forEach(d => { const a = d.data(); time += a.duration || 0;
        if (a.createdAt) { const x = new Date(a.createdAt); days.add(`${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`); } });
      const upd = { time: Math.max(time, p.time || 0), days: days.size, lastDay: day, lastSeen: Date.now() };
      await updateDoc(ref, upd); Object.assign(p, upd);
    }
  } else if (p.lastDay !== day) {
    await updateDoc(ref, { days: increment(1), lastDay: day, lastSeen: Date.now() });
    p.days = (p.days || 0) + 1; p.lastDay = day;
  } else {
    updateDoc(ref, { lastSeen: Date.now() }).catch(() => {});
  }
}

// Saytda faol o'tkazilgan vaqt: sahifa ko'rinib turgan va oxirgi 2 daqiqada harakat bo'lgan vaqt hisoblanadi
export function startTimeTracker(db, getUser) {
  let acc = 0, lastAct = Date.now();
  const bump = () => { lastAct = Date.now(); };
  ["pointerdown", "keydown", "scroll", "touchstart", "mousemove"].forEach(e => addEventListener(e, bump, { passive: true }));
  const flush = () => {
    const u = getUser(); if (!u || acc < 5) return;
    const sec = acc; acc = 0;
    updateDoc(doc(db, "users", u.uid), { time: increment(sec) }).then(() => { u.p.time = (u.p.time || 0) + sec; }).catch(() => { acc += sec; });
  };
  setInterval(() => {
    if (!getUser()) return;
    if (document.visibilityState === "visible" && Date.now() - lastAct < 120000) acc += 15;
    if (acc >= 120) flush();
  }, 15000);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") flush(); });
  addEventListener("pagehide", flush);
}
