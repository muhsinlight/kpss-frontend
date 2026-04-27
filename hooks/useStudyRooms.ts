import { useCallback, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { StudyRoom } from '../types/study-rooms.types';

const API_URL = process.env.EXPO_PUBLIC_API_URL;

export function useStudyRooms() {
  const { token } = useAuth();
  const [rooms, setRooms] = useState<StudyRoom[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchRooms = useCallback(async (category?: string, topic?: string) => {
    if (!token) return;
    setIsLoading(true);
    setError(null);
    try {
      let url = `${API_URL}/study-rooms`;
      const params = new URLSearchParams();
      if (category) params.append('category', category);
      if (topic) params.append('topic', topic);
      if (params.toString()) url += `?${params.toString()}`;

      const response = await fetch(url, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const result = await response.json();
      if (result.status === 'success') {
        setRooms(result.data);
      } else {
        setError(result.message || 'Odalar alınamadı');
      }
    } catch (err) {
      console.error('Fetch rooms error:', err);
      setError('Bağlantı hatası');
    } finally {
      setIsLoading(false);
    }
  }, [token]);

  const createRoom = async (data: { name: string; topic: string; category: string; maxMembers?: number; isPrivate?: boolean; password?: string }) => {
    if (!token) return null;
    try {
      const response = await fetch(`${API_URL}/study-rooms`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(data),
      });
      const result = await response.json();
      if (result.status === 'success') {
        return result.data;
      } else {
        throw new Error(result.message || 'Oda oluşturulamadı');
      }
    } catch (err: any) {
      console.error('Create room error:', err);
      throw err;
    }
  };

  return {
    rooms,
    isLoading,
    error,
    fetchRooms,
    createRoom,
  };
}
