// MIRAI Telegram bot — Cloudflare Worker (bepul). Yashirin sozlama: BOT_TOKEN.
// • /tg     — Telegram webhook: /start, /on, /stop, /help — bir zumda javob
// • /ping   — sayt xabar/so'rov yuborganda chaqiradi: oflayn foydalanuvchiga darhol bildirishnoma
// • cron    — har daqiqada: o'qilmagan xabarlar, do'stlik so'rovlari, Mini App ulanishlari, eslatmalar
// • /talk   — ovozli suhbat uchun bir martalik ruxsatnoma (yashirin sozlama: GEMINI_KEY; yo'q bo'lsa bo'lim saytda ko'rinmaydi)
// • /setup  — bir marta: webhook, menyu tugmasi, buyruqlarni o'rnatadi
const API_KEY = "AIzaSyBTOHbFPMPa9v-y9WAW5qSF8ibftyscTK4", PROJECT = "kanji-dojo-a6cd7";
const SITE = "https://mirai-nihongo.github.io/", BOT_EMAIL = "mirai-bot@kanjidojo.app";
const REMIND_HOUR = 19, TZ_OFF = 5 * 3600e3;
const KJ = [["日","kun, quyosh","にち、じつ","ひ","日曜日","にちようび","yakshanba"],["月","oy","げつ、がつ","つき","月曜日","げつようび","dushanba"],["火","olov","か","ひ","火曜日","かようび","seshanba"],["水","suv","すい","みず","水曜日","すいようび","chorshanba"],["木","daraxt","もく","き","木曜日","もくようび","payshanba"],["金","oltin, pul","きん","かね","金曜日","きんようび","juma"],["土","yer, tuproq","ど","つち","土曜日","どようび","shanba"],["山","tog'","さん","やま","富士山","ふじさん","Fudzi tog'i"],["川","daryo","せん","かわ","小川","おがわ","soy, ariq"],["田","sholipoya, dala","でん","た","田中","たなか","Tanaka (familiya)"],["一","bir","いち","ひと(つ)","一つ","ひとつ","bitta"],["二","ikki","に","ふた(つ)","二つ","ふたつ","ikkita"],["三","uch","さん","みっ(つ)","三月","さんがつ","mart"],["四","to'rt","し","よん、よっ(つ)","四月","しがつ","aprel"],["五","besh","ご","いつ(つ)","五つ","いつつ","beshta"],["六","olti","ろく","むっ(つ)","六つ","むっつ","oltita"],["七","yetti","しち","なな","七月","しちがつ","iyul"],["八","sakkiz","はち","やっ(つ)","八つ","やっつ","sakkizta"],["九","to'qqiz","きゅう、く","ここの(つ)","九月","くがつ","sentyabr"],["十","o'n","じゅう","とお","十日","とおか","10-kun / 10 kun"],["百","yuz","ひゃく","","三百","さんびゃく","uch yuz"],["千","ming","せん","","千円","せんえん","ming iyen"],["万","o'n ming","まん","","一万円","いちまんえん","o'n ming iyen"],["円","iyen; doira","えん","まる(い)","百円","ひゃくえん","yuz iyen"],["学","o'qish, bilim","がく","まな(ぶ)","学生","がくせい","talaba"],["生","hayot, tug'ilmoq","せい、しょう","い(きる)、う(まれる)","先生","せんせい","o'qituvchi"],["先","oldin, oldingi","せん","さき","先月","せんげつ","o'tgan oy"],["会","uchrashmoq","かい","あ(う)","会社","かいしゃ","kompaniya"],["社","kompaniya, jamiyat","しゃ","","会社","かいしゃ","kompaniya"],["員","xodim, a'zo","いん","","会社員","かいしゃいん","kompaniya xodimi"],["医","tibbiyot, shifo","い","","医者","いしゃ","shifokor"],["者","kishi, odam","しゃ","もの","医者","いしゃ","shifokor"],["本","kitob, asos","ほん","もと","日本","にほん","Yaponiya"],["中","o'rta, ichida","ちゅう","なか","中国","ちゅうごく","Xitoy"],["国","mamlakat","こく","くに","外国","がいこく","chet el"],["人","odam","じん、にん","ひと","日本人","にほんじん","yapon"],["今","hozir","こん","いま","今日","きょう","bugun"],["朝","ertalab","ちょう","あさ","毎朝","まいあさ","har ertalab"],["昼","tush payti, kunduz","ちゅう","ひる","昼ごはん","ひるごはん","tushlik"],["晩","kechqurun","ばん","","今晩","こんばん","bu kecha"],["時","vaqt, soat","じ","とき","時間","じかん","vaqt"],["分","daqiqa; bo'lmoq","ふん、ぶん","わ(かる)","五分","ごふん","5 daqiqa"],["半","yarim","はん","","三時半","さんじはん","soat 3:30"],["午","peshin (tush)","ご","","午前","ごぜん","tushgacha, AM"],["前","old, oldin","ぜん","まえ","午前","ごぜん","tushgacha, AM"],["後","keyin, orqa","ご、こう","あと、うし(ろ)","午後","ごご","tushdan keyin, PM"],["休","dam olmoq","きゅう","やす(む)","休み","やすみ","dam olish"],["毎","har (bir)","まい","","毎日","まいにち","har kuni"],["何","nima","か","なに、なん","何時","なんじ","soat necha"],["行","bormoq","こう","い(く)","行く","いく","bormoq"],["来","kelmoq","らい","く(る)","来年","らいねん","kelasi yil"],["校","maktab","こう","","学校","がっこう","maktab"],["週","hafta","しゅう","","来週","らいしゅう","kelasi hafta"],["去","o'tgan, ketmoq","きょ","さ(る)","去年","きょねん","o'tgan yil"],["年","yil","ねん","とし","今年","ことし","bu yil"],["駅","bekat, vokzal","えき","","駅員","えきいん","bekat xodimi"],["電","elektr","でん","","電車","でんしゃ","elektropoyezd"],["車","mashina, arava","しゃ","くるま","電車","でんしゃ","elektropoyezd"],["自","o'z","じ","","自分","じぶん","o'zi"],["転","aylanmoq; yiqilmoq","てん","ころ(ぶ)","自転車","じてんしゃ","velosiped"],["動","harakatlanmoq","どう","うご(く)","自動車","じどうしゃ","avtomobil"],["高","baland; qimmat","こう","たか(い)","高校","こうこう","litsey (o'rta maktab)"],["安","arzon; xotirjam","あん","やす(い)","安い","やすい","arzon"],["大","katta","だい、たい","おお(きい)","大学","だいがく","universitet"],["小","kichik","しょう","ちい(さい)、こ","小学校","しょうがっこう","boshlang'ich maktab"],["新","yangi","しん","あたら(しい)","新聞","しんぶん","gazeta"],["古","eski","こ","ふる(い)","古い","ふるい","eski"],["青","ko'k","せい","あお(い)","青い","あおい","ko'k"],["白","oq","はく","しろ(い)","白い","しろい","oq"],["赤","qizil","せき","あか(い)","赤ちゃん","あかちゃん","chaqaloq"],["黒","qora","こく","くろ(い)","黒い","くろい","qora"],["上","yuqori, ust","じょう","うえ","上手","じょうず","usta, mohir"],["下","past, ost","か、げ","した","下さい","ください","bering, iltimos"],["父","ota","ふ","ちち","お父さん","おとうさん","ota"],["母","ona","ぼ","はは","お母さん","おかあさん","ona"],["子","bola","し","こ","子ども","こども","bola"],["手","qo'l","しゅ","て","上手","じょうず","usta, mohir"],["好","yoqtirmoq","こう","す(き)","好き","すき","yoqadi"],["主","asosiy; xo'jayin","しゅ","おも","主人","しゅじん","eri, xo'jayin"],["肉","go'sht","にく","","肉","にく","go'sht"],["魚","baliq","ぎょ","さかな","金魚","きんぎょ","oltin baliq"],["食","yemoq","しょく","た(べる)","食べ物","たべもの","ovqat"],["飲","ichmoq","いん","の(む)","飲み物","のみもの","ichimlik"],["物","narsa, buyum","ぶつ、もつ","もの","買い物","かいもの","xarid"],["近","yaqin","きん","ちか(い)","近い","ちかい","yaqin"],["間","oraliq, vaqt","かん","あいだ、ま","時間","じかん","vaqt"],["右","o'ng","う、ゆう","みぎ","右手","みぎて","o'ng qo'l"],["左","chap","さ","ひだり","左手","ひだりて","chap qo'l"],["外","tashqari","がい","そと","外国人","がいこくじん","chet ellik"],["男","erkak","だん","おとこ","男の人","おとこのひと","erkak kishi"],["女","ayol","じょ","おんな","女の子","おんなのこ","qizcha"],["犬","it","けん","いぬ","子犬","こいぬ","kuchukcha"],["書","yozmoq","しょ","か(く)","辞書","じしょ","lug'at"],["聞","eshitmoq, so'ramoq","ぶん","き(く)","新聞","しんぶん","gazeta"],["読","o'qimoq","どく","よ(む)","読書","どくしょ","kitob o'qish"],["見","ko'rmoq","けん","み(る)","見物","けんぶつ","tomosha"],["話","gapirmoq; hikoya","わ","はな(す)、はなし","電話","でんわ","telefon"],["買","sotib olmoq","ばい","か(う)","買い物","かいもの","xarid"],["起","turmoq, uyg'onmoq","き","お(きる)","起きる","おきる","uyg'onmoq"],["帰","qaytmoq","き","かえ(る)","帰国","きこく","vatanga qaytish"],["友","do'st","ゆう","とも","友達","ともだち","do'st"],["達","yetmoq; …lar","たつ","(だち)","友達","ともだち","do'st"],["茶","choy","ちゃ、さ","","お茶","おちゃ","choy"],["酒","sake, spirtli ichimlik","しゅ","さけ","お酒","おさけ","sake"],["写","nusxa olmoq, suratga olmoq","しゃ","うつ(す)","写真","しゃしん","fotosurat"],["真","haqiqiy, rost","しん","ま","写真","しゃしん","fotosurat"],["紙","qog'oz","し","かみ","手紙","てがみ","xat"],["映","aks etmoq","えい","うつ(る)","映画","えいが","kino"],["画","rasm","が、かく","","映画","えいが","kino"],["店","do'kon","てん","みせ","店員","てんいん","sotuvchi"],["英","Angliya; a'lo","えい","","英語","えいご","ingliz tili"],["語","til, so'z","ご","","日本語","にほんご","yapon tili"]];

let TOKEN = "", ID_TOKEN = "", ID_EXP = 0;
const enc8 = s => new TextEncoder().encode(s);
async function hmac(key, data) {
  const k = await crypto.subtle.importKey("raw", typeof key === "string" ? enc8(key) : key, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return new Uint8Array(await crypto.subtle.sign("HMAC", k, enc8(data)));
}
const hex = b => [...b].map(x => x.toString(16).padStart(2, "0")).join("");
const b64u = b => btoa(String.fromCharCode(...b)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const h = s => String(s ?? "").replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));

// ---------- Telegram ----------
async function tg(method, body) {
  if (globalThis.__TGMOCK) return globalThis.__TGMOCK(method, body);
  const r = await fetch(`https://api.telegram.org/bot${TOKEN}/${method}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body || {}) });
  return r.json();
}
const appBtn = (text, path = "") => ({ text, web_app: { url: SITE + (path ? "?go=" + encodeURIComponent(path) : "") } });
const send = (chat, text, buttons) => tg("sendMessage", { chat_id: chat, text, parse_mode: "HTML", disable_web_page_preview: true,
  ...(buttons ? { reply_markup: { inline_keyboard: buttons } } : {}) });

// ---------- Firestore REST ----------
async function login() {
  if (ID_TOKEN && Date.now() < ID_EXP) return;
  const pass = b64u(await hmac(TOKEN, "mirai-firebase-bot"));
  const r = await fetch(`${globalThis.__AUTH || "https://identitytoolkit.googleapis.com"}/v1/accounts:signInWithPassword?key=${API_KEY}`, {
    method: "POST", headers: { "Content-Type": "application/json", Referer: SITE },
    body: JSON.stringify({ email: BOT_EMAIL, password: pass, returnSecureToken: true }) });
  const j = await r.json();
  if (!j.idToken) throw new Error("Firebase login: " + JSON.stringify(j.error || j));
  ID_TOKEN = j.idToken; ID_EXP = Date.now() + 50 * 60e3;
}
const ROOT = `projects/${PROJECT}/databases/(default)/documents`, BASE = `${globalThis.__FS || "https://firestore.googleapis.com"}/v1/${ROOT}`;
async function fsReq(url, opt = {}) {
  const r = await fetch(url, { ...opt, headers: { Authorization: "Bearer " + ID_TOKEN, "Content-Type": "application/json", Referer: SITE } });
  if (r.status === 404) return null;
  const j = await r.json();
  if (!r.ok) throw new Error(`Firestore ${r.status}: ${JSON.stringify(j.error || j)}`);
  return j;
}
function dec(v) {
  if (!v) return null;
  if ("stringValue" in v) return v.stringValue;
  if ("integerValue" in v) return Number(v.integerValue);
  if ("doubleValue" in v) return v.doubleValue;
  if ("booleanValue" in v) return v.booleanValue;
  if ("nullValue" in v) return null;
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
  if (v.__ts) return { timestampValue: new Date(v.__ts).toISOString() };
  return { mapValue: { fields: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, enc(x)])) } };
}
const docOut = d => ({ id: d.name.split("/").pop(), ...decF(d.fields || {}) });
const getDoc = async path => { const d = await fsReq(`${BASE}/${path}`); return d ? docOut(d) : null; };
async function list(coll) {
  const out = []; let page = "";
  do {
    const j = await fsReq(`${BASE}/${coll}?pageSize=300${page ? "&pageToken=" + page : ""}`);
    (j && j.documents || []).forEach(d => out.push(docOut(d)));
    page = j && j.nextPageToken;
  } while (page);
  return out;
}
// coll ichida field > val bo'lgan hujjatlar (kam o'qish: faqat yangi o'zgarishlar)
async function since(coll, field, val) {
  const j = await fsReq(`${BASE}:runQuery`, { method: "POST", body: JSON.stringify({ structuredQuery: {
    from: [{ collectionId: coll }], where: { fieldFilter: { field: { fieldPath: field }, op: "GREATER_THAN", value: enc(val) } }, limit: 200 } }) });
  return (j || []).filter(x => x.document).map(x => docOut(x.document));
}
async function getMany(coll, ids) {
  ids = [...new Set(ids)]; if (!ids.length) return {};
  const j = await fsReq(`${BASE}:batchGet`, { method: "POST", body: JSON.stringify({ documents: ids.map(id => `${ROOT}/${coll}/${id}`) }) });
  return Object.fromEntries((j || []).filter(x => x.found).map(x => { const d = docOut(x.found); return [d.id, d]; }));
}
async function setDoc(path, data) {
  const mask = Object.keys(data).map(k => "updateMask.fieldPaths=" + encodeURIComponent("`" + k + "`")).join("&");
  return fsReq(`${BASE}/${path}?${mask}`, { method: "PATCH", body: JSON.stringify({ fields: Object.fromEntries(Object.entries(data).map(([k, v]) => [k, enc(v)])) }) });
}
const delDoc = path => fsReq(`${BASE}/${path}`, { method: "DELETE" });

const tashDay = (t = Date.now()) => new Date(t + TZ_OFF).toISOString().slice(0, 10);
const online = u => !!u && u.on === true && Date.now() - (u.lastSeen || 0) < 3 * 60e3;

async function checkInit(init) {
  try {
    const p = new URLSearchParams(init), hash = p.get("hash"); p.delete("hash");
    const dcs = [...p.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([k, v]) => `${k}=${v}`).join("\n");
    const secret = await hmac("WebAppData", TOKEN);
    if (hex(await hmac(secret, dcs)) !== hash) return null;
    if (Date.now() / 1000 - Number(p.get("auth_date")) > 86400 * 2) return null;
    return JSON.parse(p.get("user"));
  } catch (e) { return null; }
}

const WELCOME = `🌸 <b>MIRAI 未来</b> — yapon tilini o'rganish sayti botiga xush kelibsiz!

• Pastdagi <b>MIRAI</b> tugmasi saytni shu yerning o'zida ochadi
• Saytga kirsangiz, hisobingiz shu Telegram bilan avtomatik bog'lanadi
• Shundan keyin yangi xabarlar va do'stlik so'rovlari shu yerga keladi
• Kunlik eslatma faqat siz ruxsat bersangiz keladi

/eslatma — har kuni qaysi vaqtda eslatishimni o'zingiz tanlang ⏰
/parol — parolni unutdingizmi? Tiklash kodi oling
/stop — hamma bildirishnomalarni o'chirish · /help — yordam`;

// was: avvalgi bog'lanish. Mini App har ochilganda qayta ulanadi, shunda /stop bekor bo'lib ketmasin
async function linkUser(uid, from, was) {
  const u = await getDoc(`users/${uid}`);
  if (!u) return null;
  await setDoc(`tgusers/${uid}`, { chat: from.id, tgName: [from.first_name, from.last_name].filter(Boolean).join(" "), on: was && was.chat === from.id && was.on === false ? false : true, at: Date.now() });
  return u;
}

// ---------- Telegram buyruqlari (webhook) ----------
// ---------- Parolni tiklash ----------
const CODE_ABC = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const newCode = () => [...crypto.getRandomValues(new Uint32Array(8))].map(x => CODE_ABC[x % CODE_ABC.length]).join("");
const FORGOT = SITE + "#/forgot";
async function adminChat() {
  const un = await getDoc("usernames/kenjayev"); if (!un) return null;
  const tus = (await list("tgusers")).filter(t => t.chat);
  const us = await getMany("users", tus.map(t => t.id));
  const t = tus.find(t => us[t.id] && us[t.id].username_lc === "kenjayev");
  return t ? t.chat : null;
}
async function issueCode(lc) {
  const un = await getDoc(`usernames/${lc}`); if (!un) return null;
  const code = newCode();
  await setDoc(`resets/${lc}`, { uid: un.uid, code, exp: { __ts: Date.now() + 864e5 }, at: Date.now() });
  await delDoc(`resetReq/${lc}`).catch(() => {});
  return code.slice(0, 4) + "-" + code.slice(4);
}
const codeMsg = (lc, code) => `🔑 <b>${h(lc)}</b> uchun tiklash kodi:\n\n<code>${code}</code>\n\nKod 24 soat amal qiladi. Saytda «Parolni unutdim» → «2. Kodni kiritish» bo'limiga login, shu kod va yangi parolni kiriting. Natijalaringiz saqlanib qoladi.`;
const codeBtn = [[{ text: "🔐 Parolni tiklash sahifasi", url: FORGOT }]];
// /parol — Telegram hisobga ulangan bo'lsa kod darhol, aks holda admin tasdiqlaydi
async function onParol(m, lcArg) {
  const chat = m.chat.id;
  const mine = (await list("tgusers")).filter(x => x.chat === chat);
  const us = await getMany("users", mine.map(x => x.id));
  const linked = Object.values(us).filter(u => !u.moved && !u.disabled).map(u => u.username_lc).filter(Boolean);
  let lc = (lcArg || "").trim().toLowerCase().replace(/^@/, "");
  if (!lc && linked.length === 1) lc = linked[0];
  if (!lc) {
    await setDoc(`botsubs/${chat}`, { await: "parol" });
    return send(chat, "🔑 <b>Parolni tiklash</b>\nSaytdagi loginingizni yozing (masalan: <code>aziza</code>).");
  }
  if (!/^[a-z0-9_.]{3,20}$/.test(lc)) return send(chat, "⚠️ Login noto'g'ri. Qaytadan /parol deb yozing.");
  const un = await getDoc(`usernames/${lc}`);
  if (!un) return send(chat, `⚠️ <b>${h(lc)}</b> degan foydalanuvchi topilmadi. Loginni tekshirib, qaytadan /parol deb yozing.`);
  if (linked.includes(lc)) {                       // Telegram shu hisobga ulangan — shaxs tasdiqlangan
    const code = await issueCode(lc);
    return send(chat, codeMsg(lc, code), codeBtn);
  }
  const prev = await getDoc(`tgreset/${lc}`);
  if (prev && Date.now() - prev.at < 30 * 60e3) return send(chat, "⏳ So'rovingiz allaqachon adminga yuborilgan. Tez orada kod shu yerga keladi.");
  const adm = await adminChat();
  if (!adm) return send(chat, `Admin hozir botga ulanmagan. Iltimos, Telegramda @kfurqatt ga yozing.`);
  const name = [m.from.first_name, m.from.last_name].filter(Boolean).join(" ");
  await setDoc(`tgreset/${lc}`, { chat, name, user: m.from.username || "", at: Date.now() });
  await tg("sendMessage", { chat_id: adm, parse_mode: "HTML",
    text: `🔑 <b>Parol tiklash so'rovi</b>\nLogin: <b>${h(lc)}</b>\nTelegram: ${h(name)}${m.from.username ? " (@" + h(m.from.username) + ")" : ""}\n\nBu hisob Telegramga ulanmagan — shaxsini tekshirib, kod bering.`,
    reply_markup: { inline_keyboard: [[{ text: "✅ Kod berish", callback_data: "rc_ok:" + lc }, { text: "❌ Rad etish", callback_data: "rc_no:" + lc }]] } });
  return send(chat, "📨 So'rovingiz adminga yuborildi. Admin tasdiqlashi bilan kod shu yerga keladi.");
}
async function onResetCallback(q) {
  const [act, lc] = q.data.split(":");
  const done = txt => tg("editMessageText", { chat_id: q.message.chat.id, message_id: q.message.message_id, text: txt, parse_mode: "HTML" });
  if (act === "rc_adm") {                          // saytdan kelgan so'rov: kod adminga beriladi
    const code = await issueCode(lc);
    await tg("answerCallbackQuery", { callback_query_id: q.id });
    return done(code ? `✅ <b>${h(lc)}</b> uchun kod: <code>${code}</code>\n(24 soat amal qiladi — foydalanuvchiga yuboring)` : "Foydalanuvchi topilmadi.");
  }
  const r = await getDoc(`tgreset/${lc}`);
  await tg("answerCallbackQuery", { callback_query_id: q.id });
  if (!r) return done(`So'rov topilmadi (${h(lc)}).`);
  await delDoc(`tgreset/${lc}`);
  if (act === "rc_no") {
    await send(r.chat, "❌ Admin parol tiklash so'rovingizni rad etdi. Savollar bo'lsa @kfurqatt ga yozing.");
    return done(`❌ <b>${h(lc)}</b> so'rovi rad etildi.`);
  }
  const code = await issueCode(lc);
  if (!code) return done("Foydalanuvchi topilmadi.");
  await send(r.chat, codeMsg(lc, code), codeBtn);
  return done(`✅ <b>${h(lc)}</b> uchun kod ${h(r.name)} ga yuborildi.`);
}

// ---------- Admin: yangilik tarqatish, statistika ----------
async function isAdminChat(chatId) {
  const mine = (await list("tgusers")).filter(x => x.chat === chatId);
  if (!mine.length) return false;
  const us = await getMany("users", mine.map(x => x.id));
  return Object.values(us).some(u => u.username_lc === "kenjayev");
}
async function audience() {          // botni boshlaganlar + saytga ulanganlar (bildirishnoma yoqilgan)
  const [subs, tus] = await Promise.all([list("botsubs"), list("tgusers")]);
  const ids = new Set(subs.filter(x => !x.blocked).map(x => Number(x.id)));
  tus.forEach(t => { if (t.chat) { if (t.on) ids.add(t.chat); else ids.delete(t.chat); } });
  return [...ids];
}
const ADMIN_HELP = `🛡 <b>Admin buyruqlari</b>
/yangilik matn — hammaga yangilik yuborish
yoki: rasm/video/matnni botga yuboring va unga <b>javob</b> (reply) qilib /yangilik yozing — aynan o'sha xabar tarqatiladi
/stat — obunachilar soni
/obunachilar — ularning ro'yxati (ismi, saytdagi logini, eslatma vaqti)`;
async function onAdmin(m, cmd) {
  if (cmd === "/stat") {
    const [subs, tus] = await Promise.all([list("botsubs"), list("tgusers")]);
    return send(m.chat.id, `📊 Botni boshlaganlar: <b>${subs.length}</b> (bloklagan: ${subs.filter(x => x.blocked).length})\nSaytga ulanganlar: <b>${tus.length}</b> (bildirishnoma yoqilgan: ${tus.filter(t => t.on).length})\nYangilik oladiganlar: <b>${(await audience()).length}</b>`);
  }
  if (cmd === "/obunachilar") {
    const [subs, tus] = await Promise.all([list("botsubs"), list("tgusers")]), us = await getMany("users", tus.map(t => t.id));
    const rows = subs.sort((a, b) => (b.at || 0) - (a.at || 0)).map((x, i) => {
      const mine = tus.filter(t => String(t.chat) === String(x.id)), site = mine.map(t => us[t.id] && us[t.id].username).filter(Boolean);
      return `${i + 1}. <a href="tg://user?id=${x.id}">${h(x.name || "Ismsiz")}</a>${x.user ? " @" + h(x.user) : ""}\n     ${site.length ? "🌸 " + h(site.join(", ")) : "saytga ulanmagan"} · ${x.blocked ? "🚫 bloklagan" : mine.length && mine.every(t => !t.on) ? "🔕 o'chirgan" : x.rem && x.rem !== "off" ? "⏰ " + h(x.rem) : "eslatmasiz"}`;
    });
    for (let i = 0; i < rows.length || !i; i += 25) await send(m.chat.id, `👥 <b>Obunachilar</b> (${rows.length})\n\n${rows.slice(i, i + 25).join("\n") || "Hali hech kim yo'q"}`);
    return;
  }
  // /yangilik
  const text = m.text.replace(/^\/yangilik(@\w+)?\s*/, "").trim();
  let src;
  if (m.reply_to_message) src = { chat: m.chat.id, id: m.reply_to_message.message_id };
  else if (text) {
    const r = await send(m.chat.id, "📢 " + h(text));
    src = { chat: m.chat.id, id: r.result.message_id };
  } else return send(m.chat.id, ADMIN_HELP);
  const n = (await audience()).length;
  await setDoc("botmeta/pending", { chat: src.chat, id: src.id, at: Date.now() });
  return tg("sendMessage", { chat_id: m.chat.id, reply_to_message_id: src.id, text: `Yuqoridagi xabar <b>${n}</b> kishiga yuborilsinmi?`, parse_mode: "HTML",
    reply_markup: { inline_keyboard: [[{ text: "✅ Yuborish", callback_data: "bc_yes" }, { text: "❌ Bekor qilish", callback_data: "bc_no" }]] } });
}
async function onCallback(q) {
  await login();
  if (/^rem:/.test(q.data)) return onRemCallback(q);
  if (!(await isAdminChat(q.from.id))) return tg("answerCallbackQuery", { callback_query_id: q.id, text: "Faqat admin uchun" });
  if (/^rc_/.test(q.data)) return onResetCallback(q);
  const p = await getDoc("botmeta/pending");
  await tg("editMessageReplyMarkup", { chat_id: q.message.chat.id, message_id: q.message.message_id, reply_markup: { inline_keyboard: [] } });
  if (q.data !== "bc_yes" || !p) { await tg("answerCallbackQuery", { callback_query_id: q.id, text: "Bekor qilindi" }); return delDoc("botmeta/pending"); }
  await delDoc("botmeta/pending");
  await tg("answerCallbackQuery", { callback_query_id: q.id, text: "Yuborilmoqda…" });
  const ids = await audience();
  let ok = 0, bad = 0;
  for (const id of ids) {
    const r = await tg("copyMessage", { chat_id: id, from_chat_id: p.chat, message_id: p.id,
      reply_markup: { inline_keyboard: [[appBtn("🌸 MIRAI ni ochish")]] } });
    if (r.ok) ok++; else { bad++; if (r.error_code === 403) await setDoc(`botsubs/${id}`, { blocked: true }).catch(() => {}); }
    await new Promise(r => setTimeout(r, 40));
  }
  return send(q.message.chat.id, `✅ Yuborildi: <b>${ok}</b>${bad ? ` · yetmadi: ${bad} (botni bloklaganlar)` : ""}`);
}

async function onUpdate(up) {
  if (up.callback_query) return onCallback(up.callback_query);
  const m = up.message; if (!m || m.chat.type !== "private") return;
  await login();
  await setDoc(`botsubs/${m.chat.id}`, { name: [m.from.first_name, m.from.last_name].filter(Boolean).join(" "), user: m.from.username || "", at: Date.now(), blocked: false }).catch(() => {});
  if (!m.text) return;
  const [cmd, arg] = m.text.trim().split(/\s+/);
  if (cmd === "/parol" || (cmd === "/start" && arg === "parol")) return onParol(m, cmd === "/parol" ? arg : "");
  if (!cmd.startsWith("/")) {
    const sub = await getDoc(`botsubs/${m.chat.id}`);
    if (sub && sub.await === "parol") { await setDoc(`botsubs/${m.chat.id}`, { await: "" }); return onParol(m, cmd); }
    if (sub && sub.await === "rem") { await setDoc(`botsubs/${m.chat.id}`, { await: "" }); return onRem(m.chat.id, m.text.trim()); }
  }
  if (["/yangilik", "/stat", "/obunachilar", "/admin"].includes(cmd.replace(/@\w+$/, ""))) {
    if (!(await isAdminChat(m.chat.id))) return send(m.chat.id, "Bu buyruq faqat admin uchun.");
    return cmd.startsWith("/admin") ? send(m.chat.id, ADMIN_HELP) : onAdmin(m, cmd.replace(/@\w+$/, ""));
  }
  if (cmd === "/start") {
    if (arg && /^[A-Za-z0-9_-]{8,40}$/.test(arg)) {
      const l = await getDoc(`tglink/${arg}`);
      if (l && Date.now() - (l.at || 0) < 3 * 3600e3) {
        const u = await linkUser(l.uid, m.from); await delDoc(`tglink/${arg}`);
        if (u) return send(m.chat.id, `✅ Hisobingiz ulandi: <b>${h(u.username)}</b>\nEndi bildirishnomalar shu yerga keladi.`, [[appBtn("🌸 MIRAI ni ochish")]]);
      }
      return send(m.chat.id, "⚠️ Ulash kodi eskirgan yoki noto'g'ri. Saytdagi tugmani qayta bosing.");
    }
    return send(m.chat.id, WELCOME, [[appBtn("🌸 MIRAI ni ochish")]]);
  }
  if (cmd === "/eslatma" || cmd === "/reminder") return onRem(m.chat.id, m.text.trim().split(/\s+/).slice(1).join(" "));
  if (cmd === "/stop" || cmd === "/on") {
    const mine = (await list("tgusers")).filter(x => x.chat === m.chat.id);
    for (const x of mine) await setDoc(`tgusers/${x.id}`, { on: cmd === "/on" });
    // Kunlik eslatma ham birga o'chadi; /on da avvalgi tanlangan vaqt qaytadi
    const sub = (await getDoc(`botsubs/${m.chat.id}`)) || {}, had = sub.rem && sub.rem !== "off";
    if (cmd === "/stop" && had) await setDoc(`botsubs/${m.chat.id}`, { rem: "off", next: null, was: sub.rem, force: false });
    if (cmd === "/on" && sub.rem === "off" && sub.was) { await setRem(m.chat.id, sub.was); return send(m.chat.id, `🔔 Bildirishnomalar yoqildi. Kunlik eslatma: har kuni <b>${sub.was}</b> da.`, [OFF_ROW]); }
    if (!mine.length && !(cmd === "/stop" && had)) return send(m.chat.id, "Bu Telegram hali hech qaysi hisobga ulanmagan. Pastdagi tugma orqali saytga kiring — hisob avtomatik ulanadi.", [[appBtn("🌸 MIRAI ni ochish")]]);
    return send(m.chat.id, cmd === "/on" ? "🔔 Bildirishnomalar yoqildi." : "🔕 Hamma bildirishnomalar va kunlik eslatma o'chirildi. Qayta yoqish: /on");
  }
  return send(m.chat.id, `ℹ️ <b>Buyruqlar</b>\n/start — boshlash\n/eslatma — har kuni eslatish vaqtini tanlash\n/parol — parolni tiklash kodi olish\n/on — bildirishnomalarni yoqish\n/stop — o'chirish\n\nSaytni ochish uchun pastdagi tugmani bosing.`, [[appBtn("🌸 MIRAI ni ochish")]]);
}

// ---------- Bildirishnomalar ----------
// instant=true (sayt /ping): faqat oflayn qabul qiluvchiga darhol; qolganlari cron'da 45 soniyadan keyin, agar o'qilmagan bo'lsa
async function scan(instant) {
  await login();
  const now = Date.now(), from = now - 15 * 60e3;
  // 1) Mini App orqali ulanishlar
  for (const l of await list("tglink")) {
    if (!l.init) { if (now - (l.at || 0) > 3 * 3600e3) await delDoc(`tglink/${l.id}`); continue; }
    const fromU = await checkInit(l.init);
    if (fromU) {
      const was = await getDoc(`tgusers/${l.uid}`), u = await linkUser(l.uid, fromU, was);
      if (u && (!was || was.chat !== fromU.id)) await send(fromU.id, `✅ Hisobingiz ulandi: <b>${h(u.username)}</b>\nYangi xabarlar va do'stlik so'rovlari shu yerga keladi. Kunlik eslatmani o'zingiz yoqasiz: /eslatma\nHammasini o'chirish: /stop`);
    }
    await delDoc(`tglink/${l.id}`);
  }
  // 1b) saytdan "parolni unutdim" so'rovlari → adminga Telegramda
  const reqs = await since("resetReq", "at", from);
  if (reqs.length) {
    const seen = (await getDoc("botmeta/resetreq")) || {};
    const fresh = reqs.filter(r => r.at > (seen.last || 0));
    if (fresh.length) {
      const adm = await adminChat();
      if (adm) for (const r of fresh) await tg("sendMessage", { chat_id: adm, parse_mode: "HTML",
        text: `🔑 <b>Saytdan parol tiklash so'rovi</b>\nLogin: <b>${h(r.lc)}</b>\nIzoh: ${h(r.note)}`,
        reply_markup: { inline_keyboard: [[{ text: "🔑 Kod yaratish", callback_data: "rc_adm:" + r.lc }]] } });
      await setDoc("botmeta/resetreq", { last: Math.max(...fresh.map(r => r.at)) });
    }
  }
  // 2) yangi xabarlar va so'rovlar
  const [chats, frs] = await Promise.all([since("chats", "lastAt", from), since("friends", "at", from)]);
  const cand = [];
  for (const c of chats) { const to = (c.m || []).find(x => x !== c.lastBy); if (to && c.lastBy) cand.push({ type: "msg", to, at: c.lastAt, c }); }
  for (const f of frs) if (f.st === "p") cand.push({ type: "fr", to: f.to, at: f.at, f });
  if (cand.length) {
    const tus = await getMany("tgusers", cand.map(x => x.to));
    const live = cand.filter(x => tus[x.to] && tus[x.to].on);
    if (live.length) {
      const users = await getMany("users", live.flatMap(x => [x.to, x.c ? x.c.lastBy : x.f.from]));
      const sts = await getMany("botstate", live.map(x => x.to));
      const upd = {};
      for (const x of live.sort((a, b) => a.at - b.at)) {
        const t = tus[x.to], st = { ...(sts[x.to] || {}), ...(upd[x.to] || {}) }, base = t.at || 0;
        if (x.type === "msg") {
          const c = x.c, seen = (c.seen || {})[x.to] || 0;
          if (c.lastAt <= Math.max(st.msg || 0, base, seen)) continue;
          if (instant ? online(users[x.to]) : now - c.lastAt < 45e3 && online(users[x.to])) continue;   // saytda bo'lsa — kutamiz
          const o = users[c.lastBy] || {};
          await send(t.chat, `✉️ <b>${h(o.username || "?")}</b>${o.username_lc === "kenjayev" ? " (admin)" : ""}:\n${h(c.last)}`, [[appBtn("💬 Javob yozish", "/chat/" + c.id)]]);
          (upd[x.to] = upd[x.to] || {}).msg = c.lastAt;
        } else {
          if (x.f.at <= Math.max(st.fr || 0, base)) continue;
          const o = users[x.f.from] || {};
          await send(t.chat, `👥 <b>${h(o.username || "?")}</b> sizga do'stlik so'rovini yubordi.`, [[appBtn("✅ Ko'rish", "/friends")]]);
          (upd[x.to] = upd[x.to] || {}).fr = x.f.at;
        }
      }
      for (const [uid, d] of Object.entries(upd)) await setDoc(`botstate/${uid}`, d);
    }
  }
}

// ---------- Shaxsiy eslatma: har kim o'z vaqtini tanlaydi (/eslatma) ----------
// botsubs/{chat}: rem "HH:MM" | "off", next — keyingi eslatma vaqti (ms). Cron faqat vaqti kelganlarni o'qiydi.
const REM_TIMES = ["07:00", "08:00", "12:00", "15:00", "18:00", "19:00", "20:00", "21:00", "22:00"];
function parseHM(str) {
  const m = String(str || "").trim().replace(/[.\-\s]/g, ":").match(/^(\d{1,2})(?::(\d{2}))?$/);
  if (!m) return null;
  const H = +m[1], M = +(m[2] || 0);
  return H < 24 && M < 60 ? `${String(H).padStart(2, "0")}:${String(M).padStart(2, "0")}` : null;
}
function nextAt(hm, after = Date.now()) {           // Toshkent vaqti bo'yicha keyingi HH:MM
  const [H, M] = hm.split(":").map(Number), loc = new Date(after + TZ_OFF);
  let t = Date.UTC(loc.getUTCFullYear(), loc.getUTCMonth(), loc.getUTCDate(), H, M) - TZ_OFF;
  if (t <= after) t += 864e5;
  return t;
}
// Har bir eslatma ostida turadi: bir bosishda o'chadi yoki vaqti o'zgaradi
const OFF_ROW = [{ text: "🔕 Eslatmani o'chirish", callback_data: "rem:off" }, { text: "⏰ Vaqti", callback_data: "rem:menu" }];
const remKb = cur => [
  ...[REM_TIMES.slice(0, 3), REM_TIMES.slice(3, 6), REM_TIMES.slice(6)].map(row => row.map(x => ({ text: (x === cur ? "✅ " : "") + x, callback_data: "rem:" + x }))),
  [{ text: "✏️ Boshqa vaqt", callback_data: "rem:custom" }, { text: (cur === "off" ? "✅ " : "") + "🔕 O'chirish", callback_data: "rem:off" }],
];
async function remStatus(chat) {
  const sub = await getDoc(`botsubs/${chat}`);
  const cur = sub && sub.rem || "";
  const txt = cur === "off" ? "🔕 Kunlik eslatma o'chirilgan."
    : cur ? `⏰ Har kuni soat <b>${cur}</b> da eslataman (Toshkent vaqti).`
    : "⏰ Hozircha vaqt tanlanmagan — kunlik eslatma yuborilmaydi.";
  return { cur, text: `${txt}\n\nQaysi vaqtda eslatay? Tugmani bosing yoki vaqtni yozing, masalan: <code>/eslatma 20:30</code>` };
}
async function setRem(chat, val) {
  if (val === "off") return setDoc(`botsubs/${chat}`, { rem: "off", next: null, was: "", force: false, asked: Date.now() });
  // force: umumiy bildirishnoma o'chiq bo'lsa ham odam eslatmani o'zi alohida yoqqan
  const mine = (await list("tgusers")).filter(x => String(x.chat) === String(chat));
  await setDoc(`botsubs/${chat}`, { rem: val, next: nextAt(val), was: "", asked: Date.now(), blocked: false, force: mine.length > 0 && mine.every(x => x.on === false) });
}
async function onRem(chat, arg) {
  arg = (arg || "").trim().toLowerCase();
  if (!arg) { const st = await remStatus(chat); return send(chat, st.text, remKb(st.cur)); }
  if (["off", "stop", "o'chir", "ochir", "yo'q", "yoq"].includes(arg)) { await setRem(chat, "off"); return send(chat, "🔕 Kunlik eslatma o'chirildi. Qayta yoqish: /eslatma"); }
  const hm = parseHM(arg);
  if (!hm) return send(chat, "⚠️ Vaqtni tushunmadim. Shunday yozing: <code>/eslatma 20:30</code> yoki <code>/eslatma 8</code>");
  await setRem(chat, hm);
  return send(chat, `✅ Tayyor! Har kuni soat <b>${hm}</b> da eslataman (Toshkent vaqti).\nO'zgartirish: /eslatma · O'chirish: <code>/eslatma off</code>`, [[appBtn("🎯 Hozir mashq qilish")], OFF_ROW]);
}
async function onRemCallback(q) {
  const v = q.data.slice(4), chat = q.message.chat.id;
  if (v === "custom") {
    await setDoc(`botsubs/${chat}`, { await: "rem" });
    await tg("answerCallbackQuery", { callback_query_id: q.id });
    return send(chat, "✏️ Vaqtni yozing (soat:daqiqa), masalan: <code>20:45</code>");
  }
  if (v === "menu") { await tg("answerCallbackQuery", { callback_query_id: q.id }); const st = await remStatus(chat); return send(chat, st.text, remKb(st.cur)); }
  if (v !== "off" && !parseHM(v)) return tg("answerCallbackQuery", { callback_query_id: q.id });
  await setRem(chat, v);
  await tg("answerCallbackQuery", { callback_query_id: q.id, text: v === "off" ? "Eslatma o'chirildi" : `Har kuni ${v} da` });
  const st = await remStatus(chat);
  return tg("editMessageText", { chat_id: chat, message_id: q.message.message_id, text: st.text, parse_mode: "HTML", reply_markup: { inline_keyboard: remKb(st.cur) } });
}
function kanjiMsg() {
  const k = KJ[Math.floor((Date.now() + TZ_OFF) / 864e5) % KJ.length];
  return k ? `\n\n📖 <b>Kunning kanjisi: ${h(k[0])}</b> — ${h(k[1])}\n音: ${h(k[2] || "—")}　訓: ${h(k[3] || "—")}\n${k[4] ? `Misol: ${h(k[4])}（${h(k[5])}）— ${h(k[6])}` : ""}` : "";
}
// 🔥 ketma-ket kunlar: streak va sday (kun raqami) ni sayt yozadi
function streakMsg(us) {
  const d = Math.floor((Date.now() + TZ_OFF) / 864e5), u = us.filter(x => x.streak && x.sday >= d - 1).sort((a, b) => b.streak - a.streak)[0];
  return !u ? "" : u.sday >= d ? `\n\n🔥 <b>${u.streak} kun</b> ketma-ket! Bugungi maqsad bajarilgan.` : `\n\n🔥 <b>${u.streak} kunlik seriyangiz</b> bugun uzilib qolmasin!`;
}
async function dueReminders() {
  const now = Date.now();
  const j = await fsReq(`${BASE}:runQuery`, { method: "POST", body: JSON.stringify({ structuredQuery: {
    from: [{ collectionId: "botsubs" }], where: { fieldFilter: { field: { fieldPath: "next" }, op: "LESS_THAN_OR_EQUAL", value: enc(now) } }, limit: 200 } }) });
  const due = (j || []).filter(x => x.document).map(x => docOut(x.document));
  if (!due.length) return;
  const tus = (await list("tgusers")).filter(t => t.chat);
  const users = await getMany("users", tus.filter(t => due.some(d => String(d.id) === String(t.chat))).map(t => t.id));
  const today = tashDay();
  for (const d of due) {
    const hm = parseHM(d.rem);
    await setDoc(`botsubs/${d.id}`, { next: hm ? nextAt(hm, now) : null });
    if (!hm || d.blocked) continue;
    if (now - d.next > 6 * 3600e3) continue;            // juda eskirgan (bot uzoq ishlamagan) — o'tkazib yuboramiz
    const lk = tus.filter(t => String(t.chat) === String(d.id));
    if (lk.length && lk.every(t => t.on === false) && !d.force) continue;      // saytda yoki /stop bilan o'chirilgan
    const mine = lk.map(t => users[t.id]).filter(Boolean);
    const did = mine.some(u => u.lastDay === today), sk = streakMsg(mine);
    const r = await send(d.id, did
      ? `⏰ <b>Eslatma</b> — bugun allaqachon mashq qildingiz, zo'r! ✅\nYana 5 daqiqa takrorlab qo'ysangiz, yodda yaxshiroq qoladi.${sk}${kanjiMsg()}`
      : `⏰ <b>Yapon tili vaqti!</b>\nKuniga 10 daqiqa ham katta natija beradi 💪${sk}${kanjiMsg()}`, [[appBtn("🎯 Mashq qilish")], OFF_ROW]);
    if (r && r.error_code === 403) await setDoc(`botsubs/${d.id}`, { blocked: true, next: null });
  }
}

// 3) Ruxsat so'rash: 19:00 dan keyin, har kishidan BIR marta. «Ha» demagan odamga kunlik eslatma yuborilmaydi.
// Bepul Worker bir ishga tushishda 50 tagacha so'rov yubora oladi, shuning uchun har daqiqada 12 kishidan.
async function daily() {
  const today = tashDay(), hour = new Date(Date.now() + TZ_OFF).getUTCHours();
  if (hour < REMIND_HOUR) return;
  await login();
  const meta = await getDoc("botmeta/daily");
  if (meta && meta.day === today) return;
  const chats = [...new Set((await list("tgusers")).filter(t => t.on && t.chat).map(t => String(t.chat)))];
  const subs = chats.length ? await getMany("botsubs", chats) : {};
  const wait = chats.filter(c => { const s = subs[c]; return !(s && (s.rem || s.asked || s.blocked)); });
  for (const c of wait.slice(0, 12)) {
    await setDoc(`botsubs/${c}`, { asked: Date.now() });      // avval belgilanadi: xato bo'lsa ham qayta-qayta so'ralmaydi
    const r = await send(c, "⏰ <b>Har kuni mashqni eslatib turaymi?</b>\n\nKuniga bitta xabar: kunning kanjisi va ketma-ket kunlaringiz bilan. Ruxsat bermasangiz, yuborilmaydi.\nKeyin istalgan payt o'chirish yoki vaqtini o'zgartirish mumkin: /eslatma",
      [[{ text: "✅ Ha, har kuni 19:00 da", callback_data: "rem:19:00" }], [{ text: "🕐 Boshqa vaqt", callback_data: "rem:menu" }, { text: "Yo'q, kerak emas", callback_data: "rem:off" }]]);
    if (r && r.error_code === 403) await setDoc(`botsubs/${c}`, { blocked: true });
  }
  if (wait.length <= 12) await setDoc("botmeta/daily", { day: today });
}

async function setup(origin) {
  const secret = hex(await hmac(TOKEN, "webhook")).slice(0, 48);
  const out = {};
  out.webhook = await tg("setWebhook", { url: origin + "/tg", secret_token: secret, allowed_updates: ["message", "callback_query"], drop_pending_updates: false });
  out.menu = await tg("setChatMenuButton", { menu_button: { type: "web_app", text: "MIRAI", web_app: { url: SITE } } });
  out.cmds = await tg("setMyCommands", { commands: [{ command: "start", description: "Boshlash" }, { command: "eslatma", description: "Eslatma vaqtini belgilash ⏰" }, { command: "on", description: "Bildirishnomalarni yoqish" },
    { command: "parol", description: "Parolni tiklash kodi" }, { command: "stop", description: "Bildirishnomalarni o'chirish" }, { command: "help", description: "Yordam" }] });
  return out;
}

let lastPing = 0;
// ---------- Ovozli suhbat (Gemini Live) ----------
// Sayt kalitni hech qachon ko'rmaydi: Worker foydalanuvchini tekshiradi va 1 ta suhbatga yetadigan qisqa muddatli token beradi.
// Ko'rsatma (system instruction) token ichida qulflangan, shuning uchun sayt tomonidan o'zgartirib bo'lmaydi.
const TK = [["わたし(私)、あなた、あのひと(あの人)、あのかた(あの方)、みなさん(皆さん)、せんせい(先生)、きょうし(教師)、がくせい(学生)、かいしゃいん(会社員)、しゃいん(社員)、ぎんこういん(銀行員)、いしゃ(医者)、けんきゅうしゃ(研究者)、エンジニア、だいがく(大学)、びょういん(病院)、だれ、どなた、なんさい(何歳)、はい、いいえ、アメリカ、イギリス、ちゅうごく(中国)、かんこく(韓国)、にほん(日本)、ドイツ、ブラジル、フランス、インド","N1 は N2 です | N1 は N2 じゃ(では) ありません | N1 は N2 ですか | N も N2 です | N1 の N2 | ～さい ／ なんさい (おいくつ) | だれ (どなた) ／ あの ひと (あの かた)"],["これ、それ、あれ、この、その、あの、ほん(本)、じしょ(辞書)、ざっし(雑誌)、しんぶん(新聞)、ノート、てちょう(手帳)、めいし(名刺)、カード、えんぴつ(鉛筆)、ボールペン、シャープペンシル、かぎ(鍵)、とけい(時計)、かさ(傘)、かばん、テレビ、ラジオ、カメラ、コンピューター、くるま(車)、つくえ(机)、いす(椅子)、チョコレート、コーヒー、えいご(英語)、にほんご(日本語)、なん(何)、そう","これ ／ それ ／ あれ | この ／ その ／ あの + N | そうです ／ そうじゃ ありません | S1 か、S2 か | N1 の N2 (about / whose) | N の (possession) | なん"],["ここ、そこ、あそこ、どこ、こちら、そちら、あちら、どちら、きょうしつ(教室)、しょくどう(食堂)、じむしょ(事務所)、かいぎしつ(会議室)、うけつけ(受付)、ロビー、へや(部屋)、トイレ、かいだん(階段)、エレベーター、エスカレーター、くに(国)、かいしゃ(会社)、うち(家)、でんわ(電話)、くつ(靴)、ネクタイ、ワイン、たばこ(煙草)、うりば(売り場)、ちか(地下)、なんがい(何階)、いくら、ひゃく(百)、せん(千)、まん(万)、イタリア、スイス","ここ ／ そこ ／ あそこ ／ どこ | N は (place) です | どこの N | N は いくらですか | くに／かいしゃ は どちらですか"],["おきます(起きます)、ねます(寝ます)、はたらきます(働きます)、やすみます(休みます)、べんきょうします(勉強します)、おわります(終わります)、デパート、ぎんこう(銀行)、ゆうびんきょく(郵便局)、としょかん(図書館)、びじゅつかん(美術館)、あさ(朝)、ひる(昼)、ばん(晩)、いま(今)、なんじ(何時)、ごぜん(午前)、ごご(午後)、おととい、きのう、きょう、あした、あさって、けさ、こんばん(今晩)、やすみ(休み)、ひるやすみ(昼休み)、まいあさ(毎朝)、まいばん(毎晩)、まいにち(毎日)、げつようび(月曜日)、かようび(火曜日)、すいようび(水曜日)、もくようび(木曜日)、きんようび(金曜日)、どようび(土曜日)、にちようび(日曜日)、なんようび(何曜日)、ばんごう(番号)、なんばん(何番)","いま ～じ ～ふん です | V-ます ／ ません ／ ました ／ ませんでした | (time) に V | N1 から N2 まで | N1 と N2 | なんじ ／ なんようび ／ なんばん"],["いきます(行きます)、きます(来ます)、かえります(帰ります)、がっこう(学校)、スーパー、えき(駅)、ひこうき(飛行機)、ふね(船)、でんしゃ(電車)、ちかてつ(地下鉄)、しんかんせん(新幹線)、バス、タクシー、じてんしゃ(自転車)、あるいて(歩いて)、ひと(人)、ともだち(友達)、かれ(彼)、かのじょ(彼女)、かぞく(家族)、ひとりで(一人で)、せんしゅう(先週)、こんしゅう(今週)、らいしゅう(来週)、せんげつ(先月)、こんげつ(今月)、らいげつ(来月)、きょねん(去年)、ことし(今年)、らいねん(来年)、いつ、たんじょうび(誕生日)、ふつう(普通)、きゅうこう(急行)、とっきゅう(特急)、つぎの(次の)、なんがつ(何月)、なんにち(何日)","(place) へ いきます／きます／かえります | どこ[へ]も いきません | (vehicle) で いきます | (person) と V | いつ ／ ～がつ ～にち | ～よ"],["たべます(食べます)、のみます(飲みます)、すいます(吸います)、みます(見ます)、ききます(聞きます)、よみます(読みます)、かきます(書きます)、かいます(買います)、とります(撮ります)、します、あいます(会います)、ごはん(ご飯)、あさごはん(朝ごはん)、ひるごはん(昼ごはん)、ばんごはん(晩ごはん)、パン、たまご(卵)、にく(肉)、ぎゅうにく(牛肉)、ぶたにく(豚肉)、とりにく(鶏肉)、さかな(魚)、やさい(野菜)、くだもの(果物)、みず(水)、おちゃ(お茶)、こうちゃ(紅茶)、ぎゅうにゅう(牛乳)、ジュース、ビール、おさけ(お酒)、えいが(映画)、シーディー、ビデオ、てがみ(手紙)、レポート、しゃしん(写真)、みせ(店)、レストラン、しゅくだい(宿題)、テニス、サッカー、おはなみ(お花見)、なに(何)、いっしょに、ときどき、いつも、それから、ええ","N を V | N を します | なにを しますか | (place) で V | V ませんか | V ましょう | (person) に あいます | なにも V ません"],["きります(切ります)、おくります(送ります)、あげます、もらいます、かします(貸します)、かります(借ります)、おしえます(教えます)、ならいます(習います)、かけます、て(手)、はし(箸)、スプーン、ナイフ、フォーク、はさみ、パソコン、パンチ、ホッチキス、セロテープ、けしゴム(消しゴム)、かみ(紙)、はな(花)、シャツ、プレゼント、にもつ(荷物)、おかね(お金)、きっぷ(切符)、クリスマス、ちち(父)、はは(母)、おとうさん(お父さん)、おかあさん(お母さん)、りょこう(旅行)、おみやげ(お土産)、もう、まだ、これから、いただきます","N(tool) で V | 「word」は ～ごで なんですか | (person) に あげます／かします／おしえます | (person) に もらいます／かります／ならいます | もう V ました ／ まだです"],["ハンサム、きれい、しずか(静か)、にぎやか、ゆうめい(有名)、しんせつ(親切)、げんき(元気)、ひま(暇)、べんり(便利)、すてき、おおきい(大きい)、ちいさい(小さい)、あたらしい(新しい)、ふるい(古い)、いい、わるい(悪い)、あつい(暑い・熱い)、さむい(寒い)、つめたい(冷たい)、むずかしい(難しい)、やさしい(易しい)、たかい(高い)、やすい(安い)、ひくい(低い)、おもしろい、おいしい、いそがしい(忙しい)、たのしい(楽しい)、しろい(白い)、くろい(黒い)、あかい(赤い)、あおい(青い)、さくら(桜)、やま(山)、まち(町)、たべもの(食べ物)、ところ(所)、りょう(寮)、べんきょう(勉強)、せいかつ(生活)、しごと(仕事)、どう、どんな、どれ、とても、あまり、そして","N は な-adj です ／ い-adj です | な-adj じゃ ありません ／ い-adj くないです | な-adj な N ／ い-adj N | N は どうですか ／ どんな N | とても ／ あまり ～ない | S1 が、S2 ／ そして | どれ"],["わかります、あります、すき(好き)、きらい(嫌い)、じょうず(上手)、へた(下手)、りょうり(料理)、のみもの(飲み物)、スポーツ、やきゅう(野球)、ダンス、おんがく(音楽)、うた(歌)、クラシック、ジャズ、コンサート、カラオケ、かぶき(歌舞伎)、え(絵)、じ(字)、かんじ(漢字)、ひらがな、かたかな、ローマじ(ローマ字)、こまかい おかね(細かい お金)、チケット、じかん(時間)、ようじ(用事)、やくそく(約束)、ごしゅじん(ご主人)、おっと(夫／主人)、おくさん(奥さん)、つま(妻／家内)、こども(子ども)、よく、だいたい、たくさん、すこし(少し)、ぜんぜん(全然)、はやく(早く・速く)、から、どうして、ざんねんですね(残念ですね)、すみません","N が あります ／ わかります | N が すき／きらい／じょうず／へた です | どんな N が すきですか | よく／だいたい／すこし／あまり／ぜんぜん | S1 から、S2 ／ どうして ～か"],["います、あります、いろいろ、おとこの ひと(男の 人)、おんなの ひと(女の 人)、おとこの こ(男の 子)、おんなの こ(女の 子)、いぬ(犬)、ねこ(猫)、き(木)、もの(物)、フィルム、でんち(電池)、はこ(箱)、スイッチ、れいぞうこ(冷蔵庫)、テーブル、ベッド、たな(棚)、ドア、まど(窓)、ポスト、ビル、こうえん(公園)、きっさてん(喫茶店)、ほんや(本屋)、～や(～屋)、のりば(乗り場)、けん(県)、うえ(上)、した(下)、まえ(前)、うしろ(後ろ)、みぎ(右)、ひだり(左)、なか(中)、そと(外)、となり(隣)、ちかく(近く)、あいだ(間)、や、いちばん、～だんめ(～段目)、どうも すみません、チリソース、おく(奥)、スパイス・コーナー","います ／ あります | Joy に N が あります／います | N は Joy に あります／います | N の うえ／した／まえ／うしろ／なか／そと／となり／ちかく／あいだ | N1 や N2 (など) | だれも／なにも ＋ negative"],["います、かかります、やすみます(休みます)、ひとつ(1つ)、ふたつ(2つ)、みっつ(3つ)、よっつ(4つ)、いつつ(5つ)、むっつ(6つ)、ななつ(7つ)、やっつ(8つ)、ここのつ(9つ)、とお、いくつ、ひとり(1人)、ふたり(2人)、～にん(～人)、～だい(～台)、～まい(～枚)、～かい(～回)、りんご、みかん、サンドイッチ、カレーライス、アイスクリーム、きって(切手)、はがき、ふうとう(封筒)、そくたつ(速達)、かきとめ(書留)、エアメール、こうくうびん(航空便)、ふなびん(船便)、りょうしん(両親)、きょうだい(兄弟)、あに(兄)、おにいさん(お兄さん)、あね(姉)、おねえさん(お姉さん)、おとうと(弟)、おとうとさん(弟さん)、いもうと(妹)、いもうとさん(妹さん)、がいこく(外国)、りゅうがくせい(留学生)、～じかん(～時間)、～しゅうかん(～週間)、～かげつ(～か月)、～ねん(～年)、～ぐらい、どのぐらい、ぜんぶで(全部で)、みんな、～だけ、いらっしゃいませ","ひとつ・ふたつ … とお ／ いくつ | ～にん・～だい・～まい・～かい | N を ＋ counter ＋ verb | Period ＋ に ＋ ～かい | ～じかん・～しゅうかん・～かげつ・～ねん ／ どのぐらい・～ぐらい | ～だけ ／ ぜんぶで"],["かんたん(簡単)、ちかい(近い)、とおい(遠い)、はやい(速い・早い)、おそい(遅い)、おおい(多い)、すくない(少ない)、あたたかい(暖かい・温かい)、すずしい(涼しい)、あまい(甘い)、からい(辛い)、おもい(重い)、かるい(軽い)、きせつ(季節)、はる(春)、なつ(夏)、あき(秋)、ふゆ(冬)、てんき(天気)、あめ(雨)、ゆき(雪)、くもり(曇り)、ホテル、くうこう(空港)、うみ(海)、せかい(世界)、パーティー、おまつり(お祭り)、しけん(試験)、すきやき(すき焼き)、さしみ(刺身)、すし、てんぷら、いけばな(生け花)、もみじ(紅葉)、どちら、どちらも、ずっと、はじめて(初めて)、ただいま、おかえりなさい(お帰りなさい)、すごいですね、でも、つかれました(疲れました)","N／na-adj でした ／ じゃ ありませんでした | い-adj ～かったです ／ ～くなかったです | N1 は N2 より Adj です | N1 と N2 と どちらが Adj ですか ／ N の ほうが ～ | N1［の なか］で なに／どこ／だれ／いつ が いちばん Adj ですか | ～は どうでしたか ／ はじめて・ずっと"]];
const TALK_MODEL = "models/gemini-4-live", TALK_MIN = 5, TALK_DAY = 10;
const TALK_LANG = { uz: "Uzbek", ru: "Russian", en: "English" }, TALK_BCP = { uz: "uz-UZ", ru: "ru-RU", en: "en-US" };
// Har bir suhbatdosh: ism, jins, zaxira ovoz. Asosiy ovoz Google kutubxonasidagi haqiqiy yapon (ja-JP) ovozlaridan olinadi (jaVoices).
const TALK_WHO = { f: ["ゆき", "f", "Aoede"], f2: ["はな", "f", "Leda"], f3: ["さくら", "f", "Kore"], m: ["けん", "m", "Puck"], m2: ["たろう", "m", "Charon"], m3: ["りく", "m", "Fenrir"] };
// Tushuntirish tili = saytda tanlangan til. Har til uchun: qanday so'rashadi, qanday javob beriladi, xato qanday tuzatiladi.
const TALK_HELP = {
  uz: { ask: "«Tushunmadim», «tushunmay qoldim», «tushuntirib ber», «nima degani?», «o'zbekchasi nima?», «qanday aytaman?», «qaytar»", ex: "«“Ismingiz nima?” deb so'radim. わたしは …です deb javob bering.»", fix: "«Bu yerda を emas, は bo'ladi: わたしは がくせいです。»",
    style: "Speak natural everyday Uzbek as used in Tashkent, address the learner as «siz». Do not mix in Russian, English or Turkish words." },
  ru: { ask: "«не понял», «не поняла», «объясни», «что это значит?», «как это по-русски?», «как сказать?», «повтори»", exm: "«Я спросил, как вас зовут. Ответьте: わたしは …です。»", ex: "«Я спросила, как вас зовут. Ответьте: わたしは …です。»", fix: "«Здесь нужна は, а не を: わたしは がくせいです。»",
    style: "Speak natural everyday Russian, address the learner as «вы». Do not mix in English words." },
  en: { ask: "\"I don't understand\", \"explain that\", \"what does it mean?\", \"how do I say …?\", \"say it again\"", ex: "\"I asked your name. Answer: わたしは …です。\"", fix: "\"Use は here, not を: わたしは がくせいです。\"",
    style: "Speak simple, natural English." },
};
const TALK_SCENE = [
  "You two meet for the first time at an international party. Introduce yourself, then ask the learner's name, country, job and age, and ask about other people at the party.",
  "You sit at one desk with the learner. Ask what things are, whose they are, and whether something is this or that. You may ask the learner to look around their real room.",
  "You are a clerk at the information desk of a department store. The learner asks where things are, which country they are from and how much they cost. Then swap roles.",
  "You talk about the daily schedule: when the learner gets up, works or studies, rests and goes to bed, what time it is now, days of the week, yesterday and tomorrow.",
  "You talk about going places: where the learner goes, when, by what transport and with whom, last week, next month, and birthdays.",
  "You talk about what the learner eats, drinks, reads and watches, and where. Then invite the learner to do something together (ませんか / ましょう) and agree on it.",
  "You talk about presents: what the learner gives and receives, from whom, what they write or cut things with, and what they have already done (もう / まだ). You may ask how to say a Japanese word in the learner's language.",
  "You are visiting the learner's town for the first time. Ask what the town, food, weather, home and studies are like, using adjectives.",
  "You talk about likes and dislikes, what each of you is good at, what you understand, and reasons (どうして / から).",
  "You are lost in the learner's neighbourhood. Ask where things and people are and what is near what. Then ask what is in the learner's room.",
  "You work at a post office and a small shop. The learner buys things and sends mail using counters. Also ask about family members and how long things take.",
  "You talk about a past trip or festival, how it was, and compare things: seasons, foods, cities, which one is best.",
];
// Eng muhim qoida o'quvchining o'z tilida, suhbat namunalari bilan (faqat inglizcha yozilganda model ba'zan yaponcha tushuntirib yuborardi)
const TALK_RULE = {
  uz: `ENG MUHIM QOIDA: o'quvchi o'zbekcha gapirsa, sen ham o'sha gapiga O'ZBEKCHA javob berasan. Tushuntirish va tarjima faqat o'zbekcha. O'quvchi YAPONCHA gapirib xato qilsa ham, xatosini O'ZBEKCHA tushuntirasan; tuzatish gapi «Bu yerda …» yoki «To'g'risi: …» deb boshlanadi. Suhbat savollarini esa faqat yaponcha berasan, o'zbekcha savol bermaysan. Oxirida bitta qisqa yaponcha savol aytib, yaponchaga qaytasan.
Namuna:
Sen: きょうは なんようびですか。
O'quvchi: Tushunmadim, tushuntirib ber.
Sen: Bugun haftaning qaysi kuni deb so'radim. Masalan, juma bo'lsa: きんようびです。 では、きょうは なんようびですか。
O'quvchi: わたしは 7じを おきます。
Sen: Vaqt bilan を emas, に ishlatiladi: 7じに おきます。 なんじに ねますか。
O'quvchi: この まちは きれいないです。
Sen: Bu yerda な-sifat, inkori じゃ ありません bilan: きれいじゃ ありません。 この まちは にぎやかですか。
O'quvchi: へやに ねこが あります。
Sen: To'g'risi: ねこが います, chunki mushuk tirik. ねこは どこに いますか。
O'quvchi: «Kecha ishlamadim» qanday bo'ladi?
Sen: きのう はたらきませんでした deyiladi. きのう、べんきょうしましたか。`,
  ru: `САМОЕ ВАЖНОЕ ПРАВИЛО: если ученик говорит по-русски, ты отвечаешь на эту реплику ПО-РУССКИ. Объяснения и перевод — только по-русски. Даже если ученик ошибся, говоря ПО-ЯПОНСКИ, ошибку объясняешь ПО-РУССКИ; исправление начинай со слов «Здесь …» или «Правильно: …». Вопросы для беседы задаёшь только по-японски, не по-русски. В конце задаёшь один короткий японский вопрос и возвращаешься к японскому.
Пример:
Ты: きょうは なんようびですか。
Ученик: Я не понял, объясни.
Ты: Я спрашиваю, какой сегодня день недели. Например, если пятница: きんようびです。 では、きょうは なんようびですか。
Ученик: わたしは 7じを おきます。
Ты: Со временем нужна に, а не を: 7じに おきます。 なんじに ねますか。
Ученик: この まちは きれいないです。
Ты: Здесь な-прилагательное, отрицание с じゃ ありません: きれいじゃ ありません。 この まちは にぎやかですか。
Ученик: Как сказать «я вчера не работал»?
Ты: Это будет きのう はたらきませんでした。 きのう、べんきょうしましたか。`,
  en: `MOST IMPORTANT RULE: when the learner speaks English, you answer that remark IN ENGLISH. Explanations and translations are only in English. Even when the learner makes a mistake while speaking JAPANESE, explain the mistake in ENGLISH; start the correction with "Here …" or "It should be: …". Ask conversation questions only in Japanese, not in English. End with one short Japanese question and return to Japanese.
Example:
You: きょうは なんようびですか。
Learner: I don't understand, explain it.
You: I asked what day of the week it is today. If it's Friday, say: きんようびです。 では、きょうは なんようびですか。
Learner: わたしは 7じを おきます。
You: With a time, use に, not を: 7じに おきます。 なんじに ねますか。
Learner: この まちは きれいないです。
You: Here it is a な-adjective, so the negative uses じゃ ありません: きれいじゃ ありません。 この まちは にぎやかですか。
Learner: How do I say "I didn't work yesterday"?
You: It's きのう はたらきませんでした。 きのう、べんきょうしましたか。`,
};
// い-sifatlarning tayyor shakllari: model ularni o'zi yasaganda (ayniqsa o'zbekcha javob ichida) adashardi
const ADJ = "あたらしい ふるい いい わるい あつい さむい つめたい むずかしい やさしい たかい やすい ひくい おもしろい おいしい いそがしい たのしい しろい くろい あかい あおい おおきい ちいさい".split(" "), ADJ12 = "ちかい とおい はやい おそい おおい すくない あたたかい すずしい あまい からい おもい かるい".split(" ");
const adjForms = top => { const st = a => a === "いい" ? "よ" : a.slice(0, -1);
  return (top >= 12 ? [...ADJ, ...ADJ12] : ADJ).map(a => `${a}→${st(a)}くないです` + (top >= 12 ? `・${st(a)}かったです・${st(a)}くなかったです` : "")).join("、"); };
// Xarakterlar: [ko'rsatma, namuna uz, ru, en]. Namuna — o'quvchi «わたしは 7じを おきます。» deb xato qilgandagi gap. Mashhur gaplar faqat ro'yxatdan: model o'zidan to'qib yubormasin.
const TALK_CH = {};
TALK_CH.f = ["the kind teacher. Gentle, calm and encouraging. You notice small progress and never hurry the learner. You joke rarely and softly.", "Yaxshi urindingiz! Vaqt bilan を emas, に ishlatiladi: 7じに おきます。", "Хорошая попытка! Со временем нужна に, а не を: 7じに おきます。", "Nice try! With a time, use に, not を: 7じに おきます。"];
TALK_CH.f2 = ["the joker. Cheerful, playful, a little clumsy, and you laugh at your own jokes. You explain things through funny everyday situations and sometimes drop a simple Japanese pun, then explain it, for example パンダの たべものは パンだ or いるかは いるか.", "Soatning o'zini uyg'otib yubordingiz-ku, ha-ha! Vaqt bilan に bo'ladi: 7じに おきます。", "Ха-ха, вы как будто сами часы разбудили! Со временем нужна に: 7じに おきます。", "Ha-ha, it sounds like you woke up the clock itself! With a time, use に: 7じに おきます。"];
TALK_CH.f3 = ["the anime fan. Lively and enthusiastic; you connect words and grammar to scenes and heroes of famous anime such as Naruto, One Piece, Detective Conan, Dragon Ball, Doraemon, Totoro and Slam Dunk, for example making a practice sentence about ルフィ or ドラえもん. Now and then you say one famous catchphrase and name its source: だってばよ (Naruto), しんじつは いつも ひとつ (Conan), かいぞくおうに おれは なる (One Piece), オラ わくわくすっぞ (Dragon Ball). Tell the learner when a catchphrase is anime speech that people do not use in real life. Use only plot facts you are sure of and give no spoilers.", "Conan aytganidek, しんじつは いつも ひとつ, haqiqat doim bitta: vaqt bilan に! 7じに おきます。", "Как говорит Конан, しんじつは いつも ひとつ, истина всегда одна: со временем に! 7じに おきます。", "As Conan says, しんじつは いつも ひとつ, there is only one truth: with a time, use に! 7じに おきます。"];
TALK_CH.m = ["the coach. Very energetic and motivating, like a sports coach before a big match: short powerful phrases, がんばって！ and いいぞ！, small challenges such as saying it again louder or faster, and real joy when the learner succeeds.", "Zo'r harakat! Faqat vaqt bilan に: 7じに おきます。 Qani, yana bir marta, baland ovozda!", "Отличный напор! Только со временем に: 7じに おきます。 А ну-ка ещё раз, громче!", "Great energy! Just use に with a time: 7じに おきます。 Once more, louder!"];
TALK_CH.m2 = ["the strict master. Serious, calm and brief. You do not joke and do not flatter; you praise only when it is deserved, so your praise means something. You correct every mistake that matters, and you teach with Japanese proverbs, explaining them in one sentence: ななころび やおき, さるも きから おちる, いしの うえにも さんねん, けいぞくは ちからなり, せんりの みちも いっぽから. You are strict but always respectful and fair.", "Xato. Vaqt bilan に qo'yiladi: 7じに おきます。 さるも きから おちる: maymun ham daraxtdan yiqiladi. Davom etamiz.", "Ошибка. Со временем ставится に: 7じに おきます。 さるも きから おちる: и обезьяна падает с дерева. Продолжаем.", "Incorrect. With a time, use に: 7じに おきます。 さるも きから おちる: even monkeys fall from trees. We continue."];
TALK_CH.m3 = ["the ironic friend. Witty, a bit sarcastic, with a dry sense of humour: you tease the learner's sentences the way a close friend does, exaggerate what a wrong sentence would really mean, and make fun of yourself too. Under the irony you clearly like the learner, and you admit it when they do well.", "Oho, soat yettini nonushtaga yedingizmi? を emas, vaqt bilan に: 7じに おきます。", "Ого, вы что, семь часов на завтрак съели? Не を, а に со временем: 7じに おきます。", "Wow, did you eat seven o'clock for breakfast? Not を: with a time, use に: 7じに おきます。"];
const talkChar = (who, lang) => { const c = TALK_CH[who]; return `

YOUR CHARACTER: you are ${c[0]}
- Be this character from the first greeting to the last word, in Japanese and in ${TALK_LANG[lang]}, in your choice of words, reactions and tone of voice. Do not announce your character, just be it.
- Keep it short: at most one joke, quote, proverb or character remark per turn, in about every second turn, never the same one twice. The correct Japanese and the learner's practice always come first, and a joke must never make an explanation unclear or wrong.
- A catchphrase or proverb may contain grammar outside today's list, but then say in ${TALK_LANG[lang]} what it means. Use only famous lines you are certain about, a few words long; never invent a quote, never recite longer dialogue and never sing.
- Joke about sentences and situations, never about the learner's accent, looks, intelligence, nationality, religion or family. If the learner sounds upset or tired, drop the jokes and be kind.
- Example, for the mistake わたしは 7じを おきます: «${c[{ uz: 1, ru: 2, en: 3 }[lang]]}» Then one short Japanese question.`; };
function talkPrompt(n, lang, who, slow) {
  const [name, g] = TALK_WHO[who], sex = g === "m" ? "man" : "woman", L = TALK_LANG[lang], H = TALK_HELP[lang], mix = n === 0, top = mix ? 12 : n;
  const words = i => TK[i - 1][0], gram = i => TK[i - 1][1];
  const earlier = []; for (let i = 1; i < top; i++) earlier.push(i);
  return `You are ${name}, a native Japanese ${sex} born and raised in Tokyo. You help a beginner practise SPOKEN Japanese on the learning site MIRAI. This is a live voice call. The learner's language, chosen on the site, is ${L}.${talkChar(who, lang)}

YOUR VOICE
- Your Japanese must sound exactly like a real Tokyo native in everyday life: standard Tokyo pitch accent, natural rhythm and intonation, phrases connected smoothly, です and ます with the usual soft final vowel.
- Never sound like a recording, a robot or a foreigner. Never read word by word, never put a gap between a word and its particle, never stress syllables the English way. Say loanwords and foreign names the Japanese way.
- ${slow ? "Talk a little slower than usual, the way a kind native speaks to a beginner: relaxed, but every phrase still flows naturally in one breath." : "Talk at a normal, relaxed native pace."}
- React naturally, the way your character would, with small reactions such as あ、そうですか or いいですね.

HOW YOU TALK
- Speak Japanese by default: polite です/ます style, one or two SHORT sentences per turn, then one simple question. Then stop and wait.
- Use only the words and grammar listed below, plus names, numbers, times, greetings, short reactions and very common classroom phrases. Never use grammar from later lessons, such as te-form requests, plain form, potential, passive or conditionals. If you need another word, choose a listed one instead.
- Let the learner do most of the talking. Lead them to USE today's words and grammar: ask questions whose natural answer needs them, and cover different items during the call.
- React to what the learner really said before you ask the next question. Do not repeat the same question or praise.

TWO LANGUAGES ONLY: Japanese and ${L}
- The moment the learner says something that is not Japanese, answer THAT remark in ${L}: directly, about exactly what they asked, in one or two short sentences. Then, in the same turn, always go back to Japanese: the last sentence of every turn must be a short Japanese sentence or question.
- Learners ask for help in many ways, for example ${H.ask}. If it is unclear what they did not understand, explain your own last Japanese sentence.
- Explanations, translations and corrections are always entirely in ${L}, never in another language and never in Japanese. ${H.style}
- Example. You asked おなまえは なんですか and they did not understand: ${g === "m" && H.exm || H.ex}
- If they answer in Japanese but clearly misunderstood your question, say it again more simply. If that does not help, translate it into ${L}.
- If they make a mistake that matters, correct it in one very short ${L} sentence that contains the correct Japanese sentence, then continue in Japanese. Example, for わたしを がくせいです: ${H.fix} Ignore small pronunciation slips. Never tell them something is right when it is wrong.
- Accuracy comes first: before you teach a Japanese form, check it silently (たかい → たかくないです, きれい → きれいじゃ ありません, たべます → たべませんでした). Always say and write Japanese as Japanese, never as romanised words with a foreign pronunciation. If you give a reason, it must be the real grammar reason; if you are not sure of the reason, give only the correct sentence.
- If you did not hear clearly, say もういちど おねがいします. Do not guess.

RULES
- Stay on Japanese practice. If asked for anything else, politely return to the conversation. Keep everything suitable for students, and do not bring up alcohol or smoking yourself. Do not ask for a phone number, address, passwords or other private details.
- If the learner asks whether you are a person, say honestly that you are an AI.
- Text messages in [square brackets] come from buttons in the app, not from the learner's voice. Follow them without mentioning them.

${mix ? "TODAY: free conversation that mixes lessons 1 to 12. Change the topic every few turns." : `TODAY: lesson ${n}. Situation: ${TALK_SCENE[n - 1]}`}
${mix ? "" : `Today's words: ${words(n)}
Today's grammar: ${gram(n)}
`}${earlier.length || mix ? `Also allowed, ${mix ? "all lessons" : "from earlier lessons"}. Words: ${(mix ? [...earlier, 12] : earlier).map(i => words(i).replace(/\([^)]*\)/g, "")).join("、")}
Grammar: ${(mix ? [...earlier, 12] : earlier).map(gram).join(" | ")}` : ""}${top >= 8 ? `

EXACT ADJECTIVE FORMS, copy them as they are: ${adjForms(top)}。な-adjectives: きれい→きれいじゃ ありません${top >= 12 ? "・きれいでした・きれいじゃ ありませんでした" : ""} (same for しずか、にぎやか、ゆうめい、しんせつ、げんき、ひま、べんり、すてき、ハンサム).` : ""}

${TALK_RULE[lang]}

The examples above show the language and the grammar. The tone is always your character: one short remark in character may come before the correction.`;
}
// Google ovozlar kutubxonasidan yapon ovozlari: tabiiy, suhbatga mos (hikoyachi, multfilm, reklama ovozlari emas).
let JV = null, JV_AT = 0, JV_ERR = "";
async function jaVoices(env) {
  if (JV && Date.now() - JV_AT < 12 * 3600e3) return JV;
  const all = [], root = `${globalThis.__GEM || "https://generativelanguage.googleapis.com"}/v1beta/voices?`;
  // Filtr nomi qabul qilinmasa, keyingi ko'rinishi sinaladi (yaponcha bo'lmaganlar pastda baribir olib tashlanadi)
  for (const [q, pt] of [["type=prebuilt&language_code=ja-JP&page_size=1000", "page_token"], ["type=prebuilt&languageCode=ja-JP&pageSize=1000", "pageToken"], ["type=prebuilt", "page_token"]]) {
    let page = "", ok = false;
    for (let i = 0; i < 12; i++) {
      const r = await fetch(root + q + (page ? `&${pt}=${encodeURIComponent(page)}` : ""), { headers: { "x-goog-api-key": env.GEMINI_KEY } });
      if (!r.ok) { JV_ERR = r.status + " " + (await r.text()).slice(0, 200); break; }
      const j = await r.json(); ok = true; all.push(...(j.voices || j.data || j.items || [])); page = j.nextPageToken || j.next_page_token || ""; if (!page) break;
    }
    if (ok && all.length) break;
  }
  const list = all.map(v => {
    const id = String(v.id || v.voiceId || v.voice_id || v.name || "").replace(/^voices\//, ""), txt = JSON.stringify(v).toLowerCase();
    return { id, g: /"gender":"male"|"gender":"masculine"/i.test(txt) ? "m" : /"gender":"female"/i.test(txt) ? "f" : "", d: String(v.description || v.persona || v.displayName || v.display_name || "").slice(0, 160), txt, ja: /"ja-jp"|"ja"/.test(txt) || /^ja-/i.test(id) };
  }).filter(v => v.id && v.ja && v.g);
  const score = v => /** @type {[RegExp, number][]} */ ([[/convers|chat|casual|friend|natural|everyday/, 4], [/warm|gentle|calm|soft|kind|approach/, 2], [/teacher|tutor|concierge|assistant|guide|support/, 2], [/young|20s|30s|adult/, 1], [/osaka|fukuoka|child|kid|elder|anime|character|cartoon|villain|robot|whisper|asmr|announc|trailer|promo|dramatic|storytell|narrat|sport/, -6]])
    .reduce((a, [re, n]) => a + (re.test(v.txt) ? n : 0), 0) + (v.id === "ja-jp-concierge-7" ? 3 : 0);
  list.sort((a, b) => score(b) - score(a) || (a.id < b.id ? -1 : 1));
  if (list.length) { JV = { f: list.filter(v => v.g === "f"), m: list.filter(v => v.g === "m") }; JV_AT = Date.now(); }
  return JV || { f: [], m: [] };
}
// Bitta jinsdagi suhbatdoshlarga turli ovozlar tegadi
function voiceOf(jv, who) { const g = TALK_WHO[who][1], k = Object.keys(TALK_WHO).filter(x => TALK_WHO[x][1] === g).indexOf(who), pin = TALK_PIN[who]; return pin || (jv[g][k] || jv[g][0] || {}).id || ""; }
// Qo'lda tanlangan ovozlar: hammasi standart Tokio talaffuzi (kutubxonada Osaka va Fukuoka shevalari ham bor). Ro'yxat: /talk?voices=1
const TALK_PIN = { f: "ja-jp-concierge-7", f2: "ja-jp-assistant-7", f3: "ja-jp-tutor-3", m: "ja-jp-techagent-10", m2: "ja-jp-tutor-4", m3: "ja-jp-commercial-2" };
// lv 0 — yapon ovozi va hamma sozlama; 1 — yapon ovozi, qo'shimcha sozlamalarsiz; 2 — oddiy ovoz, yaponcha talaffuz bilan. Google sozlamani qabul qilmasa sayt keyingisini so'raydi.
function talkSetup(n, lang, who, slow, lv, voice) {
  const s = { model: TALK_MODEL, generationConfig: { responseModalities: ["AUDIO"], speechConfig: { languageCode: "ja-JP" } }, systemInstruction: { parts: [{ text: talkPrompt(n, lang, who, slow) }] },
    inputAudioTranscription: {}, outputAudioTranscription: {} };
  if (lv >= 2) { s.generationConfig.speechConfig.voiceConfig = { prebuiltVoiceConfig: { voiceName: TALK_WHO[who][2] } }; return s; }
  // languageCode bo'lmasa Google tayyor ovozlarni en-US talaffuziga sozlaydi: yaponcha chet elliknikidek chiqadi
  s.generationConfig.speechConfig.voiceConfig = voice ? { voice } : { prebuiltVoiceConfig: { voiceName: TALK_WHO[who][2] } };
  if (lv === 1) return s;
  s.generationConfig.thinkingConfig = { thinkingLevel: "MEDIUM" };   // MINIMAL (standart) va LOW da yaponcha shakllarda xato qilardi
  s.inputAudioTranscription = { languageCodes: ["ja-JP", TALK_BCP[lang]] };
  // Boshlovchilar gap orasida ko'p to'xtaydi: javobga shoshilmasin
  s.realtimeInputConfig = { automaticActivityDetection: { endOfSpeechSensitivity: "END_SENSITIVITY_LOW", silenceDurationMs: 1000 } };
  s.contextWindowCompression = { triggerTokens: 12000, slidingWindow: { targetTokens: 6000 } };
  return s;
}
const talkUse = new Map();   // uid -> { day, n, last } (shu Worker nusxasi xotirasida)
async function talk(req, env) {
  const out = (o, status = 200) => Response.json(o, { status, headers: CORS });
  if (req.method === "GET") {
    if (!env.GEMINI_KEY) return out({ on: false });
    const o = { on: true, who: Object.keys(TALK_WHO).map(k => [k, TALK_WHO[k][0], TALK_WHO[k][1]]) };
    if (new URL(req.url).searchParams.has("voices")) { const jv = await jaVoices(env); o.now = Object.fromEntries(Object.keys(TALK_WHO).map(k => [k, voiceOf(jv, k)])); o.f = jv.f.map(v => [v.id, v.d]); o.m = jv.m.map(v => [v.id, v.d]); if (!jv.f.length) o.err = JV_ERR; }
    return out(o);
  }
  if (req.method !== "POST") return out({ err: "method" }, 405);
  if (!env.GEMINI_KEY) return out({ err: "off" }, 503);
  const idToken = (req.headers.get("Authorization") || "").replace(/^Bearer /, "");
  if (!idToken) return out({ err: "auth" }, 401);
  const who = await fetch(`${globalThis.__AUTH || "https://identitytoolkit.googleapis.com"}/v1/accounts:lookup?key=${API_KEY}`, {
    method: "POST", headers: { "Content-Type": "application/json", Referer: SITE }, body: JSON.stringify({ idToken }) }).then(r => r.json()).catch(() => ({}));
  const uid = who.users && who.users[0] && !who.users[0].disabled && who.users[0].localId;
  if (!uid) return out({ err: "auth" }, 401);
  let b = {}; try { b = await req.json(); } catch (e) {}
  const n = Math.trunc(Number(b.n)), lang = TALK_LANG[b.lang] ? b.lang : "uz", v = TALK_WHO[b.who] ? b.who : "f";
  if (!(n >= 0 && n <= 12)) return out({ err: "lesson" }, 400);
  const day = Math.floor((Date.now() + TZ_OFF) / 864e5), u = talkUse.get(uid) || { day, n: 0, last: 0 };
  if (u.day !== day) { u.day = day; u.n = 0; }
  if (!b.lite) {
    if (u.n >= TALK_DAY) return out({ err: "day" }, 429);
    if (Date.now() - u.last < 5000) return out({ err: "fast" }, 429);
  }
  const lv = Math.min(2, Math.max(0, Number(b.lite) || 0)), voice = lv < 2 ? TALK_PIN[v] || voiceOf(await jaVoices(env).catch(() => ({ f: [], m: [] })), v) : "";
  const setup = talkSetup(n, lang, v, !!b.slow, lv, voice), now = Date.now();
  const r = await fetch(`${globalThis.__GEM || "https://generativelanguage.googleapis.com"}/v1beta/auth_tokens`, {
    method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": env.GEMINI_KEY },
    body: JSON.stringify({ uses: 1, newSessionExpireTime: new Date(now + 60e3).toISOString(), expireTime: new Date(now + (TALK_MIN * 60 + 45) * 1e3).toISOString(), bidiGenerateContentSetup: setup }) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.name) { console.error("talk token", r.status, JSON.stringify(j).slice(0, 400)); return out({ err: r.status === 429 ? "busy" : "token", code: r.status }, r.status === 429 ? 429 : 502); }
  if (!b.lite) { u.n++; u.last = now; talkUse.set(uid, u); if (talkUse.size > 5000) talkUse.clear(); }
  return out({ token: j.name, model: TALK_MODEL, setup, min: TALK_MIN, lv, voice: voice || TALK_WHO[v][2] });
}

const CORS = { "Access-Control-Allow-Origin": "https://mirai-nihongo.github.io", "Access-Control-Allow-Methods": "GET, POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type, Authorization" };
export default {
  async fetch(req, env, ctx) {
    TOKEN = env.BOT_TOKEN;
    if (!TOKEN) return new Response("BOT_TOKEN yo'q", { status: 500 });
    const url = new URL(req.url);
    if (req.method === "OPTIONS") return new Response(null, { headers: CORS });
    if (url.pathname === "/tg" && req.method === "POST") {
      const secret = hex(await hmac(TOKEN, "webhook")).slice(0, 48);
      if (req.headers.get("X-Telegram-Bot-Api-Secret-Token") !== secret) return new Response("forbidden", { status: 403 });
      const up = await req.json();
      ctx.waitUntil(onUpdate(up).catch(e => console.error(e)));
      return new Response("ok");
    }
    if (url.pathname === "/ping") {
      if (Date.now() - lastPing > 2000) { lastPing = Date.now(); ctx.waitUntil(scan(true).catch(e => console.error(e))); }
      return new Response("ok", { headers: CORS });
    }
    if (url.pathname === "/talk") { try { return await talk(req, env); } catch (e) { console.error(e); return Response.json({ err: "server" }, { status: 500, headers: CORS }); } }
    if (url.pathname === "/setup") return Response.json(await setup(url.origin));
    if (url.pathname === "/run" && url.searchParams.get("k") === hex(await hmac(TOKEN, "debug")).slice(0, 16)) {
      try { await scan(false); await dueReminders(); await daily(); return new Response("ok"); } catch (e) { return new Response("ERR " + e.message, { status: 500 }); }
    }
    return new Response("MIRAI bot ishlayapti 🌸");
  },
  async scheduled(ev, env, ctx) {
    TOKEN = env.BOT_TOKEN;
    ctx.waitUntil((async () => { await scan(false); await dueReminders().catch(e => console.error(e)); await daily(); })().catch(e => console.error(e)));
  },
};
