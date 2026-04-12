export type ReminderState = {
  status: 'idle' | 'enabled' | 'declined';
  hour: number;
  minute: number;
  notificationId: string | null;
  permissionStatus: 'unknown' | 'granted' | 'denied';
};

export function createDefaultReminderState(): ReminderState {
  return {
    status: 'idle',
    hour: 20,
    minute: 30,
    notificationId: null,
    permissionStatus: 'unknown',
  };
}

export function applyReminderEnabled(
  current: ReminderState,
  params: { hour: number; minute: number; notificationId: string; permissionStatus?: 'granted' }
): ReminderState {
  return {
    ...current,
    status: 'enabled',
    hour: params.hour,
    minute: params.minute,
    notificationId: params.notificationId,
    permissionStatus: params.permissionStatus ?? 'granted',
  };
}

export function applyReminderDeclined(
  current: ReminderState,
  permissionStatus: ReminderState['permissionStatus'] = 'unknown'
): ReminderState {
  return {
    ...current,
    status: 'declined',
    notificationId: null,
    permissionStatus,
  };
}
