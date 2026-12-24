import { Pressable, StyleSheet, Text } from 'react-native';

type LetterTileProps = {
  letter: string;
  selected: boolean;
  onPress: () => void;
};

export function LetterTile({ letter, selected, onPress }: LetterTileProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Letter ${letter}`}
      onPress={onPress}
      style={({ pressed }) => [
        styles.tile,
        selected && styles.tileSelected,
        pressed && styles.tilePressed,
      ]}
    >
      <Text style={[styles.letter, selected && styles.letterSelected]}>{letter}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tile: {
    width: 76,
    height: 76,
    borderRadius: 20,
    backgroundColor: '#FFF7E8',
    borderWidth: 3,
    borderColor: '#F0D7A8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileSelected: {
    backgroundColor: '#FF8A3D',
    borderColor: '#E56B1F',
  },
  tilePressed: {
    transform: [{ scale: 0.96 }],
  },
  letter: {
    fontSize: 36,
    fontWeight: '800',
    color: '#3B2A1A',
  },
  letterSelected: {
    color: '#FFFFFF',
  },
});
