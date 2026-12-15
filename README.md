# YU Verse öğrenci girişi — deneme sayfası

Okulun LDAP sistemine bağlanmadan önce öğrenci girişi akışını web üzerinde göstermek için kurulan sade bir sayfadır. **Listedeki öğrenciler uydurmadır;** gerçek kişi, okul verisi ya da gerçek şifre yoktur. Numaralar `99000001`–`99000010` arasındadır; bu, okulun numara biçimi değildir.

## Dosyalar

| Dosya | Ne |
|---|---|
| `index.html`, `giris.js` | Giriş sayfası. Ek kütüphane yok. |
| `ogrenciler.csv` | Sahte liste: Öğrenci No, Ad, Soyad, Bölüm, Şifre Özeti. Şifre yok, yalnız PBKDF2-SHA256 özeti. |
| `deneme-hesaplari.csv` | Deneyenler için numara + şifre. Sahte olduğundan açıktır; sayfada "Deneme hesapları" altında görünür. |
| `uret.js` | İki CSV'yi yeniden üretir: `node uret.js` (her seferinde yeni şifreler). |

## Nasıl çalışır

Sayfa `ogrenciler.csv`'yi okur, girilen şifreyi tarayıcıda aynı yöntemle özetleyip listedekiyle karşılaştırır. Başarılı girişte "Ad S." biçiminde karşılar. 5 hatalı denemeden sonra 1 dakika bekletir. Numara mı şifre mi yanlış olduğunu söylemez.

## Kural

- **Bu depoya gerçek öğrenci verisi asla konmaz.** Sayfa herkese açıktır; konan her şey herkesçe görülür ve Git geçmişinde kalır.
- Bu yalnızca bir gösterimdir. Doğrulama tarayıcıda yapıldığı için gerçek girişte kullanılmaz.

## LDAP'a geçiş

Gerçek girişte şifre tarayıcıda denetlenmez ve liste yayınlanmaz. Akış şöyle olur: sayfa numara ve şifreyi YU Verse sunucusuna (kontrol paneli) gönderir, sunucu okulun LDAP'ına sorar, yalnız sonucu döner. Panel deposunda bu iş için bir doğrulama noktası zaten var (`apps/control-server/src/students.js`, `school.js`). Bilgi işlemle görüşülecekler: LDAP sunucu adresi ve bağlantı noktası (LDAPS), arama için hizmet hesabı, kullanıcı DN biçimi, dönen alanlar (ad, soyad, bölüm), deneme hesabı, KVKK aydınlatma metni.
