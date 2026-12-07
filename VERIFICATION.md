# Windows kabuğu — doğrulama ve devir kaydı

- Eski sürüm: 7ac30c18f194ca4318f6835560833f90583babf9, 37 dosya karması eşleşti. Eski 42 test geçti.
- Windows x64: kuruluma, yeniden kuruluma, kurulan uygulamanın normal açılışına, iki Konak örneğine ve kaldırmaya ilişkin testler geçti. Kaldırma ilgisiz dosyayı korudu.
- Yerel arayüzün 10 test senaryosu ve paketlenmiş Yer/Kaynak akışlarının 10 Chrome senaryosu geçti. Her iki modda tam sağlayıcı hatası ayrı durum olarak gösterildi. Boş başarı, kısmi hata ve iptal sınandı.
- Bağımsız denetçi: 9,2/10, onay bu kapsam için geçerli.
- Test edilen imzasız kurucunun SHA-256 değeri: `3AD909DF1A0075495AAC2EA7079E3E06D6A8C8401A1BDEEB9624B5BA45227A41`.
- Açık doğrulamalar: WebView2 ayrıntılı sekmesinin başarılı açılışı ve canlı dış sağlayıcıdan başarılı veri alımı. Bu test ortamında ayrıntılı sekme ConnectionAborted gösterdi. Yerel uygulama ve paketlenmiş dosyaların Chrome testleri çalıştı.
- Windows kabuğu mevcut araçlarla WinForms/WebView2 kullanıyor. Bu dal yalnızca kamusal Yer ve Kaynak akışlarını içeriyor.
