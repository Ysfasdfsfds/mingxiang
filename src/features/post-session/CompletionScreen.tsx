import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useMemo, useRef } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { ActionButton } from '@/components/action-button';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { appendAnalyticsEvent } from '@/domain/analytics/analytics-service';
import { completionCopy } from '@/content/copy/completion-copy';
import { recordCalmResponse } from '@/domain/session/session-service';
import { CalmResponse } from '@/domain/session/session-types';
import { meditationCatalog } from '@/content/sessions/catalog';
import { CalmPrompt } from '@/features/post-session/CalmPrompt';
import { SupportNote } from '@/features/post-session/SupportNote';
import { useAppState } from '@/hooks/use-app-state';

export function CompletionScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ sessionRunId?: string; unlocked?: string }>();
  const { state, isReady, updateState } = useAppState();
  const trackedPrompt = useRef(false);

  useEffect(() => {
    if (!isReady || !state || trackedPrompt.current || !params.sessionRunId) {
      return;
    }
    trackedPrompt.current = true;
    void updateState((current) => ({
      ...current,
      analyticsEvents: appendAnalyticsEvent(current.analyticsEvents, current.userId, 'calm_prompt_shown', {
        sessionRunId: params.sessionRunId ?? '',
      }),
    }));
  }, [isReady, params.sessionRunId, state, updateState]);

  const response = useMemo(() => {
    if (!state || !params.sessionRunId) {
      return undefined;
    }
    return state.calmResponses.find((item) => item.sessionRunId === params.sessionRunId)?.response;
  }, [params.sessionRunId, state]);

  const unlockedTitles = useMemo(() => {
    const ids = (params.unlocked ?? '').split(',').filter(Boolean);
    return meditationCatalog.filter((item) => ids.includes(item.id)).map((item) => item.title);
  }, [params.unlocked]);

  if (!isReady || !state) {
    return (
      <SafeAreaView style={styles.loading}>
        <ActivityIndicator size="large" />
      </SafeAreaView>
    );
  }

  const handleSelect = async (nextResponse: CalmResponse) => {
    if (!params.sessionRunId) {
      return;
    }
    await updateState((current) =>
      recordCalmResponse(current, {
        sessionRunId: params.sessionRunId ?? '',
        response: nextResponse,
      })
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <ThemedText type="subtitle">{completionCopy.title}</ThemedText>
        <ThemedText themeColor="textSecondary">{completionCopy.subtitle}</ThemedText>

        {unlockedTitles.length > 0 && (
          <ThemedView type="backgroundElement" style={styles.card}>
            <ThemedText type="smallBold">你刚解锁了新内容</ThemedText>
            <ThemedText themeColor="textSecondary">{unlockedTitles.join('、')}</ThemedText>
          </ThemedView>
        )}

        <ThemedView type="backgroundElement" style={styles.card}>
          {!response ? (
            <CalmPrompt onSelect={handleSelect} />
          ) : (
            <>
              <ThemedText type="smallBold">已记录你的回答</ThemedText>
              <ThemedText themeColor="textSecondary">
                {response === 'yes'
                  ? '太好了，愿你把这份平静继续带进今天。'
                  : response === 'no'
                    ? '没关系，冥想不是每次都会立刻见效，慢慢来就好。'
                    : '已记为跳过；即使没有回答，你的首次完成记录仍然会被保留。'}
              </ThemedText>
            </>
          )}
        </ThemedView>

        <SupportNote />

        <View style={styles.actions}>
          <ActionButton label={completionCopy.reminderTitle} onPress={() => router.push('/reminder')} disabled={!response} />
          <ActionButton label="查看内容与进度" variant="secondary" onPress={() => router.push('/library')} disabled={!response} />
          <ActionButton label="回到首页" variant="secondary" onPress={() => router.replace('/')} />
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
  actions: {
    gap: Spacing.two,
    marginTop: 'auto',
  },
});
