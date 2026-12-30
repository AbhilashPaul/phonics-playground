import assert from 'node:assert/strict';
import test from 'node:test';

import { historyLayoutForWidth, WIDE_HISTORY_MIN_WIDTH } from './historyLayout';

test('phones use a compact history strip', () => {
  assert.equal(historyLayoutForWidth(390), 'strip');
  assert.equal(historyLayoutForWidth(WIDE_HISTORY_MIN_WIDTH - 1), 'strip');
});

test('wide screens use a side history panel', () => {
  assert.equal(historyLayoutForWidth(WIDE_HISTORY_MIN_WIDTH), 'side');
  assert.equal(historyLayoutForWidth(1280), 'side');
});
