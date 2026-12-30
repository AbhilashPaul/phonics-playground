import { useCallback, useEffect, useRef, useState } from 'react';

import { playLetterSound } from '../../playLetterSound';
import { speakAloud } from '../../audio/playWord';
import {
  applyParentTimerAction,
  formatTimerRemaining,
  isLastMinute,
  markTimerAnnounced,
  remainingMs,
  syncPlayTimer,
  TIME_UP_SPEECH,
  type PlayTimerState,
  OFF_TIMER,
} from '../../progress/playTimer';
import { loadPlayTimer, savePlayTimer } from '../../progress/playTimerStore';
import timerChime from '../../../assets/timer/chime.wav';

export function usePlayTimer() {
  const [state, setState] = useState<PlayTimerState>({ ...OFF_TIMER });
  const [now, setNow] = useState(() => Date.now());
  const [ready, setReady] = useState(false);
  const announcing = useRef(false);

  const persist = useCallback(async (next: PlayTimerState) => {
    setState(next);
    await savePlayTimer(next);
  }, []);

  useEffect(() => {
    let cancelled = false;
    void loadPlayTimer().then((loaded) => {
      if (!cancelled) {
        setState(loaded);
        setNow(Date.now());
        setReady(true);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const id = setInterval(() => {
      setNow(Date.now());
    }, 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (!ready) {
      return;
    }
    const synced = syncPlayTimer(state, now);
    if (synced.status !== state.status) {
      void persist(synced);
    }
  }, [now, persist, ready, state]);

  useEffect(() => {
    if (!ready || state.status !== 'locked' || state.announced || announcing.current) {
      return;
    }
    announcing.current = true;
    void (async () => {
      await playLetterSound(timerChime);
      await speakAloud(TIME_UP_SPEECH);
      await persist(markTimerAnnounced(state));
      announcing.current = false;
    })();
  }, [persist, ready, state]);

  const remaining = remainingMs(state, now);

  async function applyVerifiedAction(
    action: { type: 'start'; minutes: number } | { type: 'off' },
  ) {
    const next = applyParentTimerAction(state, true, action, Date.now());
    await persist(next);
  }

  return {
    ready,
    state,
    remainingMs: remaining,
    remainingLabel:
      state.status === 'running' ? formatTimerRemaining(remaining, state.durationMinutes) : null,
    lastMinute: state.status === 'running' && isLastMinute(remaining),
    locked: state.status === 'locked',
    applyVerifiedAction,
  };
}
