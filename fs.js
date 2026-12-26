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
// Biror ish cho'zilib ketsa ham sahifa kutib qolmasin
export const atMost = (p, ms, def) => Promise.race([p, new Promise(r => setTimeout(r, ms, def))]);
