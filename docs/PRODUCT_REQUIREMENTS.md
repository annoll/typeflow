# Typeflow: Product Requirements

**Status:** v0.1, MVP scope approved 16 December 2026
**Date:** 16 December 2026
**Related:** DESIGN_SYSTEM.md, UI_UX_GUIDELINES.md, TECH_STACK.md, DEVELOPMENT_RULES.md

## 1. Product vision

Typeflow is a minimalist typing speed and training web app for everyone. You open it and start typing. After each test it shows what to improve and gives you a way to practice it.

**Product loop:** Test → Understand → Practice → Track → Test again

## 2. Target audience

| User | Need | What Typeflow gives them |
|---|---|---|
| Beginner | Learn key positions without feeling judged | Key-row drills, accuracy-first feedback, plain-language metrics |
| Intermediate (students, office workers, developers) | Break a speed plateau | Weak-key practice, trends |
| Advanced typist | Precise measurement, zero friction | Instant restart, keyboard control, raw WPM, consistency |

## 3. Core problems

1. Many typing tools report a score but not what to do next.
2. Training sites often feel like courses, and test sites often assume you are already fast.
3. Progress is hard to see across sessions.
4. Mobile typing tests are often an afterthought (broken focus, autocorrect interference, hidden text).
5. Sign-up walls delay the first test.

## 4. Unique selling proposition

> **Test in seconds, then practice exactly what slowed you down.**

This rests on three things:

- **Zero friction:** no account, the test is the home page.
- **Closed loop:** results lead directly to a weak-key drill.
- **Real mobile support:** touch-keyboard results are tracked separately from physical-keyboard results.

This is a product hypothesis. Validate it with real users after the MVP ships.

## 5. Feature architecture

```
Typeflow
├── Typing Test (core)
│   ├── Modes: Time, Words
│   ├── Options: punctuation, numbers, word list
│   └── Results (same screen)
├── Practice
│   ├── Weak keys (generated from your history)
│   └── Key-row drills (home, top, bottom, all)
├── Statistics
│   ├── Summary and personal bests
│   ├── Trends (WPM, accuracy)
│   ├── Weak keys
│   └── Test history
├── Settings
│   ├── Theme, typing display, caret
│   └── Data: export, import, reset
└── Leaderboard (future)
```

The **typing engine** is shared by Test and Practice. There is only one.

## 6. Main user journeys

### J1. First visit (any level)
1. Land on `/`. The test is ready with the default of 30 seconds.
2. Type. The timer starts on the first character.
3. See results in place.
4. Press restart, or choose "Practice weak keys".

**Success:** first test started with no sign-up, tutorial, or modal.

### J2. Returning improver
1. Open `/`. Last-used settings are restored.
2. Complete several tests.
3. Open Statistics and check the trend and weak keys.
4. Start a weak-key drill.

### J3. Beginner
1. Open Practice.
2. Choose the home-row drill.
3. Type with accuracy feedback and no countdown pressure.
4. Repeat or move to the next row.

### J4. Mobile user
1. Tap the text area. The soft keyboard opens.
2. Text stays visible above the keyboard.
3. Finish and read results without horizontal scrolling.

## 7. MVP scope

### 7.1 Must have

**Typing test**
- Time mode: 15, 30, 60, 120 seconds
- Words mode: 10, 25, 50, 100 words
- English word lists: Common 200 and Common 1000
- Punctuation and numbers toggles
- Live timer or word count, optional live WPM
- Restart at any moment
- Physical and touch keyboard support
- On-screen keyboard (desktop only, 1024px and up): Off, Glow, or Guide. Default Off on the test, Guide in practice drills. Saved separately for each.

**Results**
- WPM, raw WPM, accuracy, consistency
- Character breakdown: correct, incorrect, extra, missed
- WPM over time chart
- Missed keys and personal-best indicator

**Practice**
- Weak-key drill
- Home, top, bottom, and all-row drills

**Statistics (stored on the device)**
- Tests completed, time typed, average and best WPM, average accuracy
- WPM and accuracy trends
- Weak keys and recent history
- Personal bests per configuration

**Settings**
- Theme: light, dark, system
- Typing font size, caret style, smooth caret, live WPM on or off
- On-screen keyboard mode for test and practice
- Export, import, and reset data

### 7.2 Should have (only if Must is stable)
- Current day streak

### 7.3 Future possibilities (not committed)
- Accounts and cross-device sync
- Leaderboard with server-side validation
- Quote and custom-text modes
- More languages, including Filipino
- Structured lessons
- Daily goals and achievements
- Shareable result cards
- Installable PWA with offline support
- Command palette
- Alternative layouts (Dvorak, Colemak)

### 7.4 Why the leaderboard waits
A credible leaderboard needs accounts, a backend, server validation, anti-cheat, moderation, and a privacy policy. Shipping it early would delay the core experience and invite fake scores.

## 8. Metric definitions

These are the single source of truth.

| Metric | Definition |
|---|---|
| **WPM** | (characters in correctly completed words + their spaces + correct prefix of the unfinished last word) ÷ 5 ÷ minutes |
| **Raw WPM** | All character keystrokes including spaces, even ones later deleted, ÷ 5 ÷ minutes. Backspace is not counted. |
| **Accuracy** | Correct character keystrokes ÷ all character keystrokes × 100. Corrected mistakes still count. Backspace is not counted. |
| **Consistency** | max(0, 1 − standard deviation ÷ mean) × 100, using per-second raw WPM |

**Test rules**
- The timer starts on the first character.
- A restarted or abandoned test is not saved.
- Up to 8 extra characters are accepted past the end of a word.
- Space counts as a keystroke in accuracy: correct only if the word is typed exactly.
- A paused test is invalid for bests.
- Generated text never repeats a word back to back.
- Punctuation: `.` `,` `?` after about 12% of words, capitalizing the word after `.` or `?`.
- Numbers: about 10% of words are 1 to 4 digits.
- A result with accuracy under 50% or an idle gap over 5 seconds is shown but marked invalid. It does not affect bests or averages.
- Bests are separate per mode, length, word list, punctuation, numbers, and input type (physical or touch).
- Practice drills are saved but never count toward test bests.
- Drills have a fixed length of 25 words and no timer.
- Home, top, and bottom row drills use random letter groups (2 to 6 letters) from that row. The all-rows drill uses words from the Common 1000 list.
- The weak-key drill uses Common 1000 words with the most weak-key letters, and only letter keys.
- The first valid result of a setup is not labeled a new best.
- Statistics are shown per input type. Invalid results count toward tests completed, time typed, and history, not toward averages, bests, trends, or weak keys.
- Trends use the last 50 valid tests.

**Weak keys:** ranked by error rate over the last 50 sessions, only for keys with at least 20 attempts. With too little data, the drill says so and offers a normal drill.

## 9. Success criteria for the MVP

- A new visitor can start typing with zero clicks on desktop and one tap on mobile.
- No dropped or duplicated characters on the device test list (TECH_STACK.md §8).
- Metrics match hand-calculated fixtures.
- All Must-have features work in both themes, on mobile and desktop.

## 10. Delivery stages

| Stage | Outcome |
|---|---|
| 0. Design | Approved HTML mockup of test and results, desktop and mobile |
| 1. Foundation | Project setup, tokens, themes, top navigation |
| 2. Engine | Pure typing engine with unit tests |
| 3. Test screen | Desktop and mobile input working on real devices |
| 4. Results and storage | Results view, local persistence, bests |
| 5. Statistics | Summary, charts, history |
| 6. Practice | Drills using the same engine |
| 7. Polish | Settings, accessibility, performance, release |

## 11. Assumptions and open questions

**Approved decisions (16 December 2026)**
- The MVP is local-first with no accounts or backend. Data lives in the browser and can be lost if site data is cleared.
- The interface and word lists are English only at launch.
- Practice in the MVP is weak-key and key-row drills.
- The test screen uses layout A (Focus).
- Desktop has an optional on-screen keyboard. Mobile does not.

**Assumptions**
- One developer builds this.
- Word lists are adapted from google-books-ngram-frequency (CC BY 3.0). The credit must also appear in Settings before release.
