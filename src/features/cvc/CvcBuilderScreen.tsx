import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
  type ScrollViewInstance,
} from 'react-native';

import { blendEnding } from '../../audio/blendPlan';
import { speechForExploredWord } from '../../audio/meaningSpeech';
import { playWholeWord, recordedWordClip, speakAloud } from '../../audio/playWord';
import { classifyCvc } from '../../content/classifyCvc';
import { wordFromLetters, type SlotIndex } from '../../content/cvcSlots';
import { isRControlledWord, needsWholeWordPlayback, pictureForWord } from '../../content/cvcWords';
import { LetterTile } from '../../LetterTile';
import { LETTER_SOUNDS } from '../../letters';
import { playLetterSound, playLetterSoundAndWait } from '../../playLetterSound';
import {
  isCvcGuidedComplete,
  markCvcGuidedComplete,
  recordCvcAttempt,
  sessionStarCount,
} from '../../progress/localProgress';
import { recordExploredWord, type HistoryEntry } from '../../progress/wordHistory';
import { clearStoredHistory, loadHistory, saveHistory } from '../../progress/wordHistoryStore';
import { CvcHistoryPanel } from './CvcHistoryPanel';
import { historyLayoutForWidth } from './historyLayout';
import { borderWidth, colors, fontSize, fontWeight, radius, size, space } from '../../theme';
import {
  canOpenSlot,
  initialBuilderMode,
  lettersForPicker,
  modeAfterBlend,
  nextStepHint,
  skipToFreeMode,
  type BuilderMode,
} from './builderMode';

type CvcBuilderScreenProps = {
  onBack: () => void;
};

const SOUND_BY_LETTER = new Map(
  LETTER_SOUNDS.map(({ letter, sound }) => [letter.toLowerCase(), sound]),
);

function soundFor(letter: string): number | undefined {
  return SOUND_BY_LETTER.get(letter.toLowerCase());
}

export function CvcBuilderScreen({ onBack }: CvcBuilderScreenProps) {
  const [letters, setLetters] = useState<[string, string, string]>(['s', 'a', 't']);
  const [mode, setMode] = useState<BuilderMode>(() => initialBuilderMode(isCvcGuidedComplete()));
  const [pickerSlot, setPickerSlot] = useState<SlotIndex | null>(null);
  const [highlight, setHighlight] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [nudgeBlend, setNudgeBlend] = useState(false);
  const [result, setResult] = useState<'real' | 'nonsense' | 'blocked' | null>(null);
  const [meaningText, setMeaningText] = useState<string | null>(null);
  const [stars, setStars] = useState(sessionStarCount);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const { width } = useWindowDimensions();
  const historyLayout = historyLayoutForWidth(width);
  const compactPicker = historyLayout === 'strip';
  const scrollRef = useRef<ScrollViewInstance>(null);

  useEffect(() => {
    let cancelled = false;
    void loadHistory().then((entries) => {
      if (!cancelled) {
        setHistory((current) => (current.length > 0 ? current : entries));
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const word = wordFromLetters(letters);
  const wordClass = classifyCvc(letters);
  const picture = result === 'real' ? pictureForWord(word) : undefined;

  const pickerLetters = useMemo(() => {
    if (pickerSlot == null) {
      return [];
    }
    return [...lettersForPicker(mode, pickerSlot, letters)];
  }, [letters, mode, pickerSlot]);

  async function handleSlotPress(slot: SlotIndex) {
    if (!canOpenSlot(mode, slot, busy)) {
      if (mode === 'guided-blend' && !busy) {
        setNudgeBlend(true);
      }
      await playLetterSound(soundFor(letters[slot]));
      return;
    }
    setNudgeBlend(false);
    setPickerSlot(slot);
    setResult(null);
    setMeaningText(null);
  }

  useEffect(() => {
    if (!compactPicker || pickerSlot == null) {
      return;
    }
    const frame = requestAnimationFrame(() => {
      scrollRef.current?.scrollToEnd({ animated: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [compactPicker, pickerSlot]);

  function enterFreeMode() {
    markCvcGuidedComplete();
    setMode(skipToFreeMode());
    setPickerSlot(null);
    setNudgeBlend(false);
    setResult(null);
    setMeaningText(null);
  }

  async function handlePick(letter: string) {
    if (pickerSlot == null) {
      return;
    }
    const next: [string, string, string] = [...letters];
    next[pickerSlot] = letter;
    setLetters(next);
    setPickerSlot(null);
    setResult(null);
    setMeaningText(null);
    await playLetterSound(soundFor(letter));
  }

  async function handleBlend() {
    if (busy) {
      return;
    }
    setBusy(true);
    setPickerSlot(null);
    setNudgeBlend(false);
    setResult(null);
    setMeaningText(null);

    try {
      const wholeWordOnly = wordClass === 'real' && needsWholeWordPlayback(word);
      if (!wholeWordOnly) {
        for (let index = 0; index < 3; index += 1) {
          setHighlight(index);
          await playLetterSoundAndWait(soundFor(letters[index]));
        }
        setHighlight(null);
      }

      const ending = blendEnding(wordClass, recordedWordClip(word) != null);
      if (wordClass === 'nonsense') {
        for (let index = 0; index < 3; index += 1) {
          setHighlight(index);
          await playLetterSoundAndWait(soundFor(letters[index]));
        }
        setHighlight(null);
      } else if (ending === 'tts-word' || ending === 'recorded-word') {
        await playWholeWord(word, wordClass);
      }

      const completed = wordClass === 'real' || wordClass === 'nonsense';
      recordCvcAttempt({
        word,
        wordClass,
        mode: mode === 'free' ? 'free' : 'guided',
        completedBlend: completed,
        at: Date.now(),
      });
      setStars(sessionStarCount());

      if (wordClass === 'real' || wordClass === 'nonsense') {
        setHistory((current) => {
          const next = recordExploredWord(current, word, wordClass, Date.now());
          void saveHistory(next);
          return next;
        });
      }

      if (wordClass === 'real' || wordClass === 'nonsense' || wordClass === 'blocked') {
        setResult(wordClass);
      }

      const nextMode = modeAfterBlend(mode, word);
      setMode(nextMode);
      if (nextMode === 'guided-swap') {
        setPickerSlot(0);
      }
      if (nextMode === 'free') {
        markCvcGuidedComplete();
      }
    } catch (error) {
      console.warn('Could not blend word', error);
    } finally {
      setHighlight(null);
      setBusy(false);
    }
  }

  async function handleMeaningPress() {
    if (busy || result == null || result === 'blocked') {
      return;
    }

    if (result !== 'real' && result !== 'nonsense') {
      return;
    }
    const spoken = speechForExploredWord(word, result);
    if (!spoken) {
      return;
    }
    setMeaningText(spoken);
    await speakAloud(spoken);
  }

  async function handleClearHistory() {
    setHistory([]);
    await clearStoredHistory();
  }

  return (
    <View style={[styles.screen, historyLayout === 'side' && styles.screenWide]}>
      <ScrollView
        ref={scrollRef}
        style={styles.builderScroll}
        contentContainerStyle={styles.content}
      >
        <View style={styles.topRow}>
          <Pressable accessibilityRole="button" onPress={onBack} style={styles.backButton}>
            <Text style={styles.backLabel}>ABC</Text>
          </Pressable>
          <Text style={styles.stars}>{'★'.repeat(Math.min(stars, 5))}</Text>
        </View>

        <Text style={styles.hint}>{nextStepHint(mode, word)}</Text>

        {mode !== 'free' ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Free play"
            disabled={busy}
            onPress={enterFreeMode}
            style={styles.freePlayButton}
          >
            <Text style={styles.freePlayLabel}>Free play</Text>
          </Pressable>
        ) : null}

        <View style={styles.slots}>
          {letters.map((letter, index) => (
            <LetterTile
              key={`slot-${index}`}
              letter={letter}
              highlighted={highlight === index}
              selected={pickerSlot === index}
              large
              onPress={() => {
                void handleSlotPress(index as SlotIndex);
              }}
            />
          ))}
        </View>

        {pickerSlot != null ? (
          <View style={styles.picker}>
            {pickerLetters.map((letter) => (
              <LetterTile
                key={letter}
                letter={letter}
                compact={compactPicker}
                selected={mode === 'guided-swap' && letter === 'm'}
                onPress={() => {
                  void handlePick(letter);
                }}
              />
            ))}
          </View>
        ) : null}

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Blend"
          disabled={busy}
          onPress={() => {
            void handleBlend();
          }}
          style={[
            styles.blendButton,
            (mode === 'guided-blend' || nudgeBlend) && styles.blendReady,
            busy && styles.blendBusy,
          ]}
        >
          <Text style={styles.blendLabel}>▶</Text>
        </Pressable>

        {result === 'real' ? (
          <View style={styles.result}>
            <Text style={styles.picture}>{picture ?? '⭐'}</Text>
            <Text style={styles.star}>★</Text>
            {isRControlledWord(word) ? (
              <Text style={styles.vowelHint}>r changes the vowel sound</Text>
            ) : null}
          </View>
        ) : null}
        {result === 'nonsense' ? (
          <View style={styles.result}>
            <Text style={styles.picture}>🙂</Text>
          </View>
        ) : null}

        {result === 'real' || result === 'nonsense' ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="What does it mean?"
            disabled={busy}
            onPress={() => {
              void handleMeaningPress();
            }}
            style={styles.meaningButton}
          >
            <Text style={styles.meaningButtonLabel}>What does it mean?</Text>
          </Pressable>
        ) : null}

        {meaningText ? <Text style={styles.meaningText}>{meaningText}</Text> : null}
      </ScrollView>
      <CvcHistoryPanel
        entries={history}
        layout={historyLayout}
        onClear={() => {
          void handleClearHistory();
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  screenWide: {
    flexDirection: 'row',
  },
  builderScroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: space.md,
    paddingTop: space.lg,
    paddingBottom: space.xxl,
    alignItems: 'center',
    gap: space.lg,
  },
  topRow: {
    width: '100%',
    maxWidth: size.gridMax,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  backButton: {
    minWidth: 72,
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
  stars: {
    fontSize: 28,
    color: colors.accent,
  },
  hint: {
    maxWidth: size.gridMax,
    fontSize: 22,
    lineHeight: 30,
    textAlign: 'center',
    color: colors.text,
    fontWeight: fontWeight.bold,
  },
  freePlayButton: {
    minWidth: 160,
    minHeight: 56,
    borderRadius: radius.tile,
    backgroundColor: colors.surface,
    borderWidth: borderWidth.tile,
    borderColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.lg,
  },
  freePlayLabel: {
    fontSize: 22,
    fontWeight: fontWeight.bold,
    color: colors.accent,
  },
  slots: {
    flexDirection: 'row',
    gap: space.md,
  },
  picker: {
    width: '100%',
    maxWidth: size.gridMax,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: space.sm,
    padding: space.md,
    borderRadius: radius.hero,
    backgroundColor: colors.surface,
  },
  blendButton: {
    width: size.blend,
    height: size.blend,
    borderRadius: size.blend / 2,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  blendReady: {
    borderWidth: 4,
    borderColor: colors.text,
  },
  blendBusy: {
    opacity: 0.6,
  },
  blendLabel: {
    fontSize: fontSize.tile,
    color: colors.onAccent,
    fontWeight: fontWeight.bold,
  },
  result: {
    alignItems: 'center',
    gap: space.sm,
  },
  picture: {
    fontSize: 72,
  },
  star: {
    fontSize: 40,
    color: colors.accent,
  },
  vowelHint: {
    maxWidth: size.gridMax,
    fontSize: 20,
    lineHeight: 28,
    textAlign: 'center',
    color: colors.text,
    fontWeight: fontWeight.bold,
  },
  meaningButton: {
    minWidth: 220,
    minHeight: 64,
    borderRadius: radius.tile,
    backgroundColor: colors.surface,
    borderWidth: borderWidth.hero,
    borderColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.lg,
  },
  meaningButtonLabel: {
    fontSize: 22,
    fontWeight: fontWeight.bold,
    color: colors.accent,
  },
  meaningText: {
    maxWidth: size.gridMax,
    fontSize: 22,
    lineHeight: 30,
    textAlign: 'center',
    color: colors.text,
    fontWeight: '600',
  },
});
