# Architecture — Campus Lost & Found

## Overview

Campus Lost & Found is a **single-API TypeScript monorepo** serving the web application first (Release 1 & 2) and an Expo React Native mobile app in Release 3 without duplicating business logic.

- **Web & REST API:** `apps/web` (Next.js App Router, React, TypeScript, Tailwind CSS, TanStack Query, React Hook Form, Zod).
- **Mobile (Release 3):** `apps/mobile` (Expo + Expo Router + TypeScript).
- **Shared packages:** `@campus/types`, `@campus/shared`, `@campus/validation`, `@campus/ui`.
- **Database, Auth & Storage:** Supabase PostgreSQL (with RLS, full-text search, `pg_trgm`, transactional RPCs), Supabase Auth (college email OTP), Supabase Storage (EXIF-stripped item images).
- **Notifications:** Resend (email), in-app notification centre, Expo Push (Release 3).

## System Architecture

```mermaid
flowchart LR
  subgraph Clients["Clients"]
    Web["apps/web\nNext.js App Router"]
    Mobile["apps/mobile (Release 3)\nExpo + Expo Router"]
  end

  subgraph Shared["Shared Workspace Packages"]
    Types["@campus/types\nEnums & DTOs"]
    Validation["@campus/validation\nZod Schemas"]
    SharedPkg["@campus/shared\nStatus rules, roles, matching"]
    UI["@campus/ui\nSemantic design tokens"]
  end

  subgraph API["Single REST API (apps/web)"]
    Routes["Route Handlers\n/api/v1/*"]
    Guards["Auth, RBAC, Rate Limit\n& Zod Validation"]
    Services["Domain Services"]
  end

  subgraph Infra["Supabase & External Services"]
    Auth["Supabase Auth\n(College Email OTP)"]
    DB["PostgreSQL\nRLS + FTS/pg_trgm + RPCs"]
    Storage["Supabase Storage\n(EXIF-stripped images)"]
    Resend["Resend Email API"]
    Push["Expo Push (Release 3)"]
  end

  Web --> Routes
  Mobile --> Routes
  Web --> Shared
  Mobile --> Shared
  Routes --> Guards --> Services
  Services --> Shared
  Services --> Auth
  Services --> DB
  Services --> Storage
  Services --> Resend
  Services --> Push
```

## Security Boundaries

1. **Isolated Private Identifying Details**
   - Hidden verification clues (stickers, scratches, engravings, hidden contents) live exclusively in `item_private_details`.
   - Public endpoints return `PublicItemDTO` only. `item_private_details` is never joined into public queries, search vectors, notifications, or receipts.
   - PostgreSQL RLS restricts reads of `item_private_details` to authorized staff (`can_verify_claims`) and `super_admin`.

2. **Server + RLS Authorization (Defense in Depth)**
   - Hiding UI buttons is never treated as access control.
   - Every mutation validates session, role, granular staff permission, and allowed status transition on the server AND enforces Row Level Security at the database layer.

3. **Transactional Handovers**
   - Completing a handover executes inside a single PostgreSQL RPC (`complete_handover`): verifying state, inserting `handovers`, transitioning item/claim to `returned`, writing `claim_verification_logs`, and appending `audit_logs`.

4. **Image Hygiene**
   - All uploaded images are validated (MIME type, size limits), compressed, and stripped of EXIF metadata (including GPS location) before storage.

5. **Idempotent Notifications & Rate Limiting**
   - Notifications carry a unique `idempotency_key` to prevent duplicates.
   - Auth, reporting, and claim submission endpoints enforce rate limiting (implemented in Phase 3/4).

## Status Lifecycle

```mermaid
stateDiagram-v2
  [*] --> lost
  [*] --> found
  found --> pending_verification
  pending_verification --> found
  pending_verification --> rejected
  lost --> claim_requested
  found --> claim_requested
  pending_verification --> claim_requested
  claim_requested --> verified
  claim_requested --> rejected
  claim_requested --> lost
  claim_requested --> found
  verified --> ready_for_collection
  verified --> rejected
  ready_for_collection --> returned
  ready_for_collection --> found
  ready_for_collection --> expired
  lost --> expired
  found --> expired
  pending_verification --> expired
  rejected --> expired
  expired --> lost
  expired --> found
  returned --> [*]
```

Students can never transition an item to `pending_verification`, `verified`, `ready_for_collection`, `returned`, or `rejected`.
