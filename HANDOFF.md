# Wolf_Tracer — Proje devri

**Devralan geliştirici veya coding AI için başlangıç sayfası.** Bu belge ürün niyetini, doğrulanmış durumu, denenen yolları ve geliştirme ölçütlerini toplar. Araştırma sonuçlarını veya gizli bağlantı bilgilerini içermez.

- Canlı ürün: [Wolf_Tracer / GitHub Pages](https://vortexz-dev.github.io/Wolf_Tracer/)
- Referans: 2026-12-06, [R10 uygulama sürümü](https://github.com/Vortexz-dev/Wolf_Tracer/commit/dae91fc1324d5657a5d641d86f585274d5ec35ff). Başlamadan önce `main`, son commit ve canlı Pages sürümünü ayrı ayrı kontrol et.
- Güncel ürün planı: [docs/PRODUCT-ROADMAP.md](docs/PRODUCT-ROADMAP.md). [README](README.md) kurulum için yararlı ama başlığında R05 yazıyor; [eski yol haritası](docs/YOL-HARITASI.md) tarihsel belgedir.

## 1. Neden var?

Wolf_Tracer, parçalı ipuçlarını kaynaklı ve karşılaştırılabilir adaylara dönüştüren dört modlu bir açık kaynak araştırma masası: **Person, Place, Time, Source**. Başarı ölçütü daha çok bağlantı, daha uzun tarama veya rastgele sayısal güven puanı değil. Bir kullanıcı sonucu neden gördüğünü, hangi ipucu tutmadığını, neyin bilinmediğini ve dayanağın nerede açıldığını görebilmeli.

Ürün sahibi, R10 sonrasında da uygulamanın istediği seviyeye gelmediğini söyledi. Özellikle **hedefin adını zaten bilmediği** araştırmalarda fayda bekliyor: örneğin bir kamusal mekânı yaklaşık süre, başka bir yapı, tabela, işletme türü veya kat gibi dolaylı ipuçlarından bulmak. “Cambridge” yazıp seçenekleri sıralamak bir motor testi, ürün hedefinin kabulü değil. Arama bağlantısı üretmek de araştırma tamamlamak sayılmaz.

**Tasarım:** Türkçe ve net akış; ürün adı ve özel başlıklar İngilizce olabilir. Koyu terminal karakterini koru. Açılış animasyonu atlanabilir, azaltılmış hareket tercihi korunur. Efekt gerçek tarama durumu anlatsın; jargon, dekoratif sayaçlar ve tekrar eden açıklamalar ekleme. Ücretsiz seçeneklere öncelik ver. Kapsamlı geliştirme, küçük kozmetik sürümleri çoğaltmak değil; her sürümün yeni ve doğrulanabilir bir kabiliyeti olmalı.

## 2. Şimdiye kadar ne yapıldı?

| Sürüm | Depodaki değişiklik |
| --- | --- |
| [R02](https://github.com/Vortexz-dev/Wolf_Tracer/commit/8f2ff8a7) | İlk committe dört mod, farklı ipuçlarına göre form, aday karşılaştırması, notlar ve çok kaynaklı prototip. |
| [R03](https://github.com/Vortexz-dev/Wolf_Tracer/commit/5146c3d5) | Açık kataloglar, Internet Archive katalog ve Openverse bağlayıcıları; isteğe bağlı Gemini/Google Search ve YouTube sunucu bağlantıları. |
| [R04](https://github.com/Vortexz-dev/Wolf_Tracer/commit/2e8e5031) | Koyu **Signal Desk** tasarımı: terminal, tarama telemetrisi, mobil yerleşim, daha az metin. |
| [R05](https://github.com/Vortexz-dev/Wolf_Tracer/commit/4a7e96aa) | Kaynak zinciri ve aynı URL’nin makbuzları, tarih rollerinin ayrımı, sorgu durumları. DOI varsa sadece tam Crossref sorgusu; benzer başlık taraması yok. |
| [R06](https://github.com/Vortexz-dev/Wolf_Tracer/commit/4bb9b571) | Aynı adlı kamusal yerleri ayrı tutan konum katalogları, bölge ve ülke kanıtı, çelişkinin kayda geçmesi. |
| [R07](https://github.com/Vortexz-dev/Wolf_Tracer/commit/5271abf4) | Belirli Türkçe çevre cümlelerinden ayrıştırma, seçilen Wikidata merkezi etrafında Photon/OpenStreetMap sorgusu. Ayrıştırma yerel ve kural tabanlı; Gemini değil. |
| [R08](https://github.com/Vortexz-dev/Wolf_Tracer/commit/62929f5b) | Desteklenen kamusal belge adresleri için Internet Archive’da iki hedef tarihe en yakın kayıtları karşılaştırma. Yakalama, yayın ve çekim zamanı ayrıdır. |
| [R09](https://github.com/Vortexz-dev/Wolf_Tracer/commit/a79b56ec) | Çevre taramasında indirilebilir JSON sorgu makbuzu. Başarılı, boş, hatalı ve gönderilmemiş sorgular ayrılır; aynı indeks ayrı teyit sayılmaz. |
| [R10](https://github.com/Vortexz-dev/Wolf_Tracer/commit/dae91fc1) | İki seçilmiş kamusal merkez ve iki mesafenin kesişiminde, **hedef adı olmadan** tür bazlı yer araması. Her kartta iki mesafe ve harita kaydı; indirilebilir kanıt. 42 otomatik test geçti ve canlı Pages uçtan uca doğrulandı. |

R10 canlı Ankara/İstanbul genellemesi veya açık işletme teyidi değildir: Forum İstanbul için 700 m, Kocatepe için 380 m ve yalnızca lokanta/fast food türüyle 20 indeks adayı görüldü. İki mesafe **kuş uçuşu** ve tek harita indeksinden. İşletmenin hâlâ aynı katta veya açık olduğunu göstermiyor. Canlı sonuç sayısı değişebilir; regresyon testi 20 sayısını sabitlememeli.

## 3. Depo haritası ve çalıştırma

| Dosya | Sorumluluk |
| --- | --- |
| `index.html`, `style.css`, `wolf.svg`, `terminal.mjs` | Statik arayüz, açılış, responsive görünüm, tarama durumu |
| `app.mjs`, `core.mjs` | Dört modu bağlayan denetleyici, ipucu şemaları, karşılaştırma, temel URL doğrulama |
| `providers.mjs`, `places.mjs` | Sınırlı kaynak sorguları ve iptal; aynı adlı yerlerin kanıtı, konum grupları |
| `ledger.mjs`, `provenance.mjs` | DOI, kaynak kökeni, türlenmiş tarih, kopya ve örnek vaka |
| `nearby.mjs` / `nearby-ui.mjs`, `receipt.mjs` | Çevre ipucu ayrıştırma, kamusal merkez bulma, Photon, çevre makbuzu |
| `intersection.mjs` / `intersection-ui.mjs` | İki yarıçapın kesişimi, tür bazlı istek ve ikinci mesafe filtresi |
| `archive.mjs` / `archive-ui.mjs` | Arşiv sağlayıcısı, izinli yayınevi yolları, kesin yakalama URL’si ve zaman |
| `server.mjs`, `worker.mjs`, `engine.mjs`, `wrangler.toml` | Loopback önizleme, isteğe bağlı Cloudflare Worker ve sağlayıcı API uyarlayıcısı |
| `tests/` | İş mantığı, kaynak uyarlayıcıları ve doğrulanmış örnekler |

Node.js 22+ ile depoda:

```sh
node --test tests/*.test.mjs
git diff --check
node server.mjs
```

Yerel adres: `http://127.0.0.1:8787`. Windows’ta `Start-Wolf_Tracer.cmd` da var. Temel Pages akışı derleme ya da anahtar gerektirmiyor. Yeni tarayıcı modülü eklersen `server.mjs` statik dosya listesine de ekle. `main` güncellemesi Pages yayınına gider; başarılı commit, başarılı dağıtım veya çalışan tarayıcı testi demek değildir. Eşzamanlı işte son `main` üzerine yeniden baz al; force push yapma.

## 4. Entegrasyon ve yapılan denemeler

- **Açık kaynaklar:** Modlara göre Wikipedia TR/EN, Wikidata, Wikimedia Commons, Crossref, Open Library, Internet Archive, Openverse ve Open-Meteo/GeoNames kullanılır. Bir sorgunun boşu, hata ve sonuç sınırı ayrıdır. Farklı sağlayıcı isimleri bile aynı temel veriyi kullanabilir.
- **Çevre ve kesişim:** Photon’un kelime aramasında genel “restaurant/restoran” terimi Forum çevresindeki bilinen kayıtları getirmedi. R10’da belgelenmiş kategori ifadesi (`include=osm.amenity.restaurant` gibi, hedef adı olmadan) çalıştı. Kesişen dikdörtgen sorgulanır, dönen kayıt gerçek iki yarıçapla ayrıca filtrelenir. Test edilen ücretsiz Overpass uçlarından uygulamaya uygun ve güvenilir sonuç alınmadığı için bağımlılık yapılmadı. [Photon belgeleri](https://github.com/komoot/photon/blob/master/docs/api-v1.md).
- **AI / video:** Opsiyonel Cloudflare Worker, izinli Pages origin’i ve sunucu erişim parolası ister. Bu bağlantı, sağlayıcının çalıştığına kanıt değildir. Erişim parolası bir kez yenilendi; bağlantı doğrulandı ama canlı, yalnız Gemini/Google Search denemesi sonuç döndürmedi. Neden kesinleşmedi; billing açılmadı. YouTube anahtarı yapılandırıldığı doğrulanmadı. Instagram genel kişi araması entegre değil. Yerel özet uç noktası ile Worker’ın Google Search bağlantısı farklı akışlardır; birini test etmek diğerini doğrulamaz.
- **Gizli değerler:** Yalnız ortam değişkeni veya Worker secret: `GEMINI_API_KEY`, `YOUTUBE_API_KEY`, `ACCESS_TOKEN`; model/origin ayarları ayrı. Gerçek değerleri, hesap erişimini, ekran görüntülerini veya ham sorguları GitHub’a, tarayıcı koduna, belgeye ya da günlük çıktısına koyma. Ücretli servisi, yeni hesabı veya erişim ayarını bu belgeye dayanarak açma.

## 5. Bilinen boşluklar ve sonraki iş

**Öncelikli ürün açığı: kanıtları birleştirmek.** Serbest Türkçe giriş birkaç cümle biçimiyle sınırlı. R10 coğrafi sınırları birleştiriyor ama AVM kat planını, metro geçişini ve güncel işletme kaydını otomatik karşılaştırmıyor. Hedef bilinmediğinde kamuya açık birincil dizinlerden aday toplayan, harita ipucunu işletme teyidinden ayrı gösteren bir çözüm sonraki Place geliştirmesinin hedefi olmalı. Aynı düzeni tek örneğe göre sabit listeyle çözme; farklı bir yerle de test et.

**Kör kabul vakası:**

> Forum İstanbul’da, Kocatepe metrosundan doğrudan geçilen AVM’nin ikinci katında bir dönerci. Adını bilmiyorum.

1. Marka adını sorgu girdisine vermeden aday çıkar. [AVM yeme-içme dizini](https://forumistanbul.com.tr/yeme-icme) **Antakya Döner** ve **Bay Döner** için Kat 2 gösteriyor. [Ulaşım sayfası](https://forumistanbul.com.tr/iletisim) Kocatepe’den AVM’ye doğrudan geçişi destekliyor. İki adayı kaynaklı göster; tek kimlik ilan etme. Kat ve ulaşım aynı yayıncıdan, bağımsız teyit olarak sayılmaz.
2. Bir harita kaydı “Günaydın” verirse harita ipucu olarak koru; AVM’nin [kat planında](https://forumistanbul.com.tr/kat-plani?store=antakya-doner) bulunmaması kapandığını kanıtlamaz. Zincirin [resmî şube listesinde](https://gunaydinet.com/kofte-doner/) geçen **Marmara Forum** farklı bir AVM; birleştirme. Dizin değişebilir, canlı teste başlamadan kaynakları yeniden kontrol et.
3. İkinci varyantta “15 dakika” için ulaşım şeklini sor ya da bilinmiyor bırak. Doğrulanmış yaya rotası varsa başlangıç, giriş noktası ve süreyi göster; AVM içi kat/koridor süresini ayrı tut. Uygun rota sağlayıcısı ve İstanbul kapsaması doğrulanmadı. Kuş uçuşu hesabını yol süresi diye sunma.

**Diğer açık işler:** Kendi veya yetki verilen bilinen açık profilden proje/yayın kredileri, kamusal etkinlik ve kaynak tarihlerinin karşılaştırılması, ardından doğrulanabilir ücretsiz AI ile ipucu ayrıştırma. Bir saatlik iş kuyruğu, sekme kapalıyken tarama, internet geneli tarama ve küresel kapsama mevcut değil. Bunları çalışıyor gibi belgeleme. Kişi modunda sadece kendi/izinli bilinen hesap veya profesyonel kaynak: üçüncü kişileri isim, şehir, okul ve benzeri hayat ayrıntılarından otomatik arayan, eşleyen veya profilleyen bir özellik yapma. Özel adres, güncel kişi konumu, sızıntılar ve erişim duvarını aşma kapsam dışı.

## 6. Yayın kontrol listesi

1. Başlamadan canlı sürümü ve mevcut testi oku; neyin değişeceğini ve geçme koşulunu bir cümleyle yaz.
2. En az bir gerçek kamusal vaka ve bir yanıltıcı/negatif vaka kullan. Aynı girdiyle önceki sürümle kıyasla. Sonuç sayısı değil, açıklanabilir kanıt ve yanlış eşleşme ölçülür.
3. Eksik, boş, hata, iptal ve çelişkiyi ayır. Tek indeks veya ortak kaynak kökünü iki teyit sayma. Varsayımı görünür kıl; AI çıktısını kaynak diye gösterme. Aktarılan alanları kullanıcıya açıkla.
4. Mümkünse ayrı bir inceleyiciye en büyük yanlış sonuç ihtimalini ve gerilemeleri test ettir. Ünite testleri, canlı tarayıcı, değişen arayüzde dar ekran ve azaltılmış hareket kontrolü yap. Sağlayıcı kotası veya erişim engeli varsa kısıtı dürüstçe kaydet.
5. Doğrulamadan sürüm duyurma. Canlı testten sonra güncel ürün durumunu, çalıştırılan testleri ve ilk açık işi belgeye ekle. Geriye dönük notları, hassas veriyi veya yerel makineye bağımlı yolu burada tutma.
