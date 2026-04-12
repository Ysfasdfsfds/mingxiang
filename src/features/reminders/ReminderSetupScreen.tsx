import { useRouter } from 'expo-router';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { ActionButton } from '@/components/action-button';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { appendAnalyticsEvent } from '@/domain/analytics/analytics-service';
import { applyReminderDeclined, applyReminderEnabled } from '@/domain/reminders/reminder-state';
import { cancelReminder, requestReminderPermissions, scheduleDailyReminder } from '@/domain/reminders/reminder-service';
import { useAppState } from '@/hooks/use-app-state';
import { minutesToLabel } from '@/utils/dates';

const presetTimes = [
  { hour: 8, minute: 0 },
  { hour: 20, minute: 30 },
  { hour: 22, minute: 0 },
];

export function ReminderSetupScreen() {
  const router = useRouter();
  const { state, isReady, updateState } = useAppState();
  const tracked = useRef(false);
  const [selected, setSelected] = useState({ hour: 20, minute: 30 });
  const [statusText, setStatusText] = useState('');

  useEffect(() => {
    if (!isReady || !state || tracked.current) {
      return;
    }
    tracked.current = true;
    setSelected({ hour: state.reminder.hour, minute: state.reminder.minute });
    void updateState((current) => ({
      ...current,
      analyticsEvents: appendAnalyticsEvent(current.analyticsEvents, current.userId, 'reminder_prompt_shown', {
        currentStatus: current.reminder.status,
      }),
    }));
  }, [isReady, state, updateState]);

  const reminderLabel = useMemo(() => minutesToLabel(selected.hour, selected.minute), [selected.hour, selected.minute]);

  if (!isReady || !state) {
    return (
      <SafeAreaView style={styles.loading}>
        <ActivityIndicator size="large" />
      </SafeAreaView>
    );
  }

  const handleEnable = async () => {
    const permissionStatus = await requestReminderPermissions();
    if (permissionStatus !== 'granted') {
      setStatusText('系统没有授予提醒权限，你仍然可以继续使用应用。');
      await updateState((current) => ({
        ...current,
        reminder: applyReminderDeclined(current.reminder, 'denied'),
        analyticsEvents: appendAnalyticsEvent(current.analyticsEvents, current.userId, 'reminder_declined', {
          reason: 'permission_denied',
        }),
      }));
      return;
    }

    if (state.reminder.notificationId) {
      await cancelReminder(state.reminder.notificationId);
    }
    const notificationId = await scheduleDailyReminder(selected.hour, selected.minute);
    setStatusText(`已设置每天 ${reminderLabel} 提醒你回来练习。`);
    await updateState((current) => ({
      ...current,
      reminder: applyReminderEnabled(current.reminder, {
        hour: selected.hour,
        minute: selected.minute,
        notificationId,
      }),
      analyticsEvents: appendAnalyticsEvent(current.analyticsEvents, current.userId, 'reminder_enabled', {
        hour: selected.hour,
        minute: selected.minute,
      }),
    }));
  };

  const handleDecline = async () => {
    if (state.reminder.notificationId) {
      await cancelReminder(state.reminder.notificationId);
    }
    setStatusText('已记录你暂时不想开启提醒。');
    await updateState((current) => ({
      ...current,
      reminder: applyReminderDeclined(current.reminder, current.reminder.permissionStatus),
      analyticsEvents: appendAnalyticsEvent(current.analyticsEvents, current.userId, 'reminder_declined', {
        reason: 'user_choice',
      }),
    }));
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <ThemedText type="subtitle">每日提醒</ThemedText>
        <ThemedText themeColor="textSecondary">
          完成一次练习后，为明天留一个固定时间。是否开启不会影响你今天的记录与解锁进度。
        </ThemedText>

        <ThemedView type="backgroundElement" style={styles.card}>
          <ThemedText type="smallBold">选择提醒时间</ThemedText>
          <View style={styles.timeOptions}>
            {presetTimes.map((item) => {
              const active = item.hour === selected.hour && item.minute === selected.minute;
              return (
                <ActionButton
                  key={`${item.hour}:${item.minute}`}
                  label={minutesToLabel(item.hour, item.minute)}
                  variant={active ? 'primary' : 'secondary'}
                  onPress={() => setSelected(item)}
                  style={styles.timeButton}
                />
              );
            })}
          </View>
        </ThemedView>

        <ThemedView type="backgroundElement" style={styles.card}>
          <ThemedText type="smallBold">当前选择</ThemedText>
          <ThemedText themeColor="textSecondary">每天 {reminderLabel}</ThemedText>
          {statusText ? <ThemedText themeColor="textSecondary">{statusText}</ThemedText> : null}
        </ThemedView>

        <View style={styles.actions}>
          <ActionButton label="开启每日提醒" onPress={handleEnable} />
          <ActionButton label="暂时不用" variant="secondary" onPress={handleDecline} />
          <ActionButton label="查看内容与进度" variant="secondary" onPress={() => router.push('/library')} />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    flex: 1,
    padding: Spacing.four,
    gap: Spacing.three,
  },
  card: {
    borderRadius: 20,
    padding: Spacing.three,
    gap: Spacing.two,
  },
  timeOptions: {
    gap: Spacing.two,
  },
  timeButton: {
    width: '100%',
  },
  actions: {
    gap: Spacing.two,
    marginTop: 'auto',
  },
});
