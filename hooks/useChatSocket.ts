import { useEffect, useRef, useState, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAuth } from '../context/AuthContext';
import { ChatMessage } from '../types/social.types';

const SOCKET_URL = process.env.EXPO_PUBLIC_API_URL?.replace('/api', '') || '';

export function useChatSocket() {
  const { token, user } = useAuth();
  const socketRef = useRef<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [currentRoom, setCurrentRoom] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [dmNotifications, setDmNotifications] = useState<any[]>([]);

  // Connect socket once
  useEffect(() => {
    if (!token) return;

    const socket = io(SOCKET_URL, {
      auth: { token },
      transports: ['websocket'],
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 2000,
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      setIsConnected(true);
      // Register this user for DM notifications
      socket.emit('registerUser');
    });

    socket.on('disconnect', () => {
      setIsConnected(false);
    });

    socket.on('joined_room', (data) => {
      setCurrentRoom(data.roomId);
    });

    socket.on('chat_history', (data) => {
      if (data.messages) {
        setMessages(data.messages.map((m: any) => ({
          id: m.id,
          senderId: m.senderId,
          senderName: m.senderName,
          content: m.message,
          isRead: m.isRead ?? true,
          createdAt: m.timestamp,
        })));
      }
    });

    socket.on('newMessage', (data) => {
      const newMsg: ChatMessage = {
        id: data.id || `msg_${Date.now()}_${Math.random()}`,
        senderId: data.senderId,
        senderName: data.senderName,
        content: data.message,
        isRead: true,
        createdAt: data.timestamp,
      };
      setMessages((prev) => [...prev, newMsg]);
    });

    socket.on('dm_notification', (data) => {
      setDmNotifications((prev) => [...prev, data]);
    });

    socket.on('room_error', (data) => {
      console.error('[ChatSocket] Room error:', data.message);
    });

    return () => {
      socket.disconnect();
    };
  }, [token]);

  const getDmRoomId = useCallback((partnerId: string): string => {
    if (!user?.id) return '';
    const sorted = [user.id, partnerId].sort();
    return `dm_${sorted[0]}_${sorted[1]}`;
  }, [user?.id]);

  const joinDmRoom = useCallback((partnerId: string) => {
    if (!socketRef.current || !isConnected) return;
    const roomId = getDmRoomId(partnerId);
    if (roomId) {
      setMessages([]); // Clear messages before joining new room
      socketRef.current.emit('joinRoom', { roomId });
    }
  }, [isConnected, getDmRoomId]);

  const sendMessage = useCallback((partnerId: string, text: string) => {
    if (!socketRef.current || !isConnected) return;
    const roomId = getDmRoomId(partnerId);
    if (roomId) {
      socketRef.current.emit('sendMessage', { roomId, message: text });
    }
  }, [isConnected, getDmRoomId]);

  const leaveRoom = useCallback(() => {
    setCurrentRoom(null);
    setMessages([]);
  }, []);

  const clearNotifications = useCallback(() => {
    setDmNotifications([]);
  }, []);

  return {
    isConnected,
    currentRoom,
    messages,
    dmNotifications,
    joinDmRoom,
    sendMessage,
    leaveRoom,
    clearNotifications,
  };
}
