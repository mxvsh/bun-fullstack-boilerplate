# Loop

Full-stack boilerplate template. Clean starting point for self-hosted web applications.

## Stack

- **Monorepo**: Bun workspaces (`apps/` + `packages/`)
- **Backend**: Hono on Bun.serve() (`apps/api`)
- **Frontend**: Vite + React 19 + TanStack Router + Tailwind 4 + HeroUI (`apps/web`)
- **Auth**: better-auth with username plugin, email+password, OTP password reset
- **DB**: Drizzle ORM + bun:sqlite (dev) / D1 (prod) (`packages/db`)
- **Shared types**: `packages/shared`
- **Icons**: `@hugeicons/core-free-icons` + `@hugeicons/react`
- **Animations**: `motion` (framer-motion)
- **Font**: Poppins

## Architecture

- Users register via `/auth/register` (setup page) or the `/api/setup` endpoint
- Auth uses better-auth with the username plugin — emails are synthetic (`<username>@loop.local`)
- Session cookies managed by better-auth; all `/api/auth/*` routes handled automatically
- `DEFAULT_MAX_USER_SIGNUP` controls how many accounts can be created (default: 1 for self-hosted)
- Forgot password uses an in-memory OTP store; the code is printed to the server console
- Sample entity: `items` — demonstrating the CRUD pattern

## Key Commands

- `bun run dev` — starts both api (:3000) and web (:5173)
- `bun run dev:server` — API only
- `bun run dev:web` — frontend only
- `bunx drizzle-kit push` — sync DB schema (or `bun run db:push`)
- `bun run db:generate` — generate migrations

## Routes

- `/` — home page (protected, redirects to /auth/login if not authed)
- `/auth/login` — sign in
- `/auth/register` — first-run account creation (setup)

## API Endpoints

- `GET /api/meta` — returns `{ cloud, providers, registrationOpen, analytics }`
- `GET /api/status` — returns `{ needsSetup, authenticated, user }`
- `POST /api/setup` — create first admin account
- `POST /api/login` — sign in
- `POST /api/logout` — sign out
- `POST /api/change-password` — change password (auth required)
- `POST /api/forgot-password` — request OTP (printed to console)
- `POST /api/reset-password` — apply OTP + new password
- `GET /api/items` — list items (auth required)
- `POST /api/items` — create item (auth required)
- `DELETE /api/items/:id` — delete item (auth required)
- `/api/auth/*` — better-auth internal routes

## Conventions

- Use Bun everywhere — no Node.js, no npm/pnpm
- Dark mode only (no light mode)
- Entity naming: singular for types, plural for tables/routes
- HeroUI components for forms, cards, modals, tooltips, buttons
- Hugeicons for all icons
- Motion for animations (entrance, tab switches)
- Package names: `@loop/db`, `@loop/shared`
