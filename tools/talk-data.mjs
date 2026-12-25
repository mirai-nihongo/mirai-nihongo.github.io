// Ovozli suhbat uchun mavzular ma'lumoti (so'z va grammatika) -> bot/worker.src.js dagi TK qatori.
// Ishga tushirish: node tools/talk-data.mjs  (lug'at yoki grammatika o'zgarsa)
import fs from "fs";
import { VOCAB, LESSONS } from "../vocab-data.js";
import { GRAMMAR } from "../sentence-data.js";
const strip = s => s.replace(/\(joy\)/g, "(place)").replace(/\(odam\)/g, "(person)").replace(/\(vaqt\)/g, "(time)").replace(/\(transport\)/g, "(vehicle)").replace(/N\(vosita\)/g, "N(tool)").replace(/「so'z」/g, "「word」")
  .replace(/\(haqida \/ kimniki\)/g, "(about / whose)").replace(/\(…niki\)/g, "(possession)").replace(/na-sifat/g, "na-adj").replace(/い-sifat/g, "い-adj").replace(/な-sifat/g, "な-adj").replace(/Sifat/g, "Adj").replace(/＋ son ＋ fe'l/g, "＋ counter ＋ verb").replace(/Muddat/g, "Period").replace(/＋ inkor/g, "＋ negative");
const TK = LESSONS.map(l => [VOCAB.filter(v => v.l === l).map(v => v.kana + (v.kanji ? `(${v.kanji})` : "")).join("、"), GRAMMAR[l].map(g => strip(g.p)).join(" | ")]);
for (const f of ["bot/worker.src.js", "bot/worker.js"]) {
  const s = fs.readFileSync(f, "utf8");
  if (!/^const TK = .*$/m.test(s)) { console.log(f, "TK qatori yo'q"); continue; }
  fs.writeFileSync(f, s.replace(/^const TK = .*$/m, () => "const TK = " + JSON.stringify(TK) + ";"));
}
console.log(JSON.stringify(TK).length, "belgi");
