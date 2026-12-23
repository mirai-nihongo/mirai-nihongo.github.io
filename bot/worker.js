// MIRAI Telegram bot — Cloudflare Worker (bepul). Yashirin sozlama: BOT_TOKEN.
// • /tg     — Telegram webhook: /start, /on, /stop, /help — bir zumda javob
// • /ping   — sayt xabar/so'rov yuborganda chaqiradi: oflayn foydalanuvchiga darhol bildirishnoma
// • cron    — har daqiqada: o'qilmagan xabarlar, do'stlik so'rovlari, Mini App ulanishlari, 19:00 eslatma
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
• Shundan keyin yangi xabarlar, do'stlik so'rovlari va kunlik eslatmalar shu yerga keladi

/eslatma — har kuni qaysi vaqtda eslatishimni o'zingiz tanlang ⏰
/parol — parolni unutdingizmi? Tiklash kodi oling
/stop — bildirishnomalarni o'chirish · /help — yordam`;

async function linkUser(uid, from) {
  const u = await getDoc(`users/${uid}`);
  if (!u) return null;
  await setDoc(`tgusers/${uid}`, { chat: from.id, tgName: [from.first_name, from.last_name].filter(Boolean).join(" "), on: true, at: Date.now() });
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
/stat — obunachilar soni`;
async function onAdmin(m, cmd) {
  if (cmd === "/stat") {
    const [subs, tus] = await Promise.all([list("botsubs"), list("tgusers")]);
    return send(m.chat.id, `📊 Botni boshlaganlar: <b>${subs.length}</b> (bloklagan: ${subs.filter(x => x.blocked).length})\nSaytga ulanganlar: <b>${tus.length}</b> (bildirishnoma yoqilgan: ${tus.filter(t => t.on).length})\nYangilik oladiganlar: <b>${(await audience()).length}</b>`);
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
  if (["/yangilik", "/stat", "/admin"].includes(cmd.replace(/@\w+$/, ""))) {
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
    if (!mine.length) return send(m.chat.id, "Bu Telegram hali hech qaysi hisobga ulanmagan. Pastdagi tugma orqali saytga kiring — hisob avtomatik ulanadi.", [[appBtn("🌸 MIRAI ni ochish")]]);
    return send(m.chat.id, cmd === "/on" ? "🔔 Bildirishnomalar yoqildi." : "🔕 Bildirishnomalar o'chirildi. Qayta yoqish: /on");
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
      const was = await getDoc(`tgusers/${l.uid}`), u = await linkUser(l.uid, fromU);
      if (u && (!was || was.chat !== fromU.id)) await send(fromU.id, `✅ Hisobingiz ulandi: <b>${h(u.username)}</b>\nYangi xabarlar, do'stlik so'rovlari va kunlik eslatmalar shu yerga keladi. O'chirish: /stop`);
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
const remKb = cur => [
  ...[REM_TIMES.slice(0, 3), REM_TIMES.slice(3, 6), REM_TIMES.slice(6)].map(row => row.map(x => ({ text: (x === cur ? "✅ " : "") + x, callback_data: "rem:" + x }))),
  [{ text: "✏️ Boshqa vaqt", callback_data: "rem:custom" }, { text: (cur === "off" ? "✅ " : "") + "🔕 O'chirish", callback_data: "rem:off" }],
];
async function remStatus(chat) {
  const sub = await getDoc(`botsubs/${chat}`);
  const cur = sub && sub.rem || "";
  const txt = cur === "off" ? "🔕 Kunlik eslatma o'chirilgan."
    : cur ? `⏰ Har kuni soat <b>${cur}</b> da eslataman (Toshkent vaqti).`
    : "⏰ Hozircha vaqt tanlanmagan (saytga ulangan bo'lsangiz — odatiy 19:00).";
  return { cur, text: `${txt}\n\nQaysi vaqtda eslatay? Tugmani bosing yoki vaqtni yozing, masalan: <code>/eslatma 20:30</code>` };
}
async function setRem(chat, val) {
  if (val === "off") await setDoc(`botsubs/${chat}`, { rem: "off", next: null });
  else await setDoc(`botsubs/${chat}`, { rem: val, next: nextAt(val) });
}
async function onRem(chat, arg) {
  arg = (arg || "").trim().toLowerCase();
  if (!arg) { const st = await remStatus(chat); return send(chat, st.text, remKb(st.cur)); }
  if (["off", "stop", "o'chir", "ochir", "yo'q", "yoq"].includes(arg)) { await setRem(chat, "off"); return send(chat, "🔕 Kunlik eslatma o'chirildi. Qayta yoqish: /eslatma"); }
  const hm = parseHM(arg);
  if (!hm) return send(chat, "⚠️ Vaqtni tushunmadim. Shunday yozing: <code>/eslatma 20:30</code> yoki <code>/eslatma 8</code>");
  await setRem(chat, hm);
  return send(chat, `✅ Tayyor! Har kuni soat <b>${hm}</b> da eslataman (Toshkent vaqti).\nO'zgartirish: /eslatma · O'chirish: <code>/eslatma off</code>`, [[appBtn("🎯 Hozir mashq qilish")]]);
}
async function onRemCallback(q) {
  const v = q.data.slice(4), chat = q.message.chat.id;
  if (v === "custom") {
    await setDoc(`botsubs/${chat}`, { await: "rem" });
    await tg("answerCallbackQuery", { callback_query_id: q.id });
    return send(chat, "✏️ Vaqtni yozing (soat:daqiqa), masalan: <code>20:45</code>");
  }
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
    const mine = tus.filter(t => String(t.chat) === String(d.id)).map(t => users[t.id]).filter(Boolean);
    const did = mine.some(u => u.lastDay === today), sk = streakMsg(mine);
    const r = await send(d.id, did
      ? `⏰ <b>Eslatma</b> — bugun allaqachon mashq qildingiz, zo'r! ✅\nYana 5 daqiqa takrorlab qo'ysangiz, yodda yaxshiroq qoladi.${sk}${kanjiMsg()}`
      : `⏰ <b>Yapon tili vaqti!</b>\nKuniga 10 daqiqa ham katta natija beradi 💪${sk}${kanjiMsg()}`, [[appBtn("🎯 Mashq qilish")]]);
    if (r && r.error_code === 403) await setDoc(`botsubs/${d.id}`, { blocked: true, next: null });
  }
}

// 3) kunlik eslatma — 19:00 dan keyin, kuniga bir marta (o'z vaqtini tanlaganlar bundan mustasno)
async function daily() {
  const today = tashDay(), hour = new Date(Date.now() + TZ_OFF).getUTCHours();
  if (hour < REMIND_HOUR) return;
  await login();
  const meta = await getDoc("botmeta/daily");
  if (meta && meta.day === today) return;
  await setDoc("botmeta/daily", { day: today });
  const tus = (await list("tgusers")).filter(t => t.on && t.chat);
  if (!tus.length) return;
  const users = await getMany("users", tus.map(t => t.id));
  const subs = await getMany("botsubs", tus.map(t => String(t.chat)));
  const k = KJ[Math.floor((Date.now() + TZ_OFF) / 864e5) % KJ.length];
  for (const t of tus) {
    const u = users[t.id]; if (!u || u.lastDay === today) continue;
    if (subs[String(t.chat)] && subs[String(t.chat)].rem) continue;   // o'z vaqtini tanlagan (yoki o'chirgan)
    await send(t.chat, `🌙 <b>Bugun hali mashq qilmadingiz!</b>\nKuniga 10 daqiqa ham katta natija beradi 💪${streakMsg([u])}\n\n📖 <b>Kunning kanjisi: ${h(k[0])}</b> — ${h(k[1])}\n音: ${h(k[2] || "—")}　訓: ${h(k[3] || "—")}\n${k[4] ? `Misol: ${h(k[4])}（${h(k[5])}）— ${h(k[6])}` : ""}`,
      [[appBtn("🎯 Mashq qilish")]]);
  }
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
const CORS = { "Access-Control-Allow-Origin": "https://mirai-nihongo.github.io", "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type" };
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
