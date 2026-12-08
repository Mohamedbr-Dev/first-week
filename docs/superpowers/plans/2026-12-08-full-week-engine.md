# Full Week Engine Implementation Plan

**Goal:** Turn the single day into a Monday-to-Friday week with carried state, a difficulty curve, and a week summary.

**Spec:** [2026-12-08-full-week-design.md](../specs/2026-12-08-full-week-design.md)

**Tech Stack:** React 19, Vite, Vitest, Playwright (Edge). Run from `game/`: `npm test`, `npx playwright test`.

## Global Constraints

- Arabic UI, technical terms in English; `test/terms.test.js` must stay green.
- Day 1 with seed `x` must generate exactly the missions phase 1 generated for `x` (existing e2e seeds rely on it).
- A version 1 save must load as Monday of a new week, never be dropped.
- The reducer stays pure; mission generation stays outside it.

## Review Focus

- Replaying a later day must restore that day's starting trust and satisfaction, not the week's.
- A level set on Monday must not change on later days.
- Ending Friday must not offer a sixth day.
- An old save without `siteId` on missions must not break `used`.
- A `?seed=` link opened mid-week replaces the week and keeps a backup, as before.

### Task 1: Week state, seeds and save migration

**Files:** `src/world/rules.js`, `src/world/reducer.js`, `src/world/save.js`, `src/engine/generate.js`, `src/ui/day.js`; tests `test/week.test.js`.

**Interfaces:**
- `rules.DAYS = 5`, `rules.MORNING_RECOVERY = 0.5`, `rules.DIFFICULTY = { support: [...5 days of 3], solo: [...] }`.
- `newDay({ seed, missions, level = null, week })` → world version 2 with `week: { day, used, past, start: { trust, satisfaction } }`; each world mission keeps `siteId`.
- `weekAfter(world)` → the next day's `week`: `used` grows by today's siteIds, `past` gains `{ broken, saved, unfinished, lessonSite }` (siteIds), `start` recovers toward the start values by `MORNING_RECOVERY`.
- `generateDay({ seed, day = 1, level, used = [], ... })`; day seed is `seed` on day 1, else `${seed}:${day}`; difficulty from `DIFFICULTY`; prefer unused exact, then unused nearest, then used exact.
- `buildMissions(seed, level, day, used)`.
- `importSave` accepts version 1 and returns it migrated to version 2 Monday.

### Task 2: Next day, replay and week summary

**Files:** `src/ui/useGame.js`, `src/ui/Summary.jsx`, `src/ui/StatusBar.jsx`, `src/content/copy.js`, `src/ui/theme.css`; tests `e2e/week.spec.js`.

**Interfaces:**
- `game.nextDay()`: day < 5 → next day of the same week; day 5 → a new week with a random seed.
- `game.replay()`: same day, same `week`, so the same start values; on day 1 the level resets as before.
- Summary title names the day; on Friday it adds the week section (one line per day and the five lessons) and the button reads «أسبوع جديد».
- The status bar shows the day name before the clock.
