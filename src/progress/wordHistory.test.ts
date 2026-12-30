import assert from 'node:assert/strict';
import test from 'node:test';

import {
  clearHistory,
  parseHistory,
  recordExploredWord,
  serializeHistory,
  type HistoryEntry,
} from './wordHistory';

test('records a new word at the top of history', () => {
  const first = recordExploredWord([], 'sat', 'real', 10);
  const second = recordExploredWord(first, 'mat', 'real', 20);

  assert.deepEqual(
    second.map((entry) => entry.word),
    ['mat', 'sat'],
  );
});

test('blending a word already in history moves it to the top', () => {
  let entries: HistoryEntry[] = [];
  entries = recordExploredWord(entries, 'sat', 'real', 10);
  entries = recordExploredWord(entries, 'mat', 'real', 20);
  entries = recordExploredWord(entries, 'saf', 'nonsense', 30);
  entries = recordExploredWord(entries, 'sat', 'real', 40);

  assert.deepEqual(
    entries.map((entry) => entry.word),
    ['sat', 'saf', 'mat'],
  );
  assert.equal(entries[0]?.timesExplored, 2);
  assert.equal(entries[0]?.lastExploredAt, 40);
});

test('blocked and illegal words are never stored', () => {
  let entries = recordExploredWord([], 'sat', 'real', 10);
  entries = recordExploredWord(entries, 'tit', 'blocked', 20);
  entries = recordExploredWord(entries, 'tit', 'real', 30);
  entries = recordExploredWord(entries, 'aa', 'nonsense', 40);

  assert.deepEqual(
    entries.map((entry) => entry.word),
    ['sat'],
  );
});

test('clear history removes every entry', () => {
  const entries = recordExploredWord([], 'sat', 'real', 10);
  assert.deepEqual(clearHistory(), []);
  assert.equal(entries.length, 1);
});

test('serialization round-trips history and drops blocked words', () => {
  const entries = recordExploredWord(
    recordExploredWord([], 'sat', 'real', 10),
    'saf',
    'nonsense',
    20,
  );
  const restored = parseHistory(serializeHistory(entries));

  assert.deepEqual(restored, entries);
  assert.deepEqual(parseHistory('not-json'), []);
  assert.deepEqual(
    parseHistory(
      JSON.stringify({
        version: 1,
        entries: [
          { word: 'tit', wordClass: 'real', timesExplored: 1, lastExploredAt: 1 },
          { word: 'mat', wordClass: 'real', timesExplored: 1, lastExploredAt: 2 },
        ],
      }),
    ).map((entry) => entry.word),
    ['mat'],
  );
});
