import { useRouter } from 'expo-router';
import React, { useEffect, useMemo, useRef } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ActionButton } from '@/components/action-button';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { homeCopy } from '@/content/copy/home-copy';
import { appendAnalyticsEvent, getCalmMetricProgress } from '@/domain/analytics/analytics-service';
import { getDistinctCompletionDays } from '@/domain/unlock/unlock-service';
import { meditationCatalog } from '@/content/sessions/catalog';
import { BoundaryNotice } from '@/features/home/BoundaryNotice';
import { useAppState } from '@/hooks/use-app-state';

export function HomeScreen() {
  const router = useRouter();
  const { state, isReady, updateState } = useAppState();
  const trackedOpen = useRef(false);

  useEffect(() => {
    if (!isReady || !state || trackedOpen.current) {
      return;
    }
    trackedOpen.current = true;
    void updateState((current) => ({
      ...current,
      analyticsEvents: appendAnalyticsEvent(current.analyticsEvents, current.userId, 'app_opened', {
        completions: current.completions.length,
      }),
    }));
  }, [isReady, state, updateState]);

  const calmMetric = useMemo(() => {
    if (!state) {
      return { denominator: 0, numerator: 0, threshold: 6, targetCohortSize: 10 };
    }
    return getCalmMetricProgress(state.analyticsEvents);
  }, [state]);

  const progressDays = useMemo(() => {
    if (!state) {
      return 0;
    }
    return getDistinctCompletionDays(state.completions).length;
  }, [state]);

  const unlockedCount = useMemo(() => {
    if (!state) {
      return 1;
    }
    return meditationCatalog.filter(
      (item) => item.unlockAfterDistinctDays === 0 || state.unlockedContentIds.includes(item.id)
    ).length;
  }, [state]);

  if (!isReady || !state) {
    return (
      <SafeAreaView style={styles.loading}>
        <ActivityIndicator size="large" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.hero}>
          <ThemedText type="smallBold" themeColor="textSecondary">
            {homeCopy.eyebrow}
          </ThemedText>
          <ThemedText type="title" style={styles.title}>
            {homeCopy.title}
          </ThemedText>
          <ThemedText style={styles.subtitle} themeColor="textSecondary">
            {homeCopy.subtitle}
          </ThemedText>
        </View>

        <View style={styles.actions}>
          <ActionButton
            label={homeCopy.primaryCta}
            onPress={() => router.push({ pathname: '/session', params: { contentId: meditationCatalog[0].id } })}
          />
          <ActionButton label={homeCopy.secondaryCta} variant="secondary" onPress={() => router.push('/library')} />
        </View>

        <BoundaryNotice />

        <ThemedView type="backgroundElement" style={styles.card}>
          <ThemedText type="subtitle">今天的进度</ThemedText>
          <ThemedText themeColor="textSecondary">
            已在 {progressDays} 个不同日期完成练习，已解锁 {unlockedCount}/{meditationCatalog.length} 个内容。
          </ThemedText>
        </ThemedView>

        <ThemedView type="backgroundElement" style={styles.card}>
          <ThemedText type="subtitle">V1 验证线</ThemedText>
          <ThemedText themeColor="textSecondary">
            首批 10 个完成第一次冥想的新用户里，需要至少 6 个明确回答“更平静了”。
          </ThemedText>
          <ThemedText>
            当前记录：{calmMetric.numerator}/{calmMetric.denominator}（目标 {calmMetric.threshold}/{calmMetric.targetCohortSize}）
          </ThemedText>
        </ThemedView>

        <ThemedView type="backgroundElement" style={styles.card}>
          <ThemedText type="subtitle">{homeCopy.progressTitle}</ThemedText>
          <ThemedText themeColor="textSecondary">{homeCopy.progressBody}</ThemedText>
        </ThemedView>
      </ScrollView>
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
  content: {
    padding: Spacing.four,
    gap: Spacing.three,
  },
  hero: {
    gap: Spacing.three,
    paddingTop: Spacing.four,
  },
  title: {
    fontSize: 40,
    lineHeight: 48,
  },
  subtitle: {
    fontSize: 17,
    lineHeight: 26,
  },
  actions: {
    gap: Spacing.two,
  },
  card: {
    borderRadius: 20,
    padding: Spacing.three,
    gap: Spacing.two,
  },
});
