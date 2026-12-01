# 1.42 Etliekmek menü: Netlify sürümü

Klasörde ne var:
- `index.html`: menü sayfası ve yönetim paneli
- `netlify/functions/menu.mjs`: giriş ve kaydetme işini yapan sunucu kodu
- `netlify.toml`, `package.json`: Netlify ayarları

## 1. Yayınlama (önerilen: GitHub)
1. Bu klasörün içeriğini bir GitHub deposuna yükle.
2. Netlify > Add new site > Import an existing project > o depoyu seç.
3. Build command ve publish directory boş/varsayılan kalsın (`netlify.toml` zaten ayarlıyor).

Alternatif: Netlify CLI ile `netlify deploy --prod` (klasörün içinde).
Sürükle-bırak: functions'ın `@netlify/blobs` bağımlılığını kurup kurmadığını doğrulayamadım. Panel çalışmazsa GitHub veya CLI yoluna geç.

## 2. Kullanıcı adı ve şifre (zorunlu)
Netlify > Site configuration > Environment variables:
- `ADMIN_USER`: istediğin kullanıcı adı
- `ADMIN_PASS`: uzun ve tahmin edilmesi zor bir şifre

Değişkenleri ekledikten sonra siteyi **yeniden yayınla** (Deploys > Trigger deploy), yoksa sunucu kodu değerleri görmez.
Şifreyi değiştirmek için aynı değişkeni güncelle ve yeniden yayınla. Açık oturumlar kapanır.

## 3. Kullanım
Sayfanın en altındaki "Yönetici girişi" > kullanıcı adı ve şifre > düzenle > "Kaydet ve yayınla". Değişiklik herkese hemen yansır.
Menü verisi Netlify Blobs'ta tutulur. `index.html`'i yeniden yüklesen de panelden yaptığın düzenlemeler silinmez.

## Notlar
- Şifre kodda değil, yalnızca Netlify ortam değişkenlerinde durur. Oturum 12 saat geçerli.
- Yanlış girişte 0,6 sn bekleme var, başka deneme sınırı yok. Bu yüzden uzun şifre kullan.
- Yeni eklenen ürünlere fotoğraf yüklenemiyor. Mevcut ürünlerin fotoğrafları kendi ürünleriyle kalır.
- "Sunucu giriş ayarı eksik" mesajı: ortam değişkenleri tanımlı değil veya sonrasında yeniden yayınlanmadı.
- Kaydetme hata veriyorsa Netlify > Logs > Functions bölümüne bak.

- Dil seçici: sayfanın üstündeki Türkçe/English düğmeleri menüyü seçilen dilde gösterir, seçim tarayıcıda hatırlanır. Yönetim paneli yalnızca Türkçe alanları gösterir. Fiyat, kalori, ürün ekleme ve silme İngilizce menüye de aynen yansır. Bir ürünün Türkçe adını, açıklamasını veya etiketini değiştirirsen İngilizce menüde yeni Türkçe metin görünür (otomatik çeviri yok). Değişikliği geri alırsan hazır İngilizce çeviri geri gelir.
- Satışa çıkar / satıştan kaldır: panelde her ürünün altındaki "Satışta" kutusunu kapatırsan ürün müşteri menüsünden (Türkçe ve İngilizce) kalkar, tekrar açınca geri gelir. Bir kategorideki tüm ürünler satış dışıysa kategori ve çipi de görünmez. Yeni eklenen ürünler satış dışı başlar.
