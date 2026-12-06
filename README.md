# Wolf_Tracer R05

Dört modlu, Türkçe açık kaynak araştırma terminali. **Person · Place · Time · Source**. Cyberpunk boot atlanabilir ve hareket azaltma ayarına uyar.

## Signal Desk

Karanlık, responsive arayüz. Tarama günlüğünün radar efekti yalnızca işler sürerken hareket eder; ilerleme çubuğu gerçek işlerin bitişini gösterir. Açılış atlanabilir ve hareket azaltma tercihi uygulanır.

## GitHub Pages

Site statik çalışır. Bir Node servisi veya API anahtarı zorunlu değildir. Araştırma formları ve sonuçları depoya yazılmaz. Sonuçlar yenilemeyi geçmez; yerelde kopyalanabilir veya JSON olarak indirilebilir. JSON dışa aktarımı seçilen sorgu ve adayları içerir; paylaşmadan önce kontrol edin.

### Kaynaklar ve kapsam

| Mod | Bağlantılar | Ne gösterir? |
| --- | --- | --- |
| Person | Kullanıcının verdiği açık URL; kendi veya izinli hesap için isteğe bağlı GitHub tam kullanıcı adı kontrolü | Kaynak bağlantısı ve aday incelemesi, kesin kimlik hükmü yok |
| Place | Wikipedia TR/EN, Wikidata, Commons, Open-Meteo/GeoNames | Açık kamusal yer kayıtları, görsel dosya bilgileri ve kamusal yer merkezleri |
| Time | Wikipedia TR/EN, Wikidata, Commons, Crossref, Open Library | Örneğin kamera kaydı, Commons yüklemesi ve bibliyografik yayın tarihi ayrı |
| Source | Wikipedia TR/EN, Wikidata, Commons, Crossref, Open Library | Açık kaynak zinciri; özgün kaynak bilgisi elle bağlanabilir |

Quick Sweep kaynak başına bir sorgu; Deep Sweep kaynak başına en çok iki (GeoNames bir). Her mod kendi sağlayıcı listesini sunar. En çok üç eşzamanlı istek; kaynak başına 9,5 saniye istek süresi sınırı. Yanıt hatası, gerçek boş cevap ve iptal ayrı. Süren oturumu iptal etmek tamamlanan çıktıları korur. Erişim bariyerleri aşılmaz; tüm internet ve sosyal platform taraması yok. Kişisel/hassas bilgileri araştırma servislerine göndermeyin; ekstra notlar otomatik aramaya girmez.

## Evidence Board

R05: **Kaynak** modunda DOI girildiğinde Crossref’te yalnızca tam eşleşme sorgulanır. **Kaynak zinciri**, açık köken bağlantısını izler ve çatışan/döngüsel zincirleri ayırır. Aynı URL için kaydedilen kaynak notları korunur. Tarihler türlerine göre ayrılır ve dayanaklarına bağlanır. Metin izleri tek başına kanıt puanı değildir. **Sorgu kayıtları** boş yanıtı, servis hatasını ve iptali ayrı gösterir.

- Boş girdi kriter olmaz. Kaynakta bilinmeyen değer sıfır; destek artı, çelişki eksi. Çelişki adayı silmez. Kapsama skorla aynı şey değil.
- Tam metin eşleşmeleri yalnızca otomatik **ön eşleşme** oluşturur. Bir kullanıcı adı veya arama kesiti kimlik kanıtı değildir. Her alan elle düzeltilebilir, Signal Matrix iki kartı karşılaştırır.
- Chronology tarih türlerini ayrı tutar. Aynı özgün dosyaya bağlı kopyalar tek kaynak kökenidir. R02 bağlar için açıkça verilen URL’ye dayanır, kopyaları evrensel olarak algılamaz.
- **Konak · Gerçek vaka** fotoğrafın çekim, yükleme ve kırpım tarihlerini kamu kurumu tarafından verilen kule açılışından ayırır. Örnek ve gerçek vaka önceden hazırlanmıştır; bu düğmeler ağ isteği yapmaz.

## Yerelde ve isteğe bağlı Gemini

Node.js 22+ ile `node server.mjs` veya Windows’ta `Start-Wolf_Tracer.cmd`. Sayfa `http://127.0.0.1:8787` adresinde açılır. `GEMINI_API_KEY` ve geçerli `GEMINI_MODEL` yerel ortam değişkenleri ayarlandığında canlı kaynaklardan isteğe bağlı alıntı seçimi görünür. Model çıktısında kaynağı ve birebir alıntısı bulunmayan satırlar elenir. Kişi modu, serbest not ve elle eklenen kartlar Gemini’ye gönderilmez. Ücretsiz API’ye kişisel/hassas bilgi yollamayın. Anahtar Git'e konmaz. Bu yerel prototip servisi doğrudan internete açılmamalı; Pages sürümüne canlı Gemini bağlamak için ayrı kimlik doğrulamalı servis gerekir.

## Test ve kapsam

`node --test tests/*.test.mjs`. [Yol haritası](docs/YOL-HARITASI.md): daha derin iş kuyruğu, kaynak planı ve izlenebilirlik. Bu sürümde 1 saatlik sunucu işi veya herkese açık AI servisi yok.

## R03 · Araştırma masası

Yeni tek ekran düzeni, özgün vektör amblem ve kısaltılmış açılış. Internet Archive katalog araması ve Openverse açık lisanslı görsel araması ana sayfadaki açık kaynak motoruna eklendi. Dış kaynaklar boş cevap, kota ve hata verebilir; hiçbir sağlayıcı bütün web’i indekslemez.

### Gemini web araması ve YouTube

Etkinleştirildiğinde **Gemini / Google Search**, yalnızca Place / Time / Source içindeki kamusal konu için kaynak bağlantıları döndürür. Sonuçlar Google’ın grounding kayıtlarına dayanır, tahmin edilen metin kaynak alıntısı olarak gösterilmez. **YouTube Data API** video kaynağı döndürür; Person modunda yalnızca kullanıcının açıkça girdiği tam kanal adı ayrı bir kontrolle sorgulanır. Instagram’ın profesyonel hesap API’si genel kişi araması değildir, bu projede üçüncü kişi sosyal profil tarayıcısı olarak kullanılmaz. İki Google entegrasyonunu etkinleştirmek için her servis kendi proje erişimi ve kotasına tabidir.

- Yerelde `GEMINI_API_KEY`, `GEMINI_MODEL` ve isteğe bağlı `YOUTUBE_API_KEY` ortam değişkenleri. Sayfa yerel motoru otomatik algılar.
- GitHub Pages’in yanında `worker.mjs` ve `wrangler.toml`, ayrı bir Cloudflare Worker’a dağıtım için hazırdır. Worker’da `ACCESS_TOKEN` (en az 32 rastgele karakter) ve API anahtarları **Secret**; `GEMINI_MODEL` ve `ALLOWED_ORIGIN` yapılandırma değişkenidir. Pages’te **Bağlantılar** bölümüne yalnızca Worker adresi ve Worker erişim parolası girilir; API anahtarı Worker’dan çıkmaz.
- Worker dağıtılmadıysa veya anahtar yoksa Gemini/YouTube devreye girmez. Açık katalog araması bunlardan bağımsızdır. Herkese açık kota paylaşımı yapılmaz. Üretimde kotayı sağlayıcı ayarlarında ve Worker erişim katmanında ayrıca sınırlayın.

Belgeler: [Gemini Search](https://aistudio.google.com/docs/google-search), [YouTube Data API](https://developers.google.com/youtube/data/reference/rest/v3/search/list), [Worker secrets](https://developers.cloudflare.com/workers/configuration/secrets/).
