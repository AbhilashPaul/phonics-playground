import { isBlockedWord } from './cvcBlocklist';

/** Curated real CVC words. Edit this list to add or remove celebrated words. */
export const CVC_REAL_WORDS = [
  'sat',
  'mat',
  'sit',
  'tap',
  'pat',
  'nap',
  'pan',
  'pin',
  'fan',
  'man',
  'cat',
  'cap',
  'map',
  'tin',
  'lip',
  'sip',
  'fit',
  'fat',
  'lap',
  'sun',
  'cup',
  'hop',
  'mom',
  'sad',
  'hat',
  'ham',
  'jam',
  'ram',
  'rat',
  'bag',
  'bat',
  'pig',
  'dog',
  'dig',
  'bug',
  'bus',
  'bed',
  'red',
  'hen',
  'hot',
  'pot',
  'top',
  'mop',
  'log',
  'fog',
  'fun',
  'run',
] as const;

export type CvcRealWord = (typeof CVC_REAL_WORDS)[number];

const REAL_WORD_SET = new Set<string>(CVC_REAL_WORDS);

export function isCuratedRealWord(word: string): boolean {
  return REAL_WORD_SET.has(word.toLowerCase());
}

/** Placeholder pictures until licensed drawings are added. */
export const WORD_PICTURES: Record<string, string> = {
  sat: '🪑',
  mat: '🟫',
  sit: '🧎',
  tap: '👆',
  pat: '🤚',
  nap: '😴',
  pan: '🍳',
  pin: '📌',
  fan: '🪭',
  man: '👨',
  cat: '🐱',
  cap: '🧢',
  map: '🗺️',
  tin: '🥫',
  lip: '👄',
  sip: '🥤',
  fit: '👕',
  fat: '🧈',
  lap: '🦵',
  sun: '☀️',
  cup: '☕',
  hop: '🐰',
  mom: '👩',
  sad: '😢',
  hat: '🎩',
  ham: '🍖',
  jam: '🍓',
  ram: '🐏',
  rat: '🐀',
  bag: '👜',
  bat: '🦇',
  pig: '🐷',
  dog: '🐶',
  dig: '⛏️',
  bug: '🐛',
  bus: '🚌',
  bed: '🛏️',
  red: '🔴',
  hen: '🐔',
  hot: '🔥',
  pot: '🍲',
  top: '🔝',
  mop: '🧹',
  log: '🪵',
  fog: '🌫️',
  fun: '🎉',
  run: '🏃',
};

export function pictureForWord(word: string): string | undefined {
  return WORD_PICTURES[word.toLowerCase()];
}

export type WordMeaning = {
  definition: string;
  example?: string;
};

/**
 * Short meanings for curated real words. Edit here.
 * A caregiver should review these before a child uses them.
 */
export const WORD_MEANINGS: Record<CvcRealWord, WordMeaning> = {
  sat: { definition: 'Sat means you were sitting.', example: 'I sat on the mat.' },
  mat: { definition: 'A mat is a small rug on the floor.', example: 'Wipe your feet on the mat.' },
  sit: { definition: 'Sit means to rest on a chair or the floor.', example: 'Please sit down.' },
  tap: { definition: 'Tap means to touch something lightly.', example: 'Tap the drum.' },
  pat: { definition: 'Pat means to touch gently with your hand.', example: 'Pat the dog.' },
  nap: { definition: 'A nap is a short sleep.', example: 'The baby takes a nap.' },
  pan: { definition: 'A pan is a dish you cook food in.', example: 'The pan is on the stove.' },
  pin: { definition: 'A pin is a thin piece of metal that holds things.', example: 'The pin holds the paper.' },
  fan: { definition: 'A fan blows air to help you cool down.', example: 'Turn on the fan.' },
  man: { definition: 'A man is a grown-up boy.', example: 'The man waves hello.' },
  cat: { definition: 'A cat is a furry pet that says meow.', example: 'The cat naps in the sun.' },
  cap: { definition: 'A cap is a soft hat.', example: 'My cap is blue.' },
  map: { definition: 'A map is a drawing that shows places.', example: 'We find the park on the map.' },
  tin: { definition: 'A tin is a metal can that holds food.', example: 'The tin holds soup.' },
  lip: { definition: 'A lip is the edge of your mouth.', example: 'I sip with my lip on the cup.' },
  sip: { definition: 'Sip means to drink a little at a time.', example: 'Sip your milk.' },
  fit: { definition: 'Fit means the right size.', example: 'These shoes fit me.' },
  fat: { definition: 'Fat can mean a soft food like butter.', example: 'Butter is a kind of fat.' },
  lap: { definition: 'Your lap is the top of your legs when you sit.', example: 'The book is on my lap.' },
  sun: { definition: 'The sun is the bright star that lights the day.', example: 'The sun is warm.' },
  cup: { definition: 'A cup holds a drink.', example: 'My cup has milk.' },
  hop: { definition: 'Hop means to jump.', example: 'The bunny can hop.' },
  mom: { definition: 'Mom is a mother.', example: 'Mom reads with me.' },
  sad: { definition: 'Sad means you feel unhappy.', example: 'I feel sad when I lose a toy.' },
  hat: { definition: 'A hat is something you wear on your head.', example: 'My hat keeps the sun off.' },
  ham: { definition: 'Ham is a food made from pork.', example: 'We eat ham with bread.' },
  jam: { definition: 'Jam is a sweet fruit spread for bread.', example: 'I put jam on toast.' },
  ram: { definition: 'A ram is a male sheep.', example: 'The ram has horns.' },
  rat: { definition: 'A rat is a small animal with a long tail.', example: 'The rat is in the barn.' },
  bag: { definition: 'A bag holds things you carry.', example: 'My bag holds books.' },
  bat: { definition: 'A bat is a small animal that flies at night.', example: 'The bat sleeps in the day.' },
  pig: { definition: 'A pig is a farm animal that says oink.', example: 'The pig is pink.' },
  dog: { definition: 'A dog is a pet that says woof.', example: 'The dog likes to run.' },
  dig: { definition: 'Dig means to make a hole in the dirt.', example: 'Dig in the sand.' },
  bug: { definition: 'A bug is a tiny insect.', example: 'The bug is on the leaf.' },
  bus: { definition: 'A bus is a big vehicle that carries people.', example: 'The bus stops here.' },
  bed: { definition: 'A bed is where you sleep.', example: 'I go to bed at night.' },
  red: { definition: 'Red is a color, like a strawberry.', example: 'The apple is red.' },
  hen: { definition: 'A hen is a female chicken.', example: 'The hen lays eggs.' },
  hot: { definition: 'Hot means very warm.', example: 'The soup is hot.' },
  pot: { definition: 'A pot is a deep dish for cooking.', example: 'The pot is on the stove.' },
  top: { definition: 'A top is a toy that spins.', example: 'Spin the top.' },
  mop: { definition: 'A mop is a tool for washing the floor.', example: 'Mom uses a mop.' },
  log: { definition: 'A log is a thick piece of wood.', example: 'The log is by the tree.' },
  fog: { definition: 'Fog is a cloud close to the ground.', example: 'The fog makes it hard to see.' },
  fun: { definition: 'Fun means something that makes you happy.', example: 'The game is fun.' },
  run: { definition: 'Run means to move fast on your feet.', example: 'I run in the park.' },
};

export function meaningForWord(word: string): WordMeaning | null {
  const key = word.toLowerCase();
  if (isBlockedWord(key) || !isCuratedRealWord(key)) {
    return null;
  }
  return WORD_MEANINGS[key as CvcRealWord] ?? null;
}
