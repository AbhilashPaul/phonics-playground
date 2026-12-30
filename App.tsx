import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import { CvcBuilderScreen } from './src/features/cvc/CvcBuilderScreen';
import { TimerControls } from './src/features/timer/TimerControls';
import { TimerLockOverlay } from './src/features/timer/TimerLockOverlay';
import { usePlayTimer } from './src/features/timer/usePlayTimer';
import { LetterTile, letterKind } from './src/LetterTile';
import { LETTER_SOUNDS } from './src/letters';
import { playLetterSound } from './src/playLetterSound';
import {
  borderWidth,
  colors,
  elevation,
  fontFamily,
  fontSize,
  fontWeight,
  radius,
  size,
  space,
} from './src/theme';

type Screen = 'home' | 'cvc';

export default function App() {
  const [screen, setScreen] = useState<Screen>('home');
  const [selectedLetter, setSelectedLetter] = useState<string | null>(null);
  const { width } = useWindowDimensions();
  const wide = width >= 720;
  const selectedKind = selectedLetter ? letterKind(selectedLetter) : null;
  const timer = usePlayTimer();

  async function handleLetterPress(letter: string, sound: number) {
    if (timer.locked) {
      return;
    }
    setSelectedLetter(letter);
    await playLetterSound(sound);
  }

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.safeArea}>
        <StatusBar style="dark" />
        {screen === 'cvc' ? (
          <CvcBuilderScreen
            onBack={() => setScreen('home')}
            timerState={timer.state}
            remainingLabel={timer.remainingLabel}
            lastMinute={timer.lastMinute}
            locked={timer.locked}
            onStartTimer={(minutes) => {
              void timer.applyVerifiedAction({ type: 'start', minutes });
            }}
            onTurnOffTimer={() => {
              void timer.applyVerifiedAction({ type: 'off' });
            }}
          />
        ) : (
          <ScrollView contentContainerStyle={styles.content} pointerEvents={timer.locked ? 'none' : 'auto'}>
            <View style={styles.page}>
              <View style={styles.header}>
                <Text style={styles.kicker}>Phonics Playground</Text>
                <Text style={styles.title}>Letter sounds</Text>
                <TimerControls
                  state={timer.state}
                  remainingLabel={timer.remainingLabel}
                  lastMinute={timer.lastMinute}
                  onStart={(minutes) => {
                    void timer.applyVerifiedAction({ type: 'start', minutes });
                  }}
                  onTurnOff={() => {
                    void timer.applyVerifiedAction({ type: 'off' });
                  }}
                />
              </View>

              <View style={[styles.stage, wide && styles.stageWide]}>
                <View
                  style={[
                    styles.hero,
                    selectedKind === 'vowel' && styles.heroVowel,
                    selectedKind === 'consonant' && styles.heroConsonant,
                  ]}
                >
                  <Text
                    style={[
                      styles.heroLetter,
                      selectedKind === 'vowel' && styles.heroLetterVowel,
                      selectedKind === 'consonant' && styles.heroLetterConsonant,
                    ]}
                  >
                    {selectedLetter ?? '♪'}
                  </Text>
                </View>
                <View style={[styles.stageCopy, wide && styles.stageCopyWide]}>
                  <Text style={styles.stageLabel}>
                    {selectedKind === 'vowel'
                      ? 'Vowel'
                      : selectedKind === 'consonant'
                        ? 'Consonant'
                        : 'Tap a letter to hear its sound'}
                  </Text>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Words"
                    onPress={() => setScreen('cvc')}
                    style={({ pressed }) => [styles.wordsButton, pressed && styles.pressed]}
                  >
                    <View style={styles.wordsPreview}>
                      <View style={[styles.previewTile, styles.previewConsonant]} />
                      <View style={[styles.previewTile, styles.previewVowel]} />
                      <View style={[styles.previewTile, styles.previewConsonant]} />
                    </View>
                    <Text style={styles.wordsLabel}>Words</Text>
                  </Pressable>
                </View>
              </View>

              <View style={styles.legend}>
                <View style={styles.legendItem}>
                  <View style={[styles.legendDot, styles.legendVowel]} />
                  <Text style={styles.legendLabel}>Vowel</Text>
                </View>
                <View style={styles.legendItem}>
                  <View style={[styles.legendDot, styles.legendConsonant]} />
                  <Text style={styles.legendLabel}>Consonant</Text>
                </View>
              </View>

              <View style={styles.grid}>
                {LETTER_SOUNDS.map(({ letter, sound }) => (
                  <LetterTile
                    key={letter}
                    letter={letter}
                    selected={selectedLetter === letter}
                    onPress={() => {
                      void handleLetterPress(letter, sound);
                    }}
                  />
                ))}
              </View>
            </View>
          </ScrollView>
        )}
        {timer.locked ? (
          <TimerLockOverlay
            state={timer.state}
            onStart={(minutes) => {
              void timer.applyVerifiedAction({ type: 'start', minutes });
            }}
            onTurnOff={() => {
              void timer.applyVerifiedAction({ type: 'off' });
            }}
          />
        ) : null}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    paddingHorizontal: space.md,
    paddingTop: space.lg,
    paddingBottom: space.xxxl,
    alignItems: 'center',
  },
  page: {
    width: '100%',
    maxWidth: size.contentMax,
    alignItems: 'center',
    gap: space.lg,
  },
  header: {
    width: '100%',
    gap: 4,
  },
  kicker: {
    fontFamily,
    fontSize: fontSize.caption,
    fontWeight: fontWeight.bold,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: colors.accent,
  },
  title: {
    fontFamily,
    fontSize: fontSize.title,
    fontWeight: fontWeight.heavy,
    color: colors.text,
  },
  stage: {
    width: '100%',
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    borderWidth: borderWidth.hairline,
    borderColor: colors.line,
    padding: space.lg,
    alignItems: 'center',
    gap: space.md,
    ...elevation.card,
  },
  stageWide: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: space.xl,
    paddingVertical: space.xl,
  },
  hero: {
    width: size.hero,
    height: size.hero,
    borderRadius: radius.hero,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: borderWidth.hero,
    borderColor: colors.accentSoft,
  },
  heroVowel: {
    backgroundColor: colors.vowelSoft,
    borderColor: colors.vowel,
  },
  heroConsonant: {
    backgroundColor: colors.consonantSoft,
    borderColor: colors.consonant,
  },
  heroLetter: {
    fontFamily,
    fontSize: fontSize.hero,
    fontWeight: fontWeight.heavy,
    color: colors.accent,
  },
  heroLetterVowel: {
    color: colors.vowel,
  },
  heroLetterConsonant: {
    color: colors.consonant,
  },
  stageCopy: {
    alignItems: 'center',
    gap: space.md,
  },
  stageCopyWide: {
    alignItems: 'flex-start',
    minWidth: 180,
  },
  stageLabel: {
    fontFamily,
    fontSize: fontSize.body,
    fontWeight: fontWeight.medium,
    color: colors.textMuted,
    textAlign: 'center',
  },
  wordsButton: {
    minWidth: 168,
    minHeight: 64,
    borderRadius: radius.pill,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.lg,
    flexDirection: 'row',
    gap: space.sm,
    ...elevation.button,
  },
  wordsPreview: {
    flexDirection: 'row',
    gap: 6,
  },
  previewTile: {
    width: 18,
    height: 18,
    borderRadius: 5,
  },
  previewConsonant: {
    backgroundColor: colors.consonantSoft,
  },
  previewVowel: {
    backgroundColor: colors.vowelSoft,
  },
  wordsLabel: {
    fontFamily,
    fontSize: 18,
    fontWeight: fontWeight.bold,
    color: colors.onAccent,
  },
  pressed: {
    transform: [{ scale: 0.98 }],
    opacity: 0.94,
  },
  legend: {
    flexDirection: 'row',
    gap: space.lg,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  legendVowel: {
    backgroundColor: colors.vowel,
  },
  legendConsonant: {
    backgroundColor: colors.consonant,
  },
  legendLabel: {
    fontFamily,
    fontSize: fontSize.caption,
    fontWeight: fontWeight.bold,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
    color: colors.textMuted,
  },
  grid: {
    width: '100%',
    maxWidth: size.gridMax,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: space.sm,
  },
});
