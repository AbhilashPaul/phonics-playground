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

The word history uses `@react-native-async-storage/async-storage`. Run `npm install` after pulling this change. If you use a custom dev build instead of Expo Go, rebuild that native app after installing.

## Try the word builder

1. On the letter screen, tap **Words** to open the word builder.
2. The first word is `sat`. Slots stay locked until you tap ▶. The screen says **Tap ▶ to hear sat**.
3. After that blend, the first slot opens and the screen says **Tap S, then choose M**. Blend `mat`.
4. Then any slot can change. The middle slot only offers vowels. Slot 1 can use `y` (`yes`). Slot 3 can use `x` (`fox`), `y` (`boy`), and `w` (`cow`). Tap **Free play** to skip the guided start.
5. After the guided start is finished or skipped, opening Words again goes straight to free play.
6. Real words show a star and a placeholder picture. Tap **What does it mean?** to hear a short meaning.
7. Words like `car`, `jar`, and `her` are real. The r changes the vowel, so the app plays the whole word and shows **r changes the vowel sound**. Words like `boy` and `cow` also play as whole words, with **y changes the vowel sound** or **w changes the vowel sound**. Other real words with a different vowel sound, such as `son` and `put`, also play as whole words.
8. Made-up words still blend, and **What does it mean?** says they are silly words. Unfriendly words are not offered.
9. Explored words stay on the Words screen, newest first. On a wide screen they sit in a side panel. On a phone they sit in a strip under the builder. Tap a word to hear its meaning. A refresh keeps the list. **Clear** asks for confirmation first.
10. A parent can tap **Timer** and answer a grown-up question, then choose 1 to 59 minutes. The countdown stays on the letter screen and the Words screen. When time is up, a chime plays, the app says **Time's up! Great work today.**, and both screens lock. A refresh keeps the lock. Only a parent can reset it, by answering the grown-up check and starting a new timer or turning the timer off.

Word lists, definitions, and the blocklist live in `src/content/`. Placeholder pictures are emoji until drawings are added. Whole-word audio uses device speech until recorded clips exist. A caregiver should review the definitions and blocklist.

## Checks

```bash
npm run typecheck
npm test
```

## Audio

Letter-sound clips live in `assets/sounds/`. They are CC0 files from Open Letter Sounds. See `assets/sounds/NOTICE.md`. Listen to every clip before the app is used with a learner.
