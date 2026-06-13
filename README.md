# Control System & Event Log

A small Next.js app demonstrating a **backend-driven global control system**
(disable UI elements centrally) and an **append-only event log**, across four pages.

The backend is the single source of truth and the single enforcer of policy; the
frontend reflects state and reports intent — it never enforces policy from its own
detections.

## What it does

- **Subpages 1–3** (content). Each shows, as page content:
  - 3 buttons: **left** = previous page (cyclic), **right** = next page (cyclic),
    **middle** = **submit** (saves both text fields as an entry).
  - 2 text fields → persisted as `text1` / `text2`.
  - 1 table → lists **this page's entries**.
- **Admin (page 4):** a table of **all logs**, a dropdown `<select>` (click-to-open)
  of controllable components, and a **toggle** button to flip the selected component's
  `disabled` state.
- **Nav bar** on every page: direct links to pages 1–3 + a shield icon to admin.
  The nav bar is **not** controllable and never turns red.

Two disable mechanisms are kept separate: persistent **global controls**
(backend-owned, toggled on admin) and the transient **ERROR** state (frontend-surfaced
when a text field equals the sentinel `"ERROR"`; the backend independently rejects such
a submit).

## Stack

- **Next.js 16.2.9** (App Router) · **React 19.2.4** · **Tailwind CSS v4**
- **TypeScript 5.x** · **ESLint 9.x**
- **Prisma 7** ORM over **SQLite** (driver adapter: `@prisma/adapter-better-sqlite3`)
- **Geist** font via `next/font`

> This is **not** the Next.js you may know — it has breaking changes. Read the bundled
> guides in `node_modules/next/dist/docs/` before writing routing, route handlers, or
> navigation.

## Getting started

Install dependencies:

```bash
npm install
```

Set up the database (SQLite via Prisma — `DATABASE_URL` is read from `.env`):

```bash
npx prisma migrate dev   # apply migrations
npx prisma db seed       # seed the Control registry (pages 1–3)
```

Run the dev server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Commands

| Command           | Description              |
| ----------------- | ------------------------ |
| `npm run dev`     | Start the dev server     |
| `npm run build`   | Production build         |
| `npm run start`   | Serve the built app      |
| `npm run lint`    | Run ESLint               |

No test framework is configured — do not add test dependencies or test files.

## Project layout

```
├── app/                     # App Router routes & API handlers
│   ├── [pageId]/            #   Dynamic route (pages 1–3 + admin)
│   ├── api/
│   │   ├── controls/        #   GET + POST /api/controls/toggle
│   │   ├── entries/         #   GET + POST /api/entries
│   │   └── logs/            #   GET /api/logs + POST /api/logs/error
│   ├── layout.tsx           #   Root layout (NavBar + centered column)
│   ├── page.tsx             #   Redirect → /1
│   └── globals.css          #   Tailwind v4 theme tokens
├── components/              # Client components
│   ├── NavBar.tsx
│   ├── SubpageContent.tsx
│   └── AdminContent.tsx
├── lib/
│   ├── constants.ts         # Shared sentinel, types, helpers
│   ├── prisma.ts            # Prisma 7 singleton (driver adapter)
│   └── generated/           # Prisma client (generated)
├── prisma/
│   ├── schema.prisma        # Data model (Control, Entry, Log)
│   ├── seed.ts              # Seeds 18 controls for pages 1–3
│   └── migrations/          # Migration history
├── docs/                    # Layer rules (authoritative)
│   ├── database.md
│   ├── backend.md
│   ├── frontend.md
│   └── design.md
├── prisma.config.mjs        # Prisma 7 adapter config
├── AGENTS.md                # Project conventions & architecture
└── opencode.json            # opencode AI config
```
