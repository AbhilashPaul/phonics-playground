import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { blendEnding } from '../../audio/blendPlan';
import { playWholeWord, recordedWordClip, speakAloud } from '../../audio/playWord';
import { classifyCvc } from '../../content/classifyCvc';
import { allowedLettersForSlot, wordFromLetters, type SlotIndex } from '../../content/cvcSlots';
import { meaningForWord, pictureForWord } from '../../content/cvcWords';
import { LetterTile } from '../../LetterTile';
import { LETTER_SOUNDS } from '../../letters';
import { playLetterSound, playLetterSoundAndWait } from '../../playLetterSound';
import { recordCvcAttempt, sessionStarCount } from '../../progress/localProgress';
import { borderWidth, colors, fontSize, fontWeight, radius, size, space } from '../../theme';

type Mode = 'guided-blend' | 'guided-swap' | 'free';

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
  const [mode, setMode] = useState<Mode>('guided-blend');
  const [pickerSlot, setPickerSlot] = useState<SlotIndex | null>(null);
  const [highlight, setHighlight] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<'real' | 'nonsense' | 'blocked' | null>(null);
  const [meaningText, setMeaningText] = useState<string | null>(null);
  const [stars, setStars] = useState(0);

  const word = wordFromLetters(letters);
  const wordClass = classifyCvc(letters);
  const picture = result === 'real' ? pictureForWord(word) : undefined;

  const pickerLetters = useMemo(() => {
    if (pickerSlot == null) {
      return [];
    }
    if (mode === 'guided-swap' && pickerSlot === 0) {
      return ['m'];
    }
    return [...allowedLettersForSlot(pickerSlot)];
  }, [mode, pickerSlot]);

  function canOpenSlot(slot: SlotIndex): boolean {
    if (busy) {
      return false;
    }
    if (mode === 'guided-blend') {
      return false;
    }
    if (mode === 'guided-swap') {
      return slot === 0;
    }
    return true;
  }

  async function handleSlotPress(slot: SlotIndex) {
    if (!canOpenSlot(slot)) {
      await playLetterSound(soundFor(letters[slot]));
      return;
    }
    setPickerSlot(slot);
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
    setResult(null);
    setMeaningText(null);

    for (let index = 0; index < 3; index += 1) {
      setHighlight(index);
      await playLetterSoundAndWait(soundFor(letters[index]));
    }
    setHighlight(null);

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

    if (wordClass === 'real' || wordClass === 'nonsense' || wordClass === 'blocked') {
      setResult(wordClass);
    }

    if (mode === 'guided-blend' && word === 'sat') {
      setMode('guided-swap');
    } else if (mode === 'guided-swap' && word === 'mat') {
      setMode('free');
    }

    setBusy(false);
  }

  async function handleMeaningPress() {
    if (busy || result == null || result === 'blocked') {
      return;
    }

    if (result === 'nonsense') {
      const silly = "That's a silly word!";
      setMeaningText(silly);
      await speakAloud(silly);
      return;
    }

    const meaning = meaningForWord(word);
    if (!meaning) {
      return;
    }
    const spoken = meaning.example
      ? `${meaning.definition} ${meaning.example}`
      : meaning.definition;
    setMeaningText(spoken);
    await speakAloud(spoken);
  }

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.topRow}>
        <Pressable accessibilityRole="button" onPress={onBack} style={styles.backButton}>
          <Text style={styles.backLabel}>ABC</Text>
        </Pressable>
        <Text style={styles.stars}>{'★'.repeat(Math.min(stars, 5))}</Text>
      </View>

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
        style={[styles.blendButton, busy && styles.blendBusy]}
      >
        <Text style={styles.blendLabel}>▶</Text>
      </Pressable>

      {result === 'real' ? (
        <View style={styles.result}>
          <Text style={styles.picture}>{picture ?? '⭐'}</Text>
          <Text style={styles.star}>★</Text>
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
  );
}

const styles = StyleSheet.create({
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
