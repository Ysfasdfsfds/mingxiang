import { AnalyticsEvent, AnalyticsEventName, AnalyticsPayload } from '@/domain/analytics/analytics-events';
import { createId } from '@/utils/dates';

export function createAnalyticsEvent(
  userId: string,
  name: AnalyticsEventName,
  payload: AnalyticsPayload = {},
  timestamp = new Date().toISOString()
): AnalyticsEvent {
  return {
    id: createId(name),
    userId,
    name,
    timestamp,
    payload,
  };
}

export function appendAnalyticsEvent(
  events: AnalyticsEvent[],
  userId: string,
  name: AnalyticsEventName,
  payload: AnalyticsPayload = {},
  timestamp?: string
) {
  return [...events, createAnalyticsEvent(userId, name, payload, timestamp)];
}

export function getFirstMeditationCohort(events: AnalyticsEvent[], limit = 10) {
  const seen = new Set<string>();
  return events
    .filter((event) => event.name === 'first_meditation_completed')
    .sort((left, right) => left.timestamp.localeCompare(right.timestamp))
    .filter((event) => {
      if (seen.has(event.userId)) {
        return false;
      }
      seen.add(event.userId);
      return true;
    })
    .slice(0, limit)
    .map((event) => event.userId);
}

export function getCalmResponseSummary(events: AnalyticsEvent[], cohortUserIds: string[]) {
  const cohort = new Set(cohortUserIds);
  const yesUsers = new Set<string>();
  const noUsers = new Set<string>();
  const skipUsers = new Set<string>();

  events
    .filter((event) => event.name === 'calm_response_submitted' && cohort.has(event.userId))
    .sort((left, right) => left.timestamp.localeCompare(right.timestamp))
    .forEach((event) => {
      const response = event.payload.response;
      if (response === 'yes') {
        yesUsers.add(event.userId);
        noUsers.delete(event.userId);
        skipUsers.delete(event.userId);
      } else if (response === 'no') {
        noUsers.add(event.userId);
        yesUsers.delete(event.userId);
        skipUsers.delete(event.userId);
      } else if (response === 'skip') {
        skipUsers.add(event.userId);
        yesUsers.delete(event.userId);
        noUsers.delete(event.userId);
      }
    });

  return {
    denominator: cohortUserIds.length,
    numerator: yesUsers.size,
    yesUsers: [...yesUsers],
    noUsers: [...noUsers],
    skipUsers: [...skipUsers],
  };
}

export function getCalmMetricProgress(events: AnalyticsEvent[]) {
  const cohort = getFirstMeditationCohort(events);
  const summary = getCalmResponseSummary(events, cohort);
  return {
    ...summary,
    threshold: 6,
    targetCohortSize: 10,
  };
}
