import AsyncStorage from '@react-native-async-storage/async-storage';

import { AnalyticsEvent } from '@/domain/analytics/analytics-events';
import { ReminderState, createDefaultReminderState } from '@/domain/reminders/reminder-state';
import { CalmResponseRecord } from '@/domain/session/session-types';
import { SessionCompletion } from '@/domain/unlock/unlock-service';
import { STORAGE_KEYS } from '@/storage/storage-keys';
import { createId } from '@/utils/dates';

export type MeditationAudioPreferences = {
  narrationEnabled: boolean;
  backgroundAudioEnabled: boolean;
};

export type AppState = {
  userId: string;
  createdAt: string;
  analyticsEvents: AnalyticsEvent[];
  completions: SessionCompletion[];
  calmResponses: CalmResponseRecord[];
  unlockedContentIds: string[];
  reminder: ReminderState;
  meditationAudio: MeditationAudioPreferences;
};

export function createDefaultMeditationAudioPreferences(): MeditationAudioPreferences {
  return {
    narrationEnabled: true,
    backgroundAudioEnabled: true,
  };
}

export function createDefaultAppState(now = new Date().toISOString()): AppState {
  return {
    userId: createId('user'),
    createdAt: now,
    analyticsEvents: [],
    completions: [],
    calmResponses: [],
    unlockedContentIds: [],
    reminder: createDefaultReminderState(),
    meditationAudio: createDefaultMeditationAudioPreferences(),
  };
}

export function normalizeAppState(state: Partial<AppState>): AppState {
  return {
    userId: state.userId ?? createId('user'),
    createdAt: state.createdAt ?? new Date().toISOString(),
    analyticsEvents: state.analyticsEvents ?? [],
    completions: state.completions ?? [],
    calmResponses: state.calmResponses ?? [],
    unlockedContentIds: state.unlockedContentIds ?? [],
    reminder: {
      ...createDefaultReminderState(),
      ...state.reminder,
    },
    meditationAudio: {
      ...createDefaultMeditationAudioPreferences(),
      ...state.meditationAudio,
    },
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
    return normalizeAppState(JSON.parse(raw) as Partial<AppState>);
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
