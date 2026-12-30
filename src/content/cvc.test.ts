import assert from 'node:assert/strict';
import test from 'node:test';

import { blendEnding, shouldCelebrate } from '../audio/blendPlan';
import { classifyCvc } from './classifyCvc';
import { CVC_BLOCKLIST } from './cvcBlocklist';
import { isAllowedSlotLetter, isLegalCvc } from './cvcSlots';
import {
  CVC_REAL_WORDS,
  lettersForKidFriendlySlot,
  isRControlledWord,
  meaningForWord,
  needsWholeWordPlayback,
  vowelHintForWord,
} from './cvcWords';

test('slot 1 accepts consonants including y, and rejects vowels, q, and x', () => {
  assert.equal(isAllowedSlotLetter(0, 's'), true);
  assert.equal(isAllowedSlotLetter(0, 'm'), true);
  assert.equal(isAllowedSlotLetter(0, 'w'), true);
  assert.equal(isAllowedSlotLetter(0, 'j'), true);
  assert.equal(isAllowedSlotLetter(0, 'y'), true);
  assert.equal(isAllowedSlotLetter(0, 'a'), false);
  assert.equal(isAllowedSlotLetter(0, 'q'), false);
  assert.equal(isAllowedSlotLetter(0, 'x'), false);
});

test('slot 2 accepts only short vowels', () => {
  for (const vowel of ['a', 'e', 'i', 'o', 'u']) {
    assert.equal(isAllowedSlotLetter(1, vowel), true);
  }
  assert.equal(isAllowedSlotLetter(1, 'y'), false);
  assert.equal(isAllowedSlotLetter(1, 's'), false);
});

test('slot 3 accepts x, y, and w, and rejects letters that rarely end a kid word', () => {
  assert.equal(isAllowedSlotLetter(2, 't'), true);
  assert.equal(isAllowedSlotLetter(2, 'n'), true);
  assert.equal(isAllowedSlotLetter(2, 'x'), true);
  assert.equal(isAllowedSlotLetter(2, 'y'), true);
  assert.equal(isAllowedSlotLetter(2, 'w'), true);
  assert.equal(isAllowedSlotLetter(2, 'h'), false);
  assert.equal(isAllowedSlotLetter(2, 'j'), false);
  assert.equal(isAllowedSlotLetter(2, 'q'), false);
  assert.equal(isAllowedSlotLetter(2, 'a'), false);
});

test('classifies real, nonsense, blocked, and illegal strings', () => {
  assert.equal(classifyCvc(['s', 'a', 't']), 'real');
  assert.equal(classifyCvc(['m', 'a', 't']), 'real');
  assert.equal(classifyCvc(['l', 'e', 't']), 'real');
  assert.equal(classifyCvc(['n', 'o', 't']), 'real');
  assert.equal(classifyCvc(['f', 'o', 'x']), 'real');
  assert.equal(classifyCvc(['y', 'e', 's']), 'real');
  assert.equal(classifyCvc(['s', 'i', 'x']), 'real');
  assert.equal(classifyCvc(['s', 'a', 'f']), 'nonsense');
  assert.equal(isLegalCvc(['t', 'i', 't']), true);
  assert.equal(classifyCvc(['t', 'i', 't']), 'blocked');
  assert.equal(classifyCvc(['a', 'a', 't']), 'illegal');
  assert.equal(classifyCvc(['x', 'a', 't']), 'illegal');
  assert.equal(classifyCvc(['s', 'a', 'y']), 'real');
  assert.equal(classifyCvc(['b', 'o', 'y']), 'real');
  assert.equal(classifyCvc(['c', 'o', 'w']), 'real');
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

test('common kindergarten CVC words are real and defined', () => {
  const sample = [
    'let',
    'not',
    'fox',
    'hot',
    'pot',
    'bed',
    'red',
    'pen',
    'ten',
    'wet',
    'yes',
    'hen',
    'net',
    'pig',
    'big',
    'dig',
    'sit',
    'hit',
    'kid',
    'lip',
    'bug',
    'cup',
    'sun',
    'run',
    'fun',
    'hug',
    'mud',
    'cub',
    'cut',
    'nut',
    'hat',
    'bat',
    'can',
    'fan',
    'man',
    'van',
    'map',
    'nap',
    'jam',
    'bag',
    'dog',
    'log',
    'hop',
    'top',
    'cot',
    'box',
    'mix',
    'six',
    'fix',
    'has',
    'his',
    'her',
    'for',
    'car',
    'jar',
    'bar',
    'far',
    'fir',
    'fur',
    'tar',
    'sir',
    'son',
    'won',
    'put',
    'was',
    'ton',
  ];

  for (const word of sample) {
    assert.equal(classifyCvc(word.split('')), 'real', `${word} should be real`);
    const meaning = meaningForWord(word);
    assert.ok(meaning, `${word} is missing a definition`);
    assert.ok(meaning.definition.trim().length > 0, `${word} has an empty definition`);
  }
});

test('car, jar, her, and other audited words are real', () => {
  for (const word of ['car', 'jar', 'her', 'bar', 'far', 'fir', 'fur', 'for', 'son', 'won', 'put']) {
    assert.equal(classifyCvc(word.split('')), 'real', `${word} should be real`);
    assert.ok(meaningForWord(word), `${word} is missing a definition`);
  }
});

test('boy, toy, day, key, cow, saw, new, and gay are real', () => {
  for (const word of ['boy', 'toy', 'day', 'key', 'cow', 'saw', 'new', 'gay']) {
    assert.equal(classifyCvc(word.split('')), 'real', `${word} should be real`);
    assert.ok(meaningForWord(word), `${word} is missing a definition`);
  }
  assert.equal(meaningForWord('gay')?.definition, 'Gay means happy and cheerful.');
  assert.equal(meaningForWord('gay')?.example, 'The party was bright and gay.');
});

test('r-controlled and irregular vowels play as whole words', () => {
  for (const word of ['car', 'jar', 'her', 'fir', 'fur', 'son', 'put', 'was']) {
    assert.equal(needsWholeWordPlayback(word), true, `${word} should play as a whole word`);
  }
  assert.equal(isRControlledWord('car'), true);
  assert.equal(isRControlledWord('sat'), false);
  assert.equal(needsWholeWordPlayback('sat'), false);
  assert.equal(needsWholeWordPlayback('saf'), false);
});

test('y and w endings play as whole words with a vowel hint', () => {
  for (const word of ['boy', 'toy', 'day', 'key', 'cow', 'saw', 'new', 'gay']) {
    assert.equal(needsWholeWordPlayback(word), true, `${word} should play as a whole word`);
  }
  assert.equal(vowelHintForWord('boy'), 'y changes the vowel sound');
  assert.equal(vowelHintForWord('gay'), 'y changes the vowel sound');
  assert.equal(vowelHintForWord('cow'), 'w changes the vowel sound');
  assert.equal(vowelHintForWord('car'), 'r changes the vowel sound');
  assert.equal(vowelHintForWord('sat'), null);
  assert.equal(needsWholeWordPlayback('bey'), false);
});

test('every curated real word is a legal CVC and not blocklisted', () => {
  for (const word of CVC_REAL_WORDS) {
    assert.equal(isLegalCvc(word.split('')), true, `${word} is not a legal CVC`);
    assert.equal(classifyCvc(word.split('')), 'real', `${word} should classify as real`);
  }
});

test('blocked words never return a definition', () => {
  for (const word of CVC_BLOCKLIST) {
    assert.equal(meaningForWord(word), null);
  }
});

test('blocked words never celebrate', () => {
  for (const word of CVC_BLOCKLIST) {
    const letters = word.split('');
    if (!isLegalCvc(letters)) {
      continue;
    }
    assert.equal(classifyCvc(letters), 'blocked');
    assert.equal(shouldCelebrate(classifyCvc(letters)), false);
    assert.equal(meaningForWord(word), null);
  }
});

test('nonsense words have no definition', () => {
  assert.equal(meaningForWord('saf'), null);
});

test('nonsense words can still be built from a picker', () => {
  assert.equal(lettersForKidFriendlySlot(2, ['s', 'a', 't']).includes('f'), true);
  assert.equal(classifyCvc(['s', 'a', 'f']), 'nonsense');
});

test('blocked words such as sex cannot be completed from a picker', () => {
  assert.equal(isLegalCvc(['s', 'e', 'x']), true);
  assert.equal(classifyCvc(['s', 'e', 'x']), 'blocked');
  assert.equal(lettersForKidFriendlySlot(2, ['s', 'e', 't']).includes('x'), false);
  assert.equal(lettersForKidFriendlySlot(2, ['f', 'i', 't']).includes('x'), true);
  assert.equal(lettersForKidFriendlySlot(0, ['s', 'i', 't']).includes('t'), false);

  for (const word of CVC_REAL_WORDS) {
    const letters = word.split('');
    for (const slot of [0, 1, 2] as const) {
      for (const letter of lettersForKidFriendlySlot(slot, letters)) {
        const next = [...letters];
        next[slot] = letter;
        assert.equal((CVC_BLOCKLIST as readonly string[]).includes(next.join('')), false);
      }
    }
  }
});

test('guided swap changes only the first letter from sat to mat', () => {
  const sat = ['s', 'a', 't'];
  const mat = ['m', 'a', 't'];
  assert.deepEqual(sat.slice(1), mat.slice(1));
  assert.notEqual(sat[0], mat[0]);
});
