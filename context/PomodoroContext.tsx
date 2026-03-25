import * as Haptics from 'expo-haptics';
import * as Notifications from 'expo-notifications';
import { useRouter } from 'expo-router';
import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Alert, AppState, AppStateStatus, Platform } from 'react-native';
import { storage } from './StorageHelper';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    // shouldShowAlert is deprecated in SDK 54, use these instead:
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

interface PomodoroContextType {
  timeLeft: number;
  isActive: boolean;
  totalDuration: number;
  startTimer: () => void;
  pauseTimer: () => void;
  resetTimer: (duration?: number) => void;
  progress: number; // 0 to 1
  isLoading: boolean;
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
  const router = useRouter();
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isActive, setIsActive] = useState(false);
  const [totalDuration, setTotalDuration] = useState(25 * 60);
  const [isLoading, setIsLoading] = useState(true);
  const intervalRef = useRef<any>(null);
  const backgroundTimeRef = useRef<number | null>(null);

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

  // Request notification permissions
  useEffect(() => {
    async function requestPermissions() {
      if (Platform.OS === 'web') return;
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;
      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }
      if (finalStatus !== 'granted') {
        console.warn('Failed to get notification permissions');
      }
    }
    requestPermissions();

    const subscription = Notifications.addNotificationResponseReceivedListener(response => {
      const { action } = response.notification.request.content.data;
      if (action === 'START_NEXT') {
        resetTimer(25 * 60);
        setTimeout(() => setIsActive(true), 500); 
        router.push('/features/pomodoro' as any);
      }
    });

    return () => subscription.remove();
  }, [resetTimer, router]);

  // Load persisted state
  useEffect(() => {
    const loadState = async () => {
      try {
        const savedState = await storage.getData('pomodoro_state');
        if (savedState) {
          const { timeLeft: savedTime, totalDuration: savedTotal, isActive: savedIsActive, lastUpdated } = savedState;
          
          let currentTimeLeft = savedTime;
          if (savedIsActive && lastUpdated) {
            const elapsed = Math.floor((Date.now() - lastUpdated) / 1000);
            currentTimeLeft = Math.max(0, savedTime - elapsed);
          }
          
          setTimeLeft(currentTimeLeft);
          setTotalDuration(savedTotal);
          setIsActive(savedIsActive && currentTimeLeft > 0);
        }
      } catch (e) {
        console.error('Failed to load pomodoro state', e);
      } finally {
        setIsLoading(false);
      }
    };
    loadState();
  }, []);

  // Persist state periodically and on change
  useEffect(() => {
    if (isLoading) return;
    
    const saveState = () => {
      storage.saveData('pomodoro_state', {
        timeLeft,
        totalDuration,
        isActive,
        lastUpdated: Date.now()
      });
    };

    saveState();
  }, [timeLeft, isActive, totalDuration, isLoading]);

  // Handle Background Scheduling
  useEffect(() => {
    const handleAppState = async (nextState: AppStateStatus) => {
      if (nextState === 'background' && isActive) {
        backgroundTimeRef.current = Date.now();
        
        // Show immediate notification that timer is running
        await Notifications.setNotificationHandler({
            handleNotification: async () => ({
              shouldShowBanner: true,
              shouldShowList: true,
              shouldPlaySound: false,
              shouldSetBadge: false,
            }),
        });

        await Notifications.scheduleNotificationAsync({
            content: {
                title: "Pomodoro Aktif! ⏳",
                body: "Fokusunu bozma, çalışmaya devam et.",
                sound: false,
                sticky: true,
            },
            trigger: null, // show immediately
        });

        // Schedule completion notification if timer is running
        if (timeLeft > 0) {
          await Notifications.scheduleNotificationAsync({
            content: {
              title: "Tebrikler! 🎉",
              body: "Bir Pomodoro seansını tamamladın. Diğer seansa geçmek ister misin?",
              data: { action: 'START_NEXT' },
              sound: true,
            },
            trigger: { 
                type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
                seconds: timeLeft 
            },
          });
        }
      } else if (nextState === 'active') {
        // Calculate drift
        if (backgroundTimeRef.current && isActive) {
          const elapsed = Math.floor((Date.now() - backgroundTimeRef.current) / 1000);
          setTimeLeft(prev => Math.max(0, prev - elapsed));
        }
        backgroundTimeRef.current = null;
        
        // Restore default notification handler
        Notifications.setNotificationHandler({
            handleNotification: async () => ({
              shouldShowBanner: true,
              shouldShowList: true,
              shouldPlaySound: true,
              shouldSetBadge: false,
            }),
        });

        // Cancel all scheduled notifications when app is active
        await Notifications.cancelAllScheduledNotificationsAsync();
      }
    };

    const subscription = AppState.addEventListener('change', handleAppState);
    return () => subscription?.remove();
  }, [isActive, timeLeft]);

  useEffect(() => {
    if (isActive && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            clearInterval(intervalRef.current!);
            setIsActive(false);
            // Haptic feedback
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

            Alert.alert(
              'Tebrikler! 🎉', 
              'Bir Pomodoro seansını başarıyla tamamladın!\nDiğer seansa geçmek ister misin?',
              [
                { text: 'Daha Sonra', style: 'cancel' },
                { 
                  text: 'Devam Et', 
                  onPress: () => {
                    const nextDuration = 25 * 60;
                    setTotalDuration(nextDuration);
                    setTimeLeft(nextDuration);
                    setTimeout(() => setIsActive(true), 100);
                  } 
                }
              ]
            );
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
        isLoading,
      }}
    >
      {children}
    </PomodoroContext.Provider>
  );
}
