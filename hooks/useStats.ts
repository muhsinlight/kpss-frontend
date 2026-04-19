import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';

const API_URL = process.env.EXPO_PUBLIC_API_URL;

export interface LessonStat {
  lesson: string;
  totalCorrect: string;
  totalIncorrect: string;
  totalEmpty: string;
}

export interface TopicPerformance {
  id: number;
  lessonName: string;
  topicName: string;
  correctCount: number;
  incorrectCount: number;
  emptyCount: number;
  successRate: number;
  lastSolvedAt: string;
}

export interface UserStats {
  stats: LessonStat[];
  userLevel: {
    level: number;
    xp: number;
    rewardPoints: number;
    nextLevelXp: number;
  };
  topicAnalysis: TopicPerformance[];
}

export function useStats() {
  const { token } = useAuth();
  const [stats, setStats] = useState<UserStats | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = useCallback(async () => {
    if (!token) return;
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_URL}/stats/my-stats`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const result = await response.json();
      if (result.status === 'success') {
        setStats(result.data);
      } else {
        setError(result.message || 'İstatistikler alınamadı');
      }
    } catch (err) {
      console.error('Fetch stats error:', err);
      setError('Bağlantı hatası oluştu');
    } finally {
      setIsLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  return {
    stats,
    isLoading,
    error,
    refresh: fetchStats,
  };
}
