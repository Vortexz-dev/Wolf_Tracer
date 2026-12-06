# Wolf_Tracer · Araştırma yol haritası

**Hedef:** Bir ipucundan, açılıp kontrol edilebilen dayanaklara ulaşmak. Sonuç sayısı başarı ölçütü değil. Karanlık çalışma ekranı kalacak; tarama dışındaki efekt, başlık ve açıklamalar görevle ilgili değilse kalkacak.

| Sıra | İş | Yayın ölçütü |
| --- | --- | --- |
| R05 | Kesin DOI araması, kaynak zinciri, tarih türleri, sorgu kaydı | Tek DOI tek servis; Konak'ta kamera, yükleme, kırpım ve yapı açılışı ayrı; URL birleştirme köken ve tarihleri silmez |
| R06 | Kamusal yerler: ada ek olarak bölge ve işaret, aday başına kaynaklı konum ve çelişki | Aynı adlı iki farklı kamusal yer birleştirilmez; harita kaynağı ve koordinat türü görünür |
| Sonraki | Kamusal olay ve yayınlar: gönderim ve arşiv tarihlerini karşılaştır, arşiv yakalamasını ilk yayın sayma | Gerçek vaka yanlış ilk yayın iddiası üretmez; bir arşiv sağlayıcısı çöktüğünde durum görünür |
| Ardından | Kendi veya izinli dışa açık hesaplar: tam hesap ve doğrulanabilir sahiplik bağlantıları | Sadece verilen hesap veya doğrudan yetkilendirme; aynı kullanıcı adı kimlik hükmü olmaz; kapalı profil yok |
| Ardından | Sonuçtan geriye doğru sorgu denetimi ve kanıt dışa aktarımı | Hangi ipucunun nereye gönderildiği, atlandığı ve sonucun dayanağı görünür |
| Son | İsteğe bağlı AI, kaynak farklarını açıklasın; kararı kullanıcı versin | Anahtar sunucuda, ücretli plana geçiş yok; ücretli web araması önkoşul değil; dayanağı olmayan yorum ayrı |

## Sürüm eleştirisi

1. Bir gerçek kamusal örnek ve bir yanıltıcı/çelişkili örnek seç. Eski sürümle aynı girdileri kullan.
2. Ayrı bir inceleme şu soruları yanıtlasın: Dayanak açılıyor mu? Aynı belge iki teyit sayıldı mı? Eksik, boş, hatalı ve iptal ayrılıyor mu? Aynı isimler birleştiriliyor mu? 
3. Birim testlerini ve canlı arayüzü kontrol et. Telefon ekranında taşma olmamalı; azaltılmış hareket tercihinde efekt atlanmalı.
4. Daha iyi ve doğrulanmışsa değişikliği yayımla; değilse bulguyu kaydet ve mevcut yayını koru. Kaynak veya kota sorunu ücretli plan, yeni izin ya da kişisel veri toplamayı tetiklemez.

Resmî referanslar: [Crossref REST API](https://www.crossref.org/documentation/retrieve-metadata/rest-api/), [Wikimedia Imageinfo](https://www.mediawiki.org/wiki/API:Imageinfo), [Common Crawl URL Index](https://index.commoncrawl.org/), [ORCID Public API](https://info.orcid.org/what-is-orcid/services/public-api/).

R06 yer sağlayıcıları: [Open-Meteo konum API’si](https://open-meteo.com/en/docs/geocoding-api) ve [MediaWiki koordinat alanı](https://www.mediawiki.org/wiki/API:Geosearch). Ayrı katalog kimlikleri birleştirilmez; İngilizce ve Türkçe Wikipedia kayıtları ancak aynı Wikidata kimliğini verirse birlikte görünür.
