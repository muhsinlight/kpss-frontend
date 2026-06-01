# 📱 KPSS Mobile — AI Destekli Sınav Hazırlık Platformu

KPSS Focus, adayların sınav hazırlık sürecini verimlilik, akıllı takip ve sosyal etkileşimle yönetmelerini sağlayan, **Expo** ve **React Native** teknolojileriyle geliştirilmiş modern bir mobil öğrenme platformudur.

---

## ✨ Özellikler

### 📖 Ders & Not Ekosistemi

- Her ders ve konu için özel not alanları
- Metin tabanlı notların yanı sıra anlık ses kaydı desteği
- Ders notlarını TTS (Text-to-Speech) ile sesli dinleyebilme

### 🏫 Sosyal Çalışma Odaları (Real-Time)

- YouTube video senkronizasyonu ile birlikte ders izleme
- Canlı sohbet ve anlık yardımlaşma
- Şifreli oda oluşturma ve arkadaş davet sistemi

### 🧩 Yapay Zeka Destekli Öğrenme

- **Adaptif Quiz:** Başarı oranına göre zorluk seviyesini otomatik ayarlayan testler
- **Akıllı Pratik:** Eksik konulardan yapay zeka tarafından seçilen soru setleri
- **AI Çözüm Desteği:** Her soru için adım adım yapay zeka çözümleri

### 🛡️ Veli Kontrol Paneli (Parent Shield)

- Çalışma süreleri, çözülen soru sayısı ve günlük aktiflik takibi
- Güvenli takip kodu ile profil eşleştirme

### ⏱️ Verimlilik & Oyunlaştırma

- Özelleştirilebilir Pomodoro sayacı ve odaklanma istatistikleri
- Günlük görev yönetimi ve hedef takibi
- XP tabanlı Global Leaderboard

### 💎 Premium

- Gelişmiş özellikler için premium abonelik ekranı

---

## 🛠 Teknoloji Yığını

| Katman       | Teknoloji                                                                                     |
| ------------ | --------------------------------------------------------------------------------------------- |
| Framework    | [Expo](https://expo.dev/) ~54 (React Native 0.81)                                             |
| Navigation   | [Expo Router](https://docs.expo.dev/router/introduction/) ~6 — dosya tabanlı, tip güvenli     |
| State & Data | [TanStack Query v5](https://tanstack.com/query/latest)                                        |
| Real-Time    | [Socket.io-client](https://socket.io/) v4                                                     |
| Animasyonlar | [React Native Reanimated](https://docs.swmansion.com/react-native-reanimated/) ~4             |
| Formlar      | [React Hook Form](https://react-hook-form.com/) v7 + [Yup](https://github.com/jquense/yup) v1 |
| Depolama     | [Expo Secure Store](https://docs.expo.dev/versions/latest/sdk/securestore/) + AsyncStorage    |
| Medya        | expo-audio, expo-video, expo-image, expo-image-picker                                         |
| UI           | Glassmorphism temelli Dark Mode tasarımı                                                      |
| Dil          | TypeScript ~5.9                                                                               |

---

## 📁 Proje Yapısı

```
kpss-frontend/
├── app/
│   ├── (auth)/          # Giriş ve kayıt ekranları
│   │   ├── login.tsx
│   │   └── register.tsx
│   ├── (tabs)/          # Ana sekme navigasyonu
│   │   ├── index.tsx    # Ana sayfa
│   │   ├── explore.tsx  # Keşfet
│   │   ├── social.tsx   # Sosyal
│   │   ├── stats.tsx    # İstatistikler
│   │   └── profile.tsx  # Profil
│   ├── features/        # Özellik ekranları
│   │   ├── adaptive-quiz.tsx
│   │   ├── smart-practice.tsx
│   │   ├── lessons.tsx / topics.tsx
│   │   ├── note.tsx / my-notes.tsx / lesson-user-notes.tsx
│   │   ├── study-room-detail.tsx / create-room.tsx
│   │   ├── pomodoro.tsx
│   │   ├── tasks.tsx
│   │   ├── leaderboard.tsx
│   │   ├── parent-shield.tsx
│   │   ├── statistics.tsx
│   │   └── trial.tsx
│   └── premium/         # Premium abonelik
├── components/          # Yeniden kullanılabilir bileşenler
│   ├── ui/
│   ├── home/ explore/ social/ profile/ trial/
├── context/             # React Context (global state)
├── hooks/               # Custom hook'lar
├── utils/               # Yardımcı fonksiyonlar
├── constants/           # Sabitler ve tema
├── styles/              # Global stiller
├── types/               # TypeScript tip tanımları
└── assets/              # Görseller, fontlar
```

---

## 🚀 Kurulum

### Ön Gereksinimler

- **Node.js** LTS
- **pnpm** (proje pnpm kullanmaktadır)
- **Expo Go** uygulaması (fiziksel cihazda test için)

### Adımlar

```bash
# 1. Bağımlılıkları yükleyin
pnpm install

# 2. Ortam değişkenlerini ayarlayın
# .env dosyasını oluşturun:
EXPO_PUBLIC_API_URL=http://<backend-ip>:8000/api

# 3. Uygulamayı başlatın
pnpm start

# Platform bazlı çalıştırma
pnpm android   # Android
pnpm ios       # iOS
pnpm web       # Web
```

### Ortam Değişkenleri

| Değişken              | Açıklama                  |
| --------------------- | ------------------------- |
| `EXPO_PUBLIC_API_URL` | Backend API'nin tam URL'i |

---

## 📜 Kullanılabilir Scriptler

| Script         | Açıklama                              |
| -------------- | ------------------------------------- |
| `pnpm start`   | Expo geliştirme sunucusunu başlatır   |
| `pnpm android` | Android emülatörde/cihazda çalıştırır |
| `pnpm ios`     | iOS simülatörde/cihazda çalıştırır    |
| `pnpm web`     | Web tarayıcısında çalıştırır          |
| `pnpm lint`    | ESLint ile kod kalitesi kontrolü      |

---

## 📈 Vizyon

KPSS Focus, sadece bir soru bankası değil; adayın tüm hazırlık sürecini verilerle optimize eden bir **Eğitim Koçu** olmayı hedefler. Offline Mod ve AI Soru Tahminleme özellikleri geliştirme aşamasındadır.

---

_Başarıya odaklan, KPSS Focus ile fark yarat._
