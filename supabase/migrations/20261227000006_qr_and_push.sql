-- Phase 7 Ready Migration 06: Single-Use QR Handover Tokens & Expo Push Device Tokens

create table if not exists public.handover_qr_tokens (
  id uuid primary key default gen_random_uuid(),
  claim_id uuid not null references public.claims(id) on delete cascade,
  claimant_id uuid not null references public.profiles(id) on delete cascade,
  token_hash text not null unique,
  expires_at timestamptz not null,
  used_at timestamptz,
  used_by_staff_id uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.device_push_tokens (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  expo_push_token text not null unique,
  platform text not null check (platform in ('ios', 'android', 'web')),
  last_seen_at timestamptz not null default timezone('utc', now()),
  created_at timestamptz not null default timezone('utc', now())
);

alter table public.handover_qr_tokens enable row level security;
alter table public.device_push_tokens enable row level security;

create policy "Claimant read own QR tokens" on public.handover_qr_tokens
  for select using (auth.uid() = claimant_id);
create policy "Staff validate QR tokens" on public.handover_qr_tokens
  for select using (public.has_staff_permission('can_manage_handovers'));

create policy "Users manage own device tokens" on public.device_push_tokens
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
