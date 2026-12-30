import { meaningForWord } from '../content/cvcWords';

export function speechForExploredWord(word: string, wordClass: 'real' | 'nonsense'): string | null {
  if (wordClass === 'nonsense') {
    return "That's a silly word!";
  }

  const meaning = meaningForWord(word);
  if (!meaning) {
    return null;
  }

  return meaning.example ? `${meaning.definition} ${meaning.example}` : meaning.definition;
}
