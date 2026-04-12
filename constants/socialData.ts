import { Friend, Post } from '../types/social.types';

export const DEMO_USERS: Friend[] = [
  { id: 'u1', username: 'AhmetYılmaz', isOnline: true },
  { id: 'u2', username: 'AyşeDemir', isOnline: true },
  { id: 'u3', username: 'MehmetKaya', isOnline: false, lastSeen: new Date(Date.now() - 3600000) },
  { id: 'u4', username: 'FatmaÖz', isOnline: true },
  { id: 'u5', username: 'AliYıldız', isOnline: false, lastSeen: new Date(Date.now() - 7200000) },
  { id: 'u6', username: 'ZeynepAk', isOnline: true },
  { id: 'u7', username: 'EmreKurt', isOnline: false, lastSeen: new Date(Date.now() - 1800000) },
  { id: 'u8', username: 'SedaCan', isOnline: true },
];

export const DEMO_POSTS: Post[] = [
  {
    id: 'p1',
    userId: 'u1',
    username: 'AhmetYılmaz',
    content: 'Bugün KPSS Matematik çalışmaya başladım 📚 Pomodoro tekniği gerçekten işe yarıyor. 3 saat çalışmada 45 soru çözdüm!',
    likes: 24,
    comments: [
      { id: 'c1', userId: 'u2', username: 'AyşeDemir', text: 'Harika! Ben de yarın başlıyorum 💪', createdAt: new Date(Date.now() - 1800000) },
    ],
    isLiked: false,
    createdAt: new Date(Date.now() - 3600000),
  },
  {
    id: 'p2',
    userId: 'u2',
    username: 'AyşeDemir',
    content: 'KPSS Genel Kültür notlarımı paylaşıyorum. Atatürk İlkeleri konusu özellikle önemli, detaylı çalışın arkadaşlar! 🇹🇷',
    likes: 56,
    comments: [
      { id: 'c2', userId: 'u3', username: 'MehmetKaya', text: 'Notlarını paylaşabilir misin?', createdAt: new Date(Date.now() - 5400000) },
      { id: 'c3', userId: 'u2', username: 'AyşeDemir', text: 'Tabii ki, DM den göndereceğim 😊', createdAt: new Date(Date.now() - 5000000) },
    ],
    isLiked: true,
    createdAt: new Date(Date.now() - 7200000),
  },
  {
    id: 'p3',
    userId: 'u4',
    username: 'FatmaÖz',
    content: 'Deneme sınavından 87 aldım! 🎉 Geçen haftaya göre 12 puan arttı. Çalışmak gerçekten karşılığını veriyor.',
    likes: 89,
    comments: [],
    isLiked: false,
    createdAt: new Date(Date.now() - 14400000),
  },
  {
    id: 'p4',
    userId: 'u6',
    username: 'ZeynepAk',
    content: 'Türkçe paragraf soruları benim kâbusum 😩 Biri yardım edebilir mi? Özellikle ana fikir bulma konusunda çok zorlanıyorum.',
    likes: 15,
    comments: [
      { id: 'c4', userId: 'u1', username: 'AhmetYılmaz', text: 'Son cümleye dikkat et genelde ana fikir orada gizli', createdAt: new Date(Date.now() - 10800000) },
    ],
    isLiked: false,
    createdAt: new Date(Date.now() - 18000000),
  },
  {
    id: 'p5',
    userId: 'u5',
    username: 'AliYıldız',
    content: 'Motivasyonumu kaybettim... 2 aydır çalışıyorum ama bir türlü ilerleme kaydedemiyorum. Tavsiye verebilecek var mı? 😔',
    likes: 42,
    comments: [
      { id: 'c5', userId: 'u4', username: 'FatmaÖz', text: 'Pes etme! Ben de aynı dönemden geçtim, düzenli çalışma programı yap 💪', createdAt: new Date(Date.now() - 21600000) },
      { id: 'c6', userId: 'u8', username: 'SedaCan', text: 'Pomodoro tekniğini dene, gerçekten fark yaratıyor', createdAt: new Date(Date.now() - 20000000) },
    ],
    isLiked: false,
    createdAt: new Date(Date.now() - 25200000),
  },
  {
    id: 'p6',
    userId: 'u8',
    username: 'SedaCan',
    content: 'KPSS çalışma grubu kuruyorum! Kim katılmak ister? Haftalık hedef koyup birbirimizi motive edelim 🤝',
    likes: 73,
    comments: [],
    isLiked: false,
    createdAt: new Date(Date.now() - 36000000),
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
