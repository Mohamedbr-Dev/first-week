# Your First Week · أسبوعك الأول

A junior developer's first week at Kangaroo Express, a small (fictional) delivery startup, as a game you play in the browser, in English or Arabic. Customer bugs, PR reviews, a production incident, small features and vague requests, with real JavaScript that runs as you write it. No AI and no running cost.

**▶ Play it:** [first-week-demo.vercel.app](https://first-week-demo.vercel.app) · no sign-up needed · [العربية](#بالعربية)

![The landing page](docs/screenshots/landing-en.png)

## What you do

| Mission | What it trains |
|---|---|
| Customer bug | Find the cause of a bug from a message that names no file |
| PR review | Read a teammate's change and spot the problem, or approve it |
| Production incident | Roll back or hotfix while customers wait |
| Small feature | Build new behaviour, edge cases included |
| Vague request | Ask the right question before writing code |

Five days, Monday to Friday, no mission repeated in a week. There are no points: team trust and customer satisfaction move with what you do, and mistakes surface later in the day.

| | |
|---|---|
| ![The desk](docs/screenshots/desk.png) | ![A PR review](docs/screenshots/review.png) |

## How it is built

```
game/  React 19 + Vite          ──HTTPS──►  api/  FastAPI (Python)  ──►  Postgres
       Vercel                                Render                       Neon
       the whole game, offline               accounts + one save
       player code in a sandboxed            per player, JWT + bcrypt
       Web Worker, no network
```

- **The game runs entirely in the browser.** Missions are generated from a seed: a healthy project, a known bug pattern applied to it, and hidden checks that must fail before the fix and pass after it. A quality gate (`npm run missions`) proves this for every mission.
- **The player's code** runs in a Web Worker inside a sandboxed iframe whose CSP blocks the network.
- **Accounts are optional.** A guest plays with the save in `localStorage`. Signing in syncs that save to the API, and when two devices disagree the player chooses which week to keep. Nothing is overwritten silently.
- **Two languages.** Every game text (interface, characters, missions, checks, hints) exists in English and Arabic with the same structure, so one seed builds the same day in both. Arabic is right-to-left; the game follows the site language.
- **The API** is small on purpose: sign up, log in, and one JSON save per user, with bcrypt passwords, 7-day JWTs and a CORS allow-list. Login and sign-up are rate limited by the player's real address (`CF-Connecting-IP` behind Render's Cloudflare proxy), and an old tab cannot overwrite a newer save.
- **Security headers** on the site: no framing, `nosniff`, a referrer and a permissions policy.
- **Tests:** 529 unit tests (Vitest), 78 browser tests in both languages (Playwright) and 34 API tests (pytest).

## Run it locally

You need Node 24+ and Python 3.13+.

```powershell
# API
cd api
python -m venv .venv
.venv\Scripts\python -m pip install -r requirements-dev.txt
$env:DATABASE_URL = "sqlite+aiosqlite:///./dev.db"
$env:JWT_SECRET = "dev-secret-that-is-long-enough-32b"
$env:ALLOWED_ORIGINS = "http://localhost:5173"
.venv\Scripts\python -m uvicorn app.main:app --port 8000
```

```powershell
# Game, in another terminal
cd game
npm install
npm run dev
```

| Command | What it does |
|---|---|
| `npm test` (in `game/`) | Unit tests |
| `npm run e2e` (in `game/`) | Browser tests; starts the game and the API itself (uses Microsoft Edge) |
| `.venv\Scripts\python -m pytest` (in `api/`) | API tests |
| `npm run build` (in `game/`) | Static site in `game/dist/` |

Deploying: [docs/deploy.md](docs/deploy.md) (Arabic).

---

## بالعربية

محاكي لأول أسبوع عمل لمطوّر مبتدئ في «كنغر إكسبرس»، شركة توصيل ناشئة خيالية. تحلّ Bugs يبلّغ عنها العملاء، وتراجع PR، وتتعامل مع Incident في production، وتبني ميزات صغيرة، وتسأل قبل أن تكتب كودًا لطلب غامض. الكود حقيقي ويعمل في المتصفح، بلا AI وبلا تكلفة تشغيل.

**▶ العب الآن:** [first-week-demo.vercel.app](https://first-week-demo.vercel.app)، بلا تسجيل. اللعبة بالعربية وبالإنجليزية.

![صفحة التعريف](docs/screenshots/landing-ar.png)

- **اللعب دون حساب:** ممكن، والحفظ في المتصفح.
- **مع حساب:** يُحفظ أسبوعك في السيرفر لتكمله من أي جهاز. إن اختلف حفظ الجهاز عن حفظ الحساب، تسألك اللعبة أيهما تكمل.
- **البنية:**
  - الواجهة بـ React وVite في `game/`.
  - الـ API بـ FastAPI في `api/`.
  - قاعدة البيانات Postgres.
- **التشغيل محليًا:** الأوامر في القسم الإنجليزي أعلاه.
- **النشر:** [docs/deploy.md](docs/deploy.md).
