export type AdultChallenge = {
  prompt: string;
  answer: number;
};

type RandomFn = () => number;

function randomInt(random: RandomFn, min: number, max: number): number {
  return min + Math.floor(random() * (max - min + 1));
}

/** A short question a kindergartener is unlikely to answer. Swap this module for a PIN later. */
export function createAdultChallenge(random: RandomFn = Math.random): AdultChallenge {
  if (random() < 0.5) {
    const left = randomInt(random, 12, 48);
    const right = randomInt(random, 11, 39);
    return {
      prompt: `What is ${left} + ${right}?`,
      answer: left + right,
    };
  }

  const left = randomInt(random, 3, 9);
  const right = randomInt(random, 3, 9);
  return {
    prompt: `What is ${left} × ${right}?`,
    answer: left * right,
  };
}

export function verifyAdultAnswer(challenge: AdultChallenge, raw: string): boolean {
  const trimmed = raw.trim();
  if (!/^\d+$/.test(trimmed)) {
    return false;
  }
  return Number(trimmed) === challenge.answer;
}
