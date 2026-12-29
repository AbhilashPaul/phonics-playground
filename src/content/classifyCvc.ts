import { isBlockedWord } from './cvcBlocklist';
import { isLegalCvc, wordFromLetters } from './cvcSlots';
import { isCuratedRealWord } from './cvcWords';

export type WordClass = 'real' | 'nonsense' | 'blocked' | 'illegal';

export function classifyCvc(letters: readonly string[]): WordClass {
  if (!isLegalCvc(letters)) {
    return 'illegal';
  }

  const word = wordFromLetters(letters);
  if (isBlockedWord(word)) {
    return 'blocked';
  }
  if (isCuratedRealWord(word)) {
    return 'real';
  }
  return 'nonsense';
}
