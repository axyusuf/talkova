// Boşluk ve hata bulma sorularının "neden" açıklamaları (AI gerektirmez).
export const WHY: Record<string, { gaps: string[]; spot: string }> = {
  'a1-hello': {
    gaps: ['"She" üçüncü tekil kişidir; be fiilinden "is" alır. "am" yalnız "I" ile, "are" ise you/we/they ile kullanılır.', '"you" her zaman "are" alır. Soruda fiil özneden önce gelir: "Where are you from?"'],
    spot: '"He" tekildir, bu yüzden "are" değil "is" gelir: "He is a good student."',
  },
  'a1-day': {
    gaps: ['Geniş zamanda he/she/it ile fiil -s/-es alır: go → goes.', 'Geniş zaman sorusu "you" ile "Do" kullanır. "Does" he/she/it içindir; "Are" ise "like" gibi bir fiille kullanılmaz.'],
    spot: '"My sister" = she. Geniş zamanda fiile -s eklenir: "works".',
  },
  'a1-cafe': {
    gaps: ['Kibar istek kalıbı "I would like ..." şeklindedir.', '"can" yardımcı fiilinden sonra fiil yalın gelir: "have" (has/having olmaz).'],
    spot: '"water" sayılamaz bir isimdir, "a/an" almaz. "some water" ya da "a glass of water" denir.',
  },
  'a2-past': {
    gaps: ['"last week" geçmiş zaman ister. "see" düzensiz bir fiildir: see → saw.', '"did not" geçmişi zaten gösterir; ardından fiil yalın gelir: "stay".'],
    spot: '"go" düzensiz bir fiildir; -ed almaz: go → went.',
  },
  'a2-travel': {
    gaps: ['Plan anlatan kalıp "be going to + fiil" şeklindedir.', 'O anda verilen yardım kararında "will" kullanılır. "am" ve "going" tek başına yalın fiille gelmez.'],
    spot: '"going to"dan sonra fiil yalın gelir: "visit" (-s almaz).',
  },
  'a2-compare': {
    gaps: ['"than" karşılaştırma ister. Kısa sıfata -er eklenir: big → bigger. "biggest" "en büyük" demektir.', '"interesting" uzun bir sıfattır; karşılaştırmada "more" alır. "most" "en" anlamındadır.'],
    spot: '"cheap" kısa sıfattır; "more cheap" yerine "cheaper" denir.',
  },
  'b1-perfect': {
    gaps: ['"have"den sonra fiilin 3. hali gelir. Bir yere gidip dönme deneyimi için "been to" kullanılır.', 'Başlangıç noktası (2020) için "since", süre için (3 years) "for" kullanılır.'],
    spot: 'Present perfect "have + V3" ister: see → saw → seen. Doğrusu "have seen".',
  },
  'b1-advice': {
    gaps: ['Yorgun birine tavsiye verirken "should" kullanılır.', '"She" ile "have to" kalıbı "has to" olur. "must"tan sonra "to" gelmez.'],
    spot: '"should"dan sonra "to" gelmez, fiil doğrudan yalın gelir: "You should drink".',
  },
  'b1-if': {
    gaps: ['Tip 1 koşulda "if" tarafında geniş zaman kullanılır; "will" yalnız sonuç cümlesindedir.', '"if" = eğer. "unless" "-medikçe" demektir; anlamı tersine çevirirdi.'],
    spot: '"if" tarafında "will" kullanılmaz: "If you study, you will pass."',
  },
  'b2-second': {
    gaps: ['Hayali durumda (tip 2) "if" tarafında geçmiş zaman kullanılır; "I" ile de "were" tercih edilir.', 'Tip 3: "would have + V3". "would"dan sonra "has/had" değil "have" gelir.'],
    spot: '"if" tarafında "would" kullanılmaz; geçmiş zaman gerekir: "If I knew, ..."',
  },
  'b2-passive': {
    gaps: ['Present perfect edilgen: "has been + V3". Toplantı iptal edildiği için edilgen yapı gerekir.', 'Edilgen çatı "be + V3" ister: make → made.'],
    spot: '"was"tan sonra edilgende fiilin 3. hali gelir: "signed".',
  },
  'b2-reported': {
    gaps: ['Aktarırken zaman bir geri gider: "I am tired" → she said she was tired.', '"tell" kime söylendiğini doğrudan alır (told me). "say" için "said to me" gerekir.'],
    spot: '"said me" olmaz; kişi doğrudan geliyorsa "told me" denir.',
  },
};
