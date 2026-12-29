import type { WordClass } from '../content/classifyCvc';

export type BlendEnding = 'recorded-word' | 'tts-word' | 'sound-by-sound' | 'none';

export function blendEnding(wordClass: WordClass, hasRecordedWordClip: boolean): BlendEnding {
  if (wordClass === 'blocked' || wordClass === 'illegal') {
    return 'none';
  }
  if (wordClass === 'nonsense') {
    return 'sound-by-sound';
  }
  return hasRecordedWordClip ? 'recorded-word' : 'tts-word';
}

export function shouldCelebrate(wordClass: WordClass): boolean {
  return wordClass === 'real';
}
