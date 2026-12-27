# Deployment & Production Readiness Guide

## 1. Required Credentials & Environment Variables

Copy `.env.example` to `apps/web/.env.local` (and configure the same keys in your hosting provider). Never commit secrets or `SUPABASE_SERVICE_ROLE_KEY`.

| Variable                            | Scope           | Needed For                                                   |
| ----------------------------------- | --------------- | ------------------------------------------------------------ |
| `NEXT_PUBLIC_APP_NAME`              | Public          | Display title                                                |
| `NEXT_PUBLIC_APP_URL`               | Public          | Canonical URL                                                |
| `NEXT_PUBLIC_ENABLE_QR_HANDOVER`    | Public          | Set `"true"` to enable Release 3 QR handover card            |
| `NEXT_PUBLIC_ALLOWED_EMAIL_DOMAINS` | Public          | Client validation hint (comma-separated)                     |
| `ALLOWED_EMAIL_DOMAINS`             | Server          | Server fallback domain list                                  |
| `NEXT_PUBLIC_SUPABASE_URL`          | Public          | Supabase project URL                                         |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY`     | Public          | Supabase public anon key                                     |
| `SUPABASE_SERVICE_ROLE_KEY`         | **Server-only** | Admin matching/audit operations (guarded with `server-only`) |
| `SUPABASE_STORAGE_BUCKET`           | Server          | Storage bucket name (`item-images`)                          |
| `RESEND_API_KEY`                    | **Server-only** | Resend email API key                                         |
| `EMAIL_FROM_ADDRESS`                | Server          | Verified sender address                                      |
| `APP_SIGNING_SECRET`                | **Server-only** | Signing secret (min 32 chars)                                |
| `EXPO_ACCESS_TOKEN`                 | **Server-only** | Enhanced Expo Push security                                  |
| `EXPO_PUBLIC_API_BASE_URL`          | Mobile          | Points `apps/mobile` to your deployed web REST API           |

## 2. Supabase Production Setup

1. Create a Supabase project (PostgreSQL 15+).
2. Run all 6 migrations in `supabase/migrations/` in timestamp order:
   - `20261227000001_extensions_and_types.sql`
   - `20261227000002_core_tables.sql`
   - `20261227000003_functions_and_triggers.sql`
   - `20261227000004_rls_policies.sql`
   - `20261227000005_analytics_and_expiry.sql`
   - `20261227000006_qr_and_push.sql`
3. Create the **private** Storage bucket `item-images` (5 MiB limit; JPG/PNG/WebP).
4. Run `supabase/seed.sql` once for initial settings, categories, departments, and sample locations.
5. Schedule `select public.expire_inactive_items();` daily via `pg_cron` (Supabase Database → Cron).
6. Promote your first Super Admin inside `profiles` (`update public.profiles set role = 'super_admin' where email = '...';`).

## 3. Web Deployment (Vercel / Node)

- Root directory: repository root (npm workspaces).
- Build command: `npm run build --workspace=@campus/web`.
- Start command (self-hosted): `npm run start --workspace=@campus/web`.
- Add all environment variables listed above.
- **Cleanup note:** Remove `apps/web/src/dev/` and switch remaining UI views from `useDevStore()` to `campusApi` (`apps/web/src/lib/api-client.ts`) once your live Supabase credentials are supplied.

## 4. Mobile App Builds (`apps/mobile`)

```bash
cd apps/mobile
npm install
npx expo login
npx eas build --platform android
npx eas build --platform ios
```

Set `EXPO_PUBLIC_API_BASE_URL` in EAS build profiles to your HTTPS web API URL.

## 5. Rollback & Monitoring

- **Database:** Take automated daily Supabase backups + PITR before applying new migrations. Test migrations on a staging branch first.
- **App:** Keep instant rollback enabled in your hosting dashboard; retain previous Docker/Vercel builds.
- **Monitoring:** Attach Sentry (or equivalent) for `/api/v1/*` error rates; never log `item_private_details`, tokens, or passwords.
