# Portfolio Demo Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn the game into a portfolio demo: a bilingual landing page, accounts on a FastAPI server, saves synced to the account, a «ملفي» page, and deploy docs.

**Architecture:** A new `api/` folder holds a small FastAPI app (users + one save per user) using async SQLAlchemy: Postgres in production, SQLite in tests and e2e. The game in `game/` gains a hand-written router (`/`, `/play`, `/login`, `/signup`, `/me`), a bilingual copy layer for the non-game pages, an API client, and a sync module. The game itself stays playable with no server.

**Tech Stack:** Python 3.14, FastAPI, SQLAlchemy 2 async (asyncpg / aiosqlite), `bcrypt`, `PyJWT`, pytest with FastAPI `TestClient`. React 19, Vite, Vitest, Playwright (Edge).

**Spec:** [2026-12-09-portfolio-demo-design.md](../specs/2026-12-09-portfolio-demo-design.md)

## Global Constraints

- The game is playable with no account and no server; nothing in `/play` waits on the network.
- No AI, no paid service. Hosting: Netlify (front), Render free (API), Neon free (Postgres).
- No secret in the repo: `api/.env` is gitignored before the first commit of `api/`; secrets come from env vars `DATABASE_URL`, `JWT_SECRET`, `ALLOWED_ORIGINS`.
- The old `backend/` in the main checkout is not touched, copied whole, or deleted.
- Password: at least 8 characters, stored with bcrypt. Token: JWT HS256, valid 7 days, sent as `Authorization: Bearer`, kept in localStorage key `first-week/token`.
- One save per user, JSON, at most 256 KB (262144 bytes of request body), opaque to the server.
- Login rate limit: 10 attempts per minute per IP, in memory. Login errors use one message for wrong email and wrong password.
- Emails are compared lowercased and trimmed.
- Landing, login, signup and «ملفي» exist in Arabic and English; the language toggle is remembered in localStorage key `first-week/lang`; the first visit follows `navigator.language`; `dir` follows the language. The game screen stays Arabic and `rtl`.
- Arabic UI with technical terms in English; `test/terms.test.js` stays green.
- Vite `base` becomes `'/'` so nested routes load assets.

## Review Focus

- An expired or invalid token while playing: the player is signed out quietly, play continues, local save untouched.
- API asleep or unreachable: landing and `/play` work; sign-in shows the wake-up note, then a clear error, never a blank screen.
- Remote save that fails `importSave`: keep the local day, upload the local save, never load the broken one.
- Local and remote saves that are identical: no question is asked.
- Two tabs open: a tab that stopped saving (`otherTab`) must not push to the account either.

---

### Task 1: API — accounts

**Files:** Create `api/app/{__init__,main,config,db,models,security,auth}.py`, `api/requirements.txt`, `api/requirements-dev.txt`, `api/.gitignore`, `api/tests/{conftest,test_auth}.py`, `api/pytest.ini`.

**Interfaces:**
- Produces: `POST /api/auth/signup {email, name, password}` → `201 {token, user:{id,email,name}}`; `409 {detail:"email_taken"}`; `422` for a short password or bad email.
- `POST /api/auth/login {email, password}` → `200 {token, user}`; `401 {detail:"bad_credentials"}`; `429 {detail:"too_many_attempts"}`.
- `GET /api/auth/me` → `200 user`; `401 {detail:"bad_token"}`.
- `GET /api/health` → `{status:"ok"}`.
- `get_current_user` dependency in `app/auth.py`, used by Task 2.
- `create_app(database_url, jwt_secret, allowed_origins)` in `app/main.py`; `app = create_app(...)` from env at import.

- [ ] **Step 1: Set up `api/`.** Create a venv in `api/.venv`. Requirements: `fastapi`, `uvicorn[standard]`, `sqlalchemy[asyncio]`, `asyncpg`, `aiosqlite`, `bcrypt`, `pyjwt`, `email-validator`. Dev: `pytest`, `httpx`. Add `api/.gitignore` with `.venv/`, `.env`, `*.db`, `__pycache__/`.
- [ ] **Step 2: Write failing tests in `tests/test_auth.py`.** Use a `client` fixture: `create_app("sqlite+aiosqlite:///<tmp>/t.db", "test-secret", ["http://localhost:5173"])` inside `TestClient` as a context manager, so startup creates the tables.
  - `test_signup_returns_token_and_user`
  - `test_signup_same_email_any_case_is_409`, using `A@x.io` then `a@x.io `
  - `test_signup_short_password_is_422`, with 7 characters
  - `test_login_ok`
  - `test_login_wrong_password_and_unknown_email_same_401`: both bodies equal `{"detail":"bad_credentials"}`
  - `test_login_eleventh_attempt_in_a_minute_is_429`
  - `test_me_with_token`
  - `test_me_with_bad_and_expired_token_is_401`: the expired token is made with `exp` in the past
  - `test_password_not_stored_plain`: read the row and check it is not the password and `bcrypt.checkpw` passes
  - `test_cors_allows_listed_origin_only`
- [ ] **Step 3: Run and watch them fail.** Run `cd api; .venv/Scripts/python -m pytest -q`. Expected: errors on import of `app.main`.
- [ ] **Step 4: Implement.**
  - `User` table: `id` UUID string, `email` unique, `name` up to 60, `password_hash`, `created_at`.
  - Tables are created on startup with `create_all`; no Alembic.
  - The rate limit is a dict of IP → recent timestamps, kept on `app.state`, so each test app starts clean.
- [ ] **Step 5: Run the tests.** Run `.venv/Scripts/python -m pytest -q`. Expected: all pass.
- [ ] **Step 6: Commit.** Run `git add api` and commit with `feat(api): accounts with bcrypt and JWT`. Check `git status` first so that `.venv` and `.env` are not listed.

### Task 2: API — the save

**Files:** Modify `api/app/models.py` and `api/app/main.py`; create `api/app/saves.py` and `api/tests/test_saves.py`.

**Interfaces:**
- Consumes: `get_current_user` from Task 1.
- Produces:
  - `GET /api/save` returns `200 {save, updated_at}`, or `404 {detail:"no_save"}` when there is none.
  - `PUT /api/save` takes any JSON object as the body. It returns `200 {updated_at}`. A body over 262144 bytes returns `413 {detail:"too_large"}`, and a body that is not an object returns `422`.

- [ ] **Step 1: Write failing tests.**
  - `test_no_save_is_404`
  - `test_put_then_get_round_trip`: the object comes back unchanged.
  - `test_put_replaces`
  - `test_put_too_large_is_413`, with 262145 bytes.
  - `test_put_array_is_422`
  - `test_save_needs_token`: 401 without a token.
  - `test_users_do_not_see_each_others_save`
- [ ] **Step 2: Run them and watch them fail.** Expected: 404 on the routes.
- [ ] **Step 3: Implement.**
  - Add a `Save` table: `user_id` as primary key and foreign key, `data` as `JSON().with_variant(JSONB, "postgresql")`, and `updated_at`.
  - Check the size on the raw `Request` body before parsing.
- [ ] **Step 4: Run the tests.** Run `.venv/Scripts/python -m pytest -q`. Expected: all pass.
- [ ] **Step 5: Commit.** Use `feat(api): one save per user`.

### Task 3: Routes, languages and the landing page

**Files:**
- Create `game/src/site/router.js`, `game/src/site/lang.js`, `game/src/site/copy.js`, `game/src/site/Landing.jsx`, `game/src/site/Site.jsx`, `game/src/site/site.css`, `game/public/_redirects`, `game/public/og.png`, `game/public/favicon.svg`, `game/test/site.test.js` and `game/e2e/site.spec.js`.
- Modify `game/src/main.jsx`, `game/index.html`, `game/vite.config.js` and the existing e2e specs that `goto('/?seed=…')`.

**Interfaces:**
- **`router.js`:**
  - `routeOf(pathname)` returns one of `'landing' | 'play' | 'login' | 'signup' | 'me'`. An unknown path returns `'landing'`, and a trailing slash is ignored.
  - `useRoute()` returns `[route, go(path)]` and listens to `popstate`.
  - `Link` is an `<a>` that calls `go`.
- **`lang.js`:**
  - `pickLang(stored, navigatorLanguage)` returns `'ar' | 'en'`. A stored value wins. Otherwise it returns `'ar'` when the navigator language starts with `ar`, and `'en'` for anything else.
  - `useLang()` returns `[lang, setLang]`. It persists `first-week/lang` and sets `document.documentElement.lang` and `dir`.
- **`site/copy.js`:** exports `siteCopy.ar` and `siteCopy.en`, which have the same keys. Tasks 4 and 5 add keys to both.
- **`Site.jsx`:** renders by route. `/play` renders the existing `<App/>` and forces `lang="ar" dir="rtl"`.

- [ ] **Step 1: Write the failing vitest tests in `test/site.test.js`.**
  - `routeOf` for `/`, `/play`, `/play/`, `/login`, `/signup`, `/me` and `/nope`.
  - `pickLang` for `('en','ar-TN')` → `'en'`, `(null,'ar-TN')` → `'ar'` and `(null,'fr-FR')` → `'en'`.
  - `siteCopy.ar` and `siteCopy.en` have identical key sets.
- [ ] **Step 2: Run them and watch them fail.** Run `npm test -- site`.
- [ ] **Step 3: Implement the router and the language helpers.**
  - Landing sections in both languages:
    - Hero: the title, one line on what it is, and the two buttons «جرّب الآن دون حساب» → `/play` and «أنشئ حسابًا» → `/signup`.
    - «ما الذي تتدرّب عليه»: the five mission kinds.
    - «كيف يعمل»: real code in the browser, no AI, and a seeded day.
    - Screenshots from the game.
    - A footer with a GitHub link to `https://github.com/Mohamedbr-Dev/advanturer-mvp`.
  - The landing fires `fetch(API + '/api/health')` once and ignores the result.
  - `API` is `import.meta.env.VITE_API_URL ?? 'http://localhost:8000'`.
  - `index.html` gets a description, Open Graph and Twitter tags pointing at `/og.png`, and the favicon.
  - `_redirects` is `/*  /index.html  200`.
  - In `vite.config.js`, set `base: '/'`.
- [ ] **Step 4: Move the existing e2e specs from `/` to `/play`.**
  - Replace `goto('/?seed=` with `goto('/play?seed=`.
  - Replace `goto('/')` with `goto('/play')`.
  - In `useGame.js`, `forgetSeedInUrl` keeps the pathname, so it needs no change.
- [ ] **Step 5: Add the e2e tests in `e2e/site.spec.js`.**
  - **Landing in Arabic, then switch to English:** `dir` becomes `ltr`, and it is still English after a reload.
  - **«جرّب الآن» opens the game:** the clock shows `09:00`.
  - **Language of the game:** opening `/play` directly shows Arabic even when the site language is English.
- [ ] **Step 6: Run everything.** Run `npm test`, `npx playwright test` and `npm run build`. Expected: all pass, and `dist/_redirects` exists.
- [ ] **Step 7: Commit.** Use `feat(site): bilingual landing page and routes`.

### Task 4: Sign up, sign in, «ملفي»

**Files:**
- Create:
  - `game/src/account/api.js`
  - `game/src/account/session.js`
  - `game/src/site/AuthForm.jsx`
  - `game/src/site/Me.jsx`
  - `game/test/account.test.js`
  - `game/e2e/account.spec.js`
- Modify:
  - `game/src/site/Site.jsx`
  - `game/src/site/copy.js`
  - `game/src/ui/StatusBar.jsx`, to add an account link or sign-in link
  - `game/playwright.config.js`

**Interfaces:**
- **`api.js`:**
  - `createApi(baseUrl, fetchImpl = fetch)` returns `{ signup, login, me, getSave, putSave }`. Each takes the token where needed.
  - Each call resolves to `{ ok: true, data }` or `{ ok: false, error }`.
  - `error` is one of: `'email_taken' | 'bad_credentials' | 'too_many_attempts' | 'bad_token' | 'no_save' | 'too_large' | 'invalid' | 'offline'`.
  - It never throws.
- **`session.js`:**
  - `useSession()` returns `{ user, token, signIn(token,user), signOut() }`.
  - It reads `first-week/token` on start and checks it with `me()`.
  - On `bad_token` it signs out quietly. On `offline` it keeps the token.
- **The two forms:**
  - `/signup` asks for email, name and password. `/login` asks for email and password.
  - While a request is pending longer than 3 seconds, the form shows `siteCopy[lang].waking`.
  - Each `error` maps to a message in `siteCopy`.
  - On success it goes to `/play`.
- **`/me`:**
  - When signed out, it redirects to `/login`.
  - It shows the name, the email, the current day, and one row per entry of `world.week.past` with the counts of broken, saved and unfinished.
  - It has a sign-out button.
  - It reads the save through Task 5's `currentWorld()`. Until Task 5 exists, it reads `loadWorld(localStorage)`.

- [ ] **Step 1: Write the failing vitest tests for `createApi`.** Use a fake `fetchImpl`:
  - It maps the status and detail to an `error` for every code listed above.
  - A rejected fetch gives `'offline'`.
  - It sends the `Authorization` header.
- [ ] **Step 2: Run them and watch them fail.** Then implement `api.js` and `session.js`, and run them again until they pass.
- [ ] **Step 3: Add the API as a second `webServer` in `playwright.config.js`.**
  - Command: `../api/.venv/Scripts/python -m uvicorn app.main:app --port 8199`, with `cwd: '../api'` and `url: 'http://localhost:8199/api/health'`.
  - Env: `DATABASE_URL=sqlite+aiosqlite:///./e2e.db`, `JWT_SECRET=e2e`, `ALLOWED_ORIGINS=http://localhost:4199`.
  - `e2e/server.js` sets `VITE_API_URL=http://localhost:8199`.
  - Delete `api/e2e.db` before the run, in the config file.
- [ ] **Step 4: Write the e2e tests in `account.spec.js`.**
  - **Sign up with a random email:** it lands on `/play`, and the status bar shows the name.
  - **Sign up again with the same email:** the taken-email message shows.
  - **Sign out, then sign in:** it works.
  - **Wrong password:** the bad-credentials message shows.
  - **`/me` after ending Monday:** it shows one past day.
  - **A tampered token in localStorage:** the page stays signed out and the game still plays.
- [ ] **Step 5: Implement the forms, `/me` and the status bar link.** Then run `npm test` and `npx playwright test`. Expected: all pass.
- [ ] **Step 6: Commit.** Use `feat(site): sign up, sign in and the profile page`.

### Task 5: Saves follow the account

**Files:**
- Create `game/src/account/sync.js`, `game/src/site/ChooseSave.jsx`, `game/test/sync.test.js`.
- Modify `game/src/ui/useGame.js`, `game/src/ui/App.jsx`, `game/src/site/Site.jsx`, `game/src/content/copy.js`, and `game/e2e/account.spec.js`.

**Interfaces:**
- **`sync.js`:**
  - `decideOnSignIn(localText, remoteSave)` returns one of these:

    | Situation | Result |
    |---|---|
    | Neither save exists | `'none'` |
    | Only remote exists and it is valid | `'load-remote'` |
    | Only local exists, or remote fails `importSave` | `'upload-local'` |
    | Both exist and are equal as `JSON.stringify` | `'none'` |
    | Both exist and differ | `'ask'` |

  - `createPusher({ push, delay = 2000 })` returns `{ schedule(world), flush() }`. Calls are debounced, the last world wins, and after a failure the next schedule retries.
- **`useGame(options)`:**
  - Takes an optional `{ onSaved(world) }`, called after every successful local save.
  - It is not called while `otherTab` is true.
  - It exposes `load(world)` (already internal) as `game.replaceWorld(world)`, which writes the backup first.
- **On sign-in:**
  - `Site` runs `decideOnSignIn`.
  - For `'ask'` it shows `ChooseSave`, which has two buttons naming the day of each save: `copy.fromAccount(day)` and `copy.fromDevice(day)`.
  - On `END_DAY` it calls `flush()`.
- **While a push is failing:** the status bar shows `copy.notSynced`.

- [ ] **Step 1: Write the failing tests in `test/sync.test.js`.**
  - Each `decideOnSignIn` case in the table above, including an invalid remote save.
  - `createPusher` with fake timers:
    - Three schedules within 2 s give one push, with the last world.
    - A failed push is retried on the next schedule.
    - `flush` pushes at once.
- [ ] **Step 2: Run them and watch them fail.** Then implement `sync.js` and run them again until they pass.
- [ ] **Step 3: Wire it in.**
  - Connect `useGame`, `Site` and `ChooseSave`.
  - Keep `/me` reading through `currentWorld()`, which returns the local save.
- [ ] **Step 4: Add the e2e tests.**
  - **Play on a second device:** sign up, ask once (the clock shows 09:15), then use a new browser context, sign in there, and the clock shows 09:15.
  - **Saves that differ:**
    - Context A: sign up and ask once.
    - Context B: play as a guest without asking, then sign in to the same account.
    - Context B shows `ChooseSave`. Choosing «من حسابك» gives a clock of 09:15.
  - **API down after sign-in:** stop it with `page.route('**/api/save', r => r.abort())`, then ask once. The «غير محفوظ» note shows and the game keeps going.
- [ ] **Step 5: Run everything.** Run `npm test` and `npx playwright test`. Expected: all pass.
- [ ] **Step 6: Commit.** Use `feat(account): saves follow the account`.

### Task 6: README, deploy files and the user's deploy steps

**Files:**
- Create `render.yaml` at the repo root, `docs/deploy.md` (Arabic), `docs/screenshots/*.png`, and `game/.env.production.example`.
- Rewrite the root `README.md` in English and Arabic.

**Content:**
- **`render.yaml`:**
  - One `web` service with `rootDir: api` and `plan: free`.
  - Build: `pip install -r requirements.txt`. Start: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`.
  - Env vars `DATABASE_URL`, `JWT_SECRET` and `ALLOWED_ORIGINS`, each with `sync: false`, so the user enters them in Render.
  - `create_app` turns `postgres://` and `postgresql://` URLs into `postgresql+asyncpg://`. It also turns `sslmode=require` into the `ssl=true` option that asyncpg expects. Add a test in `test_auth.py` called `test_database_url_normalised`.
- **`docs/deploy.md`:** numbered steps the user does:
  1. Create a Neon project and copy its connection string.
  2. Create a Render Blueprint from the repo, then paste `DATABASE_URL`, a long random `JWT_SECRET`, and the Netlify origin as `ALLOWED_ORIGINS`.
  3. Open `<render-url>/api/health` and check it.
  4. Put `VITE_API_URL=<render-url>` in `game/.env.production`. This task adds `.env.production` to `game/.gitignore`, because `*.local` does not cover it.
  5. Run `npm run build` and zip it with `C:\Windows\System32\tar.exe -a`.
  6. Drag the zip onto the Netlify site's Deploys page.
  7. A final check: open the landing page, switch the language, play, sign up, and open «ملفي» on a phone.
- **`README.md`:** what it is, the live link (a placeholder until the user deploys), a GIF or screenshots, the stack, the architecture as a short diagram, how to run the API and the game locally, and how to run the tests.

- [ ] **Step 1: Take the screenshots.** Use the built-in browser: the landing page in both languages, a mission, the vague request questions, and the day summary.
- [ ] **Step 2: Write the test, then make it pass.** Write `test_database_url_normalised`, watch it fail, then implement it.
- [ ] **Step 3: Write the files above.**
- [ ] **Step 4: Run the full check.** Run `npm test`, `npx playwright test`, `npm run build`, and the API's `pytest -q`. Expected: all pass. Then check that `git status` lists no `.env` or `.db` file.
- [ ] **Step 5: Commit.** Use `docs: README, deploy guide and Render blueprint`.
