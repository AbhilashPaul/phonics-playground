import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  OFF_TIMER,
  parsePlayTimer,
  serializePlayTimer,
  TIMER_STORAGE_KEY,
  type PlayTimerState,
} from './playTimer';

export async function loadPlayTimer(now = Date.now()): Promise<PlayTimerState> {
  try {
    const raw = await AsyncStorage.getItem(TIMER_STORAGE_KEY);
    return parsePlayTimer(raw, now);
  } catch (error) {
    console.warn('Could not load play timer', error);
    return { ...OFF_TIMER };
  }
}

export async function savePlayTimer(state: PlayTimerState): Promise<boolean> {
  try {
    await AsyncStorage.setItem(TIMER_STORAGE_KEY, serializePlayTimer(state));
    return true;
  } catch (error) {
    console.warn('Could not save play timer', error);
    return false;
  }
}
