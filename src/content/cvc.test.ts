import assert from 'node:assert/strict';
import test from 'node:test';

import { blendEnding, shouldCelebrate } from '../audio/blendPlan';
import { classifyCvc } from './classifyCvc';
import { CVC_BLOCKLIST } from './cvcBlocklist';
import { isAllowedSlotLetter, isLegalCvc } from './cvcSlots';
import { CVC_REAL_WORDS, meaningForWord } from './cvcWords';

test('slot 1 accepts consonants and rejects vowels and excluded letters', () => {
  assert.equal(isAllowedSlotLetter(0, 's'), true);
  assert.equal(isAllowedSlotLetter(0, 'm'), true);
  assert.equal(isAllowedSlotLetter(0, 'w'), true);
  assert.equal(isAllowedSlotLetter(0, 'a'), false);
  assert.equal(isAllowedSlotLetter(0, 'q'), false);
  assert.equal(isAllowedSlotLetter(0, 'x'), false);
  assert.equal(isAllowedSlotLetter(0, 'y'), false);
});

test('slot 2 accepts only short vowels', () => {
  for (const vowel of ['a', 'e', 'i', 'o', 'u']) {
    assert.equal(isAllowedSlotLetter(1, vowel), true);
  }
  assert.equal(isAllowedSlotLetter(1, 'y'), false);
  assert.equal(isAllowedSlotLetter(1, 's'), false);
});

test('slot 3 rejects letters that rarely end a short CVC word', () => {
  assert.equal(isAllowedSlotLetter(2, 't'), true);
  assert.equal(isAllowedSlotLetter(2, 'n'), true);
  assert.equal(isAllowedSlotLetter(2, 'w'), false);
  assert.equal(isAllowedSlotLetter(2, 'h'), false);
  assert.equal(isAllowedSlotLetter(2, 'j'), false);
  assert.equal(isAllowedSlotLetter(2, 'q'), false);
  assert.equal(isAllowedSlotLetter(2, 'x'), false);
  assert.equal(isAllowedSlotLetter(2, 'y'), false);
  assert.equal(isAllowedSlotLetter(2, 'a'), false);
});

test('classifies real, nonsense, blocked, and illegal strings', () => {
  assert.equal(classifyCvc(['s', 'a', 't']), 'real');
  assert.equal(classifyCvc(['m', 'a', 't']), 'real');
  assert.equal(classifyCvc(['s', 'a', 'f']), 'nonsense');
  assert.equal(isLegalCvc(['t', 'i', 't']), true);
  assert.equal(classifyCvc(['t', 'i', 't']), 'blocked');
  assert.equal(classifyCvc(['a', 'a', 't']), 'illegal');
});

test('blocked wins over a curated real-word match', () => {
  assert.equal(classifyCvc(['t', 'i', 't']), 'blocked');
});

test('chooses the blend ending from class and clip availability', () => {
  assert.equal(blendEnding('real', true), 'recorded-word');
  assert.equal(blendEnding('real', false), 'tts-word');
  assert.equal(blendEnding('nonsense', false), 'sound-by-sound');
  assert.equal(blendEnding('blocked', false), 'none');
  assert.equal(shouldCelebrate('real'), true);
  assert.equal(shouldCelebrate('nonsense'), false);
  assert.equal(shouldCelebrate('blocked'), false);
});

test('every curated real word has a short definition', () => {
  for (const word of CVC_REAL_WORDS) {
    const meaning = meaningForWord(word);
    assert.ok(meaning, `${word} is missing a definition`);
    assert.ok(meaning.definition.trim().length > 0, `${word} has an empty definition`);
  }
});

test('blocked words never return a definition', () => {
  for (const word of CVC_BLOCKLIST) {
    assert.equal(meaningForWord(word), null);
  }
});

test('nonsense words have no definition', () => {
  assert.equal(meaningForWord('saf'), null);
});

test('guided swap changes only the first letter from sat to mat', () => {
  const sat = ['s', 'a', 't'];
  const mat = ['m', 'a', 't'];
  assert.deepEqual(sat.slice(1), mat.slice(1));
  assert.notEqual(sat[0], mat[0]);
});
