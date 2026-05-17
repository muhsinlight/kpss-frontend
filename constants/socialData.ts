import { Friend, Post } from '../types/social.types';

export const DEMO_USERS: Friend[] = [
  { id: 'u1', friendshipId: 'f1', username: 'AhmetKPSS', isOnline: true },
  { id: 'u2', friendshipId: 'f2', username: 'ZeynepHoca', isOnline: true },
  { id: 'u3', friendshipId: 'f3', username: 'MehmetTarih', isOnline: false },
  { id: 'u4', friendshipId: 'f4', username: 'EğitimBilimleri', isOnline: true },
  { id: 'u5', friendshipId: 'f5', username: 'KPSSCanavarı', isOnline: false },
];

export const DEMO_POSTS: Post[] = [
  {
    id: 'p1',
    author: { id: 'u1', username: 'AhmetKPSS' },
    content: 'Bugün KPSS Matematik çalışmaya başladım 📚 Pomodoro tekniği gerçekten işe yarıyor. 3 saat çalışmada 45 soru çözdüm! #kpss #matematik',
    likesCount: 24,
    isLiked: false,
    commentsCount: 1,
    comments: [
      { id: 'c1', author: { id: 'u2', username: 'ZeynepHoca' }, content: 'Harika! Ben de yarın başlıyorum 💪', createdAt: new Date(Date.now() - 1800000).toISOString() },
    ],
    type: 'TEXT',
    createdAt: new Date(Date.now() - 3600000).toISOString(),
  },
  {
    id: 'p2',
    author: { id: 'u2', username: 'ZeynepHoca' },
    content: 'KPSS Genel Kültür notlarımı paylaşıyorum. Atatürk İlkeleri konusu özellikle önemli, detaylı çalışın arkadaşlar! 🇹🇷 #tarih #kpss',
    likesCount: 56,
    isLiked: true,
    commentsCount: 2,
    comments: [
      { id: 'c2', author: { id: 'u3', username: 'MehmetTarih' }, content: 'Notlarını paylaşabilir misin?', createdAt: new Date(Date.now() - 5400000).toISOString() },
      { id: 'c3', author: { id: 'u2', username: 'ZeynepHoca' }, content: 'Tabii ki, DM den göndereceğim 😊', createdAt: new Date(Date.now() - 5000000).toISOString() },
    ],
    type: 'TEXT',
    createdAt: new Date(Date.now() - 7200000).toISOString(),
  },
  {
    id: 'p3',
    author: { id: 'u4', username: 'EğitimBilimleri' },
    content: 'Deneme sınavından 87 aldım! 🎉 Geçen haftaya göre 12 puan arttı. Çalışmak gerçekten karşılığını veriyor.',
    likesCount: 89,
    isLiked: false,
    commentsCount: 2,
    comments: [
      { id: 'c3_1', author: { id: 'u1', username: 'AhmetKPSS' }, content: 'Helal olsun! Darısı başımıza 🙏', createdAt: new Date(Date.now() - 14000000).toISOString() },
      { id: 'c3_2', author: { id: 'u5', username: 'KPSSCanavarı' }, content: 'Hangi denemeyi çözdün?', createdAt: new Date(Date.now() - 13000000).toISOString() },
    ],
    type: 'EXAM_RESULT',
    metadata: { correct: 87, wrong: 13, total: 100, time: '115 dk' },
    createdAt: new Date(Date.now() - 14400000).toISOString(),
  },
  {
    id: 'p4',
    author: { id: 'u5', username: 'KPSSCanavarı' },
    content: 'Türkçe paragraf soruları benim kâbusum 😩 Biri yardım edebilir mi? Özellikle ana fikir bulma konusunda çok zorlanıyorum. #kpss #türkçe',
    likesCount: 15,
    isLiked: false,
    commentsCount: 2,
    comments: [
      { id: 'c4', author: { id: 'u1', username: 'AhmetKPSS' }, content: 'Son cümleye dikkat et genelde ana fikir orada gizli', createdAt: new Date(Date.now() - 10800000).toISOString() },
      { id: 'c4_2', author: { id: 'u2', username: 'ZeynepHoca' }, content: 'Rüştü Hoca\'nın videolarını izle, teknikleri çok iyi.', createdAt: new Date(Date.now() - 10000000).toISOString() },
    ],
    type: 'TEXT',
    createdAt: new Date(Date.now() - 18000000).toISOString(),
  },
  {
    id: 'p5',
    author: { id: 'u2', username: 'ZeynepHoca' },
    content: 'Bugünkü coğrafya denemesi çok zordu, özellikle platolar sorusu... Sizce nasıldı? #coğrafya #kpss',
    likesCount: 42,
    isLiked: false,
    commentsCount: 2,
    comments: [
      { id: 'c5', author: { id: 'u4', username: 'EğitimBilimleri' }, content: 'Pes etme! Ben de aynı dönemden geçtim, düzenli çalışma programı yap 💪', createdAt: new Date(Date.now() - 21600000).toISOString() },
      { id: 'c6', author: { id: 'u1', username: 'AhmetKPSS' }, content: 'Platolar her sene çıkıyor, ezberlemek şart.', createdAt: new Date(Date.now() - 20000000).toISOString() },
    ],
    type: 'TEXT',
    createdAt: new Date(Date.now() - 25200000).toISOString(),
  },
  {
    id: 'p6',
    author: { id: 'u3', username: 'MehmetTarih' },
    content: 'KPSS çalışma grubu kuruyorum! Kim katılmak ister? Haftalık hedef koyup birbirimizi motive edelim 🤝 #kpss #çalışmagrubu',
    likesCount: 73,
    isLiked: false,
    commentsCount: 3,
    comments: [
      { id: 'c6_1', author: { id: 'u2', username: 'ZeynepHoca' }, content: 'Beni de ekleyin, rehberlik ederim 😊', createdAt: new Date(Date.now() - 35000000).toISOString() },
      { id: 'c6_2', author: { id: 'u1', username: 'AhmetKPSS' }, content: 'Ben varım! DM geliyorum.', createdAt: new Date(Date.now() - 34000000).toISOString() },
      { id: 'c6_3', author: { id: 'u5', username: 'KPSSCanavarı' }, content: '+1', createdAt: new Date(Date.now() - 33000000).toISOString() },
    ],
    type: 'TEXT',
    createdAt: new Date(Date.now() - 36000000).toISOString(),
  },
  {
    id: 'p7',
    author: { id: 'u2', username: 'ZeynepHoca' },
    content: 'Güncel Bilgiler notu: 2024 yılı UNESCO Dünya Kitap Başkenti Strazburg seçildi. Not almayı unutmayın! 📖 #güncelbilgiler #kpss2026',
    likesCount: 112,
    isLiked: false,
    commentsCount: 2,
    comments: [
      { id: 'c7', author: { id: 'u1', username: 'AhmetKPSS' }, content: 'Çok teşekkürler hocam, harika bilgi!', createdAt: new Date(Date.now() - 1000000).toISOString() },
      { id: 'c7_2', author: { id: 'u3', username: 'MehmetTarih' }, content: 'Hemen not aldım, sağ olun.', createdAt: new Date(Date.now() - 900000).toISOString() },
    ],
    type: 'TEXT',
    createdAt: new Date(Date.now() - 1200000).toISOString(),
  },
  {
    id: 'p8',
    author: { id: 'u4', username: 'EğitimBilimleri' },
    content: 'Gelişim Psikolojisi - Piaget evreleri tablosu hazırladım. İsteyenler için paylaşıyorum. Başarılar! 🧠',
    likesCount: 45,
    isLiked: false,
    commentsCount: 2,
    comments: [
      { id: 'c8_1', author: { id: 'u2', username: 'ZeynepHoca' }, content: 'Emeğine sağlık, çok net olmuş.', createdAt: new Date(Date.now() - 4000000).toISOString() },
      { id: 'c8_2', author: { id: 'u5', username: 'KPSSCanavarı' }, content: 'Bana atar mısın lütfen?', createdAt: new Date(Date.now() - 3000000).toISOString() },
    ],
    type: 'TEXT',
    createdAt: new Date(Date.now() - 5000000).toISOString(),
  },
  {
    id: 'p9',
    author: { id: 'u1', username: 'AhmetKPSS' },
    content: 'Bugün tam 8 saat çalıştım! 🚀 Yoruldum ama değdi. Hedef 90+ puan! Sizde durumlar nasıl?',
    likesCount: 67,
    isLiked: false,
    commentsCount: 3,
    comments: [
      { id: 'c9_1', author: { id: 'u4', username: 'EğitimBilimleri' }, content: 'Maşallah! Ben 4 saatte kaldım bugün 😴', createdAt: new Date(Date.now() - 7000000).toISOString() },
      { id: 'c9_2', author: { id: 'u2', username: 'ZeynepHoca' }, content: 'Dinlenmeyi ihmal etme Ahmet, verim düşmesin.', createdAt: new Date(Date.now() - 6000000).toISOString() },
      { id: 'c9_3', author: { id: 'u3', username: 'MehmetTarih' }, content: 'Süpersin kardeşim, böyle devam!', createdAt: new Date(Date.now() - 5000000).toISOString() },
    ],
    type: 'TEXT',
    createdAt: new Date(Date.now() - 8000000).toISOString(),
  },
];

export const AUTO_REPLIES = [
  'Harika bir fikir! 🎉',
  'Katılıyorum sana 💯',
  'Bunu daha sonra konuşalım mı?',
  'Süper, teşekkürler! 😊',
  'Aynen öyle düşünüyorum 👍',
  'Hmm, ilginç bir bakış açısı...',
  'KPSS çalışmalarım iyi gidiyor, senden ne haber?',
  'Bu konuda sana yardımcı olabilirim!',
];


export const BAD_WORDS = ['küfür', 'aptal', 'salak', 'mal', 'gerizekalı', 'amk', 'lan'];
