# Design Rules — `docs/design.md`

> **Scope:** the visual language — palette, typography, layout, components and copy
> voice. Behaviour lives in `docs/frontend.md`. Keep the look consistent across pages by
> deriving every visual decision from this file.

## Direction
Modern and **minimal** — "naked HTML, but tasteful." Content-first, generous whitespace,
**few elements per screen**, each one polished. **Dark but clean** (not a terminal, not
pure black). Elegance comes from precise spacing and type, not decoration.

## Color tokens
Define these in `app/globals.css` via Tailwind v4 `@theme inline`; never inline raw hex
in components — always use the token.

| Token             | Hex       | Use                                              |
| ----------------- | --------- | ------------------------------------------------ |
| `--color-bg`      | `#0f1116` | page background (clean dark)                      |
| `--color-surface` | `#171a21` | panels / inputs / table backgrounds (use sparingly) |
| `--color-border`  | `#262a33` | hairline borders, dividers                        |
| `--color-text`    | `#e6e8ec` | primary text                                      |
| `--color-muted`   | `#8a90a0` | secondary text **and** the disabled state         |
| `--color-accent`  | `#818cf8` | indigo — links, primary/submit, focus             |
| `--color-error`   | `#f87171` | the ERROR state (fixed by the brief)              |

Keep colour use **minimal**: most of the page is bg / text / muted; the accent appears
only on interactive or primary elements; red appears only in the ERROR state.

## Typography
- Use **Geist** — it is already wired via `next/font` (see README / `app/layout.tsx`).
  Do **not** add another font family.
- Base **16px**, line-height **1.6**. Scale: `14 · 16 · 18 · 24 · 32`.
- Weights: `400` body, `500–600` headings. Build hierarchy with **size and weight**, not colour.
- **Sentence case.** No uppercase-tracked labels (that was the terminal look we are avoiding).

## Layout
- **Single centered column**, max-width ~`680px`, generous gutters.
- Lots of whitespace — let elements breathe; few things per screen.
- **Subtle rounding** (`radius 6–8px`). No heavy shadows, no gradients.
- Spacing scale: `4 · 8 · 12 · 16 · 24 · 32 · 48`.

## Nav bar
- A **minimal top bar**: text links to pages `1 · 2 · 3` (active one in `--color-accent`)
  and a **shield icon** to admin. Quiet and restrained — not a toolbar.
- Chrome: never disabled, never red (see `docs/frontend.md`).

## Components

### Buttons
- Clean, rounded (`~6px`), comfortable padding. Monochrome by default
  (`--color-text` on a subtle `--color-border`); the **primary / submit** uses `--color-accent`.
- Hover: a small contrast lift. Focus: visible accent ring (keyboard accessible).
- **Disabled** (reflected from a control): `--color-muted`, reduced opacity, `cursor: not-allowed`.
- **ERROR** (the three content buttons when `pageHasError`): `--color-error` text + border.
  Stays clickable — colour only.

### Text inputs
- `--color-surface` background, `1px --color-border`, rounded, comfortable padding.
- Focus: `--color-accent` border/ring. **readOnly** (reflected): `--color-muted`, dimmed.

### Tables (entries + logs)
- Minimal: **horizontal row dividers** only (`--color-border`), generous cell padding,
  a muted header row. No vertical gridlines — let whitespace separate columns.

## State copy
- **Hidden table** (table control disabled): a muted line, e.g. `Content hidden`.
- **Empty table** (no rows yet): a muted invitation, e.g. `No entries yet`.
- Sentence case, plain, active voice. Errors state what happened and don't apologise.

## Quality floor (do, don't announce)
- Visible keyboard focus (accent ring) on every interactive element.
- Respect `prefers-reduced-motion`; keep motion subtle.
- **Responsive is required** (mobile-first, ~`360px` → desktop): the single column adapts
  with comfortable padding, tables scroll horizontally on small screens, and the nav bar
  stays tappable. See `docs/frontend.md` → *Responsive* for the concrete rules.

## Don'ts
- No raw hex in components — use the tokens.
- No clutter, heavy shadows, gradients, or decorative flourishes — minimal is the point.
- No extra font families — use Geist, varied by size and weight.
- No terminal / monospace styling.
