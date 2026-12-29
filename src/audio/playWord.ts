import * as Speech from 'expo-speech';

import { blendEnding, type BlendEnding } from './blendPlan';
import type { WordClass } from '../content/classifyCvc';

export function recordedWordClip(_word: string): number | undefined {
  // Whole-word recordings are added under assets/sounds/words/ as they are made.
  return undefined;
}

export async function playWholeWord(word: string, wordClass: WordClass): Promise<BlendEnding> {
  const ending = blendEnding(wordClass, recordedWordClip(word) != null);

  if (ending === 'tts-word') {
    await speakWord(word);
  }

  return ending;
}

function speakWord(word: string): Promise<void> {
  return speakAloud(word);
}

export function speakAloud(text: string): Promise<void> {
  return new Promise((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) {
        return;
      }
      settled = true;
      clearTimeout(timeout);
      resolve();
    };
    const timeout = setTimeout(finish, Math.min(12000, 2000 + text.length * 90));

    try {
      Speech.stop();
      Speech.speak(text, {
        language: 'en-US',
        onDone: finish,
        onStopped: finish,
        onError: finish,
      });
    } catch (error) {
      console.warn('Could not speak text', error);
      finish();
    }
  });
}
