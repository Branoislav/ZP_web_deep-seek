# Database Rules — `docs/database.md`

> **Scope:** how data is modelled, persisted and migrated. Applies to anything
> touching `prisma/`, the SQLite database, or data-access code.
> Backend behaviour lives in `docs/backend.md`, UI in `docs/frontend.md`.

## Stack

- **SQLite** is the database.
- **Prisma** is the ORM and migration tool.
- `prisma/schema.prisma` is the **single source of truth** for the data model.
  Never describe the schema anywhere else as if it were authoritative.
- The Prisma examples below target the classic `prisma-client-js` generator and the
  `@prisma/client` import. Prisma is versioned **independently of Next.js**, so the
  Next.js caveat in `AGENTS.md` does **not** apply here — but still **match the installed
  Prisma version**: if `prisma init` generated a custom client output (a newer Prisma
  default), adjust the `generator` block and import paths accordingly.

## Schema (canonical)

```prisma
datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

/// Registry of every controllable UI element + its global "disabled" state.
model Control {
  key      String  @id            // e.g. "page1.submitBtn"
  type     String                 // "button" | "textfield" | "table"
  disabled Boolean @default(false)

  logs Log[]
}

/// Submitted content of the two text fields. One row per submit (append).
model Entry {
  id    Int    @id @default(autoincrement())
  page  Int                       // 1..3
  text1 String
  text2 String
}

/// Append-only event log.
model Log {
  id         Int      @id @default(autoincrement())
  createdAt  DateTime @default(now())
  type       String                // allowed values below
  page       Int                   // 1..3 subpages, 4 = admin
  controlKey String?               // FK -> Control.key; null for ENTRY_CREATED

  control Control? @relation(fields: [controlKey], references: [key], onDelete: Restrict)
}
```

## Conventions

### Control keys
- Every controllable element has a unique, **stable** `key`.
- Format: `page{n}.{element}`, where `n ∈ 1..3`.
- Element names: `leftBtn`, `rightBtn`, `submitBtn`, `field1`, `field2`, `table`.
- Examples: `page2.submitBtn`, `page3.field1`, `page1.table`.
- Keys are **immutable** — treat a key like an identity. Never rename one.
- The nav bar is **not** a controllable element and has **no** key (it is chrome).

### Allowed string values (no DB enums)
- SQLite does **not** support Prisma `enum`, so `Control.type` and `Log.type`
  are plain `String`.
- Allowed values are enforced in the **application layer**, not the DB.
- Always source these values from **shared constants** (`lib/constants`),
  never hard-code raw strings in queries or comparisons.
- `Control.type`: `"button"` | `"textfield"` | `"table"`.
- `Log.type`: `"ERROR"` | `"ENTRY_CREATED"` | `"CONTROL_ENABLED"` | `"CONTROL_DISABLED"`.
- The `Log.type` value `ERROR` is **not** the field sentinel: the sentinel marks a
  field's *content*, this marks an *event kind*. They are separate named constants that
  merely share the string `"ERROR"` — see `AGENTS.md` → *The ERROR sentinel*.

### Page numbering
- `1..3` = content subpages, `4` = admin. Used by `Entry.page` and `Log.page`.
- `CONTROL_ENABLED` / `CONTROL_DISABLED` logs use `page = 4` (the toggle happens on admin).

### Relation `Log.controlKey -> Control.key`
- Nullable. Set for `ERROR` (the field) and `CONTROL_ENABLED/DISABLED`
  (the toggled component); `null` for `ENTRY_CREATED`.
- `onDelete: Restrict` — a `Control` cannot be deleted while logs reference it;
  logs themselves stay freely deletable.
- Never add a referential action that deletes audit history (no `Cascade` here).

## Prisma Client access
- Use a **single shared** `PrismaClient` via `lib/prisma.ts`. Next.js dev
  hot-reload otherwise opens too many connections.

```ts
// lib/prisma.ts
import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
```

- Never call `new PrismaClient()` ad-hoc inside route handlers or components.

## Migrations
- Change the schema only in `prisma/schema.prisma`, then run:
  `npx prisma migrate dev --name <short-description>`.
- **Never** edit the SQLite file or generated migration SQL by hand.
- Commit the `prisma/migrations/` folder.
- Run `npx prisma generate` after schema changes if the client is not
  regenerated automatically.
- Do **not** use `prisma db push` for committed schema changes (prototyping only).

## Seeding
- `prisma/seed.ts` seeds the full `Control` registry: one row per controllable
  element across pages 1–3, `disabled = false`.
- The seed is the source of truth for which elements exist — the admin select
  reads the list of controls from this table.
- Controls must exist before any `Log` can reference them (FK). Seed first.

## Don'ts
- No business logic in the data layer — validation/enforcement belongs to the
  backend (`docs/backend.md`).
- No raw SQL unless there is a clear, documented reason.
- All timestamps come from Prisma defaults (`@default(now())`), never from app code.
