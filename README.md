# CampusKit

**Your whole semester in one tab.** A single-page, fully offline study toolkit for college students in India, built with plain HTML, CSS and vanilla JavaScript — no backend, frameworks, CDNs, external fonts or API keys.

## How to run

Double-click `index.html` in any modern browser. No server, installation or internet connection is required.

Everything is saved in `localStorage` under the single key `campuskit`. Missing or corrupted data falls back to safe defaults automatically. Data stays on the device where the file was opened.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | App shell; loads scripts with normal `<script>` tags (no ES modules) |
| `style.css` | Responsive light/dark UI, desktop sidebar and mobile collapsible menu (works at 360px) |
| `js/data.js` | 105 hardcoded MCQs with an explanation for every option, 18-entry step-by-step doubt library, badge definitions |
| `js/app.js` | Storage + validation, navigation, XP/levels, streaks, badges, Home dashboard |
| `js/quest.js` | Quest Mode: worlds, level unlocking, scoring, stars, XP, failure revision links |
| `js/doubt.js` | Searchable Doubt Solver with related topics |
| `js/planner.js` | Exam Planner with nearest-exam-weighted daily plan and quest links |
| `js/attendance.js` | 75% attendance calculations and credit-weighted CGPA |
| `js/notes.js` | Extractive summary, definition flashcards and fill-in-the-blanks |
| `js/focus.js` | Timestamp-based 25/5 Pomodoro timer |
| `js/codehelper.js` | Basic rule-based Python/JavaScript pattern checks with 3 progressive hints |
| `js/resume.js` | Rule-based 100-point resume score and top 5 fixes |

## Modules

### 1. Quest Mode
Three worlds — **Python**, **DSA**, **Maths** — each with 5 topic levels of 5 MCQs plus a 10-question mixed Boss. Levels unlock in order after passing the previous one with **60%**. Every option reveals an explanation after you answer.

- **Stars:** normal levels 3/5 = 1★, 4/5 = 2★, 5/5 = 3★; Boss 6–7 = 1★, 8–9 = 2★, 10 = 3★.
- **XP:** 10 per correct answer, +20 for a perfect score. On replays you earn only the improvement over your previous best XP on that level (`max(0, runXP − bestXP)`), so repeating a level cannot farm XP.
- **Player level** increases every 100 XP. Badges include *Loop Master* (3★ in Python Loops), *Bug Slayer* (pass any Boss), *Perfect Run*, *All-Rounder*, *First Quest*, *On a Roll*, *Deep Work*, *Exam Strategist* and *Note Taker*.
- Failing a level shows a direct link to the Doubt Solver topic for that level.

### 2. Doubt Solver
18 built-in topics — one for every quest level plus debugging basics — with numbered steps and a worked example. Search is keyword-based and offline. If nothing matches, the app says so and suggests related topics.

### 3. Exam Planner
Add subjects with exam dates and topics. The daily plan allocates up to 3 topic slots per day, weighting **nearest exams first** (weight `1 / days remaining`, with the earliest deadline guaranteed a slot). Progress ticks off per topic, and unfinished quest levels matching each subject's name are shown with direct play links. Past exam dates, empty names and empty topics are rejected.

### 4. Attendance & CGPA
- At or above 75%: `classes you can skip = floor(attended / 0.75 − total)` (computed with exact integer arithmetic to avoid floating-point drift).
- Below 75%: `classes to attend in a row = 3 × total − 4 × attended`.
- Zero total classes and invalid counts are rejected.
- Grade points: O=10, A+=9, A=8, B+=7, B=6, C=5. SGPA = Σ(credits × grade point) / Σcredits; cumulative CGPA also weights previous CGPA by previous credits.

### 5. Notes to Study Pack
No AI — purely extractive rules over pasted text: frequency-scored summary sentences in original order, flashcards from definition-style sentences (`X is a …`, `X: …`, `X = …`), and up to 10 fill-in-the-blank questions with typed-answer checking and reveal. Short or empty input is handled gracefully with an honest message. Packs can be copied or downloaded as `.txt`.

### 6. Focus Timer
25/5 Pomodoro driven by `Date.now()` end timestamps (not decrementing counters), so background tabs and reloads stay accurate. Completing a focus session awards **15 XP** and counts toward your streak.

### 7. Code Helper
**Basic pattern checking only** — detects common Python/JavaScript mistakes such as `=` in `if`, missing colons, `&&` vs `and`, `==` vs `===`, `var`, `.length()`, mutable defaults and bare `except:`. Reveals 3 hints one at a time.

### 8. Resume Quick Check
Rule-based 100-point score: Sections (25), Action verbs (20), Numbers/results (20), Length (15), Contact details (20), plus the top 5 fixes ordered by impact.

## Streak
Counts consecutive days with at least one **passed quest level** or **finished focus session** (at most one increment per day).

## Privacy & safety
- No network requests, no external assets, no API keys.
- All user-entered text is HTML-escaped before being rendered.
- All state is stored under the single `campuskit` localStorage key and sanitized on load.
