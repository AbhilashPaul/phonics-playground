import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { speakAloud } from '../../audio/playWord';
import { speechForExploredWord } from '../../audio/meaningSpeech';
import { letterKind } from '../../LetterTile';
import type { HistoryEntry } from '../../progress/wordHistory';
import { borderWidth, colors, fontWeight, radius, size, space } from '../../theme';

type CvcHistoryScreenProps = {
  entries: readonly HistoryEntry[];
  onBack: () => void;
  onClear: () => void;
};

export function CvcHistoryScreen({ entries, onBack, onClear }: CvcHistoryScreenProps) {
  const [spokenText, setSpokenText] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);

  async function handleWordPress(entry: HistoryEntry) {
    const spoken = speechForExploredWord(entry.word, entry.wordClass);
    if (!spoken) {
      return;
    }
    setSpokenText(spoken);
    await speakAloud(spoken);
  }

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.topRow}>
        <Pressable accessibilityRole="button" onPress={onBack} style={styles.backButton}>
          <Text style={styles.backLabel}>Words</Text>
        </Pressable>
        <Text style={styles.title}>History</Text>
      </View>

      {entries.length === 0 ? (
        <Text style={styles.empty}>Blend a word to start the list.</Text>
      ) : (
        entries.map((entry) => (
          <Pressable
            key={entry.word}
            accessibilityRole="button"
            accessibilityLabel={`Hear ${entry.word}`}
            onPress={() => {
              void handleWordPress(entry);
            }}
            style={[styles.row, entry.wordClass === 'nonsense' && styles.nonsenseRow]}
          >
            <View style={styles.letters}>
              {entry.word.split('').map((letter, index) => (
                <View
                  key={`${entry.word}-${index}`}
                  style={[
                    styles.letterChip,
                    letterKind(letter) === 'vowel' ? styles.vowel : styles.consonant,
                  ]}
                >
                  <Text style={styles.letter}>{letter.toUpperCase()}</Text>
                </View>
              ))}
            </View>
            <Text style={styles.meta}>
              {entry.wordClass === 'real' ? '★' : '🙂'} {entry.timesExplored}×
            </Text>
          </Pressable>
        ))
      )}

      {spokenText ? <Text style={styles.spoken}>{spokenText}</Text> : null}

      {entries.length > 0 && !confirmClear ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Clear history"
          onPress={() => setConfirmClear(true)}
          style={styles.clearButton}
        >
          <Text style={styles.clearLabel}>Clear history</Text>
        </Pressable>
      ) : null}

      {confirmClear ? (
        <View style={styles.confirmBox}>
          <Text style={styles.confirmText}>Clear all explored words?</Text>
          <View style={styles.confirmRow}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Keep history"
              onPress={() => setConfirmClear(false)}
              style={styles.keepButton}
            >
              <Text style={styles.keepLabel}>Keep</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Yes, clear history"
              onPress={() => {
                setConfirmClear(false);
                setSpokenText(null);
                onClear();
              }}
              style={styles.confirmClearButton}
            >
              <Text style={styles.confirmClearLabel}>Yes, clear</Text>
            </Pressable>
          </View>
        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: space.md,
    paddingTop: space.lg,
    paddingBottom: space.xxl,
    alignItems: 'center',
    gap: space.md,
  },
  topRow: {
    width: '100%',
    maxWidth: size.gridMax,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
  },
  backButton: {
    minWidth: 88,
    minHeight: 56,
    borderRadius: radius.tile,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.md,
    borderWidth: borderWidth.tile,
    borderColor: colors.accentSoft,
  },
  backLabel: {
    fontSize: 22,
    fontWeight: fontWeight.bold,
    color: colors.accent,
  },
  title: {
    fontSize: 28,
    fontWeight: fontWeight.bold,
    color: colors.text,
  },
  empty: {
    fontSize: 22,
    color: colors.text,
    textAlign: 'center',
  },
  row: {
    width: '100%',
    maxWidth: size.gridMax,
    minHeight: 72,
    borderRadius: radius.tile,
    backgroundColor: colors.surface,
    borderWidth: borderWidth.tile,
    borderColor: colors.accentSoft,
    paddingHorizontal: space.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  nonsenseRow: {
    borderStyle: 'dashed',
    backgroundColor: colors.tile,
  },
  letters: {
    flexDirection: 'row',
    gap: space.sm,
  },
  letterChip: {
    width: 48,
    height: 48,
    borderRadius: 14,
    borderWidth: borderWidth.tile,
    alignItems: 'center',
    justifyContent: 'center',
  },
  vowel: {
    borderColor: colors.vowel,
    backgroundColor: colors.vowelSoft,
  },
  consonant: {
    borderColor: colors.consonant,
    backgroundColor: colors.consonantSoft,
  },
  letter: {
    fontSize: 24,
    fontWeight: fontWeight.bold,
    color: colors.text,
  },
  meta: {
    fontSize: 22,
    color: colors.accent,
    fontWeight: fontWeight.bold,
  },
  spoken: {
    maxWidth: size.gridMax,
    fontSize: 22,
    lineHeight: 30,
    textAlign: 'center',
    color: colors.text,
    fontWeight: '600',
  },
  clearButton: {
    minWidth: 180,
    minHeight: 56,
    borderRadius: radius.tile,
    backgroundColor: colors.surface,
    borderWidth: borderWidth.tile,
    borderColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.lg,
  },
  clearLabel: {
    fontSize: 22,
    fontWeight: fontWeight.bold,
    color: colors.accent,
  },
  confirmBox: {
    width: '100%',
    maxWidth: size.gridMax,
    gap: space.md,
    alignItems: 'center',
  },
  confirmText: {
    fontSize: 22,
    fontWeight: fontWeight.bold,
    color: colors.text,
    textAlign: 'center',
  },
  confirmRow: {
    flexDirection: 'row',
    gap: space.md,
  },
  keepButton: {
    minWidth: 120,
    minHeight: 56,
    borderRadius: radius.tile,
    backgroundColor: colors.surface,
    borderWidth: borderWidth.tile,
    borderColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.lg,
  },
  keepLabel: {
    fontSize: 22,
    fontWeight: fontWeight.bold,
    color: colors.accent,
  },
  confirmClearButton: {
    minWidth: 140,
    minHeight: 56,
    borderRadius: radius.tile,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.lg,
  },
  confirmClearLabel: {
    fontSize: 22,
    fontWeight: fontWeight.bold,
    color: colors.onAccent,
  },
});
