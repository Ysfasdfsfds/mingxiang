import { useRouter } from 'expo-router';
import React, { useMemo } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';

import { ActionButton } from '@/components/action-button';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { meditationCatalog } from '@/content/sessions/catalog';
import { getDistinctCompletionDays } from '@/domain/unlock/unlock-service';
import { useAppState } from '@/hooks/use-app-state';

export function LibraryScreen() {
  const router = useRouter();
  const { state, isReady } = useAppState();

  const progressDays = useMemo(() => {
    if (!state) {
      return 0;
    }
    return getDistinctCompletionDays(state.completions).length;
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
        <ThemedView type="backgroundElement" style={styles.summaryCard}>
          <ThemedText type="subtitle">内容与进度</ThemedText>
          <ThemedText themeColor="textSecondary">
            你已经在 {progressDays} 个不同日期完成练习。达到 3 个不同日期后，会解锁新的冥想内容。
          </ThemedText>
        </ThemedView>

        {meditationCatalog.map((item) => {
          const unlocked = item.unlockAfterDistinctDays === 0 || state.unlockedContentIds.includes(item.id);
          const remainingDays = Math.max(item.unlockAfterDistinctDays - progressDays, 0);

          return (
            <ThemedView key={item.id} type="backgroundElement" style={styles.card}>
              <View style={styles.cardHeader}>
                <ThemedText type="smallBold">{item.title}</ThemedText>
                <ThemedText type="small" themeColor="textSecondary">
                  {unlocked ? '已解锁' : `还需 ${remainingDays} 个不同日期`}
                </ThemedText>
              </View>
              <ThemedText themeColor="textSecondary">{item.description}</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                {item.durationLabel}
              </ThemedText>
              <ActionButton
                label={unlocked ? '开始这次冥想' : '继续完成练习来解锁'}
                onPress={() => unlocked && router.push({ pathname: '/session', params: { contentId: item.id } })}
                disabled={!unlocked}
                variant={unlocked ? 'primary' : 'secondary'}
              />
            </ThemedView>
          );
        })}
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
  summaryCard: {
    borderRadius: 20,
    padding: Spacing.three,
    gap: Spacing.two,
  },
  card: {
    borderRadius: 20,
    padding: Spacing.three,
    gap: Spacing.two,
  },
  cardHeader: {
    gap: Spacing.one,
  },
});
