import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
export const storage = {
  saveToken: async (token: string) => {
    if (Platform.OS === 'web') {
      localStorage.setItem('token', token);
    } else {
      await SecureStore.setItemAsync('token', token);
    }
  },
  getToken: async () => {
    if (Platform.OS === 'web') {
      return localStorage.getItem('token');
    }
    return await SecureStore.getItemAsync('token');
  },
  removeToken: async () => {
    if (Platform.OS === 'web') {
      localStorage.removeItem('token');
    } else {
      await SecureStore.deleteItemAsync('token');
    }
  },
  saveRefreshToken: async (token: string) => {
    if (Platform.OS === 'web') {
      localStorage.setItem('refresh_token', token);
    } else {
      await SecureStore.setItemAsync('refresh_token', token);
    }
  },
  getRefreshToken: async () => {
    if (Platform.OS === 'web') {
      return localStorage.getItem('refresh_token');
    }
    return await SecureStore.getItemAsync('refresh_token');
  },
  removeRefreshToken: async () => {
    if (Platform.OS === 'web') {
      localStorage.removeItem('refresh_token');
    } else {
      await SecureStore.deleteItemAsync('refresh_token');
    }
  },
  saveData: async (key: string, data: any) => {
    try {
      const jsonValue = JSON.stringify(data);
      if (Platform.OS === 'web') {
        localStorage.setItem(key, jsonValue);
        return;
      }
      if (jsonValue.length < 2000 && (key === 'pomodoro_state' || key === 'user')) {
        await SecureStore.setItemAsync(key, jsonValue);
      } else {
        if (AsyncStorage) {
          await AsyncStorage.setItem(key, jsonValue);
        } else {
          if (jsonValue.length < 2000) {
            await SecureStore.setItemAsync(key, jsonValue);
          }
        }
      }
    } catch (e) {
      console.error(`Error saving data for ${key}:`, e);
    }
  },
  getData: async (key: string) => {
    try {
      if (Platform.OS === 'web') {
        const jsonValue = localStorage.getItem(key);
        return jsonValue != null ? JSON.parse(jsonValue) : null;
      }
      if (key === 'pomodoro_state' || key === 'user') {
        const secureValue = await SecureStore.getItemAsync(key);
        if (secureValue) return JSON.parse(secureValue);
      }
      if (AsyncStorage) {
        const jsonValue = await AsyncStorage.getItem(key);
        if (jsonValue) return JSON.parse(jsonValue);
      }
      const finalValue = await SecureStore.getItemAsync(key);
      return finalValue != null ? JSON.parse(finalValue) : null;
    } catch (e) {
      console.error(`Error getting data for ${key}:`, e);
      return null;
    }
  },
  removeData: async (key: string) => {
    try {
      if (Platform.OS === 'web') {
        localStorage.removeItem(key);
      } else {
        await AsyncStorage.removeItem(key);
      }
    } catch (e) {
      console.error(`Error removing data for ${key}:`, e);
    }
  },
  clearAll: async () => {
    try {
      if (Platform.OS === 'web') {
        localStorage.clear();
      } else {
        await AsyncStorage.clear();
        await SecureStore.deleteItemAsync('token');
        await SecureStore.deleteItemAsync('refresh_token');
      }
    } catch (e) {
      console.error('Error clearing storage:', e);
    }
  }
};
