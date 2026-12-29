export type CvcAttempt = {
  word: string;
  wordClass: 'real' | 'nonsense' | 'blocked' | 'illegal';
  mode: 'guided' | 'free';
  completedBlend: boolean;
  at: number;
};

const attempts: CvcAttempt[] = [];
const realWordBlends = new Map<string, number>();
let cvcGuidedComplete = false;

export function isCvcGuidedComplete(): boolean {
  return cvcGuidedComplete;
}

export function markCvcGuidedComplete(): void {
  cvcGuidedComplete = true;
}

export function recordCvcAttempt(attempt: CvcAttempt): void {
  attempts.push(attempt);
  if (attempt.wordClass === 'real' && attempt.completedBlend) {
    realWordBlends.set(attempt.word, (realWordBlends.get(attempt.word) ?? 0) + 1);
  }
}

export function sessionStarCount(): number {
  let stars = 0;
  for (const count of realWordBlends.values()) {
    stars += count;
  }
  return stars;
}

export function realWordMastery(word: string): 'new' | 'practicing' | 'familiar' {
  const count = realWordBlends.get(word) ?? 0;
  if (count >= 3) {
    return 'familiar';
  }
  if (count >= 1) {
    return 'practicing';
  }
  return 'new';
}
