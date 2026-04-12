import { describe, expect, it } from 'vitest';

import { createDefaultReminderState } from '@/domain/reminders/reminder-state';

import { recordCalmResponse, recordMeditationCompletion } from './session-service';

function createState() {
  return {
    userId: 'user-1',
    createdAt: '2026-04-01T00:00:00.000Z',
    analyticsEvents: [],
    completions: [],
    calmResponses: [],
    unlockedContentIds: [],
    reminder: createDefaultReminderState(),
  };
}

describe('session-service', () => {
  it('records the first completion only once and unlocks content on the third distinct day', () => {
    const unlockableContent = [{ id: 'evening-reset', title: '晚间放松', unlockAfterDistinctDays: 3 }];

    const afterFirst = recordMeditationCompletion(createState(), {
      sessionRunId: 'run-1',
      contentId: 'starter-breath',
      unlockableContent,
      completedAt: '2026-04-10T08:00:00.000Z',
    }).state;

    const afterSecond = recordMeditationCompletion(afterFirst, {
      sessionRunId: 'run-2',
      contentId: 'starter-breath',
      unlockableContent,
      completedAt: '2026-04-11T08:00:00.000Z',
    }).state;

    const afterThirdResult = recordMeditationCompletion(afterSecond, {
      sessionRunId: 'run-3',
      contentId: 'starter-breath',
      unlockableContent,
      completedAt: '2026-04-12T08:00:00.000Z',
    });

    expect(afterThirdResult.state.unlockedContentIds).toEqual(['evening-reset']);
    expect(afterThirdResult.unlockResult.progressDays).toBe(3);
    expect(afterThirdResult.state.analyticsEvents.filter((event) => event.name === 'first_meditation_completed')).toHaveLength(1);
    expect(afterThirdResult.state.analyticsEvents.filter((event) => event.name === 'content_unlocked')).toHaveLength(1);
  });

  it('replaces the stored calm response for a session while keeping an event trail', () => {
    const afterSkip = recordCalmResponse(createState(), {
      sessionRunId: 'run-1',
      response: 'skip',
      respondedAt: '2026-04-10T08:10:00.000Z',
    });

    const afterYes = recordCalmResponse(afterSkip, {
      sessionRunId: 'run-1',
      response: 'yes',
      respondedAt: '2026-04-10T08:12:00.000Z',
    });

    expect(afterYes.calmResponses).toEqual([
      {
        sessionRunId: 'run-1',
        response: 'yes',
        respondedAt: '2026-04-10T08:12:00.000Z',
      },
    ]);
    expect(afterYes.analyticsEvents.filter((event) => event.name === 'calm_response_submitted')).toHaveLength(2);
  });
});
