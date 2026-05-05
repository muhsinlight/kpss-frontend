# 📱 KPSS Focus Mobile - AI Powered Study Platform

KPSS Focus, adayların sınav hazırlık sürecini en üst düzey verimlilik, akıllı takip ve sosyal etkileşimle yönetmelerini sağlayan, **Expo** ve **React Native** teknolojileriyle geliştirilmiş yeni nesil bir mobil öğrenme platformudur.

---

## ✨ Öne Çıkan Gelişmiş Özellikler

### 📖 Merkezi Ders & Not Ekosistemi
- **Ders İçi Entegrasyon:** Her ders ve konu için özel ayrılmış not alanları.
- **Hibrit Not Alma:** Metin tabanlı notların yanı sıra, ders çalışırken anlık ses kaydı alabilme özelliği.
- **AI Sesli Özetler:** Ders notlarını tek tuşla profesyonel seslendirme (TTS) ile dinleyebilme.

### 🏫 Sosyal Çalışma Odaları (Real-Time Hub)
- **YouTube Senkronizasyonu:** Oda arkadaşlarınızla aynı ders videosunu saniyesi saniyesine aynı anda izleyerek interaktif ders çalışma deneyimi.
- **Canlı Sohbet & Motivasyon:** Çalışma esnasında diğer adaylarla anlık yardımlaşma ve soru-cevap.
- **Oda Yönetimi:** Kendi çalışma odanı oluştur, şifrele ve arkadaşlarını davet et.

### 🧩 Yapay Zeka Destekli Öğrenme
- **Adaptif Quiz (Adaptive Quiz):** Başarı oranınıza göre zorluk seviyesini otomatik ayarlayan akıllı testler.
- **Akıllı Pratik (Smart Practice):** Yapay zeka tarafından eksik olduğunuz konulardan seçilen özel soru setleri.
- **AI Çözüm Desteği:** Yapamadığınız her soru için anlık, adım adım yapay zeka çözümleri.

### 🛡️ Veli Kontrol Paneli (Parent Shield)
- **Şeffaf İlerleme:** Velilerin, öğrencinin çalışma sürelerini, çözdüğü soru sayılarını ve günlük aktiflik durumunu takip edebildiği özel panel.
- **Takip Kodu Sistemi:** Güvenli takip kodu ile profil eşleştirme.

### ⏱️ Verimlilik & Oyunlaştırma
- **Pomodoro Sayacı:** Özelleştirilebilir odaklanma süreleri ve detaylı odaklanma istatistikleri.
- **Görev Yönetimi (Tasks):** Günlük hedefler belirleme ve tamamlama takibi.
- **Global Leaderboard:** XP tabanlı sıralama ile diğer adaylar arasında tatlı rekabet.

---

## 🛠 Teknoloji Yığını ve Mimari

- **Framework:** [Expo](https://expo.dev/) (React Native) - Cross-platform (iOS & Android).
- **Navigation:** [Expo Router](https://docs.expo.dev/router/introduction/) - Dosya tabanlı, tip güvenli yönlendirme.
- **State & Data:** [TanStack Query (React Query) v5](https://tanstack.com/query/latest) - Efektif önbellekleme ve veri senkronizasyonu.
- **Real-Time:** [Socket.io-client](https://socket.io/) - Canlı oda ve video senkronizasyonu için.
- **Animations:** [React Native Reanimated](https://docs.swmansion.com/react-native-reanimated/) - Akıcı UI geçişleri ve etkileşimli bileşenler.
- **UI Design:** Glassmorphism temelli modern Dark Mode tasarımı.
- **Forms:** [React Hook Form](https://react-hook-form.com/) & [Yup](https://github.com/jquense/yup) validasyonu.

---

## 🚀 Başlangıç ve Kurulum

### 1. Ön Gereksinimler
- **Node.js** (LTS sürümü)
- **Expo Go** uygulaması (Mobil cihazınızda test etmek için)

### 2. Kurulum Adımları
```bash
# Bağımlılıkları yükleyin
npm install

# Uygulamayı başlatın
npx expo start
```

### 3. Ortam Değişkenleri (.env)
Kendi backend URL'nizi tanımlayın:
```env
EXPO_PUBLIC_API_URL=http://your-backend-api-url:3000
```

---

## 📈 Proje Vizyonu
KPSS Focus, sadece bir soru bankası değil; adayın tüm hazırlık sürecini verilerle optimize eden bir **Eğitim Koçu** olmayı hedefler. Geliştirilmeye devam eden Offline Mod ve AI Soru Tahminleme özellikleri yakında eklenecektir.

---
*Başarıya odaklan, KPSS Focus ile fark yarat!*
