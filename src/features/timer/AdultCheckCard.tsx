import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import {
  createAdultChallenge,
  verifyAdultAnswer,
  type AdultChallenge,
} from '../../progress/adultCheck';
import {
  borderWidth,
  colors,
  fontFamily,
  fontSize,
  fontWeight,
  radius,
  space,
} from '../../theme';

type AdultCheckCardProps = {
  onPassed: () => void;
  onCancel: () => void;
};

export function AdultCheckCard({ onPassed, onCancel }: AdultCheckCardProps) {
  const [challenge, setChallenge] = useState<AdultChallenge>(() => createAdultChallenge());
  const [answer, setAnswer] = useState('');
  const [failed, setFailed] = useState(false);

  function submit() {
    if (verifyAdultAnswer(challenge, answer)) {
      onPassed();
      return;
    }
    setFailed(true);
    setAnswer('');
    setChallenge(createAdultChallenge());
  }

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Grown-up check</Text>
      <Text style={styles.prompt}>{challenge.prompt}</Text>
      <TextInput
        accessibilityLabel="Adult check answer"
        keyboardType="number-pad"
        value={answer}
        onChangeText={(value) => {
          setFailed(false);
          setAnswer(value);
        }}
        onSubmitEditing={submit}
        style={styles.input}
        placeholder="Answer"
        placeholderTextColor={colors.textMuted}
      />
      {failed ? <Text style={styles.error}>Try another question.</Text> : null}
      <View style={styles.row}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Cancel adult check"
          onPress={onCancel}
          style={styles.secondary}
        >
          <Text style={styles.secondaryLabel}>Cancel</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Submit adult check"
          onPress={submit}
          style={styles.primary}
        >
          <Text style={styles.primaryLabel}>Continue</Text>
        </Pressable>
      </View>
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
    fontSize: fontSize.body,
    fontWeight: fontWeight.bold,
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  prompt: {
    fontFamily,
    fontSize: 28,
    fontWeight: fontWeight.heavy,
    color: colors.text,
  },
  input: {
    minHeight: 56,
    borderRadius: radius.tile,
    borderWidth: borderWidth.tile,
    borderColor: colors.line,
    paddingHorizontal: space.md,
    fontFamily,
    fontSize: 24,
    color: colors.text,
    backgroundColor: colors.surfaceMuted,
  },
  error: {
    fontFamily,
    fontSize: fontSize.body,
    color: colors.vowel,
    fontWeight: fontWeight.bold,
  },
  row: {
    flexDirection: 'row',
    gap: space.sm,
  },
  secondary: {
    flex: 1,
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
  primary: {
    flex: 1,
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
});
