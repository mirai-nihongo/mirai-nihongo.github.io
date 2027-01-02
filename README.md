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
- Telefonda pastki menyu `#tabbar`; til va mavzu tugmalari foydalanuvchi menyusida (`#um-set`).

## v58: haqiqiy fotolar
- AI chizgan rasmlar olib tashlandi. Hamma fotolar Pexels'dan (Pexels License: bepul, muallif ko'rsatish shart emas). Manba: `https://www.pexels.com/photo/<raqam>/`.
- Kartochkalar (`img/ph/*.webp`): learn: 33229953, kana: 1498273, talk: 7564375, kanji: 30960017, vocab: 5473023, sent: 33390911, read: 18848524, listen: 7241444, gram: 15830266, live (`live2.webp`): 3183196, history: 31267563, admin: 17634813, l1: 8190802, l2: 31827099, l3: 33341973, l4: 210528, l5: 23345456, l6: 31418932, l7: 6305599, l8: 33368124, l9: 9008841, l10: 31071006, l11: 39648515, l12: 34974797, write: 29583280, review: 9785146, friends: 7964140, contact: 5844847, search: 33388641, tree: 10674024. Manzara: kunduz 209798, tun 2451038 (`img/fuji-*.webp`, `-s` telefon uchun).
- `art.js` dagi `BLUR`: har fotoning 20x14 nuqtali nusxasi, kartochkaning xira foni. Fotoni almashtirsangiz uni ham yangilang va fayl nomini o'zgartiring (service worker keshi).
- Kompyuterda ustiga borganda foto kattalashib xiralashadi (`filter: blur`), telefonda bosilganda faqat `opacity` ishlatiladi (yengil).

### v60: tanlangan holat va ikkala rejim ranglari
Tanlangan narsa ramkasiz, `--sel` rangi bilan ajraladi (unit, savol turi, segment, til, suhbat mavzusi). Tungi rejimda fon to'qroq, kartochkalar ochroq; oppoq bo'laklar yo'q. Fokus ramkasi faqat klaviaturada (`data-ptr`, app.js).

### v63–v64: yuklanish, pastki menyu, takrorlash
- `loader()` (ui.js): torii animatsiyasi, 250 ms dan uzoq yuklanishda chiqadi. Boshlang'ich nusxasi `index.html` ichida, birini o'zgartirsangiz ikkinchisini ham o'zgartiring.
- Pastki menyu qayta chizilmaydi (`tabMark`), belgi `--i` orqali suriladi.
- `#/review` avval sozlama ko'rsatadi, test `#/review?go=1` da boshlanadi; tanlov `localStorage.rvConf`.

### v65: tezlik
- `tools/bump.sh` o'rniga `python3 tools/version.py`: har fayl versiyasi o'z mazmunidan. **Har chiqarishdan oldin ishga tushiring.** O'zgarmagan fayllar foydalanuvchi keshida qoladi.
- index.html dagi modulepreload ro'yxatini ham shu skript yozadi. Shrift CSS i `fonts.css` da, sahifani to'sib turmaydi.
- Bosh sahifa ma'lumotlari profil bilan parallel so'raladi va xotiradan darrov chiqadi (`hubPre`, `hubMem`).

### v66: ilovadek ochilish va tanlash animatsiyasi
- `zoom.js`: `a.acard` bosilganda kattalashib ochiladi, orqaga qaytganda joyiga kichrayadi (sahifa oldingi suriladigan joyiga ham qaytadi).
- fx.js oxiri: bitta tanlanadigan qatorda `.sl` belgisi suriladi, ko'p tanlanadiganda rang `--tx/--ty` nuqtadan yoyiladi.
- /img fayllari telefonda keshlanadi: rasm almashsa yangi nom bering (`FILE`, art.js).

### v67: Mini App kompyuterda
`tgDesktop` (tgbot.js): Telegram Desktop da keng ekran (`requestFullscreen`, Bot API 8.0+), tanlov `localStorage.tgFull`; eski versiyada tugma saytni brauzerda ochadi.

### v68: ochilish animatsiyasi iPhone uslubida
Foto kattalashmaydi, asta yo`qoladi, o`rnida bo`lim nomi va kanjisi. Qolgan ekran `recede()` bilan orqaga ketib xiralashadi. Manzil pardadan OLDIN almashadi: iOS surib qaytish surati toza chiqsin (`zoomHold`).

### v69: qaytganda foto lip etmaydi
`patchHub`/`patch` (app.js): yangi maʼlumot kelsa bosh sahifada faqat oʻzgargan joy almashadi. `keepArt`/`reuseArt`: foto elementlari sahifalar orasida saqlanadi.

### v70: orqaga tugmasi va oʻzi yangilanish
- Telefonda pastki menyu faqat 5 ta asosiy sahifada (`has-tabs`), qolganida `body.sub` va tepada `#bk`. Qayerga qaytish: `parentOf` (app.js).
- `checkUpdate`: ekranga qoʻshilgan ilova qayta ochilganda yangi versiya boʻlsa oʻzi yangilanadi (test, oʻyin, yozish paytida emas).

### v72: yuklanishda qotib qolish tuzatildi
- Sabab: GitHub Pages CDN `?v=` ga qaramaydi, chiqarishdan keyin ~10 daqiqa eski faylni yangi versiya deb berishi mumkin edi, service worker esa uni saqlab qolardi.
- Endi brauzer `v/<nom>.<hash>.js|css` ni oladi (`python3 tools/version.py` yaratadi, `v/` ni qo'lda tahrirlamang). Oxirgi 8 ta chiqarish fayllari turadi.
- index.html boshidagi skript: modul xatosida keshni tozalab bir marta qayta ochadi, 12 soniyada ochilmasa tugma chiqadi. `loading()` 9 soniyadan keyin «Qayta urinish» beradi.

### v73: yopilish animatsiyasi
Parda ichida kartochkaning nusxasi (`.zo-c`) turadi va oxirida asli bilan ustma-ust tushadi, almashish sezilmaydi. Animatsiya bosh sahifa chizilib boʻlgach boshlanadi.

### v74: kirishda osilib qolish
- `fs.js`: bazani faqat shu fayldan import qiling. O'qish 2,5 s da kelmasa firestore-lite (HTTP) zaxirasi ishlaydi, 20 s da xato qaytaradi. Zaxira ko'p ishlagan qurilmada long polling yoqiladi (`localStorage.fsLP`).
- Kirish so'rovlari (accounts:lookup, securetoken) 6 s da uzilib qayta so'raladi (app.js).
- Ochilishda yozish ishlari kutilmaydi (`atMost`). Profil kelmasa login emas, «Qayta urinish» chiqadi.
- Xabardagi kod: F fayllar, A kirish serveri, P profil, S statistika, H sahifa.
- Sinov: osilib qolishni sun'iy yasash (Listen/Write kanali, accounts:lookup).

### v75: kunlik eslatma faqat ruxsat bilan (bot)
- Soat 19:00 dan keyin bot har kishidan bir marta so'raydi (`botsubs.asked`). «Ha» demagan odamga kunlik eslatma yuborilmaydi.
- Har eslatma ostida «Eslatmani o'chirish» va «Vaqti» tugmalari. `/stop` eslatmani ham o'chiradi (`was` da vaqti saqlanadi, `/on` qaytaradi), Mini App'ga qayta kirish `/stop` ni bekor qilmaydi.
- `bot/worker.js` = `worker.src.js` + `const KJ` ro'yxati. O'zgartirgach Cloudflare'ga qayta qo'ying.

### v76: admin panelda ovozli suhbat statistikasi
- `adminTalk` (talk.js): `users/{uid}/meta/talk` dan o'qiydi. Yangi maydonlar: `ln` (mavzu bo'yicha soni, l0 = aralash), `dy` (kun bo'yicha soniya va soni). Suhbat matni va ovozi saqlanmaydi.

### v77: natija yo'qolmaydi
- Sabab: yozish kanali (Write/channel) qotgan telefonda `batch.commit()` tugamasdi, «Natija saqlanmoqda…» da qolib, sahifa yopilsa natija yo'qolardi.
- `commitSafe` / `putDoc` (fs.js): avval firestore-lite (HTTP), muddat bilan 2 urinish, keyin SDK. Test natijalarini `writeBatch` bilan yozmang.
- Navbat: natija avval `localStorage.obx` ga, bazaga tushgach o'chadi. `flushOutbox` (app.js) kirishda, internet qaytganda, ilovaga qaytganda yuboradi. Attempt id oldindan beriladi, qoidalar uni qayta yozishga ruxsat bermaydi, shuning uchun ikki marta hisoblanmaydi.

### v79: suhbatdosh xarakteri vaziyatga qarab
- Foydalanuvchi faqat OVOZNI tanlaydi. Xarakter tanlanmaydi: `talkChar` (bot/worker) hamma ovoz uchun bitta ko'rsatma, model vaziyatga qarab o'zi hazil, anime, murabbiy, jiddiy yoki mehribon ohangga o'tadi. Namunalar `TALK_EX`.
