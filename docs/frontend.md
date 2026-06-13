# Frontend Rules — `docs/frontend.md`

> **Scope:** all UI/client behaviour — components, polling, ERROR surfacing,
> reflecting disabled state, the nav bar and the admin page. Server behaviour lives
> in `docs/backend.md`, the data model in `docs/database.md`.

## Stack notes
- Interactive pieces are **client components** (`"use client"`).
- **Next.js 16:** do **not** assume the navigation/routing API from memory
  (`Link`, the router hook, route file conventions may have changed). Read
  `node_modules/next/dist/docs/` before writing navigation or route files.
- **React 19.2** hooks (`useState`, `useEffect`, `useRef`) are standard — use them freely.
- Styling is **Tailwind v4** (`@import "tailwindcss"`, theme tokens via `@theme inline`).

## Shared constants (import — never hard-code)
Import all of these from `lib/constants`; never inline the literals:
- the ERROR sentinel + `isError(value)`,
- the `Control.type` / `Log.type` string values,
- `POLL_INTERVAL_MS` (3000),
- a control-key helper, `makeControlKey(page, element)` → `"page{page}.{element}"`.

## Pages
- Subpages **1–3** (content) + **admin = 4**. A shared **nav bar** appears on every page.
- Implement routing with the idiomatic Next.js 16 approach (verify against bundled docs).

## Reading state from the backend
- **Controls:** poll `GET /api/controls` every `POLL_INTERVAL_MS`; keep a lookup by `key`.
  All disable/visibility reflection derives from this poll, so it stays live when admin
  toggles something elsewhere.
- **Entries:** fetch `GET /api/entries?page={n}` on mount, after each **successful** submit,
  and when the table control transitions `disabled → enabled` (so rows reappear).
  Do **not** poll entries on a timer.

## Reflecting disabled state — *reflection, not policy*
Render the backend's persistent `Control.disabled` state; the backend still enforces it.
- `button` control disabled → render the button with the `disabled` attribute (non-clickable).
- `textfield` control disabled → render the input as `readOnly`.
- `table` control disabled → hide the table content (the backend also withholds the rows).

This is rendering backend truth. It is **not** the frontend deciding policy.

## The three content buttons (per subpage)
- **left** = previous page, **right** = next page — via navigation. Both are **cyclic**:
  the page index **wraps around** at the ends — from page 1, **left** goes to page 3;
  from page 3, **right** goes to page 1.
- **middle** = **submit** → `POST /api/entries` with `{ page, text1, text2 }`.
- Each button **reflects its own** control's disabled state (above).
- All three turn **red** when the page is in the ERROR state (below). The nav bar does not.

## ERROR surfacing — *transient, frontend-owned, never blocks*
- `pageHasError = isError(text1) || isError(text2)`.
- When `pageHasError`, apply the **red** style to the three content buttons only.
- Buttons stay **clickable** — the frontend never blocks on its own ERROR detection.
- **Edge-triggered log, per field** — the ERROR log (`POST /api/logs/error`) must fire
  **exactly once** on the `false → true` transition of `isError(value)`, i.e. when the
  field *becomes* the sentinel — **not** on every keystroke while it stays `"ERROR"`, and
  **not** again until it leaves and re-enters the ERROR state. Drive this off the boolean
  result of `isError`, not the raw text. Choose an idiomatic React 19 implementation that
  satisfies this **and** the project's ESLint config (do not leave a deps-rule violation).

- **Submit under ERROR:** still fire the request; the backend rejects it (`422`).
  Handle any non-2xx submit **silently** — do not append a row, do not show an extra
  message. The red buttons are the only feedback. Clear the fields only on success.

## Text fields
- Controlled inputs backed by `useState`.
- `readOnly` reflects the field's control (see reflection rules).

## Table
- Lists **this page's** entries (append order). Hide its content when the table control
  is disabled. Never assume rows are present — the backend may withhold them (`hidden`).

## Nav bar (chrome)
- A shared component on every page: direct links to pages **1–3** and a **shield icon**
  to admin (page 4).
- It is **not** controllable: never disabled, never red, always interactive.

## Admin page (page 4)
- Client component. Fetch `GET /api/logs` (all logs) and `GET /api/controls`.
- A normal dropdown `<select>` (click-to-open, no `size` prop) listing **all**
  controls (by `key`), plus a **toggle** button → `POST /api/controls/toggle`
  with the selected `key`. After toggling, refetch controls **and** logs.
- A table rendering all logs (`id`, `createdAt`, `type`, `page`, `controlKey`).

## Styling
- Tailwind v4 utility classes. Express the ERROR state with one clear red class on the
  three content buttons.

## Responsive (required)
- **Mobile-first.** Write base styles for small screens, then layer `sm:` / `md:` / `lg:`
  utilities upward. The app must be fully usable from ~`360px` up to desktop.
- The single centered column adapts: comfortable padding on narrow screens (content never
  touches the edges); the max-width only applies on wider viewports.
- **Tables** are the main risk — wrap each table in an `overflow-x-auto` container so it
  scrolls horizontally on small screens instead of breaking the layout.
- **Nav bar** stays usable on mobile: the page links and shield icon remain tappable and
  wrap/shrink gracefully; never let them overflow off-screen.
- **Touch targets:** buttons and inputs are at least ~`44px` tall on mobile; inputs go
  full-width on narrow screens.
- Verify the layout at ~`360px`, `768px` and `1024px` before considering a screen done.

## Don'ts
- Never enforce policy from a frontend detection (ERROR) — **surface only**; the backend rejects.
- Never hard-code the sentinel, control keys, or `type` strings — import from `lib/constants`.
- Never assume Next.js navigation/route APIs from memory — check the bundled docs.
- Don't poll entries on a timer; the controls poll already drives live disable/visibility.
- Don't redden or disable the nav bar.
