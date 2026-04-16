# SSC CGL Previous Year Questions Portal

## Overview

Full-stack exam preparation platform for SSC CGL (Staff Selection Commission - Combined Graduate Level) previous year questions. Features authentication, role-based access, question bank with filters, and an admin panel.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Frontend**: React + Vite + TailwindCSS + shadcn/ui
- **Auth**: JWT (jsonwebtoken) + bcryptjs

## Architecture

### Frontend (`artifacts/ssc-cgl`)
- React + Vite web app at `/` preview path
- Pages: Home, Login, Register, Dashboard, Questions, Question Detail, Admin Panel
- Auth: JWT token in localStorage, AuthContext for state management
- Design: Deep navy + gold color palette

### Backend (`artifacts/api-server`)
- Express 5 server at `/api` path
- Auth routes: `/api/auth/register`, `/api/auth/login`, `/api/auth/me`
- Question routes: `/api/questions` (CRUD)
- Stats routes: `/api/stats/dashboard`, `/api/stats/years`, `/api/stats/subjects`
- User routes: `/api/users` (admin only)

### Database (`lib/db`)
- Tables: `users`, `questions`
- Schema: `lib/db/src/schema/`

### API Contract (`lib/api-spec`)
- OpenAPI spec: `lib/api-spec/openapi.yaml`
- Codegen: `pnpm --filter @workspace/api-spec run codegen`

## Seed/Admin Access
- Admin email: `admin@ssc.com` / password: `admin123`
- Regular users can self-register at `/register`

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

## Notes
- After running codegen, must manually update `lib/api-zod/src/index.ts` to only export `./generated/api` (orval appends extra exports that cause TS errors)
- The `api-spec` orval config uses `mode: "single"` for zod output to avoid duplicate type exports
