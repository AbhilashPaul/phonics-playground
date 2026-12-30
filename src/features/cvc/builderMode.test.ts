import assert from 'node:assert/strict';
import test from 'node:test';

import {
  canOpenSlot,
  initialBuilderMode,
  lettersForPicker,
  modeAfterBlend,
  nextStepHint,
  skipToFreeMode,
} from './builderMode';

test('guided blend locks every slot until the child blends', () => {
  assert.equal(canOpenSlot('guided-blend', 0, false), false);
  assert.equal(canOpenSlot('guided-blend', 1, false), false);
  assert.equal(canOpenSlot('guided-blend', 2, false), false);
});

test('guided swap opens only the first slot and offers m', () => {
  assert.equal(canOpenSlot('guided-swap', 0, false), true);
  assert.equal(canOpenSlot('guided-swap', 1, false), false);
  assert.equal(canOpenSlot('guided-swap', 2, false), false);
  assert.deepEqual(lettersForPicker('guided-swap', 0, ['s', 'a', 't']), ['m']);
});

test('free mode offers slot letters, including nonsense endings, but not unfriendly words', () => {
  assert.equal(canOpenSlot('free', 0, false), true);
  assert.equal(canOpenSlot('free', 1, false), true);
  assert.equal(canOpenSlot('free', 2, false), true);
  assert.deepEqual(lettersForPicker('free', 1, ['s', 'a', 't']), ['a', 'e', 'i', 'o', 'u']);
  assert.equal(lettersForPicker('free', 2, ['s', 'a', 't']).includes('f'), true);
  assert.equal(lettersForPicker('free', 2, ['s', 'a', 't']).includes('x'), true);
  assert.equal(lettersForPicker('free', 2, ['b', 'o', 'y']).includes('y'), true);
  assert.equal(lettersForPicker('free', 2, ['c', 'o', 'w']).includes('w'), true);
  assert.equal(lettersForPicker('free', 2, ['s', 'e', 't']).includes('x'), false);
  assert.equal(lettersForPicker('free', 0, ['s', 'i', 't']).includes('t'), false);
});

test('busy blending keeps slots closed', () => {
  assert.equal(canOpenSlot('free', 0, true), false);
});

test('guided path advances from sat to mat to free mode', () => {
  assert.equal(modeAfterBlend('guided-blend', 'sat'), 'guided-swap');
  assert.equal(modeAfterBlend('guided-swap', 'mat'), 'free');
  assert.equal(modeAfterBlend('guided-blend', 'mat'), 'guided-blend');
});

test('skip and completed guided path start in free mode', () => {
  assert.equal(skipToFreeMode(), 'free');
  assert.equal(initialBuilderMode(false), 'guided-blend');
  assert.equal(initialBuilderMode(true), 'free');
});

test('each mode has a next-step hint', () => {
  assert.match(nextStepHint('guided-blend'), /hear sat/i);
  assert.match(nextStepHint('guided-swap', 'sat'), /choose M/i);
  assert.match(nextStepHint('guided-swap', 'mat'), /hear mat/i);
  assert.match(nextStepHint('free'), /change it/i);
});
