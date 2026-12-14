import { page } from '@/server/page';

export const GET = () =>
  page(
    'Talkova Destek',
    `<p>Talkova, yapay zeka ile İngilizce konuşma pratiği uygulamasıdır.</p>
<h2>Sık sorulanlar</h2>
<p><b>Mikrofon çalışmıyor:</b> iPhone Ayarlar → Talkova → Mikrofon iznini aç.</p>
<p><b>Yapay zeka cevap vermiyor:</b> İnternet bağlantını kontrol et. Günlük ücretsiz hak dolmuş olabilir; ertesi gün tekrar dene.</p>
<p><b>Uygunsuz cevap:</b> Sohbette cevabın altındaki "Bildir" düğmesine bas.</p>`,
  );
