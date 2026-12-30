import assert from 'node:assert/strict';
import test from 'node:test';

import { createAdultChallenge, verifyAdultAnswer } from './adultCheck';
import {
  applyParentTimerAction,
  formatTimerRemaining,
  isLastMinute,
  parsePlayTimer,
  remainingMs,
  serializePlayTimer,
  startPlayTimer,
  syncPlayTimer,
  validateTimerMinutes,
  TIME_UP_SPEECH,
} from './playTimer';

test('timer minutes must be a whole number from 1 to 59', () => {
  assert.equal(validateTimerMinutes(1), 1);
  assert.equal(validateTimerMinutes(59), 59);
  assert.equal(validateTimerMinutes('15'), 15);
  assert.equal(validateTimerMinutes(0), null);
  assert.equal(validateTimerMinutes(60), null);
  assert.equal(validateTimerMinutes(90), null);
  assert.equal(validateTimerMinutes(5.5), null);
  assert.equal(validateTimerMinutes('abc'), null);
});

test('remaining time uses the wall-clock end time', () => {
  const started = startPlayTimer(10, 1_000);
  assert.equal(started.status, 'running');
  assert.equal(started.endsAt, 1_000 + 10 * 60_000);
  assert.equal(remainingMs(started, 1_000), 10 * 60_000);
  assert.equal(remainingMs(started, 1_000 + 4 * 60_000), 6 * 60_000);
  assert.equal(remainingMs(started, 1_000 + 10 * 60_000), 0);
  assert.equal(formatTimerRemaining(6 * 60_000), '6 min left');
  assert.equal(formatTimerRemaining(5 * 60_000 + 1, 5), '5 min left');
  assert.equal(formatTimerRemaining(30_000), 'Less than a minute');
  assert.equal(isLastMinute(30_000), true);
  assert.equal(isLastMinute(90_000), false);
});

test('an expired running timer becomes locked', () => {
  const started = startPlayTimer(5, 0);
  const stillRunning = syncPlayTimer(started, 4 * 60_000);
  assert.equal(stillRunning.status, 'running');

  const locked = syncPlayTimer(started, 5 * 60_000);
  assert.equal(locked.status, 'locked');
  assert.equal(locked.endsAt, started.endsAt);
});

test('reload restores a running timer or a lock after the end time', () => {
  const started = startPlayTimer(15, 10_000);
  const raw = serializePlayTimer(started);

  const restored = parsePlayTimer(raw, 10_000 + 2 * 60_000);
  assert.equal(restored.status, 'running');
  assert.equal(remainingMs(restored, 10_000 + 2 * 60_000), 13 * 60_000);

  const expired = parsePlayTimer(raw, 10_000 + 15 * 60_000);
  assert.equal(expired.status, 'locked');

  const lockedRaw = serializePlayTimer(expired);
  assert.equal(parsePlayTimer(lockedRaw, 10_000 + 40 * 60_000).status, 'locked');
  assert.equal(parsePlayTimer('not-json', 0).status, 'off');
});

test('reset and turning the timer off require the adult check', () => {
  const locked = syncPlayTimer(startPlayTimer(5, 0), 5 * 60_000);
  assert.equal(locked.status, 'locked');

  const blocked = applyParentTimerAction(locked, false, { type: 'off' }, 6 * 60_000);
  assert.equal(blocked.status, 'locked');

  const blockedRestart = applyParentTimerAction(
    locked,
    false,
    { type: 'start', minutes: 10 },
    6 * 60_000,
  );
  assert.equal(blockedRestart.status, 'locked');

  const turnedOff = applyParentTimerAction(locked, true, { type: 'off' }, 6 * 60_000);
  assert.equal(turnedOff.status, 'off');

  const restarted = applyParentTimerAction(
    locked,
    true,
    { type: 'start', minutes: 10 },
    6 * 60_000,
  );
  assert.equal(restarted.status, 'running');
  assert.equal(restarted.durationMinutes, 10);
  assert.equal(TIME_UP_SPEECH, "Time's up! Great work today.");
});

test('adult check accepts only the correct numeric answer', () => {
  const addition = createAdultChallenge(() => 0.1);
  assert.match(addition.prompt, /\+/);
  assert.equal(verifyAdultAnswer(addition, String(addition.answer)), true);
  assert.equal(verifyAdultAnswer(addition, ` ${addition.answer} `), true);
  assert.equal(verifyAdultAnswer(addition, String(addition.answer + 1)), false);
  assert.equal(verifyAdultAnswer(addition, 'twelve'), false);

  const multiplication = createAdultChallenge(() => 0.9);
  assert.match(multiplication.prompt, /×/);
  assert.equal(verifyAdultAnswer(multiplication, String(multiplication.answer)), true);
  assert.equal(verifyAdultAnswer(multiplication, ''), false);
});
