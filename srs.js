// Vaqtli takrorlash (SRS): har bir kanji/so'z/harf 1 → 3 → 7 → 16 → 35 → 90 kundan keyin qaytadi.
// Mavjud statistika yozuviga ikki maydon qo'shiladi: b — bosqich, d — keyingi kun raqami.
export const dayNo = (ts = Date.now()) => { const x = new Date(ts); return Math.floor((ts - x.getTimezoneOffset() * 60e3) / 864e5); };
export const STEPS = [1, 1, 3, 7, 16, 35, 90];
// Eski yozuvlarda b/d yo'q: ketma-ket to'g'ri javoblar soni va oxirgi sanadan taxmin qilamiz
const boxOf = s => s.b != null ? s.b : Math.min(3, s.s || 0);
export const dueOf = s => s.d != null ? s.d : dayNo(s.t || Date.now()) + STEPS[boxOf(s)];
export const isDue = (s, today = dayNo()) => !!s && s.seen > 0 && dueOf(s) <= today;

// Javobdan keyin (s.s, s.t yangilanishidan OLDIN chaqiriladi)
export function srsUpd(s, ok, today = dayNo()) {
  if (!ok) { s.b = 0; s.d = today + 1; return; }
  const due = s.seen ? dueOf(s) : today, b = s.seen ? boxOf(s) : 0;
  if (!s.seen || due <= today || b === 0) { s.b = Math.min(6, b + 1); s.d = today + STEPS[s.b]; }
  else { s.b = b; s.d = due; }                       // muddatidan oldin takrorlansa bosqich oshmaydi
}
// Muddati kelganlar: avval zaif (bosqichi past), keyin ko'p kechikkanlari
export function dueList(stats, map, today = dayNo()) {
  return Object.keys(stats || {}).filter(id => map[id] && isDue(stats[id], today)).map(id => ({ id, s: stats[id], late: today - dueOf(stats[id]) }))
    .sort((a, b) => boxOf(a.s) - boxOf(b.s) || b.late - a.late);
}
export function nextDue(statsList, today = dayNo()) {
  let n = 0; statsList.forEach(st => Object.values(st || {}).forEach(s => { if (s.seen > 0 && dueOf(s) === today + 1) n++; }));
  return n;
}
