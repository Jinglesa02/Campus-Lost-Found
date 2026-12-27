-- Phase 3 Migration 01: Extensions & Domain Enums
create extension if not exists "pgcrypto";
create extension if not exists "pg_trgm";

do $$
begin
  if not exists (select 1 from pg_type where typname = 'user_role') then
    create type public.user_role as enum ('student', 'staff', 'super_admin');
  end if;
  if not exists (select 1 from pg_type where typname = 'item_type') then
    create type public.item_type as enum ('lost', 'found');
  end if;
  if not exists (select 1 from pg_type where typname = 'item_status') then
    create type public.item_status as enum (
      'lost',
      'found',
      'pending_verification',
      'claim_requested',
      'verified',
      'ready_for_collection',
      'returned',
      'rejected',
      'expired'
    );
  end if;
  if not exists (select 1 from pg_type where typname = 'claim_status') then
    create type public.claim_status as enum (
      'pending',
      'more_info_requested',
      'approved',
      'rejected',
      'ready_for_collection',
      'returned',
      'withdrawn'
    );
  end if;
  if not exists (select 1 from pg_type where typname = 'match_class') then
    create type public.match_class as enum ('high', 'possible', 'low');
  end if;
  if not exists (select 1 from pg_type where typname = 'deposit_status') then
    create type public.deposit_status as enum (
      'not_required',
      'pending_deposit',
      'deposited',
      'transferred_central',
      'returned_to_owner',
      'disposed'
    );
  end if;
  if not exists (select 1 from pg_type where typname = 'moderation_status') then
    create type public.moderation_status as enum ('open', 'reviewing', 'resolved', 'dismissed');
  end if;
  if not exists (select 1 from pg_type where typname = 'notification_channel') then
    create type public.notification_channel as enum ('in_app', 'email', 'push');
  end if;
  if not exists (select 1 from pg_type where typname = 'staff_permission_key') then
    create type public.staff_permission_key as enum (
      'can_verify_claims',
      'can_manage_deposits',
      'can_manage_handovers',
      'can_manage_unclaimed',
      'can_moderate'
    );
  end if;
end $$;
