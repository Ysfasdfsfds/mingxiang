import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { ActionButton } from '@/components/action-button';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { meditationCatalog, getMeditationContent } from '@/content/sessions/catalog';
import { recordMeditationCompletion, recordSessionStarted } from '@/domain/session/session-service';
import { useAppState } from '@/hooks/use-app-state';
import { createId } from '@/utils/dates';

export function MeditationPlayerScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ contentId?: string }>();
  const { state, isReady, updateState } = useAppState();
  const content = useMemo(() => getMeditationContent(params.contentId), [params.contentId]);
  const sessionRunId = useRef(createId('session'));
  const started = useRef(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [remainingSeconds, setRemainingSeconds] = useState(content.steps[0]?.seconds ?? 0);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    setStepIndex(0);
    setRemainingSeconds(content.steps[0]?.seconds ?? 0);
    setFinished(false);
    sessionRunId.current = createId('session');
    started.current = false;
  }, [content]);

  useEffect(() => {
    if (!isReady || !state || started.current) {
      return;
    }
    started.current = true;
    void updateState((current) =>
      recordSessionStarted(current, {
        sessionRunId: sessionRunId.current,
        contentId: content.id,
      })
    );
  }, [content.id, isReady, state, updateState]);

  useEffect(() => {
    if (finished || content.steps.length === 0) {
      return;
    }

    const timer = setTimeout(() => {
      setRemainingSeconds((current) => {
        if (current > 1) {
          return current - 1;
        }

        const nextIndex = stepIndex + 1;
        if (nextIndex >= content.steps.length) {
          setFinished(true);
          return 0;
        }

        setStepIndex(nextIndex);
        return content.steps[nextIndex].seconds;
      });
    }, 1000);

    return () => clearTimeout(timer);
  }, [content.steps, finished, stepIndex, remainingSeconds]);

  const totalSteps = content.steps.length;
  const currentStep = content.steps[Math.min(stepIndex, totalSteps - 1)];
  const progress = totalSteps === 0 ? 0 : ((stepIndex + (finished ? 1 : 0)) / totalSteps) * 100;

  if (!isReady || !state) {
    return (
      <SafeAreaView style={styles.loading}>
        <ActivityIndicator size="large" />
      </SafeAreaView>
    );
  }

  const handleFinish = async () => {
    const result = await updateState((current) =>
      recordMeditationCompletion(current, {
        sessionRunId: sessionRunId.current,
        contentId: content.id,
        unlockableContent: meditationCatalog.filter((item) => item.unlockAfterDistinctDays > 0),
      }).state
    );
    const newlyUnlockedIds = result.analyticsEvents
      .filter((event) => event.name === 'content_unlocked')
      .slice(-2)
      .map((event) => String(event.payload.contentId));

    router.replace({
      pathname: '/completion',
      params: {
        sessionRunId: sessionRunId.current,
        contentId: content.id,
        unlocked: newlyUnlockedIds.join(','),
      },
    });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <ThemedText type="subtitle">{content.title}</ThemedText>
        <ThemedText themeColor="textSecondary">{content.description}</ThemedText>
        <ThemedText type="smallBold" themeColor="textSecondary">
          第 {Math.min(stepIndex + 1, totalSteps)} / {totalSteps} 段 · 预计 {content.durationLabel}
        </ThemedText>

        <ThemedView type="backgroundElement" style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${progress}%` }]} />
        </ThemedView>

        <ThemedView type="backgroundElement" style={styles.stepCard}>
          <ThemedText>{currentStep?.text}</ThemedText>
          {!finished && (
            <ThemedText type="small" themeColor="textSecondary">
              这一段还剩 {remainingSeconds} 秒
            </ThemedText>
          )}
          {finished && (
            <ThemedText type="smallBold" themeColor="textSecondary">
              这次练习已经完成，准备记录你的感受。
            </ThemedText>
          )}
        </ThemedView>

        <View style={styles.actions}>
          <ActionButton label={finished ? '完成这次冥想' : '正在引导中…'} onPress={handleFinish} disabled={!finished} />
          {!finished && (
            <ActionButton
              label="跳到最后一段"
              variant="secondary"
              onPress={() => {
                setStepIndex(totalSteps - 1);
                setRemainingSeconds(content.steps[totalSteps - 1]?.seconds ?? 0);
              }}
            />
          )}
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
  progressTrack: {
    height: 12,
    borderRadius: 999,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#3C87F7',
  },
  stepCard: {
    borderRadius: 20,
    padding: Spacing.four,
    gap: Spacing.three,
    minHeight: 220,
    justifyContent: 'center',
  },
  actions: {
    gap: Spacing.two,
    marginTop: 'auto',
  },
});
