# Wolf Tracer Masaüstü

Windows x64 uygulaması kamusal yer ve yayımlanmış kaynak araştırmasına açılır. **Araştırma** sekmesi yer aramasında Türkçe Wikipedia ve Open-Meteo/GeoNames, kaynak aramasında Türkçe Wikipedia ve Crossref kayıtlarını listeler. Çift tıklama özgün kaynağı tarayıcıda açar. **Konak örneği** önceden kaydedilmiş İzmir Saat Kulesi kanıtlarını ağ bağlantısı olmadan gösterir.

**Ayrıntılı çalışma alanı**, R10 sürümünün yer ve kaynak ekranlarını WebView2 içinde açar. Katalog koordinatları, iki merkezli yer araması, arşiv karşılaştırması, kanıt puanlama ve JSON dışa aktarımı bu sekmededir. İnceleme tabanı [7ac30c18](https://github.com/Vortexz-dev/Wolf_Tracer/tree/7ac30c18f194ca4318f6835560833f90583babf9) sürümüdür.

## Kurulum

`WolfTracerSetup.exe` dosyasını açın, kurulum işlemini ve üst klasörü seçin. Uygulama, seçtiğiniz klasördeki `Wolf Tracer\WolfTracer.exe` dosyasından çalışır. Aynı kurucudan kaldırma işlemini ve aynı üst klasörü seçebilirsiniz. Komut satırında hedef, uygulamanın doğrudan yerleşeceği klasördür.

```powershell
.\WolfTracerSetup.exe --install "D:\Uygulamalar\Wolf Tracer"
.\WolfTracerSetup.exe --uninstall "D:\Uygulamalar\Wolf Tracer"
```

Kurucu yönetici yetkisi gerektirmez. Mevcut aynı adlı dosyanın içeriği paketle uyuşmuyorsa işlem durur. Yürütülebilir dosyalar imzasızdır. Yerel arayüz Windows .NET Framework 4.8 kullanır. Ayrıntılı sekme ayrıca Microsoft Edge WebView2 Evergreen Runtime gerektirir. Her oturum ayrı bir geçici çalışma klasörü kullanır. R10 dosyası dışa aktarmak isterseniz ayrıntılı sekmede **JSON indir** seçeneği vardır.

## Yeniden derleme

PowerShell'de bu dizinden `.\build.ps1` çalıştırıldığında uygulama ve kurucu `dist` dizininde oluşur. Derleme makinesinde .NET Framework x64 C# derleyicisi ve Microsoft.Web.WebView2 SDK gerekir. Yerel derlemede mevcut Microsoft SDK'nın 1.0.2365.46 sürümündeki `Microsoft.Web.WebView2.Core.dll`, `Microsoft.Web.WebView2.WinForms.dll` ve x64 `WebView2Loader.dll` kullanıldı. Başka bir makinede aynı resmi NuGet paketini çıkarıp paket kökünü verin.

```powershell
.\build.ps1 -WebViewSdk "D:\SDK\Microsoft.Web.WebView2.1.0.2365.46"
```

[Resmi Microsoft.Web.WebView2 paketi](https://www.nuget.org/packages/Microsoft.Web.WebView2/1.0.2365.46) · [Microsoft bileşen dağıtım belgesi](https://learn.microsoft.com/en-us/microsoft-edge/webview2/concepts/distribution)

## Testler

```powershell
.\tests\contracts.ps1
.\tests\native-smoke.ps1
node .\tests\web-smoke.cjs .\dist\WolfTracer.exe
```

İlk test, gerçek yerel arayüzde kullanılan arama işleyicisine kontrollü sağlayıcı yanıtları verir. Her iki mod için başarı, boş yanıt, kısmi hata, tam hata ve iptal ölçülür. İkinci test kurulum, yeniden kurulum, gerçek pencere açılışı, iki modun çalıştırılması, pencerenin kapatılması ve kaldırmayı geçici bir hedefte sınar. Gerçek ağ sorgusunun sonucu test edilen ağdaki erişime bağlıdır. Üçüncü test paketlenmiş R10 ekranlarını Chrome'da çalıştırır. Node.js ve Chrome yalnızca bu geliştirici testi için gereklidir.

Bu Windows oturumunda yerel WinForms penceresinin kullanılabilirliği doğrulandı. Ayrıntılı sekmede WebView2 gezinmesi `ConnectionAborted` hatası verdi. R10 yer/kaynak iş akışlarının tarayıcı testleri aynı paketlenmiş dosyalardan çalıştırıldı. Canlı dış sağlayıcıdan başarılı araştırma ve temiz bir Windows kurulumundaki WebView2 davranışı ayrıca doğrulanmalıdır.
