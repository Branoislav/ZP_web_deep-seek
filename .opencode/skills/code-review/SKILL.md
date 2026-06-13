---
name: code-review
description: Review existing code changes against this project's rules. Use ONLY when explicitly asked to review, audit, or check code — a diff, pull request, recent commit, a human's edit, or freshly-built output you are asked to verify. Checks the change against the backend-driven architecture, the Prisma/SQLite data model, the backend route and logging contracts, the frontend behaviour (ERROR surfacing, polling, reflection) and the design system, then reports findings grouped by severity. Do NOT use this while writing new features — that is governed by the always-on rules in AGENTS.md and docs/.
---

# Code Review

A reactive safeguard for when code is **changed** — by a human, or by an agent whose
output you want an independent pass over. The always-on rules (`AGENTS.md`, `docs/*.md`)
shape code as it is written; this skill verifies a change after the fact.

## When to use me
- You are asked to **review / audit / check** a diff, PR, branch, recent commit, or a
  human's edit.
- You are asked to independently review code an agent just built (ideally in a fresh
  session, so the reviewer isn't the author).

## How to review
1. **Scope it.** Identify exactly what changed (the diff / touched files). Review the
   change, not the whole repo, unless asked.
2. **Load the relevant rules** for the layers touched: `AGENTS.md` (architecture) plus
   `docs/database.md`, `docs/backend.md`, `docs/frontend.md`, `docs/design.md`.
3. **Run the checklist** below for each touched layer.
4. **Report** findings in the output format below. Cite the rule each finding breaks.

> Check against the **rules and conventions**, not against assumed file paths — the repo
> may differ in small ways. When a rule and the code disagree, the rule wins (or flag it).

## Checklist

### Architecture (`AGENTS.md`)
- Backend stays the **single enforcer**. No policy enforced from a frontend detection.
- **ERROR** only *surfaces* on the frontend (red on the three content buttons + a log).
  It never blocks on the frontend. The backend independently rejects a submit on the sentinel.
- The two disable mechanisms stay **separate**: global controls (persistent, backend-owned)
  vs ERROR (transient, frontend-detected).
- Frontend only **reflects** backend state — it never decides policy.
- One **shared sentinel** + `isError()`, imported by FE and BE. No re-typed `"ERROR"` literals.

### Database (`docs/database.md`)
- Schema changes go through `prisma/schema.prisma` + a migration (`prisma migrate dev`).
  No hand-edited SQLite file or migration SQL. Migrations committed.
- `type` fields are validated **strings from shared constants** (no Prisma enums on SQLite).
- `logs.controlKey → controls.key` relation intact, `onDelete: Restrict`. No `Cascade`
  that would delete audit history.
- DB accessed via the **`lib/prisma.ts` singleton**. No ad-hoc `new PrismaClient()`.
- Control keys follow `page{n}.{element}` and are treated as immutable. Nav bar has no key.

### Backend (`docs/backend.md`)
- **Submit** re-checks **both** the submit control's `disabled` state **and** the ERROR
  sentinel, server-side, **before** any write.
- Table content is **withheld** (`{ hidden: true, entries: [] }`) when the table control is disabled.
- Logs are written only via **purpose-specific endpoints**; the endpoint sets `type` —
  the client never chooses it.
- Each log has the right fields: `page` (`1..3`, or `4` for `CONTROL_*`), `controlKey` set
  for ERROR / CONTROL_* and `null` for ENTRY_CREATED.
- Validation present (page range, body shape, `controlKey` existence) with sane status
  codes (`409` disabled / `422` sentinel / `400` / `404`).
- No enforcement duplicated in or relied upon from the frontend. No schema changes here.
- Next.js 16 Route Handler syntax matches the bundled docs (not assumed from memory).

### Frontend (`docs/frontend.md`)
- ERROR log is **edge-triggered** (effect depends on the boolean, not the text) — one log
  per occurrence, not per keystroke.
- Red applies to the **three content buttons only**; the nav bar is untouched. No FE blocking.
- **Reflection** of controls: button → `disabled`, textfield → `readOnly`, table → hidden,
  all derived from the polled control state.
- **Polling:** controls polled at `POLL_INTERVAL_MS`; entries fetched on mount / after a
  successful submit / when the table control re-enables — **not** timer-polled.
- A rejected submit is handled **silently** (no row added, no extra message).
- Shared constants imported (sentinel, `type` values, `POLL_INTERVAL_MS`, key helper);
  no hard-coded literals or keys. `"use client"` where interactivity requires it.
- Next.js 16 navigation/route APIs match the bundled docs (not assumed).

### Design (`docs/design.md`)
- Colours via **tokens**, no raw hex in components. **Geist** font only — no extra families,
  no terminal/monospace styling.
- Minimal: no heavy shadows/gradients/clutter; single centered column; whitespace-led.
- **Responsive (required):** mobile-first ~`360px` → desktop; tables in an `overflow-x-auto`
  wrapper; nav bar stays tappable; ~`44px` touch targets.
- Visible keyboard focus; `prefers-reduced-motion` respected.

### General hygiene
- TypeScript throughout; ESLint config respected; **no test files or test deps** added.
- No dead code, stray `console.*`, or committed secrets.

## Output format
Report findings grouped by severity, newest concern first:

- **BLOCKING** — breaks the architecture, data integrity, or enforcement. Must fix.
- **SHOULD-FIX** — a convention or consistency deviation from a rule.
- **NIT** — minor style/polish.

For each finding give: the location (`file` / `file:line` if known), the **rule it breaks**
(name the docs file), and the concrete fix. End with a one-line verdict:
**approve** / **approve with changes** / **needs work**.
