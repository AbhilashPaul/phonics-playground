import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import type { PlayTimerState } from '../../progress/playTimer';
import {
  borderWidth,
  colors,
  fontFamily,
  fontWeight,
  radius,
  space,
} from '../../theme';
import { AdultCheckCard } from './AdultCheckCard';
import { TimerSetupCard } from './TimerSetupCard';

type TimerControlsProps = {
  state: PlayTimerState;
  remainingLabel: string | null;
  lastMinute: boolean;
  onStart: (minutes: number) => void;
  onTurnOff: () => void;
};

export function TimerControls({
  state,
  remainingLabel,
  lastMinute,
  onStart,
  onTurnOff,
}: TimerControlsProps) {
  const [open, setOpen] = useState(false);
  const [verified, setVerified] = useState(false);

  function close() {
    setOpen(false);
    setVerified(false);
  }

  return (
    <>
      <View style={styles.row}>
        {remainingLabel ? (
          <View style={[styles.countdown, lastMinute && styles.countdownLast]}>
            <Text style={[styles.countdownLabel, lastMinute && styles.countdownLabelLast]}>
              {remainingLabel}
            </Text>
          </View>
        ) : null}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Timer"
          onPress={() => setOpen(true)}
          style={styles.timerButton}
        >
          <Text style={styles.timerLabel}>Timer</Text>
        </Pressable>
      </View>
      <Modal visible={open} transparent animationType="fade" onRequestClose={close}>
        <View style={styles.modal}>
          {verified ? (
            <TimerSetupCard
              state={state}
              onStart={(minutes) => {
                onStart(minutes);
                close();
              }}
              onTurnOff={() => {
                onTurnOff();
                close();
              }}
              onClose={close}
            />
          ) : (
            <AdultCheckCard onPassed={() => setVerified(true)} onCancel={close} />
          )}
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
  },
  countdown: {
    minHeight: 40,
    borderRadius: radius.pill,
    paddingHorizontal: space.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderWidth: borderWidth.hairline,
    borderColor: colors.line,
  },
  countdownLast: {
    backgroundColor: colors.accentMuted,
    borderColor: colors.accentSoft,
  },
  countdownLabel: {
    fontFamily,
    fontSize: 15,
    fontWeight: fontWeight.bold,
    color: colors.textMuted,
  },
  countdownLabelLast: {
    color: colors.accent,
  },
  timerButton: {
    minHeight: 44,
    borderRadius: radius.pill,
    paddingHorizontal: space.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderWidth: borderWidth.hairline,
    borderColor: colors.line,
  },
  timerLabel: {
    fontFamily,
    fontSize: 16,
    fontWeight: fontWeight.bold,
    color: colors.accent,
  },
  modal: {
    flex: 1,
    backgroundColor: 'rgba(43, 36, 28, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: space.lg,
  },
});
