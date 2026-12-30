export type SlotIndex = 0 | 1 | 2;

export const SLOT_LETTERS: Record<SlotIndex, readonly string[]> = {
  0: ['b', 'c', 'd', 'f', 'g', 'h', 'j', 'k', 'l', 'm', 'n', 'p', 'r', 's', 't', 'v', 'w', 'y', 'z'],
  1: ['a', 'e', 'i', 'o', 'u'],
  2: ['b', 'c', 'd', 'f', 'g', 'k', 'l', 'm', 'n', 'p', 'r', 's', 't', 'v', 'w', 'x', 'y', 'z'],
};

export function allowedLettersForSlot(slot: SlotIndex): readonly string[] {
  return SLOT_LETTERS[slot];
}

export function isAllowedSlotLetter(slot: SlotIndex, letter: string): boolean {
  return SLOT_LETTERS[slot].includes(letter.toLowerCase());
}

export function isLegalCvc(letters: readonly string[]): letters is [string, string, string] {
  return (
    letters.length === 3 &&
    isAllowedSlotLetter(0, letters[0]) &&
    isAllowedSlotLetter(1, letters[1]) &&
    isAllowedSlotLetter(2, letters[2])
  );
}

export function wordFromLetters(letters: readonly string[]): string {
  return letters.join('').toLowerCase();
}
