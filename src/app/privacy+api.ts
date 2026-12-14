import { page } from '@/server/page';

export const GET = () =>
  page(
    'Talkova Gizlilik Politikası',
    `<p>Son güncelleme: 14 Aralık 2026</p>
<p>Talkova hesap açmanı istemez; e-posta veya konum toplamaz. İsteğe bağlı olarak girdiğin adın yalnızca telefonunda kalır. Reklam ve izleme aracı kullanmaz.</p>
<h2>Cihazında kalanlar</h2>
<p>İlerlemen, kelime kartların, düzeltmelerin ve ayarların yalnızca telefonunda saklanır. Uygulamayı silersen silinir.</p>
<h2>Sunucuya gönderilenler</h2>
<p>Yalnızca onayından sonra: sohbet mesajların ve yazdıkların cevap üretmek için OpenRouter ve onun model sağlayıcılarına, ses kayıtların metne çevrilmek için Groq'a gönderilir. Ücretsiz model sağlayıcıları gönderilen metni kendi koşullarına göre saklayabilir veya model geliştirmede kullanabilir; bu yüzden kişisel veya gizli bilgi paylaşma. Biz mesaj ve ses kayıtlarını saklamayız. "Bildir" düğmesine bastığında yalnızca bildirdiğin yapay zeka cevabı ve senaryo adı sunucu günlüğüne yazılır. Barındırma sağlayıcısı (Expo) güvenlik için IP adresi gibi teknik kayıtlar tutabilir.</p>
<h2>Onayı geri çekme</h2>
<p>Ayarlar → Gizlilik → Onayı geri çek.</p>`,
  );
