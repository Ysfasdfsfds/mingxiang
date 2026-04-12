export type AnalyticsEventName =
  | 'app_opened'
  | 'session_started'
  | 'meditation_completed'
  | 'first_meditation_completed'
  | 'calm_prompt_shown'
  | 'calm_response_submitted'
  | 'reminder_prompt_shown'
  | 'reminder_enabled'
  | 'reminder_declined'
  | 'unlock_progress_updated'
  | 'content_unlocked';

export type AnalyticsPayload = Record<string, string | number | boolean | null>;

export type AnalyticsEvent = {
  id: string;
  name: AnalyticsEventName;
  userId: string;
  timestamp: string;
  payload: AnalyticsPayload;
};
