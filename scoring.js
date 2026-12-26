// MIRAI ball tizimi (v2) — har bir TO'G'RI javob uchun ball:
//   ball = 10 × savol turi × mavzu × variantlar × (o'zlashtirilganmi)
//   test balli = savollar yig'indisi × aniqlik koeffitsienti (+ a'lo natija bonusi)
// • Klaviaturada yozish (type/write) eng qimmat, keyin so'z terish (order), keyin tanlash
// • Yangi mavzular ko'proq, eskilari kamroq (1-mavzu ×0.75 … oxirgi ×1.25)
// • Variant ko'p bo'lsa qiyinroq: 4 ta ×1.0, 6 ta ×1.1, 8 ta ×1.2; ○/× ×0.8
// • Bir xil narsa allaqachon o'zlashtirilgan bo'lsa (ketma-ket 3 marta to'g'ri) — ×0.6
// • Aniqlik: ×(0.4 + 0.6 × aniqlik) — tavakkal bosib chiqish foyda bermaydi; 90%+ bo'lsa +10% bonus
import { KANJI } from "./kanji-data.js?v=6cd21747";
import { LESSONS } from "./vocab-data.js?v=866ecc5e";
import { LMAP } from "./listen-data.js?v=7b07e2d5";
import { READINGS } from "./reading-data.js?v=0de32016";

export const SCORE_V = 2;
const KU = {}; KANJI.forEach(k => KU[k.id] = k.u);
const MAX_U = Math.max(...KANJI.map(k => k.u));
const MAX_L = Math.max(...LESSONS);
const RSTAR = {}; READINGS.forEach(r => RSTAR[r.id] = r.star || 1);

// Savol turi qiyinligi
export const TYPE_W = {
  kanji: { k2m: 1.0, p2k: 1.0, k2h: 1.2, h2k: 1.2 },
  vocab: { w2m: 1.0, p2w: 1.0, m2w: 1.1, k2r: 1.25, type: 1.8 },
  sent: { j2u: 1.0, fill: 1.1, u2j: 1.2, order: 1.5, type: 2.0 },
  gram: { gqw: 1.0, gresp: 1.0, gfill: 1.1, gconj: 1.2, gcorrect: 1.2, gwrite: 1.8, mod: 1.8 },
  listen: { lpic: 1.0, ltf: 0.9, lresp: 1.3, lmc: 1.4, lwrite: 2.0 },
  read: { tf: 0.9, ch: 1.3, cloze: 1.4 },
  kana: { kread: 0.5, kfind: 0.5, klisten: 0.6, kpair: 0.6 },   // harflar — eng oson bosqich
};
const LV_W = { 1: 1.0, 2: 1.25, 3: 1.5 };
const TYPED = new Set(["type", "gwrite", "lwrite", "mod"]);

const recency = (n, max) => max > 1 ? 0.75 + 0.5 * (Math.min(Math.max(n, 1), max) - 1) / (max - 1) : 1;
function lessonW(kind, k) {
  const s = String(k);
  if (kind === "kanji") return recency(KU[k] || 1, MAX_U);
  if (kind === "vocab") return recency(parseInt(s, 10) || 1, MAX_L);
  if (kind === "sent") { const m = s.match(/^[a-z]+(\d+)-/); return recency(m ? +m[1] : 1, MAX_L); }
  if (kind === "gram") { const m = s.match(/^g(\d+)-/); return recency(m ? +m[1] : MAX_L, MAX_L); }
  if (kind === "listen") { const it = LMAP[s]; return recency(it ? it.l : 1, MAX_L) * (it ? LV_W[it.lv] || 1 : 1); }
  if (kind === "read") { const id = s.split(":")[0]; return 0.85 + 0.2 * (RSTAR[id] || 1); }   // ★1 ×1.05 … ★3 ×1.45
  return 1;
}
function optsW(opts, qt) {
  if (TYPED.has(qt) || qt === "order" || qt === "cloze" || qt === "ch") return 1;
  if (qt === "ltf" || qt === "tf") return 0.8;
  const n = parseInt(opts, 10);
  return !n ? 1 : n <= 3 ? 0.9 : n <= 4 ? 1 : n <= 6 ? 1.1 : 1.2;
}

// Bitta test balli. a = { kind, answers:[{k,qt,ok}], opts }, streak(k) — shu narsa oldin ketma-ket necha marta to'g'ri topilgan
export function attemptPoints(a, streak = () => 0) {
  const kind = a.kind || "kanji", ans = a.answers || [];
  if (!ans.length) return 0;
  const TW = TYPE_W[kind] || {};
  let sum = 0, ok = 0;
  for (const x of ans) {
    if (!x.ok) continue;
    ok++;
    const tw = TW[x.qt] || (TYPED.has(x.qt) ? 1.8 : 1);
    const fresh = streak(x.k) >= 3 ? 0.6 : 1;
    sum += 10 * tw * lessonW(kind, x.k) * optsW(a.opts, x.qt) * fresh;
  }
  const acc = ok / ans.length;
  let pts = sum * (0.4 + 0.6 * acc);
  if (kind === "read" && a.tl) pts *= a.tl <= 5 ? 1.2 : a.tl <= 8 ? 1.1 : a.tl <= 10 ? 1 : 0.9;   // qisqa vaqt — qiyinroq
  if (acc >= 0.9 && ans.length >= 5) pts *= 1.1;
  return Math.round(pts);
}

// Eski testlar tarixidan hammasini qayta hisoblash (vaqt tartibida, o'zlashtirish ketma-ketligi bilan)
export function recomputeAll(attempts) {
  const list = attempts.slice().sort((x, y) => (x.createdAt || 0) - (y.createdAt || 0));
  const kinds = {}, st = {};
  let pts = 0;
  for (const a of list) {
    const kind = a.kind || "kanji";
    const S = st[kind] || (st[kind] = {});
    const p = attemptPoints({ ...a, kind }, k => S[k] || 0);
    for (const x of a.answers || []) S[x.k] = x.ok ? (S[x.k] || 0) + 1 : 0;
    const K = kinds[kind] || (kinds[kind] = { n: 0, q: 0, c: 0, p: 0 });
    K.n++; K.q += a.total || (a.answers || []).length; K.c += a.correct || 0; K.p += p;
    pts += p;
  }
  return { kinds, pts };
}
