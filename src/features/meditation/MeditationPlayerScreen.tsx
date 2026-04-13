import { setAudioModeAsync, useAudioPlayer } from 'expo-audio';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as Speech from 'expo-speech';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Platform, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ActionButton } from '@/components/action-button';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { meditationCatalog, getMeditationContent } from '@/content/sessions/catalog';
import { recordMeditationCompletion, recordSessionStarted } from '@/domain/session/session-service';
import { useAppState } from '@/hooks/use-app-state';
import { createId } from '@/utils/dates';

const AMBIENT_AUDIO_SOURCE = require('@/assets/audio/warm-ambient-bed.wav');
const AMBIENT_VOLUME = 0.62;
const AMBIENT_DUCKED_VOLUME = 0.28;
const NARRATION_RATE = Platform.OS === 'android' ? 0.58 : 0.52;
const NARRATION_PITCH = 1.0;

type SpeechVoice = Awaited<ReturnType<typeof Speech.getAvailableVoicesAsync>>[number];

function pickPreferredNarrationVoice(voices: SpeechVoice[]) {
  return [...voices]
    .filter((voice) => voice.language.toLowerCase().startsWith('zh'))
    .sort((left, right) => {
      const score = (voice: SpeechVoice) => {
        let total = 0;
        if (voice.language.toLowerCase() === 'zh-cn') {
          total += 4;
        } else if (voice.language.toLowerCase().startsWith('zh')) {
          total += 2;
        }
        if (voice.quality === Speech.VoiceQuality.Enhanced) {
          total += 2;
        }
        return total;
      };

      return score(right) - score(left);
    })[0]?.identifier;
}

export function MeditationPlayerScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ contentId?: string }>();
  const { state, isReady, updateState } = useAppState();
  const content = useMemo(() => getMeditationContent(params.contentId), [params.contentId]);
  const ambientPlayer = useAudioPlayer(AMBIENT_AUDIO_SOURCE);
  const sessionRunId = useRef(createId('session'));
  const started = useRef(false);
  const spokenStepKey = useRef<string | null>(null);
  const preferredVoiceRef = useRef<string | undefined>(undefined);
  const backgroundAudioEnabledRef = useRef(true);
  const narrationEnabledRef = useRef(true);
  const finishedRef = useRef(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [remainingSeconds, setRemainingSeconds] = useState(content.steps[0]?.seconds ?? 0);
  const [finished, setFinished] = useState(false);
  const [webAudioUnlocked, setWebAudioUnlocked] = useState(Platform.OS !== 'web');

  const totalSteps = content.steps.length;
  const currentStep = content.steps[Math.min(stepIndex, totalSteps - 1)];
  const progress = totalSteps === 0 ? 0 : ((stepIndex + (finished ? 1 : 0)) / totalSteps) * 100;
  const narrationEnabled = state?.meditationAudio.narrationEnabled ?? true;
  const backgroundAudioEnabled = state?.meditationAudio.backgroundAudioEnabled ?? true;

  const syncAmbientVolume = useCallback(
    (ducked = false) => {
      if (!backgroundAudioEnabledRef.current || finishedRef.current) {
        ambientPlayer.volume = 0;
        return;
      }

      ambientPlayer.volume = ducked ? AMBIENT_DUCKED_VOLUME : AMBIENT_VOLUME;
    },
    [ambientPlayer]
  );

  useEffect(() => {
    backgroundAudioEnabledRef.current = backgroundAudioEnabled;
  }, [backgroundAudioEnabled]);

  useEffect(() => {
    narrationEnabledRef.current = narrationEnabled;
  }, [narrationEnabled]);

  useEffect(() => {
    finishedRef.current = finished;
  }, [finished]);

  useEffect(() => {
    ambientPlayer.loop = true;
    ambientPlayer.volume = 0;
    void setAudioModeAsync({
      playsInSilentMode: true,
      interruptionMode: 'duckOthers',
      shouldPlayInBackground: false,
      allowsRecording: false,
      shouldRouteThroughEarpiece: false,
    });

    let active = true;
    void Speech.getAvailableVoicesAsync()
      .then((voices) => {
        if (!active) {
          return;
        }
        preferredVoiceRef.current = pickPreferredNarrationVoice(voices);
      })
      .catch(() => undefined);

    return () => {
      active = false;
      void Speech.stop();
      ambientPlayer.pause();
      void ambientPlayer.seekTo(0).catch(() => undefined);
    };
  }, [ambientPlayer]);

  useEffect(() => {
    setStepIndex(0);
    setRemainingSeconds(content.steps[0]?.seconds ?? 0);
    setFinished(false);
    setWebAudioUnlocked(Platform.OS !== 'web');
    sessionRunId.current = createId('session');
    started.current = false;
    spokenStepKey.current = null;
    void Speech.stop();
    ambientPlayer.pause();
    void ambientPlayer.seekTo(0).catch(() => undefined);
  }, [ambientPlayer, content.id, content.steps]);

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

  useEffect(() => {
    if (finished || !backgroundAudioEnabled || (Platform.OS === 'web' && !webAudioUnlocked)) {
      ambientPlayer.pause();
      ambientPlayer.volume = 0;
      return;
    }

    syncAmbientVolume(false);
    ambientPlayer.play();
  }, [ambientPlayer, backgroundAudioEnabled, finished, syncAmbientVolume, webAudioUnlocked]);

  useEffect(() => {
    if (narrationEnabled) {
      return;
    }

    spokenStepKey.current = null;
    void Speech.stop().finally(() => {
      syncAmbientVolume(false);
    });
  }, [narrationEnabled, syncAmbientVolume]);

  useEffect(() => {
    if (!currentStep || finished || !narrationEnabled) {
      return;
    }

    const nextStepKey = `${content.id}:${currentStep.id}:${stepIndex}`;
    if (spokenStepKey.current === nextStepKey) {
      return;
    }

    spokenStepKey.current = nextStepKey;
    void Speech.stop().finally(() => {
      if (!narrationEnabledRef.current || finishedRef.current) {
        syncAmbientVolume(false);
        return;
      }

      syncAmbientVolume(true);
      Speech.speak(currentStep.narrationText ?? currentStep.text, {
        language: 'zh-CN',
        voice: preferredVoiceRef.current,
        pitch: NARRATION_PITCH,
        rate: NARRATION_RATE,
        volume: 1,
        useApplicationAudioSession: false,
        onDone: () => syncAmbientVolume(false),
        onStopped: () => syncAmbientVolume(false),
        onError: () => syncAmbientVolume(false),
      });
    });
  }, [content.id, currentStep, finished, narrationEnabled, stepIndex, syncAmbientVolume]);

  if (!isReady || !state) {
    return (
      <SafeAreaView style={styles.loading}>
        <ActivityIndicator size="large" />
      </SafeAreaView>
    );
  }

  const handleFinish = async () => {
    void Speech.stop();
    ambientPlayer.pause();
    ambientPlayer.volume = 0;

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

  const handleSkipToLast = () => {
    void Speech.stop();
    spokenStepKey.current = null;
    setStepIndex(totalSteps - 1);
    setRemainingSeconds(content.steps[totalSteps - 1]?.seconds ?? 0);
  };

  const unlockWebBackgroundAudio = () => {
    if (Platform.OS !== 'web') {
      return;
    }

    setWebAudioUnlocked(true);
    syncAmbientVolume(false);
    ambientPlayer.play();
  };

  const toggleNarration = async () => {
    await updateState((current) => ({
      ...current,
      meditationAudio: {
        ...current.meditationAudio,
        narrationEnabled: !current.meditationAudio.narrationEnabled,
      },
    }));
  };

  const toggleBackgroundAudio = async () => {
    const willEnable = !backgroundAudioEnabled;
    if (willEnable && Platform.OS === 'web') {
      unlockWebBackgroundAudio();
    }

    await updateState((current) => ({
      ...current,
      meditationAudio: {
        ...current.meditationAudio,
        backgroundAudioEnabled: !current.meditationAudio.backgroundAudioEnabled,
      },
    }));
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <ThemedText type="subtitle">{content.title}</ThemedText>
        <ThemedText themeColor="textSecondary">{content.description}</ThemedText>
        <ThemedText type="smallBold" themeColor="textSecondary">
          第 {Math.min(stepIndex + 1, totalSteps)} / {totalSteps} 段 · 预计 {content.durationLabel}
        </ThemedText>

        <ThemedView type="backgroundElement" style={styles.audioCard}>
          <ThemedText type="smallBold">陪伴式音频</ThemedText>
          <ThemedText themeColor="textSecondary">
            文案会以更慢、更温柔的语速朗读，背景音会在朗读时自动降低一点。
          </ThemedText>
          <View style={styles.audioActions}>
            <ActionButton
              label={`语音朗读：${narrationEnabled ? '开' : '关'}`}
              onPress={toggleNarration}
              variant={narrationEnabled ? 'primary' : 'secondary'}
              style={styles.audioActionButton}
            />
            <ActionButton
              label={`背景音：${backgroundAudioEnabled ? '开' : '关'}`}
              onPress={toggleBackgroundAudio}
              variant={backgroundAudioEnabled ? 'primary' : 'secondary'}
              style={styles.audioActionButton}
            />
          </View>
          <ThemedText type="small" themeColor="textSecondary">
            如果当前设备处于静音，部分机型上的语音朗读可能不会播放出来。
          </ThemedText>
          {Platform.OS === 'web' && backgroundAudioEnabled && !webAudioUnlocked && !finished && (
            <ActionButton label="轻触开启背景音" variant="secondary" onPress={unlockWebBackgroundAudio} />
          )}
        </ThemedView>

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
          {!finished && <ActionButton label="跳到最后一段" variant="secondary" onPress={handleSkipToLast} />}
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
  audioCard: {
    borderRadius: 20,
    padding: Spacing.three,
    gap: Spacing.two,
  },
  audioActions: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  audioActionButton: {
    flex: 1,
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
