import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { speakAloud } from '../../audio/playWord';
import { speechForExploredWord } from '../../audio/meaningSpeech';
import { letterKind } from '../../LetterTile';
import type { HistoryEntry } from '../../progress/wordHistory';
import {
  borderWidth,
  colors,
  elevation,
  fontFamily,
  fontWeight,
  radius,
  size,
  space,
} from '../../theme';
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
        <View>
          <Text style={styles.kicker}>Explored</Text>
          <Text style={styles.title}>History</Text>
        </View>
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
    width: size.historySide,
    borderLeftWidth: borderWidth.hairline,
    borderLeftColor: colors.line,
    backgroundColor: colors.surfaceMuted,
    paddingHorizontal: space.md,
    paddingTop: space.lg,
    paddingBottom: space.md,
    gap: space.md,
  },
  strip: {
    flexShrink: 0,
    maxHeight: 208,
    borderTopWidth: borderWidth.hairline,
    borderTopColor: colors.line,
    backgroundColor: colors.surfaceMuted,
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
  kicker: {
    fontFamily,
    fontSize: 11,
    fontWeight: fontWeight.bold,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: colors.textMuted,
  },
  title: {
    fontFamily,
    fontSize: 22,
    fontWeight: fontWeight.heavy,
    color: colors.text,
  },
  empty: {
    fontFamily,
    fontSize: 15,
    lineHeight: 22,
    color: colors.textMuted,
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
    minHeight: 68,
    borderRadius: radius.tile,
    backgroundColor: colors.surface,
    borderWidth: borderWidth.hairline,
    borderColor: colors.line,
    paddingHorizontal: space.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
    ...elevation.tile,
  },
  chip: {
    minHeight: 60,
    borderRadius: radius.tile,
    backgroundColor: colors.surface,
    borderWidth: borderWidth.hairline,
    borderColor: colors.line,
    paddingHorizontal: space.sm,
    paddingVertical: space.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    ...elevation.tile,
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
    width: 38,
    height: 38,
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
    fontFamily,
    fontSize: 20,
    fontWeight: fontWeight.heavy,
    color: colors.text,
  },
  letterCompact: {
    fontFamily,
    fontSize: 16,
    fontWeight: fontWeight.heavy,
    color: colors.text,
  },
  meta: {
    fontFamily,
    fontSize: 16,
    color: colors.accent,
    fontWeight: fontWeight.bold,
  },
  metaCompact: {
    fontFamily,
    fontSize: 16,
    color: colors.accent,
    fontWeight: fontWeight.bold,
  },
  spoken: {
    fontFamily,
    fontSize: 15,
    lineHeight: 22,
    color: colors.text,
    fontWeight: fontWeight.medium,
  },
  spokenCompact: {
    fontFamily,
    fontSize: 14,
    lineHeight: 20,
    color: colors.text,
    fontWeight: fontWeight.medium,
  },
  clearButton: {
    minWidth: 76,
    minHeight: 40,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: borderWidth.hairline,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.md,
  },
  clearLabel: {
    fontFamily,
    fontSize: 14,
    fontWeight: fontWeight.bold,
    color: colors.accent,
  },
  confirmBox: {
    gap: space.sm,
  },
  confirmText: {
    fontFamily,
    fontSize: 15,
    fontWeight: fontWeight.bold,
    color: colors.text,
  },
  confirmRow: {
    flexDirection: 'row',
    gap: space.sm,
  },
  keepButton: {
    minWidth: 88,
    minHeight: 44,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: borderWidth.hairline,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.md,
  },
  keepLabel: {
    fontFamily,
    fontSize: 15,
    fontWeight: fontWeight.bold,
    color: colors.accent,
  },
  confirmClearButton: {
    minWidth: 112,
    minHeight: 44,
    borderRadius: radius.pill,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.md,
  },
  confirmClearLabel: {
    fontFamily,
    fontSize: 15,
    fontWeight: fontWeight.bold,
    color: colors.onAccent,
  },
});
