import { ExamTarget } from '../constants/examTargets';

export interface UserProfile {
  bio: string;
  avatarEmoji: string;
  examTarget: ExamTarget | null;
  targetScore: string;
  studyHoursPerDay: string;
  city: string;
  occupation: string;
  joinedAt: string;
  studyStreak: number;
  totalStudyMinutes: number;
  totalQuestionsAnswered: number;
  medals: string[];
}

export interface ProfileContextType {
  profile: UserProfile;
  updateProfile: (updates: Partial<UserProfile>) => Promise<void>;
  isLoading: boolean;
}
