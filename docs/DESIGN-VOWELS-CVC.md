# Design: vowels, consonants, and CVC word building

This is a design for the next two learning features. It does not add app code. Implementation lands in later pull requests, one slice at a time.

**Order**

1. Teach that letters come in two kinds: vowels and consonants.
2. Then let the child build and blend short CVC words.

Phase 1 (tap a letter, hear its sound) is already on `main`. These features stay in the local Expo app. API and database work stay deferred until Phase 3.

Sessions stay short: about 5–10 minutes. A session is one visit, not a full curriculum.

Related plan sections: [delivery phases](PLAN.md#16-delivery-phases), [audio strategy](PLAN.md#6-audio-strategy), [Step 7 CVC blending](PLAN.md#step-7--cvc-blending).

---

## Shared rules

- Audio-first. The child should not need to read instructions.
- Big tap targets. Prefer tap over drag for the first slice.
- Reuse the existing letter-sound clips in `assets/sounds/` and the `LetterTile` component.
- Isolated letter sounds stay recorded clips. Device TTS is allowed only as a whole-word fallback.
- Colour is a consistent cue, never the only cue. Each tile also has an accessibility label, and the intro screens say the category out loud through pictures and sound.
- No ads, no third-party tracking, no account.

### Colour code

Add two letter-kind colours to `src/theme.ts` and use them everywhere a letter appears, including the existing A–Z grid.

| Kind | Default colour | Meaning on screen |
| --- | --- | --- |
| Vowel | Coral / warm red (`#E85D4C` fill or border) | Open-mouth sound |
| Consonant | Teal (`#2A9D8F` fill or border) | Bump sound |

The current cream tile and orange selected state can stay. Kind colour shows as the tile border and a small kind mark. Selected state still uses the existing orange highlight so “I tapped this” stays obvious.

Caregiver screens may name the colours. Kid screens show the colours and play the sound.

### Letter kinds

| Letters | Kind in this phase | Notes |
| --- | --- | --- |
| `a e i o u` | Vowel | Short sounds only: apple, egg, itch, octopus, umbrella |
| All other letters, including `y` | Consonant | `y` as a vowel is a later topic |

Default: treat `y` as a consonant in sorting and CVC. Do not teach “y can be a vowel” on kid screens yet.

### Local progress (until Phase 3)

No API or database in this design. Store a small local record on device:

- `letterKindsUnlocked` / `cvcUnlocked`
- recent sort attempts
- recent CVC attempts
- last session time

Use on-device storage (`AsyncStorage` or the current Expo equivalent). Phase 3 can later map the same events onto `attempts` and `progress`.

---

## Feature 1 — Introducing vowels and consonants

### Learning goal

Before any word building, the child can tell that letters come in two kinds:

- **Vowels** (`a e i o u`): open-mouth sounds you can hold.
- **Consonants**: lips, tongue, or teeth bump the sound.

The child does not need the words “phoneme” or “grapheme.”

### Learning flow

Keep the existing A–Z grid as home. Add a short path:

```mermaid
flowchart LR
  Home["Home: A-Z grid<br/>colour-coded tiles"] --> MeetV["Meet the 5 vowels"]
  MeetV --> MeetC["Meet a few consonants"]
  MeetC --> Sort["Tap-sort letters"]
  Sort --> Check["Short check"]
  Check -->|"understood"| Unlock["Unlock word building"]
  Check -->|"not yet"| Sort
```

A full first visit:

1. Home grid, now colour-coded. Tapping a letter still plays its sound.
2. **Meet vowels** (about 2 minutes). Five large vowel tiles. Tap to hear the short sound. A picture cue appears: apple, egg, itch, octopus, umbrella. A simple mouth illustration shows an open mouth. Optional hold: the vowel clip can loop once while the tile is held.
3. **Meet consonants** (about 2 minutes). Start with four: `m`, `s`, `t`, `p`. Stretchy sounds (`m`, `s`) can be held. Bump sounds (`t`, `p`) play once. A simple picture shows lips or tongue bumping.
4. **Sort** (about 2 minutes). One item at a time. The child taps the letter, hears the sound, then taps the vowel group or the consonant group.
5. **Check** (about 1 minute). Five new items. Success unlocks word building.

If the child leaves mid-path, home still works as the letter-sound grid. The next visit can resume at the last unfinished step.

### Screens

| Screen | What the child sees | What happens |
| --- | --- | --- |
| Home | Colour-coded A–Z grid, hero letter, two large entries: **Vowels** and **Words** | Words stays locked until the check passes. A lock icon plus a spoken cue is enough; no paragraph of text. |
| Meet vowels | Five vowel tiles and a picture for each | Tap plays the existing vowel clip |
| Meet consonants | Four starter consonants | Tap plays the existing consonant clip |
| Sort | One letter tile, two big group bins | Tap letter, then tap a bin |
| Check | Same as sort, five items, no hints after the first miss | 4 of 5 correct unlocks words |
| Result | Stars or a simple celebration | Then home, with Words unlocked |

Tap-to-place is the default. Drag-and-drop can come later if tap sorting feels too easy or too hard.

Wrong sort: the tile gently returns, the correct group pulses, and the sound plays again. No harsh fail state.

### Unlock rule

Default: unlock CVC when the child sorts **4 of 5** check items correctly in one check.

If the check is missed, the child can try again in the same session or next time. Home letter sounds stay available either way.

This is a light understanding check, not a grade.

### Data and content

Add a `kind` field to the letter catalog in `src/letters.ts`:

```ts
type LetterKind = 'vowel' | 'consonant';

type LetterSound = {
  letter: string;
  sound: number;
  kind: LetterKind;
};
```

Content needed:

| Item | Source | Notes |
| --- | --- | --- |
| 26 letter sounds | Existing `assets/sounds/*.wav` | Already shipped |
| Vowel picture cues | New images in `assets/pictures/vowels/` | apple, egg, itch, octopus, umbrella |
| Consonant picture cues | New images for `m s t p` first | mouth, sun, tap, pig, or similar |
| Mouth / bump illustrations | Two simple drawings | Open mouth vs bump |
| Sort deck | Derived from letter catalog | First slice: `a e i o u m s t p` |

Picture licensing: use original drawings committed to the repo, or images with a clear redistributable license recorded next to the asset. Do not use unlicensed clip art.

Keyword audio (“a, apple”) is optional. Default: picture plus the existing letter-sound clip. Do not use TTS for the isolated sound.

### Reuse

- `LetterTile` gains an optional `kind` colour. Home, vowel, consonant, sort, and later CVC screens all use it.
- `playLetterSound` stays the only path for isolated sounds.
- Theme tokens stay in `src/theme.ts`.

### Component and module structure

The current app is a single `App.tsx`, not Expo Router. First slices can keep a small screen state in the app shell:

`home | meetVowels | meetConsonants | sort | check`

Proposed modules:

```text
src/
  letters.ts                 # add kind
  theme.ts                   # add vowel/consonant colours
  LetterTile.tsx             # kind-aware border
  playLetterSound.ts         # unchanged for isolated sounds
  content/
    letterKinds.ts           # vowels, starter consonants, picture keys
  features/letter-kinds/
    MeetVowelsScreen.tsx
    MeetConsonantsScreen.tsx
    SortScreen.tsx
    CheckScreen.tsx
  progress/
    localProgress.ts         # unlock + recent attempts
```

Expo Router can wait until there are enough screens to justify file-based routes.

### API or DB changes

**Deferred.** Letter kinds are static content. Unlock state stays on device. No `/v1` routes and no migrations in this feature.

### Tests

| Layer | What to cover |
| --- | --- |
| Unit | `a e i o u` are vowels; `y` and `b` are consonants; sort scoring; unlock at 4/5 |
| Component | Home tiles expose vowel/consonant accessibility labels; tapping a sort bin records the choice |
| Manual | Colour is visible; sounds still play; locked Words entry does not open CVC |

### First slice

Smallest useful PR after this design:

1. Colour-code the existing A–Z grid.
2. Add the Meet vowels screen with the five short-vowel clips and picture cues.
3. Add a 4-item tap sort using only `a`, `i`, `m`, `s`.
4. Persist a local “sort practiced” flag. Full unlock can land in the next slice.

Definition of done for the first slice:

- [ ] Home tiles show the vowel/consonant colour code.
- [ ] Tapping a letter still plays its recorded sound.
- [ ] Meet vowels shows `a e i o u` with picture cues.
- [ ] The child can tap-sort four letters into two groups.
- [ ] No API, database, or CVC builder in this slice.

> **Engineering focus — shared UI tokens and a gated learning path**  
> Skills: reusable tile components, theme tokens, simple screen state, local persistence.  
> Trade-offs: tap-sort before drag-and-drop; colour plus labels rather than colour alone; unlock stored on device until a backend exists.  
> Design checks: the A–Z grid still teaches letter sounds; the new path stays within a short session.

---

## Feature 2 — CVC word builder

### Learning goal

After the child can tell vowels from consonants, they can build a short word such as **sat**, hear each sound, then hear the blend. They can change any slot: slot 1 is a consonant, slot 2 is a vowel, slot 3 is a consonant. The vowel stays visibly in the middle.

A guided start still comes first (`sat` → `mat`). After that, free mode lets the child change each slot on their own.

### Slot rules

The child-facing rule stays simple:

- The middle tile is a coral vowel.
- The two side tiles are teal consonants.

The app enforces a slightly stricter letter set so the rule does not lie.

| Slot | Kind | Allowed letters | Hidden from this slot |
| --- | --- | --- | --- |
| 1 | Consonant | `b c d f g h j k l m n p r s t v w y z` | `q`, `x` |
| 2 | Vowel | `a e i o u` | all consonants, including `y` |
| 3 | Consonant | `b c d f g k l m n p r s t v w x y z` | `q`, `h`, `j` |

Why those exclusions:

- `q` almost never stands alone in a short CVC word.
- `x` at the start is not a usual kindergarten CVC onset. At the end it spells `/ks/` in common words such as `fox`, `box`, and `six`, so slot 3 allows `x`.
- `y` at the start is a consonant in words such as `yes`, `yet`, `yak`, and `yum`. At the end it helps spell vowel teams in common words such as `boy`, `toy`, `day`, and `key`, so slot 3 allows `y`. Those words play as a whole word, with the hint **y changes the vowel sound**.
- `w` at the end helps spell vowel teams in common words such as `cow`, `saw`, and `new`, so slot 3 allows `w`. Those words play as a whole word, with the hint **w changes the vowel sound**.
- `h` and `j` stay hidden in slot 3. Common kid words that end with those letters, such as `ash` or words that start with a vowel, are outside these slot rules. `bah` is not needed.
- `c` and `k` are both allowed. In this phase both use the hard sounds already in the clip set. Soft `c` is a later lesson.

First guided words still use the smaller starter set `m s f l t p n c` plus `a` and `i`. Free mode can offer the wider allowed set above.

### Interaction

Default: **tap a slot to open a picker**, not tap-to-cycle.

Cycling is a poor fit for a kindergartener on a phone or tablet: it is easy to overshoot, and the child cannot see the choices. A picker shows only the letters that belong in that slot.

Flow:

1. Three large slots sit in a row. Slot 1 and slot 3 use the teal consonant colour. Slot 2 uses the coral vowel colour.
2. The child taps a slot. That slot highlights. A small tray opens with only that slot’s letters, in the same colours.
3. The child taps a letter in the tray. The letter sound plays, the slot updates, and the tray closes.
4. A large **Blend** button sounds the word. Changing a slot does not auto-blend, so the child can change more than one letter before listening.
5. Tapping a filled slot’s letter, without opening the tray, plays that letter’s sound only.

The tray uses the same `LetterTile` component and colour code as the home grid. Targets stay large. Drag is not required.

Guided mode can open with the tray already limited to the next suggested letter, then free mode shows the full allowed set for that slot.

### Real words, nonsense words, and the blocklist

Many legal slot combinations are not real words. Nonsense-word blending is useful phonics practice, so free mode still sounds those combinations out.

Classify every completed three-letter string as one of:

| Class | Meaning | What the child gets |
| --- | --- | --- |
| `real` | On the curated real-word list and not blocklisted | Blend, picture if available, star |
| `nonsense` | Legal CVC letters, not a curated real word, not blocklisted | Blend playfully, no picture, no star |
| `blocked` | On the blocklist | Not offered by the picker; never celebrated |

The picker hides any letter that would finish a blocklisted string, so a child cannot put together an unfriendly word. Blocked strings are never shown with a picture and never celebrated. Do not add a spoken “bad word” lecture on the kid screen.

The blocklist is a caregiver-reviewed content file. It includes rude, sexual, and slur-like three-letter strings that the allowed letters can form. It can grow. A string on both lists is treated as blocked.

The curated real-word list lives in `src/content/cvcWords.ts`. It covers common, kid-appropriate short-vowel CVC words a child can build with the allowed letters, including words such as `let`, `not`, `fox`, `yes`, and `six`. Each word has a short definition and example. A caregiver should review that list.

Some of those words use letters outside the first guided starter set. They become reachable in free mode.

The live blocklist is in `src/content/cvcBlocklist.ts`. It started with rude, sexual, and slur-like three-letter strings, and it grows when new slot letters make more unfriendly strings possible.

Implementation should store the blocklist in lowercase and compare the built string exactly. Do not show blocklisted strings in the caregiver word list as successes.

### Learning flow

Words stays locked until Feature 1’s check passes.

```mermaid
flowchart LR
  Unlock["Words unlocked"] --> Guided["Guided: sat blend"]
  Guided --> Swap["Guided swap<br/>sat to mat"]
  Swap --> Free["Free mode<br/>change any slot"]
  Free --> Blend["Blend"]
  Blend --> Class{"Classify"}
  Class -->|"real"| Star["Picture and star"]
  Class -->|"nonsense"| Play["Sound it out"]
  Class -->|"blocked"| Stop["Not offered"]
```

A short session is 4–6 blends, about 5–10 minutes.

Modes, in order:

1. **Guided blend.** Start with `sat` already in the slots. The child taps Blend and hears `s`, `a`, `t`, then the word.
2. **Guided swap.** Only slot 1 is offered, and the tray highlights `m`, so `sat` becomes `mat`. Then blend again.
3. **Free mode.** Any slot can change. Slot 1 and 3 accept allowed consonants. Slot 2 accepts vowels. Blend after the child taps Blend.

The vowel slot stays the middle slot in every mode.

### Screens

| Screen | What the child sees | What happens |
| --- | --- | --- |
| Word home | Large **Words** entry | Starts guided mode until that path is done, then free mode |
| Builder | Three colour-coded slots and a Blend button | Tap a slot to open that slot’s picker |
| Picker | Letters allowed in the tapped slot | Tap places the letter and plays its sound |
| Blend | Same three tiles, highlight moves with audio | Then classify the string |
| Session end | Simple celebration for real-word stars | Return home |

The child can replay the blend. A large Next control is used in guided mode. In free mode the child can keep changing slots.

### Audio

There are hundreds of legal combinations, so recorded whole-word clips are not feasible for every string.

Blend playback is always:

1. Highlight slot 1, play its recorded letter sound.
2. Highlight slot 2, play its recorded letter sound.
3. Highlight slot 3, play its recorded letter sound.
4. Then play a whole-word ending that depends on the class.

| Class | Whole-word ending | Why |
| --- | --- | --- |
| `real`, recorded clip exists | Play the recorded word clip | Best quality for words the child will meet again |
| `real`, no clip yet | Device TTS may say the whole word | Temporary bridge for curated words only |
| `nonsense` | No TTS. Replay the three sounds a little closer together, then pause for the child to say it | TTS often misreads nonsense words or adds letter names |
| `blocked` | No whole-word audio | Do not celebrate or model the string as a word |

Isolated letter sounds never use TTS. If a letter clip is missing, skip that sound, keep the highlight moving, and do not invent a pronunciation.

Quality trade-offs:

- Recorded letter sounds stay consistent across devices.
- Recorded whole words are best, but only for the curated list.
- TTS whole words vary by device and voice, and can be wrong for unusual strings. Use TTS only for curated real words that are not yet recorded.
- Sound-by-sound nonsense blending is less “word-like,” but it stays honest and avoids a bad synthetic pronunciation.

Playback stays on `expo-audio`. Generalize `playLetterSound` into a clip player that can play a sequence and report when each clip ends, so highlighting can follow audio.

### Pictures

Only `real` words get pictures. Nonsense and blocked strings never get a picture.

Same licensing rule as vowel pictures: original or clearly licensed, noted in the repo. If a real word has no picture yet, still blend it and still award the star.

### Progress and mastery

Until Phase 3, keep progress on device.

Record an attempt when a blend finishes:

- the three letters
- class: `real`, `nonsense`, or `blocked`
- mode: `guided` or `free`
- completed blend: yes/no
- timestamp

Default mastery, for curated real words only:

- `familiar` after 3 completed blends of that word
- `practicing` after the first completed blend
- `mixed_up` if the child leaves the same real word twice without blending

Nonsense blends count as practice activity, not as mastery of a word. Blocked strings are not stored as successful blends.

Guided `sat` and `mat` blends count toward those two words. Free-mode real words count the same way.

A caregiver summary is out of scope for the first CVC slice. Home can show a simple star count for real words in the current session only.

### Data and content

| Item | Where it lives in this phase |
| --- | --- |
| Slot letter sets | `src/content/cvcSlots.ts` |
| Curated real words | `src/content/cvcWords.ts` |
| Blocklist | `src/content/cvcBlocklist.ts` |
| Letter sounds | Existing `assets/sounds/` |
| Word clips | `assets/sounds/words/` for curated real words, added as recorded |
| Pictures | `assets/pictures/words/` for curated real words |
| Unlock + attempts | Local device storage |

Classification helper:

```ts
type WordClass = 'real' | 'nonsense' | 'blocked';

function classifyCvc(letters: [string, string, string]): WordClass
```

Rules, in order: reject illegal slots; if blocklisted, `blocked`; if curated, `real`; otherwise `nonsense`.

No seed script and no Postgres until Phase 3. When the backend arrives, the curated real-word list becomes the seed for `words` and `word_phonemes`. Free-mode nonsense strings do not need database rows.

### Reuse

- Colour-coded `LetterTile` for slots and the picker.
- Existing letter-sound clips for the three phonemes.
- Theme tokens for slot size and highlight.
- Local progress helper from Feature 1.

### Component and module structure

```text
src/
  content/cvcSlots.ts          # allowed letters per slot
  content/cvcWords.ts          # curated real words
  content/cvcBlocklist.ts
  content/classifyCvc.ts
  audio/playClip.ts            # sequence playback + end events
  audio/playWord.ts            # recorded word, else TTS for real words only
  features/cvc/
    CvcBuilderScreen.tsx
    CvcSlots.tsx
    SlotPicker.tsx
    blendMachine.ts            # idle → sounding → blended
  progress/localProgress.ts
```

`blendMachine` owns highlight index and “blend finished.” The screen stays presentational. `SlotPicker` receives the tapped slot index and asks `cvcSlots` for the allowed letters.

### API or DB changes

**Deferred.** The Phase 3 plan already has `words`, `word_phonemes`, `attempts`, and `GET /v1/words/:id`. Keep the curated word shape close to that future payload. Free-mode classification can stay on the client.

No migrations in the CVC PRs.

### Tests

| Layer | What to cover |
| --- | --- |
| Unit | Slot 1 accepts `y` and rejects `a`, `q`, `x`; slot 2 accepts only `a e i o u`; slot 3 accepts `x`, `y`, and `w`, and rejects `h`, `j`, `q` |
| Unit | `sat` is `real`; `saf` is `nonsense` if not curated; a blocklisted string is `blocked` even if someone adds it to the real-word list |
| Unit | Blend order is letter, letter, letter, then the class-specific ending; nonsense does not call TTS; blocked does not play a whole word |
| Unit | Guided swap changes only slot 1 from `sat` to `mat` |
| Component | Tapping slot 2 opens a vowel-only picker; tapping a picker letter updates that slot |
| Manual | Colours stay coral/teal; highlight follows sound; a nonsense word blends without a star; a blocked string is not offered or celebrated |

### First slice

After the vowel/consonant path exists:

1. The shipped child path keeps Words locked until the check passes.
2. Guided start: `sat` in the three slots, blend with existing `s`, `a`, `t` clips.
3. Guided swap: slot 1 changes to `m`, then blend `mat`.
4. Free mode: tap any slot, pick an allowed letter for that slot, then Blend.
5. `sat` and `mat` classify as real words. A nonsense result such as `saf` still blends with letter sounds only. A blocklisted result is not offered or celebrated.
6. Whole-word audio: recorded clip if present, otherwise TTS only for curated real words.

Definition of done for the first CVC slice:

- [ ] The child can hear `s`, `a`, `t`, then the whole word.
- [ ] The active tile highlights while its sound plays.
- [ ] Guided swap changes `sat` to `mat`.
- [ ] In free mode, each slot can be changed with a picker limited to that slot’s letters.
- [ ] Real words can earn a star; nonsense words blend without a picture or star; blocked strings are not offered or celebrated.
- [ ] Isolated sounds never use TTS.
- [ ] No API or database changes.

> **Engineering focus — slot constraints and word classification**  
> Skills: constrained pickers, content classification, sequenced audio, local attempt records.  
> Trade-offs: picker instead of tap-to-cycle; nonsense blending without TTS; recorded whole words only for the curated list.  
> Design checks: the middle slot stays a vowel; blocked strings never get a picture or star; a missing clip does not crash the session.

---

## Suggested implementation order

Each item is one reviewable PR. No app code belongs in the design PR.

| Order | Slice | Depends on |
| --- | --- | --- |
| 1 | Colour-code A–Z tiles; Meet vowels; 4-item sort | Phase 1 MVP |
| 2 | Meet consonants; full sort; 4-of-5 check; unlock flag | Slice 1 |
| 3 | Guided `sat` blend and `sat` → `mat` swap; then free slot pickers, classification, and blocklist | Slice 2 |
| 4 | More pictures and recorded whole-word clips for curated real words | Slice 3 |

Sight words, caregiver progress view, API, and database stay after these slices.

---

## Open questions

Defaults are listed so implementation is not blocked.

1. **Is `y` a vowel here?** Default: no. Treat `y` as a consonant in sorting. Allow `y` in CVC slot 1 (`yes`, `yum`) and in slot 3 (`boy`, `day`, `key`).
2. **Drag or tap for sorting?** Default: tap the letter, then tap a group.
3. **Unlock threshold.** Default: 4 of 5 check items correct.
4. **Picture source.** Default: original drawings in the repo, with a license note.
5. **Whole-word audio.** Default: recorded clip for curated real words when available; TTS only for curated real words with no clip yet; nonsense uses sound-by-sound only.
6. **How to change a slot.** Default: tap the slot to open a picker of that slot’s letters. Do not use tap-to-cycle.
7. **When free mode starts.** Default: after the guided `sat` blend and `sat` → `mat` swap.
8. **Slot 3 exclusions.** Default: hide `q`, `h`, and `j` in the last slot. Allow `x`, `y`, and `w` so words such as `fox`, `boy`, and `cow` can be built.
9. **Nonsense words.** Default: blend them playfully, with no picture and no star.
10. **Blocklist handling.** Default: the picker does not offer a letter that would finish a blocklisted word. If one is somehow present, letter sounds only, no picture, no star, no whole-word audio.
11. **First vowels in CVC.** Default: guided mode starts with `a`; free mode offers all five short vowels.
12. **Session length.** Default: 4–6 blends, or one vowel path, then stop.
13. **Where unlock state lives.** Default: on-device storage.
14. **Should home stay the A–Z grid?** Default: yes. Colour-code it, and add Vowels and Words entries.
15. **Keyword phrases (“a, apple”).** Default: picture plus letter sound only in the first slice.
16. **When to add the backend.** Default: after the local learning loop works, as already planned for Phase 3.
