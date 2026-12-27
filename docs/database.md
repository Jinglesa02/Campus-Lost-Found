# Database Blueprint (Implemented in Phase 3)

All tables use UUID primary keys, explicit foreign keys, check/unique constraints, `created_at` / `updated_at` timestamps, and soft delete (`deleted_at`) where records carry audit or recovery value.

## Core Tables (18)

1. `profiles` — Extends `auth.users` with role (`student`, `staff`, `super_admin`), department, institutional ID, avatar, email verification flag.
2. `departments` — Academic/administrative departments.
3. `locations` — Hierarchical campus locations (`parent_id` for building → floor → room).
4. `categories` — Item categories (ID Cards, Electronics, Books and Notes, Bags, Wallets, Keys, Water Bottles, Accessories, Clothing, Other) with `requires_deposit`.
5. `items` — Public lost and found listings, FTS `search_vector` (excluding private details), status, deposit status, expiry date, reporter FK, soft delete.
6. `item_images` — Ordered image metadata linked to EXIF-stripped Supabase Storage paths.
7. `item_private_details` — **Strictly isolated table** holding hidden identifying marks (stickers, scratches, engraving, hidden contents). Readable ONLY by authorized staff (`can_verify_claims`) and `super_admin`.
8. `item_matches` — Rule-based match results with `UNIQUE (lost_item_id, found_item_id)`, score (0–100), match class (`high`, `possible`, `low`), factor breakdown JSONB.
9. `claims` — Ownership claims referencing `items` and claimant `profiles`, proof text, status, reviewer FK, rejection reason.
10. `claim_verification_logs` — Immutable log of every verification action (`submitted`, `info_requested`, `info_provided`, `approved`, `rejected`, `handover`).
11. `handovers` — Completed physical handover records with unique `receipt_reference`, collector, staff, ID verification method, timestamp, result, notes. Created atomically via RPC.
12. `deposit_records` — Physical deposit tracking for mandatory high-value found items (pending, deposited, transferred to central storage, returned, disposed).
13. `notifications` — In-app/email/push notifications with `UNIQUE (idempotency_key)`.
14. `notification_preferences` — Per-user channel and alert preferences.
15. `reports` — Abuse/suspicious listing reports and moderation queue state.
16. `staff_permissions` — Granular permissions per staff user (`can_verify_claims`, `can_manage_deposits`, `can_manage_handovers`, `can_manage_unclaimed`, `can_moderate`).
17. `audit_logs` — Immutable system-wide audit trail (super_admin read only).
18. `institution_settings` — Configurable allowed email domains, matching weights & thresholds, expiry days (30), retention days (60), mandatory deposit categories.

## Search & Matching Indexes

- `pg_trgm` GIN index on `items.name` and `locations.name`.
- `tsvector` GIN index on `items` (`name`, `description`, category/location labels) — explicitly **excluding** `item_private_details`.
- B-tree indexes on `items(type, status, category_id, location_id, incident_date, created_at)`, `claims(item_id, claimant_id, status)`, `notifications(user_id, read_at, created_at)`.

## RLS Policy Matrix (Summary)

| Table                   | Anonymous          | Student                                | Staff (by permission)                 | Super Admin |
| ----------------------- | ------------------ | -------------------------------------- | ------------------------------------- | ----------- |
| `items` (active public) | Read               | Read / insert own / limited update own | Read all / update status              | Full        |
| `item_private_details`  | Deny               | Deny (staff-only after submit)         | Read if `can_verify_claims`           | Full        |
| `claims`                | Deny               | Read/insert own                        | Read/review if `can_verify_claims`    | Full        |
| `handovers`             | Deny               | Read own receipt projection            | Insert/read if `can_manage_handovers` | Full        |
| `deposit_records`       | Deny               | Read own found item deposit status     | Manage if `can_manage_deposits`       | Full        |
| `reports`               | Deny               | Insert & read own                      | Manage if `can_moderate`              | Full        |
| `staff_permissions`     | Deny               | Deny                                   | Read own                              | Full        |
| `audit_logs`            | Deny               | Deny                                   | Deny                                  | Read only   |
| `institution_settings`  | Public safe subset | Public safe subset                     | Public safe subset                    | Full        |

SQL migrations start in **Phase 3** inside `supabase/migrations/`.
