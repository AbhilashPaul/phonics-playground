import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  HISTORY_STORAGE_KEY,
  parseHistory,
  serializeHistory,
  type HistoryEntry,
} from './wordHistory';

export async function loadHistory(): Promise<HistoryEntry[]> {
  try {
    const raw = await AsyncStorage.getItem(HISTORY_STORAGE_KEY);
    return parseHistory(raw);
  } catch (error) {
    console.warn('Could not load word history', error);
    return [];
  }
}

export async function saveHistory(entries: readonly HistoryEntry[]): Promise<boolean> {
  try {
    await AsyncStorage.setItem(HISTORY_STORAGE_KEY, serializeHistory(entries));
    return true;
  } catch (error) {
    console.warn('Could not save word history', error);
    return false;
  }
}

export async function clearStoredHistory(): Promise<boolean> {
  try {
    await AsyncStorage.removeItem(HISTORY_STORAGE_KEY);
    return true;
  } catch (error) {
    console.warn('Could not clear word history', error);
    return false;
  }
}
