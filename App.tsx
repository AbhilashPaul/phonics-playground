import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import { LetterTile } from './src/LetterTile';
import { LETTER_SOUNDS } from './src/letters';
import { playLetterSound } from './src/playLetterSound';
import { borderWidth, colors, fontSize, fontWeight, radius, size, space } from './src/theme';

export default function App() {
  const [selectedLetter, setSelectedLetter] = useState<string | null>(null);

  async function handleLetterPress(letter: string, sound: number) {
    setSelectedLetter(letter);
    await playLetterSound(sound);
  }

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.safeArea}>
        <StatusBar style="dark" />
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.hero}>
            <Text style={styles.heroLetter}>{selectedLetter ?? '♪'}</Text>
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
        </ScrollView>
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
    marginBottom: space.xl,
    borderWidth: borderWidth.hero,
    borderColor: colors.accentSoft,
  },
  heroLetter: {
    fontSize: fontSize.hero,
    fontWeight: fontWeight.bold,
    color: colors.accent,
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
