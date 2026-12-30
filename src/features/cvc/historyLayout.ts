export type HistoryLayout = 'side' | 'strip';

/** Wide enough for the builder and a history panel side by side. */
export const WIDE_HISTORY_MIN_WIDTH = 800;

export function historyLayoutForWidth(width: number): HistoryLayout {
  return width >= WIDE_HISTORY_MIN_WIDTH ? 'side' : 'strip';
}
