import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

const memoryStorage = new Map<string, string>();

const getWebStorage = (): Storage | null => {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
};

export const set = async (key: string, value: string): Promise<void> => {
  if (Platform.OS === 'web') {
    const webStorage = getWebStorage();
    if (webStorage) {
      webStorage.setItem(key, value);
    } else {
      memoryStorage.set(key, value);
    }
    return;
  }
  await SecureStore.setItemAsync(key, value);
};

export const get = async (key: string): Promise<string | null> => {
  if (Platform.OS === 'web') {
    const webStorage = getWebStorage();
    return webStorage ? webStorage.getItem(key) : (memoryStorage.get(key) ?? null);
  }
  return await SecureStore.getItemAsync(key);
};

export const remove = async (key: string): Promise<void> => {
  if (Platform.OS === 'web') {
    const webStorage = getWebStorage();
    if (webStorage) {
      webStorage.removeItem(key);
    } else {
      memoryStorage.delete(key);
    }
    return;
  }
  await SecureStore.deleteItemAsync(key);
};
