import { Pressable, StyleSheet, Text, View } from 'react-native';

import {
  borderWidth,
  colors,
  elevation,
  fontFamily,
  fontSize,
  fontWeight,
  radius,
  size,
} from './theme';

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
  const active = selected || highlighted;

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
          large && styles.letterLarge,
          active && styles.letterActive,
        ]}
      >
        {letter.toUpperCase()}
      </Text>
      <View
        style={[
          styles.kindMark,
          resolvedKind === 'vowel' ? styles.kindMarkVowel : styles.kindMarkConsonant,
          active && styles.kindMarkActive,
        ]}
      />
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
    ...elevation.tile,
  },
  tileLarge: {
    width: size.slot,
    height: size.slot,
    borderRadius: radius.tile + 2,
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
    opacity: 0.92,
  },
  tileDisabled: {
    opacity: 0.45,
  },
  letter: {
    fontFamily,
    fontSize: fontSize.tile,
    fontWeight: fontWeight.heavy,
    color: colors.text,
    marginBottom: 6,
  },
  letterLarge: {
    fontSize: fontSize.slot,
  },
  letterActive: {
    color: colors.onAccent,
  },
  letterCompact: {
    fontSize: 28,
    marginBottom: 4,
  },
  kindMark: {
    position: 'absolute',
    bottom: 8,
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  kindMarkVowel: {
    backgroundColor: colors.vowel,
  },
  kindMarkConsonant: {
    backgroundColor: colors.consonant,
  },
  kindMarkActive: {
    backgroundColor: colors.onAccent,
  },
});
