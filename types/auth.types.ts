export interface User {
  id: string;
  username: string;
  level?: number;
  xp?: number;
  rewardPoints?: number;
  role: 'ADMIN' | 'MEMBER' | 'PARENT';
  childCode?: string;
  isPremium: boolean;
}

export interface AuthContextType {
  signIn: (token: string, refreshToken: string, user: User) => void;
  signOut: () => void;
  refreshUser: () => Promise<void>;
  user: User | null;
  token: string | null;
  isLoading: boolean;
}
