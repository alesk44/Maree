-- A legacy declared_paid row may predate the payment-evidence requirement.
-- Keep it correctable through the restaurant declaration RPC, but do not let
-- an admin verify it until both evidence fields are present.
create or replace function public.verify_maree_commission_invoice_paid(p_invoice_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_invoice public.maree_monthly_commission_invoices%rowtype;
begin
  if not private.is_current_user_admin() then
    raise exception 'Admin access required';
  end if;

  select * into v_invoice
  from public.maree_monthly_commission_invoices
  where id = p_invoice_id
    and status = 'declared_paid'
  for update;

  if not found then
    raise exception 'Declared commission invoice not found';
  end if;

  if nullif(btrim(coalesce(v_invoice.payment_method, ''), E' \t\n\r\f' || pg_catalog.chr(11)), '') is null
    or nullif(btrim(coalesce(v_invoice.payment_reference, ''), E' \t\n\r\f' || pg_catalog.chr(11)), '') is null then
    raise exception 'Payment method and reference are required before verification';
  end if;

  update public.maree_monthly_commission_invoices
  set status = 'paid',
      verified_at = now(),
      verified_by = (select auth.uid())
  where id = p_invoice_id;
end;
$function$;

revoke all on function public.verify_maree_commission_invoice_paid(uuid) from public, anon;
grant execute on function public.verify_maree_commission_invoice_paid(uuid) to authenticated;

-- Provision only the verified, owner-designated identity. This is installed
-- after the AAL2 authorization migration, so newly provisioned admins receive
-- the same high-assurance authorization policy as existing admins.
create or replace function private.sync_initial_maree_admin()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
begin
  if lower(coalesce(new.email, '')) = 'mareejersey@gmail.com'
     and new.email_confirmed_at is not null then
    insert into private.admin_users (user_id)
    values (new.id)
    on conflict (user_id) do nothing;

    -- Keep the legacy grant until the confirmed owner identity is actually
    -- allowlisted. AAL2 remains required for all admin authorization paths.
    delete from private.admin_users a
    where a.user_id = '780bc2e2-b40f-45f9-87b1-4ccec3391454'::uuid
      and a.user_id <> new.id;
  end if;
  return new;
end;
$function$;

revoke all on function private.sync_initial_maree_admin() from public, anon, authenticated;

drop trigger if exists sync_initial_maree_admin on auth.users;
create trigger sync_initial_maree_admin
after insert or update of email, email_confirmed_at on auth.users
for each row execute function private.sync_initial_maree_admin();

-- Retire the historical grant only after the verified Gmail identity has been
-- inserted into the allowlist. Keep it in place while that owner account is absent.
insert into private.admin_users (user_id)
select id
from auth.users
where lower(coalesce(email, '')) = 'mareejersey@gmail.com'
  and email_confirmed_at is not null
on conflict (user_id) do nothing;

delete from private.admin_users a
where a.user_id = '780bc2e2-b40f-45f9-87b1-4ccec3391454'::uuid
  and exists (
    select 1
    from auth.users u
    join private.admin_users owner_admin on owner_admin.user_id = u.id
    where u.id <> a.user_id
      and lower(coalesce(u.email, '')) = 'mareejersey@gmail.com'
      and u.email_confirmed_at is not null
  );
