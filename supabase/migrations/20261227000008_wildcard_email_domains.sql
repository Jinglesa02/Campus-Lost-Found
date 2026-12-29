-- Support wildcard academic email domains (e.g. *.edu, *.edu.in, *.ac.in, *.ac.uk)
-- so any college or university email such as @mvgrce.edu.in is accepted while personal
-- domains (e.g. gmail.com) remain blocked. Local migration — NOT applied to prod automatically.

alter table public.institution_settings
  alter column allowed_email_domains
  set default array['*.edu', '*.edu.in', '*.ac.in', '*.ac.uk', '*.edu.au', 'campus.edu', 'university.edu'];

update public.institution_settings
set allowed_email_domains = array['*.edu', '*.edu.in', '*.ac.in', '*.ac.uk', '*.edu.au', 'campus.edu', 'university.edu']
where id = 'default'
  and allowed_email_domains = array['campus.edu', 'university.edu'];

create or replace function public.is_email_domain_allowed(
  p_email text,
  p_allowed_domains text[]
)
returns boolean
language plpgsql
immutable
as $$
declare
  v_domain text;
  v_pattern text;
  v_suffix text;
begin
  if p_allowed_domains is null or array_length(p_allowed_domains, 1) is null then
    return true;
  end if;

  v_domain := lower(split_part(coalesce(p_email, ''), '@', 2));
  if v_domain = '' then
    return false;
  end if;

  foreach v_pattern in array p_allowed_domains loop
    v_pattern := lower(btrim(v_pattern));
    if v_pattern = '*' then
      return true;
    elsif left(v_pattern, 2) = '*.' then
      v_suffix := substring(v_pattern from 2);
      if right(v_domain, length(v_suffix)) = v_suffix and length(v_domain) > length(v_suffix) then
        return true;
      end if;
    elsif left(v_pattern, 1) = '.' then
      if right(v_domain, length(v_pattern)) = v_pattern and length(v_domain) > length(v_pattern) then
        return true;
      end if;
    elsif v_domain = v_pattern then
      return true;
    end if;
  end loop;

  return false;
end;
$$;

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
  if not public.is_email_domain_allowed(new.email, allowed_domains) then
    raise exception 'Email domain % is not allowed by institution settings', user_domain;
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
