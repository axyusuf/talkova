import { bookById } from '@/data/books';
import { loadBook } from '@/server/books';
import { limited } from '@/server/limit';

const SIZE = 8;

export async function GET(request: Request) {
  const stop = limited();
  if (stop) return stop;
  const query = new URL(request.url).searchParams;
  const book = bookById(Number(query.get('id')));
  if (!book) return Response.json({ error: 'Kitap bulunamadı' }, { status: 404 });
  try {
    const { sentences, chapters } = await loadBook(book.id);
    const pages = Math.ceil(sentences.length / SIZE);
    const page = Math.min(pages - 1, Math.max(0, Math.floor(Number(query.get('page')) || 0)));
    return Response.json({
      page,
      pages,
      first: page * SIZE,
      sentences: sentences.slice(page * SIZE, (page + 1) * SIZE),
      chapters: chapters.map((c) => ({ title: c.title, page: Math.floor(c.index / SIZE) })),
    });
  } catch (e) {
    console.error('[book]', e);
    return Response.json({ error: 'Kitap indirilemedi, laptopun internetini kontrol et' }, { status: 502 });
  }
}
