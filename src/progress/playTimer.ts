export const TIMER_STORAGE_KEY = 'phonics-playground.play-timer';
export const MIN_TIMER_MINUTES = 1;
export const MAX_TIMER_MINUTES = 59;
export const TIMER_PRESETS = [5, 10, 15, 20] as const;
export const TIME_UP_SPEECH = "Time's up! Great work today.";

export type PlayTimerStatus = 'off' | 'running' | 'locked';

export type PlayTimerState = {
  status: PlayTimerStatus;
  durationMinutes: number | null;
  endsAt: number | null;
  announced: boolean;
};

export const OFF_TIMER: PlayTimerState = {
  status: 'off',
  durationMinutes: null,
  endsAt: null,
  announced: false,
};

export function validateTimerMinutes(value: unknown): number | null {
  const minutes = typeof value === 'number' ? value : Number(String(value).trim());
  if (!Number.isInteger(minutes)) {
    return null;
  }
  if (minutes < MIN_TIMER_MINUTES || minutes > MAX_TIMER_MINUTES) {
    return null;
  }
  return minutes;
}

export function startPlayTimer(minutes: number, now: number): PlayTimerState {
  const valid = validateTimerMinutes(minutes);
  if (valid == null) {
    return { ...OFF_TIMER };
  }
  return {
    status: 'running',
    durationMinutes: valid,
    endsAt: now + valid * 60_000,
    announced: false,
  };
}

export function remainingMs(state: PlayTimerState, now: number): number {
  if (state.status !== 'running' || state.endsAt == null) {
    return 0;
  }
  return Math.max(0, state.endsAt - now);
}

export function isTimerExpired(state: PlayTimerState, now: number): boolean {
  if (state.status === 'locked') {
    return true;
  }
  return state.status === 'running' && state.endsAt != null && now >= state.endsAt;
}

export function syncPlayTimer(state: PlayTimerState, now: number): PlayTimerState {
  if (state.status === 'running' && isTimerExpired(state, now)) {
    return {
      ...state,
      status: 'locked',
    };
  }
  return state;
}

export function markTimerAnnounced(state: PlayTimerState): PlayTimerState {
  if (state.status !== 'locked') {
    return state;
  }
  return { ...state, announced: true };
}

export function formatTimerRemaining(ms: number, durationMinutes?: number | null): string {
  if (ms <= 0) {
    return "Time's up";
  }
  if (ms < 60_000) {
    return 'Less than a minute';
  }
  let minutes = Math.ceil(ms / 60_000);
  if (durationMinutes != null) {
    minutes = Math.min(minutes, durationMinutes);
  }
  return minutes === 1 ? '1 min left' : `${minutes} min left`;
}

export function isLastMinute(ms: number): boolean {
  return ms > 0 && ms < 60_000;
}

/** Parent actions only apply after the adult check succeeds. */
export function applyParentTimerAction(
  state: PlayTimerState,
  verified: boolean,
  action: { type: 'start'; minutes: number } | { type: 'off' },
  now: number,
): PlayTimerState {
  if (!verified) {
    return state;
  }
  if (action.type === 'off') {
    return { ...OFF_TIMER };
  }
  return startPlayTimer(action.minutes, now);
}

export function serializePlayTimer(state: PlayTimerState): string {
  return JSON.stringify({ version: 1, ...state });
}

export function parsePlayTimer(raw: string | null, now: number): PlayTimerState {
  if (raw == null || raw.trim() === '') {
    return { ...OFF_TIMER };
  }

  try {
    const parsed = JSON.parse(raw) as Partial<PlayTimerState>;
    if (parsed.status !== 'off' && parsed.status !== 'running' && parsed.status !== 'locked') {
      return { ...OFF_TIMER };
    }

    const durationMinutes =
      typeof parsed.durationMinutes === 'number' ? validateTimerMinutes(parsed.durationMinutes) : null;
    const endsAt = typeof parsed.endsAt === 'number' ? parsed.endsAt : null;
    const announced = parsed.announced === true;

    if (parsed.status === 'off') {
      return { ...OFF_TIMER };
    }

    if (parsed.status === 'locked') {
      return {
        status: 'locked',
        durationMinutes,
        endsAt,
        announced,
      };
    }

    if (durationMinutes == null || endsAt == null) {
      return { ...OFF_TIMER };
    }

    return syncPlayTimer(
      {
        status: 'running',
        durationMinutes,
        endsAt,
        announced: false,
      },
      now,
    );
  } catch {
    return { ...OFF_TIMER };
  }
}
