import { describe, expect, it } from 'vitest';

import {
  createAnalyticsEvent,
  getCalmMetricProgress,
  getCalmResponseSummary,
  getFirstMeditationCohort,
} from './analytics-service';

describe('analytics-service', () => {
  it('builds the first-meditation cohort in timestamp order without duplicates', () => {
    const cohort = getFirstMeditationCohort(
      [
        createAnalyticsEvent('user-2', 'first_meditation_completed', {}, '2026-04-02T08:00:00.000Z'),
        createAnalyticsEvent('user-1', 'first_meditation_completed', {}, '2026-04-01T08:00:00.000Z'),
        createAnalyticsEvent('user-1', 'first_meditation_completed', {}, '2026-04-03T08:00:00.000Z'),
        createAnalyticsEvent('user-3', 'meditation_completed', {}, '2026-04-01T09:00:00.000Z'),
      ],
      2
    );

    expect(cohort).toEqual(['user-1', 'user-2']);
  });

  it('keeps skipped and missing calm responses inside the denominator', () => {
    const summary = getCalmResponseSummary(
      [
        createAnalyticsEvent('user-1', 'calm_response_submitted', { response: 'no' }, '2026-04-01T08:00:00.000Z'),
        createAnalyticsEvent('user-1', 'calm_response_submitted', { response: 'yes' }, '2026-04-01T08:05:00.000Z'),
        createAnalyticsEvent('user-2', 'calm_response_submitted', { response: 'skip' }, '2026-04-01T08:10:00.000Z'),
      ],
      ['user-1', 'user-2', 'user-3']
    );

    expect(summary.denominator).toBe(3);
    expect(summary.numerator).toBe(1);
    expect(summary.yesUsers).toEqual(['user-1']);
    expect(summary.noUsers).toEqual([]);
    expect(summary.skipUsers).toEqual(['user-2']);
  });

  it('reports fixed calm metric thresholds from canonical analytics events', () => {
    const progress = getCalmMetricProgress([
      createAnalyticsEvent('user-1', 'first_meditation_completed', {}, '2026-04-01T08:00:00.000Z'),
      createAnalyticsEvent('user-1', 'calm_response_submitted', { response: 'yes' }, '2026-04-01T08:05:00.000Z'),
    ]);

    expect(progress.denominator).toBe(1);
    expect(progress.numerator).toBe(1);
    expect(progress.threshold).toBe(6);
    expect(progress.targetCohortSize).toBe(10);
  });
});
