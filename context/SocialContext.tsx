import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { Alert } from 'react-native';
import { useAuth } from './AuthContext';
import { storage } from './StorageHelper';
import {
  ChatConversation,
  ChatMessage,
  Comment,
  Friend,
  FriendRequest,
  Post,
  SocialContextType,
} from '../types/social.types';
import { AUTO_REPLIES, BAD_WORDS, DEMO_POSTS, DEMO_USERS } from '../constants/socialData';

const SocialContext = createContext<SocialContextType | null>(null);

export function useSocial() {
  const context = useContext(SocialContext);
  if (!context) {
    throw new Error('useSocial must be used within a SocialProvider');
  }
  return context;
}

function censorContent(text: string): string {
  let result = text;
  BAD_WORDS.forEach((word) => {
    const regex = new RegExp(`\\b${word}\\b`, 'gi');
    result = result.replace(regex, '*'.repeat(word.length));
  });
  return result;
}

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
          storage.getData(user ? `ai_count_${user.id}` : 'ai_count'),
        ]);
        if (savedPosts) setPosts(savedPosts);
        if (savedFriends) {
          const uniqueFriends = savedFriends.filter(
            (f: Friend, index: number, self: Friend[]) =>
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

  useEffect(() => { if (!isLoading) storage.saveData('social_posts', posts); }, [posts, isLoading]);
  useEffect(() => { if (!isLoading) storage.saveData('social_friends', friends); }, [friends, isLoading]);
  useEffect(() => { if (!isLoading) storage.saveData('social_conversations', conversations); }, [conversations, isLoading]);
  useEffect(() => {
    if (!isLoading) storage.saveData(user ? `ai_count_${user.id}` : 'ai_count', aiRequestCount);
  }, [aiRequestCount, user, isLoading]);

  const createPost = useCallback((content: string, image?: string) => {
    const newPost: Post = {
      id: `p${Date.now()}`,
      userId: user?.id || 'me',
      username: user?.username || 'Ben',
      content: censorContent(content),
      image,
      likes: 0,
      comments: [],
      isLiked: false,
      createdAt: new Date(),
    };
    setPosts((prev) => [newPost, ...prev]);
  }, [user]);

  const likePost = useCallback((postId: string) => {
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? { ...p, isLiked: !p.isLiked, likes: p.isLiked ? p.likes - 1 : p.likes + 1 }
          : p
      )
    );
  }, []);

  const commentOnPost = useCallback((postId: string, text: string) => {
    const newComment: Comment = {
      id: `c${Date.now()}`,
      userId: user?.id || 'me',
      username: user?.username || 'Ben',
      text,
      createdAt: new Date(),
    };
    setPosts((prev) =>
      prev.map((p) => (p.id === postId ? { ...p, comments: [...p.comments, newComment] } : p))
    );
  }, [user]);

  const editPost = useCallback((postId: string, newContent: string) => {
    setPosts((prev) =>
      prev.map((p) => (p.id === postId ? { ...p, content: censorContent(newContent) } : p))
    );
  }, []);

  const editComment = useCallback((postId: string, commentId: string, newText: string) => {
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? { ...p, comments: p.comments.map((c) => (c.id === commentId ? { ...c, text: newText } : c)) }
          : p
      )
    );
  }, []);

  const searchUsers = useCallback((query: string) => {
    if (!query.trim()) return [];
    const lowerQuery = query.toLowerCase();
    return DEMO_USERS.filter(
      (u) => u.username.toLowerCase().includes(lowerQuery) && !friends.find((f) => f.id === u.id)
    );
  }, [friends]);

  const sendFriendRequest = useCallback((_userId: string) => {
    Alert.alert('Başarılı', 'Arkadaşlık isteği gönderildi! ✅');
  }, []);

  const acceptFriendRequest = useCallback((requestId: string) => {
    const request = friendRequests.find((r) => r.id === requestId);
    if (request) {
      const newFriend = DEMO_USERS.find((u) => u.id === request.fromUserId);
      if (newFriend) {
        setFriends((prev) => (prev.some((f) => f.id === newFriend.id) ? prev : [...prev, newFriend]));
      }
      setFriendRequests((prev) => prev.filter((r) => r.id !== requestId));
    }
  }, [friendRequests]);

  const rejectFriendRequest = useCallback((requestId: string) => {
    setFriendRequests((prev) => prev.filter((r) => r.id !== requestId));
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
    setConversations((prev) => {
      const existing = prev.find((c) => c.friendId === friendId);
      if (existing) {
        return prev.map((c) =>
          c.friendId === friendId
            ? { ...c, messages: [...c.messages, newMessage], lastMessage: text }
            : c
        );
      }
      const friend = friends.find((f) => f.id === friendId);
      return [...prev, { friendId, friendName: friend?.username || 'Kullanıcı', messages: [newMessage], lastMessage: text, unreadCount: 0 }];
    });

    setTimeout(() => {
      const reply: ChatMessage = {
        id: `m${Date.now() + 1}`,
        senderId: friendId,
        text: AUTO_REPLIES[Math.floor(Math.random() * AUTO_REPLIES.length)],
        createdAt: new Date(),
        isRead: false,
      };
      setConversations((prev) =>
        prev.map((c) =>
          c.friendId === friendId
            ? { ...c, messages: [...c.messages, reply], lastMessage: reply.text, unreadCount: c.unreadCount + 1 }
            : c
        )
      );
    }, 2000);
  }, [friends]);

  const getConversation = useCallback(
    (friendId: string) => conversations.find((c) => c.friendId === friendId),
    [conversations]
  );

  const canSendAiMessage = useCallback(() => {
    if (isAiLimited) { setShowUpgradeModal(true); return false; }
    const timePassed = Date.now() - lastAiMessageTime;
    if (timePassed < 5000) {
      Alert.alert('Bekleyin', `Lütfen ${Math.ceil((5000 - timePassed) / 1000)} saniye bekleyin.`);
      return false;
    }
    return true;
  }, [isAiLimited, lastAiMessageTime]);

  const incrementAiRequest = useCallback(() => {
    if (aiRequestCount >= maxFreeRequests) { setShowUpgradeModal(true); return false; }
    setAiRequestCount((prev) => prev + 1);
    setLastAiMessageTime(Date.now());
    return true;
  }, [aiRequestCount, maxFreeRequests]);

  return (
    <SocialContext.Provider
      value={{
        posts, createPost, likePost, commentOnPost, editPost, editComment,
        friends, friendRequests, searchUsers, sendFriendRequest, acceptFriendRequest, rejectFriendRequest,
        conversations, activeChat, setActiveChat, sendChatMessage, getConversation,
        aiRequestCount, maxFreeRequests, isAiLimited, lastAiMessageTime,
        canSendAiMessage, incrementAiRequest, showUpgradeModal, setShowUpgradeModal,
      }}
    >
      {children}
    </SocialContext.Provider>
  );
}

export type { Post, Comment, Friend, FriendRequest, ChatMessage, ChatConversation };

