// Ovozli suhbat (#/talk): yaponcha gaplashib o'rganish. Suhbatdosh — Gemini Live; token va ko'rsatmani bot/worker.js (/talk) beradi.
// Sayt hech qanday kalit saqlamaydi. Kalit Worker'ga qo'yilmagan bo'lsa bo'lim ko'rinmaydi.
import { art } from "./art.js?v=c97209e2";
import { doc, getDoc, setDoc, increment } from "./fs.js?v=bad7808f";
import { VOCAB, LESSONS } from "./vocab-data.js?v=866ecc5e";
import { GRAMMAR } from "./sentence-data.js?v=9111a773";
import { lessonTitle } from "./learn.js?v=6f82808e";
import { BOT_URL } from "./tgbot.js?v=d43ab242";
import { addPractice } from "./daily.js?v=42e3411f";
import { esc } from "./ui.js?v=87d3199f";
import { t, addT, LANG } from "./i18n.js?v=e1123362";
addT({
  uz: { tk_c_f: "Mehribon ustoz", tk_cd_f: "Sekin va muloyim tushuntiradi", tk_c_f2: "Hazilkash", tk_cd_f2: "Kuldirib o'rgatadi, so'z o'yini qiladi", tk_c_f3: "Anime muxlisi", tk_cd_f3: "Anime qahramonlari va gaplari bilan", tk_c_m: "Murabbiy", tk_cd_m: "G'ayratli, ruhlantiradi", tk_c_m2: "Jiddiy ustoz", tk_cd_m2: "Qattiqqo'l, maqollar bilan o'rgatadi", tk_c_m3: "Kinoyachi do'st", tk_cd_m3: "Xatoni hazil bilan bildiradi",
    tka_ppl: "gaplashgan odam", tka_calls: "Suhbatlar", tka_all: "Jami vaqt", tka_week: "Oxirgi 7 kunda", tka_min: "daq", tka_pop: "Eng ko'p tanlangan mavzular", tka_avg: "O'rtacha", tka_turns: "Gapirgan", tka_topics: "Mavzular", tka_last: "Oxirgi suhbat", tka_none: "Hali hech kim gaplashmagan.", tka_err: "Ma'lumotning bir qismi yuklanmadi. Sahifani yangilang.", tka_note: "Mavzular va oxirgi 7 kun 30.12.2026 dan boshlab hisoblanadi. 5 soniyadan qisqa va yakunlanmay yopilgan suhbatlar kirmaydi. Suhbat matni va ovozi saqlanmaydi.", 
    nav_talk: "Ovozli suhbat", tk_d: "Yaponcha gaplashib o'rganing", tk_h: "Yaponcha gaplashamiz", tk_sub: "Mavzuni tanlang va gapiring. Tushunmasangiz, o'zbekcha so'rang: tushuntirib beradi.",
    tk_topic: "Nima haqida gaplashamiz?", tk_mix: "Aralash", tk_mix_d: "1–12 mavzular", tk_who: "Suhbatdosh", tk_f: "ayol", tk_m: "erkak", tk_speed: "Tezlik", tk_slow: "Sekin", tk_norm: "Odatiy", tk_go: "Suhbatni boshlash", tk_len: "Bitta suhbat {0} daqiqagacha. Quloqchin bilan yaxshiroq eshitiladi.",
    tk_priv: "Suhbatdosh sun'iy intellekt (Google Gemini) va ba'zan xato qilishi mumkin. Ovozingiz Google'ga yuboriladi va xizmatni yaxshilash uchun ishlatilishi mumkin, shuning uchun shaxsiy ma'lumot aytmang.",
    tk_mic: "Mikrofonga ruxsat bering", tk_conn: "Ulanmoqda", tk_listen: "Sizni eshityapti", tk_speak: "Gapiryapti", tk_muted: "Mikrofon o'chiq", tk_mute: "Mikrofonni o'chirish", tk_unmute: "Mikrofonni yoqish", tk_end: "Tugatish", tk_type: "Yozib yuborish", tk_send: "Yuborish", tk_ph: "Yaponcha yoki o'zbekcha yozing",
    tk_q1: "Tushunmadim", tk_q2: "Sekinroq qaytaring", tk_q3: "Nima deyman?", tk_q4: "To'g'ri aytdimmi?", tk_words: "Mavzu so'zlari", tk_used: "{0} / {1} ishlatildi", tk_say1: "Gapiring yoki yozing",
    tk_done: "Suhbat tugadi", tk_time: "gaplashdingiz", tk_turns: "gap aytdingiz", tk_wused: "mavzu so'zi", tk_usedw: "Ishlatgan so'zlaringiz", tk_again: "Yana gaplashish", tk_other: "Boshqa mavzu", tk_lesson: "Mavzuni takrorlash", tk_total: "Jami: {0} daqiqa, {1} ta suhbat", tk_script: "Suhbat matni",
    tk_e_mic: "Mikrofonga ruxsat berilmadi. Brauzer sozlamalarida shu sayt uchun mikrofonni yoqing va qayta urining.", tk_e_nomic: "Mikrofon topilmadi.", tk_e_old: "Bu brauzerda ovozli suhbat ishlamaydi. Saytni Chrome yoki Safari'da oching.", tk_e_busy: "Hozir suhbatdosh band: bir vaqtda gaplashayotganlar ko'p. Bir-ikki daqiqadan keyin urinib ko'ring.",
    tk_e_day: "Bugungi suhbatlaringiz soni tugadi. Ertaga davom etamiz!", tk_e_off: "Bu bo'lim tez orada ishga tushadi.", tk_e_net: "Ulanib bo'lmadi. Internetni tekshirib, qayta urining.", tk_e_drop: "Aloqa uzildi.", tk_e_auth: "Qaytadan login qiling va yana urinib ko'ring.", tk_retry: "Qayta urinish" },
  en: { tk_c_f: "Kind teacher", tk_cd_f: "Gentle, explains calmly", tk_c_f2: "Joker", tk_cd_f2: "Teaches with jokes and puns", tk_c_f3: "Anime fan", tk_cd_f3: "Anime heroes and famous lines", tk_c_m: "Coach", tk_cd_m: "Full of energy, motivates you", tk_c_m2: "Strict master", tk_cd_m2: "Serious, teaches with proverbs", tk_c_m3: "Ironic friend", tk_cd_m3: "Teases you when you slip",
    tka_ppl: "people talked", tka_calls: "Calls", tka_all: "Total time", tka_week: "Last 7 days", tka_min: "min", tka_pop: "Most chosen topics", tka_avg: "Average", tka_turns: "Times spoken", tka_topics: "Topics", tka_last: "Last call", tka_none: "Nobody has talked yet.", tka_err: "Some data did not load. Refresh the page.", tka_note: "Topics and the last 7 days are counted from 30.12.2026. Calls under 5 seconds or closed without ending are not included. The text and audio of calls are not saved.", 
    nav_talk: "Voice chat", tk_d: "Learn by speaking Japanese", tk_h: "Let's talk in Japanese", tk_sub: "Pick a topic and speak. If you get lost, ask in English and you'll get an explanation.",
    tk_topic: "What shall we talk about?", tk_mix: "Mixed", tk_mix_d: "Lessons 1–12", tk_who: "Partner", tk_f: "woman", tk_m: "man", tk_speed: "Speed", tk_slow: "Slow", tk_norm: "Normal", tk_go: "Start talking", tk_len: "One conversation lasts up to {0} minutes. Headphones sound better.",
    tk_priv: "Your partner is an AI (Google Gemini) and can make mistakes. Your voice is sent to Google and may be used to improve its services, so don't share personal information.",
    tk_mic: "Allow the microphone", tk_conn: "Connecting", tk_listen: "Listening to you", tk_speak: "Speaking", tk_muted: "Microphone is off", tk_mute: "Turn microphone off", tk_unmute: "Turn microphone on", tk_end: "End", tk_type: "Type instead", tk_send: "Send", tk_ph: "Type in Japanese or English",
    tk_q1: "I don't understand", tk_q2: "Again, slower", tk_q3: "What do I say?", tk_q4: "Was that right?", tk_words: "Lesson words", tk_used: "{0} / {1} used", tk_say1: "Speak or type",
    tk_done: "Conversation finished", tk_time: "talking time", tk_turns: "things you said", tk_wused: "lesson words", tk_usedw: "Words you used", tk_again: "Talk again", tk_other: "Another topic", tk_lesson: "Review the lesson", tk_total: "Total: {0} min, {1} conversations", tk_script: "Transcript",
    tk_e_mic: "The microphone is blocked. Allow it for this site in your browser settings and try again.", tk_e_nomic: "No microphone found.", tk_e_old: "Voice chat doesn't work in this browser. Open the site in Chrome or Safari.", tk_e_busy: "Your partner is busy: many people are talking right now. Try again in a minute or two.",
    tk_e_day: "You've used all of today's conversations. See you tomorrow!", tk_e_off: "This section opens soon.", tk_e_net: "Couldn't connect. Check your internet and try again.", tk_e_drop: "The connection dropped.", tk_e_auth: "Log in again and retry.", tk_retry: "Try again" },
  ru: { tk_c_f: "Добрая учительница", tk_cd_f: "Объясняет мягко и спокойно", tk_c_f2: "Шутница", tk_cd_f2: "Учит с шутками и каламбурами", tk_c_f3: "Фанатка аниме", tk_cd_f3: "Герои и фразы из аниме", tk_c_m: "Тренер", tk_cd_m: "Энергичный, подбадривает", tk_c_m2: "Строгий мастер", tk_cd_m2: "Серьёзный, учит пословицами", tk_c_m3: "Ироничный друг", tk_cd_m3: "Подшучивает над ошибками",
    tka_ppl: "человек говорили", tka_calls: "Разговоры", tka_all: "Всего времени", tka_week: "За 7 дней", tka_min: "мин", tka_pop: "Самые популярные темы", tka_avg: "В среднем", tka_turns: "Реплик", tka_topics: "Темы", tka_last: "Последний разговор", tka_none: "Пока никто не разговаривал.", tka_err: "Часть данных не загрузилась. Обновите страницу.", tka_note: "Темы и последние 7 дней считаются с 30.12.2026. Разговоры короче 5 секунд и закрытые без завершения не входят. Текст и звук разговоров не сохраняются.", 
    nav_talk: "Голосовой чат", tk_d: "Учитесь, говоря по-японски", tk_h: "Поговорим по-японски", tk_sub: "Выберите тему и говорите. Если что-то непонятно, спросите по-русски: вам объяснят.",
    tk_topic: "О чём поговорим?", tk_mix: "Всё вместе", tk_mix_d: "Уроки 1–12", tk_who: "Собеседник", tk_f: "жен.", tk_m: "муж.", tk_speed: "Темп", tk_slow: "Медленно", tk_norm: "Обычно", tk_go: "Начать разговор", tk_len: "Один разговор до {0} минут. В наушниках слышно лучше.",
    tk_priv: "Собеседник — искусственный интеллект (Google Gemini), он может ошибаться. Ваш голос отправляется в Google и может использоваться для улучшения сервиса, поэтому не называйте личные данные.",
    tk_mic: "Разрешите доступ к микрофону", tk_conn: "Соединяем", tk_listen: "Слушает вас", tk_speak: "Говорит", tk_muted: "Микрофон выключен", tk_mute: "Выключить микрофон", tk_unmute: "Включить микрофон", tk_end: "Завершить", tk_type: "Написать", tk_send: "Отправить", tk_ph: "Пишите по-японски или по-русски",
    tk_q1: "Не понимаю", tk_q2: "Повторите медленнее", tk_q3: "Что мне сказать?", tk_q4: "Я правильно сказал(а)?", tk_words: "Слова урока", tk_used: "Использовано {0} / {1}", tk_say1: "Говорите или пишите",
    tk_done: "Разговор окончен", tk_time: "вы говорили", tk_turns: "ваших реплик", tk_wused: "слов урока", tk_usedw: "Слова, которые вы использовали", tk_again: "Поговорить ещё", tk_other: "Другая тема", tk_lesson: "Повторить урок", tk_total: "Всего: {0} мин, разговоров: {1}", tk_script: "Текст разговора",
    tk_e_mic: "Нет доступа к микрофону. Разрешите его для этого сайта в настройках браузера и попробуйте снова.", tk_e_nomic: "Микрофон не найден.", tk_e_old: "В этом браузере голосовой чат не работает. Откройте сайт в Chrome или Safari.", tk_e_busy: "Собеседник занят: сейчас разговаривает много людей. Попробуйте через минуту-две.",
    tk_e_day: "На сегодня разговоры закончились. До завтра!", tk_e_off: "Этот раздел скоро откроется.", tk_e_net: "Не удалось соединиться. Проверьте интернет и попробуйте снова.", tk_e_drop: "Связь прервалась.", tk_e_auth: "Войдите заново и попробуйте ещё раз.", tk_retry: "Повторить" },
});
const WS = "wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContentConstrained?access_token=";
const $ = s => document.querySelector(s), JA = /[\u3040-\u30ff\u4e00-\u9fff]/;
const ls = (k, d) => { try { return localStorage.getItem(k) || d; } catch (e) { return d; } }, put = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
const CH = ["f", "f2", "f3", "m", "m2", "m3"], chT = k => CH.includes(k) ? t("tk_c_" + k) : "";   // xarakter nomi; ko'rsatmasi worker'da (TALK_CH)
let C, call = null, WHO = [["f", "ゆき", "f"], ["m", "けん", "m"]];   // [kalit, ism, jins] — ro'yxatni Worker beradi, har biri boshqa yapon ovozi
export function initTalk(ctx) { C = ctx; }

// Bo'lim yoqilganmi? (Worker'da kalit bormi) Natija keyingi ochilishgacha eslab qolinadi.
export const talkOn = () => ls("talkOn", "1") === "1";
export async function checkTalk() {
  try { const r = await fetch(BOT_URL + "/talk"), j = await r.json(); put("talkOn", j.on ? "1" : "0"); if (Array.isArray(j.who) && j.who.length) WHO = j.who; return !!j.on; } catch (e) { return talkOn(); }
}

/* ---------- Ovoz ---------- */
const WORKLET = `class M extends AudioWorkletProcessor{constructor(){super();this.b=new Int16Array(1600);this.n=0;this.p=0;this.k=sampleRate/16000;this.s=0;this.c=0}
process(i){const x=i[0]&&i[0][0];if(!x)return true;for(let j=0;j<x.length;j++){this.s+=x[j];this.c++;this.p++;if(this.p>=this.k){this.p-=this.k;let v=this.s/this.c;this.s=0;this.c=0;v=v<-1?-1:v>1?1:v;this.b[this.n++]=v*32767;if(this.n===1600){const o=this.b;this.port.postMessage(o.buffer,[o.buffer]);this.b=new Int16Array(1600);this.n=0}}}return true}}registerProcessor("mirai-mic",M)`;
const toB64 = buf => { const u = new Uint8Array(buf); let s = ""; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); return btoa(s); };
const SILENCE = toB64(new ArrayBuffer(3200));
function fromB64(b) { const s = atob(b), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); const n = u.length >> 1, d = new DataView(u.buffer), f = new Float32Array(n); for (let i = 0; i < n; i++) f[i] = d.getInt16(i * 2, true) / 32768; return f; }

class Call {
  constructor(o) { Object.assign(this, o); this.srcs = new Set(); this.next = 0; this.muted = false; this.log = []; this.used = new Set(); this.turns = 0; this.live = false; this.over = false; }
  // Foydalanuvchi bosgan zahoti chaqiriladi (iPhone ovozni faqat shunda ochadi)
  async start() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC || !window.AudioWorkletNode || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw { k: "old" };
    try { if (navigator.audioSession) navigator.audioSession.type = "play-and-record"; } catch (e) {}
    this.ac = new AC(); this.ac.resume();
    this.out = this.ac.createAnalyser(); this.out.fftSize = 256; this.out.connect(this.ac.destination);
    this.onState("mic");
    try { this.mic = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 } }); }
    catch (e) { throw { k: e && (e.name === "NotFoundError" || e.name === "OverconstrainedError") ? "nomic" : "mic" }; }
    if (this.over) return this.free();
    this.onState("conn");
    const url = URL.createObjectURL(new Blob([WORKLET], { type: "text/javascript" }));
    await this.ac.audioWorklet.addModule(url); URL.revokeObjectURL(url);
    for (let lv = 0; ; lv++) try { await this.open(lv); break; } catch (e) { if (!(e && e.lite) || this.over) throw e; }
    if (this.over) return this.free();
    const src = this.ac.createMediaStreamSource(this.mic), node = this.node = new AudioWorkletNode(this.ac, "mirai-mic", { numberOfOutputs: 0 });
    this.inp = this.ac.createAnalyser(); this.inp.fftSize = 256; src.connect(this.inp); src.connect(node); this.src = src;
    node.port.onmessage = e => { if (this.live) this.tx({ realtimeInput: { audio: { data: this.muted ? SILENCE : toB64(e.data), mimeType: "audio/pcm;rate=16000" } } }); };
    this.t0 = Date.now(); this.live = true; this.onState("listen");
    this.tick = setInterval(() => { const s = (Date.now() - this.t0) / 1000; this.onTime(s, this.min * 60); if (s >= this.min * 60) this.end(); }, 500);
    try { this.lock = await navigator.wakeLock.request("screen"); } catch (e) {}
    this.tx({ realtimeInput: { text: "[The call has just started. Greet the learner in Japanese in one short sentence and ask your first simple question.]" } });
  }
  async open(lv) {
    let r, j = {};
    try {
      const idt = await C.S.user.getIdToken();
      r = await fetch(BOT_URL + "/talk", { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + idt }, body: JSON.stringify({ n: this.n, lang: LANG(), who: this.who, slow: this.slow, lite: lv }) });
    } catch (e) { throw { k: "net" }; }
    try { j = await r.json(); } catch (e) { throw { k: "off" }; }
    if (!j.token) throw { k: { off: "off", auth: "auth", day: "day", busy: "busy", fast: "busy" }[j.err] || "net" };
    this.min = j.min || 5; this.voice = `${j.voice || "?"} · ${lv}`;
    await new Promise((ok, no) => {
      const ws = this.ws = new WebSocket(WS + encodeURIComponent(j.token)); let ready = false;
      const tm = setTimeout(() => { if (!ready) { ws.onclose = null; ws.close(); no({ k: "net" }); } }, 15000);
      ws.onopen = () => ws.send(JSON.stringify({ setup: j.setup }));
      ws.onmessage = async e => {
        let m; try { m = JSON.parse(typeof e.data === "string" ? e.data : await e.data.text()); } catch (x) { return; }
        if (m.setupComplete && !ready) { ready = true; clearTimeout(tm); ok(); } else this.rx(m);
      };
      ws.onclose = e => {
        clearTimeout(tm); console.info("talk ws", e.code, e.reason);
        const busy = /quota|exhaust|limit|concurren|overload|unavailable/i.test(e.reason || "");
        if (!ready) return no(busy ? { k: "busy" } : { k: "net", lite: lv < 2 && e.code !== 1006 });
        if (!this.over) this.end(busy ? "busy" : "drop");
      };
    });
  }
  tx(o) { if (this.ws && this.ws.readyState === 1) this.ws.send(JSON.stringify(o)); }
  rx(m) {
    const s = m.serverContent; if (!s) return;
    if (s.inputTranscription && s.inputTranscription.text) this.say("me", s.inputTranscription.text);
    for (const p of (s.modelTurn && s.modelTurn.parts) || []) if (p.inlineData && /^audio\/pcm/.test(p.inlineData.mimeType || "audio/pcm")) this.play(p.inlineData.data, +((/rate=(\d+)/.exec(p.inlineData.mimeType) || [])[1] || 24000));
    if (s.outputTranscription && s.outputTranscription.text) this.say("ai", s.outputTranscription.text);
    if (s.interrupted) this.hush();
    if (s.turnComplete || s.interrupted) this.cur = {};
  }
  // Yozuv bo'lak-bo'lak keladi: bir navbat = bitta pufak. Sizning gapingiz doim javobdan oldin turadi.
  say(who, text, whole) {
    const cur = this.cur || (this.cur = {});
    let x = cur[who];
    if (!x) {
      x = cur[who] = { who, text: "" };
      const at = who === "me" && cur.ai ? this.log.indexOf(cur.ai) : this.log.length;
      this.log.splice(at, 0, x); x.before = who === "me" ? cur.ai : null;
    }
    x.text += text;
    if (who === "me") { if (!x.ja && JA.test(x.text)) { x.ja = true; this.turns++; } this.match(x.text); }
    this.onLog(x);
    if (whole) cur[who] = null;
  }
  match(text) {
    const s = text.replace(/[\s、。．・？?！!]/g, "");
    for (const v of this.words) { if (this.used.has(v.id)) continue;
      const f = [v.kana, v.kanji].filter(Boolean).map(x => x.replace(/[～\s]/g, "")).some(x => /ます$/.test(x) ? s.includes(x.slice(0, -1)) : (x.length > 1 || /[\u4e00-\u9fff]/.test(x)) && s.includes(x));
      if (f) { this.used.add(v.id); this.onWord(v); } }
  }
  play(b64, rate) {
    const f = fromB64(b64); if (!f.length || this.over) return;
    const b = this.ac.createBuffer(1, f.length, rate); b.copyToChannel(f, 0);
    const s = this.ac.createBufferSource(); s.buffer = b; s.connect(this.out);
    this.next = Math.max(this.next, this.ac.currentTime + 0.06); s.start(this.next); this.next += b.duration;
    this.srcs.add(s); this.onState("speak");
    s.onended = () => { this.srcs.delete(s); if (!this.srcs.size && !this.over) this.onState("listen"); };
  }
  hush() { this.srcs.forEach(s => { try { s.onended = null; s.stop(); } catch (e) {} }); this.srcs.clear(); this.next = 0; if (!this.over) this.onState("listen"); }
  text(s) { this.hush(); this.cur = {}; this.say("me", s, true); this.tx({ realtimeInput: { text: s } }); }
  help(s) { this.hush(); this.cur = {}; this.tx({ realtimeInput: { text: `[${s}]` } }); }
  level(an) { if (!an) return 0; const d = this.buf || (this.buf = new Uint8Array(128)); an.getByteTimeDomainData(d); let m = 0; for (let i = 0; i < 128; i += 2) { const v = Math.abs(d[i] - 128); if (v > m) m = v; } return Math.min(1, m / 70); }
  free() {
    clearInterval(this.tick); this.live = false;
    try { if (this.ws) { this.ws.onclose = null; this.ws.close(1000); } } catch (e) {}
    this.srcs.forEach(s => { try { s.onended = null; s.stop(); } catch (e) {} }); this.srcs.clear();
    if (this.mic) this.mic.getTracks().forEach(x => x.stop());
    try { if (this.node) this.node.port.onmessage = null; if (this.ac && this.ac.state !== "closed") this.ac.close(); } catch (e) {}
    try { if (this.lock) this.lock.release(); } catch (e) {}
  }
  end(why) { if (this.over) return; this.over = true; const sec = this.t0 ? Math.round((Date.now() - this.t0) / 1000) : 0; this.free(); this.onEnd(sec, why); }
}

/* ---------- Sahifalar ---------- */
const S = { n: 1, who: "f", slow: true };
const seg = (id, items, v) => `<div class="seg tk-seg" id="${id}">${items.map(([k, l]) => `<button type="button" data-v="${k}" class="${String(k) === String(v) ? "on" : ""}" aria-pressed="${String(k) === String(v)}">${l}</button>`).join("")}</div>`;
const topic = n => n ? `${n}. ${lessonTitle(n)}` : t("tk_mix");
const mmss = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

export async function viewTalk(params) {
  const q = params && params.get("l"), pr = q !== null && q !== undefined && q !== "" && LESSONS.includes(+q) ? +q : null;
  S.n = pr !== null ? pr : +ls("tkN", "1"); if (S.n && !LESSONS.includes(S.n)) S.n = 1;
  S.slow = ls("tkSlow", "1") === "1";
  C.loading();
  const [on, tot] = await Promise.all([checkTalk(), getDoc(doc(C.db, "users", C.S.user.uid, "meta", "talk")).then(d => d.exists() ? d.data() : null).catch(() => null)]);
  if (!/^#\/talk/.test(location.hash)) return;
  S.who = ls("tkWho", "f"); if (!WHO.some(w => w[0] === S.who)) S.who = WHO[0][0];
  pick(on, tot);
}
function pick(on, tot, err) {
  C.page(`<div class="tk">
    <header class="tk-top"><div><h1>${t("tk_h")}</h1><p class="muted">${t("tk_sub")}</p>${tot && tot.calls ? `<p class="hint">${t("tk_total", Math.max(1, Math.round((tot.sec || 0) / 60)), tot.calls)}</p>` : ""}</div>${art("talk", "hero-art", true)}</header>
    ${err ? `<p class="tk-err" role="alert">${esc(t("tk_e_" + err))}</p>` : ""}
    ${!on ? `<section class="card center"><p>${t("tk_e_off")}</p></section>` : `
    <section class="card"><h2>${t("tk_topic")}</h2>
      <div class="tk-list" id="tk-list">${[...LESSONS, 0].map(n => `<button type="button" data-n="${n}" class="${n === S.n ? "on" : ""}" aria-pressed="${n === S.n}"><b>${n || "全"}</b><span>${esc(n ? lessonTitle(n) : t("tk_mix"))}</span></button>`).join("")}</div>
      <div class="tk-opt"><div><h3>${t("tk_who")}</h3><div class="tk-ppl" id="tk-who">${WHO.map(([k, n, g]) => `<button type="button" data-v="${k}" class="${k === S.who ? "on" : ""}" aria-pressed="${k === S.who}"><span><b class="jp">${n}</b><em>${chT(k) || t(g === "m" ? "tk_m" : "tk_f")}</em></span>${chT(k) ? `<small>${t("tk_cd_" + k)}</small>` : ""}</button>`).join("")}</div></div><div><h3>${t("tk_speed")}</h3>${seg("tk-slow", [["1", t("tk_slow")], ["0", t("tk_norm")]], S.slow ? "1" : "0")}</div></div>
      <button type="button" class="btn primary wide tk-go" id="tk-go">${t("tk_go")}</button>
      <p class="hint">${t("tk_len", 5)}</p></section>
    <p class="hint tk-priv">${t("tk_priv")}</p>`}
  </div>`, "talk");
  if (!on) return;
  const wire = (sel, f) => { const box = $(sel); box.onclick = e => { const b = e.target.closest("button"); if (!b) return; box.querySelectorAll("button").forEach(x => { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", x === b); }); f(b.dataset); }; };
  wire("#tk-list", d => { S.n = +d.n; put("tkN", d.n); }); wire("#tk-who", d => { S.who = d.v; put("tkWho", d.v); }); wire("#tk-slow", d => { S.slow = d.v === "1"; put("tkSlow", d.v); });
  $("#tk-go").onclick = () => talkNow(tot);
}

function talkNow(tot) {
  const seen = new Set(), words = VOCAB.filter(v => (S.n ? v.l === S.n : true) && !seen.has(v.kana) && seen.add(v.kana)), show = S.n ? words : [], name = (WHO.find(w => w[0] === S.who) || WHO[0])[1];
  C.page(`<div class="tk-call" data-st="conn">
    <div class="tk-head"><span class="tk-topic">${esc(topic(S.n))}${chT(S.who) ? ` · ${chT(S.who)}` : ""}</span><span class="tk-time" id="tk-time">0:00</span></div>
    <div class="tk-stage"><div class="tk-sun" id="tk-sun"><i></i><b class="jp">${name}</b></div><p class="tk-st" id="tk-st" role="status">${t("tk_conn")}</p></div>
    <div class="tk-log" id="tk-log" aria-live="polite"></div>
    ${show.length ? `<details class="tk-words" id="tk-words"><summary><span>${t("tk_words")}</span><small id="tk-cnt">${t("tk_used", 0, show.length)}</small></summary>
      <div class="tk-ws">${show.map(v => `<span data-w="${esc(v.id)}" title="${esc(v.uz)}"><b>${esc(v.kana)}</b> ${esc(v.uz)}</span>`).join("")}</div><div class="tk-gr">${(GRAMMAR[S.n] || []).map(g => `<span>${esc(g.p)}</span>`).join("")}</div></details>` : ""}
    <div class="tk-help" id="tk-help">${["tk_q1", "tk_q2", "tk_q3", "tk_q4"].map(k => `<button type="button" class="btn sm" data-h="${k}" disabled>${t(k)}</button>`).join("")}</div>
    <form class="tk-form" id="tk-form" hidden><input name="s" maxlength="200" autocomplete="off" placeholder="${esc(t("tk_ph"))}" aria-label="${esc(t("tk_ph"))}"><button class="btn primary">${t("tk_send")}</button></form>
    <div class="tk-bar"><button type="button" id="tk-mute" disabled aria-label="${t("tk_mute")}">${IC.mic}</button><button type="button" id="tk-end" class="end">${IC.end}<span>${t("tk_end")}</span></button><button type="button" id="tk-kb" disabled aria-label="${t("tk_type")}">${IC.kb}</button></div>
  </div>`, "talk");
  const root = $(".tk-call"), log = $("#tk-log"), sun = $("#tk-sun"), st = $("#tk-st"); let raf = 0, hid = 0, state = "conn";
  const setSt = s => { state = s; root.dataset.st = s; st.textContent = s === "listen" && c.muted ? t("tk_muted") : t({ mic: "tk_mic", conn: "tk_conn", listen: "tk_listen", speak: "tk_speak" }[s]);
    if (s === "listen" || s === "speak") root.querySelectorAll("[disabled]").forEach(x => x.disabled = false); };
  const c = call = new Call({ n: S.n, who: S.who, slow: S.slow, words, onState: setSt,
    onTime: (s, max) => { const e = $("#tk-time"); e.textContent = mmss(s); e.classList.toggle("low", max - s < 30); },
    onLog: x => {
      const near = log.scrollHeight - log.scrollTop - log.clientHeight < 90;
      if (!x.el) { x.el = document.createElement("p"); x.el.className = "tk-b " + x.who; x.before && x.before.el ? log.insertBefore(x.el, x.before.el) : log.append(x.el); }
      x.el.textContent = x.text.trim(); if (near) log.scrollTop = log.scrollHeight;
    },
    onWord: v => { const e = root.querySelector(`[data-w="${CSS.escape(v.id)}"]`); if (e) e.classList.add("on"); const n = $("#tk-cnt"); if (n) { n.textContent = t("tk_used", c.used.size, show.length); n.classList.remove("pop"); void n.offsetWidth; n.classList.add("pop"); } },
    onEnd: (sec, why) => { stop(); C.setCleanup(null); finish(c, sec, why, tot); } });
  const still = matchMedia("(prefers-reduced-motion:reduce)").matches; let lv = 0;
  const draw = () => { const v = c.live ? c.level(state === "speak" ? c.out : c.muted ? null : c.inp) : 0; lv += (v - lv) * .3; sun.style.setProperty("--lv", lv.toFixed(3)); raf = requestAnimationFrame(draw); };
  if (!still) draw();
  const vis = () => { clearTimeout(hid); if (document.hidden) hid = setTimeout(() => c.end(), 30000); };
  document.addEventListener("visibilitychange", vis);
  const stop = () => { cancelAnimationFrame(raf); clearTimeout(hid); document.removeEventListener("visibilitychange", vis); call = null; };
  C.setCleanup(() => { if (c.over) return; c.over = true; const sec = c.t0 ? Math.round((Date.now() - c.t0) / 1000) : 0; c.free(); stop(); save(c, sec); });
  $("#tk-end").onclick = () => c.end();
  $("#tk-mute").onclick = e => { c.muted = !c.muted; const b = e.currentTarget; b.classList.toggle("off", c.muted); b.setAttribute("aria-label", t(c.muted ? "tk_unmute" : "tk_mute")); b.innerHTML = c.muted ? IC.mute : IC.mic; if (state === "listen") setSt("listen"); };
  $("#tk-kb").onclick = () => { const f = $("#tk-form"); f.hidden = !f.hidden; if (!f.hidden) f.s.focus(); };
  $("#tk-form").onsubmit = e => { e.preventDefault(); const f = e.target, s = f.s.value.trim(); if (!s || !c.live) return; f.s.value = ""; c.text(s); };
  $("#tk-help").onclick = e => { const b = e.target.closest("[data-h]"); if (!b || !c.live) return; const L = { uz: "Uzbek", ru: "Russian", en: "English" }[LANG()];
    c.help({ tk_q1: `The learner pressed "I don't understand". In ${L}, briefly explain what you just said, then say it again in simple Japanese.`, tk_q2: "The learner pressed \"again, slower\". Repeat your last Japanese sentence, clearly slower.", tk_q3: `The learner does not know what to say. In ${L}, suggest one short answer to your last question, say it in Japanese, and ask them to repeat it.`, tk_q4: `The learner asks whether their last Japanese sentence was correct. In ${L}, answer honestly and briefly; if it was wrong, say the correct Japanese sentence.` }[b.dataset.h]); };
  c.start().catch(e => { if (c.over) return; console.warn("talk", e); c.over = true; c.free(); stop(); C.setCleanup(null); const k = (e && e.k) || "net"; pick(k !== "off", tot, k === "off" ? "" : k); });
}
const IC = {
  mic: `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor"/><path d="M6 11.5a6 6 0 0 0 12 0M12 17.5V21M9 21h6" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>`,
  mute: `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor"/><path d="M6 11.5a6 6 0 0 0 12 0M12 17.5V21M9 21h6M4 4l16 16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>`,
  end: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 14.5c5-5 13-5 18 0l-2 3-4-1.6v-2.6a11 11 0 0 0-6 0v2.6L5 17.5z" fill="currentColor"/></svg>`,
  kb: `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="6" width="19" height="12" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M8 14.2h8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`,
};
// ln: qaysi mavzuda nechta suhbat (l0 = aralash), dy: kunlar bo'yicha { s: soniya, c: suhbat }. Suhbat matni va ovozi saqlanmaydi.
const dayKey = (d = 0) => new Date(Date.now() + 5 * 36e5 - d * 864e5).toISOString().slice(0, 10);
export async function adminTalk(users, { nameHTML, fmtDt }) {
  const box = document.querySelector("#adm-talk"); if (!box) return;
  const all = await Promise.all(users.map(u => getDoc(doc(C.db, "users", u.uid, "meta", "talk")).then(d => d.exists() ? { u, d: d.data() } : null).catch(() => false)));
  if (!box.isConnected) return;
  const rows = all.filter(x => x && x.d.calls).sort((a, b) => (b.d.last || 0) - (a.d.last || 0)), lost = all.filter(x => x === false).length;
  const sum = f => rows.reduce((n, x) => n + (f(x.d) || 0), 0), min = s => s ? Math.max(1, Math.round(s / 60)) : 0;
  const day = (d, i, k) => d.dy && d.dy[dayKey(i)] ? d.dy[dayKey(i)][k] : 0, week = (d, k) => [0, 1, 2, 3, 4, 5, 6].reduce((n, i) => n + (day(d, i, k) || 0), 0);
  const tn = k => k === "l0" ? t("tk_mix") : +k.slice(1) + ". " + lessonTitle(+k.slice(1)), tops = o => Object.entries(o || {}).sort((a, b) => b[1] - a[1]);
  const agg = {}; rows.forEach(x => Object.entries(x.d.ln || {}).forEach(([k, n]) => { agg[k] = (agg[k] || 0) + n; }));
  const kpi = (n, l, u = "") => `<div class="kpi"><b>${n}${u ? `<small> ${u}</small>` : ""}</b><span>${l}</span></div>`;
  box.innerHTML = !rows.length ? `<p class="muted">${t(lost ? "tka_err" : "tka_none")}</p>` : `
    <div class="kpis row">${kpi(rows.length, t("tka_ppl"))}${kpi(sum(d => d.calls), t("tka_calls"))}${kpi(min(sum(d => d.sec)), t("tka_all"), t("tka_min"))}${kpi(min(sum(d => week(d, "s"))), t("tka_week"), t("tka_min"))}</div>
    ${tops(agg).length ? `<p class="tka-top"><b>${t("tka_pop")}:</b> ${tops(agg).slice(0, 5).map(([k, n]) => `${esc(tn(k))} (${n})`).join(" · ")}</p>` : ""}
    <div class="tbl-wrap"><table class="tbl tka"><tr><th>${t("username")}</th><th class="r">${t("tka_calls")}</th><th class="r">${t("tka_all")}</th><th class="r">${t("tka_avg")}</th><th class="r">${t("tka_turns")}</th><th>${t("tka_topics")}</th><th>${t("tka_last")}</th></tr>
    ${rows.map(({ u, d }) => `<tr><td class="who"><b>${nameHTML(u)}</b></td><td class="r" data-l="${t("tka_calls")}">${d.calls}</td><td class="r" data-l="${t("tka_all")}">${mmss(d.sec || 0)}</td><td class="r" data-l="${t("tka_avg")}">${mmss(Math.round((d.sec || 0) / d.calls))}</td><td class="r" data-l="${t("tka_turns")}">${d.turns || 0}</td><td class="tp">${tops(d.ln).slice(0, 3).map(([k, n]) => `${esc(tn(k))} (${n})`).join(", ") || "—"}</td><td class="la">${fmtDt(d.last)}</td></tr>`).join("")}</table></div>
    ${lost ? `<p class="hint">${t("tka_err")}</p>` : ""}<p class="hint">${t("tka_note")}</p>`;
}
async function save(c, sec) {
  if (sec < 5 || !C.S.user) return;
  try { await setDoc(doc(C.db, "users", C.S.user.uid, "meta", "talk"), { sec: increment(sec), calls: increment(1), turns: increment(c.turns), last: Date.now(), ln: { ["l" + S.n]: increment(1) }, dy: { [dayKey()]: { s: increment(sec), c: increment(1) } } }, { merge: true }); if (c.turns) await addPractice(c.turns); } catch (e) { console.warn("talk save", e); }
}
function finish(c, sec, why, tot) {
  save(c, sec);
  const total = { sec: ((tot && tot.sec) || 0) + sec, calls: ((tot && tot.calls) || 0) + (sec >= 5 ? 1 : 0) }, used = c.words.filter(v => c.used.has(v.id)), lines = c.log.filter(x => x.text.trim());
  C.page(`<div class="tk">
    <section class="card tk-fin"><h1>${t("tk_done")}</h1>${why ? `<p class="tk-err" role="alert">${esc(t("tk_e_" + why))}</p>` : ""}
      <div class="tk-kpi"><div><b>${mmss(sec)}</b><span>${t("tk_time")}</span></div><div><b>${c.turns}</b><span>${t("tk_turns")}</span></div><div><b>${used.length}</b><span>${t("tk_wused")}</span></div></div>${C.S.profile && C.S.profile.isAdmin && c.voice ? `<p class="hint">${esc(c.voice)}</p>` : ""}
      ${used.length ? `<h2>${t("tk_usedw")}</h2><div class="tk-ws">${used.map(v => `<span class="on"><b>${esc(v.kana)}</b> ${esc(v.uz)}</span>`).join("")}</div>` : ""}
      <div class="tk-act"><button type="button" class="btn primary" id="tk-again">${t("tk_again")}</button><button type="button" class="btn" id="tk-other">${t("tk_other")}</button>${S.n ? `<a class="btn ghost" href="#/learn/${S.n}">${t("tk_lesson")}</a>` : ""}</div></section>
    ${lines.length ? `<details class="card tk-script"><summary><b>${t("tk_script")}</b></summary><div class="tk-log open">${lines.map(x => `<p class="tk-b ${x.who}">${esc(x.text.trim())}</p>`).join("")}</div></details>` : ""}
  </div>`, "talk");
  $("#tk-again").onclick = () => talkNow(total); $("#tk-other").onclick = () => pick(true, total);
}
