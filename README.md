# Campus Lost & Found

**Live Production Demo:** [https://campus-lost-found-delta-six.vercel.app](https://campus-lost-found-delta-six.vercel.app)

A production-quality Campus Lost & Found platform built as a TypeScript monorepo: **web first (Next.js App Router + single REST API)**, **Expo mobile app in Release 3**.

## Repository Structure

```text
campus-lost-found/
├── apps/
│   ├── web/            # Next.js App Router UI + /api/v1 REST API Route Handlers
│   └── mobile/         # Reserved for Expo + Expo Router app (Release 3)
├── packages/
│   ├── types/          # Shared domain types, enums, DTOs (public vs staff)
│   ├── shared/         # Pure helpers, role hierarchy, status transitions, matching config
│   ├── validation/     # Shared Zod schemas (used by web, API, and mobile)
│   └── ui/             # Semantic design tokens (TypeScript + CSS variables)
├── supabase/
│   ├── migrations/     # SQL schema migrations (starting Phase 3)
│   └── seed.sql        # Development seed script (starting Phase 3)
└── docs/
    ├── architecture.md # System architecture & Mermaid diagrams
    ├── database.md     # 18-table schema, RLS matrix & transactional RPCs
    ├── api.md          # Single REST API contract (/api/v1/*)
    ├── deployment.md   # Deployment & environment variable guide
    └── CHECKLIST.md    # Phased feature tracker
```

## Prerequisites

- Node.js `>= 20.11.0`
- npm `>= 10.0.0`

## Quick Start (Phase 1 Foundation)

```bash
npm install
cp .env.example apps/web/.env.local
npm run dev
```

Open `http://localhost:3000` for the Foundation design-system preview and `http://localhost:3000/api/health` for the API health check.

## Scripts

| Command                | Description                                               |
| ---------------------- | --------------------------------------------------------- |
| `npm run dev`          | Start the Next.js development server                      |
| `npm run build`        | Build all workspaces                                      |
| `npm run typecheck`    | Run TypeScript strict type-checking across all workspaces |
| `npm run lint`         | Run ESLint across workspaces                              |
| `npm run test`         | Run Vitest unit tests                                     |
| `npm run format:check` | Check Prettier formatting                                 |

## Release Plan

- **Release 1 (Phases 1–4):** Web MVP — auth with college email OTP, lost/found reporting, search, rule-based matching, claims, staff verification, hidden identifying details, transactional handovers, digital receipts, notifications.
- **Release 2 (Phase 5):** Admin dashboard, analytics, duplicate detection, unclaimed items management, dark mode.
- **Release 3 (Phases 6–7):** Expo mobile app, push notifications, single-use QR handover.
- **Hardening (Phase 8):** Full test suite, security audit, performance pass, deployment guide.

See [docs/CHECKLIST.md](./docs/CHECKLIST.md) for current phase status.
