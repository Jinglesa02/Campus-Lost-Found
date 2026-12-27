-- Phase 3 Migration 03: Functions, Triggers, Public View & Transactional RPCs

-- Helper: role checks
create or replace function public.current_user_role()
returns public.user_role
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid() and deleted_at is null;
$$;

create or replace function public.has_staff_permission(required_perm public.staff_permission_key)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (select role = 'super_admin' from public.profiles where id = auth.uid() and deleted_at is null),
    false
  )
  or exists (
    select 1
    from public.profiles p
    join public.staff_permissions sp on sp.user_id = p.id
    where p.id = auth.uid()
      and p.deleted_at is null
      and p.role = 'staff'
      and sp.permission = required_perm
  );
$$;

-- Trigger: auto-create profile and notification_preferences on auth.users signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  allowed_domains text[];
  user_domain text;
begin
  select allowed_email_domains into allowed_domains
  from public.institution_settings
  where id = 'default';

  user_domain := lower(split_part(coalesce(new.email, ''), '@', 2));
  if allowed_domains is not null and array_length(allowed_domains, 1) > 0 then
    if not (user_domain = any(allowed_domains)) then
      raise exception 'Email domain % is not allowed by institution settings', user_domain;
    end if;
  end if;

  insert into public.profiles (id, email, full_name, role, institutional_id, email_verified)
  values (
    new.id,
    lower(new.email),
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    'student', -- never trust role from client signup metadata
    new.raw_user_meta_data ->> 'student_id',
    (new.email_confirmed_at is not null)
  )
  on conflict (id) do nothing;

  insert into public.notification_preferences (user_id)
  values (new.id)
  on conflict (user_id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Trigger: enforce item status transition rules & write history
create or replace function public.enforce_item_status_transition()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  actor_role public.user_role;
  allowed boolean := false;
begin
  if old.status = new.status then
    return new;
  end if;

  actor_role := coalesce(public.current_user_role(), 'student');

  -- Students can never set staff-only statuses (including returned)
  if auth.uid() is not null and actor_role = 'student' and new.status in (
    'pending_verification', 'verified', 'ready_for_collection', 'returned', 'rejected'
  ) then
    raise exception 'Students are not permitted to set item status to %', new.status;
  end if;

  allowed := case old.status
    when 'lost' then new.status in ('claim_requested', 'expired')
    when 'found' then new.status in ('pending_verification', 'claim_requested', 'expired')
    when 'pending_verification' then new.status in ('found', 'claim_requested', 'rejected', 'expired')
    when 'claim_requested' then new.status in ('verified', 'rejected', 'found', 'lost')
    when 'verified' then new.status in ('ready_for_collection', 'rejected')
    when 'ready_for_collection' then new.status in ('returned', 'found', 'expired')
    when 'returned' then false
    when 'rejected' then new.status in ('found', 'pending_verification', 'expired')
    when 'expired' then new.status in ('found', 'lost')
    else false
  end;

  if not allowed then
    raise exception 'Invalid status transition from % to %', old.status, new.status;
  end if;

  insert into public.item_status_history (item_id, from_status, to_status, actor_id, note)
  values (new.id, old.status, new.status, auth.uid(), 'Status updated');

  return new;
end;
$$;

drop trigger if exists trg_enforce_item_status on public.items;
create trigger trg_enforce_item_status
  before update of status on public.items
  for each row execute function public.enforce_item_status_transition();

-- Log initial status row on item insert
create or replace function public.log_initial_item_status()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.item_status_history (item_id, from_status, to_status, actor_id, note)
  values (new.id, null, new.status, new.reporter_id, 'Initial report created');
  return new;
end;
$$;

drop trigger if exists trg_log_initial_item_status on public.items;
create trigger trg_log_initial_item_status
  after insert on public.items
  for each row execute function public.log_initial_item_status();

-- Prevent non-admins from escalating their own role
create or replace function public.prevent_role_escalation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.role is distinct from old.role then
    if auth.uid() is not null and public.current_user_role() <> 'super_admin' then
      raise exception 'Only super admins can modify user roles';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_prevent_role_escalation on public.profiles;
create trigger trg_prevent_role_escalation
  before update of role on public.profiles
  for each row execute function public.prevent_role_escalation();

-- Atomic transactional handover RPC
create or replace function public.complete_handover(
  p_claim_id uuid,
  p_staff_id uuid,
  p_id_verification_method text,
  p_notes text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_claim public.claims%rowtype;
  v_item public.items%rowtype;
  v_receipt text;
  v_handover_id uuid;
begin
  -- Verify staff permission
  if not exists (
    select 1 from public.profiles p
    where p.id = p_staff_id
      and p.deleted_at is null
      and (
        p.role = 'super_admin'
        or (p.role = 'staff' and exists (
          select 1 from public.staff_permissions sp
          where sp.user_id = p.id and sp.permission = 'can_manage_handovers'
        ))
      )
  ) then
    raise exception 'Unauthorized: missing can_manage_handovers permission';
  end if;

  select * into v_claim from public.claims where id = p_claim_id and deleted_at is null for update;
  if not found then
    raise exception 'Claim not found';
  end if;
  if v_claim.status not in ('approved', 'ready_for_collection') then
    raise exception 'Claim must be approved or ready_for_collection before handover (current: %)', v_claim.status;
  end if;

  select * into v_item from public.items where id = v_claim.item_id and deleted_at is null for update;
  if not found then
    raise exception 'Item not found';
  end if;

  v_receipt := 'RCP-' || to_char(now(), 'YYYY') || '-' || upper(substring(replace(gen_random_uuid()::text, '-', ''), 1, 8));

  insert into public.handovers (
    receipt_reference, item_id, claim_id, collector_id, staff_id, id_verification_method, result, notes
  )
  values (
    v_receipt, v_item.id, v_claim.id, v_claim.claimant_id, p_staff_id, p_id_verification_method, 'completed', p_notes
  )
  returning id into v_handover_id;

  update public.claims
    set status = 'returned', reviewer_id = p_staff_id, updated_at = timezone('utc', now())
    where id = v_claim.id;

  update public.items
    set status = 'returned', deposit_status = 'returned_to_owner', updated_at = timezone('utc', now())
    where id = v_item.id;

  insert into public.claim_verification_logs (claim_id, actor_id, action, note)
  values (v_claim.id, p_staff_id, 'handover', coalesce(p_notes, 'ID verified and handover completed. Receipt: ' || v_receipt));

  insert into public.audit_logs (actor_id, action, entity_type, entity_id, metadata)
  values (
    p_staff_id,
    'handover.completed',
    'handover',
    v_receipt,
    jsonb_build_object('claim_id', v_claim.id, 'item_id', v_item.id, 'method', p_id_verification_method)
  );

  return jsonb_build_object(
    'handover_id', v_handover_id,
    'receipt_reference', v_receipt,
    'item_id', v_item.id,
    'claim_id', v_claim.id
  );
end;
$$;

-- Public-safe view explicitly excluding private details and reporter contact info
create or replace view public.public_items_view as
select
  i.id,
  i.report_code,
  i.type,
  i.status,
  i.name,
  i.description,
  i.category_id,
  c.name as category_name,
  i.location_id,
  l.name as location_name,
  i.location_breadcrumb,
  i.incident_date,
  i.approximate_time,
  i.deposit_status,
  i.expires_at,
  case when i.type = 'found' then 'Campus Member' else coalesce(nullif(p.full_name, ''), 'Campus Member') end as reporter_display_name,
  i.created_at,
  i.updated_at
from public.items i
join public.categories c on c.id = i.category_id
join public.locations l on l.id = i.location_id
join public.profiles p on p.id = i.reporter_id
where i.deleted_at is null
  and i.status <> 'rejected';
