// Her ünitenin ayrıntılı konu anlatımı (elle yazıldı; AI gerektirmez).
export type Lesson = { when: string; form: string; examples: [string, string][]; mistake: string };

export const GRAMMAR: Record<string, Lesson> = {
  'a1-hello': {
    when: '"be" fiili kim ya da ne olduğunu, nasıl olduğunu, nerede olduğunu söylerken kullanılır. Türkçedeki "-im, -sin, -dir" eklerinin karşılığıdır.',
    form: 'I → am · He / She / It → is · You / We / They → are\nOlumsuz: fiilden sonra "not" (He is not).\nSoru: fiil başa gelir (Is he...?).',
    examples: [['I am a student.', 'Ben bir öğrenciyim.'], ['She is not at home.', 'O evde değil.'], ['Are they your friends?', 'Onlar senin arkadaşların mı?']],
    mistake: 'Türkçede fiil gerekmediği için "I student" demek çok sık yapılan hatadır. İngilizce cümlede mutlaka "am / is / are" olmalı.',
  },
  'a1-day': {
    when: 'Alışkanlıkları, her zaman doğru olan şeyleri ve rutinleri anlatır: her gün, genellikle, bazen.',
    form: 'I / You / We / They + fiil (I work)\nHe / She / It + fiil-s (She works)\nOlumsuz: do not / does not + yalın fiil\nSoru: Do / Does + özne + yalın fiil?',
    examples: [['I get up at seven.', 'Yedide kalkarım.'], ['He watches TV every night.', 'Her gece televizyon izler.'], ['Does she like tea?', 'O çay sever mi?']],
    mistake: '"does" kullanılan cümlede fiil -s almaz: "Does she likes" yanlış, "Does she like" doğru.',
  },
  'a1-cafe': {
    when: '"can" yapabilme ve izin ister; "would like" ise "istiyorum" demenin kibar yoludur. Sipariş verirken ikisi de kullanılır.',
    form: 'Can I have + isim?\nI would like + isim\nI would like to + fiil\ncan\'den sonra fiil her zaman yalındır.',
    examples: [['Can I have a coffee, please?', 'Bir kahve alabilir miyim?'], ['I would like some water.', 'Biraz su istiyorum.'], ['I would like to pay.', 'Ödemek istiyorum.']],
    mistake: '"I want" yanlış değildir ama sipariş verirken kaba durabilir. Ayrıca "water, money" gibi sayılamayan isimler "a" almaz.',
  },
  'a2-past': {
    when: 'Geçmişte olup bitmiş, zamanı belli olaylar için: yesterday, last week, in 2020, two days ago.',
    form: 'Düzenli: fiil + ed (work → worked)\nDüzensiz: ezberlenir (go → went, see → saw, buy → bought)\nOlumsuz: did not + yalın fiil\nSoru: Did + özne + yalın fiil?',
    examples: [['We visited my aunt yesterday.', 'Dün teyzemi ziyaret ettik.'], ['I did not sleep well.', 'İyi uyumadım.'], ['Did you see the film?', 'Filmi gördün mü?']],
    mistake: '"did" zaten geçmişi gösterir; ardından fiil yalın gelir: "I did not went" yanlış, "I did not go" doğru.',
  },
  'a2-travel': {
    when: '"going to" önceden planladığın işler için; "will" o anda verdiğin karar, söz ve tahmin için kullanılır.',
    form: 'am / is / are + going to + yalın fiil\nwill + yalın fiil (herkes için aynı)\nOlumsuz: am not going to · will not (won\'t)',
    examples: [['I am going to study tonight.', 'Bu akşam ders çalışacağım (planım).'], ['The phone is ringing. I will get it.', 'Telefon çalıyor. Ben bakarım (şimdi karar verdim).'], ['It will be cold tomorrow.', 'Yarın hava soğuk olacak.']],
    mistake: '"am / is / are" unutulmamalı: "I going to" yanlış. "will"den sonra "to" gelmez: "I will to go" yanlış.',
  },
  'a2-compare': {
    when: 'İki şeyi karşılaştırırken "-er than / more than", bir grubun en uçtakini söylerken "the -est / the most" kullanılır.',
    form: 'Kısa sıfat: big → bigger → the biggest\nUzun sıfat: expensive → more expensive → the most expensive\nDüzensiz: good → better → the best · bad → worse → the worst',
    examples: [['This bag is cheaper than that one.', 'Bu çanta ondan ucuz.'], ['English is more useful than I thought.', 'İngilizce sandığımdan daha kullanışlı.'], ['It is the best shop here.', 'Buradaki en iyi dükkân.']],
    mistake: 'İkisi birlikte kullanılmaz: "more cheaper" yanlış, "cheaper" doğru.',
  },
  'b1-perfect': {
    when: 'Geçmişte yaşanmış ama ne zaman olduğu söylenmeyen ya da etkisi hâlâ süren şeyler için: hayat deneyimleri, ever, never, already, yet.',
    form: 'have / has + fiilin 3. hali (V3)\nHe / She / It → has\nsince: başlangıç noktası (since 2020) · for: süre (for three years)',
    examples: [['I have never eaten sushi.', 'Hiç suşi yemedim.'], ['She has lived here since 2020.', '2020\'den beri burada yaşıyor.'], ['Have you ever been to London?', 'Hiç Londra\'da bulundun mu?']],
    mistake: 'Zaman söyleniyorsa past simple gerekir: "I have seen him yesterday" yanlış, "I saw him yesterday" doğru.',
  },
  'b1-advice': {
    when: '"should" tavsiye verir, "have to" zorunluluk bildirir. "don\'t have to" yasak değil, "gerek yok" demektir.',
    form: 'should + yalın fiil\nhave to / has to + yalın fiil\nOlumsuz: should not · do not have to',
    examples: [['You should see a doctor.', 'Bir doktora görünmelisin.'], ['I have to wake up early.', 'Erken kalkmak zorundayım.'], ['You do not have to come.', 'Gelmek zorunda değilsin.']],
    mistake: '"should"dan sonra "to" gelmez. "must not" (yasak) ile "don\'t have to" (gerek yok) karıştırılmamalı.',
  },
  'b1-if': {
    when: 'Gerçekleşmesi mümkün bir koşulu ve sonucunu anlatır: "Yağmur yağarsa evde kalırım."',
    form: 'If + geniş zaman, will + yalın fiil\nSıra değişebilir: will ... if ...\n"if" tarafında "will" kullanılmaz.',
    examples: [['If it rains, I will stay home.', 'Yağmur yağarsa evde kalacağım.'], ['She will pass if she studies.', 'Çalışırsa geçecek.'], ['If you call me, I will help.', 'Beni ararsan yardım ederim.']],
    mistake: '"If it will rain" yanlıştır. Anlam gelecek olsa da "if"ten sonra geniş zaman gelir.',
  },
  'b2-second': {
    when: 'Tip 2 şu an gerçek olmayan hayaller için; tip 3 geçmişte artık değiştirilemeyecek durumlar (pişmanlık) içindir.',
    form: 'Tip 2: If + past simple, would + yalın fiil\nTip 3: If + had + V3, would have + V3',
    examples: [['If I had money, I would travel.', 'Param olsa gezerdim.'], ['If I were you, I would accept.', 'Yerinde olsam kabul ederdim.'], ['If we had left early, we would have caught it.', 'Erken çıksaydık yetişirdik.']],
    mistake: '"If" tarafında "would" kullanılmaz: "If I would have money" yanlış.',
  },
  'b2-passive': {
    when: 'İşi kimin yaptığı önemsiz ya da bilinmiyorsa; önemli olan yapılan işse edilgen kullanılır.',
    form: 'be (zamana göre) + V3\nis / are done · was / were done · will be done · has been done\nYapan söylenecekse: by + kişi',
    examples: [['The email was sent yesterday.', 'E-posta dün gönderildi.'], ['English is spoken here.', 'Burada İngilizce konuşulur.'], ['The work will be finished soon.', 'İş yakında bitirilecek.']],
    mistake: '"be" unutulmamalı: "The email sent yesterday" yanlış, "was sent" doğru.',
  },
  'b2-reported': {
    when: 'Başkasının söylediğini kendi cümlenle aktarırken kullanılır. Zaman genellikle bir adım geriye gider.',
    form: 'am/is → was · do → did · will → would · past → had + V3\nsay (that) ... · tell + kişi (that) ...\nİstek: ask + kişi + to + fiil',
    examples: [['He said he was tired.', 'Yorgun olduğunu söyledi.'], ['She told me she would call.', 'Arayacağını söyledi.'], ['They asked us to wait.', 'Beklememizi istediler.']],
    mistake: '"say" kişiyi doğrudan almaz: "He said me" yanlış, "He told me" ya da "He said to me" doğru.',
  },
};
