# Wolf_Tracer R02

Dört modlu, Türkçe açık kaynak araştırma terminali. **Person · Place · Time · Source**. Cyberpunk boot atlanabilir ve hareket azaltma ayarına uyar.

## GitHub Pages

Site statik çalışır. Bir Node servisi veya API anahtarı zorunlu değildir. Araştırma formları ve sonuçları depoya yazılmaz. Sonuçlar yenilemeyi geçmez; yerelde kopyalanabilir veya JSON olarak indirilebilir. JSON dışa aktarımı seçilen sorgu ve adayları içerir; paylaşmadan önce kontrol edin.

### Kaynaklar ve kapsam

| Mod | Bağlantılar | Ne gösterir? |
| --- | --- | --- |
| Person | Kullanıcının açtığı Google/Instagram/GitHub aramaları, isteğe bağlı GitHub tam kullanıcı adı kontrolü, manuel URL | Kaynak bağlantısı ve aday incelemesi, kesin kimlik hükmü yok |
| Place | Wikipedia TR/EN, Wikidata, Commons, Open-Meteo/GeoNames | Açık kamusal yer kayıtları, görsel dosya bilgileri ve kamusal yer merkezleri |
| Time | Wikipedia TR/EN, Wikidata, Commons, Crossref, Open Library | Örneğin kamera kaydı, Commons yüklemesi ve bibliyografik yayın tarihi ayrı |
| Source | Wikipedia TR/EN, Wikidata, Commons, Crossref, Open Library | Açık kaynak zinciri; özgün kaynak bilgisi elle bağlanabilir |

Quick Sweep kaynak başına bir sorgu; Deep Sweep kaynak başına en çok iki (GeoNames bir). Her mod kendi sağlayıcı listesini sunar. En çok üç eşzamanlı istek; kaynak başına 9,5 saniye istek süresi sınırı. Yanıt hatası, gerçek boş cevap ve iptal ayrı. Süren oturumu iptal etmek tamamlanan çıktıları korur. Erişim bariyerleri aşılmaz; tüm internet ve sosyal platform taraması yok. Kişisel/hassas bilgileri araştırma servislerine göndermeyin; ekstra notlar otomatik aramaya girmez.

## Evidence Board

- Boş girdi kriter olmaz. Kaynakta bilinmeyen değer sıfır; destek artı, çelişki eksi. Çelişki adayı silmez. Kapsama skorla aynı şey değil.
- Tam metin eşleşmeleri yalnızca otomatik **ön eşleşme** oluşturur. Bir kullanıcı adı veya arama kesiti kimlik kanıtı değildir. Her alan elle düzeltilebilir, Signal Matrix iki kartı karşılaştırır.
- Chronology tarih türlerini ayrı tutar. Aynı özgün dosyaya bağlı kopyalar tek kaynak kökenidir. R02 bağlar için açıkça verilen URL’ye dayanır, kopyaları evrensel olarak algılamaz.
- **Konak · Gerçek vaka** fotoğrafın çekim, yükleme ve kırpım tarihlerini kamu kurumu tarafından verilen kule açılışından ayırır. Örnek ve gerçek vaka önceden hazırlanmıştır; bu düğmeler ağ isteği yapmaz.

## Yerelde ve isteğe bağlı Gemini

Node.js 22+ ile `node server.mjs` veya Windows’ta `Start-Wolf_Tracer.cmd`. Sayfa `http://127.0.0.1:8787` adresinde açılır. `GEMINI_API_KEY` ve geçerli `GEMINI_MODEL` yerel ortam değişkenleri ayarlandığında canlı kaynaklardan isteğe bağlı alıntı seçimi görünür. Model çıktısında kaynağı ve birebir alıntısı bulunmayan satırlar elenir. Kişi modu, serbest not ve elle eklenen kartlar Gemini’ye gönderilmez. Ücretsiz API’ye kişisel/hassas bilgi yollamayın. Anahtar Git'e konmaz. Bu yerel prototip servisi doğrudan internete açılmamalı; Pages sürümüne canlı Gemini bağlamak için ayrı kimlik doğrulamalı servis gerekir.

## Test ve kapsam

`node --test tests/*.test.mjs`. [Yol haritası](docs/YOL-HARITASI.md): daha derin iş kuyruğu, kaynak planı ve izlenebilirlik. Bu sürümde 1 saatlik sunucu işi veya herkese açık AI servisi yok.
