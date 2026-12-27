# Supabase Database Directory

SQL schema migrations and development seeds begin in **Phase 3**.

- `migrations/` — Timestamped, version-controlled SQL migrations for all 18 tables, indexes, RLS policies, triggers, and transactional RPCs.
- `seed.sql` — Repeatable development seed script (never run with production secrets).

See [docs/database.md](../docs/database.md) for the schema and RLS blueprint.
