export interface User {
  id: string;
  username: string;
  level?: number;
  xp?: number;
  rewardPoints?: number;
}

export interface AuthContextType {
  signIn: (token: string, user: User) => void;
  signOut: () => void;
  user: User | null;
  token: string | null;
  isLoading: boolean;
}
