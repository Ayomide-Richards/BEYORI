# BEYORI — Digital Learning & Skills Development Platform

**Tagline:** *Become more. Go further.*

BEYORI is a free, modern digital learning and skills-development platform designed for university students, young people, and working professionals. It combines a structured public course and learning-path catalogue with an authenticated learner workspace, interactive course player, progress tracking, certificates, and a contextual AI Learning Companion.

---

## Technology Stack

- **Frontend Framework:** React 19 + TypeScript 5.8 (strict mode)
- **Build & Dev Tooling:** Vite 6 (`@vitejs/plugin-react`)
- **Icons:** `lucide-react` (consistent geometric outline iconography)
- **Styling:** Custom CSS token architecture built around the BEYORI design system (`Space Grotesk` + `Inter`, 4px spacing scale, WCAG 2.1 AA audited palette)
- **Routing & State:** Lightweight client-side History API router (`src/router/Router.tsx`) and shared React Context state (`src/context/LearningContext.tsx`) with `localStorage` / `sessionStorage` persistence
- **Zero external UI/CSS framework bloat:** Only 3 runtime dependencies (`react`, `react-dom`, `lucide-react`)

---

## Installation

Prerequisites: **Node.js 18+** and **npm 9+**.

```bash
npm install
```

## Development Server

Start the local Vite development server with hot module replacement:

```bash
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`).

## Build & Quality Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the local development server |
| `npm run build` | Run TypeScript project build (`tsc -b`) and create an optimised production bundle in `dist/` |
| `npm run preview` | Serve the compiled production bundle locally for verification |
| `npm run typecheck` | Run strict TypeScript checking (`tsc --noEmit`) |
| `npm run audit:contrast` | Run the automated WCAG 2.1 AA contrast audit (`scripts/verify-contrast.mjs`) across all 27 approved colour pairings |

---

## Project Structure

```text
├── public/
│   └── images/                  # Optimised local editorial imagery for courses & hero
├── scripts/
│   └── verify-contrast.mjs      # Automated WCAG 2.1 AA colour contrast audit script
├── src/
│   ├── components/              # Shared layouts (SiteLayout, LearnerLayout) & cards (CourseCard, CompanionRecommendationCards)
│   ├── context/
│   │   └── LearningContext.tsx  # Shared auth, onboarding, enrolment, progress, certificate, notes & demo state
│   ├── data/
│   │   ├── catalog.ts           # Single source of truth for 15 courses, 7 categories & 5 learning paths
│   │   └── courseContent.ts     # Reusable lesson curriculum, videos, readings, activities, resources & assessments
│   ├── design-system/           # Tokens, typography, geometric BEYORI monogram/logo & reusable UI components
│   ├── pages/
│   │   ├── app/                 # Authenticated workspace (Overview, Discover, Paths, My Learning, Progress, Achievements, Companion, Settings, Notifications)
│   │   ├── player/              # Course Player (CoursePlayerPage, VideoLessonView, ReadingLessonView, ActivityLessonView, AssessmentLessonView)
│   │   └── *.tsx                # Public site (Home, Courses, CourseDetail, Paths, PathDetail, About), Auth & Onboarding
│   ├── router/
│   │   └── Router.tsx           # Client-side router supporting history replace & scroll preservation
│   └── utils/
│       ├── authCrypto.ts        # Web Crypto salted SHA-256 hashing & input validators
│       ├── companionEngine.ts   # Contextual recommendation & live account lookup engine
│       ├── learningMetrics.ts   # Required-activity progress & achievement unlock calculations
│       └── recommendations.ts   # Personalised course & learning-path matching logic
├── DESIGN_SYSTEM.md             # BEYORI brand identity, colour tokens, typography & component reference
└── README.md
```

---

## Demo Access Instructions

BEYORI includes a clearly labelled **Demo Learner Account** (*Alex Rivera*) designed for competition judging and feature walkthroughs without polluting ordinary newly registered accounts.

### How to enter Demo Mode
1. Navigate to **Sign In** (`/sign-in`) or **Get Started** (`/get-started`).
2. Click **Try Demo Learner Account** (or **Try Demo Account** on Sign Up).
3. You are signed in immediately as **Alex Rivera**, pre-populated with:
   - **Course in progress:** *Design Systems & Accessible Visual Hierarchy* (all required lessons completed up to the final assessment so course completion, certificate generation, and milestone unlocking can be demonstrated live).
   - **Newly enrolled course:** *Applied Data Analysis with Spreadsheets & SQL* (not started).
   - **Completed course with earned certificate:** *Modern Frontend Engineering Foundations* (viewable and downloadable branded SVG certificate).
   - **Joined learning path:** *Modern Web & Product Engineering* (demonstrating partial required-course progress and independent course enrolment).
   - **Saved lesson notes, a bookmarked lesson, recent activity, notifications, and unlocked/locked achievements.**

### How to reset Demo Data
Demo data is fully reproducible and isolated by user ID (`usr_demo_beyori_learner`). You can reset it at any time **without affecting any ordinary registered learner accounts**:
- Click **Reset Demo** in the welcome banner on **Overview** (`/dashboard`),
- Click **Reset Demo Data** under **Profile & Settings → Security & Account** (`/app/settings?tab=security`), or
- Click **Reset Demo Data** inside the demo card on **Sign In** (`/sign-in`).

Ordinary newly registered accounts always start with empty enrolments, zero fabricated statistics, and no inherited demo progress or certificates.

---

## Feature Overview

- **Public Website & Brand Foundation (`/`, `/about`, `/design-system`):** Responsive public launch homepage, about page, and live design system showcase built with BEYORI's Deep Forest (`#151D1A`), Electric Lime (`#D8F36A`), Soft Chalk (`#F7F7F2`), Mist (`#E8EBE5`), Sage (`#8DAD9B`), and Warm Tangerine (`#F2A65A`) palette.
- **Course Discovery & Details (`/courses`, `/courses/:slug`):** 15 courses across 7 categories with live search (titles, descriptions, skills, instructors), multi-dimensional filters (category, difficulty, duration, format), sorting (relevance, newest, most popular), individually removable filter chips, curriculum accordion, instructor profiles, and free enrolment CTA with return-context preservation.
- **Guided Learning Paths (`/paths`, `/paths/:slug`):** 5 curated learning paths referencing courses from the shared catalogue with explicit required vs. optional distinctions. **Product rule enforced throughout:** joining a learning path never automatically enrols the learner in every course inside it; individual course enrolment stays separate, and path progress is measured strictly by required courses completed.
- **Authentication & Progressive Onboarding (`/get-started`, `/sign-in`, `/forgot-password`, `/reset-password`, `/onboarding`):** Full validation, duplicate email prevention, salted SHA-256 credential hashing, pending course/path enrolment context preservation across sign-up/onboarding/sign-in, and a 5-step onboarding wizard with skip support and personalised recommendations.
- **Authenticated Learner Workspace (`/dashboard`, `/app/*`):** Persistent collapsible sidebar (and responsive mobile drawer), topbar quick search, notifications dropdown, **Overview** dashboard, **Discover**, **Learning Paths** (My Learning Paths & Discover Paths), **My Learning** (deduplicated courses + Bookmarked Lessons), **My Progress** (required-lesson progress + weekly tracked study chart), **Achievements & Certificates**, **Profile & Settings** (Profile, Learning Preferences, Notifications, Security & Account), and **Notifications**.
- **AI Learning Companion (`/app/companion`):** Conversation-first learning assistant with personalised welcome state, grouped suggested prompts (*Discover*, *Understand*, *Progress*), structured BEYORI course and learning-path recommendation cards, live account progress summaries, follow-up actions, and a contextual in-lesson drawer inside the Course Player.
- **Course Player (`/learn/:slug`):** Protected, enrolment-gated learning environment with collapsible curriculum sidebar / mobile drawer, video demo lessons, structured readings, persisted practical activities (with session draft saving), interactive assessments (auto-graded MCQ, Multi-Select, True/False + written self-check, explanations, configurable retry rules + attempt reset recovery), downloadable markdown worksheets, private lesson notes, bookmarks, last-lesson resume, and an automated course completion modal.

---

## Data Persistence

All user accounts, profiles, onboarding preferences, course enrolments, learning-path enrolments, lesson completions, activity submissions, assessment attempts, lesson notes, bookmarks, certificates, achievements, notifications, and activity logs are stored in a single shared client-side store in `localStorage` (`beyori_auth_store_v1`).

- Active authentication sessions persist in `localStorage` when **Remember me** is checked (`beyori_auth_session_local_v1`) or `sessionStorage` otherwise (`beyori_auth_session_tab_v1`).
- Pending enrolment redirects (`beyori_pending_intent_v1`) and in-progress activity drafts (`beyori_activity_draft_*`) persist in `sessionStorage` across refreshes.
- All records are partitioned strictly by `userId`, preventing cross-account leakage and preserving state across browser refreshes and sign-out/sign-in cycles.

---

## Known Prototype Limitations

This project is a **frontend competition prototype** with no production backend server or external API dependencies:

1. **Simulated Authentication:** Account registration, sign-in, password change, and password recovery run locally in the browser. Raw passwords are never stored (they are salted and hashed with SHA-256 via the Web Crypto API), and password reset tokens are validated locally without sending real emails. Before production deployment, this must be replaced with a backend authentication service (server-side Argon2/bcrypt hashing, HttpOnly secure cookies, CSRF protection, and real transactional email delivery). Do not reuse real-world personal passwords when testing.
2. **Local Contextual AI Companion:** Both the AI Learning Companion page and the in-lesson AI Helper drawer generate responses locally using structured matching against BEYORI's live catalogue (`src/data/catalog.ts`, `src/data/courseContent.ts`) and the signed-in learner's stored account records—no external LLM API is connected and no API keys are required or stored.
3. **Simulated Video Playback & Self-Check Grading:** Video lessons provide an interactive demo playback experience (timeline scrubbing, chapter jumps, speed, volume, captions, fullscreen, and full transcript) rather than streaming hosted video files. Written practical activities and short-answer assessment questions provide instant self-check guidance rather than live instructor grading.
4. **Browser-Local Storage Scope:** Because persistence uses `localStorage` / `sessionStorage`, learner accounts and progress remain local to the current browser profile and device.
