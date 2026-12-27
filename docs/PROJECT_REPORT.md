# Campus Lost & Found — Project Report

**Live Production App:** [https://campus-lost-found-delta-six.vercel.app](https://campus-lost-found-delta-six.vercel.app)  
**Vercel Dashboard:** [https://vercel.com/jinglesa/campus-lost-found](https://vercel.com/jinglesa/campus-lost-found)  
**GitHub Repository:** [https://github.com/Jinglesa02/Campus-Lost-Found](https://github.com/Jinglesa02/Campus-Lost-Found)  
**Local Project Root:** `/Users/kosanamsrisaisatish/Desktop/New/campus-lost-found`  
**Generated:** December 27, 2026

---

## 1. Executive Summary

**Campus Lost & Found** is a full-stack, security-first platform built to replace scattered chat-group lost-and-found posts with a centralized, searchable campus system. Students report lost or found belongings with images, receive automatic rule-based match alerts, prove ownership privately, and collect approved items through a recorded staff handover with a digital receipt.

All **8 implementation phases** (Web UI, Design System & Dark Mode, Database Schema & RLS, Single REST API, Matching Engine, Mobile Expo App scaffold, QR Handover & Push endpoints, Tests & Documentation) are built in a single TypeScript monorepo.

---

## 2. Problems Solved

- Lost posts buried inside campus WhatsApp/messaging groups.
- No searchable or filterable database of found items.
- Finders unable to locate rightful owners quickly.
- False claims caused by publicly exposing identifying item details.
- Unrecorded physical handovers with no accountability or receipt trail.
- Unmanaged aged/unclaimed inventory with no expiry or retention policy.

---

## 3. Architecture & Tech Stack

| Layer | Technology |
| --- | --- |
| Monorepo | npm workspaces (`apps/web`, `apps/mobile`, `packages/{types,shared,validation,ui}`) |
| Web Frontend | Next.js 15.5 (App Router, Turbopack), React 19, TypeScript (`strict: true`), Tailwind CSS v4, Lucide React, React Hook Form, Zod, TanStack Query |
| Backend / Single REST API | Next.js Route Handlers under `/api/v1/*` (16 endpoints + `/api/health` + Next.js Middleware) |
| Mobile (Release 3) | React Native, Expo 53, Expo Router, `expo-secure-store`, `expo-image-picker`, `expo-notifications` |
| Database, Auth & Storage | Supabase PostgreSQL (19 core tables + 2 Release 3 tables), Row Level Security (RLS), `pg_trgm`, Full-Text Search, Supabase Auth OTP, Storage |
| Image Hygiene & Email | `sharp` (magic-byte check + resize + EXIF/GPS strip → WebP), Resend HTML email helper |
| Tooling & Testing | ESLint 9, Prettier 3.5, Vitest 3.2 (26/26 unit & security tests), Playwright 1.51 (Chromium desktop, tablet, mobile) |
| Hosting | Vercel (`jinglesa/campus-lost-found`) |

---

## 4. Security & Privacy Architecture

1. **Isolated Hidden Identifying Details:** Unique verification clues (stickers, scratches, engravings, hidden contents) live exclusively in `item_private_details`. Public APIs and pages query `public_items_view` only — never exposing private fields in cards, search indexes, emails, notifications, or receipts.
2. **Defense-in-Depth RBAC + RLS:** Permissions are enforced both in Next.js server guards (`auth-guard.ts`) and via PostgreSQL Row Level Security across every table.
3. **Atomic Transactional Handovers:** `complete_handover(...)` runs inside a single PostgreSQL transaction (verifies staff permission, inserts handover record with unique receipt reference, transitions claim and item to `returned`, writes verification log & audit log).
4. **Role-Escalation & Status Guards:** Triggers block students from setting staff-only statuses (including `returned`) or modifying `profiles.role`.
5. **Upload Hygiene:** `sanitizeAndCompressImage` rejects spoofed executables via magic bytes, enforces 5 MB / MIME limits, resizes to `1280px`, and strips EXIF/GPS metadata.
6. **QR Handover Tokens:** Single-use short-lived tokens stored SHA-256 hashed (`timingSafeEqual` verification) and always paired with separate physical ID verification.
7. **Service-Role Secret Guard:** `src/lib/supabase/admin.ts` uses `import 'server-only'`; an automated Vitest scan confirms `SUPABASE_SERVICE_ROLE_KEY` never appears in any `'use client'` file.

---

## 5. Rule-Based Matching Engine (`packages/shared/src/matching.ts`)

Deterministic, zero-randomness scoring with admin-configurable weights (must sum to `100%`):

| Factor | Default Weight | Method |
| --- | --- | --- |
| Category | `35%` | Exact match = full score; related categories (e.g., Electronics ↔ Accessories) = 50% |
| Item Name | `25%` | Blend of Jaro-Winkler similarity and synonym-aware keyword overlap (`airpods` → `headphones`, `flask` → `bottle`) |
| Location | `20%` | Hierarchical match: exact area = 100%, same building = 65%, same campus = 30% |
| Date Proximity | `10%` | Same day = 100%, linear decay over 14 days, `0` if found strictly before lost date |
| Description | `10%` | Normalized stop-word-stripped Jaccard keyword overlap |

Classes: **High Match (`≥ 75%`)**, **Possible Match (`50–74%`)**, **Low (`< 50%`)**.

---

## 6. UI/UX Highlights & Recent Redesign

- **38 Web UI Routes** across `(public)`, `(auth)`, `(student)`, `(staff)`, and `(admin)` route groups + `/dev-system`.
- **Upgraded Lively Palette:** Deep Indigo (`#1E1B4B`), Electric Indigo (`#4F46E5`), Emerald (`#10B981`), Warm Amber (`#F59E0B`), and soft Rose/Sky/Violet accents with rounded pill (`rounded-full`) buttons and multi-tone ambient hero/page mesh backgrounds.
- **Genuine Dark Mode:** Deep obsidian-indigo surfaces (`#0B1020` / `#12192E`) — never pure black and zero stray white sections — controlled via the top-bar Sun/Moon toggle and Settings (`Light` / `Dark` / `System`).
- **Real Item Thumbnails:** Generated studio product photos in `apps/web/public/items/` (`headphones.jpg`, `backpack.jpg`, `wallet.jpg`, `keys.jpg`, `hoodie.jpg`) plus rich filled miniature product illustrations for remaining categories (water bottle, ID card, notebook, watch, device, package).

---

## 7. Demo / Development Accounts

> **Note:** While Supabase Auth credentials are not yet supplied, `/login` runs in dev-preview mode accepting **any valid email + 6+ character password** (and you can jump instantly between roles using the bottom-left **DEV** switcher pill).

| Role | Name | Email | Campus ID | Phone | Portal Route |
| --- | --- | --- | --- | --- | --- |
| **Super Admin** | Dr. Kavitha Menon | `dr.menon@campus.edu` | `ADM-001` | `+91 98000 00001` | `/admin/dashboard` |
| **Staff** | Kiran Nair | `kiran.nair@campus.edu` | `STF-014` | `+91 98000 12345` | `/staff/dashboard` |
| **Student** | Ananya Rao | `ananya.rao@campus.edu` | `CS2024-118` | `+91 98765 43210` | `/dashboard` |
| **Student** | Rohan Mehta | `rohan.mehta@campus.edu` | `EC2023-042` | `+91 98765 11102` | `/dashboard` |
| **Student** | Maya Patel | `maya.patel@campus.edu` | `MG2025-079` | — | `/dashboard` |

*Dev login error previews:* `unverified@campus.edu`, `wrong@campus.edu`, `unauthorized@campus.edu`.

---

## 8. Database Schema (6 SQL Migrations)

1. `20261227000001_extensions_and_types.sql` — `pgcrypto`, `pg_trgm`, domain enums.
2. `20261227000002_core_tables.sql` — 19 tables, constraints, `updated_at` triggers, FTS & trigram indexes.
3. `20261227000003_functions_and_triggers.sql` — `handle_new_user`, `enforce_item_status_transition`, `prevent_role_escalation`, `complete_handover` RPC, `public_items_view`.
4. `20261227000004_rls_policies.sql` — RLS policies across all 19 tables.
5. `20261227000005_analytics_and_expiry.sql` — `get_admin_analytics` & `expire_inactive_items` RPCs.
6. `20261227000006_qr_and_push.sql` — `handover_qr_tokens` & `device_push_tokens`.

---

## 9. Verification Results & Honest `UNTESTED` Items

### Verified Passing
- **TypeScript (`tsc --noEmit`):** 0 errors across `@campus/web` and all 4 shared packages.
- **ESLint (`--max-warnings 0`):** 0 errors, 0 warnings.
- **Vitest:** **26/26 tests passed** across 4 suites (`foundation`, `phase2-validation`, `matching-engine`, `security`).
- **Next.js Production Build:** **51/51 routes** compiled cleanly + Middleware (`97 kB`).
- **Playwright Chromium:** 38 UI routes verified, 0 console errors, 0 horizontal overflows, privacy separation & dark mode checked.
- **Vercel Production Deployment:** Live and returning `HTTP 200` on `/` and `/api/health`.

### `UNTESTED` (Require External Credentials / Devices)
- Live Supabase migrations, RLS execution, Auth OTP, Storage uploads, and mid-handover DB rollback test (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`).
- Replacing `apps/web/src/dev/` preview fallback with live `campusApi` calls once Supabase keys are added.
- Resend email delivery (`RESEND_API_KEY`, `EMAIL_FROM_ADDRESS`) and scheduled `pg_cron` expiry job.
- `apps/mobile` Android/iOS emulator testing and EAS builds.
- Live GitHub push (pending empty repository creation at `https://github.com/Jinglesa02/Campus-Lost-Found`) and `vercel git connect`.
- Vercel custom alias `campus-lost-found.vercel.app` is already taken globally on Vercel; current live URL is `https://campus-lost-found-delta-six.vercel.app`.
