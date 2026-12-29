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

After the child can tell vowels from consonants, they can build a short word such as **sat**, hear each sound, then hear the blended word. They can swap one letter at a time (`sat` → `mat` → `map`) and see the vowel sitting in the middle.

### Scope for the first CVC set

Start with stretchable consonants and early consonants, plus short vowels.

| Group | Letters | Why |
| --- | --- | --- |
| Stretchable consonants | `m s f l` | The sound can be held, which helps blending |
| Early consonants | `t p n c` | Common kindergarten CVC letters; `c` uses the hard `/k/` sound already in the clip set |
| Vowels | `a i` first, then `o e u` | Short vowels only |

Do not introduce digraphs, blends (`st`, `fl`), magic-e, or sight words here.

### Word list source

Default: a curated list in app content, not a live dictionary.

Rules for the first list:

- Exactly three letters.
- Pattern consonant-vowel-consonant.
- Only letters from the starter set above, expanding as later slices add `e o u` and more consonants.
- Real, picturable words a kindergartener can know.
- Hard `c` only (`cat`, `cap`, `cot`). No `city`.

Suggested first-slice words:

`sat, mat, sit, tap, pat, nap, pan, pin, fan, man`

Suggested next expansion, still CVC:

`cat, cap, map, tin, lip, sip, fit, fat, lap, sun, cup, hop, mom, sad`

The earlier plan appendix (`cat, hat, map, sat, pig, sit, dog, fox, sun, cup, bed, red, hen, bus, bug`) stays a later pool. Some of those words use letters outside the first starter set (`d, g, h, r, b, x`).

Each word record:

```ts
type CvcWord = {
  text: 'sat';
  letters: ['s', 'a', 't'];
  pictureKey: 'sat';
  wordAudioKey: 'words/sat';
};
```

Letter sounds come from the existing per-letter clips. The word record does not duplicate phoneme audio.

### Learning flow

Words stays locked until Feature 1’s check passes.

```mermaid
flowchart LR
  Unlock["Words unlocked"] --> Build["Build the word<br/>three slots"]
  Build --> Blend["Hear s / a / t<br/>then sat"]
  Blend --> Swap["Swap one letter<br/>sat to mat"]
  Swap --> Blend
  Blend --> Next["Next word"]
```

A short session is 4–6 words, about 5–10 minutes.

Two modes, in this order:

1. **Build.** Three empty slots: consonant, vowel, consonant. The vowel slot uses the vowel colour. The child taps letter tiles into the slots, or the first slice can pre-place the word and let the child tap each tile to hear it. Default for the first slice: show the three tiles already in place, then blend. Free building comes in the next slice.
2. **Swap.** After a successful blend, one slot can change. Example chain: `sat` → `mat` → `map`. Only one letter changes at a time. The middle slot stays the vowel.

Blend playback:

1. Highlight first consonant, play its clip.
2. Highlight vowel, play its clip.
3. Highlight last consonant, play its clip.
4. Play the whole-word clip.
5. Show the picture.

If the child taps a tile during blend, play that letter’s sound only.

### Screens

| Screen | What the child sees | What happens |
| --- | --- | --- |
| Word home | Large **Words** entry, picture of the current word | Starts the next unfinished word |
| Builder | Three big slots and a small letter bank | Tiles keep vowel/consonant colours |
| Blend | Same three tiles, highlight moves with audio | Then picture + whole word |
| Swap | One slot marked as changeable | New letter, then blend again |
| Session end | Simple celebration | Return home |

The child can replay the blend. A large Next control moves on.

### Audio

| Clip | Rule |
| --- | --- |
| Letter sounds | Existing recorded clips only |
| Whole word | Recorded clip when available |
| Whole-word fallback | Device TTS may say the whole word if the clip is missing |
| Isolated sounds | Never TTS |

If a letter clip is missing, skip that sound, keep the highlight moving, and do not invent a pronunciation.

Whole-word TTS is a temporary bridge so the builder can ship before every word is recorded. Log missing word keys. Replace TTS as recordings land.

Playback stays on `expo-audio`, with `playsInSilentMode` already set by the letter-sound player. Generalize `playLetterSound` into a small clip player that can play a sequence and report when each clip ends, so highlighting can follow audio.

### Pictures

Each CVC word needs one clear picture (`sat` → a child sitting, `map` → a map, and so on). Same licensing rule as vowel pictures: original or clearly licensed, noted in the repo.

If a picture is missing, still blend the word. Do not block the session.

### Progress and mastery

Until Phase 3, keep progress on device.

Record an attempt when a blend finishes:

- word
- completed blend: yes/no
- swap used: yes/no
- timestamp

Default mastery for a word:

- `familiar` after 3 completed blends
- `practicing` after the first completed blend
- `mixed_up` if the child abandons the same word twice in one session

This is a local sketch. The later `attempts` / `progress` tables can store the same events.

A caregiver summary is out of scope for the first CVC slice. Home can show a simple star count for the current session only.

### Data and content

| Item | Where it lives in this phase |
| --- | --- |
| Word list | `src/content/cvcWords.ts` |
| Letter sounds | Existing `assets/sounds/` |
| Word clips | `assets/sounds/words/sat.wav` and similar, added as recorded |
| Pictures | `assets/pictures/words/` |
| Unlock + attempts | Local device storage |

No seed script and no Postgres until Phase 3. When the backend arrives, this word list becomes the seed for `words` and `word_phonemes`.

### Reuse

- Colour-coded `LetterTile` for slots and the letter bank.
- Existing letter-sound clips for the three phonemes.
- Theme tokens for slot size and highlight.
- Local progress helper from Feature 1.

### Component and module structure

```text
src/
  content/cvcWords.ts
  audio/playClip.ts            # sequence playback + end events
  audio/playWord.ts            # recorded word, else TTS fallback
  features/cvc/
    CvcBuilderScreen.tsx
    CvcSlots.tsx
    LetterBank.tsx
    blendMachine.ts            # idle → sounding → blended
  progress/localProgress.ts
```

`blendMachine` owns highlight index and “blend finished.” The screen stays presentational.

### API or DB changes

**Deferred.** The Phase 3 plan already has `words`, `word_phonemes`, `attempts`, and `GET /v1/words/:id`. This feature should keep the client word shape close to that future payload so the later swap is a data-source change, not a UI rewrite.

No migrations in the CVC PRs.

### Tests

| Layer | What to cover |
| --- | --- |
| Unit | Word list entries are CVC and use only allowed letters; swap changes exactly one index; blend order is letter, letter, letter, word |
| Unit | Missing letter clip does not throw; missing word clip uses the whole-word fallback path |
| Component | Three slots render; tapping blend starts the sequence with audio mocked |
| Manual | Highlight follows sound; `sat` → `mat` changes only the first letter; session stays short |

### First slice

After the vowel/consonant path exists:

1. Unlock is not required for the very first internal review build, but the shipped child path keeps Words locked until the check passes.
2. One word: `sat`.
3. Three colour-coded tiles, blend with existing `s`, `a`, `t` clips.
4. Whole word via recorded clip if present, otherwise TTS fallback.
5. One swap: `sat` → `mat`, then blend again.
6. Picture shown after the blend if the asset exists.

Definition of done for the first CVC slice:

- [ ] The child can hear `s`, `a`, `t`, then the whole word.
- [ ] The active tile highlights while its sound plays.
- [ ] Swapping the first letter changes `sat` to `mat` and blends again.
- [ ] Isolated sounds never use TTS.
- [ ] No API or database changes.

> **Engineering focus — sequenced audio and a small content model**  
> Skills: playback sequencing, highlight state, static content modules, local attempt records.  
> Trade-offs: show-and-blend before free letter placement; TTS only for whole words; defer the backend while keeping the word shape compatible with the later API.  
> Design checks: one letter swap changes one slot; the vowel stays in the middle; a missing clip does not crash the session.

---

## Suggested implementation order

Each item is one reviewable PR. No app code belongs in the design PR.

| Order | Slice | Depends on |
| --- | --- | --- |
| 1 | Colour-code A–Z tiles; Meet vowels; 4-item sort | Phase 1 MVP |
| 2 | Meet consonants; full sort; 4-of-5 check; unlock flag | Slice 1 |
| 3 | CVC blend for `sat`; one swap to `mat` | Slice 2 |
| 4 | Expand the starter word list; pictures; recorded whole-word clips as they exist | Slice 3 |
| 5 | Free letter placement into the three slots | Slice 4 |

Sight words, caregiver progress view, API, and database stay after these slices.

---

## Open questions

Defaults are listed so implementation is not blocked.

1. **Is `y` a vowel here?** Default: no. Treat `y` as a consonant until a later lesson.
2. **Drag or tap for sorting?** Default: tap the letter, then tap a group.
3. **Unlock threshold.** Default: 4 of 5 check items correct.
4. **Picture source.** Default: original drawings in the repo, with a license note.
5. **Whole-word audio before recordings exist.** Default: TTS may say the whole word only. Letter sounds stay recorded.
6. **First CVC interaction.** Default: tiles start in place for `sat`; free building comes after blend and swap work.
7. **First vowels in CVC.** Default: `a` and `i` first.
8. **Session length.** Default: 4–6 words, or one vowel path, then stop.
9. **Where unlock state lives.** Default: on-device storage.
10. **Should home stay the A–Z grid?** Default: yes. Colour-code it, and add Vowels and Words entries.
11. **Keyword phrases (“a, apple”).** Default: picture plus letter sound only in the first slice.
12. **When to add the backend.** Default: after the local learning loop works, as already planned for Phase 3.
