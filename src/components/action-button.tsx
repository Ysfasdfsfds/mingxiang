import React from 'react';
import { Pressable, StyleSheet, ViewStyle } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type ActionButtonProps = {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary';
  disabled?: boolean;
  style?: ViewStyle;
};

export function ActionButton({ label, onPress, variant = 'primary', disabled, style }: ActionButtonProps) {
  const theme = useTheme();
  const isPrimary = variant === 'primary';

  return (
    <Pressable onPress={onPress} disabled={disabled}>
      <ThemedView
        style={[
          styles.button,
          {
            backgroundColor: isPrimary ? '#3C87F7' : theme.backgroundElement,
            opacity: disabled ? 0.5 : 1,
          },
          style,
        ]}>
        <ThemedText style={[styles.label, isPrimary && styles.primaryLabel]}>{label}</ThemedText>
      </ThemedView>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 52,
    borderRadius: 18,
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.three,
    justifyContent: 'center',
    alignItems: 'center',
  },
  label: {
    textAlign: 'center',
    fontWeight: 700,
  },
  primaryLabel: {
    color: '#FFFFFF',
  },
});
