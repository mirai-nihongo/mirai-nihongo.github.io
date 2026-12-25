# MIRAI 未来 — Japanese Learning Platform

> Learn Japanese. Build Your Mirai.

112 ta kanji (ユニット 1–10) ni yodlash va test qilish sayti.

**Sayt:** https://mirai-nihongo.github.io/

- 4 xil savol turi (kanji → o'qilishi, o'qilishi → kanji, rasm → kanji, kanji → ma'no), 4–12 variant
- Unit tanlash, xatolar ustida ishlash, natijalar tarixi, reyting
- **Lug'at** (1–10 mavzu, 403 so'z): so'z → ma'no, ma'no → so'z, kanji → o'qilishi, klaviaturada yozib javob
- **Gaplar** (1–10 mavzu, 293 gap): tarjima (variantli va yozma), so'zlarni tartiblash, bo'sh joyni to'ldirish, har bir gap uchun grammatik izoh
- **O'qib tushunish** (読解): 10 ta matn (bo'sh joyni to'ldirish va savol-javob), vaqt chegarasi 5/8/10/15 daqiqa, imtihon simulyatsiyasi, furigana rejimlari, tinglash rejimi, natijada gapma-gap tarjima
- **Tinglash** (聴解): 70 ta audio, 3 qiyinlik darajasi (★ sekin, cheksiz · ★★ 3 marta · ★★★ tabiiy tezlik, 2 marta); rasmni topish, ○/×, javobni yozish, mos javob, dialog bo'yicha savol. Admin har bir audio uchun inson ovozini brauzerda yozib qo'yishi mumkin (Tinglash → 🎙 Ovoz yozish)
- **Grammatika** (文法): 練習A mavzulari bo'yicha 121 savol — bo'sh joyga ko'makchi, so'roq so'zi, fe'l/sifat shakli, xato gapni topish, mos javob, shaklni yozish
- Reytingda har kategoriya 1-o'rni egasiga stiker (🔥🖌️📚✍️📖🎧🧩)
- Ichki hiragana/katakana klaviatura (゛ ゜ 小, きゃ/きって kabi birikmalar) va lotin harflardan avtomatik kana
- Har kim o'z login-paroli bilan kiradi; admin panel

Yangi mavzu qo'shish: `vocab-data.js` (so'zlar) va `sentence-data.js` (grammatika va gaplar), `grammar-data.js` (grammatika testi), `listen-data.js` + `audio/` (tinglash).

Texnik: GitHub Pages (sahifalar) + Firebase Auth va Firestore (login va natijalar).
Firestore xavfsizlik qoidalari — `firestore.rules`.

Yangi (v50): harflar bo'limi (hiragana/katakana), vaqtli takrorlash (SRS), kunlik maqsad va 🔥, yozish mashqi, umumiy qidiruv, mehmon rejimi, ilova sifatida o'rnatish, 20 ta o'qish matni, tilaklar archasi.
Versiyani oshirish: `tools/bump.sh 50 51` va `sw.js` dagi raqam.
Chiziqlar tartibi (`strokes.js`): [KanjiVG](https://kanjivg.tagaini.net), © Ulrich Apel, CC BY-SA 3.0.

## v51: ilova
- `#/app` (pwa.js): Android uchun `MIRAI.apk` va Chrome'ning bir bosishda o'rnatishi, iPhone uchun bosh ekranga qo'shish yo'l-yo'rig'i. Ulashish havolasi: https://mirai-nihongo.github.io/?go=/app
- `MIRAI.apk` — Trusted Web Activity (`uz.mirainihongo.app`): saytning o'zini ochadi, shuning uchun sayt yangilansa qayta yig'ish shart emas.
- `.well-known/assetlinks.json` ilovaning imzosini tasdiqlaydi (`.nojekyll` shu fayl chiqishi uchun kerak). Imzo kaliti repo'da SAQLANMAYDI.

## v52: ovozli suhbat (#/talk)
- `talk.js`: yaponcha jonli ovozli suhbat (Gemini Live, `gemini-4-live`). Mavzu so'zlari va grammatikasi doirasida gaplashadi, kerak bo'lsa sayt tilida tushuntiradi.
- `bot/worker.js` → `/talk`: foydalanuvchini tekshirib, bitta suhbatga yetadigan qisqa muddatli token beradi. Ko'rsatma (prompt) token ichida qulflangan. Kalit faqat Cloudflare'dagi **GEMINI_KEY** yashirin sozlamasida turadi, repo'da yoki saytda EMAS.
- GEMINI_KEY qo'yilmagan bo'lsa bo'lim saytda ko'rinmaydi.
- Lug'at yoki grammatika o'zgarsa: `node tools/talk-data.mjs`, so'ng worker.js ni Cloudflare'ga qayta qo'ying.
- Ovoz: `/talk` Google kutubxonasidan ja-JP (asl yapon) ovozlarini o'zi tanlaydi; `languageCode: "ja-JP"` shart, aks holda talaffuz en-US ga sozlanadi. Tanlangan ovozlar: `/talk?voices=1`. Qo'lda belgilash: worker'dagi `TALK_PIN`.
- Tushuntirish tili = saytda tanlangan til (uz/ru/en), har biri uchun alohida ko'rsatma: `TALK_HELP`.

## v54: rasmli bo'limlar
- `art.js` + `img/art/*.webp`: har bo'lim va mavzuning shaffof fonli rasmi va rangi (`TINT`). Rasm nomi = bo'lim kaliti (`kanji`, `l1`…`l12`). Rasmni almashtirsangiz fayl nomini ham o'zgartiring (service worker rasmlarni keshlaydi).
- Kartochka: `.acard` (rasm o'ng yarmida; sichqoncha borganda yoki bosilganda kattalashadi). Ichki sahifa sarlavhasiga rasmni `heroArt()` o'zi qo'yadi.

## v56: sevimli bo'limlar
- `fav.js`: bo'lim sarlavhasidagi yulduzcha (`starTitle`), `users/{uid}/meta/fav` → `{ list: [...] }`, oxirgi belgilangani birinchi. Bosh sahifada "Sevimli bo'limlar" qatori eng tepada chiqadi.

## v57: darslik uslubidagi dizayn
- Qoidalar: `ui-ux-pro-max` skillining UX qoidalari (kontrast 4.5:1, tugma balandligi, bitta asosiy tugma, emoji o'rniga chizma belgi). Uslub MIRAI uchun alohida tanlangan.
- Ranglar `style.css` boshidagi `:root` da (kunduz/tun). `--act` faqat asosiy tugma foni, `--red` matndagi qizil, `--solid` tanlangan holat.
- Shrift: Zen Maru Gothic (hamma yozuv, 3 til) va Klee One (o'rganiladigan kana/kanji, maktab darsligidagi shakl).
- `icons.js`: Lucide belgilari, `ic("sound")`. Sayt tugma va sarlavhalarida emoji ishlatilmaydi (o'quv kartochkalaridagi rasm-emoji bundan mustasno).
- `img/scene-*.webp`: bosh sahifa va kirish manzarasi (kunduz/tun; `-s` telefon uchun).
- Telefonda pastki menyu `#tabbar`; til va mavzu tugmalari foydalanuvchi menyusida (`#um-set`).
