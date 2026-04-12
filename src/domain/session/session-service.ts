import { appendAnalyticsEvent } from '@/domain/analytics/analytics-service';
import { CalmResponse, CalmResponseRecord } from '@/domain/session/session-types';
import { AppState } from '@/storage/app-storage';
import { normalizeLocalDateKey } from '@/utils/dates';
import { SessionCompletion, UnlockableContent, evaluateUnlocks } from '@/domain/unlock/unlock-service';

export function recordSessionStarted(
  state: AppState,
  params: { sessionRunId: string; contentId: string; startedAt?: string }
): AppState {
  return {
    ...state,
    analyticsEvents: appendAnalyticsEvent(state.analyticsEvents, state.userId, 'session_started', {
      sessionRunId: params.sessionRunId,
      contentId: params.contentId,
    }, params.startedAt),
  };
}

export function recordMeditationCompletion(
  state: AppState,
  params: {
    sessionRunId: string;
    contentId: string;
    unlockableContent: UnlockableContent[];
    completedAt?: string;
  }
) {
  const completedAt = params.completedAt ?? new Date().toISOString();
  const baseCompletions = state.completions.filter((item) => item.sessionRunId !== params.sessionRunId);
  const completion: SessionCompletion = {
    sessionRunId: params.sessionRunId,
    contentId: params.contentId,
    completedAt,
    localDate: normalizeLocalDateKey(completedAt),
  };
  const completions = [...baseCompletions, completion];
  const eventsAfterCompletion = appendAnalyticsEvent(
    state.analyticsEvents,
    state.userId,
    'meditation_completed',
    {
      sessionRunId: params.sessionRunId,
      contentId: params.contentId,
      localDate: completion.localDate,
    },
    completedAt
  );
  const firstCompletionSeen = baseCompletions.length > 0;
  const eventsAfterFirst = firstCompletionSeen
    ? eventsAfterCompletion
    : appendAnalyticsEvent(eventsAfterCompletion, state.userId, 'first_meditation_completed', {
        sessionRunId: params.sessionRunId,
        contentId: params.contentId,
        localDate: completion.localDate,
      }, completedAt);

  const unlockResult = evaluateUnlocks(completions, params.unlockableContent, state.unlockedContentIds);
  let analyticsEvents = appendAnalyticsEvent(
    eventsAfterFirst,
    state.userId,
    'unlock_progress_updated',
    {
      progressDays: unlockResult.progressDays,
      newlyUnlockedCount: unlockResult.newlyUnlockedIds.length,
    },
    completedAt
  );

  unlockResult.newlyUnlockedIds.forEach((contentId) => {
    analyticsEvents = appendAnalyticsEvent(analyticsEvents, state.userId, 'content_unlocked', { contentId }, completedAt);
  });

  return {
    state: {
      ...state,
      completions,
      unlockedContentIds: unlockResult.unlockedContentIds,
      analyticsEvents,
    },
    unlockResult,
  };
}

export function recordCalmResponse(
  state: AppState,
  params: { sessionRunId: string; response: CalmResponse; respondedAt?: string }
): AppState {
  const respondedAt = params.respondedAt ?? new Date().toISOString();
  const nextResponse: CalmResponseRecord = {
    sessionRunId: params.sessionRunId,
    response: params.response,
    respondedAt,
  };

  return {
    ...state,
    calmResponses: [
      ...state.calmResponses.filter((item) => item.sessionRunId !== params.sessionRunId),
      nextResponse,
    ],
    analyticsEvents: appendAnalyticsEvent(
      state.analyticsEvents,
      state.userId,
      'calm_response_submitted',
      {
        sessionRunId: params.sessionRunId,
        response: params.response,
      },
      respondedAt
    ),
  };
}
