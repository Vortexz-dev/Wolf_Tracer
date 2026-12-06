# Wolf_Tracer geliştirme yol haritası

## R01: Kanıt zincirini bitir
Açılış → 4 ayrı form → kaynak listesi → kriter bazlı aday kıyaslama → not ve özet. Kullanıcı sinyali kontrol eder. Örnekler kurgusal; belirtilmeyen değerler tahmin edilmez.

## R02: Kaynak bağlayıcıları
Her kaynak için ayrı bağlayıcı: desteklenen belge türleri, hangi sorgu alanlarını aldığı, zaman sınırı, kota, izin ve kapanma koşulu. Önce kamusal yer için lisanslı harita/veri servisi; zaman ve kaynak için arşiv/katalog API’si. HTTP hatası, kota ve boş sonuç ayrı durumlar. Giriş duvarı veya CAPTCHA çıkarsa o kaynak atlanır. Kişi profil modunda manuel inceleme ve açık bağlantılar korunur; hassas kişisel veri zenginleştirmesi ve takip kapsam dışı. Bağlantı grafiğinde her kenarın bir kaynak ve gerekçesi olur; isim benzerliği tek başına kenar üretmez.

## R03: Uzun işler (kamusal yer, tarihî olay, kaynak)
Uzun bir taramayı tek açık HTTP isteğine bağlama. Kuyruk ve iş kimliği: planlandı → sorgulanıyor → karşılaştırılıyor → tamamlandı / kısmi / iptal. İstek sayısı, kaynak listesi, zaman ve bütçe sınırı kullanıcıya başlamadan gösterilir. İptal yenilerini durdurur. Yinelenen istekler birleştirilir; tekrarlar sınırlanır. “Bir saat” hedef değil üst sınır olabilir; yeni kanıt çıkmıyorsa erken bitir. Sekme kapandıktan sonra ilerleme için hesap, erişim kontrolü ve otomatik veri silme süresi gerekir. Sonuçta “hangi kaynaklar kontrol edildi / hangileri yanıt vermedi?” her zaman görünür.

## Kanıt protokolü
Beklenen alan belirtilmemişse kriter oluşturma; kaynakta yoksa bilinmiyor. Çelişki aday elemez; eksi puan verir. Kaynağın tarihi ve doğrudan alıntı ayrı. Aynı kayıt kopyasını bağımsız teyit sayma. R01 yalnız aynı URL tekrarını kaldırır; içerik kökenini elle değerlendirmek gerekir. R02 aynı iddiayı aktaran siteleri ayrı “köken grubu” altında toplayabilir. Yüksek skor ve yüksek kapsama ayrı ölçüdür.

## Kabul vakaları
1. Kişi: aynı ad ve eksik bilgiye karşı açık çapraz bağlantı; ayrı adaylar.
2. Yer: benzer iki kamusal yapı; uyuşmayan tabela eksi, görülmeyen cephe bilinmiyor.
3. Zaman: yayın ve çekim tarihleri farklı; yalnız kanıtlanan tarihi işaretle.
4. Kaynak: birincil metin ve alıntı yapan iki sayfa; kopyalar ayrı teyit değildir.
5. Altyapı: boş sorgu, kaynak hatası, kısmi sonuç, iptal, yanlış AI alıntısı, klavye/mobil ve hareket azaltma.
