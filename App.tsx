import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import { CvcBuilderScreen } from './src/features/cvc/CvcBuilderScreen';
import { LetterTile } from './src/LetterTile';
import { LETTER_SOUNDS } from './src/letters';
import { playLetterSound } from './src/playLetterSound';
import { borderWidth, colors, fontSize, fontWeight, radius, size, space } from './src/theme';

type Screen = 'home' | 'cvc';

export default function App() {
  const [screen, setScreen] = useState<Screen>('home');
  const [selectedLetter, setSelectedLetter] = useState<string | null>(null);

  async function handleLetterPress(letter: string, sound: number) {
    setSelectedLetter(letter);
    await playLetterSound(sound);
  }

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.safeArea}>
        <StatusBar style="dark" />
        {screen === 'cvc' ? (
          <CvcBuilderScreen onBack={() => setScreen('home')} />
        ) : (
          <ScrollView contentContainerStyle={styles.content}>
            <View style={styles.hero}>
              <Text style={styles.heroLetter}>{selectedLetter ?? '♪'}</Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Words"
              onPress={() => setScreen('cvc')}
              style={styles.wordsButton}
            >
              <View style={styles.wordsPreview}>
                <View style={[styles.previewTile, styles.previewConsonant]} />
                <View style={[styles.previewTile, styles.previewVowel]} />
                <View style={[styles.previewTile, styles.previewConsonant]} />
              </View>
            </Pressable>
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
          </ScrollView>
        )}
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
    paddingBottom: space.xxl,
    alignItems: 'center',
  },
  hero: {
    width: size.hero,
    height: size.hero,
    borderRadius: radius.hero,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: space.lg,
    borderWidth: borderWidth.hero,
    borderColor: colors.accentSoft,
  },
  heroLetter: {
    fontSize: fontSize.hero,
    fontWeight: fontWeight.bold,
    color: colors.accent,
  },
  wordsButton: {
    minWidth: 120,
    minHeight: 64,
    borderRadius: radius.tile,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: space.lg,
    paddingHorizontal: space.lg,
  },
  wordsPreview: {
    flexDirection: 'row',
    gap: 8,
  },
  previewTile: {
    width: 22,
    height: 22,
    borderRadius: 6,
  },
  previewConsonant: {
    backgroundColor: colors.consonantSoft,
    borderWidth: 2,
    borderColor: colors.onAccent,
  },
  previewVowel: {
    backgroundColor: colors.vowelSoft,
    borderWidth: 2,
    borderColor: colors.onAccent,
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
