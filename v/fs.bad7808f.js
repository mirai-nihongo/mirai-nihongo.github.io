// Firestore'ning ishonchli qatlami. Barcha modullar bazani shu fayldan import qiladi (to'g'ridan-to'g'ri gstatic'dan emas).
// Asosiy SDK bitta doimiy kanal orqali ishlaydi va ayrim telefon/tarmoqlarda u jimgina qotib qoladi. O'qish 2,5 soniyada
// kelmasa, o'sha ma'lumot oddiy HTTP so'rovi bilan (firestore-lite) ham so'raladi: qaysi biri birinchi kelsa, o'sha olinadi.
import * as X from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";
export * from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";
const LITE = "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore-lite.js", SLOW = 2500, MAX = 20000;
let lite = null, slowN = 0;
const emu = location.hostname === "localhost" && localStorage.getItem("emu");
const getLite = db => lite || (lite = import(LITE).then(L => { const d = L.getFirestore(db.app); if (emu) try { L.connectFirestoreEmulator(d, "127.0.0.1", 8085); } catch (e) {} return { L, d }; }).catch(e => { lite = null; throw e; }));
const LP = "fsLP";
// Zaxira yo'l g'olib chiqqan qurilmada keyingi ochilishdan boshlab kanal oddiyroq rejimda (long polling) ishlaydi
export function openDb(app) {
  let lp = false; try { lp = Date.now() - (+localStorage.getItem(LP) || 0) < 14 * 864e5; } catch (e) {}
  return lp ? X.initializeFirestore(app, { experimentalForceLongPolling: true }) : X.getFirestore(app);
}
function race(ref, main, alt) {
  return new Promise((ok, no) => {
    let done = false, bad = 0, err = null, tried = false;
    const fin = (f, v) => { if (!done) { done = true; clearTimeout(t1); clearTimeout(t2); f(v); } };
    const fail = e => { err = err || e; if (++bad >= (tried ? 2 : 1)) fin(no, err); };
    const second = () => { if (tried || done) return; tried = true;
      getLite(ref.firestore).then(({ L, d }) => alt(L, d)).then(s => { if (!done && !emu && ++slowN >= 2) try { localStorage.setItem(LP, Date.now()); } catch (e) {} fin(ok, s); }, fail); };
    const t1 = setTimeout(second, SLOW), t2 = setTimeout(() => fin(no, Object.assign(new Error("offline: timeout"), { code: "unavailable" })), MAX);
    main().then(s => fin(ok, s), e => { if (e && e.code === "permission-denied") return fin(no, e); second(); fail(e); });
  });
}
export const getDoc = ref => race(ref, () => X.getDoc(ref), (L, d) => L.getDoc(L.doc(d, ref.path)));
export const getDocs = q => q && q.type === "collection" ? race(q, () => X.getDocs(q), (L, d) => L.getDocs(L.collection(d, q.path))) : X.getDocs(q);
// ---------- Ishonchli yozish ----------
// SDK'ning yozish kanali qotgan qurilmada commit() hech qachon tugamaydi va natija yo'qolardi. Shuning uchun muhim yozuvlar
// avval oddiy HTTP so'rovi (firestore-lite) bilan ketadi, muddat bilan va qayta urinib.
const INC = new WeakMap();
export const increment = n => { const v = X.increment(n); INC.set(v, n); return v; };
const lim = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(Object.assign(new Error("offline: timeout"), { code: "unavailable" })), ms))]);
const conv = (L, o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v && typeof v === "object" && INC.has(v) ? L.increment(INC.get(v)) : v]));
const denied = e => !!e && e.code === "permission-denied";
// ops: [["set" | "update", ref, data], ...]. guard — faqat bir marta yaratiladigan hujjat (attempts): bir natija ikki marta yozilmaydi,
// chunki qoidalar uni qayta yozishga ruxsat bermaydi va butun to'plam rad etiladi.
export async function commitSafe(db, ops, guard) {
  let err;
  for (let i = 0; i < 3; i++) {
    try {
      if (i < 2) { const { L, d } = await lim(getLite(db), 8000), b = L.writeBatch(d);
        ops.forEach(([m, r, x]) => m === "set" ? b.set(L.doc(d, r.path), conv(L, x)) : b.update(L.doc(d, r.path), conv(L, x))); await lim(b.commit(), i ? 12000 : 8000); }
      else { const b = X.writeBatch(db); ops.forEach(([m, r, x]) => b[m](r, x)); await lim(b.commit(), 8000); }
      return;
    } catch (e) {
      err = e;
      if (denied(e)) { if (guard && (await getDoc(guard).catch(() => null))?.exists()) return; throw e; }
    }
  }
  throw err;
}
export async function putDoc(ref, data) { return commitSafe(ref.firestore, [["set", ref, data]]); }

// ---------- Yuborilmagan natijalar navbati (shu qurilmada) ----------
// Test tugashi bilan natija avval shu yerga yoziladi, bazaga tushgach o'chiriladi. Qolib ketgani keyingi ochilishda yuboriladi.
const OBX = "obx", REC = new WeakMap(), busy = new Set();
const obAll = () => { try { const a = JSON.parse(localStorage.getItem(OBX) || "[]"); return Array.isArray(a) ? a : []; } catch (e) { return []; } };
const obPut = a => { try { localStorage.setItem(OBX, JSON.stringify(a)); } catch (e) {} };
export function obKeep(uid, kind, args, results, re) {
  if (re) return re;
  let r = REC.get(results);
  if (!r) { r = { id: Array.from(crypto.getRandomValues(new Uint8Array(20)), x => "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789"[x % 62]).join(""), at: Date.now(), uid, kind, args }; REC.set(results, r); obPut([...obAll(), r].slice(-30)); }
  busy.add(r.id); return r;
}
export const warm = db => getLite(db).catch(() => {});
export const obDone = r => { obPut(obAll().filter(x => x.id !== r.id)); busy.delete(r.id); };
export const saveLater = e => !denied(e) && /unavailable|timeout|network|fetch|deadline|internal/i.test((e && (e.code + " " + e.message)) || "");
export const obFail = r => busy.delete(r.id);
export const obWaiting = uid => obAll().filter(x => x.uid === uid && !busy.has(x.id));
export const obDrop = r => obPut(obAll().filter(x => x.id !== r.id));

// Biror ish cho'zilib ketsa ham sahifa kutib qolmasin
export const atMost = (p, ms, def) => Promise.race([p, new Promise(r => setTimeout(r, ms, def))]);
