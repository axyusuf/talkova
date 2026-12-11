// Çok sık geçen kelimeler: sözlüğün ilk anlamı bunlarda yanıltıcı olduğu için elle yazıldı.
export const COMMON: Record<string, string> = Object.fromEntries(
  ('the=(belirli) a=bir an=bir and=ve or=ya da but=ama if=eğer of=-in to=-e, -mek in=içinde on=üstünde at=-de for=için with=ile from=-den by=tarafından about=hakkında as=gibi, olarak ' +
    'into=içine out=dışarı up=yukarı down=aşağı over=üzerinde under=altında after=sonra before=önce than=-den so=bu yüzden then=sonra because=çünkü when=-ince, ne zaman while=-iken where=nerede ' +
    'what=ne who=kim which=hangi how=nasıl why=neden that=şu, ki this=bu these=bunlar those=şunlar there=orada here=burada i=ben you=sen, siz he=o (erkek) she=o (kadın) it=o we=biz they=onlar ' +
    'me=beni, bana him=onu, ona her=onun, onu us=bizi them=onları my=benim your=senin his=onun (erkek) its=onun our=bizim their=onların am=-yim is=-dir are=-sin, -ler was=idi were=idiler ' +
    'be=olmak been=olmuş have=sahip olmak has=sahip had=vardı, -mişti do=yapmak does=yapar did=yaptı not=değil no=hayır yes=evet will=-ecek would=-erdi, -ecekti can=-ebilir could=-ebildi may=-ebilir ' +
    'might=belki -ebilir must=-meli shall=-ecek should=-meli all=hepsi some=biraz any=herhangi one=bir very=çok too=de, fazla also=ayrıca just=sadece only=yalnız now=şimdi again=tekrar ' +
    'more=daha most=en other=diğer another=başka own=kendi such=böyle much=çok many=çok little=küçük, az said=dedi says=der called=adlı, denen call=aramak, demek used=alışık, kullanılan went=gitti got=aldı, oldu saw=gördü came=geldi know=bilmek see=görmek like=gibi, sevmek book=kitap hand=el time=zaman back=geri, arka face=yüz head=baş way=yol day=gün tree=ağaç look=bakmak good=iyi old=yaşlı, eski new=yeni first=ilk last=son long=uzun right=doğru, sağ left=sol, ayrıldı well=iyi, peki once=bir kez never=asla always=her zaman ever=hiç')
    .split(/ (?=[a-z]+=)/)
    .map((p) => p.split('=')),
);

Object.assign(COMMON, {
  "don't": '-me, yapma', "doesn't": '-mez', "didn't": '-medi', "can't": '-emez', "couldn't": '-emedi', "won't": '-meyecek',
  "isn't": 'değil', "aren't": 'değil', "wasn't": 'değildi', "i'm": 'ben ...-yim', "it's": 'o ...-dir', "that's": 'bu ...-dir',
  "you're": 'sen ...-sin', "i've": 'ben ...-dim', "i'll": 'ben ...-eceğim', "let's": 'hadi',
});
