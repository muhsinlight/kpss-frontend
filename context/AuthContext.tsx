import { useRouter, useSegments } from 'expo-router';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { storage } from './StorageHelper';
import { User, AuthContextType } from '../types/auth.types';

// Global variables to track refresh state
let isRefreshing = false;
let refreshPromise: Promise<string | null> | null = null;

// Initialize global fetch interceptor
const initializeFetchInterceptor = (setToken: (t: string | null) => void, signOut: () => void) => {
  const originalFetch = global.fetch;

  global.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const API_URL = process.env.EXPO_PUBLIC_API_URL || '';
    const urlString = typeof input === 'string' ? input : 
                     (input instanceof Request ? input.url : input.toString());

    const isOurApi = urlString.startsWith(API_URL);
    const isAuthRoute = urlString.includes('/auth/login') || 
                       urlString.includes('/auth/register') || 
                       urlString.includes('/auth/refresh');

    if (isOurApi && !isAuthRoute) {
      let currentToken = await storage.getToken();
      
      const newInit: RequestInit = { ...init };
      const headers = new Headers(newInit.headers || {});
      
      if (currentToken) {
        headers.set('Authorization', `Bearer ${currentToken}`);
      }
      newInit.headers = headers;

      let response = await originalFetch(input, newInit);

      if (response.status === 401) {
        const refreshToken = await storage.getRefreshToken();
        if (refreshToken) {
          if (!isRefreshing) {
            isRefreshing = true;
            refreshPromise = (async () => {
              try {
                const refreshRes = await originalFetch(`${API_URL}/auth/refresh`, {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ refresh_token: refreshToken }),
                });
                
                if (refreshRes.ok) {
                  const result = await refreshRes.json();
                  const newAccessToken = result.data?.access_token;
                  const newRefreshToken = result.data?.refresh_token;
                  
                  if (newAccessToken) {
                    await storage.saveToken(newAccessToken);
                    setToken(newAccessToken); // Update React state
                    if (newRefreshToken) {
                      await storage.saveRefreshToken(newRefreshToken);
                    }
                    return newAccessToken;
                  }
                }
                return null;
              } catch (e) {
                return null;
              } finally {
                isRefreshing = false;
                refreshPromise = null;
              }
            })();
          }

          const newAccessToken = await refreshPromise;
          if (newAccessToken) {
            headers.set('Authorization', `Bearer ${newAccessToken}`);
            newInit.headers = headers;
            return await originalFetch(input, newInit);
          } else {
            // Refresh failed, sign out
            signOut();
          }
        }
      }
      return response;
    }

    return originalFetch(input, init);
  };
};


const AuthContext = createContext<AuthContextType | null>(null);

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const segments = useSegments();

  useEffect(() => {
    const loadUser = async () => {
      try {
        const [storedUser, storedToken] = await Promise.all([
          storage.getData('user'),
          storage.getToken()
        ]);
        if (storedUser && storedToken) {
          setUser(storedUser);
          setToken(storedToken);
        }
      } catch (error) {
        console.error('Failed to load user', error);
      } finally {
        setIsLoading(false);
      }
    };
    loadUser();
    initializeFetchInterceptor(setToken, signOut);
  }, []);

  useEffect(() => {
    if (isLoading) return;
    const inAuthGroup = segments[0] === '(auth)';
    const isAuthenticated = !!user;

    if (!isAuthenticated && !inAuthGroup) {
      router.replace('/(auth)/login');
    } else if (isAuthenticated && inAuthGroup) {
      router.replace('/(tabs)');
    }
  }, [user, segments, isLoading, router]);

  const signIn = async (tokenValue: string, refreshTokenValue: string, userData: User) => {
    try {
      await Promise.all([
        storage.saveToken(tokenValue),
        storage.saveRefreshToken(refreshTokenValue),
        storage.saveData('user', userData)
      ]);
      setToken(tokenValue);
      setUser(userData);
      router.replace('/(tabs)');
    } catch (error) {
      console.error('Sign in error', error);
    }
  };

  const signOut = async () => {
    try {
      await storage.clearAll();
      setToken(null);
      setUser(null);
      router.replace('/(auth)/login');
    } catch (error) {
      console.error('Sign out error', error);
    }
  };

  const refreshUser = async () => {
    if (!token) return;
    try {
      const API_URL = process.env.EXPO_PUBLIC_API_URL;
      const response = await fetch(`${API_URL}/users/me`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const result = await response.json();
      if (response.ok && result.status === 'success') {
        const userData = result.data;
        setUser(userData);
        await storage.saveData('user', userData);
      }
    } catch (error) {
      console.error('Refresh user error', error);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        signIn,
        signOut,
        refreshUser,
        user,
        token,
        isLoading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
