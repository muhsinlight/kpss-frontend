import { useEffect, useRef, useState, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAuth } from '../context/AuthContext';
import { RoomMember, RoomMessage, RoomVideoState, StudyRoomDetail } from '../types/study-rooms.types';

const SOCKET_URL = process.env.EXPO_PUBLIC_API_URL?.replace('/api', '') || '';

export function useStudyRoomSocket(roomId: string | null) {
  const { token, user } = useAuth();
  const socketRef = useRef<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [roomDetail, setRoomDetail] = useState<StudyRoomDetail | null>(null);
  const [messages, setMessages] = useState<RoomMessage[]>([]);
  const [members, setMembers] = useState<RoomMember[]>([]);
  const [videoState, setVideoState] = useState<RoomVideoState | null>(null);
  const [activeVote, setActiveVote] = useState<{ question: string; options: string[]; results: number[]; totalVotes: number; startedBy: string } | null>(null);
  const [shareRequest, setShareRequest] = useState<{ userId: string; username: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token || !roomId) return;

    // Connect to study-rooms namespace
    const socket = io(`${SOCKET_URL}/study-rooms`, {
      auth: { token },
      transports: ['websocket'],
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      setIsConnected(true);
      setError(null);
      // Join the room
      socket.emit('room:join', { roomId });
    });

    socket.on('disconnect', () => {
      setIsConnected(false);
    });

    socket.on('room:joined', (data) => {
      setRoomDetail(data.room);
      setMembers(data.members);
      setMessages(data.messages);
      setVideoState(data.video);
    });

    socket.on('room:memberJoined', (data) => {
      setMembers(data.members);
    });

    socket.on('room:memberLeft', (data) => {
      setMembers(data.members);
    });

    socket.on('room:newMessage', (message) => {
      setMessages((prev) => [...prev, message]);
    });

    socket.on('room:videoChanged', (newState) => {
      setVideoState((prev) => prev ? { ...prev, ...newState } : newState);
    });

    socket.on('room:videoSync', (syncData) => {
      setVideoState((prev) => prev ? { ...prev, ...syncData } : syncData);
    });

    socket.on('room:kicked', (data) => {
      setError(data.message || 'Odadan çıkarıldınız');
      socket.disconnect();
    });

    socket.on('room:voteStarted', (data) => {
      setActiveVote({ ...data, results: new Array(data.options.length).fill(0), totalVotes: 0 });
    });

    socket.on('room:voteUpdate', (data) => {
      setActiveVote((prev) => prev ? { ...prev, ...data } : null);
    });

    socket.on('room:shareRequested', (data) => {
      setShareRequest(data);
      setTimeout(() => setShareRequest(null), 10000); // Clear after 10s
    });

    socket.on('room:error', (err) => {
      setError(err.message);
    });

    return () => {
      if (socket) {
        socket.disconnect();
      }
    };
  }, [token, roomId]);

  const sendMessage = useCallback((content: string) => {
    if (socketRef.current && isConnected) {
      socketRef.current.emit('room:message', { roomId, content });
    }
  }, [isConnected, roomId]);

  const changeVideo = useCallback((videoUrl: string, videoTitle: string) => {
    if (socketRef.current && isConnected) {
      socketRef.current.emit('video:change', { roomId, videoUrl, videoTitle });
    }
  }, [isConnected, roomId]);

  const syncVideo = useCallback((state: 'PLAYING' | 'PAUSED', timestamp: number) => {
    if (socketRef.current && isConnected) {
      socketRef.current.emit('video:sync', { roomId, state, timestamp });
    }
  }, [isConnected, roomId]);

  const kickMember = useCallback((targetUserId: string) => {
    if (socketRef.current && isConnected) {
      socketRef.current.emit('room:kick', { roomId, targetUserId });
    }
  }, [isConnected, roomId]);

  const startVote = useCallback((question: string, options: string[]) => {
    if (socketRef.current && isConnected) {
      socketRef.current.emit('room:startVote', { roomId, question, options });
    }
  }, [isConnected, roomId]);

  const castVote = useCallback((optionIndex: number) => {
    if (socketRef.current && isConnected) {
      socketRef.current.emit('room:vote', { roomId, optionIndex });
    }
  }, [isConnected, roomId]);

  const requestShare = useCallback(() => {
    if (socketRef.current && isConnected) {
      socketRef.current.emit('room:shareRequest', { roomId });
    }
  }, [isConnected, roomId]);

  return {
    isConnected,
    roomDetail,
    messages,
    members,
    videoState,
    activeVote,
    shareRequest,
    error,
    sendMessage,
    changeVideo,
    syncVideo,
    kickMember,
    startVote,
    castVote,
    requestShare,
  };
}
