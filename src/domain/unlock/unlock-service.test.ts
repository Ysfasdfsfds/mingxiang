import { describe, expect, it } from 'vitest';

import { evaluateUnlocks } from './unlock-service';

describe('unlock-service', () => {
  it('counts distinct local days and unlocks content once the threshold is met', () => {
    const result = evaluateUnlocks(
      [
        { sessionRunId: 'run-1', contentId: 'starter-breath', completedAt: '2026-04-10T08:00:00.000Z', localDate: '2026-04-10' },
        { sessionRunId: 'run-2', contentId: 'starter-breath', completedAt: '2026-04-10T12:00:00.000Z', localDate: '2026-04-10' },
        { sessionRunId: 'run-3', contentId: 'starter-breath', completedAt: '2026-04-11T08:00:00.000Z', localDate: '2026-04-11' },
        { sessionRunId: 'run-4', contentId: 'starter-breath', completedAt: '2026-04-12T08:00:00.000Z', localDate: '2026-04-12' },
      ],
      [
        { id: 'evening-reset', title: '晚间放松', unlockAfterDistinctDays: 3 },
        { id: 'longer-reset', title: '更长冥想', unlockAfterDistinctDays: 5 },
      ],
      ['starter-breath']
    );

    expect(result.distinctDays).toEqual(['2026-04-10', '2026-04-11', '2026-04-12']);
    expect(result.progressDays).toBe(3);
    expect(result.newlyUnlockedIds).toEqual(['evening-reset']);
    expect(result.unlockedContentIds).toEqual(['starter-breath', 'evening-reset']);
  });

  it('does not re-unlock content that was already unlocked earlier', () => {
    const result = evaluateUnlocks(
      [
        { sessionRunId: 'run-1', contentId: 'starter-breath', completedAt: '2026-04-10T08:00:00.000Z', localDate: '2026-04-10' },
        { sessionRunId: 'run-2', contentId: 'starter-breath', completedAt: '2026-04-11T08:00:00.000Z', localDate: '2026-04-11' },
        { sessionRunId: 'run-3', contentId: 'starter-breath', completedAt: '2026-04-12T08:00:00.000Z', localDate: '2026-04-12' },
        { sessionRunId: 'run-4', contentId: 'starter-breath', completedAt: '2026-04-13T08:00:00.000Z', localDate: '2026-04-13' },
      ],
      [{ id: 'evening-reset', title: '晚间放松', unlockAfterDistinctDays: 3 }],
      ['evening-reset']
    );

    expect(result.newlyUnlockedIds).toEqual([]);
    expect(result.unlockedContentIds).toEqual(['evening-reset']);
  });
});
