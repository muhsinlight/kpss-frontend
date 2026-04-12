export interface PomodoroContextType {
  timeLeft: number;
  isActive: boolean;
  totalDuration: number;
  startTimer: () => void;
  pauseTimer: () => void;
  resetTimer: (duration?: number) => void;
  progress: number;
  isLoading: boolean;
}
