import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { ProfileContextType, UserProfile } from '../types/profile.types';
import { useAuth } from './AuthContext';
import { storage } from './StorageHelper';
export { AVATAR_OPTIONS, EXAM_LABELS } from '../constants/examTargets';
export type { ExamTarget } from '../constants/examTargets';
const DEFAULT_PROFILE: UserProfile = {
  bio: '',
  avatarEmoji: '🎓',
  examTarget: null,
  targetScore: '',
  studyHoursPerDay: '',
  city: '',
  occupation: '',
  joinedAt: new Date().toISOString(),
  studyStreak: 0,
  totalStudyMinutes: 0,
  totalQuestionsAnswered: 0,
  medals: [],
};

const ProfileContext = createContext<ProfileContextType | null>(null);

export function useProfile() {
  const context = useContext(ProfileContext);
  if (!context) {
    throw new Error('useProfile must be used within a ProfileProvider');
  }
  return context;
}

export function ProfileProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [profile, setProfile] = useState<UserProfile>(DEFAULT_PROFILE);
  const [isLoading, setIsLoading] = useState(true);

  const storageKey = user ? `profile_${user.id}` : 'profile_guest';

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const stored = await storage.getData(storageKey);
        if (stored) {
          setProfile({ ...DEFAULT_PROFILE, ...stored });
        } else {
          setProfile({ ...DEFAULT_PROFILE, joinedAt: new Date().toISOString() });
        }
      } catch (e) {
        console.error('Failed to load profile', e);
      } finally {
        setIsLoading(false);
      }
    };
    loadProfile();
  }, [storageKey]);

  const updateProfile = useCallback(async (updates: Partial<UserProfile>) => {
    const updated = { ...profile, ...updates };
    setProfile(updated);
    try {
      await storage.saveData(storageKey, updated);
    } catch (e) {
      console.error('Failed to save profile', e);
    }
  }, [profile, storageKey]);

  return (
    <ProfileContext.Provider value={{ profile, updateProfile, isLoading }}>
      {children}
    </ProfileContext.Provider>
  );
}
