import React from 'react';
import { StyleSheet, View } from 'react-native';

import { ActionButton } from '@/components/action-button';
import { Spacing } from '@/constants/theme';
import { completionCopy } from '@/content/copy/completion-copy';
import { CalmResponse } from '@/domain/session/session-types';

type CalmPromptProps = {
  onSelect: (response: CalmResponse) => void;
  disabled?: boolean;
};

export function CalmPrompt({ onSelect, disabled }: CalmPromptProps) {
  return (
    <View style={styles.container}>
      <ActionButton label={completionCopy.yes} onPress={() => onSelect('yes')} disabled={disabled} />
      <ActionButton label={completionCopy.no} onPress={() => onSelect('no')} variant="secondary" disabled={disabled} />
      <ActionButton label={completionCopy.skip} onPress={() => onSelect('skip')} variant="secondary" disabled={disabled} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.two,
  },
});
