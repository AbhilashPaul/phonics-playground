import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { speakAloud } from '../../audio/playWord';
import { speechForExploredWord } from '../../audio/meaningSpeech';
import { letterKind } from '../../LetterTile';
import type { HistoryEntry } from '../../progress/wordHistory';
import { borderWidth, colors, fontWeight, radius, space } from '../../theme';
import type { HistoryLayout } from './historyLayout';

type CvcHistoryPanelProps = {
  entries: readonly HistoryEntry[];
  layout: HistoryLayout;
  onClear: () => void;
};

export function CvcHistoryPanel({ entries, layout, onClear }: CvcHistoryPanelProps) {
  const [spokenText, setSpokenText] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const compact = layout === 'strip';

  async function handleWordPress(entry: HistoryEntry) {
    const spoken = speechForExploredWord(entry.word, entry.wordClass);
    if (!spoken) {
      return;
    }
    setSpokenText(spoken);
    await speakAloud(spoken);
  }

  function handleClearPress() {
    setConfirmClear(false);
    setSpokenText(null);
    onClear();
  }

  const chips = entries.map((entry) => (
    <Pressable
      key={entry.word}
      accessibilityRole="button"
      accessibilityLabel={`Hear ${entry.word}`}
      onPress={() => {
        void handleWordPress(entry);
      }}
      style={[
        compact ? styles.chip : styles.row,
        entry.wordClass === 'nonsense' && styles.nonsense,
      ]}
    >
      <View style={styles.letters}>
        {entry.word.split('').map((letter, index) => (
          <View
            key={`${entry.word}-${index}`}
            style={[
              compact ? styles.letterChipCompact : styles.letterChip,
              letterKind(letter) === 'vowel' ? styles.vowel : styles.consonant,
            ]}
          >
            <Text style={compact ? styles.letterCompact : styles.letter}>
              {letter.toUpperCase()}
            </Text>
          </View>
        ))}
      </View>
      <Text style={compact ? styles.metaCompact : styles.meta}>
        {entry.wordClass === 'real' ? '★' : '🙂'}
        {compact ? '' : ` ${entry.timesExplored}×`}
      </Text>
    </Pressable>
  ));

  return (
    <View style={compact ? styles.strip : styles.side}>
      <View style={styles.header}>
        <Text style={styles.title}>History</Text>
        {entries.length > 0 && !confirmClear ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Clear history"
            onPress={() => setConfirmClear(true)}
            style={styles.clearButton}
          >
            <Text style={styles.clearLabel}>Clear</Text>
          </Pressable>
        ) : null}
      </View>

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
              onPress={handleClearPress}
              style={styles.confirmClearButton}
            >
              <Text style={styles.confirmClearLabel}>Yes, clear</Text>
            </Pressable>
          </View>
        </View>
      ) : entries.length === 0 ? (
        <Text style={styles.empty}>Blend a word to start the list.</Text>
      ) : compact ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.stripList}
        >
          {chips}
        </ScrollView>
      ) : (
        <ScrollView style={styles.sideList} contentContainerStyle={styles.sideListContent}>
          {chips}
        </ScrollView>
      )}

      {spokenText && !confirmClear ? (
        <Text
          numberOfLines={compact ? 2 : 4}
          style={compact ? styles.spokenCompact : styles.spoken}
        >
          {spokenText}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  side: {
    width: 300,
    borderLeftWidth: borderWidth.tile,
    borderLeftColor: colors.accentSoft,
    backgroundColor: colors.tile,
    paddingHorizontal: space.md,
    paddingTop: space.md,
    paddingBottom: space.md,
    gap: space.sm,
  },
  strip: {
    flexShrink: 0,
    maxHeight: 196,
    borderTopWidth: borderWidth.tile,
    borderTopColor: colors.accentSoft,
    backgroundColor: colors.tile,
    paddingHorizontal: space.md,
    paddingTop: space.sm,
    paddingBottom: space.md,
    gap: space.sm,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
  },
  title: {
    fontSize: 22,
    fontWeight: fontWeight.bold,
    color: colors.text,
  },
  empty: {
    fontSize: 18,
    color: colors.text,
  },
  sideList: {
    flex: 1,
  },
  sideListContent: {
    gap: space.sm,
    paddingBottom: space.sm,
  },
  stripList: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    paddingRight: space.sm,
  },
  row: {
    minHeight: 72,
    borderRadius: radius.tile,
    backgroundColor: colors.surface,
    borderWidth: borderWidth.tile,
    borderColor: colors.accentSoft,
    paddingHorizontal: space.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
  },
  chip: {
    minHeight: 64,
    borderRadius: radius.tile,
    backgroundColor: colors.surface,
    borderWidth: borderWidth.tile,
    borderColor: colors.accentSoft,
    paddingHorizontal: space.sm,
    paddingVertical: space.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
  },
  nonsense: {
    borderStyle: 'dashed',
    backgroundColor: colors.background,
  },
  letters: {
    flexDirection: 'row',
    gap: 6,
  },
  letterChip: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: borderWidth.tile,
    alignItems: 'center',
    justifyContent: 'center',
  },
  letterChipCompact: {
    width: 32,
    height: 32,
    borderRadius: 10,
    borderWidth: 2,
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
    fontSize: 22,
    fontWeight: fontWeight.bold,
    color: colors.text,
  },
  letterCompact: {
    fontSize: 18,
    fontWeight: fontWeight.bold,
    color: colors.text,
  },
  meta: {
    fontSize: 20,
    color: colors.accent,
    fontWeight: fontWeight.bold,
  },
  metaCompact: {
    fontSize: 20,
    color: colors.accent,
    fontWeight: fontWeight.bold,
  },
  spoken: {
    fontSize: 18,
    lineHeight: 24,
    color: colors.text,
    fontWeight: '600',
  },
  spokenCompact: {
    fontSize: 16,
    lineHeight: 22,
    color: colors.text,
    fontWeight: '600',
  },
  clearButton: {
    minWidth: 88,
    minHeight: 48,
    borderRadius: radius.tile,
    backgroundColor: colors.surface,
    borderWidth: borderWidth.tile,
    borderColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.md,
  },
  clearLabel: {
    fontSize: 18,
    fontWeight: fontWeight.bold,
    color: colors.accent,
  },
  confirmBox: {
    gap: space.sm,
  },
  confirmText: {
    fontSize: 18,
    fontWeight: fontWeight.bold,
    color: colors.text,
  },
  confirmRow: {
    flexDirection: 'row',
    gap: space.sm,
  },
  keepButton: {
    minWidth: 96,
    minHeight: 48,
    borderRadius: radius.tile,
    backgroundColor: colors.surface,
    borderWidth: borderWidth.tile,
    borderColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.md,
  },
  keepLabel: {
    fontSize: 18,
    fontWeight: fontWeight.bold,
    color: colors.accent,
  },
  confirmClearButton: {
    minWidth: 120,
    minHeight: 48,
    borderRadius: radius.tile,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.md,
  },
  confirmClearLabel: {
    fontSize: 18,
    fontWeight: fontWeight.bold,
    color: colors.onAccent,
  },
});
