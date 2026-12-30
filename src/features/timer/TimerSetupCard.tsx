import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import {
  TIMER_PRESETS,
  validateTimerMinutes,
  type PlayTimerState,
} from '../../progress/playTimer';
import {
  borderWidth,
  colors,
  fontFamily,
  fontSize,
  fontWeight,
  radius,
  space,
} from '../../theme';

type TimerSetupCardProps = {
  state: PlayTimerState;
  onStart: (minutes: number) => void;
  onTurnOff: () => void;
  onClose: () => void;
};

export function TimerSetupCard({ state, onStart, onTurnOff, onClose }: TimerSetupCardProps) {
  const [custom, setCustom] = useState('');
  const [error, setError] = useState<string | null>(null);

  function start(value: unknown) {
    const minutes = validateTimerMinutes(value);
    if (minutes == null) {
      setError('Choose 1 to 59 minutes.');
      return;
    }
    onStart(minutes);
  }

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Play timer</Text>
      <Text style={styles.copy}>Set 1 to 59 minutes. The timer keeps counting if the app is closed.</Text>
      <View style={styles.presets}>
        {TIMER_PRESETS.map((minutes) => (
          <Pressable
            key={minutes}
            accessibilityRole="button"
            accessibilityLabel={`${minutes} minutes`}
            onPress={() => start(minutes)}
            style={styles.preset}
          >
            <Text style={styles.presetLabel}>{minutes} min</Text>
          </Pressable>
        ))}
      </View>
      <TextInput
        accessibilityLabel="Custom timer minutes"
        keyboardType="number-pad"
        value={custom}
        onChangeText={(value) => {
          setError(null);
          setCustom(value);
        }}
        placeholder="Custom minutes"
        placeholderTextColor={colors.textMuted}
        style={styles.input}
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Start custom timer"
        onPress={() => start(custom)}
        style={styles.primary}
      >
        <Text style={styles.primaryLabel}>Start timer</Text>
      </Pressable>
      {state.status !== 'off' ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Turn timer off"
          onPress={onTurnOff}
          style={styles.secondary}
        >
          <Text style={styles.secondaryLabel}>Turn timer off</Text>
        </Pressable>
      ) : null}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Close timer settings"
        onPress={onClose}
        style={styles.secondary}
      >
        <Text style={styles.secondaryLabel}>Close</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    borderWidth: borderWidth.hairline,
    borderColor: colors.line,
    padding: space.lg,
    gap: space.md,
  },
  title: {
    fontFamily,
    fontSize: 26,
    fontWeight: fontWeight.heavy,
    color: colors.text,
  },
  copy: {
    fontFamily,
    fontSize: fontSize.body,
    color: colors.textMuted,
    lineHeight: 24,
  },
  presets: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: space.sm,
  },
  preset: {
    minWidth: 72,
    minHeight: 48,
    borderRadius: radius.pill,
    backgroundColor: colors.accentMuted,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.md,
  },
  presetLabel: {
    fontFamily,
    fontSize: 18,
    fontWeight: fontWeight.bold,
    color: colors.accent,
  },
  input: {
    minHeight: 56,
    borderRadius: radius.tile,
    borderWidth: borderWidth.tile,
    borderColor: colors.line,
    paddingHorizontal: space.md,
    fontFamily,
    fontSize: 22,
    color: colors.text,
    backgroundColor: colors.surfaceMuted,
  },
  error: {
    fontFamily,
    fontSize: fontSize.body,
    color: colors.vowel,
    fontWeight: fontWeight.bold,
  },
  primary: {
    minHeight: 52,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accent,
  },
  primaryLabel: {
    fontFamily,
    fontSize: 18,
    fontWeight: fontWeight.bold,
    color: colors.onAccent,
  },
  secondary: {
    minHeight: 52,
    borderRadius: radius.pill,
    borderWidth: borderWidth.hairline,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceMuted,
  },
  secondaryLabel: {
    fontFamily,
    fontSize: 18,
    fontWeight: fontWeight.bold,
    color: colors.text,
  },
});
