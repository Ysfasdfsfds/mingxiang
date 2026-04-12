import { describe, expect, it } from 'vitest';

import { applyReminderDeclined, applyReminderEnabled, createDefaultReminderState } from './reminder-state';

describe('reminder-state', () => {
  it('starts from the default nightly reminder preference', () => {
    expect(createDefaultReminderState()).toEqual({
      status: 'idle',
      hour: 20,
      minute: 30,
      notificationId: null,
      permissionStatus: 'unknown',
    });
  });

  it('stores the selected reminder schedule when reminders are enabled', () => {
    const next = applyReminderEnabled(createDefaultReminderState(), {
      hour: 8,
      minute: 0,
      notificationId: 'notification-1',
    });

    expect(next).toEqual({
      status: 'enabled',
      hour: 8,
      minute: 0,
      notificationId: 'notification-1',
      permissionStatus: 'granted',
    });
  });

  it('clears the scheduled notification when the user declines reminders later', () => {
    const enabled = applyReminderEnabled(createDefaultReminderState(), {
      hour: 20,
      minute: 30,
      notificationId: 'notification-2',
    });

    const declined = applyReminderDeclined(enabled, 'granted');

    expect(declined).toEqual({
      status: 'declined',
      hour: 20,
      minute: 30,
      notificationId: null,
      permissionStatus: 'granted',
    });
  });
});
