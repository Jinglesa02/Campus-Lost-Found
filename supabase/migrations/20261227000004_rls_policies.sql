-- Phase 3 Migration 04: Strict Row Level Security on ALL Tables

-- Enable RLS everywhere
alter table public.departments enable row level security;
alter table public.locations enable row level security;
alter table public.categories enable row level security;
alter table public.profiles enable row level security;
alter table public.staff_permissions enable row level security;
alter table public.institution_settings enable row level security;
alter table public.items enable row level security;
alter table public.item_images enable row level security;
alter table public.item_private_details enable row level security;
alter table public.item_status_history enable row level security;
alter table public.item_matches enable row level security;
alter table public.claims enable row level security;
alter table public.claim_verification_logs enable row level security;
alter table public.handovers enable row level security;
alter table public.deposit_records enable row level security;
alter table public.notifications enable row level security;
alter table public.notification_preferences enable row level security;
alter table public.reports enable row level security;
alter table public.audit_logs enable row level security;

-- Reference tables: public read active, super_admin write
create policy "Public read active departments" on public.departments for select using (is_active = true and deleted_at is null);
create policy "Admin manage departments" on public.departments for all using (public.current_user_role() = 'super_admin');

create policy "Public read active locations" on public.locations for select using (is_active = true and deleted_at is null);
create policy "Admin manage locations" on public.locations for all using (public.current_user_role() = 'super_admin');

create policy "Public read active categories" on public.categories for select using (is_active = true and deleted_at is null);
create policy "Admin manage categories" on public.categories for all using (public.current_user_role() = 'super_admin');

-- profiles: self read/update (role escalation blocked by trigger), staff read claimants, admin full
create policy "Users read own profile" on public.profiles for select using (auth.uid() = id);
create policy "Staff read profiles" on public.profiles for select using (public.current_user_role() in ('staff', 'super_admin'));
create policy "Users update own profile" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);
create policy "Admin manage profiles" on public.profiles for all using (public.current_user_role() = 'super_admin');

-- staff_permissions: self read, admin full
create policy "Staff read own permissions" on public.staff_permissions for select using (auth.uid() = user_id);
create policy "Admin manage staff permissions" on public.staff_permissions for all using (public.current_user_role() = 'super_admin');

-- institution_settings: read for authenticated/public safe endpoint, admin write
create policy "Read institution settings" on public.institution_settings for select using (true);
create policy "Admin update institution settings" on public.institution_settings for all using (public.current_user_role() = 'super_admin');

-- items: public read non-rejected active; owner insert/update eligible; staff manage
create policy "Public read active items" on public.items
  for select using (deleted_at is null and status <> 'rejected');
create policy "Owner read own items" on public.items
  for select using (auth.uid() = reporter_id);
create policy "Staff read all items" on public.items
  for select using (public.current_user_role() in ('staff', 'super_admin'));
create policy "Authenticated insert own item" on public.items
  for insert with check (auth.uid() = reporter_id and status in ('lost', 'found'));
create policy "Owner update own eligible item" on public.items
  for update using (auth.uid() = reporter_id and status in ('lost', 'found'))
  with check (auth.uid() = reporter_id);
create policy "Staff update items" on public.items
  for update using (public.current_user_role() in ('staff', 'super_admin'));

-- item_images: follow parent item visibility
create policy "Public read item images" on public.item_images
  for select using (
    exists (select 1 from public.items i where i.id = item_id and i.deleted_at is null and i.status <> 'rejected')
  );
create policy "Owner manage item images" on public.item_images
  for all using (
    exists (select 1 from public.items i where i.id = item_id and i.reporter_id = auth.uid())
  );
create policy "Staff manage item images" on public.item_images
  for all using (public.current_user_role() in ('staff', 'super_admin'));

-- item_private_details: STRICTLY STAFF (can_verify_claims) & ADMIN ONLY
create policy "Only authorized staff read private details" on public.item_private_details
  for select using (public.has_staff_permission('can_verify_claims'));
create policy "Reporter insert private details on submit" on public.item_private_details
  for insert with check (
    exists (select 1 from public.items i where i.id = item_id and i.reporter_id = auth.uid())
  );
create policy "Authorized staff update private details" on public.item_private_details
  for update using (public.has_staff_permission('can_verify_claims'));

-- item_status_history
create policy "Read status history of visible items" on public.item_status_history
  for select using (
    exists (select 1 from public.items i where i.id = item_id and i.deleted_at is null and i.status <> 'rejected')
  );

-- item_matches: visible to owners of either item or staff
create policy "Owners and staff read matches" on public.item_matches
  for select using (
    public.current_user_role() in ('staff', 'super_admin')
    or exists (
      select 1 from public.items i
      where (i.id = lost_item_id or i.id = found_item_id) and i.reporter_id = auth.uid()
    )
  );

-- claims: claimant own; staff with can_verify_claims
create policy "Claimant read own claims" on public.claims for select using (auth.uid() = claimant_id);
create policy "Staff read claims" on public.claims for select using (public.has_staff_permission('can_verify_claims'));
create policy "Student submit claim" on public.claims
  for insert with check (auth.uid() = claimant_id and status = 'pending');
create policy "Claimant withdraw or add info" on public.claims
  for update using (auth.uid() = claimant_id and status in ('pending', 'more_info_requested'))
  with check (auth.uid() = claimant_id);
create policy "Staff review claims" on public.claims
  for update using (public.has_staff_permission('can_verify_claims'));

-- claim_verification_logs
create policy "Claimant read own claim logs" on public.claim_verification_logs
  for select using (
    exists (select 1 from public.claims c where c.id = claim_id and c.claimant_id = auth.uid())
  );
create policy "Staff read claim logs" on public.claim_verification_logs
  for select using (public.has_staff_permission('can_verify_claims'));
create policy "Staff insert claim logs" on public.claim_verification_logs
  for insert with check (public.has_staff_permission('can_verify_claims'));

-- handovers: collector reads own; staff with can_manage_handovers read
create policy "Collector read own handover" on public.handovers for select using (auth.uid() = collector_id);
create policy "Staff read handovers" on public.handovers for select using (public.has_staff_permission('can_manage_handovers'));

-- deposit_records
create policy "Reporter read own item deposit status" on public.deposit_records
  for select using (
    exists (select 1 from public.items i where i.id = item_id and i.reporter_id = auth.uid())
  );
create policy "Staff manage deposits" on public.deposit_records
  for all using (public.has_staff_permission('can_manage_deposits') or public.has_staff_permission('can_manage_unclaimed'));

-- notifications & preferences
create policy "Users read own notifications" on public.notifications for select using (auth.uid() = user_id);
create policy "Users update own notifications" on public.notifications for update using (auth.uid() = user_id);
create policy "Users manage own preferences" on public.notification_preferences for all using (auth.uid() = user_id);

-- reports (abuse)
create policy "Users insert abuse report" on public.reports for insert with check (auth.uid() = reporter_id);
create policy "Users read own abuse reports" on public.reports for select using (auth.uid() = reporter_id);
create policy "Moderators manage abuse reports" on public.reports for all using (public.has_staff_permission('can_moderate'));

-- audit_logs: super_admin read ONLY
create policy "Admin read audit logs" on public.audit_logs
  for select using (public.current_user_role() = 'super_admin');
