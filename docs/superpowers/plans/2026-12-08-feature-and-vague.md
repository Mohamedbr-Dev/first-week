# Small Features and Vague Requests Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add the two missing mission kinds, `feature` and `vague`, as a fourth daily mission from Wednesday.

**Architecture:** The base project holds the reference implementation of each new function; a site replaces it with a stub, so the existing quality gate (`checkSite`) works unchanged. A vague mission adds a `REQUEST` action: the player asks one of three questions; one answer reveals the condition a hidden check tests.

**Tech Stack:** React 19, Vite, Vitest, Playwright (Edge). From `game/`: `npm test`, `npx playwright test`.

**Spec:** [2026-12-08-feature-and-vague-design.md](../specs/2026-12-08-feature-and-vague-design.md)

## Global Constraints

- Monday and Tuesday generate exactly what they generate today (same kinds, ids, sites).
- A saved day keeps its missions: the kinds of a loaded day come from the save, not from the rules.
- Arabic UI, technical terms in English; `test/terms.test.js` stays green.
- No new project files.
- Day order: Bug, PR, then (from Wednesday) feature or vague, then Incident. Wednesday feature, Thursday vague, Friday picked by the seed.

## Review Focus

- A version 2 save on day 3 with three missions must still load and play with three missions.
- Redeploying the bug after the PR opened must not open later missions early.
- `REQUEST` with a question already asked, or out of range, changes nothing and costs nothing.
- A four-mission day must end with all four in the summary and in `weekAfter().used`.
- Friday's third kind depends only on the seed, never on the level.

### Task 1: Engine — fourth slot

**Files:** `src/world/rules.js`, `src/engine/generate.js`, `src/world/reducer.js`, `src/world/save.js`, `src/ui/day.js`, `src/ui/useGame.js`, `src/content/copy.js`; tests `test/week.test.js`, `test/world.test.js`, `test/save.test.js`.

**Interfaces:**
- `rules.DIFFICULTY[level][day-1]` has 4 entries `[bug, pr, extra, incident]`; `GOOD`/`BAD` gain `feature`, `vague`; `COST.REQUEST = 10`; `QUESTIONS = 3`.
- `kindsFor(day, daySeed)` in `generate.js`: days 1–2 `['bug','pr','incident']`, 3 adds `feature`, 4 `vague`, 5 seed-picked, before `incident`.
- `generateDay({ ..., kinds })`: optional override; missions keep `m1..mN` in order.
- Reducer: a deploy or review opens the mission right after it, if locked.
- `buildMissions(seed, level, day, used, kinds)`.
- Save accepts kinds `feature`, `vague`, optional `m4`, optional `requested` (integers).

Tests: day 3 has `feature` as m3 and `incident` as m4; day 4 `vague`; day 5 same kind for both levels; week has 18 distinct sites; days 1–2 unchanged; redeploying m1 with m2 open does not open m3; old three-mission day-3 save loads.

### Task 2: Vague requests — questions, answers, summary

**Files:** `src/world/reducer.js`, `src/ui/messages.js`, `src/ui/TicketPanel.jsx`, `src/ui/Desk.jsx`, `src/ui/Summary.jsx`, `src/content/copy.js`, `src/ui/theme.css`; tests `test/world.test.js`, `test/messages.test.js`, `e2e/week.spec.js`.

**Interfaces:**
- `REQUEST { missionId, question }`: only `vague`; integer `0 ≤ question < QUESTIONS` not yet in `requested`; appends it, logs `'requested' { question }`, advances `COST.REQUEST`.
- Story of a vague site: `questions: [{ text, answer, key? }]`, exactly one `key: true`.
- Message for `'requested'`: from the story's sender, `subject` = question, `text` = answer.
- Summary: per vague mission, `copy.vagueAsked(true|false|null)` — right question, only others, none.

### Task 3: Content — 3 features and 3 vague requests

**Files:** `src/content/project/{discount,orders,money,stock}.js`, `checks.js`, `patterns.js`, `stories.js`, `explanations.js`, `glossary.js` if needed; tests `test/patterns.test.js`, `test/explain.test.js`, `test/content.test.js`.

| Site | Kind | Diff. | File | Function | Hidden condition |
|---|---|---|---|---|---|
| `feat-bulk` | feature | 1 | discount.js | `bulkDiscount(cart)` | 3 exactly counts; original untouched |
| `feat-minimum` | feature | 2 | orders.js | `placeOrder` minimum 5 | 5 accepted; below rejected before charging |
| `feat-price-text` | feature | 1 | money.js | `formatPrice(n)` | `'3.00 TND'`, `'0.00 TND'` |
| `vague-loyal` | vague | 1 | discount.js | `loyaltyDiscount(cart, customer)` | loyal = 5 orders or more |
| `vague-low-stock` | vague | 2 | stock.js | `lowStock(stock)` | 3 or fewer, but 0 is not listed |
| `vague-cancel` | vague | 1 | orders.js | `canCancel(order)` | not after `shipped` or `delivered` |

Each: `earliestDay: 3`, stub `find/replace`, `expectVisible: 'fail'`, a visible check, a hidden check with Arabic `steps`, a pattern with lesson and 3 hints, a story (vague: 3 questions), an explanation, and two alternative fixes in `patterns.test.js`. Gate: 22/22.
