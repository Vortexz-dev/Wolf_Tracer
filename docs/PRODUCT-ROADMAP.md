# Wolf_Tracer · Araştırma yol haritası

**Hedef:** Bir ipucundan, açılıp kontrol edilebilen dayanaklara ulaşmak. Sonuç sayısı başarı ölçütü değil. Karanlık çalışma ekranı kalacak; tarama dışındaki efekt, başlık ve açıklamalar görevle ilgili değilse kalkacak.

| Aşama | Yeni yetenek | Bitti sayılması için |
| --- | --- | --- |
| R05 · Kanıt | Kesin DOI araması, kaynak zinciri, farklı tarih türleri | Kesin kimlik numarası benzer başlıklarla karışmaz; kopya ayrı teyit sayılmaz |
| R06 · Katalog | Aynı adlı kamusal yerleri bölge ve ülke alanlarıyla ayırma | Massachusetts, İngiltere ve Kanada adayları ayrı; çelişki ile eksik kanıt ayrılır |
| R07 · Çevre ipuçları | Türkçe cümleden bilinen kamusal merkez, süre, işletme türü ve ad ipucunu ayır; gerçek harita kayıtlarında çevreyi sorgula | Forum İstanbul örneğinde uydurma ad eşleşmesi yok; Eyfel + “Mars” örneğinde park birinci. Yolculuk süresi diye kuş uçuşu mesafe verilmez |
| R08 · Arşiv kanıtı | Verilen açık bir sayfayı yakalama tarihine göre sorgula; eski, yeni ve yinelenen arşiv kayıtlarını ayır | Aynı sayfanın iki tarihli gerçek örneği; arşiv yakalaması ilk yayın veya çekim tarihi sanılmaz |
| R09 · Sorgu makbuzu | Her ipucunun hangi servise gittiğini, hangisinin yalnızca sıralamada kullanıldığını ve hangi sorgunun başarısız olduğunu indir | Çevre araştırması ve kaynak dayanakları yeniden incelenebilir; ham not ve erişim bilgisi dışa aktarılmaz |
| R10 · Ad bilinmiyorsa | İşletme adı verilmeden tür, bilinen iki kamusal merkez ve mesafe kesişimiyle aday daralt | Gerçek bir işletme adı gizlenir; iki merkez birden kontrol edilir, boş indeks kesin yokluk sayılmaz |
| Kendi açık işlerin | Bilinen kendi / izinli profesyonel site ve profillerden eser ve proje kredilerini keşfet; aynı isimli kişileri otomatik bağlama | Sahiplik bağlantısı varsa delili göster; eş isim tek başına kimlik olarak kabul edilmez |
| Zaman ve kaynak | Kamusal etkinlik programı, kaynak kopyası ve ilk gözlemlenen yayın arasında karşılaştırma | Çelişkili tarihlerin dayanağı ayrı; ortak kök tek kanıt olarak kalır |
| AI ile ipucu çözümleme | Ücretsiz çalışma imkânı doğrulanırsa, AI dağınık kamusal ipuçlarını düzenlesin ve eksik ayrıntıyı fark etsin | AI sorguları açıkça görünür; uydurulan koordinat, isim, tarih veya kaynak sonuca girmez. Anahtarsız yerel ayrıştırma her zaman çalışır |
| Kamusal görsel ipucu | Kullanıcının seçtiği herkese açık sahnede tabela ve mimari ayrıntılardan aranabilir ipucu çıkar | EXIF veya özel konum takibi yok; olmayan ayrıntı bilinmiyor olarak kalır |

**Sınır:** Kişi araştırmasında kendi veya açıkça izinli kaynak ve katkı kayıtları incelenir. İsim, şehir ve hayat ayrıntılarını birleştirerek üçüncü kişileri bulma ya da onların dosyasını çıkarma özelliği yok. Kamusal yer taraması özel adres veya insanların güncel konumu için değildir.

## Sürüm eleştirisi

1. Bir gerçek kamusal örnek ve bir yanıltıcı/çelişkili örnek seç. Eski sürümle aynı girdileri kullan.
2. Ayrı bir inceleme şu soruları yanıtlasın: Dayanak açılıyor mu? Aynı belge iki teyit sayıldı mı? Eksik, boş, hatalı ve iptal ayrılıyor mu? Aynı isimler birleştiriliyor mu? 
3. Birim testlerini ve canlı arayüzü kontrol et. Telefon ekranında taşma olmamalı; azaltılmış hareket tercihinde efekt atlanmalı.
4. Daha iyi ve doğrulanmışsa değişikliği yayımla; değilse bulguyu kaydet ve mevcut yayını koru. Kaynak veya kota sorunu ücretli plan, yeni izin ya da kişisel veri toplamayı tetiklemez.

Resmî referanslar: [Crossref REST API](https://www.crossref.org/documentation/retrieve-metadata/rest-api/), [Wikimedia Imageinfo](https://www.mediawiki.org/wiki/API:Imageinfo), [Common Crawl URL Index](https://index.commoncrawl.org/), [ORCID Public API](https://info.orcid.org/what-is-orcid/services/public-api/).

R06 yer sağlayıcıları: [Open-Meteo konum API’si](https://open-meteo.com/en/docs/geocoding-api) ve [MediaWiki koordinat alanı](https://www.mediawiki.org/wiki/API:Geosearch). Ayrı katalog kimlikleri birleştirilmez; İngilizce ve Türkçe Wikipedia kayıtları ancak aynı Wikidata kimliğini verirse birlikte görünür.

R07 kaynakları: [Wikibase API](https://www.mediawiki.org/wiki/Wikibase/API/en), [Photon API](https://github.com/komoot/photon/blob/master/docs/api-v1.md), [OpenStreetMap atfı](https://www.openstreetmap.org/copyright). Photon açık demo indeksi, tüm işletmelerin kaydı değildir; otomatik tamamlama, arka plan sorgusu veya toplu tarama yapılmaz.

R08 kaynakları: [Internet Archive Wayback Availability](https://archive.org/help/wayback_api.php). Bu API iki tarih istendiğinde her hedef için en yakın erişilebilir yakalamayı döndürür; tüm arşiv geçmişi ya da ilk yayın sayılmaz.

R10: [Photon kategori filtresi](https://github.com/komoot/photon/blob/master/docs/categories.md). İki sınırın kesişen dikdörtgeni sorgulanır; sonuçta gerçek kuş uçuşu hesaplarıyla iki daire de kontrol edilir. Sonuçlar Photon’un sınırlı OpenStreetMap indeksinden gelir.
