import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import React, { useEffect } from 'react';
import { useColorScheme } from 'react-native';

import { configureNotificationPresentation } from '@/domain/reminders/reminder-service';
import { AppStateProvider } from '@/hooks/use-app-state';

export default function RootLayout() {
  const colorScheme = useColorScheme();

  useEffect(() => {
    configureNotificationPresentation();
  }, []);

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <AppStateProvider>
        <Stack>
          <Stack.Screen name="index" options={{ title: '明想', headerShown: false }} />
          <Stack.Screen name="session" options={{ title: '引导冥想', presentation: 'card' }} />
          <Stack.Screen name="completion" options={{ title: '完成这次练习' }} />
          <Stack.Screen name="reminder" options={{ title: '每日提醒' }} />
          <Stack.Screen name="library" options={{ title: '内容与进度' }} />
        </Stack>
      </AppStateProvider>
    </ThemeProvider>
  );
}
