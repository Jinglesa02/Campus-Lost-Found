-- Local migration (NOT applied to production database without explicit approval).
-- Tightens claims INSERT policy so claims can only be opened against active found items,
-- and documents/revokes public access to item_private_details.

drop policy if exists "Student submit claim" on public.claims;
create policy "Student submit claim" on public.claims
  for insert with check (
    auth.uid() = claimant_id
    and status = 'pending'
    and exists (
      select 1
      from public.items i
      where i.id = item_id
        and i.deleted_at is null
        and i.type = 'found'
        and i.status = 'found'
    )
  );

-- Defense in depth: ensure anon never has direct table privileges on private details or audit logs.
revoke all on public.item_private_details from anon;
revoke all on public.audit_logs from anon;
revoke all on public.staff_permissions from anon;
