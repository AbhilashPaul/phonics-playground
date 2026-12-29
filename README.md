# Phonics Playground

A kid-friendly phonics app for early readers. The Phase 1 MVP is a local Expo app: tap a letter, hear its sound.

The learner sees all 26 letters as large tap targets. Each tap plays that letter’s sound, not the letter name. There are no ads and no third-party tracking.

**Plan:** [docs/PLAN.md](docs/PLAN.md)

**Next learning design:** [docs/DESIGN-VOWELS-CVC.md](docs/DESIGN-VOWELS-CVC.md) — vowels and consonants, then CVC word building.

## Run the app

```bash
npm install
npm run web
```

Then open the local Expo web URL. For a phone or simulator:

```bash
npm start
```

## Try the word builder

1. On the letter screen, tap the three-tile button to open Words.
2. The first word is `sat`. Tap the play button to hear the sounds, then the word.
3. Tap the first slot and choose `m` to make `mat`, then play again.
4. After that, tap any slot to change it. The middle slot only offers vowels.
5. Real words show a star and a placeholder picture. Tap `?` to hear a short meaning.
6. Made-up words still blend, and `?` says they are silly words.

Word lists, definitions, and the blocklist live in `src/content/`. Placeholder pictures are emoji until drawings are added. Whole-word audio uses device speech until recorded clips exist. A caregiver should review the definitions and blocklist.

## Checks

```bash
npm run typecheck
npm test
```

## Audio

Letter-sound clips live in `assets/sounds/`. They are CC0 files from Open Letter Sounds. See `assets/sounds/NOTICE.md`. Listen to every clip before the app is used with a learner.
