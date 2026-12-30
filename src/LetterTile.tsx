import { Pressable, StyleSheet, Text } from 'react-native';

import { borderWidth, colors, fontSize, fontWeight, radius, size } from './theme';

export type LetterKind = 'vowel' | 'consonant';

type LetterTileProps = {
  letter: string;
  selected?: boolean;
  highlighted?: boolean;
  kind?: LetterKind;
  disabled?: boolean;
  large?: boolean;
  compact?: boolean;
  onPress: () => void;
};

export function letterKind(letter: string): LetterKind {
  return ['A', 'E', 'I', 'O', 'U'].includes(letter.toUpperCase()) ? 'vowel' : 'consonant';
}

export function LetterTile({
  letter,
  selected = false,
  highlighted = false,
  kind,
  disabled = false,
  large = false,
  compact = false,
  onPress,
}: LetterTileProps) {
  const resolvedKind = kind ?? letterKind(letter);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${resolvedKind} ${letter.toUpperCase()}`}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.tile,
        compact && styles.tileCompact,
        large && styles.tileLarge,
        resolvedKind === 'vowel' ? styles.vowel : styles.consonant,
        selected && styles.tileSelected,
        highlighted && styles.tileHighlighted,
        pressed && styles.tilePressed,
        disabled && styles.tileDisabled,
      ]}
    >
      <Text
        style={[
          styles.letter,
          compact && styles.letterCompact,
          (selected || highlighted) && styles.letterActive,
        ]}
      >
        {letter.toUpperCase()}
      </Text>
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
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileLarge: {
    width: size.slot,
    height: size.slot,
  },
  tileCompact: {
    width: size.tileCompact,
    height: size.tileCompact,
    borderRadius: 16,
  },
  vowel: {
    borderColor: colors.vowel,
    backgroundColor: colors.vowelSoft,
  },
  consonant: {
    borderColor: colors.consonant,
    backgroundColor: colors.consonantSoft,
  },
  tileSelected: {
    backgroundColor: colors.selected,
    borderColor: colors.accent,
  },
  tileHighlighted: {
    backgroundColor: colors.selected,
    borderColor: colors.accent,
  },
  tilePressed: {
    transform: [{ scale: 0.96 }],
  },
  tileDisabled: {
    opacity: 0.45,
  },
  letter: {
    fontSize: fontSize.tile,
    fontWeight: fontWeight.bold,
    color: colors.text,
  },
  letterActive: {
    color: colors.onAccent,
  },
  letterCompact: {
    fontSize: 28,
  },
});
