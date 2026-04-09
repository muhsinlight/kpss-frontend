import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { Alert } from 'react-native';
import { useAuth } from './AuthContext';
import { storage } from './StorageHelper';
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
  posts: Post[];
  createPost: (content: string, image?: string) => void;
  likePost: (postId: string) => void;
  commentOnPost: (postId: string, text: string) => void;
  editPost: (postId: string, newContent: string) => void;
  editComment: (postId: string, commentId: string, newText: string) => void;
  friends: Friend[];
  friendRequests: FriendRequest[];
  searchUsers: (query: string) => Friend[];
  sendFriendRequest: (userId: string) => void;
  acceptFriendRequest: (requestId: string) => void;
  rejectFriendRequest: (requestId: string) => void;
  conversations: ChatConversation[];
  activeChat: string | null;
  setActiveChat: (friendId: string | null) => void;
  sendChatMessage: (friendId: string, text: string, image?: string) => void;
  getConversation: (friendId: string) => ChatConversation | undefined;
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
  const [posts, setPosts] = useState<Post[]>(DEMO_POSTS);
  const [friends, setFriends] = useState<Friend[]>([
    DEMO_USERS[0], DEMO_USERS[1], DEMO_USERS[3],
  ]);
  const [friendRequests, setFriendRequests] = useState<FriendRequest[]>([
    { id: 'fr1', fromUserId: 'u5', fromUsername: 'AliYıldız', createdAt: new Date() },
    { id: 'fr2', fromUserId: 'u7', fromUsername: 'EmreKurt', createdAt: new Date(Date.now() - 86400000) },
  ]);
  const [conversations, setConversations] = useState<ChatConversation[]>([]);
  const [activeChat, setActiveChat] = useState<string | null>(null);
  const [aiRequestCount, setAiRequestCount] = useState(0);
  const [lastAiMessageTime, setLastAiMessageTime] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const maxFreeRequests = 10;
  const isAiLimited = aiRequestCount >= maxFreeRequests;
  useEffect(() => {
    const loadPersistedData = async () => {
      try {
        const [savedPosts, savedFriends, savedConvos, savedAiCount] = await Promise.all([
          storage.getData('social_posts'),
          storage.getData('social_friends'),
          storage.getData('social_conversations'),
          storage.getData(user ? `ai_count_${user.id}` : 'ai_count')
        ]);
        if (savedPosts) setPosts(savedPosts);
        if (savedFriends) {
          // Deduplicate just in case
          const uniqueFriends = savedFriends.filter((f: Friend, index: number, self: Friend[]) =>
            index === self.findIndex((t) => t.id === f.id)
          );
          setFriends(uniqueFriends);
        }
        if (savedConvos) setConversations(savedConvos);
        if (savedAiCount) setAiRequestCount(savedAiCount);
      } catch (error) {
        console.error('Failed to load social data', error);
      } finally {
        setIsLoading(false);
      }
    };
    loadPersistedData();
  }, [user]);
  useEffect(() => {
    if (isLoading) return;
    storage.saveData('social_posts', posts);
  }, [posts, isLoading]);
  useEffect(() => {
    if (isLoading) return;
    storage.saveData('social_friends', friends);
  }, [friends, isLoading]);
  useEffect(() => {
    if (isLoading) return;
    storage.saveData('social_conversations', conversations);
  }, [conversations, isLoading]);
  useEffect(() => {
    if (isLoading) return;
    storage.saveData(user ? `ai_count_${user.id}` : 'ai_count', aiRequestCount);
  }, [aiRequestCount, user, isLoading]);
  const createPost = useCallback((content: string, image?: string) => {
    const BAD_WORDS = ['küfür', 'aptal', 'salak', 'mal', 'gerizekalı', 'amk', 'lan'];
    let censoredContent = content;
    BAD_WORDS.forEach(word => {
        const regex = new RegExp(`\\b${word}\\b`, 'gi');
        censoredContent = censoredContent.replace(regex, '*'.repeat(word.length));
    });
    const newPost: Post = {
      id: `p${Date.now()}`,
      userId: user?.id || 'me',
      username: user?.username || 'Ben',
      content: censoredContent,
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
  const editPost = useCallback((postId: string, newContent: string) => {
    let censoredContent = newContent;
    const BAD_WORDS = ['küfür', 'aptal', 'salak', 'mal', 'gerizekalı', 'amk', 'lan'];
    BAD_WORDS.forEach(word => {
        const regex = new RegExp(`\\b${word}\\b`, 'gi');
        censoredContent = censoredContent.replace(regex, '*'.repeat(word.length));
    });
    setPosts(prev => prev.map(p => p.id === postId ? { ...p, content: censoredContent } : p));
  }, []);
  const editComment = useCallback((postId: string, commentId: string, newText: string) => {
    setPosts(prev => prev.map(p => {
      if (p.id === postId) {
        return {
          ...p,
          comments: p.comments.map(c => c.id === commentId ? { ...c, text: newText } : c)
        };
      }
      return p;
    }));
  }, []);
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
        setFriends(prev => {
          if (prev.some(f => f.id === newFriend.id)) return prev;
          return [...prev, newFriend];
        });
      }
      setFriendRequests(prev => prev.filter(r => r.id !== requestId));
    }
  }, [friendRequests]);
  const rejectFriendRequest = useCallback((requestId: string) => {
    setFriendRequests(prev => prev.filter(r => r.id !== requestId));
  }, []);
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
  const canSendAiMessage = useCallback(() => {
    if (isAiLimited) {
      setShowUpgradeModal(true);
      return false;
    }
    const now = Date.now();
    const waitTime = 5000;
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
        editPost,
        editComment,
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
