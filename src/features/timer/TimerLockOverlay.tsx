import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { TIME_UP_SPEECH, type PlayTimerState } from '../../progress/playTimer';
import {
  colors,
  fontFamily,
  fontWeight,
  space,
} from '../../theme';
import { AdultCheckCard } from './AdultCheckCard';
import { TimerSetupCard } from './TimerSetupCard';

type TimerLockOverlayProps = {
  state: PlayTimerState;
  onStart: (minutes: number) => void;
  onTurnOff: () => void;
};

export function TimerLockOverlay({ state, onStart, onTurnOff }: TimerLockOverlayProps) {
  const [step, setStep] = useState<'locked' | 'check' | 'setup'>('locked');

  return (
    <View style={styles.overlay} accessibilityViewIsModal>
      {step === 'locked' ? (
        <View style={styles.message}>
          <Text style={styles.title}>Time's up!</Text>
          <Text style={styles.copy}>{TIME_UP_SPEECH}</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Parent reset"
            onPress={() => setStep('check')}
            style={styles.button}
          >
            <Text style={styles.buttonLabel}>Parent reset</Text>
          </Pressable>
        </View>
      ) : null}
      {step === 'check' ? (
        <AdultCheckCard onPassed={() => setStep('setup')} onCancel={() => setStep('locked')} />
      ) : null}
      {step === 'setup' ? (
        <TimerSetupCard
          state={state}
          onStart={onStart}
          onTurnOff={onTurnOff}
          onClose={() => setStep('locked')}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(43, 36, 28, 0.88)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: space.lg,
    zIndex: 20,
  },
  message: {
    width: '100%',
    maxWidth: 360,
    alignItems: 'center',
    gap: space.md,
    backgroundColor: colors.surface,
    borderRadius: 28,
    padding: space.lg,
  },
  title: {
    fontFamily,
    fontSize: 36,
    fontWeight: fontWeight.heavy,
    color: colors.text,
    textAlign: 'center',
  },
  copy: {
    fontFamily,
    fontSize: 22,
    lineHeight: 30,
    fontWeight: fontWeight.bold,
    color: colors.text,
    textAlign: 'center',
  },
  button: {
    minWidth: 200,
    minHeight: 56,
    borderRadius: 999,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.lg,
  },
  buttonLabel: {
    fontFamily,
    fontSize: 20,
    fontWeight: fontWeight.bold,
    color: colors.onAccent,
  },
});
