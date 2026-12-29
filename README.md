# Phonics Playground

A kid-friendly phonics app for early readers. The Phase 1 MVP is a local Expo app: tap a letter, hear its sound.

The learner sees all 26 letters as large tap targets. Each tap plays that letter’s sound, not the letter name. There are no ads and no third-party tracking.

**Plan:** [docs/PLAN.md](docs/PLAN.md)

**Next learning design:** [docs/DESIGN-VOWELS-CVC.md](docs/DESIGN-VOWELS-CVC.md) — vowels and consonants, then CVC word building.

## Run the MVP

```bash
npm install
npm run web
```

Then open the local Expo web URL. For a phone or simulator:

```bash
npm start
```

## Checks

```bash
npm run typecheck
npm test
```

## Audio

Letter-sound clips live in `assets/sounds/`. They are CC0 files from Open Letter Sounds. See `assets/sounds/NOTICE.md`. Listen to every clip before the app is used with a learner.
