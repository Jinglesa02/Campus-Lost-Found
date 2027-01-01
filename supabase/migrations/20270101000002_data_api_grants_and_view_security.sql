-- Ensures Supabase 2026 Data API compatibility (tables created after May 30, 2026
-- are not auto-exposed to anon/authenticated) and sets security_invoker on public_items_view.

alter view public.public_items_view set (security_invoker = true);

-- Reference tables & public catalog view: readable by anon/authenticated (still RLS-enforced).
grant select on public.departments, public.locations, public.categories to anon, authenticated;
grant select on public.items, public.item_images, public.item_status_history to anon, authenticated;
grant select on public.public_items_view to anon, authenticated;

-- Authenticated user tables (strictly row-scoped by RLS policies).
grant select, insert, update on public.items to authenticated;
grant select, insert, update, delete on public.item_images to authenticated;
grant select, update on public.profiles to authenticated;
grant select on public.staff_permissions to authenticated;
grant select, insert, update on public.claims to authenticated;
grant select, insert on public.claim_verification_logs to authenticated;
grant select on public.handovers to authenticated;
grant select on public.deposit_records to authenticated;
grant select, update on public.notifications to authenticated;
grant select, insert, update on public.notification_preferences to authenticated;
grant select, insert, update on public.reports to authenticated;
grant select on public.item_matches to authenticated;
grant select, update on public.institution_settings to authenticated;
grant select, insert on public.handover_qr_tokens to authenticated;
grant select, insert, update, delete on public.device_push_tokens to authenticated;
grant select on public.audit_logs to authenticated;

-- Found-item reporter inserts private details once; only staff with can_verify_claims can read/update.
grant insert, select, update on public.item_private_details to authenticated;
revoke all on public.item_private_details from anon;
revoke all on public.audit_logs from anon;
revoke all on public.staff_permissions from anon;
revoke all on public.email_verification_tokens from anon, authenticated;

-- Admin management tables (RLS restricts writes to super_admin only).
grant insert, update, delete on public.departments, public.locations, public.categories to authenticated;
grant insert, update, delete on public.staff_permissions to authenticated;
grant insert, update, delete on public.deposit_records to authenticated;
