import { isBlockedWord } from '../content/cvcBlocklist';

export type HistoryWordClass = 'real' | 'nonsense';

export type HistoryEntry = {
  word: string;
  wordClass: HistoryWordClass;
  timesExplored: number;
  lastExploredAt: number;
};

export const HISTORY_STORAGE_KEY = 'phonics-playground.cvc-history';

export function recordExploredWord(
  entries: readonly HistoryEntry[],
  word: string,
  wordClass: string,
  at: number,
): HistoryEntry[] {
  const key = word.toLowerCase();
  if (wordClass !== 'real' && wordClass !== 'nonsense') {
    return [...entries];
  }
  if (isBlockedWord(key) || key.length !== 3) {
    return [...entries];
  }

  const existing = entries.find((entry) => entry.word === key);
  const nextEntry: HistoryEntry = {
    word: key,
    wordClass,
    timesExplored: (existing?.timesExplored ?? 0) + 1,
    lastExploredAt: at,
  };

  return [nextEntry, ...entries.filter((entry) => entry.word !== key)];
}

export function clearHistory(): HistoryEntry[] {
  return [];
}

export function serializeHistory(entries: readonly HistoryEntry[]): string {
  return JSON.stringify({ version: 1, entries });
}

export function parseHistory(raw: string | null): HistoryEntry[] {
  if (raw == null || raw.trim() === '') {
    return [];
  }

  try {
    const parsed = JSON.parse(raw) as { entries?: unknown };
    if (!parsed || !Array.isArray(parsed.entries)) {
      return [];
    }

    const entries: HistoryEntry[] = [];
    for (const item of parsed.entries) {
      const entry = readEntry(item);
      if (entry) {
        entries.push(entry);
      }
    }
    return dedupeNewestFirst(entries);
  } catch {
    return [];
  }
}

function readEntry(item: unknown): HistoryEntry | null {
  if (!item || typeof item !== 'object') {
    return null;
  }

  const entry = item as Partial<HistoryEntry>;
  if (typeof entry.word !== 'string') {
    return null;
  }

  const word = entry.word.toLowerCase();
  if (word.length !== 3 || isBlockedWord(word)) {
    return null;
  }
  if (entry.wordClass !== 'real' && entry.wordClass !== 'nonsense') {
    return null;
  }
  if (typeof entry.timesExplored !== 'number' || entry.timesExplored < 1) {
    return null;
  }
  if (typeof entry.lastExploredAt !== 'number') {
    return null;
  }

  return {
    word,
    wordClass: entry.wordClass,
    timesExplored: entry.timesExplored,
    lastExploredAt: entry.lastExploredAt,
  };
}

function dedupeNewestFirst(entries: readonly HistoryEntry[]): HistoryEntry[] {
  const seen = new Set<string>();
  const ordered = [...entries].sort((left, right) => right.lastExploredAt - left.lastExploredAt);
  const result: HistoryEntry[] = [];

  for (const entry of ordered) {
    if (seen.has(entry.word)) {
      continue;
    }
    seen.add(entry.word);
    result.push(entry);
  }

  return result;
}
