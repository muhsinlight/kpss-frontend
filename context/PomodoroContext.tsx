import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Alert, AppState, AppStateStatus } from 'react-native';

interface PomodoroContextType {
  timeLeft: number;
  isActive: boolean;
  totalDuration: number;
  startTimer: () => void;
  pauseTimer: () => void;
  resetTimer: (duration?: number) => void;
  progress: number; // 0 to 1
}

const PomodoroContext = createContext<PomodoroContextType | null>(null);

export function usePomodoro() {
  const context = useContext(PomodoroContext);
  if (!context) {
    throw new Error('usePomodoro must be used within a PomodoroProvider');
  }
  return context;
}

export function PomodoroProvider({ children }: { children: React.ReactNode }) {
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isActive, setIsActive] = useState(false);
  const [totalDuration, setTotalDuration] = useState(25 * 60);
  const intervalRef = useRef<any>(null);
  const backgroundTimeRef = useRef<number | null>(null);

  // Track app state for background timing
  useEffect(() => {
    const handleAppState = (nextState: AppStateStatus) => {
      if (nextState === 'background' && isActive) {
        backgroundTimeRef.current = Date.now();
      } else if (nextState === 'active' && backgroundTimeRef.current && isActive) {
        const elapsed = Math.floor((Date.now() - backgroundTimeRef.current) / 1000);
        backgroundTimeRef.current = null;
        setTimeLeft(prev => Math.max(0, prev - elapsed));
      }
    };

    const subscription = AppState.addEventListener('change', handleAppState);
    return () => subscription?.remove();
  }, [isActive]);

  useEffect(() => {
    if (isActive && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            clearInterval(intervalRef.current!);
            setIsActive(false);
            Alert.alert('Tebrikler! 🎉', 'Bir Pomodoro seansını başarıyla tamamladın!\n+25 dakika çalışma süresi kazandın.');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isActive]);

  const startTimer = useCallback(() => {
    if (timeLeft > 0) {
      setIsActive(true);
    }
  }, [timeLeft]);

  const pauseTimer = useCallback(() => {
    setIsActive(false);
  }, []);

  const resetTimer = useCallback((duration?: number) => {
    setIsActive(false);
    const d = duration || 25 * 60;
    setTotalDuration(d);
    setTimeLeft(d);
  }, []);

  const progress = totalDuration > 0 ? 1 - timeLeft / totalDuration : 0;

  return (
    <PomodoroContext.Provider
      value={{
        timeLeft,
        isActive,
        totalDuration,
        startTimer,
        pauseTimer,
        resetTimer,
        progress,
      }}
    >
      {children}
    </PomodoroContext.Provider>
  );
}
