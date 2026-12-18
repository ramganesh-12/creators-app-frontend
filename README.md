# Creators.app — Creator Registration, Login & Bookings

Frontend implementation of the **Creator Registration & Login** (`01-auth`) and **Bookings** (`02-bookings`) flows, built with React, TypeScript, Vite, and Tailwind CSS.

---

## Tech Stack

- **Framework:** React 19 + TypeScript
- **Build Tool:** Vite 6 (`es2022` target, parallel vendor chunking)
- **Styling & UI:** Tailwind CSS v4 + **shadcn/ui** (`new-york`, Radix UI primitives) + `Geist` typography + semantic CSS tokens (`src/styles/tokens.css`)
- **Routing:** React Router v7 (instant synchronous route transitions + `vercel.json` SPA rewrites & immutable asset caching)
- **Icons:** `lucide-react`
- **Quality & Testing:** `oxlint` (`--deny-warnings`), Prettier, Vitest, and React Testing Library (10 flow & edge-case tests)

---

## Getting Started

```bash
# Install dependencies
npm install

# Start local development server
npm run dev

# Run Prettier check, oxlint, Vitest tests, and production build
npm run check

# Type-check and build for production
npm run build
```

---

## Implemented Flows & Routes

### 1. Creator Registration & Login (`01-auth`)

| Route                   | Screen                    | Key Features & States                                                                                                                                                                     |
| ----------------------- | ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/`                     | `Landing Page — Lo-Fi`    | Top nav (`Sign In`, `Join as a Creator`), hero CTAs (`Get Started`, `Explore Bookings`); logged-out only (signed-in users redirect to their last dashboard route)                         |
| `/auth/start`           | `3a · ACC-001 / ACC-001a` | Unified identifier-first Email / Mobile Number toggle, Google/Apple buttons (Email mode), inline validation, backdrop/`Escape`/`×` dismiss                                                |
| `/auth/password`        | `3b · ACC-001`            | Existing account login verified against persisted `localStorage` accounts + demo accounts, show/hide toggle, `Forgot password?`, resumes exact incomplete onboarding step if interrupted  |
| `/auth/reset-password`  | `3b-recovery-1 · ACC-006` | Password reset link request with editable email pill                                                                                                                                      |
| `/auth/check-inbox`     | `3b-recovery-2 · ACC-006` | Confirmation view with `Back to Log In`, `Didn't get it? Resend link`, and `Open reset link (demo)`                                                                                       |
| `/auth/new-password`    | `3b-recovery-3 · ACC-006` | Set a new strong password (8+ chars, uppercase, lowercase, number, symbol), updates stored account password, and returns to login with confirmation                                       |
| `/auth/create-password` | `3c · ACC-001`            | New account password creation enforcing 8+ chars with uppercase, lowercase, number, and symbol; registers account and advances onboarding state to `otp`                                  |
| `/auth/otp`             | `3e · ACC-004`            | Auto-focused 6-digit OTP boxes (auto-advance & paste), 30s resend countdown, incorrect code error, advances onboarding state to `profile` (or resumes returning phone users)              |
| `/auth/profile`         | `3f · PRO-001 / PRO-002`  | Photo upload, `Crop your photo` modal with drag + zoom slider (`300×300` canvas crop), `Upload failed` modal, file type & 5MB guards, persistent cross-account username uniqueness checks |
| `/auth/website-preview` | `3g · Your Website`       | Interactive 3-column storefront preview with live Color (`Purple`, `Charcoal`, `Orange`, `Red`) and on-demand Font (`Geist`, `Figtree`, `DM Sans`, `Urbanist`) customization              |

### 2. Bookings (`02-bookings`)

| Route                    | Screen                            | Key Features & States                                                                                                                                                                                                                                                                                                                                                                                                      |
| ------------------------ | --------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/bookings/home`         | `C51 / C51b · Home backdrop`      | `Good afternoon, Aanya` skeleton dashboard canvas shown behind global call notifications                                                                                                                                                                                                                                                                                                                                   |
| `/bookings/intro`        | `C0 (alt) · First-time intro`     | Dark hero card (`Set up bookings ↗`), concentric rings, tilted request preview card + `Nike wants a collab call` pill, 2-step `GET STARTED` checklist                                                                                                                                                                                                                                                                      |
| `/bookings/calls`        | `C1 · C23 · C32 · C36 · C48–C51b` | 4 KPI cards, `NEEDS YOUR RESPONSE` (Accept with dynamic date tag / Decline), `View details`, `Past calls`, `Upcoming details`, and `AI agent brand calls` slide-over sheets, `Decline` modal (`C36`), auto-dismissing emerald refund toast with `Undo` (`C32`), `UPCOMING` list, synced `Next call` card, `Join` lobby modal (`C48`, `C50`), `Cancel all` confirmation (`C49`), and `30m`/`10m`/`Live`/`Late` alerts       |
| `/bookings/availability` | `C5 · C25–C27 · C40–C42`          | Persisted weekly hours & pricing editor, inline `+ Add hours` with strict interval overlap & end-time clamping (`C25`), `Copy` hours popover (`C26`, `C26b`), `Add unavailable days` range calendar with blocked-range/past/1-year/conflict guards (`C27`), positive-price validation, `Saving…` & auto-dismissing toast (`C40`, `C40b`), bidirectional unsaved-changes modals with full `Discard` rollback (`C41`, `C42`) |

---

## Engineering Highlights

- **Session Persistence & Onboarding Resume:** Accounts, claimed usernames, active login session, and last visited route persist in `localStorage` and sync two-way across browser tabs (`storage`, `focus`, and `visibilitychange` events)—logging in on one tab redirects other `/` tabs to the active route, and logging out on one tab automatically logs out other open tabs to `/`. Reloading midway at OTP, Profile, or Website Preview and signing back in resumes the exact step; logging out from Availability with unsaved edits triggers the unsaved-changes guard modal (`Discard` / `Save and leave` / `Keep editing`).
- **Schedule & Calendar Edge-Case Safety:** Same-day time slots prevent overlapping start times (`In use`), clamp end times to `start < end <= nextSlotStart`, sort chronologically, and disable `+` when full. Unavailable date ranges block past dates, dates >1 year ahead, duplicate reopen pre-selections, and ranges spanning already-blocked days using DST-safe date stepping.
- **Production Performance & Lighthouse Readiness:** Eager route imports eliminate React 19 transition stalls on route clicks; vendor bundles preload in parallel while the calendar modal (`react-day-picker`/`date-fns`) and optional preview fonts load on demand. Includes WCAG AA contrast (`100` Accessibility), `robots.txt` + meta tags (`100` SEO), and `llms.txt` + `/.well-known/ard.json` (`4/4` Agentic Browsing).

---

## Reviewer Guide (Testing All States)

- **Existing vs. New Account (`3a`):**
  - `aanya@example.com` (or any email containing `aanya` / `existing`) → **Existing Account (`3b`)**.
  - Any new valid email (e.g. `new.creator@example.com`) → **New Account (`3c`)**. Once created, returning with that same email routes to **Existing Account (`3b`)** and verifies the password you chose.
  - Invalid email (e.g. `aanya.kapoor`) → triggers `Please enter a valid email address.`
- **Incorrect Password (`3b`):** Enter `wrong`, fewer than 6 chars (for demo accounts), or a mismatched password (for newly created accounts).
- **Weak Password (`3c`):** Omit uppercase, lowercase, number, symbol, or 8+ chars (e.g. `weak123`) → triggers weak-password error.
- **Incorrect OTP (`3e`):** Enter `482916` or `000000` → triggers `That code didn't match. Try again.` Any other 6-digit code proceeds.
- **Profile Completion (`3f`):**
  - Enter `taken`, `admin`, or any username already claimed by another account (email or phone) → triggers `This username is already taken.` with dynamic non-taken suggestions.
  - Upload any PNG/JPG to open `Crop your photo` (or use `Preview upload failure state` / filename containing `fail` to test `Upload failed`). Non-PNG/JPG or files > 5MB show inline upload errors.
- **Logout & Cross-Tab Session:** Click the bottom-left creator profile card in the dashboard sidebar → **Log out** to return to `/` and sign in with another account.
- **Bookings & Live Call States (`C0`, `C48`–`C51b`):** Use the collapsible **`States`** switcher in the bottom-left of the dashboard to toggle `C0 Intro`, `C1 Calls`, `2h 15m`, `C48 · 8 min`, `C50 · Live`, `Reset calls`, and trigger `30m alert`, `C51 · 10m`, `C51b · Live`, and `Late alert` global notifications.
- **Availability & Unsaved Changes (`C25`–`C42`):** Edit hours, test overlap-safe `+` or `Copy`, or add unavailable days, then click **`← Bookings`** or switch to **`Pricing`** before saving to trigger `C41`/`C42` (`Discard` rolls back all unsaved edits).

---

## Project Structure

```text
public/
├── .well-known/ard.json                 # Agentic Resource Discovery manifest
├── avatars/                             # Demo creator & fan avatars
├── llms.txt                             # LLM-readable site summary
└── robots.txt                           # Search & agent crawler rules
src/
├── components/
│   ├── auth/AuthPrimitives.tsx          # Shared auth card UI, inputs, buttons, icons
│   ├── bookings/UnavailableDaysModal.tsx # C27 range calendar modal (lazy-loaded on availability)
│   └── ui/                              # Official shadcn/ui primitives
├── context/
│   ├── AuthFlowContext.tsx              # Accounts, onboarding resume, cross-tab session, logout
│   └── BookingsContext.tsx              # Requests, upcoming/past calls, persisted schedule & alerts
├── layouts/
│   ├── AuthLayout.tsx                   # Blurred landing backdrop + guarded modal dismissal
│   └── DashboardLayout.tsx              # Sidebar shell, account logout menu, global notifications
├── pages/
│   ├── LandingPage.tsx                  # Logged-out landing page (redirects when signed in)
│   ├── auth/                            # 3a, 3b, 3b-recovery-1/2, 3c, 3e, 3f, 3g
│   └── bookings/                        # C0 (alt), C1, C5, Home backdrop
├── styles/tokens.css                    # Semantic design tokens & shadcn theme variables
├── test/                                # Vitest + React Testing Library flow & edge-case tests
├── App.tsx                              # Route definitions
└── main.tsx                             # Entry point
vercel.json                              # SPA rewrites, immutable asset caching, content types
```
