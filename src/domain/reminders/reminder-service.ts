import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';

const CHANNEL_ID = 'daily-reminders';

export function configureNotificationPresentation() {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });
}

export async function ensureReminderChannel() {
  if (Platform.OS !== 'android') {
    return;
  }

  await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
    name: 'Daily reminders',
    importance: Notifications.AndroidImportance.DEFAULT,
  });
}

type ReminderPermissionStatus = 'granted' | 'denied' | 'unknown';

type NotificationPermissionSnapshot = {
  granted?: boolean;
  ios?: {
    status?: Notifications.IosAuthorizationStatus;
  };
};

function toReminderPermissionStatus(snapshot: NotificationPermissionSnapshot): ReminderPermissionStatus {
  if (snapshot.granted || snapshot.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL) {
    return 'granted';
  }

  if (snapshot.ios?.status === Notifications.IosAuthorizationStatus.DENIED) {
    return 'denied';
  }

  return 'unknown';
}

export async function requestReminderPermissions(): Promise<ReminderPermissionStatus> {
  await ensureReminderChannel();
  const existing = (await Notifications.getPermissionsAsync()) as NotificationPermissionSnapshot;
  const existingStatus = toReminderPermissionStatus(existing);

  if (existingStatus === 'granted') {
    return existingStatus;
  }

  const requested = (await Notifications.requestPermissionsAsync({
    ios: {
      allowAlert: true,
      allowBadge: false,
      allowSound: false,
    },
  })) as NotificationPermissionSnapshot;

  return toReminderPermissionStatus(requested);
}

export async function scheduleDailyReminder(hour: number, minute: number) {
  await ensureReminderChannel();
  return Notifications.scheduleNotificationAsync({
    content: {
      title: '给自己三分钟，慢一点。',
      body: '回来做一次短冥想，看看今天能不能更平静一点。',
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
      channelId: CHANNEL_ID,
    },
  });
}

export async function cancelReminder(notificationId: string | null) {
  if (!notificationId) {
    return;
  }
  await Notifications.cancelScheduledNotificationAsync(notificationId);
}
