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
        setGoals(result.data);
      }
    } catch (error) {
      console.error('Fetch goals error:', error);
    } finally {
      setIsLoading(false);
    }
  }, [token]);

  const completedGoalsCount = goals.filter(g => g.isCompleted).length;
  const completionRate = goals.length > 0 ? Math.round((completedGoalsCount / goals.length) * 100) : 0;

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
          // At least one goal completed
          const lastResult = results[results.length - 1];
          const levelInfo = lastResult.rewards.levelInfo;
          
          setUserStats({
            level: levelInfo.newLevel,
            xp: levelInfo.currentXp,
            rewardPoints: (userStats.rewardPoints || 0) + lastResult.rewards.points,
          });

          if (levelInfo.leveledUp) {
            Alert.alert('TEBRİKLER!', `Seviye Atladın! Yeni Seviye: ${levelInfo.newLevel}`);
          } else {
             // Maybe show a smaller toast or notification
          }
          
          // Refresh goals to show completion
          fetchGoals();
          return results;
        }
      }
    } catch (error) {
      console.error('Update progress error:', error);
    }
    return [];
  };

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
