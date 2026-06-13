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
