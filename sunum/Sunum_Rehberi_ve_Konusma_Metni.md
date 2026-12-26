# İnüRota — Sunum Konuşma Metni, Canlı Demo & Hoca Soru-Cevap Rehberi

Bu rehber, **`InuRota_Sunum.html`** sunumuyla birlikte kullanman için hazırlandı. Toplam süre: **~7–8 dakika** *(5–6 dk slayt + 2 dk canlı telefon demosu + soru-cevap)*.

> **Sunum Dosyasını Açma:** `sunum/InuRota_Sunum.html` dosyasına çift tıkla (Chrome veya Edge'de açılır).
> - `F` → Tam ekran | `←` `→` veya `Boşluk` → Slayt değiştir
> - `T` → Slaytları canlı olarak **Sarı-Beyaz ↔ İnönü Laciverti** arasında değiştir *(Slayt 5'te hocanın önünde basarsan çok şık durur!)*
> - `N` → Ekranda konuşmacı notlarını aç/kapat *(pratik yaparken çok faydalı)*
> - `G` → Tüm slaytları gör ve soru gelince ilgili slayta zıpla
> - `Ctrl + P` → **PDF olarak kaydet** (16:9 tam sayfa PDF çıkar, istersen hocaya teslim de edebilirsin)

---

## 1. Slayt Slayt Konuşma Akışı (Doğal & İkna Edici Pitch)

### Slayt 1 — Kapak *(25 sn)*
> "Merhaba hocam, arkadaşlar. Bugün İnönü Üniversitesi kampüsünde hepimizin mutlaka yaşadığı bir soruna çözüm üreten mobil uygulamam **İnüRota**'yı sunacağım. Uygulamanın mottosu çok net: **'Bunu Nereden Hallederim?'** Öğrencinin kapı kapı dolaşmadan resmi işlerini tek yerden, adım adım halletmesini sağlıyor."

### Slayt 2 — Problem *(40 sn)*
> "Sunuma küçük bir soruyla başlayayım: Şu an öğrenci kartınızı kaybettiğinizi düşünün. İlk hangi binaya gidersiniz? Öğrenci İşleri'ne mi, Ziraat Bankası'na mı, kendi fakültenize mi? Çoğu öğrenci ya arkadaşlarına soruyor ya da yanlış kapıya gidip yarım gün kaybediyor. Üstüne 12:00–13:00 öğle arasına denk gelmek ya da eksik belgeyle sıraya girmek var. Bir de yeni gelenleri, yatay geçiş yapanları ve **e-Devlet'i olmayan yabancı uyruklu öğrencileri** düşünün — onlar için bürokrasi iki kat zor."

### Slayt 3 — Çözüm *(40 sn)*
> "İnüRota tam bu belirsizliği ortadan kaldırıyor. Öğrenci resmi işlem adını bilmek zorunda değil; arama kutusuna **'kartım kayboldu'** ya da **'askerlik için kağıt'** yazıyor. Karşısına toplam adım sayısı, tahmini süre, ücret, gerekli belgeler ve adım adım kontrol listesi çıkıyor. Her adımı tamamladıkça işaretliyor; uygulama kaldığı yeri hatırlıyor. Birimin açık olup olmadığını görüp tek dokunuşla yürüyüş rotası açabiliyor."

### Slayt 4 — Hedef Kitle & Gerçek Veri *(35 sn)*
> "Burada altını özellikle çizmek istediğim bir nokta var: İnüRota sahte örnek verilerle dolu bir şablon değil. Doğrudan **İnönü Üniversitesi Merkez Kampüsü**'ne göre hazırlandı. **16 gerçek kampüs işlemi**, **47 adım**, **8 merkez birim + 14 fakülte öğrenci işleri** gerçek koordinatları ve resmi telefon numaralarıyla sisteme işlendi. Ayrıca 3 dilde toplam **609 çeviri metniyle** uluslararası öğrencileri de kapsıyor. Uygulama içinde de açıkça bunun bir öğrenci projesi olduğu belirtiliyor."

### Slayt 5 — Fark Yaratan 6 Özellik *(50 sn — ⭐ Pazarlama Zirvesi)*
> "Peki İnüRota'yı sıradan bir liste uygulamasından gerçek bir kampüs ürününe dönüştüren ne?
> 1. Türkçe karakter toleranslı akıllı arama: *'askerlik kagit'* yazsanız bile doğru işleme götürür.
> 2. **Benim Fakültem**: 14 fakülteden kendi fakültenizi bir kez seçiyorsunuz; artık tüm ilgili adımlarda doğrudan kendi dekanlığınız ve konumunuz çıkıyor.
> 3. **Canlı Açık / Öğle Arası rozeti** ve tek tıkla arama.
> 4. **e-Devlet alternatifi + Arapça (RTL)**: Yabancı öğrencinin e-Devlet'i olmadığı için o adımlarda Pasaport / OBS / Uluslararası Ofis alternatifini gösteriyoruz.
> 5. **Hazır dilekçe şablonları** ve OBS / Akademik Takvim linkleri.
> 6. Ve son olarak **dinamik tema** — Ayarlar'daki tek bir aç-kapa düğmesiyle Sarı-Beyaz'dan **İnönü Laciverti**'ne geçebiliyorsunuz *(tam bu cümlede klavyede `T` tuşuna basıp sunumu laciverte çevir!)*. "

### Slayt 6 — Kullanıcı Yolculuğu *(30 sn)*
> "Özetle kartını kaybeden bir öğrenci 1 dakika içinde yol haritasını çıkarıyor: arıyor, belge ve ipucunu okuyor, adımları işaretliyor ve sıradaki birime yürüyüş rotasıyla gidiyor. Eğer sahada bir bilginin değiştiğini fark ederse tek tıkla fotoğraf ve konum ekleyerek bize bildirebiliyor."

### Slayt 7 — Ekran Mimarisi *(30 sn)*
> "Uygulama mimarisine geçersek: Expo Router ile **4 ana sekme** (Ana Sayfa, Konum, Bildirimler, Ayarlar), **6 detay ve yönetim ekranı** ve giriş kapısı olmak üzere toplam **11 ekran** geliştirdik. Yönetici paneli yalnızca veritabanında yetkili (`admins`) kullanıcılar için görünüyor; oradan işlem, adım ve bildirimler yönetilebiliyor."

### Slayt 8 — Teknik Mimari *(40 sn)*
> "Teknoloji yığınında React Native, Expo SDK 58 ve katı modda TypeScript kullandık — 42 dosyada **8.400 satırın üzerinde kod** var ve **tek bir `any` tipi kullanmadık**. Backend tarafında Supabase Auth, 6 tablolu PostgreSQL ve özel Storage bucket yer alıyor. Kişisel adım ilerlemesi, dil ve tema tercihi gizlilik ve çevrimdışı erişim için `AsyncStorage`'da tutuluyor."

### Slayt 9 — Veritabanı, Güvenlik & Mühendislik *(45 sn — ⭐ Hoca Bu Slaytı Çok Sever)*
> "Güvenlik tarafında tüm tablolarda toplam **24 Row Level Security (RLS) politikası** aktif. İstemcide asla gizli anahtar (`sb_secret_`) yok; görseller özel bucket'ta tutulup 1 saatlik imzalı URL ile gösteriliyor.
> Geliştirme sırasında gerçek cihazda çözdüğümüz bir detayı da paylaşmak isterim: Android'de standart `fetch(file://).arrayBuffer()` yöntemi Storage'a **0 bayt** yüklüyordu. Bunu `base64: true` ile alıp saf TypeScript `base64ToArrayBuffer` çözücüsüyle doğrulayarak ve `expo-image` kullanarak kalıcı olarak çözdük."

### Slayt 10 — Ders Kriterleri Kontrol Listesi *(25 sn)*
> "Dersimiz kapsamında istenen tüm zorunlu özellikleri — Supabase Auth, CRUD, en az 4 ekran, kamera, galeri, ön plan konum, güvenlik ve kod kalitesi standartlarını — eksiksiz karşılayıp `tsc --noEmit` ve Android Metro derlemesiyle doğruladık."

### Slayt 11 — Canlı Demo *(2 dakika)*
> "Şimdi dilerseniz uygulamayı gerçek telefonumdan canlı göstereyim..." *(Aşağıdaki 2 dakikalık demo akışını uygula!)*

### Slayt 12 — Vizyon & Kapanış *(30 sn)*
> "Son olarak ürünün geleceğinden bahsedeyim: İnüRota bugün İnönü Üniversitesi için çalışan bir öğrenci projesi. Kısa vadede Öğrenci İşleri ile onaylı kampüs rehberine dönüşebilir; orta vadede ise aynı veritabanı şemasına yalnızca bir `university_id` ekleyerek Türkiye'deki tüm üniversitelere uyarlanabilir bir **'ÜniRota'** platformuna ölçeklenebilir. Dinlediğiniz için çok teşekkür ederim, sorularınızı alabilirim."

---

## 2. 2 Dakikalık Canlı Telefon Demo Senaryosu

Sunumdan 5 dakika önce mutlaka şunları hazırla:
- Bilgisayarda `npx expo start --tunnel` açık olsun (okul Wi-Fi'ı yerel IP'yi engelleyebilir, `--tunnel` hayat kurtarır).
- Telefonda Expo Go'da uygulama giriş yapılmış halde açık dursun (demo sırasında internet/giriş bekleyerek vakit kaybetme; istersen Auth ekranını en sonda veya ekran görüntüsüyle göster).
- Ekranı projeksiyona yansıtabiliyorsan (scrcpy / Telefon Bağlantısı) harika olur; yoksa telefonda hocanın masasında yakından göster.

**Sıralı 5 Hareket:**
1. **Ana Sayfa (20 sn):** Arama kutusuna `kartim kayboldu` yaz → *Kayıp Öğrenci Kartı Yenileme*'ye tıkla.
2. **İşlem Detayı (25 sn):** Bir adımı işaretle (üstteki ilerleme çubuğu dolsun) → **e-Devlet alternatifi** veya *Askerlik (EK-C2)* işlemindeki **Hazır Dilekçe** + **👍/👎 oylamasını** göster.
3. **Konum Sekmesi (25 sn):** GPS mesafelerini, yeşil **Açık** / sarı **Öğle Arası** rozetini göster → **Fakülte Öğrenci İşleri (14 Fakülte)** butonuna basıp kendi fakülteni *"Benim Fakültem"* seç.
4. **Bildirimler Sekmesi — Kamera + Galeri + Konum + CRUD (30 sn):** *Yeni Bildirim* → **Galeriden Seç** (veya Kamera) + **Konumumu Al** → Kaydet → listede fotoğrafın ve koordinatın göründüğünü göster → *Sil* ile CRUD döngüsünü tamamla.
5. **Ayarlar — Final Şovu (20 sn):** Profil fotoğrafını göster → **Arapça**'ya bas (ekranın sağdan sola dönmesini göster), tekrar **Türkçe**'ye dön → **Arayüz Rengi** anahtarını açıp tüm uygulamanın anında **İnönü Laciverti**'ne dönmesini göster!

> **Yedek B Planı:** Okulda internet çok yavaşlarsa telefonun mobil verisini aç (bilgisayara hotspot ver + `npx expo start --tunnel`), veya demo öncesi 30 saniyelik bir ekran kaydı alıp yedekte tut.

---

## 3. Hocanın Sorabileceği 8 Teknik & Ürün Sorusu + Net Cevaplar

1. **Soru: "Row Level Security (RLS) tam olarak ne yapıyor? İstemciden biri başkasının bildirimini silebilir mi?"**
   - **Cevap:** "Hayır hocam, silemez. Tüm 6 tabloda RLS aktif ve toplam 24 politika var. Örneğin `reports` tablosunda `UPDATE` ve `DELETE` yalnızca `auth.uid() = user_id` eşleşirse izin veriyor. İşlem ve adım ekleme/düzenleme ise veritabanındaki `is_admin()` fonksiyonuyla yalnızca `admins` tablosundaki kullanıcılara açık. Yani istemci kodu değiştirilse bile PostgreSQL seviyesinde engelleniyor."

2. **Soru: "Supabase anahtarlarını uygulamada nasıl sakladın, güvenlik riski var mı?"**
   - **Cevap:** "İstemcide yalnızca `.env` üzerinden okunan `EXPO_PUBLIC_SUPABASE_URL` ve herkese açık tasarlanan `Publishable key` kullanılıyor. `service_role` veya `sb_secret_` kesinlikle istemci kodunda yok ve `.env` dosyası `.gitignore` içinde."

3. **Soru: "Kullanıcı kamera ya da konum iznini reddederse uygulama ne yapıyor?"**
   - **Cevap:** "İzinleri uygulama açılır açılmaz sormuyoruz; yalnızca kullanıcı ilgili butona bastığında bağlam içinde istiyoruz. Konum tarafında 5 durumlu bir yapı (`idle`, `loading`, `success`, `denied`, `error`) var. İzin reddedilirse uygulama çökmüyor; kullanıcıya açıklamayla birlikte *Tekrar İste* ve cihaz ayarlarına götüren *Ayarları Aç* seçeneği, kamerada ise ek olarak *Galeriden Seç* alternatifi sunuluyor."

4. **Soru: "Adım ilerlemesini neden veritabanında değil de `AsyncStorage`'da tuttun?"**
   - **Cevap:** "İki nedenle: Birincisi çevrimdışı hız ve anında tepki; ikincisi veri minimizasyonu — öğrencinin hangi resmi işi takip ettiği hassas bir kişisel veri olabilir, bunu sunucuda toplamak yerine yalnızca kendi telefonunda saklıyoruz."

5. **Soru: "Fotoğrafları Storage'a nasıl yüklüyorsun? Neden direkt dosya URI'sini veritabanına yazmadın?"**
   - **Cevap:** "Cihazdaki `file://` URI'si geçicidir ve başka cihazdan erişilemez. Bu yüzden görseli Base64 olarak okuyup `ArrayBuffer`'a dönüştürüyor, özel `report-photos` bucket'ına `user_id/` klasörü altına yüklüyoruz. Veritabanında yalnızca yolunu tutup ekranda 1 saatlik imzalı URL (Signed URL) ile gösteriyoruz."

6. **Soru: "Kampüsteki bir bilgi veya çalışma saati değişirse uygulama nasıl güncel kalacak?"**
   - **Cevap:** "İki katmanlı bir mekanizma kurduk: Her işlemde son güncelleme tarihi görünüyor ve öğrenciler *'Bu bilgi yanlış'* diyerek fotoğraflı + konumlu bildirim gönderebiliyor. Yönetici panelinden bu bildirim incelenip ilgili işlem veya adım uygulama güncellemesi gerekmeden anında veritabanından güncelleniyor."

7. **Soru: "Arapça desteğinde RTL (sağdan sola) düzeni nasıl sağladın?"**
   - **Cevap:** "Özel `I18nProvider` içinde seçili dile göre `isRTL`, `row` (`row` / `row-reverse`) ve `textAlign` (`left` / `right`) değerlerini tüm ekran ve bileşenlere dinamik olarak aktarıyoruz. Böylece kullanıcı dili Arapça seçtiğinde uygulamayı yeniden başlatmaya bile gerek kalmadan düzen anında sağdan sola dönüyor."

8. **Soru: "Bunu başka üniversiteler de kullanabilir mi? Ticarileştirme veya yaygınlaştırma modeli nasıl olur?"**
   - **Cevap:** "Mimarimiz tamamen veri odaklı. `units`, `procedures` ve `steps` tablolarına bir `university_id` sütunu eklenmesiyle kod tabanını değiştirmeden Türkiye'deki herhangi bir üniversiteye uyarlanabilir. Üniversitelerin Öğrenci İşleri veya Uluslararası Ofis birimlerine kurumsal yönetim paneli olarak sunulabilir."
