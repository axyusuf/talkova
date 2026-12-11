// Çekimli kelimeyi sözlükteki köküne götüren adaylar (React'tan bağımsız).
const IRREGULAR: Record<string, string> = Object.fromEntries(
  ('was=be were=be is=be are=be am=be been=be has=have had=have did=do does=do done=do went=go gone=go saw=see seen=see said=say made=make took=take taken=take came=come ' +
    'got=get gave=give given=give found=find thought=think told=tell knew=know known=know felt=feel left=leave kept=keep began=begin begun=begin ran=run sat=sit stood=stand ' +
    'heard=hear held=hold brought=bring bought=buy caught=catch taught=teach fell=fall fallen=fall grew=grow grown=grow drew=draw drawn=draw flew=fly flown=fly ate=eat eaten=eat ' +
    'wrote=write written=write spoke=speak spoken=speak broke=break broken=break chose=choose chosen=choose woke=wake wore=wear worn=wear lay=lie lain=lie led=lead met=meet ' +
    'paid=pay sent=send slept=sleep spent=spend swam=swim sang=sing rang=ring drank=drink drove=drive driven=drive rode=ride rose=rise risen=rise shook=shake lost=lose meant=mean ' +
    'men=man women=woman children=child feet=foot teeth=tooth mice=mouse people=person better=good best=good worse=bad worst=bad')
    .split(' ')
    .map((p) => p.split('=')),
);

export function candidates(raw: string): string[] {
  const word = raw.toLowerCase().replace(/’/g, "'").replace(/'s$|'$/, '').replace(/[^a-z'-]/g, '').replace(/^['-]+|['-]+$/g, '');
  if (!word) return [];
  const list = [word];
  if (IRREGULAR[word]) list.unshift(IRREGULAR[word]);
  const strip = (end: string, add = '') => {
    if (word.length > end.length + 1 && word.endsWith(end)) list.push(word.slice(0, -end.length) + add);
  };
  strip('ies', 'y');
  strip('es');
  strip('s');
  strip('ied', 'y');
  strip('ed');
  strip('ed', 'e');
  strip('ing');
  strip('ing', 'e');
  strip('er');
  strip('est');
  strip('ly');
  // stopped -> stop, running -> run
  const double = /^(.*?)([b-df-hj-np-tv-z])\2(ed|ing|er|est)$/.exec(word);
  if (double) list.push(double[1] + double[2]);
  return [...new Set(list)];
}
