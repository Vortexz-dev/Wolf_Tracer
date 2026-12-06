# Wolf Tracer — mevcut deponun denetimi ve devir kaydı

6 Aralık 2026 · İlk iş · İncelenen ana dal sürümü [7ac30c18f194ca4318f6835560833f90583babf9](https://github.com/Vortexz-dev/Wolf_Tracer/tree/7ac30c18f194ca4318f6835560833f90583babf9).

GitHub'ın özyinelemeli dosya ağacı 37 dosya döndürdü ve sonucun tam olduğunu bildirdi. Windows'a geçici olarak alınan 37 dosyanın Git nesne karmaları ağaçla eşleşti. README başlığındaki R05 eski. HANDOFF.md, son uygulama değişikliğini R10 olarak tanımlıyor. İncelenen son commit R10'un canlı test açıklamasını düzeltiyor.

| Katman | İncelenen bileşenler | Masaüstüne aktarım kararı |
| --- | --- | --- |
| Arayüz | index.html, style.css, terminal.mjs, wolf.svg ve app.mjs dört modlu statik araştırma masasını oluşturuyor. | Karanlık kimlik, atlanabilir açılış, azaltılmış hareket ve gerçek işe bağlı ilerleme davranışları tasarım girdisi. Durum yönetimi, klavye kullanımı ve yerel vaka açma/kaydetme yeni kabukta sınanmalı. |
| Kaynak ve kanıt | providers.mjs, places.mjs, ledger.mjs, provenance.mjs, archive.mjs, receipt.mjs. Kaynak kökeni zincirleri, DOI eşleştirmesi, arşiv yakalama tarihi ve sağlayıcı sorgu durumları ayrılıyor. | Örnekler ve birim testleri, yeni adaptörlerin regresyon vakaları olabilir. Aynı kök kaynaktan gelen kopyalar bağımsız teyit sayılmamalı. |
| Coğrafi çıkarım | nearby.mjs ve intersection.mjs iki farklı Wikidata merkezi, 150–3000 m yarıçaplar ve yer kategorisinden sorgu üretiyor. Adaylar iki merkeze kuş uçuşu mesafeyle filtreleniyor. | Geometrik filtre ve aynı adlı yer testleri korunmaya değer. Yürüme süresi, metro geçişi, kat ve işletmenin açık olması bağımsız veri gerektiriyor. |
| Çalıştırma ve AI | server.mjs ve Start-Wolf_Tracer.cmd yerel Node önizlemesini başlatıyor. engine.mjs ile worker.mjs isteğe bağlı Gemini ve YouTube bağlantılarını sağlıyor. wrangler.toml ayrı Worker dağıtımını yapılandırıyor. | Kullanıcıdan Node kurulumu isteyen akış, paketlenmiş Windows uygulamasına taşınmalı. Önceki devir kaydında canlı Gemini sonucu ve YouTube erişimi doğrulanmamış. |
| Saklama ve dağıtım | Sonuçlar sayfa belleğinde tutulabiliyor ve JSON dışa aktarımı var. Paket manifesti, SQLite şeması, masaüstü giriş noktası, yükleyici, imzalı güncelleme ve Windows kurulum testi dosya ağacında bulunmuyor. | Oturumlar arası vaka ve kanıt saklama, kurulum, yükseltme ve kurtarma yeni kabul işlerine dahil. Depo kökünde lisans dosyası görünmüyor. |

### Doğrulama

Windows, Node v26.13.1. Önce `node --check app.mjs` çıkış kodu 0 döndürdü. Ardından `node --test --test-reporter=tap` komutuna tests klasöründeki sekiz test dosyasının yolu verildi. Çıkış kodu 0.

```text
# tests 42
# suites 0
# pass 42
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 226.0481
```

GitHub'da aynı commit'in [CI koşusu](https://github.com/Vortexz-dev/Wolf_Tracer/actions/runs/47687253329) başarılı. check.yml, Ubuntu ve Node 24 üzerinde sözdizimi kontrolünü ve testleri çalıştırıyor. [Pages dağıtımı](https://github.com/Vortexz-dev/Wolf_Tracer/actions/runs/47687252417) başarılı. Bu denetimde canlı servis çağrısı, güncel Pages tarayıcı testi, masaüstü kurulumu veya arayüz erişilebilirlik ölçümü yapılmadı.

### Devralacak ajan için durum

Hedef, ekli masaüstü direktifinin Windows uygulaması. Bu kayıt mevcut depo denetimini kapsıyor. Proje sahibinin hedefinde §59 uyarınca özel kişileri kısmi kimliklerinden profillere, iletişim bilgilerine ve tahmini konuma bağlayan otomatik iş akışı zorunlu. Hesap sahipliği doğrulanmış kapsam kabul edilmediğinden nihai ürün kapsamı açık bir engel taşıyor. Eski uygulama ve canlı ana dal korunuyor. Sonraki araştırma, mimari, yol haritası, geliştirme ve dağıtım aşamaları bekliyor. Sonraki işe geçmeden önce her değişiklik için release-reviewer tarafından test çıktılarıyla en az 9/10 puan verilmesi ve açık engellerin kapatılması gerekiyor.
