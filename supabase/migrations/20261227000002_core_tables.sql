-- Phase 3 Migration 02: Core 19 Tables, Constraints, Triggers & Search Indexes

-- Reusable updated_at trigger function
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

-- 1. departments
create table if not exists public.departments (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) >= 2),
  code text not null unique check (char_length(code) between 2 and 16),
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  deleted_at timestamptz
);

-- 2. locations (hierarchical: campus -> building -> room/area)
create table if not exists public.locations (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) >= 2),
  parent_id uuid references public.locations(id) on delete set null,
  building_code text,
  description text,
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  deleted_at timestamptz
);

-- 3. categories
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique check (char_length(name) >= 2),
  slug text not null unique,
  icon text,
  requires_deposit boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  deleted_at timestamptz
);

-- 4. profiles (extends auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text not null default '',
  role public.user_role not null default 'student',
  department_id uuid references public.departments(id) on delete set null,
  institutional_id text,
  avatar_url text,
  phone text,
  email_verified boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  deleted_at timestamptz
);

-- 5. staff_permissions (granular per-staff authorization)
create table if not exists public.staff_permissions (
  user_id uuid not null references public.profiles(id) on delete cascade,
  permission public.staff_permission_key not null,
  granted_by uuid references public.profiles(id) on delete set null,
  granted_at timestamptz not null default timezone('utc', now()),
  primary key (user_id, permission)
);

-- 6. institution_settings (singleton config row)
create table if not exists public.institution_settings (
  id text primary key default 'default',
  institution_name text not null default 'Campus Lost & Found',
  allowed_email_domains text[] not null default array['campus.edu', 'university.edu'],
  item_expiry_days integer not null default 30 check (item_expiry_days between 7 and 365),
  expiry_reminder_days_before integer not null default 5 check (expiry_reminder_days_before between 1 and 30),
  unclaimed_retention_days integer not null default 60 check (unclaimed_retention_days between 14 and 730),
  weight_category integer not null default 35 check (weight_category between 0 and 100),
  weight_name integer not null default 25 check (weight_name between 0 and 100),
  weight_location integer not null default 20 check (weight_location between 0 and 100),
  weight_date integer not null default 10 check (weight_date between 0 and 100),
  weight_description integer not null default 10 check (weight_description between 0 and 100),
  threshold_high integer not null default 75 check (threshold_high between 1 and 100),
  threshold_possible integer not null default 50 check (threshold_possible between 1 and 99),
  mandatory_deposit_category_ids uuid[] not null default '{}',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint weights_sum_to_100 check (
    weight_category + weight_name + weight_location + weight_date + weight_description = 100
  ),
  constraint thresholds_ordered check (threshold_high > threshold_possible)
);

-- 7. items (public-safe fields only; NO hidden identifying details here)
create table if not exists public.items (
  id uuid primary key default gen_random_uuid(),
  report_code text unique default ('LF-' || to_char(now(), 'YYYY') || '-' || upper(substring(replace(gen_random_uuid()::text, '-', ''), 1, 6))),
  type public.item_type not null,
  status public.item_status not null,
  reporter_id uuid not null references public.profiles(id) on delete restrict,
  name text not null check (char_length(name) between 3 and 80),
  description text not null check (char_length(description) between 10 and 1000),
  category_id uuid not null references public.categories(id) on delete restrict,
  location_id uuid not null references public.locations(id) on delete restrict,
  location_breadcrumb text not null,
  incident_date date not null check (incident_date <= current_date),
  approximate_time text,
  deposit_status public.deposit_status not null default 'not_required',
  expires_at timestamptz not null default (timezone('utc', now()) + interval '30 days'),
  search_vector tsvector generated always as (
    setweight(to_tsvector('english', coalesce(name, '')), 'A') ||
    setweight(to_tsvector('english', coalesce(location_breadcrumb, '')), 'B') ||
    setweight(to_tsvector('english', coalesce(description, '')), 'C')
  ) stored,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  deleted_at timestamptz
);

-- 8. item_images
create table if not exists public.item_images (
  id uuid primary key default gen_random_uuid(),
  item_id uuid not null references public.items(id) on delete cascade,
  storage_path text not null,
  alt_text text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default timezone('utc', now())
);

-- 9. item_private_details (STRICTLY ISOLATED TABLE — staff with can_verify_claims only)
create table if not exists public.item_private_details (
  id uuid primary key default gen_random_uuid(),
  item_id uuid not null unique references public.items(id) on delete cascade,
  identifying_marks text,
  stickers_or_scratches text,
  engraving_or_serial_snippet text,
  hidden_contents text,
  additional_staff_notes text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

-- 10. item_status_history (immutable timeline of status transitions)
create table if not exists public.item_status_history (
  id uuid primary key default gen_random_uuid(),
  item_id uuid not null references public.items(id) on delete cascade,
  from_status public.item_status,
  to_status public.item_status not null,
  actor_id uuid references public.profiles(id) on delete set null,
  note text,
  created_at timestamptz not null default timezone('utc', now())
);

-- 11. item_matches (unique lost/found pair prevents duplicate alerts)
create table if not exists public.item_matches (
  id uuid primary key default gen_random_uuid(),
  lost_item_id uuid not null references public.items(id) on delete cascade,
  found_item_id uuid not null references public.items(id) on delete cascade,
  score numeric(5, 2) not null check (score between 0 and 100),
  match_class public.match_class not null,
  breakdown jsonb not null default '{}'::jsonb,
  review_status text not null default 'pending' check (review_status in ('pending', 'confirmed', 'dismissed')),
  notified_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint unique_lost_found_pair unique (lost_item_id, found_item_id),
  constraint distinct_match_items check (lost_item_id <> found_item_id)
);

-- 12. claims
create table if not exists public.claims (
  id uuid primary key default gen_random_uuid(),
  item_id uuid not null references public.items(id) on delete restrict,
  claimant_id uuid not null references public.profiles(id) on delete restrict,
  status public.claim_status not null default 'pending',
  ownership_proof text not null check (char_length(ownership_proof) >= 10),
  additional_info text,
  reviewer_id uuid references public.profiles(id) on delete set null,
  rejection_reason text,
  reviewed_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  deleted_at timestamptz
);

-- Prevent duplicate active claims per user per item
create unique index if not exists idx_one_active_claim_per_user_item
  on public.claims (item_id, claimant_id)
  where deleted_at is null and status in ('pending', 'more_info_requested', 'approved', 'ready_for_collection');

-- 13. claim_verification_logs (immutable)
create table if not exists public.claim_verification_logs (
  id uuid primary key default gen_random_uuid(),
  claim_id uuid not null references public.claims(id) on delete cascade,
  actor_id uuid not null references public.profiles(id) on delete restrict,
  action text not null check (action in ('submitted', 'info_requested', 'info_provided', 'approved', 'rejected', 'handover')),
  note text,
  created_at timestamptz not null default timezone('utc', now())
);

-- 14. handovers (inserted atomically via complete_handover RPC)
create table if not exists public.handovers (
  id uuid primary key default gen_random_uuid(),
  receipt_reference text not null unique,
  item_id uuid not null references public.items(id) on delete restrict,
  claim_id uuid not null unique references public.claims(id) on delete restrict,
  collector_id uuid not null references public.profiles(id) on delete restrict,
  staff_id uuid not null references public.profiles(id) on delete restrict,
  id_verification_method text not null,
  handed_over_at timestamptz not null default timezone('utc', now()),
  result text not null default 'completed' check (result in ('completed', 'deferred', 'cancelled')),
  notes text,
  created_at timestamptz not null default timezone('utc', now())
);

-- 15. deposit_records
create table if not exists public.deposit_records (
  id uuid primary key default gen_random_uuid(),
  item_id uuid not null unique references public.items(id) on delete cascade,
  required boolean not null default false,
  status public.deposit_status not null default 'pending_deposit',
  deposited_by_id uuid references public.profiles(id) on delete set null,
  received_by_staff_id uuid references public.profiles(id) on delete set null,
  received_at timestamptz,
  storage_location text,
  disposition text check (disposition in ('donated', 'disposed', 'returned_to_finder', 'other')),
  disposition_notes text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

-- 16. notifications (idempotent)
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  event text not null,
  channel public.notification_channel not null default 'in_app',
  title text not null,
  body text not null,
  action_url text,
  read_at timestamptz,
  idempotency_key text not null unique,
  created_at timestamptz not null default timezone('utc', now())
);

-- 17. notification_preferences
create table if not exists public.notification_preferences (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  in_app_enabled boolean not null default true,
  email_enabled boolean not null default true,
  push_enabled boolean not null default false,
  match_alerts boolean not null default true,
  claim_updates boolean not null default true,
  expiry_reminders boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

-- 18. reports (abuse/suspicious listing reports)
create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  item_id uuid not null references public.items(id) on delete cascade,
  reporter_id uuid not null references public.profiles(id) on delete restrict,
  reason text not null check (reason in ('fake_listing', 'spam', 'inappropriate_photo', 'suspicious_activity', 'misleading_information')),
  details text,
  status public.moderation_status not null default 'open',
  resolved_by_staff_id uuid references public.profiles(id) on delete set null,
  resolution_notes text,
  resolved_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

-- 19. audit_logs (immutable, super_admin read-only)
create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id text,
  metadata jsonb not null default '{}'::jsonb,
  ip_address text,
  created_at timestamptz not null default timezone('utc', now())
);

-- Indexes (B-tree + Full-text + pg_trgm)
create index if not exists idx_items_type_status on public.items (type, status) where deleted_at is null;
create index if not exists idx_items_category on public.items (category_id) where deleted_at is null;
create index if not exists idx_items_location on public.items (location_id) where deleted_at is null;
create index if not exists idx_items_reporter on public.items (reporter_id) where deleted_at is null;
create index if not exists idx_items_created_at on public.items (created_at desc) where deleted_at is null;
create index if not exists idx_items_expires_at on public.items (expires_at) where deleted_at is null;
create index if not exists idx_items_search_vector on public.items using gin (search_vector);
create index if not exists idx_items_name_trgm on public.items using gin (name gin_trgm_ops);
create index if not exists idx_locations_name_trgm on public.locations using gin (name gin_trgm_ops);
create index if not exists idx_claims_item_status on public.claims (item_id, status) where deleted_at is null;
create index if not exists idx_claims_claimant on public.claims (claimant_id) where deleted_at is null;
create index if not exists idx_notifications_user_unread on public.notifications (user_id, read_at, created_at desc);
create index if not exists idx_item_status_history_item on public.item_status_history (item_id, created_at desc);
create index if not exists idx_audit_logs_created on public.audit_logs (created_at desc);
create index if not exists idx_audit_logs_entity on public.audit_logs (entity_type, entity_id);

-- updated_at triggers
do $$
declare tbl text;
begin
  foreach tbl in array array[
    'departments', 'locations', 'categories', 'profiles', 'institution_settings',
    'items', 'item_private_details', 'item_matches', 'claims', 'deposit_records',
    'notification_preferences', 'reports'
  ] loop
    execute format('drop trigger if exists trg_%I_updated_at on public.%I', tbl, tbl);
    execute format(
      'create trigger trg_%I_updated_at before update on public.%I for each row execute function public.set_updated_at()',
      tbl, tbl
    );
  end loop;
end $$;
