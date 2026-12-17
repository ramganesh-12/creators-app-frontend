# Creators.app — Creator Registration, Login & Bookings

Frontend implementation of the **Creator Registration & Login** (`01-auth`) and **Bookings** (`02-bookings`) flows, built with React, TypeScript, Vite, and Tailwind CSS.

---

## Tech Stack

- **Framework:** React 19 + TypeScript
- **Build Tool:** Vite 6
- **Styling & UI:** Tailwind CSS v4 + **shadcn/ui** (`new-york`, Radix UI primitives) + `Geist` default typography + semantic CSS tokens (`src/styles/tokens.css`)
- **Routing:** React Router v7 (with `vercel.json` SPA rewrite support)
- **Icons:** `lucide-react`
- **Quality & Testing:** `oxlint` (`--deny-warnings`), Prettier, Vitest, and React Testing Library

---

## Getting Started

```bash
# Install dependencies
npm install

# Start local development server
npm run dev

# Run formatting check, oxlint, Vitest tests, and production build
npm run check

# Type-check and build for production
npm run build
```

---

## Implemented Flows & Routes

### 1. Creator Registration & Login (`01-auth`)

| Route                   | Screen                    | Key Features & States                                                                                                                                                      |
| ----------------------- | ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/`                     | `Landing Page — Lo-Fi`    | Top nav (`Sign In`, `Join as a Creator`), hero section, CTAs to auth & bookings                                                                                            |
| `/auth/start`           | `3a · ACC-001 / ACC-001a` | Email & Mobile Number toggle, Google/Apple buttons (Email mode), inline invalid email/phone validation                                                                     |
| `/auth/password`        | `3b · ACC-001`            | Existing account password entry, show/hide toggle, `Forgot password?`, incorrect password error                                                                            |
| `/auth/reset-password`  | `3b-recovery-1 · ACC-006` | Password reset link request with editable email pill                                                                                                                       |
| `/auth/check-inbox`     | `3b-recovery-2 · ACC-006` | Confirmation view with `Back to Log In` and `Resend link`                                                                                                                  |
| `/auth/create-password` | `3c · ACC-001`            | New account password creation with 8+ char, letter, number & symbol validation                                                                                             |
| `/auth/otp`             | `3e · ACC-004`            | 6-digit OTP boxes (auto-advance & paste), 30s resend countdown, incorrect code error                                                                                       |
| `/auth/profile`         | `3f · PRO-001 / PRO-002`  | Photo upload, `Crop your photo` modal with zoom slider, `Upload failed` modal, invalid/oversize file error, username taken suggestions                                     |
| `/auth/website-preview` | `3g · Your Website`       | Interactive 3-column creator storefront preview with live Color (`Purple`, `Charcoal`, `Orange`, `Red`) and Font (`Geist`, `Figtree`, `DM Sans`, `Urbanist`) customization |

### 2. Bookings (`02-bookings`)

| Route                    | Screen                            | Key Features & States                                                                                                                                                                                                                                                                                                                 |
| ------------------------ | --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/bookings/home`         | `C51 / C51b · Home backdrop`      | `Good afternoon, Aanya` skeleton dashboard canvas shown behind `C51`/`C51b` call notifications                                                                                                                                                                                                                                        |
| `/bookings/intro`        | `C0 (alt) · First-time intro`     | Dark hero card (`Set up bookings ↗`), tilted request preview card, 2-step `GET STARTED` checklist                                                                                                                                                                                                                                     |
| `/bookings/calls`        | `C1 · C23 · C32 · C36 · C48–C51b` | 4 KPI cards, `NEEDS YOUR RESPONSE` (Accept/Decline), `View details` side drawer (`C23`), `Decline` modal (`C36`), green refund toast with `Undo` (`C32`), `UPCOMING` list, `Next call` card, `Join` / `Live` states (`C48`, `C50`), `Cancel all upcoming calls` (`C49`), and floating call notifications (`C51`, `C51b`)              |
| `/bookings/availability` | `C5 · C25–C27 · C40–C42`          | Weekly hours editor, inline `+ Add hours` with `In use` slot blocking (`C25`), `Copy` hours popover with `Same hours` detection (`C26`, `C26b`), `Add unavailable days` calendar modal with booked-call conflict warnings (`C27`), `Saving…` & saved toast (`C40`, `C40b`), unsaved-changes modals on leave/tab switch (`C41`, `C42`) |

---

## Reviewer Guide (Testing All States)

You can test every happy path, error state, and real-time call state interactively:

- **Existing vs. New Account (`3a`):**
  - Enter `aanya@example.com` (or any email containing `aanya` / `existing`) → routes to **Existing Account (`3b`)**.
  - Enter any other valid email (e.g. `new.creator@example.com`) → routes to **New Account (`3c`)**.
  - Enter an invalid email (e.g. `aanya.kapoor`) → triggers `Please enter a valid email address.`
- **Incorrect Password (`3b`):**
  - Enter `wrong` or fewer than 6 characters → triggers `Incorrect password. Try again or reset it.`
- **Weak Password (`3c`):**
  - Enter fewer than 8 characters or omit a letter/number/symbol (e.g. `weak123`) → triggers weak-password error.
- **Incorrect OTP (`3e`):**
  - Enter `482916` or `000000` → triggers `That code didn't match. Try again.` Any other 6-digit code proceeds to `3f`.
- **Profile Completion (`3f`):**
  - Enter username `taken` or `admin` → triggers `This username is already taken.` with clickable suggestions (`aanya.kapoor`, `aanya_k`, `itsaanya`).
  - Upload any PNG/JPG to open `Crop your photo` (drag-to-pan + zoom slider with real `300×300` canvas crop, plus a `Preview upload failure state` link to test `Upload failed`). Uploading a file > 5MB or non-PNG/JPG triggers the upload error.
- **Bookings & Live Call States (`C0`, `C48`, `C50`, `C51`, `C51b`):**
  - Use the collapsible **`States`** button in the bottom-left corner of the dashboard to switch between `C0 Intro`, `C1 Calls`, `2h 15m`, `C48 · 8 min`, `C50 · Live`, `Reset calls`, and trigger the `C51 · 10m` and `C51b · Live` floating notifications.
- **Availability & Unsaved Changes (`C25`–`C42`):**
  - Edit any day's hours, use `+` or `Copy`, or add unavailable days (past dates/months and already-blocked dates are disabled; the default upcoming range overlaps with `Ananya Rao` & `Mamaearth` to demonstrate the conflict warning), then click **`← Bookings`** or switch to the **`Pricing`** tab before saving to trigger the unsaved-changes modals.

---

## Project Structure

```text
src/
├── components/
│   ├── auth/AuthPrimitives.tsx          # Shared auth card UI, inputs, buttons, icons
│   ├── bookings/UnavailableDaysModal.tsx # C27 range calendar modal (past-date & conflict guards)
│   └── ui/                              # Official shadcn/ui primitives
├── context/
│   ├── AuthFlowContext.tsx              # Auth method, identifier, and creator profile state
│   └── BookingsContext.tsx              # Call requests, upcoming calls, notifications, schedule
├── layouts/
│   ├── AuthLayout.tsx                   # Blurred landing backdrop + centered auth card
│   └── DashboardLayout.tsx              # Sidebar shell, C51/C51b notifications, States switcher
├── pages/
│   ├── LandingPage.tsx                  # Lo-fi landing page
│   ├── auth/                            # 3a, 3b, 3b-recovery-1/2, 3c, 3e, 3f, 3g
│   └── bookings/                        # C0 (alt), C1, C5
├── styles/tokens.css                    # Semantic design tokens & shadcn theme variables
├── test/                                # Vitest + React Testing Library flow tests
├── App.tsx                              # Route definitions
└── main.tsx                             # Entry point
vercel.json                              # SPA fallback rewrite for Vercel
```
