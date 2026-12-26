// Hiragana va katakana: jadval, romaji, eslab qolish usullari, bir-biriga o'xshash belgilar.
const toK = s => s.replace(/[ぁ-ゖ]/g, c => String.fromCharCode(c.charCodeAt(0) + 0x60));
// [qator nomi, [romaji…], hiragana (｜ bilan ajratilgan)] — "" bo'sh katak
const G = (id, v) => ({ id, v });
export const GROUPS = [
  G("a", [["a", "あ"], ["i", "い"], ["u", "う"], ["e", "え"], ["o", "お"]]),
  G("ka", [["ka", "か"], ["ki", "き"], ["ku", "く"], ["ke", "け"], ["ko", "こ"]]),
  G("sa", [["sa", "さ"], ["shi", "し"], ["su", "す"], ["se", "せ"], ["so", "そ"]]),
  G("ta", [["ta", "た"], ["chi", "ち"], ["tsu", "つ"], ["te", "て"], ["to", "と"]]),
  G("na", [["na", "な"], ["ni", "に"], ["nu", "ぬ"], ["ne", "ね"], ["no", "の"]]),
  G("ha", [["ha", "は"], ["hi", "ひ"], ["fu", "ふ"], ["he", "へ"], ["ho", "ほ"]]),
  G("ma", [["ma", "ま"], ["mi", "み"], ["mu", "む"], ["me", "め"], ["mo", "も"]]),
  G("ya", [["ya", "や"], null, ["yu", "ゆ"], null, ["yo", "よ"]]),
  G("ra", [["ra", "ら"], ["ri", "り"], ["ru", "る"], ["re", "れ"], ["ro", "ろ"]]),
  G("wa", [["wa", "わ"], null, ["n", "ん"], null, ["wo", "を"]]),
];
export const DAKU = [
  G("ga", [["ga", "が"], ["gi", "ぎ"], ["gu", "ぐ"], ["ge", "げ"], ["go", "ご"]]),
  G("za", [["za", "ざ"], ["ji", "じ"], ["zu", "ず"], ["ze", "ぜ"], ["zo", "ぞ"]]),
  G("da", [["da", "だ"], ["ji", "ぢ"], ["zu", "づ"], ["de", "で"], ["do", "ど"]]),
  G("ba", [["ba", "ば"], ["bi", "び"], ["bu", "ぶ"], ["be", "べ"], ["bo", "ぼ"]]),
  G("pa", [["pa", "ぱ"], ["pi", "ぴ"], ["pu", "ぷ"], ["pe", "ぺ"], ["po", "ぽ"]]),
];
export const YOON = [["ky", "き"], ["sh", "し"], ["ch", "ち"], ["ny", "に"], ["hy", "ひ"], ["my", "み"], ["ry", "り"], ["gy", "ぎ"], ["j", "じ"], ["by", "び"], ["py", "ぴ"]]
  .map(([r, k]) => G(r + "a", [[r + "a", k + "ゃ"], [r + "u", k + "ゅ"], [r + "o", k + "ょ"]]));

// Eslab qolish: [uz, en, ru]
const MN = {
  あ: ["Ichida «A» harfi yashiringan: tepada chiziq, pastda halqa.", "Look closely: a capital A is hiding inside.", "Присмотритесь: внутри прячется буква «А»."],
  い: ["Ikki tik chiziq yonma-yon: «ikki» — i.", "Two letter i's standing side by side, without dots.", "Две иголки стоят рядом — «и»."],
  う: ["Yonboshlab yotgan U harfi, ustida bitta tomchi.", "A letter U tipped on its side, with a drop on top.", "Ухо сбоку — «у»."],
  え: ["Epchil yuguruvchi oldinga egilib chopyapti.", "An energetic runner leaning forward.", "Эстафета: бегун рванул вперёд."],
  お: ["Pastida dumaloq «O» bor, o'ngda tomchi.", "There is a round O at the bottom and a drop on the right.", "Внизу круглая «О», справа капля."],
  か: ["Karatechi tepdi, bitta parcha uchib ketdi: «Ka!»", "A karate kick — and a chip flies off: “Ka!”", "Каратист ударил — отлетела щепка: «Ка!»"],
  き: ["Kichkina kalit: ikkita tishi bor.", "A key with two teeth.", "Кинжал с двойной перекладиной."],
  く: ["Kakkuning ochiq tumshug'i: «ku-ku!»", "A cuckoo's open beak: “ku-ku!”", "Открытый клюв кукушки: «ку-ку!»"],
  け: ["Kema: chapda bort, o'ngda machta.", "A keg with a tap on its right side.", "Кегля стоит у стенки."],
  こ: ["Ko'ldagi ikkita to'lqin: biri tepada, biri pastda.", "Two koi fish, one swimming above the other.", "Две корочки хлеба: сверху и снизу."],
  さ: ["Samuray qilichi: bitta dasta chizig'i (き da ikkita).", "A samurai sword with one guard (き has two).", "Самурайский меч: одна перекладина (у き их две)."],
  し: ["Qarmoq: «Shi-sh! Baliqni cho'chitma!»", "A fishing hook: “Shhh, don't scare the fish!”", "Рыболовный крючок: «Ши-и, не спугни рыбу!»"],
  す: ["Suv jildirab tushib, halqa bo'lib aylanyapti.", "A swirl of soup running down a straw.", "Сушка висит на верёвочке."],
  せ: ["O'tirgan ona bolasini quchog'iga oldi: «Sekin!»", "Someone sitting with a child on the lap: “Settle down!”", "Мама села и держит ребёнка на коленях."],
  そ: ["Soch o'rimi — zigzag.", "A zigzag of sewing thread.", "Соскочила нитка — получился зигзаг."],
  た: ["Lotincha «t» va «a» yonma-yon yozilgan.", "The letters t and a, side by side.", "Латинские t и a рядом."],
  ち: ["5 raqamiga o'xshaydi: «Chiptada 5 raqami».", "Looks like a 5: “five slices of cheese”.", "Похоже на 5: «чи-сло пять»."],
  つ: ["Katta to'lqin — tsunami.", "A big wave — a tsunami.", "Большая волна — цунами."],
  て: ["Egilgan «T» harfi, pastida dumi bor.", "A bent letter T with a tail.", "Изогнутая буква «Т» с хвостиком."],
  と: ["Tovonga tikan kirib qoldi!", "A toe with a splinter in it.", "Топнул — и заноза в пальце."],
  な: ["Narsani bog'lagan tugun: ip kesishgan, pastda halqa.", "A knot: “Nah, it won't come undone.”", "Намотали верёвку: крест и петля внизу."],
  に: ["Nina va ikki bo'lak ip.", "A needle and two bits of thread.", "Нитки и иголка: иголка слева, две нитки справа."],
  ぬ: ["Chalkashgan lag'mon: dumida halqa bor (め da yo'q).", "Tangled noodles with a loop at the end (め has none).", "Ну и запуталась лапша! В конце петелька (у め её нет)."],
  ね: ["Mushuk (yaponcha neko): dumi halqa bo'lib o'ralgan.", "A cat (neko in Japanese) with a curled tail.", "Кошка (по-японски нэко) со свёрнутым хвостом."],
  の: ["«Mumkin emas» belgisi: doira va chiziq — «No!»", "The “NO” sign: a circle with a slash.", "Запрещающий знак: круг и черта — «Но-но!»"],
  は: ["Chapda «H», o'ngda «a»: Ha.", "A letter H joined to a little a: Ha.", "Латинские H и a вместе: Ha."],
  ひ: ["Keng jilmaygan og'iz: «hi-hi-hi!»", "A big smiling mouth: “hee-hee!”", "Широкая улыбка: «хи-хи-хи!»"],
  ふ: ["Fudzi tog'i: tepasi va ikki yonbag'ri.", "Mount Fuji: the peak and its two slopes.", "Гора Фудзи: вершина и два склона."],
  へ: ["Tepalik: «He, chiqib ol!»", "A little hill: “Hey, climb up!”", "Горка: «Хэй, залезай!»"],
  ほ: ["は ga yana bir chiziq qo'shildi: Qorbobo shlyapasi — «Ho-ho-ho!»", "は with a hat on: Santa's “Ho-ho-ho!”", "は надела шапку: Дед Мороз «Хо-хо-хо!»"],
  ま: ["Mama sochini ikki tasma bilan bog'lagan, pastda halqa.", "Mama tied her hair with two ribbons.", "Мама завязала две ленты, внизу петелька."],
  み: ["21 raqamiga o'xshaydi: «Millionda 21».", "Looks like 21: “Me? I'm 21!”", "Похоже на 21: «Мне 21!»"],
  む: ["Sigirning yuzi: «Mu-u-u!»", "A cow's face: “Moo!”", "Морда коровы: «Му-у-у!»"],
  め: ["Ko'z (yaponcha me). Dumida halqa yo'q — ぬ dan farqi shu.", "An eye (me in Japanese). No loop at the end, unlike ぬ.", "Глаз (по-японски мэ). Петли на конце нет, в отличие от ぬ."],
  も: ["Qarmoqqa mo'l chuvalchang ilingan: ikkita chiziq.", "A fish hook with more worms on it: two lines.", "Крючок, а на нём много червячков: две черты."],
  や: ["Shoxli yak — qo'tos.", "A yak with its horns.", "Як с рогами."],
  ゆ: ["Yumaloq baliq suzib ketyapti.", "A unique round fish swimming by.", "Юркая круглая рыбка."],
  よ: ["Ipga osilgan yo-yo o'yinchog'i.", "A yo-yo hanging on its string.", "Игрушка йо-йо на верёвочке."],
  ら: ["Raqqosa orqaga egilib raqsga tushyapti.", "A rapper leaning back: “Ra!”", "Радостный танцор прогнулся назад."],
  り: ["Rim darvozasining ikkita ustuni.", "Two reeds growing by a river.", "Рис: два стебелька рядом."],
  る: ["Ruchka chizig'i oxirida halqa qildi (ろ da halqa yo'q).", "A route that ends in a loop (ろ has no loop).", "Ручеёк с петелькой на конце (у ろ петли нет)."],
  れ: ["Relsning uchi tashqariga burilib ketgan (わ va ね dan farqi).", "The tail flicks out, ready to leave (unlike わ and ね).", "Рельсы уходят в сторону (в отличие от わ и ね)."],
  ろ: ["る ga o'xshaydi, lekin halqasiz — ochiq yo'l.", "Like る but with no loop — an open road.", "Как る, но без петли — ровная дорога."],
  わ: ["Qorni dumaloq vaza: chiziq ichkariga yopiladi.", "A water jug with a round belly.", "Ваза с круглым боком."],
  を: ["Sovuq suvga oyoq tiqqan odam: «O-o!» («o» deb o'qiladi).", "Someone dipping a toe in cold water: “Oh!” (it is read “o”).", "Человек ступил в холодную воду: «О-о!» (читается «о»)."],
  ん: ["Lotincha «n» harfiga o'xshaydi. So'z boshida kelmaydi.", "Looks like a handwritten n. Never starts a word.", "Похоже на латинскую n. В начале слова не бывает."],
  ア: ["Bolta: tepada tig'i, pastda dastasi — «A!»", "An axe: the blade on top, the handle below.", "Топор: сверху лезвие, внизу ручка — «А!»"],
  イ: ["Yon turgan odam: boshi va tanasi (亻).", "An easel standing on one leg.", "Идёт человек, вид сбоку (亻)."],
  ウ: ["う ga o'xshaydi, faqat burchakli. Tepasida tomchi bor.", "Like う, but with sharp corners and a drop on top.", "Как う, только угловатая, сверху капля."],
  エ: ["Eshik romi: tepada va pastda to'sin, o'rtada ustun.", "Elevator doors, closed in the middle.", "Этажи лифта: пол, потолок и трос между ними."],
  オ: ["Opera qo'shiqchisi qo'llarini yozib: «O-o-o!»", "An opera singer with arms spread: “O-o-o!”", "Оперный певец раскинул руки: «О-о-о!»"],
  カ: ["か ning o'zi, faqat o'ngdagi tomchisi yo'q.", "Same as か, only without the drop.", "Та же か, только без капли справа."],
  キ: ["き ning yuqori qismi: o'sha kalitning ikki tishi.", "The top part of き: the same two teeth of the key.", "Верхняя часть き: те же две перекладины."],
  ク: ["Oshpaz qalpog'i yon tomondan (yaponcha kukku — oshpaz).", "A cook's hat seen from the side.", "Кухонный колпак сбоку."],
  ケ: ["Bir oz egilgan «K» harfi.", "A tilted letter K.", "Наклонённая буква «К»."],
  コ: ["Ko'cha burchaklari: ikki marta buriladi.", "Two corners of a street.", "Коробка без левой стенки."],
  サ: ["Savat: ustida ikkita dastasi bor.", "A saddle with two straps.", "Садовый заборчик: одна доска и два столбика."],
  シ: ["Kulgan yuz. Uzun chiziq pastdan TEPAGA chiqadi (し kabi).", "A smiling face. The long stroke goes UP, like し.", "Улыбка. Длинная черта идёт СНИЗУ ВВЕРХ, как し."],
  ス: ["Kostyum ilgichi: su-mka ham osiladi.", "A hanger for a suit.", "Вешалка для сумки."],
  セ: ["せ ning soddasi: bitta tik chizig'i yo'q.", "A simpler せ, with one stroke missing.", "Упрощённая せ: одной черты нет."],
  ソ: ["Bitta tomchi. Uzun chiziq tepadan PASTGA tushadi (ン da teskari).", "One drop. The long stroke goes DOWN (ン goes up).", "Одна капля. Длинная черта идёт ВНИЗ (у ン — вверх)."],
  タ: ["ク ning ichiga bitta chiziq — taom solindi.", "ク with something tasty inside.", "Внутри ク лежит таблетка."],
  チ: ["Chiroq ustuni: tepasi egri.", "A cheerleader with her arms out.", "Чирлидерша раскинула руки."],
  ツ: ["Ikki tomchi yonma-yon, uzun chiziq PASTGA tushadi (つ to'lqini kabi).", "Two drops side by side; the long stroke falls DOWN like a wave.", "Две капли рядом, длинная черта падает ВНИЗ, как волна цунами."],
  テ: ["Telefon simyog'ochi: tepada ikki sim.", "A telephone pole with two wires.", "Телефонный столб с двумя проводами."],
  ト: ["Tosh ustun, o'ng tomonida bitta shoxi.", "A totem pole with one wing.", "Тотем с одним крылом."],
  ナ: ["Nayza: kesib o'tgan ikki chiziq.", "A knife cutting across.", "Нож режет наискосок: две черты."],
  ニ: ["Ikki chiziq: yaponcha «ikki» — ni (二).", "Two lines — and “two” in Japanese is ni (二).", "Две черты: «два» по-японски — ни (二)."],
  ヌ: ["Ikki cho'p lag'monni qisib oldi (noodle — nu).", "Chopsticks picking up noodles.", "Нудлс: палочки подцепили лапшу."],
  ネ: ["Mushuk (neko): tepada qulog'i, yonida oyog'i.", "A cat (neko): ear on top, paw on the side.", "Кошка (нэко): сверху ушко, сбоку лапка."],
  ノ: ["の ning birinchi chizig'i — bittagina qiya chiziq.", "Just one slash — the first piece of の.", "Одна косая черта — первая часть の."],
  ハ: ["Mo'ylov: «Ha!»", "A moustache: “Ha!”", "Усы: «Ха!»"],
  ヒ: ["Yon tomondan jilmaygan og'iz: «Hi!»", "A heel of a shoe.", "Улыбка сбоку: «Хи!»"],
  フ: ["Shamol puflagan bayroq: «Fu-u!»", "A flag blown by the wind: “Fu-u!”", "Флаг на ветру: «Фу-у!»"],
  ヘ: ["へ bilan bir xil: o'sha tepalik.", "The same hill as へ.", "Та же горка, что и へ."],
  ホ: ["Archa ostida ikki sovg'a: «Ho-ho-ho!»", "A Christmas tree with two gifts: “Ho-ho-ho!”", "Ёлка и два подарка: «Хо-хо-хо!»"],
  マ: ["Matematikadagi burchak, uchida tirnoqcha.", "A math angle with a tick at the tip.", "Математика: угол с засечкой."],
  ミ: ["Uchta chiziq: yaponcha «uchta» — mittsu.", "Three missiles flying: mi-mi-mi.", "Три черты: «три» по-японски — мицу."],
  ム: ["Sigirning tumshug'i: «Mu!»", "A cow's muzzle: “Moo!”", "Коровий нос: «Му!»"],
  メ: ["Kesishgan ikki qilich: «Menga yaqinlashma!»", "Two pieces of metal crossed.", "Скрещённые мечи."],
  モ: ["も ga o'xshaydi: o'sha ikki chiziq, faqat to'g'riroq.", "Like も: the same two lines, only straighter.", "Как も: те же две черты, только прямее."],
  ヤ: ["や ning kichik chizig'i olib tashlangan.", "や without its small stroke.", "や без маленькой черты."],
  ユ: ["Yuk kemasi suzib ketyapti.", "A U-boat on the water.", "Южный порт: лодка у причала."],
  ヨ: ["Teskari «E»: «Yo'q, teskari yozibman!»", "A backwards E: “Yo, wrong way!”", "Перевёрнутая «Е»: «Йо, не туда!»"],
  ラ: ["Ramen kosasi, ustida bitta cho'p.", "A bowl of ramen with a chopstick on top.", "Миска рамэна, сверху палочка."],
  リ: ["り bilan deyarli bir xil: ikki ustun.", "Almost the same as り: two reeds.", "Почти как り: два стебелька."],
  ル: ["Daraxtning ikki ildizi, biri tashqariga buriladi.", "The two roots of a tree.", "Две руки: одна поднята."],
  レ: ["Belgi qo'yildi: «Reja bajarildi!»", "A tick mark: “Ready!”", "Галочка: «Решено!»"],
  ロ: ["Robotning to'rtburchak boshi.", "A robot's square head.", "Квадратная голова робота."],
  ワ: ["ウ ga o'xshaydi, lekin tepasida tomchisi yo'q.", "Like ウ, but with no drop on top — a wine glass.", "Как ウ, но без капли сверху."],
  ヲ: ["フ ichida yana bir chiziq. Juda kam ishlatiladi.", "フ with one more line inside. Very rarely used.", "フ с ещё одной чертой. Встречается очень редко."],
  ン: ["Bitta tomchi. Uzun chiziq pastdan TEPAGA chiqadi (ソ da teskari).", "One drop. The long stroke goes UP (ソ goes down).", "Одна капля. Длинная черта идёт ВВЕРХ (у ソ — вниз)."],
};

// Chalkashadigan belgilar (test variantlari shulardan tuziladi)
const LOOK = ["あおめぬ", "いりこに", "うらつ", "えんそ", "かやせ", "きさちら", "くへし", "けはほに", "すむみ", "たにな", "てとそ", "ぬめね", "ねれわ", "のめぬ", "まほもよ", "るろそ", "ゆゐわ", "ひしつ", "ふえう", "をちと",
  "シツソンノ", "クケタワ", "コユヨロ", "ウワフヲラ", "ヌスメ", "ナメオチ", "チテラ", "マムアヤ", "ルレリ", "セヒヤ", "ホオネ", "カヤヲ", "キモサ", "イトノ", "エニコ", "ハリル", "ミシニ", "ヘクフ"];

const mk = (g, set, ext) => g.v.map(x => x && ({ r: x[0], c: set === "h" ? x[1] : toK(x[1]), set, g: g.id, ext }));
const table = (gs, ext) => ["h", "k"].reduce((o, s) => (o[s] = gs.map(g => ({ id: g.id, v: mk(g, s, ext) })), o), {});
export const TABLE = { base: table(GROUPS, 0), daku: table(DAKU, 1), yoon: table(YOON, 2) };
export const KANA = ["h", "k"].flatMap(s => ["base", "daku", "yoon"].flatMap(p => TABLE[p][s].flatMap(g => g.v.filter(Boolean))));
export const CMAP = {}; KANA.forEach(k => CMAP[k.c] = k);
export const mnemo = (c, lang) => { const m = MN[c]; return m ? m[{ uz: 0, en: 1, ru: 2 }[lang] ?? 0] : ""; };
export const looksLike = c => [...new Set(LOOK.filter(g => g.includes(c)).join(""))].filter(x => x !== c && CMAP[x]);
// ovoz fayli: を = お, ぢ = じ, づ = ず
export const sndOf = r => `audio/kana/${r === "wo" ? "o" : r}.mp3`;
