/**
 * Strings that must never be celebrated or shown with a picture.
 * Keep lowercase. Add new entries here after a caregiver review.
 */
export const CVC_BLOCKLIST = [
  'ass',
  'cum',
  'fag',
  'fuk',
  'sex',
  'tit',
  'twat',
  'dik',
  'fuc',
  'fux',
  'sux',
  'dix',
  'bum',
  'gun',
] as const;

const BLOCKLIST_SET = new Set<string>(CVC_BLOCKLIST);

export function isBlockedWord(word: string): boolean {
  return BLOCKLIST_SET.has(word.toLowerCase());
}
