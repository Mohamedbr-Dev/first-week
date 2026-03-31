// missions.js — Full narrative + guided workflow data
// Each mission has: context, NPC, steps[], adaptive guidance per rank

export const missions = [

  // ════════════════════════════════════════════════
  // RANK F  — Junior Developer territory
  // ════════════════════════════════════════════════

  {
    id: 1,
    title: "Fix Authentication Bug",
    category: "Backend",
    requiredRank: "F",
    requiredLevel: 1,
    techStack: ["Node.js", "JWT"],
    estimatedTime: "1 Hour",
    rewardXP: 80,
    reviewer: "A. Karim",
    reviewerRole: "Senior Backend Dev",

    // ── Context Block (replaces "story") ──────────
    context: {
      system: "NovaPay — Payment Platform",
      incident: "Authentication Failure",
      priority: "HIGH",
      impact: "Users are being logged out mid-session every ~20 minutes.",
      npc: {
        name: "Sarah Chen",
        role: "CTO",
        avatar: "👩‍💻",
        message: "We have an investor demo at 9AM. It's 3AM right now. Every user is getting kicked out randomly. JWT tokens are expiring way too early — or something worse. I need this fixed before sunrise.",
      },
    },

    // ── Stepper Workflow ──────────────────────────
    steps: [
      {
        id: "brief",
        label: "Brief",
        icon: "📋",
        description: "Understand what happened and why it matters.",
      },
      {
        id: "investigate",
        label: "Investigate",
        icon: "🔍",
        description: "Read the logs and identify the root cause.",
        logs: [
          { time: "02:47:03", level: "ERROR", msg: "Token verification failed — invalid signature" },
          { time: "02:47:11", level: "WARN",  msg: "Token expiry: expected 3600s, got 5s" },
          { time: "02:47:15", level: "INFO",  msg: "Refresh attempt failed — old token rejected" },
          { time: "02:48:00", level: "ERROR", msg: "User session terminated: user_id 4821" },
        ],
        question: "What is the most likely root cause?",
        options: [
          { id: "a", text: "Database connection timeout", correct: false },
          { id: "b", text: "JWT expiry misconfigured + missing refresh guard", correct: true },
          { id: "c", text: "Wrong API endpoint being called", correct: false },
          { id: "d", text: "Frontend caching issue", correct: false },
        ],
      },
      {
        id: "fix",
        label: "Fix",
        icon: "🔧",
        description: "Correct the broken code.",
        brokenCode: `// JWT Token Validator
function validateToken(token) {
  const secret = process.env.JWT_SECRET;
  try {
    const decoded = jwt.verify(token, secret);
    return { valid: true, user: decoded };
  } catch (err) {
    return { valid: false };
  }
}

// Token Refresh Handler
async function refreshToken(oldToken) {
  const user = validateToken(oldToken);
  // [BLANK_1] ← guard: what if token is invalid?
  const newToken = jwt.sign(
    { id: user.id },
    process.env.JWT_SECRET,
    { expiresIn: [BLANK_2] }  // ← fix the expiry
  );
  return newToken;
}`,
        blanks: [
          {
            id: "BLANK_1",
            label: "Guard clause",
            hint_F: "We need to stop the function if the token is invalid. Use an if statement to return null early.",
            hint_E: "Check if user.valid is false, then return null.",
            hint_D: "Add a guard clause for invalid tokens.",
            hint_C: null,
            correct: ["if (!user.valid) return null", "if(!user.valid)return null", "if (!user.valid) return null;"],
            placeholder: "if (!user.valid) ...",
          },
          {
            id: "BLANK_2",
            label: "Token expiry duration",
            hint_F: "JWT tokens usually last 1 hour. The format is a string like '1h' or '7d'.",
            hint_E: "Use a reasonable session duration string.",
            hint_D: "Standard JWT expiry format.",
            hint_C: null,
            correct: ["'1h'", '"1h"', "'7d'", '"7d"', "'24h'", '"24h"'],
            placeholder: "'1h'",
          },
        ],
      },
      {
        id: "test",
        label: "Test",
        icon: "🧪",
        tests: [
          { name: "Valid token passes verification", category: "auth" },
          { name: "Expired tokens are rejected correctly", category: "auth" },
          { name: "Invalid tokens do not trigger refresh", category: "security" },
          { name: "New tokens include expiry field", category: "auth" },
          { name: "Refresh returns null for bad tokens", category: "edge-case" },
        ],
      },
      {
        id: "deploy",
        label: "Deploy",
        icon: "🚀",
        codeReview: {
          reviewer: "A. Karim",
          verdict: "APPROVED",
          comments: [
            { type: "positive", text: "Good guard clause placement — prevents silent failures." },
            { type: "suggestion", text: "Consider adding a try/catch around the refresh function for production safety." },
            { type: "positive", text: "Expiry value is appropriate for user sessions." },
          ],
        },
        impact: "Authentication stabilized. User sessions restored. Demo is safe.",
      },
    ],

    // ── Adaptive Guidance (per rank) ──────────────
    guidance: {
      F: { showHints: true,  highlightBlanks: true,  showLogAnalysis: true,  showConceptExplainer: true  },
      E: { showHints: true,  highlightBlanks: true,  showLogAnalysis: true,  showConceptExplainer: false },
      D: { showHints: false, highlightBlanks: true,  showLogAnalysis: false, showConceptExplainer: false },
      C: { showHints: false, highlightBlanks: false, showLogAnalysis: false, showConceptExplainer: false },
      B: { showHints: false, highlightBlanks: false, showLogAnalysis: false, showConceptExplainer: false },
      A: { showHints: false, highlightBlanks: false, showLogAnalysis: false, showConceptExplainer: false },
      S: { showHints: false, highlightBlanks: false, showLogAnalysis: false, showConceptExplainer: false },
    },

    concept: {
      title: "JSON Web Tokens (JWT)",
      summary: "A JWT is a signed token used to verify identity. It has an expiry time to limit session lifetime. If the expiry is wrong or the signature doesn't match, the token is rejected.",
    },
  },

  // ────────────────────────────────────────────────

  {
    id: 2,
    title: "Implement Responsive Dashboard",
    category: "Frontend",
    requiredRank: "E",
    requiredLevel: 2,
    techStack: ["React", "CSS"],
    estimatedTime: "2 Hours",
    rewardXP: 150,
    reviewer: "M. Salim",
    reviewerRole: "UI Architect",

    context: {
      system: "AdminPanel Pro — B2B SaaS Dashboard",
      incident: "Layout Broken on Mobile",
      priority: "MEDIUM",
      impact: "The CEO demoed the product on his tablet to a client — the layout collapsed completely.",
      npc: {
        name: "Marco Salim",
        role: "UI Architect",
        avatar: "🎨",
        message: "It looked perfect on our 27-inch monitors. On a tablet? Complete disaster. The CEO is not happy. Make it responsive — tablet and mobile both. We ship tomorrow.",
      },
    },

    steps: [
      { id: "brief",      label: "Brief",       icon: "📋", description: "Understand the layout failure." },
      {
        id: "investigate", label: "Investigate",  icon: "🔍",
        description: "Review screenshots and identify what broke.",
        logs: [
          { time: "viewport: 768px", level: "VISUAL", msg: "Sidebar and main content overflow horizontally" },
          { time: "viewport: 375px", level: "VISUAL", msg: "Widget cards are fixed-width, causing scroll" },
          { time: "inspect",         level: "CSS",    msg: "grid-template-columns: 280px 1fr 320px — no breakpoints" },
        ],
        question: "What CSS property is missing?",
        options: [
          { id: "a", text: "font-size responsive values", correct: false },
          { id: "b", text: "Media queries with responsive grid", correct: true },
          { id: "c", text: "z-index stacking context", correct: false },
          { id: "d", text: "flexbox gap property", correct: false },
        ],
      },
      {
        id: "fix", label: "Fix", icon: "🔧",
        description: "Add the missing responsive breakpoints.",
        brokenCode: `.dashboard-grid {
  display: grid;
  grid-template-columns: 280px 1fr 320px;
  gap: 24px;
  padding: 32px;
  /* No responsive rules */
}

.widget-card {
  background: #1a1a2e;
  border-radius: 12px;
  padding: 24px;
  width: [BLANK_1];  /* ← make flexible */
}

@media (max-width: [BLANK_2]px) {
  .dashboard-grid {
    grid-template-columns: 1fr;
    padding: 16px;
  }
}`,
        blanks: [
          {
            id: "BLANK_1",
            label: "Flexible width value",
            hint_F: "Instead of a fixed pixel width, use a percentage that fills the container.",
            hint_E: "CSS value that means 'take full available width'.",
            hint_D: "Think percentage-based widths.",
            hint_C: null,
            correct: ["100%", "auto"],
            placeholder: "100%",
          },
          {
            id: "BLANK_2",
            label: "Breakpoint in pixels",
            hint_F: "The most common tablet breakpoint is 768 pixels. This is the width where most tablets switch to portrait mode.",
            hint_E: "Standard tablet breakpoint value.",
            hint_D: null,
            hint_C: null,
            correct: ["768", "900", "1024"],
            placeholder: "768",
          },
        ],
      },
      {
        id: "test", label: "Test", icon: "🧪",
        tests: [
          { name: "Layout stacks vertically at 768px", category: "responsive" },
          { name: "No horizontal overflow at 375px", category: "mobile" },
          { name: "Cards fill available width", category: "layout" },
          { name: "Padding adjusts on small screens", category: "spacing" },
        ],
      },
      {
        id: "deploy", label: "Deploy", icon: "🚀",
        codeReview: {
          reviewer: "M. Salim",
          verdict: "APPROVED",
          comments: [
            { type: "positive", text: "Clean breakpoint implementation." },
            { type: "suggestion", text: "Consider adding a 1024px breakpoint for larger tablets too." },
          ],
        },
        impact: "Dashboard now renders correctly on tablet and mobile. Client presentation rescheduled.",
      },
    ],

    guidance: {
      F: { showHints: true,  highlightBlanks: true,  showLogAnalysis: true,  showConceptExplainer: true  },
      E: { showHints: true,  highlightBlanks: true,  showLogAnalysis: true,  showConceptExplainer: false },
      D: { showHints: false, highlightBlanks: false, showLogAnalysis: false, showConceptExplainer: false },
      C: { showHints: false, highlightBlanks: false, showLogAnalysis: false, showConceptExplainer: false },
      B: { showHints: false, highlightBlanks: false, showLogAnalysis: false, showConceptExplainer: false },
      A: { showHints: false, highlightBlanks: false, showLogAnalysis: false, showConceptExplainer: false },
      S: { showHints: false, highlightBlanks: false, showLogAnalysis: false, showConceptExplainer: false },
    },

    concept: {
      title: "CSS Media Queries",
      summary: "Media queries let you apply different CSS rules based on screen size. The @media rule triggers when the viewport matches your condition, allowing layouts to adapt from desktop to mobile.",
    },
  },

  // ────────────────────────────────────────────────

  {
    id: 3,
    title: "Optimize Database Queries",
    category: "Backend",
    requiredRank: "D",
    requiredLevel: 4,
    techStack: ["SQL", "PostgreSQL"],
    estimatedTime: "3 Hours",
    rewardXP: 300,
    reviewer: "Dr. Nadia",
    reviewerRole: "Database Engineer",

    context: {
      system: "AnalyticsCore — User Behavior Platform",
      incident: "Query Performance Degradation",
      priority: "HIGH",
      impact: "The /analytics endpoint takes 8-12 seconds to respond. Users are abandoning the page.",
      npc: {
        name: "Dr. Nadia",
        role: "Database Engineer",
        avatar: "🗄️",
        message: "Eight seconds for a dashboard load. Unacceptable. I've traced it to the user analytics query — it's doing a full table scan on 2 million rows. Your job: get it under 100ms.",
      },
    },

    steps: [
      { id: "brief",      label: "Brief",       icon: "📋", description: "Understand the performance bottleneck." },
      {
        id: "investigate", label: "Investigate",  icon: "🔍",
        description: "Analyze the EXPLAIN output to find the problem.",
        logs: [
          { time: "EXPLAIN", level: "QUERY",  msg: "Seq Scan on user_events (cost=0.00..184920.00 rows=2000000)" },
          { time: "EXPLAIN", level: "QUERY",  msg: "Filter: (created_at > '2024-01-01') — no index used" },
          { time: "METRIC",  level: "PERF",   msg: "Avg query time: 8,400ms — target: <100ms" },
          { time: "SCHEMA",  level: "INFO",   msg: "Table user_events: no index on created_at or user_id" },
        ],
        question: "What is the primary cause of the slow query?",
        options: [
          { id: "a", text: "Too many JOIN operations", correct: false },
          { id: "b", text: "Missing indexes causing full table scan", correct: true },
          { id: "c", text: "Database server is underpowered", correct: false },
          { id: "d", text: "Query returns too many columns", correct: false },
        ],
      },
      {
        id: "fix", label: "Fix", icon: "🔧",
        description: "Add the missing indexes and optimize the query.",
        brokenCode: `-- Current slow query (full scan)
SELECT user_id, COUNT(*) as event_count, 
       MAX(created_at) as last_seen
FROM user_events
WHERE created_at > NOW() - INTERVAL '30 days'
GROUP BY user_id
ORDER BY event_count DESC;

-- Missing: Add indexes
CREATE INDEX [BLANK_1] ON user_events([BLANK_2]);

-- Optimized query with pagination
SELECT user_id, COUNT(*) as event_count,
       MAX(created_at) as last_seen
FROM user_events
WHERE created_at > NOW() - INTERVAL '30 days'
GROUP BY user_id
ORDER BY event_count DESC
LIMIT [BLANK_3];`,
        blanks: [
          {
            id: "BLANK_1",
            label: "Index name",
            hint_F: "Index names usually follow the pattern: idx_tablename_columnname",
            hint_E: "Follow naming conventions for indexes.",
            hint_D: null,
            hint_C: null,
            correct: ["idx_user_events_created_at", "idx_events_created", "idx_user_events_date"],
            placeholder: "idx_user_events_created_at",
          },
          {
            id: "BLANK_2",
            label: "Column to index",
            hint_F: "Which column appears in your WHERE clause filter? That's the one to index.",
            hint_E: "Index the column used in the WHERE condition.",
            hint_D: null,
            hint_C: null,
            correct: ["created_at", "created_at, user_id", "user_id, created_at"],
            placeholder: "created_at",
          },
          {
            id: "BLANK_3",
            label: "LIMIT value",
            hint_F: "Returning 2 million rows is never a good idea. Use a reasonable page size like 100 or 500.",
            hint_E: "Add pagination to avoid fetching all rows.",
            hint_D: null,
            hint_C: null,
            correct: ["100", "500", "50", "1000"],
            placeholder: "100",
          },
        ],
      },
      {
        id: "test", label: "Test", icon: "🧪",
        tests: [
          { name: "Index created on created_at column", category: "schema" },
          { name: "Query uses Index Scan instead of Seq Scan", category: "performance" },
          { name: "Response time under 100ms", category: "performance" },
          { name: "Results are paginated correctly", category: "correctness" },
          { name: "Result accuracy unchanged after optimization", category: "correctness" },
        ],
      },
      {
        id: "deploy", label: "Deploy", icon: "🚀",
        codeReview: {
          reviewer: "Dr. Nadia",
          verdict: "APPROVED",
          comments: [
            { type: "positive", text: "Index placement is correct and will dramatically improve scan performance." },
            { type: "suggestion", text: "Consider a composite index (created_at, user_id) for even better coverage." },
            { type: "positive", text: "LIMIT clause prevents runaway result sets — good practice." },
          ],
        },
        impact: "Query time reduced from 8,400ms to 43ms. Analytics page loads instantly.",
      },
    ],

    guidance: {
      F: { showHints: true,  highlightBlanks: true,  showLogAnalysis: true,  showConceptExplainer: true  },
      E: { showHints: true,  highlightBlanks: true,  showLogAnalysis: true,  showConceptExplainer: true  },
      D: { showHints: true,  highlightBlanks: true,  showLogAnalysis: true,  showConceptExplainer: false },
      C: { showHints: false, highlightBlanks: false, showLogAnalysis: false, showConceptExplainer: false },
      B: { showHints: false, highlightBlanks: false, showLogAnalysis: false, showConceptExplainer: false },
      A: { showHints: false, highlightBlanks: false, showLogAnalysis: false, showConceptExplainer: false },
      S: { showHints: false, highlightBlanks: false, showLogAnalysis: false, showConceptExplainer: false },
    },

    concept: {
      title: "Database Indexes",
      summary: "An index is a data structure that allows the database to find rows quickly without scanning the entire table. Adding an index on a frequently filtered column can reduce query time from seconds to milliseconds.",
    },
  },

  // ────────────────────────────────────────────────

  {
    id: 4,
    title: "Implement CI/CD Pipeline",
    category: "DevOps",
    requiredRank: "C",
    requiredLevel: 5,
    techStack: ["GitHub Actions", "Docker"],
    estimatedTime: "4 Hours",
    rewardXP: 450,
    reviewer: "R. Omar",
    reviewerRole: "DevOps Lead",

    context: {
      system: "ShipFast — Deployment Infrastructure",
      incident: "Manual Deployments Causing Downtime",
      priority: "MEDIUM",
      impact: "Every deployment is done manually via SSH. Last week a typo took down production for 2 hours.",
      npc: {
        name: "Rami Omar",
        role: "DevOps Lead",
        avatar: "⚙️",
        message: "We're deploying to production by SSHing into the server and running scripts by hand. Someone made a typo last Tuesday and we were down for 2 hours. Build me a GitHub Actions pipeline. Auto-deploy on push to develop. No more cowboy deployments.",
      },
    },

    steps: [
      { id: "brief",      label: "Brief",       icon: "📋", description: "Understand the deployment problem." },
      {
        id: "investigate", label: "Investigate",  icon: "🔍",
        description: "Review the current manual process and identify what needs automation.",
        logs: [
          { time: "deploy.log", level: "MANUAL", msg: "Step 1: SSH into server — ssh admin@prod-01" },
          { time: "deploy.log", level: "MANUAL", msg: "Step 2: Pull latest code — git pull origin main" },
          { time: "deploy.log", level: "MANUAL", msg: "Step 3: Build Docker image — docker build -t app ." },
          { time: "deploy.log", level: "ERROR",  msg: "Step 4: typo — docker run -p 8080:800 app (missing 0!)" },
          { time: "deploy.log", level: "ERROR",  msg: "Downtime: 127 minutes" },
        ],
        question: "What is the best solution to prevent this from happening again?",
        options: [
          { id: "a", text: "Write a better manual checklist", correct: false },
          { id: "b", text: "Automate deployments with a CI/CD pipeline", correct: true },
          { id: "c", text: "Only allow senior devs to deploy", correct: false },
          { id: "d", text: "Deploy less frequently", correct: false },
        ],
      },
      {
        id: "fix", label: "Fix", icon: "🔧",
        description: "Write the GitHub Actions workflow file.",
        brokenCode: `# .github/workflows/deploy.yml
name: Deploy to Staging

on:
  push:
    branches:
      - [BLANK_1]   # ← which branch triggers deploy?

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout code
        uses: actions/checkout@v3

      - name: Build Docker image
        run: docker build -t myapp:latest .

      - name: Run tests
        run: [BLANK_2]   # ← test command

      - name: Deploy to staging
        run: |
          docker stop myapp || true
          docker rm myapp || true
          docker run -d --name myapp -p 8080:8080 myapp:latest`,
        blanks: [
          {
            id: "BLANK_1",
            label: "Trigger branch",
            hint_F: "The task says 'auto-deploy on push to develop branch'. Which branch name should you use?",
            hint_E: "Read the requirements again — which branch?",
            hint_D: null,
            hint_C: null,
            correct: ["develop", "main", "staging"],
            placeholder: "develop",
          },
          {
            id: "BLANK_2",
            label: "Test command",
            hint_F: "In a Node.js project, tests are usually run with: npm test",
            hint_E: "Standard Node.js test command.",
            hint_D: null,
            hint_C: null,
            correct: ["npm test", "npm run test", "yarn test", "docker run myapp npm test"],
            placeholder: "npm test",
          },
        ],
      },
      {
        id: "test", label: "Test", icon: "🧪",
        tests: [
          { name: "Workflow triggers on push to develop", category: "trigger" },
          { name: "Docker image builds successfully", category: "build" },
          { name: "Tests run before deployment", category: "safety" },
          { name: "Old container is stopped before new one starts", category: "deployment" },
          { name: "App is accessible after deploy", category: "health" },
        ],
      },
      {
        id: "deploy", label: "Deploy", icon: "🚀",
        codeReview: {
          reviewer: "R. Omar",
          verdict: "APPROVED",
          comments: [
            { type: "positive", text: "Tests run before deploy — correct order, this is the safety gate." },
            { type: "suggestion", text: "Add a health check step after deployment to verify the app started correctly." },
            { type: "suggestion", text: "Consider adding rollback logic if the new container fails to start." },
          ],
        },
        impact: "Zero-touch deployments. Every push to develop now deploys automatically in 3 minutes.",
      },
    ],

    guidance: {
      F: { showHints: true,  highlightBlanks: true,  showLogAnalysis: true,  showConceptExplainer: true  },
      E: { showHints: true,  highlightBlanks: true,  showLogAnalysis: true,  showConceptExplainer: true  },
      D: { showHints: true,  highlightBlanks: true,  showLogAnalysis: true,  showConceptExplainer: false },
      C: { showHints: true,  highlightBlanks: false, showLogAnalysis: false, showConceptExplainer: false },
      B: { showHints: false, highlightBlanks: false, showLogAnalysis: false, showConceptExplainer: false },
      A: { showHints: false, highlightBlanks: false, showLogAnalysis: false, showConceptExplainer: false },
      S: { showHints: false, highlightBlanks: false, showLogAnalysis: false, showConceptExplainer: false },
    },

    concept: {
      title: "CI/CD Pipelines",
      summary: "CI/CD automates the process of building, testing, and deploying code. Instead of error-prone manual steps, every push triggers an automated workflow that ensures only tested code reaches production.",
    },
  },

  // ────────────────────────────────────────────────

  {
    id: 5,
    title: "Secure API Endpoints",
    category: "Security",
    requiredRank: "B",
    requiredLevel: 7,
    techStack: ["Express", "Rate Limiting"],
    estimatedTime: "3 Hours",
    rewardXP: 600,
    reviewer: "S. Khaled",
    reviewerRole: "Security Officer",

    context: {
      system: "VaultAPI — Financial Data Service",
      incident: "Brute Force Attack Detected",
      priority: "CRITICAL",
      impact: "Our login endpoint received 50,000 requests in 10 minutes from a single IP. No rate limiting. No protection.",
      npc: {
        name: "Sami Khaled",
        role: "Security Officer",
        avatar: "🔒",
        message: "We got hit last night. 50,000 login attempts in 10 minutes. We stopped it manually but we were lucky. The API has zero protection. No rate limiting, no input validation, nothing. This is a financial platform — fix it now.",
      },
    },

    steps: [
      { id: "brief",      label: "Brief",       icon: "📋", description: "Understand the attack surface." },
      {
        id: "investigate", label: "Investigate",  icon: "🔍",
        description: "Analyze the attack logs and identify all vulnerabilities.",
        logs: [
          { time: "03:14:11", level: "ATTACK", msg: "IP 185.220.101.x — 50,000 POST /api/login in 10 min" },
          { time: "03:14:11", level: "VULN",   msg: "No rate limiting on /api/login endpoint" },
          { time: "03:14:12", level: "VULN",   msg: "Input not sanitized — SQL injection possible" },
          { time: "03:14:13", level: "VULN",   msg: "Error messages expose internal stack traces" },
          { time: "03:14:20", level: "INFO",   msg: "No account lockout after failed attempts" },
        ],
        question: "Which vulnerability is the most critical to fix first?",
        options: [
          { id: "a", text: "Missing rate limiting on login endpoint", correct: true },
          { id: "b", text: "Outdated npm packages", correct: false },
          { id: "c", text: "Missing HTTPS certificate", correct: false },
          { id: "d", text: "No API documentation", correct: false },
        ],
      },
      {
        id: "fix", label: "Fix", icon: "🔧",
        description: "Implement rate limiting and input validation.",
        brokenCode: `const express = require('express');
const rateLimit = require('express-rate-limit');
const { body, validationResult } = require('express-validator');

// Rate limiter — fix the configuration
const loginLimiter = rateLimit({
  windowMs: [BLANK_1],     // ← time window in ms (15 minutes)
  max: [BLANK_2],          // ← max requests per window
  message: 'Too many login attempts. Try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});

// Login route with validation
app.post('/api/login',
  loginLimiter,
  [
    body('email').isEmail().normalizeEmail(),
    body('password').isLength({ min: [BLANK_3] }),  // ← min password length
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: 'Invalid input' });
      // Note: never expose validation details to attacker
    }
    // ... authentication logic
  }
);`,
        blanks: [
          {
            id: "BLANK_1",
            label: "Rate limit window (ms)",
            hint_F: "15 minutes in milliseconds = 15 × 60 × 1000. Calculate it.",
            hint_E: "Convert 15 minutes to milliseconds.",
            hint_D: null,
            hint_C: null,
            correct: ["15 * 60 * 1000", "900000", "15*60*1000"],
            placeholder: "15 * 60 * 1000",
          },
          {
            id: "BLANK_2",
            label: "Max requests per window",
            hint_F: "For a login endpoint, a reasonable limit is between 5-20 attempts per 15 minutes.",
            hint_E: "Think about legitimate user behavior vs brute force.",
            hint_D: null,
            hint_C: null,
            correct: ["5", "10", "15", "20"],
            placeholder: "10",
          },
          {
            id: "BLANK_3",
            label: "Minimum password length",
            hint_F: "Security standards recommend at least 8 characters for passwords.",
            hint_E: "Industry standard minimum password length.",
            hint_D: null,
            hint_C: null,
            correct: ["8", "10", "12"],
            placeholder: "8",
          },
        ],
      },
      {
        id: "test", label: "Test", icon: "🧪",
        tests: [
          { name: "Rate limiter blocks after max attempts", category: "security" },
          { name: "Invalid email format returns 400", category: "validation" },
          { name: "Short passwords are rejected", category: "validation" },
          { name: "Error messages do not expose stack traces", category: "security" },
          { name: "Valid credentials still pass through", category: "correctness" },
        ],
      },
      {
        id: "deploy", label: "Deploy", icon: "🚀",
        codeReview: {
          reviewer: "S. Khaled",
          verdict: "APPROVED",
          comments: [
            { type: "positive", text: "Rate limiting config is appropriate for a login endpoint." },
            { type: "positive", text: "Error response doesn't leak internal details — correct." },
            { type: "suggestion", text: "Add IP allowlisting for internal service calls to avoid self-blocking." },
          ],
        },
        impact: "Login endpoint now protected. A repeat of the brute force attack would be blocked after 10 attempts.",
      },
    ],

    guidance: {
      F: { showHints: true,  highlightBlanks: true,  showLogAnalysis: true,  showConceptExplainer: true  },
      E: { showHints: true,  highlightBlanks: true,  showLogAnalysis: true,  showConceptExplainer: true  },
      D: { showHints: true,  highlightBlanks: true,  showLogAnalysis: true,  showConceptExplainer: false },
      C: { showHints: true,  highlightBlanks: false, showLogAnalysis: false, showConceptExplainer: false },
      B: { showHints: false, highlightBlanks: false, showLogAnalysis: false, showConceptExplainer: false },
      A: { showHints: false, highlightBlanks: false, showLogAnalysis: false, showConceptExplainer: false },
      S: { showHints: false, highlightBlanks: false, showLogAnalysis: false, showConceptExplainer: false },
    },

    concept: {
      title: "API Rate Limiting",
      summary: "Rate limiting restricts how many requests a single client can make in a time window. It prevents brute force attacks, DDoS, and API abuse by simply refusing requests that exceed the threshold.",
    },
  },

  // ════════════════════════════════════════════════
  // RANK A/S — No hints. Pure engineering.
  // ════════════════════════════════════════════════

  {
    id: 6,
    title: "Build AI Code Assistant",
    category: "AI",
    requiredRank: "A",
    requiredLevel: 9,
    techStack: ["Python", "LLM API"],
    estimatedTime: "6 Hours",
    rewardXP: 1200,
    reviewer: "Dr. Hadi",
    reviewerRole: "AI Researcher",

    context: {
      system: "CodeMentor AI — Internal Developer Tool",
      incident: "Feature Request from Engineering Leadership",
      priority: "HIGH",
      impact: "Junior developers are spending 40% of their time asking senior devs basic questions. Leadership wants an AI that can answer them instead.",
      npc: {
        name: "Dr. Hadi",
        role: "AI Research Lead",
        avatar: "🤖",
        message: "The engineering team is drowning. Juniors ping seniors constantly for things that could be answered by a well-prompted model. Build an AI assistant that accepts code input and returns improvement suggestions. No hand-holding on this one — you know what you're doing.",
      },
    },

    steps: [
      { id: "brief",      label: "Brief",       icon: "📋", description: "Define the AI assistant architecture." },
      {
        id: "investigate", label: "Investigate",  icon: "🔍",
        description: "Review the existing codebase structure.",
        logs: [
          { time: "audit",   level: "INFO",   msg: "Current flow: Dev writes code → posts in Slack → waits for senior review" },
          { time: "audit",   level: "INFO",   msg: "Avg wait time for review: 2.5 hours" },
          { time: "target",  level: "INFO",   msg: "Goal: async AI review in <5 seconds" },
          { time: "tech",    level: "INFO",   msg: "LLM API available — prompt engineering required" },
        ],
        question: "What is the core technical challenge here?",
        options: [
          { id: "a", text: "Choosing the right database", correct: false },
          { id: "b", text: "Designing an effective system prompt for code review", correct: true },
          { id: "c", text: "Frontend animation performance", correct: false },
          { id: "d", text: "User authentication", correct: false },
        ],
      },
      {
        id: "fix", label: "Implement", icon: "🔧",
        description: "Build the AI code review endpoint.",
        brokenCode: `import anthropic

client = anthropic.Anthropic()

def review_code(code: str, language: str) -> dict:
    """
    Submit code for AI review.
    Returns: { suggestions: [...], score: int, summary: str }
    """
    
    system_prompt = """[BLANK_1]"""
    # ↑ Write an effective system prompt for a code reviewer
    
    response = client.messages.create(
        model="claude-opus-4-20250514",
        max_tokens=[BLANK_2],   # ← enough for detailed review
        system=system_prompt,
        messages=[
            {
                "role": "user",
                "content": f"Review this {language} code:\\n\\n{code}"
            }
        ]
    )
    
    return {
        "review": response.content[0].text,
        "tokens_used": response.usage.input_tokens
    }`,
        blanks: [
          {
            id: "BLANK_1",
            label: "System prompt",
            hint_F: null,
            hint_E: null,
            hint_D: null,
            hint_C: null,
            correct: ["You are an expert code reviewer", "You are a senior software engineer"],
            placeholder: "You are an expert code reviewer...",
          },
          {
            id: "BLANK_2",
            label: "max_tokens value",
            hint_F: null,
            hint_E: null,
            hint_D: null,
            hint_C: null,
            correct: ["1000", "1500", "2000", "1024"],
            placeholder: "1000",
          },
        ],
      },
      {
        id: "test", label: "Test", icon: "🧪",
        tests: [
          { name: "Returns structured review for valid code", category: "correctness" },
          { name: "Handles empty input gracefully", category: "edge-case" },
          { name: "Response time under 5 seconds", category: "performance" },
          { name: "Suggestions are actionable and specific", category: "quality" },
        ],
      },
      {
        id: "deploy", label: "Deploy", icon: "🚀",
        codeReview: {
          reviewer: "Dr. Hadi",
          verdict: "APPROVED",
          comments: [
            { type: "positive", text: "System prompt is well-scoped — reduces hallucination risk." },
            { type: "suggestion", text: "Add streaming support for long code reviews to improve perceived performance." },
          ],
        },
        impact: "Senior developer review time freed by 60%. Junior devs now get instant feedback.",
      },
    ],

    guidance: {
      F: { showHints: false, highlightBlanks: false, showLogAnalysis: false, showConceptExplainer: false },
      E: { showHints: false, highlightBlanks: false, showLogAnalysis: false, showConceptExplainer: false },
      D: { showHints: false, highlightBlanks: false, showLogAnalysis: false, showConceptExplainer: false },
      C: { showHints: false, highlightBlanks: false, showLogAnalysis: false, showConceptExplainer: false },
      B: { showHints: false, highlightBlanks: false, showLogAnalysis: false, showConceptExplainer: false },
      A: { showHints: false, highlightBlanks: false, showLogAnalysis: false, showConceptExplainer: false },
      S: { showHints: false, highlightBlanks: false, showLogAnalysis: false, showConceptExplainer: false },
    },

    concept: null,
  },

  {
    id: 7,
    title: "Refactor Legacy Codebase",
    category: "Architecture",
    requiredRank: "S",
    requiredLevel: 12,
    techStack: ["Full Stack"],
    estimatedTime: "8 Hours",
    rewardXP: 2500,
    reviewer: "E. Mansour",
    reviewerRole: "Chief Architect",

    context: {
      system: "LegacyCore — 7-year-old monolith serving 500k users",
      incident: "Technical Debt Critical Mass",
      priority: "CRITICAL",
      impact: "The codebase has not been refactored in 7 years. New features take 3x longer to ship. Two senior engineers quit last month citing 'codebase complexity'.",
      npc: {
        name: "Elias Mansour",
        role: "Chief Architect",
        avatar: "🏛️",
        message: "Seven years of patches on top of patches. The last two engineers who tried to add features to this system quit. You've seen the codebase. You know what needs to be done. No instructions — just results.",
      },
    },

    steps: [
      { id: "brief",      label: "Brief",       icon: "📋", description: "Assess the refactoring scope." },
      {
        id: "investigate", label: "Investigate",  icon: "🔍",
        description: "Audit the architecture and identify structural problems.",
        logs: [
          { time: "audit", level: "CRITICAL", msg: "1,200-line God class: UserController.js" },
          { time: "audit", level: "CRITICAL", msg: "Database queries mixed with business logic throughout" },
          { time: "audit", level: "WARN",     msg: "No separation of concerns — UI, logic, and data in same files" },
          { time: "audit", level: "WARN",     msg: "Zero unit tests — refactoring risk: HIGH" },
          { time: "audit", level: "INFO",     msg: "Tech debt score: 847 (critical threshold: 200)" },
        ],
        question: "What should be the first step in this refactoring?",
        options: [
          { id: "a", text: "Rewrite everything from scratch", correct: false },
          { id: "b", text: "Write tests first, then refactor incrementally", correct: true },
          { id: "c", text: "Start with the frontend redesign", correct: false },
          { id: "d", text: "Update all npm packages first", correct: false },
        ],
      },
      {
        id: "fix", label: "Refactor", icon: "🔧",
        description: "Extract the God class into proper separation of concerns.",
        brokenCode: `// BEFORE: Everything in one God class (1200 lines)
class UserController {
  async createUser(req, res) {
    // Validation + DB + Email all in one function
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({error: 'Invalid'});
    const hash = await bcrypt.hash(password, 10);
    const user = await db.query('INSERT INTO users...');
    await sendEmail(user.email, 'Welcome!');
    res.json(user);
  }
  // ... 1195 more lines
}

// AFTER: Proper separation
// [BLANK_1] ← What layer handles data access?
class UserRepository {
  async create(email, hashedPassword) {
    return await db.query('INSERT INTO users...');
  }
}

// [BLANK_2] ← What layer handles business rules?
class UserService {
  constructor(userRepo, emailService) {
    this.userRepo = userRepo;
    this.emailService = emailService;
  }
  async createUser(email, password) {
    const hash = await bcrypt.hash(password, 10);
    const user = await this.userRepo.create(email, hash);
    await this.emailService.sendWelcome(user.email);
    return user;
  }
}`,
        blanks: [
          {
            id: "BLANK_1",
            label: "Data access layer name/pattern",
            hint_F: null, hint_E: null, hint_D: null, hint_C: null,
            correct: ["Repository", "Data Access Layer", "DAL", "Repository Pattern"],
            placeholder: "Repository Pattern",
          },
          {
            id: "BLANK_2",
            label: "Business logic layer name/pattern",
            hint_F: null, hint_E: null, hint_D: null, hint_C: null,
            correct: ["Service", "Service Layer", "Business Logic Layer", "Domain Service"],
            placeholder: "Service Layer",
          },
        ],
      },
      {
        id: "test", label: "Test", icon: "🧪",
        tests: [
          { name: "UserRepository is isolated and testable", category: "architecture" },
          { name: "UserService has no direct DB calls", category: "separation" },
          { name: "Controller only handles HTTP concerns", category: "separation" },
          { name: "Unit tests pass for each layer independently", category: "testing" },
          { name: "Existing functionality unchanged after refactor", category: "regression" },
        ],
      },
      {
        id: "deploy", label: "Deploy", icon: "🚀",
        codeReview: {
          reviewer: "E. Mansour",
          verdict: "APPROVED",
          comments: [
            { type: "positive", text: "Clean separation of concerns. Each layer has a single responsibility." },
            { type: "positive", text: "Dependency injection in UserService makes it fully testable." },
            { type: "suggestion", text: "Document the new architecture so the team adopts the pattern consistently." },
          ],
        },
        impact: "Codebase complexity reduced by 60%. New features now take 1/3 the previous development time.",
      },
    ],

    guidance: {
      F: { showHints: false, highlightBlanks: false, showLogAnalysis: false, showConceptExplainer: false },
      E: { showHints: false, highlightBlanks: false, showLogAnalysis: false, showConceptExplainer: false },
      D: { showHints: false, highlightBlanks: false, showLogAnalysis: false, showConceptExplainer: false },
      C: { showHints: false, highlightBlanks: false, showLogAnalysis: false, showConceptExplainer: false },
      B: { showHints: false, highlightBlanks: false, showLogAnalysis: false, showConceptExplainer: false },
      A: { showHints: false, highlightBlanks: false, showLogAnalysis: false, showConceptExplainer: false },
      S: { showHints: false, highlightBlanks: false, showLogAnalysis: false, showConceptExplainer: false },
    },

    concept: null,
  },

  // ────────────────────────────────────────────────
  // RANK F — additional missions (id 8, 9)
  // ────────────────────────────────────────────────

  {
    id: 8,
    title: "Fix Broken API Call",
    category: "Backend",
    requiredRank: "F", minRank: "F",
    requiredLevel: 1,
    techStack: ["JavaScript", "fetch", "REST API"],
    estimatedTime: "1 Hour",
    rewardXP: 75,
    reviewer: "K. Yusuf",
    reviewerRole: "Tech Lead",
    context: {
      system: "WeatherNow — Public Weather App",
      incident: "Weather Data Not Loading",
      priority: "MEDIUM",
      impact: "The weather dashboard shows a blank screen. The API call is silently failing and errors are swallowed.",
      npc: {
        name: "Khaled Yusuf", role: "Tech Lead", avatar: "🌦️",
        message: "Users are reporting a blank screen on the weather page. It's not crashing — it's just silent. The fetch call is probably failing but we have no error handling. Find it and fix it.",
      },
    },
    steps: [
      { id: "brief", label: "Brief", icon: "📋", description: "Understand the API call failure." },
      {
        id: "investigate", label: "Investigate", icon: "🔍",
        description: "Inspect the network tab and code to find the issue.",
        logs: [
          { time: "network", level: "ERROR", msg: "GET /api/weather/london — 401 Unauthorized" },
          { time: "network", level: "INFO",  msg: "Response body: { error: 'Invalid API key' }" },
          { time: "code",    level: "WARN",  msg: "fetch() called but .catch() is missing" },
          { time: "code",    level: "WARN",  msg: "HTTP error status (401, 500) not checked — treated as success" },
        ],
        question: "Why does fetch() NOT throw on a 401 error by default?",
        options: [
          { id: "a", text: "It throws automatically for all HTTP errors", correct: false },
          { id: "b", text: "fetch() only rejects on network failure, not HTTP error status codes", correct: true },
          { id: "c", text: "401 is not a real HTTP error", correct: false },
          { id: "d", text: "The browser blocks the error", correct: false },
        ],
      },
      {
        id: "fix", label: "Fix", icon: "🔧",
        description: "Add proper error handling to the fetch call.",
        brokenCode: `async function fetchWeather(city) {
  try {
    const response = await fetch(
      \`https://api.weather.io/v1/\${city}?key=\${API_KEY}\`
    );
    // [BLANK_1] ← check if response status is ok
    const data = await response.json();
    return data;
  } catch (error) {
    [BLANK_2]
    // ↑ handle the error — log it and return null
  }
}

const weather = await fetchWeather('london');
if ([BLANK_3]) {
  renderWeatherCard(weather);
} else {
  showErrorMessage('Could not load weather data');
}`,
        blanks: [
          {
            id: "BLANK_1", label: "HTTP status check",
            hint_F: "The Response object has an 'ok' property that is true for 200-299 status codes. If it's false, throw an error.",
            hint_E: "Use response.ok to check for HTTP errors.",
            hint_D: null, hint_C: null,
            correct: ["if (!response.ok) throw new Error(`HTTP error: ${response.status}`)", "if (!response.ok) throw new Error('Request failed')"],
            placeholder: "if (!response.ok) throw new Error(`HTTP error: ${response.status}`)",
          },
          {
            id: "BLANK_2", label: "Error handler body",
            hint_F: "In the catch block, console.error the error so it's visible in devtools, then return null.",
            hint_E: "Log the error and return null.",
            hint_D: null, hint_C: null,
            correct: ["console.error('fetchWeather failed:', error); return null;", "console.error(error); return null;"],
            placeholder: "console.error('fetchWeather failed:', error); return null;",
          },
          {
            id: "BLANK_3", label: "Null check condition",
            hint_F: "Before calling renderWeatherCard, check that weather is not null.",
            hint_E: "Check that the returned value is truthy.",
            hint_D: null, hint_C: null,
            correct: ["weather", "weather !== null", "weather != null"],
            placeholder: "weather",
          },
        ],
      },
      {
        id: "test", label: "Test", icon: "🧪",
        tests: [
          { name: "401 response throws and is caught", category: "error-handling" },
          { name: "Network failure shows error message to user", category: "ux" },
          { name: "Valid response renders weather data", category: "happy-path" },
          { name: "No silent failures — errors logged to console", category: "observability" },
        ],
      },
      {
        id: "deploy", label: "Deploy", icon: "🚀",
        codeReview: {
          reviewer: "K. Yusuf", verdict: "APPROVED",
          comments: [
            { type: "positive", text: "response.ok check is the correct way to handle HTTP errors with fetch." },
            { type: "positive", text: "Null check before render prevents crashes on failure." },
            { type: "suggestion", text: "Add a retry mechanism for transient network failures." },
          ],
        },
        impact: "Weather data loads correctly. Errors now surface to users instead of silently failing.",
      },
    ],
    guidance: {
      F: { showHints: true,  highlightBlanks: true,  showLogAnalysis: true,  showConceptExplainer: true  },
      E: { showHints: true,  highlightBlanks: false, showLogAnalysis: false, showConceptExplainer: false },
      D: { showHints: false, highlightBlanks: false, showLogAnalysis: false, showConceptExplainer: false },
      C: { showHints: false, highlightBlanks: false, showLogAnalysis: false, showConceptExplainer: false },
      B: { showHints: false, highlightBlanks: false, showLogAnalysis: false, showConceptExplainer: false },
      A: { showHints: false, highlightBlanks: false, showLogAnalysis: false, showConceptExplainer: false },
      S: { showHints: false, highlightBlanks: false, showLogAnalysis: false, showConceptExplainer: false },
    },
    concept: {
      title: "Handling fetch() Errors",
      summary: "Unlike axios, the fetch() API does NOT throw on HTTP error status codes (4xx, 5xx). It only rejects on network failure. Always check response.ok after every fetch call and handle both HTTP errors and network errors in your catch block.",
    },
  },

  {
    id: 9,
    title: "Add Loading States",
    category: "Frontend",
    requiredRank: "F", minRank: "F",
    requiredLevel: 1,
    techStack: ["React"],
    estimatedTime: "2 Hours",
    rewardXP: 95,
    reviewer: "H. Rami",
    reviewerRole: "UX Engineer",
    context: {
      system: "NewsFeed — Content Platform",
      incident: "Blank Screen on Slow Connections",
      priority: "MEDIUM",
      impact: "On slow 3G connections, users see a white screen for 4-8 seconds with no feedback. 40% of those users navigate away.",
      npc: {
        name: "Hassan Rami", role: "UX Engineer", avatar: "⏳",
        message: "Our analytics show 40% bounce rate on mobile. Users think the app is broken because they see nothing while data loads. We need loading states — skeleton screens or spinners — for the news feed. Perceived performance matters as much as real performance.",
      },
    },
    steps: [
      { id: "brief", label: "Brief", icon: "📋", description: "Understand why loading states improve user experience." },
      {
        id: "investigate", label: "Investigate", icon: "🔍",
        description: "Identify all async operations missing loading feedback.",
        logs: [
          { time: "analytics", level: "UX",   msg: "Avg time-to-content on 3G: 5.2 seconds" },
          { time: "code",      level: "INFO",  msg: "useFeed() hook — no isLoading state exposed" },
          { time: "code",      level: "WARN",  msg: "NewsFeed renders empty div while data fetching" },
          { time: "analytics", level: "DATA",  msg: "40% of 3G users leave within 6 seconds of load" },
        ],
        question: "What is the best loading pattern for a content feed?",
        options: [
          { id: "a", text: "Show a full-page spinner blocking all interaction", correct: false },
          { id: "b", text: "Skeleton screens that match the shape of real content", correct: true },
          { id: "c", text: "Show an error message until data loads", correct: false },
          { id: "d", text: "Hide the page until everything is ready", correct: false },
        ],
      },
      {
        id: "fix", label: "Implement", icon: "🔧",
        description: "Add loading and error states to the news feed.",
        brokenCode: `function NewsFeed() {
  const [articles, setArticles] = useState([]);
  const [isLoading, setIsLoading] = [BLANK_1];
  const [error, setError] = useState(null);

  useEffect(() => {
    setIsLoading(true);
    fetchArticles()
      .then(data => {
        setArticles(data);
        [BLANK_2]
      })
      .catch(err => {
        setError('Failed to load articles');
        setIsLoading(false);
      });
  }, []);

  if ([BLANK_3]) return <ArticleSkeleton count={5} />;
  if (error)     return <ErrorMessage message={error} />;

  return (
    <div className="feed">
      {articles.map(a => <ArticleCard key={a.id} article={a} />)}
    </div>
  );
}`,
        blanks: [
          {
            id: "BLANK_1", label: "Loading state initialization",
            hint_F: "useState needs an initial value. Since we start loading immediately, initialize as true.",
            hint_E: "Initialize loading as true since fetch starts immediately.",
            hint_D: null, hint_C: null,
            correct: ["useState(true)", "useState(false)"],
            placeholder: "useState(true)",
          },
          {
            id: "BLANK_2", label: "Set loading false after fetch",
            hint_F: "After successfully receiving data, call setIsLoading with false.",
            hint_E: "Turn off the loading state after data arrives.",
            hint_D: null, hint_C: null,
            correct: ["setIsLoading(false);", "setIsLoading(false)"],
            placeholder: "setIsLoading(false);",
          },
          {
            id: "BLANK_3", label: "Loading condition check",
            hint_F: "To show the skeleton, check if isLoading is true.",
            hint_E: "Check the isLoading boolean.",
            hint_D: null, hint_C: null,
            correct: ["isLoading", "isLoading === true"],
            placeholder: "isLoading",
          },
        ],
      },
      {
        id: "test", label: "Test", icon: "🧪",
        tests: [
          { name: "Skeleton renders immediately on mount", category: "ux" },
          { name: "Skeleton replaced by content when data arrives", category: "transition" },
          { name: "Error state shows on fetch failure", category: "error-handling" },
          { name: "No flash of empty content", category: "ux" },
        ],
      },
      {
        id: "deploy", label: "Deploy", icon: "🚀",
        codeReview: {
          reviewer: "H. Rami", verdict: "APPROVED",
          comments: [
            { type: "positive", text: "Loading initialized as true — correct, prevents flash of empty state." },
            { type: "positive", text: "Both success and error paths set isLoading to false." },
            { type: "suggestion", text: "Use finally() instead of setting isLoading(false) in both .then and .catch." },
          ],
        },
        impact: "Bounce rate on slow connections dropped from 40% to 12% after skeleton screens launched.",
      },
    ],
    guidance: {
      F: { showHints: true,  highlightBlanks: true,  showLogAnalysis: true,  showConceptExplainer: true  },
      E: { showHints: true,  highlightBlanks: false, showLogAnalysis: false, showConceptExplainer: false },
      D: { showHints: false, highlightBlanks: false, showLogAnalysis: false, showConceptExplainer: false },
      C: { showHints: false, highlightBlanks: false, showLogAnalysis: false, showConceptExplainer: false },
      B: { showHints: false, highlightBlanks: false, showLogAnalysis: false, showConceptExplainer: false },
      A: { showHints: false, highlightBlanks: false, showLogAnalysis: false, showConceptExplainer: false },
      S: { showHints: false, highlightBlanks: false, showLogAnalysis: false, showConceptExplainer: false },
    },
    concept: {
      title: "Loading States in React",
      summary: "Users need feedback during async operations. Initialize isLoading as true when fetch starts immediately on mount, and set it false in both success and error paths (or use .finally()).",
    },
  },

  // ────────────────────────────────────────────────
  // RANK E — additional missions (id 10, 11)
  // ────────────────────────────────────────────────

  {
    id: 10,
    title: "Build Notification System",
    category: "Backend",
    requiredRank: "E", minRank: "E",
    requiredLevel: 2,
    techStack: ["Node.js", "Socket.io"],
    estimatedTime: "4 Hours",
    rewardXP: 180,
    reviewer: "O. Bashir",
    reviewerRole: "Backend Lead",
    context: {
      system: "TeamSync — Collaboration Platform",
      incident: "Users Missing Critical Updates",
      priority: "HIGH",
      impact: "Users don't know when someone comments on their task until they refresh. 60% of comments go unread for over an hour.",
      npc: {
        name: "Omar Bashir", role: "Backend Lead", avatar: "🔔",
        message: "Users are missing important task updates because the app requires a page refresh to see new comments. We need real-time notifications. Build a Socket.io notification system — users should receive a push notification in-browser the moment someone comments.",
      },
    },
    steps: [
      { id: "brief", label: "Brief", icon: "📋", description: "Understand the real-time notification architecture." },
      {
        id: "investigate", label: "Investigate", icon: "🔍",
        description: "Review the current polling-based approach and plan the WebSocket upgrade.",
        logs: [
          { time: "network", level: "INFO",  msg: "Current: client polls GET /notifications every 30 seconds" },
          { time: "metric",  level: "PERF",  msg: "30,000 unnecessary API requests/hour from polling" },
          { time: "metric",  level: "UX",    msg: "Avg notification delay: 15 seconds (polling interval)" },
          { time: "target",  level: "INFO",  msg: "Target: notification delivered < 100ms after event" },
        ],
        question: "Why is WebSocket better than polling for real-time notifications?",
        options: [
          { id: "a", text: "WebSockets use less CPU on the server", correct: false },
          { id: "b", text: "WebSockets push data instantly vs polling which waits for the next interval", correct: true },
          { id: "c", text: "WebSockets work offline", correct: false },
          { id: "d", text: "Polling doesn't work in browsers", correct: false },
        ],
      },
      {
        id: "fix", label: "Implement", icon: "🔧",
        description: "Build the Socket.io notification broadcaster.",
        brokenCode: `const { Server } = require('socket.io');
const io = new Server(httpServer, { cors: { origin: process.env.CLIENT_URL } });
const userSockets = new Map();

io.on([BLANK_1], (socket) => {
  socket.on('register', (userId) => {
    userSockets.[BLANK_2](userId, socket.id);
  });
  socket.on('disconnect', () => {
    for (const [uid, sid] of userSockets) {
      if (sid === socket.id) userSockets.delete(uid);
    }
  });
});

function notifyUser(targetUserId, notification) {
  const socketId = userSockets.get(targetUserId);
  if (socketId) {
    io.[BLANK_3](socketId, 'notification', notification);
  }
}`,
        blanks: [
          {
            id: "BLANK_1", label: "Connection event name",
            hint_F: "Socket.io fires a specific event when a client connects. The event name is 'connection'.",
            hint_E: "The Socket.io server event for new client connections.",
            hint_D: null, hint_C: null,
            correct: ["'connection'", '"connection"'],
            placeholder: "'connection'",
          },
          {
            id: "BLANK_2", label: "Map method to store socket",
            hint_F: "A JavaScript Map stores key-value pairs. To add a new entry, use the .set() method.",
            hint_E: "The Map method that stores a key-value pair.",
            hint_D: null, hint_C: null,
            correct: ["set"],
            placeholder: "set",
          },
          {
            id: "BLANK_3", label: "Method to emit to specific socket",
            hint_F: "To send an event to a specific socket by ID, use io.to(socketId).emit() — the method is 'to'.",
            hint_E: "Socket.io method to target a specific socket ID.",
            hint_D: null, hint_C: null,
            correct: ["to"],
            placeholder: "to",
          },
        ],
      },
      {
        id: "test", label: "Test", icon: "🧪",
        tests: [
          { name: "Notification arrives within 100ms of comment", category: "performance" },
          { name: "Only target user receives notification", category: "targeting" },
          { name: "Disconnected users removed from map", category: "cleanup" },
          { name: "Multiple concurrent users handled correctly", category: "concurrency" },
        ],
      },
      {
        id: "deploy", label: "Deploy", icon: "🚀",
        codeReview: {
          reviewer: "O. Bashir", verdict: "APPROVED",
          comments: [
            { type: "positive", text: "Map cleanup on disconnect prevents memory leak." },
            { type: "positive", text: "io.to() correctly targets individual socket." },
            { type: "suggestion", text: "Persist notifications to DB for users who are offline when event fires." },
          ],
        },
        impact: "Comment notification delay reduced from 15s to <100ms. Unread comment rate dropped 70%.",
      },
    ],
    guidance: {
      F: { showHints: true,  highlightBlanks: true,  showLogAnalysis: true,  showConceptExplainer: true  },
      E: { showHints: true,  highlightBlanks: true,  showLogAnalysis: true,  showConceptExplainer: false },
      D: { showHints: false, highlightBlanks: true,  showLogAnalysis: false, showConceptExplainer: false },
      C: { showHints: false, highlightBlanks: false, showLogAnalysis: false, showConceptExplainer: false },
      B: { showHints: false, highlightBlanks: false, showLogAnalysis: false, showConceptExplainer: false },
      A: { showHints: false, highlightBlanks: false, showLogAnalysis: false, showConceptExplainer: false },
      S: { showHints: false, highlightBlanks: false, showLogAnalysis: false, showConceptExplainer: false },
    },
    concept: {
      title: "WebSockets & Socket.io",
      summary: "WebSockets provide a persistent, bidirectional connection between client and server. Unlike HTTP polling, the server can push data to clients instantly. Socket.io wraps WebSockets with rooms, namespaces, and automatic reconnection.",
    },
  },

  {
    id: 11,
    title: "Implement Dark Mode",
    category: "Frontend",
    requiredRank: "E", minRank: "E",
    requiredLevel: 2,
    techStack: ["React", "CSS Variables"],
    estimatedTime: "3 Hours",
    rewardXP: 140,
    reviewer: "L. Zara",
    reviewerRole: "UI Lead",
    context: {
      system: "DevJournal — Developer Productivity App",
      incident: "Top Feature Request for 6 Months",
      priority: "MEDIUM",
      impact: "Dark mode has been the #1 feature request for 6 months with 840 upvotes. Users are leaving for competitors that have it.",
      npc: {
        name: "Lara Zara", role: "UI Lead", avatar: "🌙",
        message: "840 upvotes. 6 months. Use CSS variables for theming — no hacks. It should respect the user's system preference and allow manual override with a toggle that persists in localStorage.",
      },
    },
    steps: [
      { id: "brief", label: "Brief", icon: "📋", description: "Plan the dark mode architecture." },
      {
        id: "investigate", label: "Investigate", icon: "🔍",
        description: "Review current styling approach.",
        logs: [
          { time: "codebase", level: "INFO", msg: "All colors are hardcoded hex values in CSS files" },
          { time: "codebase", level: "INFO", msg: "No CSS custom properties (variables) in use" },
          { time: "research", level: "INFO", msg: "prefers-color-scheme media query available for system detection" },
          { time: "plan",     level: "INFO", msg: "Strategy: CSS variables on :root + data-theme attribute toggle" },
        ],
        question: "What is the cleanest approach to implement theming?",
        options: [
          { id: "a", text: "Create two separate CSS files and swap with JavaScript", correct: false },
          { id: "b", text: "CSS custom properties on :root with data-theme attribute override", correct: true },
          { id: "c", text: "Use inline styles controlled by React state", correct: false },
          { id: "d", text: "Add .dark class to every individual element", correct: false },
        ],
      },
      {
        id: "fix", label: "Implement", icon: "🔧",
        description: "Build the CSS variable theming system and React toggle.",
        brokenCode: `/* CSS Variables */
:root {
  --bg-primary:   #ffffff;
  --text-primary: #111111;
}
[data-theme="[BLANK_1]"] {
  --bg-primary:   #0f0f0f;
  --text-primary: #f0f0f0;
}

/* React Hook */
function useDarkMode() {
  const [isDark, setIsDark] = useState(() => {
    const saved = localStorage.getItem('theme');
    if (saved) return saved === 'dark';
    return [BLANK_2];
  });

  useEffect(() => {
    document.documentElement.setAttribute(
      'data-theme',
      isDark ? [BLANK_3] : 'light'
    );
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
  }, [isDark]);

  return { isDark, toggle: () => setIsDark(d => !d) };
}`,
        blanks: [
          {
            id: "BLANK_1", label: "data-theme value for dark mode",
            hint_F: "The attribute value in CSS must match what you'll set in JavaScript. Use the string 'dark'.",
            hint_E: "The theme identifier string for dark mode.",
            hint_D: null, hint_C: null,
            correct: ["dark"],
            placeholder: "dark",
          },
          {
            id: "BLANK_2", label: "System preference detection",
            hint_F: "Use window.matchMedia to check if the user's system is set to dark mode: window.matchMedia('(prefers-color-scheme: dark)').matches",
            hint_E: "Check the CSS media query for dark mode preference.",
            hint_D: null, hint_C: null,
            correct: ["window.matchMedia('(prefers-color-scheme: dark)').matches", 'window.matchMedia("(prefers-color-scheme: dark)").matches'],
            placeholder: "window.matchMedia('(prefers-color-scheme: dark)').matches",
          },
          {
            id: "BLANK_3", label: "Dark theme string",
            hint_F: "The string must match the CSS attribute selector you defined.",
            hint_E: "Match the CSS data-theme value.",
            hint_D: null, hint_C: null,
            correct: ["'dark'", '"dark"'],
            placeholder: "'dark'",
          },
        ],
      },
      {
        id: "test", label: "Test", icon: "🧪",
        tests: [
          { name: "Toggle switches between light and dark", category: "functionality" },
          { name: "Preference persists after page refresh", category: "persistence" },
          { name: "System dark mode detected on first load", category: "system-preference" },
          { name: "All components use CSS variables (no hardcoded colors)", category: "compliance" },
        ],
      },
      {
        id: "deploy", label: "Deploy", icon: "🚀",
        codeReview: {
          reviewer: "L. Zara", verdict: "APPROVED",
          comments: [
            { type: "positive", text: "CSS variables approach is clean and scalable." },
            { type: "positive", text: "System preference check as default is excellent UX." },
            { type: "suggestion", text: "Add a CSS transition on background-color for a smooth theme switch animation." },
          ],
        },
        impact: "Dark mode shipped. App Store rating improved from 3.8 to 4.4.",
      },
    ],
    guidance: {
      F: { showHints: true,  highlightBlanks: true,  showLogAnalysis: true,  showConceptExplainer: true  },
      E: { showHints: true,  highlightBlanks: true,  showLogAnalysis: false, showConceptExplainer: false },
      D: { showHints: false, highlightBlanks: false, showLogAnalysis: false, showConceptExplainer: false },
      C: { showHints: false, highlightBlanks: false, showLogAnalysis: false, showConceptExplainer: false },
      B: { showHints: false, highlightBlanks: false, showLogAnalysis: false, showConceptExplainer: false },
      A: { showHints: false, highlightBlanks: false, showLogAnalysis: false, showConceptExplainer: false },
      S: { showHints: false, highlightBlanks: false, showLogAnalysis: false, showConceptExplainer: false },
    },
    concept: {
      title: "CSS Custom Properties for Theming",
      summary: "CSS custom properties defined on :root can be overridden by a data-theme attribute. Combined with prefers-color-scheme and localStorage, you get system-aware dark mode with user override.",
    },
  },

  // ────────────────────────────────────────────────
  // RANK D — additional mission (id 12)
  // ────────────────────────────────────────────────

  {
    id: 12,
    title: "Implement Caching Layer",
    category: "Backend",
    requiredRank: "D", minRank: "D",
    requiredLevel: 4,
    techStack: ["Redis", "Node.js"],
    estimatedTime: "5 Hours",
    rewardXP: 240,
    reviewer: "F. Walid",
    reviewerRole: "Backend Architect",
    context: {
      system: "TrendTracker — Social Media Analytics",
      incident: "Database Overloaded by Repeated Identical Queries",
      priority: "HIGH",
      impact: "The trending topics query runs 2,000 times/minute but the data only changes every 5 minutes. The DB is at 95% CPU.",
      npc: {
        name: "Faris Walid", role: "Backend Architect", avatar: "⚡",
        message: "Our DB is at 95% CPU. The trending topics endpoint gets hit 2,000 times a minute. The data changes every 5 minutes. We're running the same expensive query 2,000 times for identical results. Add Redis caching — 5 minute TTL. DB load should drop by 95%.",
      },
    },
    steps: [
      { id: "brief", label: "Brief", icon: "📋", description: "Understand the cache-aside pattern." },
      {
        id: "investigate", label: "Investigate", icon: "🔍",
        description: "Profile the endpoint and plan the caching strategy.",
        logs: [
          { time: "db-stats",  level: "CRITICAL", msg: "CPU: 95% — caused by trending_topics query (2,000 req/min)" },
          { time: "query",     level: "INFO",   msg: "SELECT ... FROM posts GROUP BY topic... (230ms avg)" },
          { time: "data",      level: "INFO",   msg: "Trending topics change every 5 minutes at most" },
          { time: "strategy",  level: "INFO",   msg: "Cache-aside: check cache first, miss → DB → store in cache" },
        ],
        question: "What caching strategy should be used here?",
        options: [
          { id: "a", text: "Cache everything forever", correct: false },
          { id: "b", text: "Cache-aside with 5-minute TTL matching data freshness requirement", correct: true },
          { id: "c", text: "Pre-warm cache at midnight only", correct: false },
          { id: "d", text: "Cache only for users who request it", correct: false },
        ],
      },
      {
        id: "fix", label: "Implement", icon: "🔧",
        description: "Add Redis caching to the trending topics endpoint.",
        brokenCode: `const redis = require('redis');
const client = redis.createClient({ url: process.env.REDIS_URL });
const CACHE_KEY = 'trending:topics';
const TTL_SECONDS = [BLANK_1]; // ← 5 minutes in seconds

async function getTrendingTopics() {
  const cached = await client.[BLANK_2](CACHE_KEY);
  if (cached) return JSON.parse(cached);

  const topics = await db.query(\`
    SELECT topic, COUNT(*) as mentions
    FROM posts WHERE created_at > NOW() - INTERVAL '1 hour'
    GROUP BY topic ORDER BY mentions DESC LIMIT 20
  \`);

  await client.[BLANK_3](CACHE_KEY, JSON.stringify(topics), { EX: TTL_SECONDS });
  return topics;
}`,
        blanks: [
          {
            id: "BLANK_1", label: "5 minutes in seconds",
            hint_F: "1 minute = 60 seconds. 5 minutes = 5 × 60. Calculate it.",
            hint_E: "Convert 5 minutes to seconds.",
            hint_D: null, hint_C: null,
            correct: ["300", "5 * 60", "5*60"],
            placeholder: "300",
          },
          {
            id: "BLANK_2", label: "Redis GET command",
            hint_F: "The Redis command to retrieve a stored value by its key is GET. In the Node.js client it's called get().",
            hint_E: "The Redis read command.",
            hint_D: null, hint_C: null,
            correct: ["get"],
            placeholder: "get",
          },
          {
            id: "BLANK_3", label: "Redis SET command",
            hint_F: "The Redis command to store a value is SET. In the Node.js client it's called set().",
            hint_E: "The Redis write command.",
            hint_D: null, hint_C: null,
            correct: ["set"],
            placeholder: "set",
          },
        ],
      },
      {
        id: "test", label: "Test", icon: "🧪",
        tests: [
          { name: "First request hits DB, subsequent requests hit cache", category: "caching" },
          { name: "Cache expires after 5 minutes", category: "ttl" },
          { name: "DB query count drops by 95%+", category: "performance" },
          { name: "Cache miss returns correct data", category: "correctness" },
        ],
      },
      {
        id: "deploy", label: "Deploy", icon: "🚀",
        codeReview: {
          reviewer: "F. Walid", verdict: "APPROVED",
          comments: [
            { type: "positive", text: "Cache-aside pattern implemented correctly." },
            { type: "positive", text: "EX option correctly sets TTL in seconds." },
            { type: "suggestion", text: "Add cache invalidation when a new post is created to keep data fresher." },
          ],
        },
        impact: "DB CPU dropped from 95% to 4%. API response time: 230ms → 2ms for cached responses.",
      },
    ],
    guidance: {
      F: { showHints: true,  highlightBlanks: true,  showLogAnalysis: true,  showConceptExplainer: true  },
      E: { showHints: true,  highlightBlanks: true,  showLogAnalysis: true,  showConceptExplainer: true  },
      D: { showHints: true,  highlightBlanks: false, showLogAnalysis: false, showConceptExplainer: false },
      C: { showHints: false, highlightBlanks: false, showLogAnalysis: false, showConceptExplainer: false },
      B: { showHints: false, highlightBlanks: false, showLogAnalysis: false, showConceptExplainer: false },
      A: { showHints: false, highlightBlanks: false, showLogAnalysis: false, showConceptExplainer: false },
      S: { showHints: false, highlightBlanks: false, showLogAnalysis: false, showConceptExplainer: false },
    },
    concept: {
      title: "Cache-Aside Pattern with Redis",
      summary: "Cache-aside: check the cache first, if miss fetch from DB and store in cache with a TTL. Redis returns data in <1ms vs 200ms+ for a DB query. TTL controls data freshness — set it to match how often the underlying data actually changes.",
    },
  },

];

// ── Helper: get guidance config for current adventurer rank ──
export function getGuidance(mission, adventurerRank) {
  return mission.guidance?.[adventurerRank] ?? {
    showHints: false,
    highlightBlanks: false,
    showLogAnalysis: false,
    showConceptExplainer: false,
  };
}

// ── Helper: get hint for a blank based on rank ──
export function getHint(blank, adventurerRank) {
  const key = `hint_${adventurerRank}`;
  return blank[key] ?? null;
}