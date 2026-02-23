import React, { createContext, useCallback, useContext, useState } from 'react';
import { Alert } from 'react-native';
import { useAuth } from './AuthContext';

// Types
export interface Post {
  id: string;
  userId: string;
  username: string;
  avatar?: string;
  content: string;
  image?: string;
  likes: number;
  comments: Comment[];
  isLiked: boolean;
  createdAt: Date;
}

export interface Comment {
  id: string;
  userId: string;
  username: string;
  text: string;
  createdAt: Date;
}

export interface Friend {
  id: string;
  username: string;
  avatar?: string;
  isOnline: boolean;
  lastSeen?: Date;
}

export interface FriendRequest {
  id: string;
  fromUserId: string;
  fromUsername: string;
  avatar?: string;
  createdAt: Date;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  text: string;
  image?: string;
  emoji?: string;
  createdAt: Date;
  isRead: boolean;
}

export interface ChatConversation {
  friendId: string;
  friendName: string;
  friendAvatar?: string;
  messages: ChatMessage[];
  lastMessage?: string;
  unreadCount: number;
}

interface SocialContextType {
  // Feed
  posts: Post[];
  createPost: (content: string, image?: string) => void;
  likePost: (postId: string) => void;
  commentOnPost: (postId: string, text: string) => void;

  // Friends
  friends: Friend[];
  friendRequests: FriendRequest[];
  searchUsers: (query: string) => Friend[];
  sendFriendRequest: (userId: string) => void;
  acceptFriendRequest: (requestId: string) => void;
  rejectFriendRequest: (requestId: string) => void;

  // Chat
  conversations: ChatConversation[];
  activeChat: string | null;
  setActiveChat: (friendId: string | null) => void;
  sendChatMessage: (friendId: string, text: string, image?: string) => void;
  getConversation: (friendId: string) => ChatConversation | undefined;

  // AI Rate Limiting
  aiRequestCount: number;
  maxFreeRequests: number;
  isAiLimited: boolean;
  lastAiMessageTime: number;
  canSendAiMessage: () => boolean;
  incrementAiRequest: () => boolean;
  showUpgradeModal: boolean;
  setShowUpgradeModal: (show: boolean) => void;
}

const SocialContext = createContext<SocialContextType | null>(null);

export function useSocial() {
  const context = useContext(SocialContext);
  if (!context) {
    throw new Error('useSocial must be used within a SocialProvider');
  }
  return context;
}

// Demo data
const DEMO_USERS: Friend[] = [
  { id: 'u1', username: 'AhmetYılmaz', isOnline: true },
  { id: 'u2', username: 'AyşeDemir', isOnline: true },
  { id: 'u3', username: 'MehmetKaya', isOnline: false, lastSeen: new Date(Date.now() - 3600000) },
  { id: 'u4', username: 'FatmaÖz', isOnline: true },
  { id: 'u5', username: 'AliYıldız', isOnline: false, lastSeen: new Date(Date.now() - 7200000) },
  { id: 'u6', username: 'ZeynepAk', isOnline: true },
  { id: 'u7', username: 'EmreKurt', isOnline: false, lastSeen: new Date(Date.now() - 1800000) },
  { id: 'u8', username: 'SedaCan', isOnline: true },
];

const DEMO_POSTS: Post[] = [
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

export function SocialProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();

  // Feed State
  const [posts, setPosts] = useState<Post[]>(DEMO_POSTS);

  // Friends State
  const [friends, setFriends] = useState<Friend[]>([
    DEMO_USERS[0], DEMO_USERS[1], DEMO_USERS[3],
  ]);
  const [friendRequests, setFriendRequests] = useState<FriendRequest[]>([
    { id: 'fr1', fromUserId: 'u5', fromUsername: 'AliYıldız', createdAt: new Date() },
    { id: 'fr2', fromUserId: 'u7', fromUsername: 'EmreKurt', createdAt: new Date(Date.now() - 86400000) },
  ]);

  // Chat State
  const [conversations, setConversations] = useState<ChatConversation[]>([
    {
      friendId: 'u1',
      friendName: 'AhmetYılmaz',
      messages: [
        { id: 'm1', senderId: 'u1', text: 'Selam! Bugün çalışıyor musun?', createdAt: new Date(Date.now() - 3600000), isRead: true },
        { id: 'm2', senderId: 'me', text: 'Evet, Matematik çalışıyorum 📚', createdAt: new Date(Date.now() - 3000000), isRead: true },
        { id: 'm3', senderId: 'u1', text: 'Harika! Geometri konusunda yardım lazım, müsait misin?', createdAt: new Date(Date.now() - 2400000), isRead: true },
      ],
      lastMessage: 'Harika! Geometri konusunda yardım lazım, müsait misin?',
      unreadCount: 0,
    },
    {
      friendId: 'u2',
      friendName: 'AyşeDemir',
      messages: [
        { id: 'm4', senderId: 'u2', text: 'Notları gönderdim, kontrol eder misin?', createdAt: new Date(Date.now() - 7200000), isRead: false },
      ],
      lastMessage: 'Notları gönderdim, kontrol eder misin?',
      unreadCount: 1,
    },
  ]);
  const [activeChat, setActiveChat] = useState<string | null>(null);

  // AI Rate Limiting State
  const [aiRequestCount, setAiRequestCount] = useState(0);
  const [lastAiMessageTime, setLastAiMessageTime] = useState(0);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const maxFreeRequests = 10;
  const isAiLimited = aiRequestCount >= maxFreeRequests;

  // Feed Actions
  const createPost = useCallback((content: string, image?: string) => {
    const newPost: Post = {
      id: `p${Date.now()}`,
      userId: user?.id || 'me',
      username: user?.username || 'Ben',
      content,
      image,
      likes: 0,
      comments: [],
      isLiked: false,
      createdAt: new Date(),
    };
    setPosts(prev => [newPost, ...prev]);
  }, [user]);

  const likePost = useCallback((postId: string) => {
    setPosts(prev => prev.map(p => {
      if (p.id === postId) {
        return {
          ...p,
          isLiked: !p.isLiked,
          likes: p.isLiked ? p.likes - 1 : p.likes + 1,
        };
      }
      return p;
    }));
  }, []);

  const commentOnPost = useCallback((postId: string, text: string) => {
    const newComment: Comment = {
      id: `c${Date.now()}`,
      userId: user?.id || 'me',
      username: user?.username || 'Ben',
      text,
      createdAt: new Date(),
    };
    setPosts(prev => prev.map(p => {
      if (p.id === postId) {
        return { ...p, comments: [...p.comments, newComment] };
      }
      return p;
    }));
  }, [user]);

  // Friends Actions
  const searchUsers = useCallback((query: string) => {
    if (!query.trim()) return [];
    const lowerQuery = query.toLowerCase();
    return DEMO_USERS.filter(u =>
      u.username.toLowerCase().includes(lowerQuery) &&
      !friends.find(f => f.id === u.id)
    );
  }, [friends]);

  const sendFriendRequest = useCallback((userId: string) => {
    Alert.alert('Başarılı', 'Arkadaşlık isteği gönderildi! ✅');
  }, []);

  const acceptFriendRequest = useCallback((requestId: string) => {
    const request = friendRequests.find(r => r.id === requestId);
    if (request) {
      const newFriend = DEMO_USERS.find(u => u.id === request.fromUserId);
      if (newFriend) {
        setFriends(prev => [...prev, newFriend]);
      }
      setFriendRequests(prev => prev.filter(r => r.id !== requestId));
    }
  }, [friendRequests]);

  const rejectFriendRequest = useCallback((requestId: string) => {
    setFriendRequests(prev => prev.filter(r => r.id !== requestId));
  }, []);

  // Chat Actions
  const sendChatMessage = useCallback((friendId: string, text: string, image?: string) => {
    const newMessage: ChatMessage = {
      id: `m${Date.now()}`,
      senderId: 'me',
      text,
      image,
      createdAt: new Date(),
      isRead: true,
    };

    setConversations(prev => {
      const existing = prev.find(c => c.friendId === friendId);
      if (existing) {
        return prev.map(c =>
          c.friendId === friendId
            ? { ...c, messages: [...c.messages, newMessage], lastMessage: text }
            : c
        );
      }
      const friend = friends.find(f => f.id === friendId);
      return [...prev, {
        friendId,
        friendName: friend?.username || 'Kullanıcı',
        messages: [newMessage],
        lastMessage: text,
        unreadCount: 0,
      }];
    });

    // Simulate reply after 2 seconds
    setTimeout(() => {
      const replies = [
        'Harika bir fikir! 🎉',
        'Katılıyorum sana 💯',
        'Bunu daha sonra konuşalım mı?',
        'Süper, teşekkürler! 😊',
        'Aynen öyle düşünüyorum 👍',
        'Hmm, ilginç bir bakış açısı...',
        'KPSS çalışmalarım iyi gidiyor, senden ne haber?',
        'Bu konuda sana yardımcı olabilirim!',
      ];
      const reply: ChatMessage = {
        id: `m${Date.now() + 1}`,
        senderId: friendId,
        text: replies[Math.floor(Math.random() * replies.length)],
        createdAt: new Date(),
        isRead: false,
      };
      setConversations(prev => prev.map(c =>
        c.friendId === friendId
          ? { ...c, messages: [...c.messages, reply], lastMessage: reply.text, unreadCount: c.unreadCount + 1 }
          : c
      ));
    }, 2000);
  }, [friends]);

  const getConversation = useCallback((friendId: string) => {
    return conversations.find(c => c.friendId === friendId);
  }, [conversations]);

  // AI Rate Limiting Actions
  const canSendAiMessage = useCallback(() => {
    if (isAiLimited) {
      setShowUpgradeModal(true);
      return false;
    }
    
    const now = Date.now();
    const waitTime = 5000; // 5 seconds
    const timePassed = now - lastAiMessageTime;
    
    if (timePassed < waitTime) {
      const remainingSeconds = Math.ceil((waitTime - timePassed) / 1000);
      Alert.alert('Bekleyin', `Lütfen ${remainingSeconds} saniye bekledikten sonra tekrar deneyin.`);
      return false;
    }
    return true;
  }, [isAiLimited, lastAiMessageTime]);

  const incrementAiRequest = useCallback(() => {
    if (aiRequestCount >= maxFreeRequests) {
      setShowUpgradeModal(true);
      return false;
    }
    setAiRequestCount(prev => prev + 1);
    setLastAiMessageTime(Date.now());
    return true;
  }, [aiRequestCount, maxFreeRequests]);

  return (
    <SocialContext.Provider
      value={{
        posts,
        createPost,
        likePost,
        commentOnPost,
        friends,
        friendRequests,
        searchUsers,
        sendFriendRequest,
        acceptFriendRequest,
        rejectFriendRequest,
        conversations,
        activeChat,
        setActiveChat,
        sendChatMessage,
        getConversation,
        aiRequestCount,
        maxFreeRequests,
        isAiLimited,
        lastAiMessageTime,
        canSendAiMessage,
        incrementAiRequest,
        showUpgradeModal,
        setShowUpgradeModal,
      }}
    >
      {children}
    </SocialContext.Provider>
  );
}
