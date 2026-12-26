# İnüRota — "Bunu Nereden Hallederim?"

**İnüRota**, İnönü Üniversitesi Merkez Kampüsü'ndeki resmi işler için öğrencilere adım adım yol tarifi veren; **Türkçe, İngilizce ve Arapça (RTL)** ve canlı **Sarı-Beyaz / İnönü Laciverti** tema destekli mobil uygulamadır.

> **Not:** Bu uygulama bir öğrenci projesidir, resmi üniversite uygulaması değildir.

---

## Ne Kullandık, Nasıl ve Neden Kullandık?

| Teknoloji / Paket | Nasıl Kullandık? | Neden Kullandık? |
|---|---|---|
| **React Native & Expo (SDK 58)** | Tüm ekran ve bileşenler tek projede geliştirildi, **Expo Go** ile gerçek telefonda test edildi. | Tek kod tabanıyla hem Android hem iOS çalıştırmak ve hızlı geliştirme yapmak için. |
| **TypeScript (`strict`)** | Tüm tablolar, bileşenler ve çeviri anahtarları tiplendirildi (`any` kullanılmadı). | Derleme aşamasında hataları erken yakalamak ve kodun bakımını kolaylaştırmak için. |
| **Expo Router (`src/app/`)** | 4 alt sekme (*Ana Sayfa, Konum, Bildirimler, Ayarlar*) ve detay/form/yönetici ekranları dosya tabanlı tanımlandı. | Çoklu ekran geçişlerini sade, düzenli ve tip güvenli yönetmek için. |
| **Supabase Auth & PostgreSQL (RLS)** | E-posta/parola ile kayıt-giriş (`getSession` + `onAuthStateChange`), 6 tabloda (`units`, `procedures`, `steps`, `reports`, `procedure_votes`, `admins`) tam CRUD. İstemcide yalnızca `.env` üzerinden `URL` ve `Publishable key` okunur. | Sunucusuz, güvenli kimlik doğrulama ve **Row Level Security (RLS)** ile her öğrencinin sadece kendi bildirim/oy verisine erişmesi için. |
| **Supabase Storage + `expo-image-picker` + `expo-image`** | Profil fotoğrafı ve bildirimlere kamera/galeriden görsel ekleme. Görseller Base64 → `ArrayBuffer` ile özel (`report-photos`) bucket'a yüklenir ve 1 saatlik imzalı URL ile gösterilir. | Geçici cihaz URI'si yerine dosyanın kendisini bulutta kalıcı ve yetkili şekilde saklamak; Android'de 0 bayt yükleme sorununu önlemek için. |
| **`expo-location` & `Linking`** | Yalnızca ön plan izniyle 5 durumlu (`idle/loading/success/denied/error`) konum alma; Haversine mesafe hesabıyla birimleri sıralama, haritada yürüyüş yol tarifi ve `tel:` ile tek tıkla arama. | En yakın birim/fakülteyi göstermek, bildirimlere konum eklemek ve izin reddedilse bile uygulamanın sorunsuz devam etmesini sağlamak için. |
| **`AsyncStorage`** | Adım tamamlama ilerlemesi, seçili dil (`tr/en/ar`) ve "Benim Fakültem" tercihi telefonda saklanır. | Kişisel kullanım tercihlerini gereksiz sunucu trafiği olmadan ve çevrimdışı da korunacak şekilde tutmak için. |
| **Özel Çoklu Dil (`I18nProvider`) & Arama (`search.ts`)** | Tek sözlükte TR/EN/AR metinler ve Arapça sağdan sola (RTL) düzen; Türkçe karakter normalizasyonu ve anahtar kelime puanlaması. | Uluslararası öğrencilerin rahat kullanması ve *"kartım kayboldu"*, *"askerlik için kağıt"* gibi serbest cümlelerin doğru işleme eşleşmesi için. |

---

## Öne Çıkan Özellikler

- **16 İnönü Üniversitesi İşlemi & 22 Birim:** 8 merkez kampüs birimi + 14 fakülte öğrenci işleri (gerçek kampüs koordinatları ve resmi telefon numaralarıyla).
- **Akıllı Adım Takibi:** Ana sayfada yarım kalan işlemler şeridi, öğle arası (`12:00-13:00`) kontrolü, örnek dilekçe şablonları (paylaş/kopyala), resmi bağlantılar (OBS, Akademik Takvim) ve 👍/👎 yararlılık oylaması.
- **Uluslararası Öğrenci Desteği:** 3 dil + e-Devlet gerektiren adımlarda pasaport/OBS/Uluslararası Ofis alternatif yönlendirmesi.
- **Benim Fakültem:** Tek sefer seçilen fakülte tüm ilgili işlem adımlarında doğrudan gösterilir.
- **Bildirim & Yönetici Paneli:** Öğrenciler fotoğraflı/konumlu yanlış bilgi bildirimi oluşturup düzenleyip silebilir; yöneticiler işlemleri, adımları ve bildirim durumlarını yönetebilir.

---

## Klasör Yapısı

- `src/app/` — Ekranlar ve navigasyon (`(tabs)/`, `procedure/[id].tsx`, `faculties.tsx`, `report-form.tsx`, `admin/`)
- `src/components/` — Yeniden kullanılabilir arayüz bileşenleri (kartlar, kamera/galeri, konum seçici, giriş ekranı)
- `src/constants/` — Renk paleti (`theme.ts`), kategoriler, İnönü fakülteleri ve dilekçe/link ekleri
- `src/i18n/` — Türkçe, İngilizce ve Arapça çeviriler ile RTL sağlayıcısı
- `src/lib/` — Supabase istemcisi, oturum, fotoğraf yükleme, mesafe/harita, arama, ilerleme ve oylama yardımcıları
- `supabase/` — Veritabanı şeması (`schema.sql`), başlangıç verisi (`seed.sql`) ve güncelleme betiği (`upgrade_inonu_v2.sql`)
- `sunum/` — 12 slaytlık etkileşimli sunum (`InuRota_Sunum.html`) ve konuşma/demo rehberi (`Sunum_Rehberi_ve_Konusma_Metni.md`)

---

## Sunum

Projenin hem ürün değerini hem de teknik mimarisini aktarmak için hazırlanan 12 slaytlık etkileşimli sunum ([`sunum/InuRota_Sunum.html`](sunum/InuRota_Sunum.html)); öğrencilerin kampüste kapı kapı dolaşma, öğle arası ve dil/e-Devlet bariyeri sorunlarından başlayarak İnüRota'nın 16 gerçek işlem, 22 doğrulanmış İnönü Üniversitesi birimi, çok dilli (TR/EN/AR) deneyim, anlık **Sarı-Beyaz / İnönü Laciverti** tema geçişi ve Supabase RLS tabanlı güvenli mimarisini sade bir akışla özetler. Tarayıcıda internetsiz açılabilen sunumda `T` tuşuyla canlı tema değiştirilebilir, `N` ile konuşmacı notları görüntülenebilir ve `Ctrl + P` ile 16:9 PDF alınabilir; 2 dakikalık canlı telefon demosu ile olası soru-cevaplar için [`sunum/Sunum_Rehberi_ve_Konusma_Metni.md`](sunum/Sunum_Rehberi_ve_Konusma_Metni.md) dosyası eşlik eder.

---

## Hızlı Kurulum ve Telefondan Çalıştırma

1. **Veritabanı:** Supabase **SQL Editor**'de sırasıyla `supabase/schema.sql` ve `supabase/seed.sql` dosyalarını çalıştırın *(mevcut bir kurulumu yükseltmek için yalnızca `supabase/upgrade_inonu_v2.sql` yeterlidir)*.
2. **Ortam Değişkeni:** `.env.example` dosyasını kopyalayıp `.env` yapın; Supabase **Project Settings → API Keys** bölümünden **Project URL** ve **Publishable key** değerlerini girin.
3. **Auth Ayarı:** **Authentication → Sign In / Providers → Email** içinde *Enable email provider* açık olsun.
4. **Başlatma:**
   ```powershell
   npm install
   npx expo start
   ```
   *(Okul/yurt Wi-Fi'ı cihazları engellerse `npx expo start --tunnel` kullanın.)*
5. **Telefondan Açma:** **Expo Go** ile terminaldeki QR kodu okutun. Yönetici panelini açmak için kayıt sonrası kendi `UID` kodunuzla SQL Editor'de şunu çalıştırın:
   ```sql
   insert into public.admins (user_id) values ('KULLANICI-UID');
   ```
