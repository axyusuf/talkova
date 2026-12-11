// Gutenberg düz metnini cümlelere ve bölümlere ayırır (React'tan bağımsız).
export type ParsedBook = { sentences: string[]; chapters: { title: string; index: number }[] };

const ABBR = /\b(Mr|Mrs|Ms|Dr|St|Mt|Jr|Sr|Mme|Messrs|Rev|Col|Capt)\./g;

function body(raw: string) {
  const text = raw.replace(/\r/g, '');
  const start = /\*\*\* ?START OF [^\n]*\n/.exec(text);
  const end = text.search(/\*\*\* ?END OF /);
  return text.slice(start ? start.index + start[0].length : 0, end > 0 ? end : text.length);
}

// Yayıncı ve dizgi notları kitabın parçası sayılmaz.
const JUNK = /^(produced by|copyright|transcriber|e-text|by |author of|summary:)|e-?book|e-text|courtesy of|all rights reserved|gutenberg|proofread/i;

const isProse = (b: string) =>
  /[a-z]/.test(b) && b.split(' ').length >= 3 && /[.!?:;,—”"’'-][”"’')\]]*$/.test(b) && !JUNK.test(b);

const isHeading = (b: string) =>
  b.length <= 70 && !/^contents\.?$/i.test(b) && !/[.,;:]$/.test(b) && (/^(chapter|stave|part|book|letter)\b/i.test(b) || /^[A-Z“"]/.test(b));

function split(paragraph: string): string[] {
  const parts = paragraph
    .replace(ABBR, '$1\u0001')
    .split(/(?<=[.!?][”"’')]{0,2})\s+(?=[“"‘'(]?[A-Z])/)
    .flatMap((s) => (s.length > 320 ? s.split(/(?<=;)\s+/) : [s]))
    .map((s) => s.replaceAll('\u0001', '.').trim())
    .filter(Boolean);
  // "Oh!" gibi çok kısa parçalar sonraki cümleyle birleşir.
  const out: string[] = [];
  for (const s of parts) {
    if (out.length && out[out.length - 1].length < 12) out[out.length - 1] += ` ${s}`;
    else out.push(s);
  }
  return out;
}

export function parseBook(raw: string): ParsedBook {
  const blocks = body(raw)
    .replace(/\[(Illustration|Footnote)[^\]]*\]/g, '')
    .replace(/[_=]/g, '')
    .split(/\n\s*\n/)
    .map((b) => b.replace(/\s+/g, ' ').trim())
    .filter(Boolean);

  const sentences: string[] = [];
  const chapters: ParsedBook['chapters'] = [];
  let heading: string[] = [];
  for (const block of blocks) {
    if (isProse(block)) {
      // Başlık, ancak ardından gerçek bir paragraf geliyorsa bölüm sayılır (içindekiler elenir).
      if (heading.length && block.length >= 100) {
        chapters.push({ title: [...new Set(heading)].slice(-2).join(' · '), index: sentences.length });
      }
      heading = [];
      sentences.push(...split(block));
    } else if (isHeading(block)) {
      heading.push(block);
    }
  }
  return { sentences, chapters };
}
