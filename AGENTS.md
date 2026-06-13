<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# Repo-specific

- **Stack:** Next.js 16.2.9, React 19.2.4, Tailwind CSS v4, TypeScript 5.x, ESLint 9.x
- **Commands:** `npm run dev` (dev server), `npm run build` (production build), `npm run start` (serve build), `npm run lint` (ESLint)
- **No test framework** is configured. Do not add test dependencies or test files.
- **App Router** — all routes live in `app/`. Root layout at `app/layout.tsx`.
- **Tailwind v4** uses `@import "tailwindcss"` (not `@tailwind` directives) and `@theme inline` for theme tokens. See `app/globals.css`.
- **Path alias:** `@/*` maps to project root (e.g. `@/app/page`).
- **No monorepo** — single package, single workspace.

# Project overview

A small app demonstrating a **global control system** (disable elements centrally)
and an **event log**, across four pages.

- **Subpages 1–3** (content). Each shows, as page content:
  - 3 buttons: **left** = previous page, **right** = next page, **middle** =
    **submit** (saves both text fields as an entry). Navigation is **cyclic** — the
    page index **wraps around**: from page 1, **left** goes to page 3; from page 3,
    **right** goes to page 1.
  - 2 text fields → persisted as `text1` / `text2`.
  - 1 table → lists **this page's entries**.
- **Admin (page 4):** a table of **all logs**, a scrollable `<select>` of controllable
  components, and a **toggle** button to flip the selected component's `disabled` state.
- **Nav bar** on every page (shared chrome): direct links to pages 1–3 + a **shield
  icon** to admin. The nav bar is **not** controllable and never turns red.

# Architecture — read before changing behaviour

**Backend-driven; the frontend is "dumb".** The backend is the single source of
truth and the single enforcer of policy. The frontend reflects state and reports
intent — it never enforces policy from its own detections.

- A disabled **submit** or an **ERROR** payload is rejected by the **backend**.
- A hidden **table** → the backend does **not** return its rows (not CSS hiding).
- Elements that never reach the backend (nav buttons, field `readonly`) are rendered
  from backend-provided state — this is *reflection*, not frontend policy.

**Two disable mechanisms — keep them separate:**

1. **Global controls** — persistent, backend-owned (`Control.disabled`), toggled on admin.
2. **ERROR** — a *transient, frontend-detected* input state. The frontend only
   **surfaces** it (red buttons + a log); it does **not** block. The backend
   independently **rejects** a submit whose payload hits the ERROR sentinel.

# The ERROR sentinel (shared FE + BE)

- The sentinel is the exact, case-sensitive string `"ERROR"` — a field **equals** it.
- Define it **once** — a shared constant plus an `isError(value)` helper — and import
  it in both the frontend and backend. Never re-type the literal in components/handlers.
- When a field becomes equal to the sentinel: colour that subpage's three content
  buttons red (live), and send **one** log (edge-triggered — once per occurrence).
- **Do not confuse two things that share the string `"ERROR"`:** the field **sentinel**
  (a field's *content* equals `"ERROR"`) and the `Log.type` value `ERROR` (an *event
  kind*). They are **separate named constants** that happen to have the same value —
  keep them distinct, never collapse them into one.

# Layer rules (authoritative — follow them)

Detailed conventions live in these files and are loaded as rules via `opencode.json`:

- **`docs/database.md`** — Prisma/SQLite schema, migrations, seeding, relations.
- **`docs/backend.md`** — Route Handlers, enforcement, validation, logging.
- **`docs/frontend.md`** — components, polling, ERROR surfacing, nav bar, reflecting state.
- **`docs/design.md`** — visual language: palette, typography, layout, components, responsive.

# Data model (summary — full schema in `docs/database.md`)

- `Control { key, type, disabled }` — registry of controllable elements.
- `Entry { id, page, text1, text2 }` — one row per submit (append).
- `Log { id, createdAt, type, page, controlKey? }` — append-only event log.

# Cross-cutting conventions

- Control state is **polled** by the frontend every `POLL_INTERVAL_MS` (3000 ms) — keep it a named constant.
- Page numbering: **1–3** subpages, **4** admin (used by `Entry.page` and `Log.page`).
- SQLite has no enums — `type` columns are validated strings sourced from shared constants.
- TypeScript everywhere; respect the existing ESLint config; do not add test files or deps.
