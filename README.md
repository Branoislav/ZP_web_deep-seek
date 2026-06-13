# Control System & Event Log

A small Next.js app demonstrating a **backend-driven global control system**
(disable UI elements centrally) and an **append-only event log**, across four pages.

The backend is the single source of truth and the single enforcer of policy; the
frontend reflects state and reports intent — it never enforces policy from its own
detections. See `AGENTS.md` for the architecture and `docs/` for the layer rules.

## What it does

- **Subpages 1–3** (content). Each shows, as page content:
  - 3 buttons: **left** = previous page (cyclic), **right** = next page (cyclic),
    **middle** = **submit** (saves both text fields as an entry).
  - 2 text fields → persisted as `text1` / `text2`.
  - 1 table → lists **this page's entries**.
- **Admin (page 4):** a table of **all logs**, a scrollable `<select>` of controllable
  components, and a **toggle** button to flip the selected component's `disabled` state.
- **Nav bar** on every page: links to pages 1–3 + a shield icon to admin. The nav bar
  is **not** controllable and never turns red.

Two disable mechanisms are kept separate: persistent **global controls**
(backend-owned, toggled on admin) and the transient **ERROR** state (frontend-surfaced
when a text field equals the sentinel `"ERROR"`; the backend independently rejects such
a submit).

## Stack

- **Next.js 16.2.9** (App Router) · **React 19.2.4** · **Tailwind CSS v4**
- **TypeScript 5.x** · **ESLint 9.x**
- **Prisma** ORM over **SQLite**
- **Geist** font via `next/font`

> This is **not** the Next.js you may know — it has breaking changes. Read the bundled
> guides in `node_modules/next/dist/docs/` before writing routing, route handlers, or
> navigation. See `AGENTS.md`.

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

| Command         | Description              |
| --------------- | ------------------------ |
| `npm run dev`   | Start the dev server     |
| `npm run build` | Production build         |
| `npm run start` | Serve the built app      |
| `npm run lint`  | Run ESLint               |

No test framework is configured — do not add test dependencies or test files.

## Project layout

- `app/` — App Router routes (pages 1–3, admin) and `app/api/<...>/route.ts` handlers.
- `lib/` — Prisma singleton (`lib/prisma.ts`) and shared constants (`lib/constants`).
- `prisma/` — `schema.prisma` (source of truth), migrations, and `seed.ts`.
- `docs/` — layer rules: `database.md`, `backend.md`, `frontend.md`, `design.md`.
