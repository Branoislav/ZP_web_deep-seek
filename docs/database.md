# Database Rules — `docs/database.md`

> **Scope:** how data is modelled, persisted and migrated. Applies to anything
> touching `prisma/`, the SQLite database, or data-access code.
> Backend behaviour lives in `docs/backend.md`, UI in `docs/frontend.md`.

## Stack

- **SQLite** is the database.
- **Prisma 7** is the ORM and migration tool.
- `prisma/schema.prisma` is the **single source of truth** for the data model.
  Never describe the schema anywhere else as if it were authoritative.
- Prisma 7 requires a **driver adapter** (`@prisma/adapter-better-sqlite3` + `better-sqlite3`)
  and a **config file** (`prisma.config.mjs`). The `url` is no longer in the schema —
  it lives in the config file and the adapter instantiation.
- The generated client is output to `lib/generated/prisma/` (custom path). Import from
  `@/lib/generated/prisma/client`, **not** `@prisma/client`.
- `prisma.config.mjs` (project root) configures the CLI: schema path, migration dir,
  seed command, and database URL.

## Schema (canonical)

```prisma
datasource db {
  provider = "sqlite"
}

generator client {
  provider = "prisma-client"
  output   = "../lib/generated/prisma"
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

### Prisma 7 differences from earlier versions

- `datasource.url` is **removed** from the schema — configure it in `prisma.config.mjs`.
- Generator `provider` changed from `"prisma-client-js"` to `"prisma-client"`.
- A custom `output` path is set (`lib/generated/prisma`) — adjust imports accordingly.
- `PrismaClient` requires an `adapter` — see *Prisma Client access* below.
- The `prisma` key in `package.json` is **not supported** — use `prisma.config.mjs` instead.

## Prisma config (`prisma.config.mjs`)

```mjs
// prisma.config.mjs — project root
import "dotenv/config";
import { defineConfig, env } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "npx tsx prisma/seed.ts",
  },
  datasource: {
    url: env("DATABASE_URL"),
  },
});
```

- The `datasource.url` here is used by `prisma migrate` and `prisma db seed`.
- The CLI always loads this file; if `DATABASE_URL` is missing, commands fail.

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
- Prisma 7 requires a **driver adapter** — pass it to the constructor.

```ts
// lib/prisma.ts
import { PrismaClient } from "./generated/prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function createPrismaClient() {
  const adapter = new PrismaBetterSqlite3({
    url: process.env.DATABASE_URL ?? "file:./dev.db",
  });
  return new PrismaClient({ adapter });
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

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
- The Prisma CLI reads `prisma.config.mjs` — flags like `--schema` and `--url`
  are **removed** in Prisma 7.

## Seeding
- `prisma/seed.ts` seeds the full `Control` registry: one row per controllable
  element across pages 1–3, `disabled = false`.
- The seed is configured in `prisma.config.mjs` (field `migrations.seed`).
- Run via `npx prisma db seed`.
- The seed file loads `dotenv/config` and uses the same adapter pattern as `lib/prisma.ts`.
- The seed is the source of truth for which elements exist — the admin select
  reads the list of controls from this table.
- Controls must exist before any `Log` can reference them (FK). Seed first.

## Don'ts
- No business logic in the data layer — validation/enforcement belongs to the
  backend (`docs/backend.md`).
- No raw SQL unless there is a clear, documented reason.
- All timestamps come from Prisma defaults (`@default(now())`), never from app code.
