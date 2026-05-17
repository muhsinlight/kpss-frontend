import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { Alert } from 'react-native';
import { useChatSocket } from '../hooks/useChatSocket';
import {
  ChatMessage,
  Comment,
  Friend,
  FriendRequest,
  SentFriendRequest,
  Post,
  RecentChat,
  SocialContextType,
} from '../types/social.types';
import { useAuth } from './AuthContext';

const API = process.env.EXPO_PUBLIC_API_URL;

const SocialContext = createContext<SocialContextType | null>(null);

export function useSocial() {
  const context = useContext(SocialContext);
  if (!context) {
    throw new Error('useSocial must be used within a SocialProvider');
  }
  return context;
}

export function SocialProvider({ children }: { children: React.ReactNode }) {
  const { user, token } = useAuth();
  const chatSocket = useChatSocket();

  // ─── Posts / Feed ─────────────────────
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoadingPosts, setIsLoadingPosts] = useState(false);

  // ─── Friends ──────────────────────────
  const [friends, setFriends] = useState<Friend[]>([]);
  const [friendRequests, setFriendRequests] = useState<FriendRequest[]>([]);
  const [sentFriendRequests, setSentFriendRequests] = useState<SentFriendRequest[]>([]);
  const [isLoadingFriends, setIsLoadingFriends] = useState(false);

  // ─── Chat ─────────────────────────────
  const [recentChats, setRecentChats] = useState<RecentChat[]>([]);
  const [activeChat, setActiveChat] = useState<string | null>(null);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);


  // ─── AI Chat ──────────────────────────
  const [aiRequestCount, setAiRequestCount] = useState(0);
  const [lastAiMessageTime, setLastAiMessageTime] = useState(0);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const maxFreeRequests = 40;
  const isAiLimited = false;

  // ─── Auth headers helper ──────────────
  const authHeaders = useCallback(() => ({
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json',
  }), [token]);

  // ═══════════════════════════════════════
  // INITIALIZATION
  // ═══════════════════════════════════════

  useEffect(() => {
    if (token && user) {
      fetchPosts();
      fetchFriends();
      fetchFriendRequests();
      fetchSentFriendRequests();
      fetchRecentChats();
    }
  }, [token, user]);

  // Sync socket messages with chat state
  useEffect(() => {
    setChatMessages(chatSocket.messages);
  }, [chatSocket.messages]);

  // Join DM room when activeChat changes
  useEffect(() => {
    if (activeChat) {
      chatSocket.joinDmRoom(activeChat);
      fetchConversation(activeChat);
      markAsRead(activeChat);
    } else {
      chatSocket.leaveRoom();
    }
  }, [activeChat]);

  // Listen for socket notifications to update recentChats in real-time
  useEffect(() => {
    if (chatSocket.dmNotifications.length > 0) {
      const lastNotif = chatSocket.dmNotifications[chatSocket.dmNotifications.length - 1];
      
      // If we are already in the chat with this person, don't show notification
      if (activeChat === lastNotif.senderId) {
        chatSocket.clearNotifications();
        return;
      }

      setRecentChats(prev => {
        const existing = prev.find(c => c.partnerId === lastNotif.senderId);
        if (existing) {
          return prev.map(c => 
            c.partnerId === lastNotif.senderId 
              ? { 
                  ...c, 
                  lastMessage: lastNotif.message, 
                  lastMessageAt: new Date().toISOString(), 
                  unreadCount: (c.unreadCount || 0) + 1 
                } 
              : c
          );
        } else {
          // If it's a completely new chat, refresh the whole list
          fetchRecentChats();
          return prev;
        }
      });
      
      chatSocket.clearNotifications();
    }
  }, [chatSocket.dmNotifications, activeChat]);




  // ═══════════════════════════════════════
  // POSTS / FEED
  // ═══════════════════════════════════════

  const fetchPosts = useCallback(async () => {
    if (!token) return;
    setIsLoadingPosts(true);
    try {
      const res = await fetch(`${API}/community/feed?limit=30`, { headers: authHeaders() });
      const data = await res.json();
      if (data.status === 'success') {
        setPosts(data.data || []);
      }
    } catch (error) {
      console.error('fetchPosts error:', error);
    } finally {
      setIsLoadingPosts(false);
    }
  }, [token, authHeaders]);

  const createPost = useCallback(async (content: string, type?: string, metadata?: any) => {
    if (!token) return;
    try {
      const res = await fetch(`${API}/community/posts`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ content, type: type || 'TEXT', metadata }),
      });
      const data = await res.json();
      if (data.status === 'success' && data.data) {
        setPosts((prev) => [data.data, ...prev]);
      }
    } catch (error) {
      console.error('createPost error:', error);
      Alert.alert('Hata', 'Gönderi oluşturulamadı');
    }
  }, [token, authHeaders]);

  const likePost = useCallback(async (postId: string) => {
    if (!token) return;
    try {
      const res = await fetch(`${API}/community/posts/${postId}/like`, {
        method: 'POST',
        headers: authHeaders(),
      });
      const data = await res.json();
      if (data.status === 'success') {
        setPosts((prev) =>
          prev.map((p) =>
            p.id === postId
              ? { ...p, likesCount: data.data.likesCount, isLiked: data.data.isLiked }
              : p
          )
        );
      }
    } catch (error) {
      console.error('likePost error:', error);
    }
  }, [token, authHeaders]);

  const commentOnPost = useCallback(async (postId: string, text: string) => {
    if (!token) return;
    try {
      const res = await fetch(`${API}/community/posts/${postId}/comments`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ content: text }),
      });
      const data = await res.json();
      if (data.status === 'success' && data.data) {
        setPosts((prev) =>
          prev.map((p) =>
            p.id === postId
              ? { ...p, comments: [...(p.comments || []), data.data], commentsCount: (p.commentsCount || 0) + 1 }
              : p
          )
        );
      }
    } catch (error) {
      console.error('commentOnPost error:', error);
    }
  }, [token, authHeaders]);

  const deletePost = useCallback(async (postId: string) => {
    if (!token) return;
    try {
      const res = await fetch(`${API}/community/posts/${postId}`, {
        method: 'DELETE',
        headers: authHeaders(),
      });
      const data = await res.json();
      if (data.status === 'success') {
        setPosts((prev) => prev.filter((p) => p.id !== postId));
      }
    } catch (error) {
      console.error('deletePost error:', error);
    }
  }, [token, authHeaders]);

  const editPost = useCallback(async (postId: string, content: string) => {
    if (!token) return;
    try {
      const res = await fetch(`${API}/community/posts/${postId}`, {
        method: 'PUT',
        headers: authHeaders(),
        body: JSON.stringify({ content }),
      });
      const data = await res.json();
      if (data.status === 'success' && data.data) {
        setPosts((prev) => prev.map((p) => p.id === postId ? data.data : p));
      }
    } catch (error) {
      console.error('editPost error:', error);
    }
  }, [token, authHeaders]);

  const deleteComment = useCallback(async (postId: string, commentId: string) => {
    if (!token) return;
    try {
      const res = await fetch(`${API}/community/posts/${postId}/comments/${commentId}`, {
        method: 'DELETE',
        headers: authHeaders(),
      });
      const data = await res.json();
      if (data.status === 'success') {
        setPosts((prev) =>
          prev.map((p) =>
            p.id === postId
              ? { ...p, comments: (p.comments || []).filter((c) => c.id !== commentId), commentsCount: Math.max(0, (p.commentsCount || 0) - 1) }
              : p
          )
        );
      }
    } catch (error) {
      console.error('deleteComment error:', error);
    }
  }, [token, authHeaders]);

  const editComment = useCallback(async (postId: string, commentId: string, content: string) => {
    if (!token) return;
    try {
      const res = await fetch(`${API}/community/posts/${postId}/comments/${commentId}`, {
        method: 'PUT',
        headers: authHeaders(),
        body: JSON.stringify({ content }),
      });
      const data = await res.json();
      if (data.status === 'success' && data.data) {
        setPosts((prev) =>
          prev.map((p) =>
            p.id === postId
              ? { ...p, comments: (p.comments || []).map((c) => c.id === commentId ? data.data : c) }
              : p
          )
        );
      }
    } catch (error) {
      console.error('editComment error:', error);
    }
  }, [token, authHeaders]);

  // ═══════════════════════════════════════
  // FRIENDS
  // ═══════════════════════════════════════

  const fetchFriends = useCallback(async () => {
    if (!token) return;
    setIsLoadingFriends(true);
    try {
      const res = await fetch(`${API}/friends`, { headers: authHeaders() });
      const data = await res.json();
      if (data.status === 'success') {
        setFriends(data.data || []);
      }
    } catch (error) {
      console.error('fetchFriends error:', error);
    } finally {
      setIsLoadingFriends(false);
    }
  }, [token, authHeaders]);

  const fetchFriendRequests = useCallback(async () => {
    if (!token) return;
    try {
      const res = await fetch(`${API}/friends/requests`, { headers: authHeaders() });
      const data = await res.json();
      if (data.status === 'success') {
        setFriendRequests(data.data || []);
      }
    } catch {
      // Silently handle network errors to avoid console spam
    }
  }, [token, authHeaders]);

  const fetchSentFriendRequests = useCallback(async () => {
    if (!token) return;
    try {
      const res = await fetch(`${API}/friends/sent-requests`, { headers: authHeaders() });
      const data = await res.json();
      if (data.status === 'success') {
        setSentFriendRequests(data.data || []);
      }
    } catch {
      // Silently handle network errors to avoid console spam
    }
  }, [token, authHeaders]);

  // Periodically refresh friend requests (every 30s)
  useEffect(() => {
    if (!token) return;
    const interval = setInterval(() => {
      fetchFriendRequests();
      fetchSentFriendRequests();
    }, 30000);
    return () => clearInterval(interval);
  }, [token, fetchFriendRequests, fetchSentFriendRequests]);

  const searchUsers = useCallback(async (query: string): Promise<any[]> => {
    if (!token || !query || query.length < 2) return [];
    try {
      const res = await fetch(`${API}/friends/search?q=${encodeURIComponent(query)}`, { headers: authHeaders() });
      const data = await res.json();
      if (data.status === 'success') {
        return data.data || [];
      }
    } catch (error) {
      console.error('searchUsers error:', error);
    }
    return [];
  }, [token, authHeaders]);

  const sendFriendRequest = useCallback(async (username: string) => {
    if (!token) return;
    try {
      const res = await fetch(`${API}/friends/request`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ username }),
      });
      const data = await res.json();
      if (data.status === 'success') {
        Alert.alert('Başarılı', 'Arkadaşlık isteği gönderildi! ✅');
        fetchSentFriendRequests();
      } else {
        Alert.alert('Hata', data.message || 'İstek gönderilemedi');
      }
    } catch (error) {
      console.error('sendFriendRequest error:', error);
      Alert.alert('Hata', 'Arkadaşlık isteği gönderilemedi');
    }
  }, [token, authHeaders, fetchSentFriendRequests]);

  const acceptFriendRequest = useCallback(async (friendshipId: string) => {
    if (!token) return;
    try {
      const res = await fetch(`${API}/friends/${friendshipId}/accept`, {
        method: 'POST',
        headers: authHeaders(),
      });
      const data = await res.json();
      if (data.status === 'success') {
        setFriendRequests((prev) => prev.filter((r) => r.friendshipId !== friendshipId));
        fetchFriends(); // Refresh friends list
        Alert.alert('Başarılı', 'Arkadaşlık isteği kabul edildi! 🎉');
      }
    } catch (error) {
      console.error('acceptFriendRequest error:', error);
    }
  }, [token, authHeaders, fetchFriends]);

  const rejectFriendRequest = useCallback(async (friendshipId: string) => {
    if (!token) return;
    try {
      const res = await fetch(`${API}/friends/${friendshipId}/reject`, {
        method: 'POST',
        headers: authHeaders(),
      });
      const data = await res.json();
      if (data.status === 'success') {
        setFriendRequests((prev) => prev.filter((r) => r.friendshipId !== friendshipId));
      }
    } catch (error) {
      console.error('rejectFriendRequest error:', error);
    }
  }, [token, authHeaders]);

  const cancelFriendRequest = useCallback(async (friendshipId: string) => {
    if (!token) return;
    try {
      const res = await fetch(`${API}/friends/${friendshipId}`, {
        method: 'DELETE',
        headers: authHeaders(),
      });
      const data = await res.json();
      if (data.status === 'success') {
        setSentFriendRequests((prev) => prev.filter((r) => r.friendshipId !== friendshipId));
        Alert.alert('Başarılı', 'Arkadaşlık isteği iptal edildi! 🗑️');
      }
    } catch (error) {
      console.error('cancelFriendRequest error:', error);
      Alert.alert('Hata', 'İstek iptal edilemedi');
    }
  }, [token, authHeaders]);

  // ═══════════════════════════════════════
  // CHAT / DM
  // ═══════════════════════════════════════

  const fetchRecentChats = useCallback(async () => {
    if (!token) return;
    try {
      const res = await fetch(`${API}/chat/recent-chats`, { headers: authHeaders() });
      const data = await res.json();
      if (data.status === 'success') {
        setRecentChats(data.data || []);
      }
    } catch (error) {
      console.error('fetchRecentChats error:', error);
    }
  }, [token, authHeaders]);

  const fetchConversation = useCallback(async (partnerId: string) => {
    if (!token) return;
    try {
      const res = await fetch(`${API}/chat/dm/${partnerId}`, { headers: authHeaders() });
      const data = await res.json();
      if (data.status === 'success') {
        setChatMessages(data.data || []);
      }
    } catch (error) {
      console.error('fetchConversation error:', error);
    }
  }, [token, authHeaders]);

  const markAsRead = useCallback(async (partnerId: string) => {
    if (!token) return;
    try {
      await fetch(`${API}/chat/dm/${partnerId}/read`, { 
        method: 'POST', 
        headers: authHeaders() 
      });
      setRecentChats(prev => prev.map(c => 
        c.partnerId === partnerId ? { ...c, unreadCount: 0 } : c
      ));
    } catch (error) {
      console.error('markAsRead error:', error);
    }
  }, [token, authHeaders]);

  const sendChatMessage = useCallback((partnerId: string, text: string) => {
    chatSocket.sendMessage(partnerId, text);
  }, [chatSocket]);

  // ═══════════════════════════════════════
  // AI CHAT
  // ═══════════════════════════════════════

  const canSendAiMessage = useCallback(() => {
    const timePassed = Date.now() - lastAiMessageTime;
    if (timePassed < 5000) {
      Alert.alert('Bekleyin', `Lütfen ${Math.ceil((5000 - timePassed) / 1000)} saniye bekleyin.`);
      return false;
    }
    return true;
  }, [lastAiMessageTime]);

  const incrementAiRequest = useCallback(() => {
    setAiRequestCount((prev) => prev + 1);
    setLastAiMessageTime(Date.now());
    return true;
  }, []);

  return (
    <SocialContext.Provider
      value={{
        // Posts
        posts, isLoadingPosts, fetchPosts, createPost, likePost, commentOnPost,
        deletePost, editPost, deleteComment, editComment,
        // Friends
        friends, friendRequests, sentFriendRequests, isLoadingFriends, fetchFriends, fetchFriendRequests, fetchSentFriendRequests,
        searchUsers, sendFriendRequest, acceptFriendRequest, rejectFriendRequest, cancelFriendRequest,
        // Chat
        recentChats, activeChat, setActiveChat, chatMessages, sendChatMessage,
        fetchRecentChats, fetchConversation, markAsRead,
        // AI
        aiRequestCount, maxFreeRequests, isAiLimited, lastAiMessageTime,
        canSendAiMessage, incrementAiRequest, showUpgradeModal, setShowUpgradeModal,
      }}
    >
      {children}
    </SocialContext.Provider>
  );
}

export type { ChatMessage, Comment, Friend, FriendRequest, Post, RecentChat };
