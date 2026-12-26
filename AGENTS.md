# İnüRota — Proje Geliştirme Rehberi (AGENTS.md)

Bu proje bir **Expo / React Native** mobil uygulamasıdır. Geliştirme yaparken mobil öncelikli tasarım desenlerini, performansı ve Android/iOS uyumluluğunu ön planda tutun.

## Expo Sürüm Değişiklikleri — Güncel Dokümantasyonu Kontrol Edin

Expo her yeni SDK sürümünde önemli değişiklikler yapar; eski sürümlerdeki API'ler taşınmış, yeniden adlandırılmış veya kaldırılmış olabilir. Expo, EAS veya React Native API'lerine dokunan kod yazmadan önce:

1. `package.json` dosyasındaki `expo` paketinin ana sürümünü kontrol edin (bu projede SDK 58).
2. İlgili sürümün dokümantasyonuna bakın: `https://docs.expo.dev/versions/v<sürüm>.0.0/`
3. Diğer konular için Expo dokümantasyon dizinini kullanın: `https://docs.expo.dev/llms.txt`

## Temel Komutlar

Projede Bun (`bun.lock`) kullanılıyorsa `npx` yerine `bunx` kullanın.

```bash
npx expo install <paket>    # npm/yarn/pnpm add yerine HER ZAMAN bunu kullanın (SDK uyumlu sürüm kurar)
npx expo start              # Geliştirme sunucusunu başlatır (telefondan Expo Go ile açmak için)
npx expo start --tunnel     # Okul/yurt Wi-Fi ağı cihazları engelliyorsa tünel ile başlatır
npx expo lint               # Kod kalitesi (lint) kontrolü
npx tsc --noEmit            # TypeScript tip kontrolü
npx expo-doctor             # Bağımlılık ve yapılandırma sorunlarını denetler
npx expo install --fix      # Uyumsuz paket sürümlerini düzeltir
```

Herhangi bir değişikliği tamamlamadan önce `npx tsc --noEmit` ve lint kontrollerini çalıştırın.

## Navigasyon ve Yönlendirme (Expo Router)

- Tüm ekran geçişleri **Expo Router** ile yönetilir.
- Ekran dosyaları `src/app/` klasöründe bulunur; `_layout.tsx` dosyaları navigasyon yapısını (Stack / Tabs) tanımlar.
- Ekran olmayan kodları (bileşenler, sabitler, dil dosyaları, yardımcı işlevler, tipler) `src/app/` dışında (`src/components/`, `src/lib/`, `src/i18n/`, `src/constants/`, `src/types/`) tutun.
- Yönlendirme için `expo-router` paketinden `Link`, `useRouter`, `useLocalSearchParams`, `Stack` kullanın; alt sekmeler (Tabs) için SDK 58 uyumlu `expo-router/js-tabs` içe aktarımını kullanın.
- Dokümantasyon: `https://docs.expo.dev/router/introduction.md`

## EAS ile Derleme ve Yayınlama

Yerel Xcode veya Android Studio kurmadan bulutta derleme, imzalama ve mağaza gönderimi için EAS (`eas build`, `eas submit`, `eas update`) kullanılabilir. Komutları `npx eas-cli@latest <komut>` şeklinde çalıştırın.
Dokümantasyon: `https://docs.expo.dev/eas/index.md`

## Proje Kuralları

- `ios/` ve `android/` klasörleri yoksa elle oluşturmayın; yerel (native) yapılandırmaları `app.json` ve config plugin'leri üzerinden yapın.
- Expo Go yalnızca dahili gelen native modülleri içerir. Ek native kod gerektiren bir paket eklendiğinde geliştirme derlemesi (development build) gerekir: yerelde `npx expo run:ios|android` veya bulutta `eas build --profile development`.
- Üçüncü parti paketler yerine öncelikle önerilen Expo modüllerini tercih edin (`https://docs.expo.dev/versions/latest/index.md`).
- **Tip Güvenliği:** Hiçbir dosyada `any` tipi kullanmayın.
- **Tema ve Dil:** Uygulama sarı-beyaz (`#FFC107` / `#FFFFFF`) temaya ve Türkçe (`tr`), İngilizce (`en`), Arapça (`ar` - sağdan sola / RTL destekli) dil desteğine sahiptir; yeni arayüz metinlerini üç dile de (`src/i18n/translations.ts`) ekleyin.
- **Supabase ve Güvenlik:** İstemci tarafında yalnızca `EXPO_PUBLIC_SUPABASE_URL` ve `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` kullanın; `secret` anahtarı veya veritabanı parolasını asla koda ya da `.env` dosyasına koymayın. Tüm tablolarda Row Level Security (RLS) açık kalmalıdır.
- **Donanım İzinleri:** Kamera, galeri ve konum izinleri uygulama açılışında değil, kullanıcı ilgili butona bastığında istenir; reddedilme ve iptal durumları kullanıcıya anlaşılır şekilde gösterilir.
