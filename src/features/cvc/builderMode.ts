import { type SlotIndex } from '../../content/cvcSlots';
import { lettersForKidFriendlySlot } from '../../content/cvcWords';

export type BuilderMode = 'guided-blend' | 'guided-swap' | 'free';

export function initialBuilderMode(guidedComplete: boolean): BuilderMode {
  return guidedComplete ? 'free' : 'guided-blend';
}

export function canOpenSlot(mode: BuilderMode, slot: SlotIndex, busy: boolean): boolean {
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

export function lettersForPicker(
  mode: BuilderMode,
  slot: SlotIndex,
  letters: readonly string[],
): readonly string[] {
  if (mode === 'guided-swap' && slot === 0) {
    return ['m'];
  }
  return lettersForKidFriendlySlot(slot, letters);
}

export function modeAfterBlend(mode: BuilderMode, word: string): BuilderMode {
  if (mode === 'guided-blend' && word === 'sat') {
    return 'guided-swap';
  }
  if (mode === 'guided-swap' && word === 'mat') {
    return 'free';
  }
  return mode;
}

export function nextStepHint(mode: BuilderMode, word = ''): string {
  if (mode === 'guided-blend') {
    return 'Tap ▶ to hear sat';
  }
  if (mode === 'guided-swap') {
    return word === 'mat' ? 'Tap ▶ to hear mat' : 'Tap S, then choose M';
  }
  return 'Tap a letter to change it';
}

export function skipToFreeMode(): BuilderMode {
  return 'free';
}
