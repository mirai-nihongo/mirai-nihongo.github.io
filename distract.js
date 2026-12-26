// Chalg'ituvchi (qiyin) javob variantlari: tasodifiy emas, to'g'ri javobga O'XSHASH variantlar.
//  • kanji — ko'rinishi o'xshash (休/何, 右/左/古), o'qilishi yaqin, ma'nosi bir guruhdagi kanjilar + soxta o'qilishlar (しょう/しょ, にち/につ)
//  • so'zlar — ma'nosi yaqin (きのう/きょう/あした) va talaffuzi o'xshash (せんせい/せんげつ) so'zlar + soxta o'qilishlar
//  • gaplar — to'g'ri gapdan BITTA detal bilan farq qiladigan gaplar (zamon, ko'makchi, bitta so'z)
// O'xshashlik jadvali build/sim.py da oldindan hisoblangan (sim-data.js).
import { KANJI } from "./kanji-data.js?v=6cd21747";
import { VOCAB } from "./vocab-data.js?v=866ecc5e";
import { SENTENCES } from "./sentence-data.js?v=9111a773";
import { SK, SV, SS } from "./sim-data.js?v=3a9deef5";

const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const KMAP = {}, KIDX = {}; KANJI.forEach((k, i) => { KMAP[k.id] = k; KIDX[k.id] = i; });
const VIDX = {}; VOCAB.forEach((v, i) => VIDX[v.id] = i);
const SIDX = {}; SENTENCES.forEach((s, i) => SIDX[s.id] = i);

// Har safar bir xil variantlar chiqmasin: eng o'xshashlar oldinda qoladi, lekin 3 talik bo'laklar ichida aralashadi
const jitter = list => { const out = []; for (let i = 0; i < list.length; i += 3) out.push(...shuffle(list.slice(i, i + 3))); return out; };
// Bir nechta ro'yxatdan navbatma-navbat olish (masalan: ko'rinishi o'xshash, o'qilishi o'xshash, ...)
function interleave(lists) {
  const L = lists.map(jitter), out = [], seen = new Set();
  for (let i = 0; i < Math.max(0, ...L.map(l => l.length)); i++)
    for (const l of L) if (i < l.length && !seen.has(l[i])) { seen.add(l[i]); out.push(l[i]); }
  return out;
}

// ---------------- Kana: soxta o'qilishlar ----------------
const VOICE = {}; ["かが", "きぎ", "くぐ", "けげ", "こご", "さざ", "しじ", "すず", "せぜ", "そぞ", "ただ", "ちぢ", "てで", "とど", "はば", "ひび", "ふぶ", "へべ", "ほぼ"].forEach(([a, b]) => { VOICE[a] = b; VOICE[b] = a; });
const ORow = "おこごそぞとどのほぼぽもよろょ";
const toHira = s => s.replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60));
const toKata = s => s.replace(/[ぁ-ゖ]/g, c => String.fromCharCode(c.charCodeAt(0) + 0x60));
// Bitta o'qilishni "deyarli to'g'ri" qilib buzish: jarangli/jarangsiz, cho'ziq unli, つ/ち, く/き, ゅ/ょ
export function mutateKana(r) {
  const kata = /^[ァ-ヶー]+$/.test(r), s = toHira(r), out = new Set();
  if (s.length < 1) return [];
  if (VOICE[s[0]]) out.add(VOICE[s[0]] + s.slice(1));
  for (let i = 1; i < s.length; i++) if (VOICE[s[i]] && "かきくけこさしすせそたてと".includes(s[i]) === false) out.add(s.slice(0, i) + VOICE[s[i]] + s.slice(i + 1));
  if (s.length >= 2 && s.endsWith("う") && ORow.includes(s[s.length - 2]) || s.endsWith("ゅう")) out.add(s.slice(0, -1));
  else if (ORow.includes(s[s.length - 1]) || s.endsWith("ゅ")) out.add(s + "う");
  if (s.endsWith("つ")) out.add(s.slice(0, -1) + "ち"); else if (s.endsWith("ち")) out.add(s.slice(0, -1) + "つ");
  if (s.endsWith("く")) out.add(s.slice(0, -1) + "き"); else if (s.endsWith("き") && s.length > 1) out.add(s.slice(0, -1) + "く");
  if (s.includes("ゅ")) out.add(s.replace("ゅ", "ょ")); else if (s.includes("ょ")) out.add(s.replace("ょ", "ゅ"));
  const gem = /[くつちき](?=[かきくけこさしすせそたちつてとぱぴぷぺぽ])/;   // がくせい → がっせい (学校 がっこう kabi)
  if (gem.test(s) && !s.includes("っ")) out.add(s.replace(gem, "っ"));
  if (s.includes("っ")) { out.add(s.replace("っ", "つ")); out.add(s.replace("っ", "く")); }
  if (s.endsWith("ん") && s.length > 2) out.add(s.slice(0, -1));
  out.delete(s);
  return [...out].filter(x => x && !/^[ぁぃぅぇぉっゃゅょんー]/.test(x)).map(x => kata ? toKata(x) : x);
}

// ---------------- Kanji ----------------
const readingsOf = k => k.kun.length ? k.on.join("・") + " ／ " + k.kun.join("・") : k.on.join("・");
const ALL_READ = new Set(KANJI.map(readingsOf));
// tp: k2h (kanji → o'qilish), h2k (o'qilish → kanji), p2k (rasm+ma'no → kanji), k2m (kanji → ma'no)
export function similarKanji(k, tp) {
  const [vis, rd, mn] = SK[KIDX[k.id]] || [[], [], []];
  const lists = tp === "k2h" ? [rd, vis] : tp === "h2k" ? [vis, rd] : tp === "p2k" ? [vis, mn] : [mn, vis];
  return interleave(lists).map(id => KMAP[id]).filter(Boolean);
}
// k2h uchun soxta o'qilishlar: to'g'ri o'qilishlardan BIRINI ozgina buzadi (にち・じつ ／ ひ → にち・じつ ／ び)
export function fakeKanjiReadings(k, n) {
  const res = [], right = readingsOf(k), all = [...k.on.map(r => ["on", r]), ...k.kun.map(r => ["kun", r])];
  for (const [kind, r] of shuffle(all)) {
    const stem = r.split("(")[0], tail = r.slice(stem.length);
    for (const m of shuffle(mutateKana(stem))) {
      if (res.length >= n) break;
      const nr = m + tail;
      if (k.on.includes(nr) || k.kun.includes(nr)) continue;
      const kk = { on: kind === "on" ? k.on.map(x => x === r ? nr : x) : k.on, kun: kind === "kun" ? k.kun.map(x => x === r ? nr : x) : k.kun };
      const txt = readingsOf(kk);
      if (txt !== right && !ALL_READ.has(txt) && !res.includes(txt)) { res.push(txt); break; }
    }
    if (res.length >= n) break;
  }
  return res;
}

// ---------------- So'zlar ----------------
// mode: w2m (so'z → ma'no), m2w (ma'no → so'z), k2r (kanji → o'qilish)
export function similarVocab(v, mode) {
  const e = SV[VIDX[v.id]]; if (!e) return [];
  const [sem, kana] = e;
  const lists = mode === "sem" ? [sem] : mode === "w2m" ? [sem, kana] : [kana, sem];
  return interleave(lists).map(i => VOCAB[i]).filter(Boolean);
}
export const vocabPos = v => (SV[VIDX[v.id]] || [])[2] || "noun";
const ALL_KANA = new Set(VOCAB.map(v => v.kana));
export function fakeVocabReadings(v, n) {
  return shuffle(mutateKana(v.kana)).filter(x => !ALL_KANA.has(x) && !v.alt.includes(x)).slice(0, n);
}

// ---------------- Gaplar ----------------
export const similarSentences = s => (SS[SIDX[s.id]] || []).map(i => SENTENCES[i]).filter(Boolean);
const PUNCT = /[。？！、?!]+$/;
// almashtirilmaydigan yordamchi so'zlar (ma'noli variant bermaydi)
const FUNC = new Set(["とても", "はい", "いいえ", "ええ", "それから", "そして", "でも", "あのう", "そう", "よく", "すこし", "あまり", "ぜんぜん",
  "だいたい", "たくさん", "もう", "まだ", "いっしょに", "ちょっと", "どうも", "そうですか", "じゃ", "ありがとう", "すみません", "どうぞ"]);
const VEND = [["ませんでした", "ました", "ません", "ます"], ["ましょう", "ます", "ません"], ["でした", "です", "じゃありません"], ["じゃありません", "です", "でした"]];
// Gapdagi bitta detalni o'zgartirgan variantlar. opt: { particleSwaps: s => [chunks...], maxL, isSyn(a,b) }
export function sentenceVariants(s, opt = {}) {
  const maxL = opt.maxL || 99, out = { tense: [], word: [], part: [] };
  s.chunks.forEach((c, i) => {
    // 1) zamon / bo'lishsizlik: いきます ↔ いきました ↔ いきません ↔ いきませんでした, です ↔ でした ↔ じゃありません
    const m = c.match(/^(.*?)(ませんでした|ました|ません|ましょう|ます|でした|です|じゃありません)([かね]?)([。？、！?!]*)$/);
    if (m) {
      const forms = m[2] === "ます" ? ["ました", "ません", "ませんでした"] : m[2] === "ました" ? ["ます", "ませんでした", "ません"]
        : m[2] === "ません" ? ["ます", "ませんでした", "ました"] : m[2] === "ませんでした" ? ["ました", "ません", "ます"]
        : m[2] === "ましょう" ? ["ます", "ました"] : m[2] === "です" ? ["でした", "じゃありません"] : m[2] === "でした" ? ["です", "じゃありませんでした"] : ["です", "でした"];
      // がくせいじゃ ありません → faqat ありませんでした ("じゃ あります" degan noto'g'ri shakl chiqmasin)
      const neg = /(じゃ|では)\s*あり$/.test(m[1]) || (i > 0 && /(じゃ|では)\s*$/.test(s.chunks[i - 1]) && m[1] === "あり");
      forms.filter(f => !neg || f.startsWith("ません")).forEach(f => { const ch = s.chunks.slice(); ch[i] = m[1] + f + m[3] + m[4]; out.tense.push(ch); });
    }
    // 2) bitta so'zni ma'nosi yaqin boshqa so'zga almashtirish (いきます → きます, きのう → きょう)
    const core = c.replace(PUNCT, ""), punct = c.slice(core.length);
    const hit = VOCAB.find(v => v.kana === core || v.kanji === core) ||
      VOCAB.find(v => v.kana.endsWith("ます") && v.kana.length > 3 && core.startsWith(v.kana.slice(0, -2)) && /^(ます|ました|ません|ませんでした|ましょう|ませんか|ますか|ましたか|ませんでしたか)$/.test(core.slice(v.kana.length - 2)));
    if (hit && !FUNC.has(hit.kana) && !/^(は|も|の|を|に|へ|で|と|が|や|か|から|まで|より|ね|よ|だけ|ぐらい|くらい|ごろ)$/.test(core)) {
      const isVerb = hit.kana.endsWith("ます") && core !== hit.kana && core !== hit.kanji;
      for (const w of similarVocab(hit, "sem")) {
        if (out.word.length >= 6) break;
        if (w.l > maxL || w.uz === hit.uz || FUNC.has(w.kana) || (opt.isSyn && opt.isSyn(w.kana, hit.kana))) continue;
        if (vocabPos(w) !== vocabPos(hit)) continue;
        // faqat o'zaro yaqin so'zlar (わたし ↔ あなた, きのう ↔ きょう), tasodifiy "o'xshash"lar emas
        if (!(SV[VIDX[w.id]] || [[]])[0].slice(0, 8).includes(VIDX[hit.id])) continue;
        let rep;
        if (isVerb) { if (!w.kana.endsWith("ます")) continue; rep = w.kana.slice(0, -2) + core.slice(hit.kana.length - 2); }
        else rep = (core === hit.kanji && w.kanji) ? w.kanji : w.kana;
        const ch = s.chunks.slice(); ch[i] = rep + punct; out.word.push(ch);
      }
    }
  });
  if (opt.particleSwaps) out.part = opt.particleSwaps(s);
  // har turdan navbat bilan: zamon, so'z, ko'makchi, ...
  return interleave([shuffle(out.tense), shuffle(out.word), shuffle(out.part)].map((l, j) => l.map(ch => ({ j, ch })))).map(x => x.ch);
}
