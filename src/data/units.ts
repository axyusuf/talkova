// Özgün ders içeriği. Her ünite: gramer notu, 6 kelime, 3 cümle, boşluk soruları, hata bulma, diyalog.
export type Level = 'A1' | 'A2' | 'B1' | 'B2' | 'C1';
export type Unit = {
  id: string;
  level: Level;
  title: string;
  grammar: string;
  note: string;
  words: { en: string; tr: string }[];
  sentences: { en: string; tr: string }[];
  gaps: { q: string; options: string[] }[]; // ilk seçenek doğru
  spot: { words: string[]; wrongIndex: number; fix: string };
  dialogue: string[];
};

const w = (s: string) => s.split('|').map((p) => ({ en: p.split('=')[0], tr: p.split('=')[1] }));
const x = (en: string, tr: string) => ({ en, tr });
const g = (q: string, ...options: string[]) => ({ q, options });
const spot = (sentence: string, wrongIndex: number, fix: string) => ({ words: sentence.split(' '), wrongIndex, fix });

export const UNITS: Unit[] = [
  {
    id: 'a1-hello', level: 'A1', title: 'Tanışma', grammar: 'be (am / is / are)',
    note: 'I am, you are, he/she/it is. Soruda fiil başa gelir: "Are you a student?"',
    words: w('hello=merhaba|name=isim|student=öğrenci|friend=arkadaş|from=-den, -dan|nice=güzel, hoş'),
    sentences: [x('My name is Deniz.', 'Benim adım Deniz.'), x('I am from Turkey.', 'Ben Türkiyeliyim.'), x('Are you a student?', 'Sen öğrenci misin?')],
    gaps: [g('She ___ my friend.', 'is', 'am', 'are'), g('Where ___ you from?', 'are', 'is', 'am')],
    spot: spot('He are a good student.', 1, 'is'),
    dialogue: ['Hi! What is your name?', 'My name is Ece. And you?', 'I am Can. Nice to meet you.', 'Nice to meet you too.'],
  },
  {
    id: 'a1-day', level: 'A1', title: 'Günlük rutin', grammar: 'Geniş zaman (present simple)',
    note: 'Alışkanlıklar için kullanılır. he/she/it ile fiil -s alır: "She works."',
    words: w('wake up=uyanmak|breakfast=kahvaltı|work=çalışmak|usually=genellikle|evening=akşam|sleep=uyumak'),
    sentences: [x('I wake up at seven.', 'Yedide uyanırım.'), x('She usually drinks tea.', 'O genellikle çay içer.'), x('We do not work on Sunday.', 'Pazar günü çalışmayız.')],
    gaps: [g('He ___ to school by bus.', 'goes', 'go', 'going'), g('___ you like coffee?', 'Do', 'Does', 'Are')],
    spot: spot('My sister work in a bank.', 2, 'works'),
    dialogue: ['When do you wake up?', 'I usually wake up at six.', 'That is very early!', 'Yes, I start work at eight.'],
  },
  {
    id: 'a1-cafe', level: 'A1', title: 'Kafede', grammar: 'can / would like',
    note: 'Kibar istek: "I would like..." veya "Can I have...?"',
    words: w('water=su|menu=menü|please=lütfen|bill=hesap|hungry=aç|table=masa'),
    sentences: [x('Can I have the menu please?', 'Menüyü alabilir miyim lütfen?'), x('I would like a glass of water.', 'Bir bardak su istiyorum.'), x('Can we pay the bill?', 'Hesabı ödeyebilir miyiz?')],
    gaps: [g('I ___ like a sandwich.', 'would', 'am', 'do'), g('Can I ___ a coffee?', 'have', 'has', 'having')],
    spot: spot('I would like an water please.', 3, 'some'),
    dialogue: ['Good morning. What would you like?', 'Can I have a tea, please?', 'Sure. Anything else?', 'No, thank you.'],
  },
  {
    id: 'a2-past', level: 'A2', title: 'Geçen hafta sonu', grammar: 'Geçmiş zaman (past simple)',
    note: 'Düzenli fiiller -ed alır; go→went, see→saw gibi düzensizler ezberlenir. Olumsuz: did not + yalın fiil.',
    words: w('yesterday=dün|visit=ziyaret etmek|museum=müze|weather=hava|tired=yorgun|enjoy=keyif almak'),
    sentences: [x('We visited a museum yesterday.', 'Dün bir müzeyi ziyaret ettik.'), x('I went to bed early.', 'Erken yattım.'), x('Did you enjoy the film?', 'Filmi beğendin mi?')],
    gaps: [g('I ___ my grandmother last week.', 'saw', 'see', 'seeing'), g('She did not ___ home.', 'stay', 'stayed', 'stays')],
    spot: spot('We goed to the beach yesterday.', 1, 'went'),
    dialogue: ['How was your weekend?', 'It was great. I went camping.', 'Did you sleep in a tent?', 'Yes, and it was very cold!'],
  },
  {
    id: 'a2-travel', level: 'A2', title: 'Yolculuk', grammar: 'Gelecek: going to / will',
    note: 'Planlanmış işler için going to, anlık kararlar ve tahminler için will.',
    words: w('ticket=bilet|flight=uçuş|luggage=bagaj|delay=gecikme|abroad=yurt dışı|book=rezervasyon yapmak'),
    sentences: [x('I am going to book a ticket.', 'Bir bilet ayırtacağım.'), x('The flight will be late.', 'Uçuş gecikecek.'), x('Where are you going to stay?', 'Nerede kalacaksın?')],
    gaps: [g('We are going ___ travel abroad.', 'to', 'for', 'at'), g('Your bag looks heavy. I ___ help you.', 'will', 'am', 'going')],
    spot: spot('She is going to visits London.', 4, 'visit'),
    dialogue: ['May I see your passport?', 'Here you are.', 'Do you have any luggage?', 'Just this small bag.'],
  },
  {
    id: 'a2-compare', level: 'A2', title: 'Alışveriş', grammar: 'Karşılaştırma (-er / more)',
    note: 'Kısa sıfat + er than, uzun sıfat: more + sıfat + than. En: the -est / the most.',
    words: w('cheap=ucuz|expensive=pahalı|size=beden|try on=denemek|discount=indirim|receipt=fiş'),
    sentences: [x('This shirt is cheaper than that one.', 'Bu gömlek şundan daha ucuz.'), x('Can I try it on?', 'Deneyebilir miyim?'), x('It is the most expensive shop here.', 'Burası buradaki en pahalı dükkân.')],
    gaps: [g('This bag is ___ than mine.', 'bigger', 'big', 'biggest'), g('It is ___ interesting than the other one.', 'more', 'most', 'much')],
    spot: spot('This phone is more cheap than yours.', 3, 'cheaper (more olmadan)'),
    dialogue: ['Can I help you?', 'Yes, do you have this in medium?', 'Here it is. The fitting room is there.', 'Thanks, I will try it on.'],
  },
  {
    id: 'b1-perfect', level: 'B1', title: 'Deneyimler', grammar: 'Present perfect',
    note: 'have/has + V3: zamanı belirtilmeyen deneyimler. Belirli zaman varsa past simple.',
    words: w('already=çoktan|yet=henüz|ever=hiç, herhangi bir zaman|achieve=başarmak|improve=geliştirmek|challenge=zorluk'),
    sentences: [x('Have you ever eaten sushi?', 'Hiç suşi yedin mi?'), x('I have already finished my homework.', 'Ödevimi çoktan bitirdim.'), x('She has not called me yet.', 'Beni henüz aramadı.')],
    gaps: [g('I have ___ to Italy twice.', 'been', 'went', 'go'), g('He has lived here ___ 2020.', 'since', 'for', 'from')],
    spot: spot('I have saw that film before.', 2, 'seen'),
    dialogue: ['Have you ever worked abroad?', 'Yes, I have worked in Germany.', 'How long did you stay there?', 'I stayed for about two years.'],
  },
  {
    id: 'b1-advice', level: 'B1', title: 'Sağlık ve tavsiye', grammar: 'should / have to',
    note: 'should tavsiye, have to zorunluluk, do not have to "gerek yok" demektir.',
    words: w('headache=baş ağrısı|appointment=randevu|medicine=ilaç|rest=dinlenmek|healthy=sağlıklı|habit=alışkanlık'),
    sentences: [x('You should see a doctor.', 'Bir doktora görünmelisin.'), x('I have to take this medicine.', 'Bu ilacı almak zorundayım.'), x('You do not have to wait.', 'Beklemek zorunda değilsin.')],
    gaps: [g('You look tired. You ___ rest.', 'should', 'would', 'did'), g('She ___ to wake up early tomorrow.', 'has', 'have', 'must')],
    spot: spot('You should to drink more water.', 2, '"to" fazla'),
    dialogue: ['I have had a headache since morning.', 'Have you taken anything?', 'No, not yet.', 'You should drink water and rest.'],
  },
  {
    id: 'b1-if', level: 'B1', title: 'Olasılıklar', grammar: 'Koşul cümleleri (tip 1)',
    note: 'If + geniş zaman, will + fiil: gerçekleşmesi olası durumlar.',
    words: w('unless=-medikçe|opportunity=fırsat|decide=karar vermek|afford=gücü yetmek|probably=muhtemelen|miss=kaçırmak'),
    sentences: [x('If it rains, we will stay home.', 'Yağmur yağarsa evde kalacağız.'), x('You will miss the bus if you do not hurry.', 'Acele etmezsen otobüsü kaçıracaksın.'), x('I will call you when I arrive.', 'Vardığımda seni arayacağım.')],
    gaps: [g('If I ___ time, I will help.', 'have', 'will have', 'had'), g('She will be angry ___ you are late.', 'if', 'unless', 'but')],
    spot: spot('If you will study, you will pass.', 2, 'ilk "will" fazla'),
    dialogue: ['Are you coming to the party?', 'If I finish work early, I will come.', 'And if you do not?', 'Then I will call you.'],
  },
  {
    id: 'b2-second', level: 'B2', title: 'Hayaller', grammar: 'Koşul cümleleri (tip 2 ve 3)',
    note: 'Tip 2: If + past, would + fiil (hayali). Tip 3: If + had V3, would have V3 (geçmişteki pişmanlık).',
    words: w('regret=pişman olmak|invest=yatırım yapmak|otherwise=aksi halde|ambition=hırs, hedef|consequence=sonuç|seize=yakalamak'),
    sentences: [x('If I were you, I would accept the offer.', 'Yerinde olsam teklifi kabul ederdim.'), x('If she had asked, I would have helped.', 'İsteseydi yardım ederdim.'), x('What would you do with a free year?', 'Boş bir yılın olsa ne yapardın?')],
    gaps: [g('If I ___ rich, I would travel.', 'were', 'am', 'will be'), g('If we had left earlier, we would ___ caught the train.', 'have', 'had', 'has')],
    spot: spot('If I would know, I would tell you.', 2, '"would know" yerine "knew"'),
    dialogue: ['Do you regret not taking that job?', 'Sometimes. I would have earned more.', 'But you would have moved away.', 'True, and I would have missed home.'],
  },
  {
    id: 'b2-passive', level: 'B2', title: 'İş dünyası', grammar: 'Edilgen çatı (passive)',
    note: 'be + V3. Yapan önemsiz ya da bilinmiyorsa kullanılır: "The report was sent."',
    words: w('deadline=son teslim tarihi|launch=piyasaya sürmek|colleague=iş arkadaşı|approve=onaylamak|budget=bütçe|negotiate=pazarlık etmek'),
    sentences: [x('The report was sent yesterday.', 'Rapor dün gönderildi.'), x('The budget has to be approved.', 'Bütçenin onaylanması gerekiyor.'), x('A new product will be launched soon.', 'Yakında yeni bir ürün piyasaya sürülecek.')],
    gaps: [g('The meeting ___ been cancelled.', 'has', 'is', 'was'), g('These cars are ___ in Japan.', 'made', 'make', 'making')],
    spot: spot('The contract was sign last week.', 3, 'signed'),
    dialogue: ['Has the proposal been reviewed?', 'Not yet. It will be checked today.', 'The deadline is on Friday.', 'Do not worry, it will be ready.'],
  },
  {
    id: 'b2-reported', level: 'B2', title: 'Haber aktarma', grammar: 'Dolaylı anlatım (reported speech)',
    note: 'Aktarırken zaman bir geri gider: "I am busy" → He said he was busy.',
    words: w('claim=iddia etmek|announce=duyurmak|rumour=söylenti|admit=itiraf etmek|source=kaynak|reliable=güvenilir'),
    sentences: [x('He said he was busy.', 'Meşgul olduğunu söyledi.'), x('She asked me where I lived.', 'Nerede yaşadığımı sordu.'), x('They told us to wait outside.', 'Dışarıda beklememizi söylediler.')],
    gaps: [g('She said she ___ tired.', 'was', 'is being', 'be'), g('He ___ me that he would come.', 'told', 'said', 'spoke')],
    spot: spot('She said me that it was true.', 1, 'told'),
    dialogue: ['What did the manager say?', 'She said the office would close early.', 'Did she explain why?', 'She mentioned some repair work.'],
  },
];

export const LEVELS: Level[] = ['A1', 'A2', 'B1', 'B2', 'C1'];
export const unitById = (id: string) => UNITS.find((u) => u.id === id);
/** C1 için ayrı ünite yok; B2 üniteleri gösterilir. */
export const unitsFor = (level: Level) => UNITS.filter((u) => u.level === (level === 'C1' ? 'B2' : level));
