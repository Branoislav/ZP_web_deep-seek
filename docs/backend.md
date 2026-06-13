# Backend Rules — `docs/backend.md`

> **Scope:** all server-side behaviour — Route Handlers, enforcement, validation,
> and writing the event log. Data modelling lives in `docs/database.md`, UI in
> `docs/frontend.md`.

## Where backend code lives
- Backend logic is implemented as **Route Handlers** under `app/api/<...>/route.ts`.
- **Next.js 16:** do **not** assume the Route Handler API from memory. Read
  `node_modules/next/dist/docs/` for the current signatures before writing a handler.
  Dynamic params are `Promise`-based; read endpoints use `export const dynamic = "force-dynamic"`.
- Always access the database through the **Prisma singleton** (`lib/prisma.ts`,
  see `docs/database.md`). Never call `new PrismaClient()` in a handler.

## Core principle
The backend is the **single enforcer of policy**. Never trust the client.
Every state-changing request **re-checks** the relevant `Control.disabled` and the
ERROR sentinel server-side, regardless of what the frontend shows.

## Shared constants
- Import the sentinel + `isError(value)`, all `type` string literals, and key helpers
  from `lib/constants`. Never hard-code `"ERROR"` or any control/log `type` string in a handler.
- The frontend imports the **same** constants — one rule, two evaluation points.

## Endpoints (contracts)

### `GET /api/controls`
- Returns the full control registry: `[{ key, type, disabled }]` ordered by `key` asc.
- Polled by the frontend (every `POLL_INTERVAL_MS`). Read-only, no logging.
- **Must not be cached** — use `export const dynamic = "force-dynamic"`.

### `POST /api/controls/toggle`
- Body: `{ key }`. Flips `disabled` for that control (`disabled = !disabled`).
- `400` if `key` is missing or not a string. `404` if the key is unknown.
- **Logs** the result: `CONTROL_DISABLED` if it became `true`,
  `CONTROL_ENABLED` if it became `false`. `page = 4`, `controlKey = key`.
- Returns the new state `{ key, disabled }`.

### `GET /api/entries?page={n}`
- `n ∈ 1..3`. Returns this page's entries (append order by `id` asc).
- `400` if `page` missing or out of range.
- **Table visibility enforcement:** if `Control("page{n}.table").disabled` is true,
  return `{ hidden: true, entries: [] }` — the backend withholds the rows.
  Otherwise `{ hidden: false, entries: [...] }`.
- Read-only, no logging. Use `export const dynamic = "force-dynamic"`.

### `POST /api/entries`
- Body: `{ page, text1, text2 }`, `page ∈ 1..3`.
- **Enforcement (reject before writing anything):**
  1. If `Control("page{page}.submitBtn").disabled` → reject (`409`, `{ error: "SUBMIT_DISABLED" }`).
  2. If `isError(text1) || isError(text2)` → reject (`422`, `{ error: "ERROR_SENTINEL" }`).
- `400` if `page` is not an integer in 1..3, or `text1`/`text2` are not strings.
- On success: create the `Entry` (append) **and** write an `ENTRY_CREATED` log
  (`page = page`, `controlKey = null`). Return `201` with the created entry.

### `POST /api/logs/error`
- Body: `{ page, controlKey }`. The frontend calls this (edge-triggered) when a field
  becomes equal to the sentinel.
- The backend sets `type = ERROR` itself — **never** accept a client-supplied `type`.
- `controlKey` must reference an existing **textfield** control (`Control.type === "textfield"`);
  `400` otherwise.
- `400` if `page` is out of range or `controlKey` is missing/invalid.
- Writes the `ERROR` log. Returns `201`.

### `GET /api/logs`
- Returns **all** logs for the admin table, **newest first**. Read-only.
- Order by timestamp descending, with `id` as a deterministic tie-breaker:
  `orderBy: [{ createdAt: "desc" }, { id: "desc" }]`.
- Use `export const dynamic = "force-dynamic"`.

## Enforcement summary
- Enforced here (requests reach the backend): **submit** (disabled + sentinel) and
  **table content** (withheld when the table control is disabled).
- **Not** enforced here: nav buttons and field `readonly` never reach the backend —
  the frontend *reflects* their disabled state from `GET /api/controls`. Do not add
  fake endpoints to "enforce" them.

## Logging rules
- Write logs only through the dedicated paths above; each endpoint sets the `type` itself.
- `type` values come from `lib/constants`: `ERROR`, `ENTRY_CREATED`, `CONTROL_ENABLED`, `CONTROL_DISABLED`.
- `page`: `1..3` for ERROR/ENTRY_CREATED, `4` for CONTROL_* events.
- `controlKey`: set for ERROR (the field) and CONTROL_* (the toggled component); `null` for ENTRY_CREATED.
- Never let the client choose the log `type` — endpoints are purpose-specific.

## Validation
- Validate `page` is an integer in the expected range for content endpoints (`400` otherwise).
- Validate request body shape before any DB call (`typeof` checks on each field).
- Validate `controlKey` references an existing control (clean `400`, not a raw FK `500`).
- Validate `controlKey` references a `textfield` type control for ERROR logs.

## Responses / status codes
- Success: `200` (reads), `201` (creates).
- Rejected submit: `409` (disabled) / `422` (sentinel), with a short `{ error: CODE }`.
- Validation failure: `400`. Unknown key: `404`.
- The frontend treats any non-2xx submit as "not applied" and shows no extra message
  (the red buttons are the feedback) — keep error bodies small and machine-readable.

## Don'ts
- No enforcement logic duplicated or relied upon in the frontend.
- No schema changes here — that belongs to `docs/database.md`.
- No generic "write any log" endpoint — keep them purpose-specific.
- No business rules hidden in components or in the database layer; they live here.
