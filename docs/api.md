# REST API Contract (Overview)

Next.js Route Handlers inside `apps/web/src/app/api/` are the **single REST API** consumed by both the web client and the future Expo mobile app.

All endpoints return the standard envelope from `@campus/types`:

- Success: `{ "ok": true, "data": ..., "meta": ... }`
- Error: `{ "ok": false, "error": { "code": "...", "message": "...", "fieldErrors": ... } }`

## Phase 1 (Implemented)

- `GET /api/health` — Service liveness check.

## Planned Endpoints (Phases 3–7)

### Auth & Profile

- `POST /api/v1/auth/register`
- `POST /api/v1/auth/verify-otp`
- `POST /api/v1/auth/login`
- `POST /api/v1/auth/logout`
- `POST /api/v1/auth/forgot-password`
- `POST /api/v1/auth/reset-password`
- `GET /api/v1/me` / `PATCH /api/v1/me`

### Public Discovery & Metadata

- `GET /api/v1/meta` (categories, locations hierarchy, departments, safe public settings)
- `GET /api/v1/items` (search, type, category, location, date range, status, sort, pagination — `PublicItemDTO` only)
- `GET /api/v1/items/:id` (`PublicItemDTO` only — **never** returns private details)

### Student Reporting & Claims

- `POST /api/v1/items` (creates lost/found item; stores private details in isolated table; checks duplicates; runs matching engine)
- `PATCH /api/v1/items/:id` / `DELETE /api/v1/items/:id` (edit / withdraw own item)
- `POST /api/v1/uploads/item-image` (validate, strip EXIF, compress, upload to Supabase Storage)
- `GET /api/v1/my/reports` / `GET /api/v1/my/matches`
- `POST /api/v1/claims` / `GET /api/v1/my/claims` / `GET /api/v1/my/claims/:id` / `PATCH /api/v1/my/claims/:id`
- `POST /api/v1/reports` (report suspicious listing)
- `GET /api/v1/notifications` / `PATCH /api/v1/notifications/:id/read` / `POST /api/v1/notifications/read-all`
- `GET /api/v1/notifications/preferences` / `PATCH /api/v1/notifications/preferences`

### Staff Operations (permission-gated)

- `GET /api/v1/staff/items` / `GET /api/v1/staff/items/:id` (includes `item_private_details` for `can_verify_claims`)
- `POST /api/v1/staff/deposits` / `PATCH /api/v1/staff/deposits/:id`
- `GET /api/v1/staff/claims` / `GET /api/v1/staff/claims/:id` / `POST /api/v1/staff/claims/:id/decision`
- `POST /api/v1/staff/handovers` (executes `complete_handover` RPC)
- `GET /api/v1/handovers/:receiptRef/receipt` (sanitized receipt — **no private details**)
- `GET /api/v1/staff/unclaimed` / `PATCH /api/v1/staff/unclaimed/:id`
- `GET /api/v1/staff/moderation` / `PATCH /api/v1/staff/moderation/:id`

### Super Admin

- `GET /api/v1/admin/overview` / `GET /api/v1/admin/analytics`
- `GET /api/v1/admin/users` / `PATCH /api/v1/admin/staff/:userId/permissions`
- `GET/POST/PATCH /api/v1/admin/departments`
- `GET/POST/PATCH /api/v1/admin/locations`
- `GET/POST/PATCH /api/v1/admin/categories`
- `GET /api/v1/admin/audit-logs`
- `GET/PATCH /api/v1/admin/settings`

### Release 3 Additions

- `POST /api/v1/handovers/qr/generate` / `POST /api/v1/handovers/qr/redeem`
- `POST /api/v1/push/register-token`
