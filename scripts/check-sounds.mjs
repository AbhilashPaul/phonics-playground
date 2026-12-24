import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const SOUND_DIR = join(import.meta.dirname, '../assets/sounds');

test('ships one wav clip for every letter a-z', () => {
  const files = readdirSync(SOUND_DIR)
    .filter((name) => name.endsWith('.wav'))
    .sort();
  const expected = Array.from({ length: 26 }, (_, index) => `${String.fromCharCode(97 + index)}.wav`);
  assert.deepEqual(files, expected);
});
