import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';

import { LetterTile } from './src/LetterTile';
import { LETTER_SOUNDS } from './src/letters';
import { playLetterSound } from './src/playLetterSound';

export default function App() {
  const [selectedLetter, setSelectedLetter] = useState<string | null>(null);

  async function handleLetterPress(letter: string, sound: number) {
    setSelectedLetter(letter);
    await playLetterSound(sound);
  }

  return (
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
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFF1D6',
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 32,
    alignItems: 'center',
  },
  hero: {
    width: 140,
    height: 140,
    borderRadius: 36,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
    borderWidth: 4,
    borderColor: '#FFD08A',
  },
  heroLetter: {
    fontSize: 72,
    fontWeight: '800',
    color: '#E56B1F',
  },
  grid: {
    width: '100%',
    maxWidth: 420,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 12,
  },
});
