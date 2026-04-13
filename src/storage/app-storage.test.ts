import { describe, expect, it, vi } from 'vitest';

import { createDefaultReminderState } from '@/domain/reminders/reminder-state';

import { createDefaultAppState, normalizeAppState } from './app-storage';

vi.mock('@react-native-async-storage/async-storage', () => ({
  default: {
    getItem: vi.fn(),
    setItem: vi.fn(),
  },
}));

describe('app-storage', () => {
  it('enables meditation narration and background audio by default', () => {
    const state = createDefaultAppState('2026-04-13T08:00:00.000Z');

    expect(state.createdAt).toBe('2026-04-13T08:00:00.000Z');
    expect(state.meditationAudio).toEqual({
      narrationEnabled: true,
      backgroundAudioEnabled: true,
    });
  });

  it('fills in missing meditation audio preferences when loading saved state', () => {
    const state = normalizeAppState({
      userId: 'user-1',
      createdAt: '2026-04-13T08:00:00.000Z',
      analyticsEvents: [],
      completions: [],
      calmResponses: [],
      unlockedContentIds: [],
      reminder: createDefaultReminderState(),
    });

    expect(state.meditationAudio).toEqual({
      narrationEnabled: true,
      backgroundAudioEnabled: true,
    });
  });
});
