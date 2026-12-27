# Campus Lost & Found — Feature Checklist

Status key: `Not started` | `In progress` | `Done` | `Untested`

## Phase 1 — Foundation

| Feature                                                                                 | Status |
| --------------------------------------------------------------------------------------- | ------ |
| Monorepo scaffold (`apps/web`, `apps/mobile`, `packages/*`, `supabase/`, `docs/`)       | Done   |
| TypeScript strict config, ESLint, Prettier, Vitest, Playwright configs                  | Done   |
| Shared packages (`@campus/types`, `@campus/shared`, `@campus/validation`, `@campus/ui`) | Done   |
| Semantic design tokens (light + dark palette + AA contrast slate)                       | Done   |
| Base UI component library                                                               | Done   |
| Foundation smoke tests, typecheck, lint, format, build, `/api/health`                   | Done   |

## Phase 2 — Web UI (Responsive Across Mobile / Tablet / Desktop)

| Feature                                                                                                                                           | Status   |
| ------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| Landing page (exact hero copy, custom SVG illustration, How It Works, 6 features, recent items, benefits, 6-item FAQ, CTA, footer)                | Done     |
| Public browse pages (`/browse`, `/browse/lost`, `/browse/found`, `/items/[id]`)                                                                   | Done     |
| Auth pages (`/login`, `/register`, `/verify-otp`, `/forgot-password`, `/reset-password`)                                                          | Done     |
| Student dashboard & flows (`/dashboard`, `/report/lost`, `/report/found`, `/my-reports`, `/my-claims`, `/notifications`, `/profile`, `/settings`) | Done     |
| Staff dashboard shells (`/staff/*`, side-by-side Staff only panel)                                                                                | Done     |
| Admin dashboard shells (`/admin/*`, 9 stat cards, 3 SVG charts, settings validation)                                                              | Done     |
| Playwright verification (38 routes, 0 console errors, 0 overflows, privacy & flow checks, 11 screenshots)                                         | Done     |
| Manual keyboard-only walkthrough of every form                                                                                                    | Untested |

## Phase 3 — Database, Auth & REST API

| Feature                                                                                                                                                                  | Status   |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------- |
| `supabase/config.toml` + 6 SQL migrations covering all 19 tables + `handover_qr_tokens` + `device_push_tokens`                                                           | Done     |
| Indexes (`pg_trgm`, FTS `tsvector` excluding private details) & unique/check constraints                                                                                 | Done     |
| Triggers (`handle_new_user`, `enforce_item_status_transition`, `prevent_role_escalation`, `updated_at`)                                                                  | Done     |
| Atomic transactional `complete_handover` RPC & `public_items_view`                                                                                                       | Done     |
| Strict RLS policies on every table (isolated `item_private_details`)                                                                                                     | Done     |
| `supabase/seed.sql`                                                                                                                                                      | Done     |
| Next.js Auth middleware (`src/middleware.ts`) & `server-only` admin client guard                                                                                         | Done     |
| Single REST API Route Handlers (`/api/v1/*`: meta, items, claims, uploads, notifications, reports, staff claims/handovers, receipts, admin analytics/settings, QR, push) | Done     |
| EXIF-stripping & magic-byte validated image upload pipeline (`sharp`)                                                                                                    | Done     |
| Rate limiting (`rate-limit.ts`) & audit logging helper (`audit.ts`)                                                                                                      | Done     |
| Typed client API wrapper (`src/lib/api-client.ts`)                                                                                                                       | Done     |
| Full removal of `src/dev/` & live UI data cutover                                                                                                                        | Untested |
| Live execution of SQL migrations & RLS policies against a real Supabase DB                                                                                               | Untested |

## Phase 4 — Core Release 1 Features

| Feature                                                                                                                      | Status   |
| ---------------------------------------------------------------------------------------------------------------------------- | -------- |
| Deterministic rule-based matching engine in `@campus/shared` (35/25/20/10/10, Jaro-Winkler, synonyms, hierarchy, date decay) | Done     |
| Matching engine unit tests (known inputs, expected scores, edge cases)                                                       | Done     |
| Status transition rules & student-cannot-return guard tests                                                                  | Done     |
| Resend email helper + brand-palette templates (no private details)                                                           | Done     |
| Live email delivery via Resend                                                                                               | Untested |
| Live mid-handover PostgreSQL transaction rollback test                                                                       | Untested |

## Phase 5 — Release 2 Features

| Feature                                                                                       | Status   |
| --------------------------------------------------------------------------------------------- | -------- |
| `get_admin_analytics` SQL RPC & `/api/v1/admin/analytics`                                     | Done     |
| `expire_inactive_items` SQL RPC (exempts items with active claims)                            | Done     |
| Full dark mode (`ThemeProvider`, `ThemeToggle` in all headers, Light/Dark/System in Settings) | Done     |
| Scheduled cron activation in live Supabase project                                            | Untested |

## Phase 6 — Release 3 Mobile App (`apps/mobile`)

| Feature                                                                                  | Status   |
| ---------------------------------------------------------------------------------------- | -------- |
| Expo + Expo Router + TypeScript app scaffold & 5-tab layout sharing `@campus/*` packages | Done     |
| SecureStore API client pointing to single `/api/v1/*` backend                            | Done     |
| Android emulator / iOS simulator runtime testing & EAS build                             | Untested |

## Phase 7 — QR Handover, Push & Accessibility

| Feature                                                                                           | Status   |
| ------------------------------------------------------------------------------------------------- | -------- |
| SHA-256 hashed single-use QR token helper + `/api/v1/handovers/qr/{generate,redeem}` + unit tests | Done     |
| Expo push device token table + `/api/v1/push/register-token`                                      | Done     |
| Live push delivery (needs Expo credentials + physical device)                                     | Untested |
| Tablet `768px` navbar `whitespace-nowrap` fix                                                     | Done     |
| Automated Lighthouse / screen-reader pass                                                         | Untested |

## Phase 8 — Testing, Security & Deployment

| Feature                                                                                                                              | Status      |
| ------------------------------------------------------------------------------------------------------------------------------------ | ----------- |
| Vitest unit & security test suite (matching, validation, privacy, `sharp` EXIF strip, QR hash, rate limit, email, service-role scan) | Done        |
| Production deployment guide (`docs/deployment.md`) & user guide (`docs/user-guide.md`)                                               | Done        |
| Full `typecheck`, `lint`, `test`, `format:check`, and `build` pass                                                                   | Done        |
| Live staging E2E + penetration/RLS execution against hosted Supabase                                                                 | Untested    |
