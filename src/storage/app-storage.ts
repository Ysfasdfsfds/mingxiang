import AsyncStorage from '@react-native-async-storage/async-storage';

import { AnalyticsEvent } from '@/domain/analytics/analytics-events';
import { ReminderState, createDefaultReminderState } from '@/domain/reminders/reminder-state';
import { CalmResponseRecord } from '@/domain/session/session-types';
import { SessionCompletion } from '@/domain/unlock/unlock-service';
import { STORAGE_KEYS } from '@/storage/storage-keys';
import { createId } from '@/utils/dates';

export type AppState = {
  userId: string;
  createdAt: string;
  analyticsEvents: AnalyticsEvent[];
  completions: SessionCompletion[];
  calmResponses: CalmResponseRecord[];
  unlockedContentIds: string[];
  reminder: ReminderState;
};

export function createDefaultAppState(now = new Date().toISOString()): AppState {
  return {
    userId: createId('user'),
    createdAt: now,
    analyticsEvents: [],
    completions: [],
    calmResponses: [],
    unlockedContentIds: [],
    reminder: createDefaultReminderState(),
  };
}

export async function loadAppState() {
  const raw = await AsyncStorage.getItem(STORAGE_KEYS.appState);
  if (!raw) {
    const initialState = createDefaultAppState();
    await saveAppState(initialState);
    return initialState;
  }

  try {
    return JSON.parse(raw) as AppState;
  } catch {
    const resetState = createDefaultAppState();
    await saveAppState(resetState);
    return resetState;
  }
}

export async function saveAppState(state: AppState) {
  await AsyncStorage.setItem(STORAGE_KEYS.appState, JSON.stringify(state));
}

export async function updateAppState(updater: (state: AppState) => AppState) {
  const current = await loadAppState();
  const next = updater(current);
  await saveAppState(next);
  return next;
}
