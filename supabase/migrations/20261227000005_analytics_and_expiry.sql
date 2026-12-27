-- Phase 5 Ready Migration 05: Analytics Views, Auto-Expiry Job Function & Storage Policies

-- Analytics summary RPC (real SQL aggregation, date-range aware)
create or replace function public.get_admin_analytics(
  p_from date default (current_date - interval '180 days')::date,
  p_to date default current_date
)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if public.current_user_role() <> 'super_admin' then
    raise exception 'Forbidden: super_admin only';
  end if;

  return jsonb_build_object(
    'lost_count', (select count(*) from public.items where deleted_at is null and type = 'lost' and incident_date between p_from and p_to),
    'found_count', (select count(*) from public.items where deleted_at is null and type = 'found' and incident_date between p_from and p_to),
    'returned_count', (select count(*) from public.items where deleted_at is null and status = 'returned' and incident_date between p_from and p_to),
    'pending_claims', (select count(*) from public.claims where deleted_at is null and status in ('pending', 'more_info_requested')),
    'unclaimed_count', (select count(*) from public.items where deleted_at is null and deposit_status = 'transferred_central'),
    'expired_count', (select count(*) from public.items where deleted_at is null and status = 'expired'),
    'avg_resolution_hours', (
      select round(coalesce(avg(extract(epoch from (reviewed_at - created_at)) / 3600.0), 0)::numeric, 1)
      from public.claims
      where reviewed_at is not null and created_at::date between p_from and p_to
    ),
    'top_categories', (
      select coalesce(jsonb_agg(row_to_json(t)), '[]'::jsonb)
      from (
        select c.name as label, count(i.id)::int as count
        from public.categories c
        left join public.items i on i.category_id = c.id and i.deleted_at is null and i.incident_date between p_from and p_to
        group by c.name
        order by count desc
        limit 8
      ) t
    ),
    'active_locations', (
      select coalesce(jsonb_agg(row_to_json(t)), '[]'::jsonb)
      from (
        select l.name as label, count(i.id)::int as count
        from public.locations l
        join public.items i on i.location_id = l.id and i.deleted_at is null and i.incident_date between p_from and p_to
        group by l.name
        order by count desc
        limit 8
      ) t
    )
  );
end;
$$;

-- Auto-expiry job function (exempts items with active claims)
create or replace function public.expire_inactive_items(p_as_of timestamptz default timezone('utc', now()))
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_expired_count integer := 0;
  v_reminder_days integer;
  v_reminded_count integer := 0;
  v_item record;
begin
  select expiry_reminder_days_before into v_reminder_days
  from public.institution_settings
  where id = 'default';

  v_reminder_days := coalesce(v_reminder_days, 5);

  -- Send reminder notifications for items expiring soon (no active claim)
  for v_item in
    select i.id, i.name, i.reporter_id, i.expires_at
    from public.items i
    where i.deleted_at is null
      and i.status in ('lost', 'found', 'pending_verification')
      and i.expires_at > p_as_of
      and i.expires_at <= p_as_of + make_interval(days => v_reminder_days)
      and not exists (
        select 1 from public.claims c
        where c.item_id = i.id and c.deleted_at is null
          and c.status in ('pending', 'more_info_requested', 'approved', 'ready_for_collection')
      )
  loop
    insert into public.notifications (user_id, event, channel, title, body, action_url, idempotency_key)
    values (
      v_item.reporter_id,
      'expiry_reminder',
      'in_app',
      'Report expiring soon',
      format('Your report "%s" will expire on %s unless updated or claimed.', v_item.name, v_item.expires_at::date),
      format('/my-reports/%s', v_item.id),
      format('expiry-reminder:%s:%s', v_item.id, v_item.expires_at::date)
    )
    on conflict (idempotency_key) do nothing;
    if found then
      v_reminded_count := v_reminded_count + 1;
    end if;
  end loop;

  -- Expire inactive items that do NOT have an active claim
  with expired as (
    update public.items i
    set status = 'expired', updated_at = p_as_of
    where i.deleted_at is null
      and i.status in ('lost', 'found', 'pending_verification', 'rejected')
      and i.expires_at <= p_as_of
      and not exists (
        select 1 from public.claims c
        where c.item_id = i.id and c.deleted_at is null
          and c.status in ('pending', 'more_info_requested', 'approved', 'ready_for_collection')
      )
    returning i.id
  )
  select count(*) into v_expired_count from expired;

  return jsonb_build_object(
    'reminded_count', v_reminded_count,
    'expired_count', v_expired_count,
    'ran_at', p_as_of
  );
end;
$$;
