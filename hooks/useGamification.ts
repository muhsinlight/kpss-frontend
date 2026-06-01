import { useCallback, useEffect, useState } from 'react';
import { Alert } from 'react-native';
import { useAuth } from '../context/AuthContext';
const API_URL = process.env.EXPO_PUBLIC_API_URL;
export interface DailyGoal {
  id: number;
  type: string;
  description: string;
  target: number;
  current: number;
  isCompleted: boolean;
  xpReward: number;
  pointReward: number;
  date: string;
}
export interface ProgressResult {
  goalId: number;
  description: string;
  rewards: {
    xp: number;
    points: number;
    levelInfo: {
      leveledUp: boolean;
      newLevel: number;
      currentXp: number;
      requiredXp: number;
      reward: number;
    };
  };
}
export function useGamification() {
  const { token, user } = useAuth();
  const [goals, setGoals] = useState<DailyGoal[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [userStats, setUserStats] = useState({
    level: user?.level || 1,
    xp: user?.xp || 0,
    rewardPoints: user?.rewardPoints || 0,
  });
  const fetchGoals = useCallback(async () => {
    if (!token) return;
    setIsLoading(true);
    try {
      const response = await fetch(`${API_URL}/gamification/daily-goals`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const result = await response.json();
      if (result.status === 'success') {
        const uniqueGoals = (result.data || []).reduce((acc: DailyGoal[], current: DailyGoal) => {
          const exists = acc.some(item => item.description === current.description);
          if (!exists) {
            acc.push(current);
          }
          return acc;
        }, []);
        setGoals(uniqueGoals);
        setIsLoading(false);
        return;
      }
    } catch (error) {
      console.error('Fetch goals error:', error);
    }
    setGoals([
        { id: 1, type: 'STUDY_DURATION', description: '30 Dakika Ders Çalış', target: 30, current: 0, isCompleted: false, xpReward: 50, pointReward: 10, date: new Date().toISOString() },
        { id: 2, type: 'SOLVE_QUESTION', description: '20 Soru Çöz', target: 20, current: 0, isCompleted: false, xpReward: 100, pointReward: 20, date: new Date().toISOString() },
        { id: 3, type: 'AI_CHAT', description: 'Asistanla Konuş', target: 1, current: 0, isCompleted: false, xpReward: 20, pointReward: 5, date: new Date().toISOString() }
    ]);
    setIsLoading(false);
  }, [token]);
  const updateProgress = async (type: string, amount: number) => {
    if (!token) return;
    try {
      const response = await fetch(`${API_URL}/gamification/update-progress`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ type, amount }),
      });
      const result = await response.json();
      if (result.status === 'success') {
        const results: ProgressResult[] = result.data;
        if (results.length > 0) {
          const lastResult = results[results.length - 1];
          const levelInfo = lastResult.rewards.levelInfo;
          setUserStats({
            level: levelInfo.newLevel,
            xp: levelInfo.currentXp,
            rewardPoints: (userStats.rewardPoints || 0) + lastResult.rewards.points,
          });
          if (levelInfo.leveledUp) {
            Alert.alert('TEBRİKLER!', `Seviye Atladın! Yeni Seviye: ${levelInfo.newLevel}`);
          }
          fetchGoals();
          return results;
        }
      }
    } catch (error) {
      console.error('Update progress error:', error);
    }
    console.log(`Simulating progress: ${type} +${amount}`);
    setGoals(prev => prev.map(g => {
        if (g.type === type && !g.isCompleted) {
            const newCurrent = g.current + amount;
            const isCompleted = newCurrent >= g.target;
            return { ...g, current: newCurrent, isCompleted };
        }
        return g;
    }));
    setUserStats(prev => ({
        ...prev,
        xp: prev.xp + (amount * 2), 
    }));
    return [];
  };
  const completedGoalsCount = goals.filter(g => g.isCompleted).length;
  const completionRate = goals.length > 0 ? Math.round((completedGoalsCount / goals.length) * 100) : 0;
  useEffect(() => {
    fetchGoals();
  }, [fetchGoals]);
  return {
    goals,
    isLoading,
    userStats,
    completedGoalsCount,
    completionRate,
    fetchGoals,
    updateProgress,
  };
}
