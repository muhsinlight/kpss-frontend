# KPSS Focus: Yapay Zeka Destekli Sınav Hazırlık Platformu

KPSS Focus, adayların sınav sürecini daha verimli, planlı ve sosyal bir şekilde yönetmelerini sağlayan, **Expo** ve **React Native** ile geliştirilmiş yeni nesil bir mobil platformdur.

## Öne Çıkan Özellikler

### Hızlandırılmış Deneme Sınavları
- **Dinamik Soru Havuzu:** Her girişte yenilenen ve karıştırılan (shuffled) soru setleri.
- **Anlık Analiz:** Doğru/Yanlış sayıları ve başarı oranı hesaplama.
- **Paylaşım:** Sınav sonuçlarını sosyal akışta paylaşarak arkadaşlarınla rekabet et.

### Yapay Zeka Destekli Ders Notları
- **Gemini AI Entegrasyonu:** Müfredata uygun, güncel ve özetlenmiş ders notları.
- **Sesli Dinleme:** Notları sesli okuma (TTS) desteği ile yolda veya dinlenirken öğrenme.
- **Doğrulanmış İçerik:** AI tarafından taranmış ve doğrulanmış bilgi akışı.

### Pomodoro Çalışma Sayacı
- **Odak Modu:** Dikkat dağıtıcı unsurları engelleyen çalışma periyotları.
- **Esnek Özelleştirme:** Çalışma ve mola sürelerini kendine göre ayarla.
- **İstatistik:** Günlük toplam çalışma süreni takip et.

### Sosyal Çalışma Alanı
- **Akış Sistemi:** Diğer adaylarla soru paylaş, yorum yap ve yardımlaş.
- **Arkadaşlık:** Ders çalışma arkadaşları edin ve özel mesajlaş (Chat).
- **Censorship & Güvenlik:** İlan edilen kurallara uygun güvenli bir sosyal ortam.

### Oyunlaştırma (Gamification)
- **Hedef Takibi:** Haftalık ve günlük görevlerinle ilerlemeni izle.
- **Liderlik Tablosu:** En çok çalışan ve başarılı olan adaylar arasında yer al.

## Teknoloji Yığını

- **Framework:** Expo (React Native)
- **State Management:** React Context API
- **UI:** Custom Glassmorphism & Modern Dark Theme
- **Backend Entegrasyonu:** REST API & Gemini AI
- **Depolama:** AsyncStorage (StorageHelper)

## Başlangıç

### 1. Gereksinimler
- Node.js (LTS sürümü önerilir)
- Expo Go (Mobil cihazda test için)

### 2. Kurulum
```bash
# Bağımlılıkları yükle
npm install

# Uygulamayı başlat
npx expo start
```

### 3. Ortam Değişkenleri
`.env` dosyanızı oluşturun ve API URL'nizi ekleyin:
```env
EXPO_PUBLIC_API_URL=https://api.kpsspod.com
```

## Gelecek Planları (Roadmap)
- [ ] **Offline Mod:** Ders notlarına internet olmadan erişim.
- [ ] **Video Galeri:** Seçilmiş YouTube ders videolarına hızlı erişim.
- [ ] **Native TTS:** Mobil cihazlar için yerel sesli okuma desteği.
- [ ] **Hata Defteri:** Yanlış yapılan soruların otomatik kaydedildiği özel bir bölüm.

---
*KPSS Focus ile başarıya odaklan!*
