import { Pressable, StyleSheet, Text } from 'react-native';

import { borderWidth, colors, fontSize, fontWeight, radius, size } from './theme';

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
    width: size.tile,
    height: size.tile,
    borderRadius: radius.tile,
    backgroundColor: colors.tile,
    borderWidth: borderWidth.tile,
    borderColor: colors.tileBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileSelected: {
    backgroundColor: colors.selected,
    borderColor: colors.accent,
  },
  tilePressed: {
    transform: [{ scale: 0.96 }],
  },
  letter: {
    fontSize: fontSize.tile,
    fontWeight: fontWeight.bold,
    color: colors.text,
  },
  letterSelected: {
    color: colors.onAccent,
  },
});
